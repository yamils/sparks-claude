import { describe, expect, it } from 'vitest';
import { ZOOM_MAX, clampView, homeView, isZoomed, lerpView, panBy, pinchView, viewXform, wheelFactor, xToBoard, xToScreen, zoomAt, type Fit, type View } from '../src/render/view';

const BW = 1280, BH = 800;
// a 1000×700 canvas with the board letterboxed in it (as Renderer.resize does)
const s0 = Math.min(976 / BW, 676 / BH);
const fit: Fit = { scale: s0, ox: (1000 - BW * s0) / 2, oy: (700 - BH * s0) / 2, w: BW * s0, h: BH * s0 };
const close = (a: number, b: number, eps = 1e-6) => expect(Math.abs(a - b)).toBeLessThan(eps);

/** the board must cover the whole viewport: no void past its edges */
function covers(v: View) {
  const x = viewXform(fit, v);
  expect(x.ox).toBeLessThanOrEqual(fit.ox + 1e-6);
  expect(x.oy).toBeLessThanOrEqual(fit.oy + 1e-6);
  expect(x.ox + BW * x.scale).toBeGreaterThanOrEqual(fit.ox + fit.w - 1e-6);
  expect(x.oy + BH * x.scale).toBeGreaterThanOrEqual(fit.oy + fit.h - 1e-6);
}

describe('board view transform', () => {
  it('at 1× is exactly the fitted, centred board', () => {
    const x = viewXform(fit, homeView(BW, BH));
    close(x.scale, fit.scale); close(x.ox, fit.ox); close(x.oy, fit.oy);
    expect(isZoomed(homeView(BW, BH))).toBe(false);
  });

  it('clamps zoom to 1..3 and recentres at 1×', () => {
    expect(clampView({ z: 9, cx: 640, cy: 400 }, BW, BH).z).toBe(ZOOM_MAX);
    expect(clampView({ z: 0.2, cx: 10, cy: 10 }, BW, BH)).toEqual({ z: 1, cx: 640, cy: 400 });
    expect(clampView({ z: NaN, cx: NaN, cy: 3 }, BW, BH)).toEqual({ z: 1, cx: 640, cy: 400 });
  });

  it('clamps the pan so the board never leaves the view', () => {
    for (const v of [{ z: 2, cx: -500, cy: -500 }, { z: 2, cx: 5000, cy: 5000 }, { z: 3, cx: 0, cy: 800 }, { z: 1.2, cx: 1280, cy: 0 }]) {
      const c = clampView(v, BW, BH);
      covers(c);
    }
    const c = clampView({ z: 2, cx: -500, cy: 5000 }, BW, BH);
    expect(c.cx).toBe(320); expect(c.cy).toBe(600);
  });

  it('screen ↔ board round trip at any zoom and pan', () => {
    for (const v of [homeView(BW, BH), { z: 2, cx: 400, cy: 300 }, { z: 3, cx: 1000, cy: 650 }, { z: 1.37, cx: 700, cy: 420 }]) {
      const x = viewXform(fit, clampView(v, BW, BH));
      for (const [bx, by] of [[0, 0], [640, 400], [1280, 800], [123.4, 567.8]]) {
        const s = xToScreen(x, bx, by), b = xToBoard(x, s.x, s.y);
        close(b.x, bx, 1e-9); close(b.y, by, 1e-9);
      }
    }
  });

  it('zooms around a point: what is under the cursor stays under it', () => {
    const v0 = homeView(BW, BH);
    const sx = 620, sy = 300;
    const before = xToBoard(viewXform(fit, v0), sx, sy);
    const v1 = zoomAt(fit, v0, sx, sy, 2, BW, BH);
    expect(v1.z).toBe(2);
    const after = xToBoard(viewXform(fit, v1), sx, sy);
    close(after.x, before.x, 1e-9); close(after.y, before.y, 1e-9);
    // near a corner the clamp wins over the anchor, but the board still covers the view
    covers(zoomAt(fit, v0, fit.ox + 1, fit.oy + 1, 3, BW, BH));
    // zooming back out to 1× returns to the centred board
    expect(zoomAt(fit, v1, 100, 100, 1, BW, BH)).toEqual(homeView(BW, BH));
  });

  it('pans with the finger and stops at the edges', () => {
    const v = { z: 2, cx: 640, cy: 400 };
    const p = panBy(fit, v, 50, -20, BW, BH);
    const s = fit.scale * 2;
    close(p.cx, 640 - 50 / s); close(p.cy, 400 + 20 / s);
    expect(panBy(fit, v, 99999, 0, BW, BH).cx).toBe(320);
    expect(panBy(fit, homeView(BW, BH), 200, 200, BW, BH)).toEqual(homeView(BW, BH));
  });

  it('pinch: zoom follows finger distance and the midpoint drags the board', () => {
    const v0 = homeView(BW, BH);
    const m0 = { x: 500, y: 350 };
    const v1 = pinchView(fit, v0, m0, 100, m0, 200, BW, BH);
    close(v1.z, 2);
    const b0 = xToBoard(viewXform(fit, v0), m0.x, m0.y);
    const m1 = { x: 540, y: 330 };
    const v2 = pinchView(fit, v0, m0, 100, m1, 200, BW, BH);
    const b2 = xToBoard(viewXform(fit, v2), m1.x, m1.y);
    close(b2.x, b0.x, 1e-9); close(b2.y, b0.y, 1e-9);
    expect(pinchView(fit, v0, m0, 100, m0, 1000, BW, BH).z).toBe(ZOOM_MAX);
    expect(pinchView(fit, v1, m0, 200, m0, 20, BW, BH)).toEqual(homeView(BW, BH));
  });

  it('animates between views and maps wheel deltas to gentle factors', () => {
    const a = homeView(BW, BH), b = { z: 3, cx: 300, cy: 200 };
    expect(lerpView(a, b, 0)).toEqual(a);
    const end = lerpView(a, b, 1);
    close(end.z, 3); close(end.cx, 300); close(end.cy, 200);
    const mid = lerpView(a, b, 0.5).z;
    expect(mid).toBeGreaterThan(1); expect(mid).toBeLessThan(3);
    expect(wheelFactor(-100)).toBeGreaterThan(1);
    expect(wheelFactor(100)).toBeLessThan(1);
    close(wheelFactor(100) * wheelFactor(-100), 1);
    expect(wheelFactor(3)).toBeGreaterThan(0.97); // trackpad pinch: small steps
    expect(wheelFactor(1, 1)).toBeCloseTo(wheelFactor(16), 9);
  });
});
