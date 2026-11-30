/**
 * The board camera: zoom (1×–3×) and pan, as a pure transform so it can be unit-tested.
 *
 * `Fit` is where the whole board sits on screen at 1× (the renderer's letterboxed rectangle,
 * in CSS px relative to the canvas). That rectangle is also the viewport when zoomed in: the
 * board is magnified inside it and clipped to it, so the frame around the board never moves.
 *
 * `View` stores the zoom and the board point shown at the centre of that viewport, so it
 * survives resizes and rotations unchanged.
 */
export interface Fit { scale: number; ox: number; oy: number; w: number; h: number }
export interface View { z: number; cx: number; cy: number }
export interface Xform { scale: number; ox: number; oy: number }
interface Pt { x: number; y: number }

export const ZOOM_MIN = 1;
export const ZOOM_MAX = 3;
/** one press of the + / − buttons (or key) */
export const ZOOM_STEP = 1.5;

/** the board's own size (board units) */
export const homeView = (bw: number, bh: number): View => ({ z: 1, cx: bw / 2, cy: bh / 2 });

export const isZoomed = (v: View) => v.z > ZOOM_MIN + 1e-3;

/** zoom kept in range and the centre kept so the board always covers the whole viewport */
export function clampView(v: View, bw: number, bh: number): View {
  const z = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Number.isFinite(v.z) ? v.z : 1));
  const hw = bw / (2 * z), hh = bh / (2 * z);
  const cx = Math.min(bw - hw, Math.max(hw, Number.isFinite(v.cx) ? v.cx : bw / 2));
  const cy = Math.min(bh - hh, Math.max(hh, Number.isFinite(v.cy) ? v.cy : bh / 2));
  // at 1× the board is exactly centred, as without any zoom
  return z <= ZOOM_MIN + 1e-6 ? { z: ZOOM_MIN, cx: bw / 2, cy: bh / 2 } : { z, cx, cy };
}

/** the screen transform for a view: screen = board × scale + (ox, oy) */
export function viewXform(fit: Fit, v: View): Xform {
  const scale = fit.scale * v.z;
  return { scale, ox: fit.ox + fit.w / 2 - v.cx * scale, oy: fit.oy + fit.h / 2 - v.cy * scale };
}

export const xToBoard = (x: Xform, sx: number, sy: number): Pt => ({ x: (sx - x.ox) / x.scale, y: (sy - x.oy) / x.scale });
export const xToScreen = (x: Xform, bx: number, by: number): Pt => ({ x: bx * x.scale + x.ox, y: by * x.scale + x.oy });

/** the view whose transform puts board point `b` under screen point `s` at zoom `z` (clamped) */
function anchor(fit: Fit, b: Pt, s: Pt, z: number, bw: number, bh: number): View {
  const zz = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
  const scale = fit.scale * zz;
  return clampView({ z: zz, cx: (fit.ox + fit.w / 2 - (s.x - b.x * scale)) / scale, cy: (fit.oy + fit.h / 2 - (s.y - b.y * scale)) / scale }, bw, bh);
}

/** zoom to `z`, keeping the board point under screen point (sx, sy) where it is */
export function zoomAt(fit: Fit, v: View, sx: number, sy: number, z: number, bw: number, bh: number): View {
  return anchor(fit, xToBoard(viewXform(fit, v), sx, sy), { x: sx, y: sy }, z, bw, bh);
}

/** move the view by a screen distance (the board follows the finger) */
export function panBy(fit: Fit, v: View, dx: number, dy: number, bw: number, bh: number): View {
  const s = fit.scale * v.z;
  return clampView({ z: v.z, cx: v.cx - dx / s, cy: v.cy - dy / s }, bw, bh);
}

/**
 * Two-finger pinch from the view `v0` it started on: the board point that was under the
 * starting midpoint `m0` stays under the current midpoint `m1` (so moving both fingers pans),
 * and the zoom follows the change in finger distance.
 */
export function pinchView(fit: Fit, v0: View, m0: Pt, d0: number, m1: Pt, d1: number, bw: number, bh: number): View {
  const b = xToBoard(viewXform(fit, v0), m0.x, m0.y);
  return anchor(fit, b, m1, v0.z * (d1 / Math.max(1, d0)), bw, bh);
}

/** a step between two views (zoom eased geometrically, so it feels even), t in 0..1 */
export function lerpView(a: View, b: View, t: number): View {
  const e = t >= 1 ? 1 : 1 - Math.pow(1 - t, 3);
  return { z: a.z * Math.pow(b.z / a.z, e), cx: a.cx + (b.cx - a.cx) * e, cy: a.cy + (b.cy - a.cy) * e };
}

/** wheel delta (any deltaMode) → zoom factor, gentle for trackpads, a clear step for mouse wheels */
export function wheelFactor(deltaY: number, deltaMode = 0): number {
  const px = deltaY * (deltaMode === 1 ? 16 : deltaMode === 2 ? 400 : 1);
  return Math.exp(-Math.max(-60, Math.min(60, px)) * 0.006);
}

