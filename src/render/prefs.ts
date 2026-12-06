/**
 * Drawing preferences shared by the board renderer and the menus. A tiny module on purpose:
 * the title screen sets these at start-up without loading the renderer itself.
 */

/**
 * Preferences that affect drawing (never the physics: the simulation is deterministic and
 * identical in every mode). calm/colorblind come from accessibility; lite is the battery
 * saver (see ui/battery.ts): a lower canvas resolution, fewer particles and no soft glows.
 */
/** snow: the holiday season (src/season.ts) dusts every board with snow */
export const renderPrefs = { calm: false, colorblind: false, lite: false, snow: false };

/** canvas pixel ratio cap in battery-saver mode (instead of 2) */
export const LITE_DPR = 1.25;
/** the device pixel ratio the board canvases use */
export const canvasDpr = () => Math.min(renderPrefs.lite ? LITE_DPR : 2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);

// ------------------------------------------------------------------ slow-device probe
/** frames whose gap is longer than this are pauses (tab hidden, a modal, a hiccup), not frame time */
const PAUSE_MS = 250;
/** ignore the first moments (fonts, first paint, code still warming up) */
const WARMUP_MS = 600;
/** then watch this long before deciding */
const WATCH_MS = 2000;
/** a typical frame slower than this (under ~40 fps) means a slow device */
export const SLOW_FRAME_MS = 25;

/** typical frame time (ms): the mean without the slowest 10 % (so one hiccup doesn't count) */
export function typicalFrame(gaps: number[]): number {
  const g = gaps.filter((x) => x > 0 && x < PAUSE_MS).sort((a, b) => a - b).slice(0, Math.max(1, Math.ceil(gaps.length * 0.9)));
  return g.length ? g.reduce((a, b) => a + b, 0) / g.length : 0;
}
/** Decides from frame gaps (ms) whether the device is slow (needs a fair number of frames). */
export function slowFromFrames(gaps: number[]): boolean {
  return gaps.filter((x) => x > 0 && x < PAUSE_MS).length >= 20 && typicalFrame(gaps) > SLOW_FRAME_MS;
}

let probe: { last: number; t: number; gaps: number[]; cb: (slow: boolean, frameMs: number) => void } | null = null;
/** Starts watching frame times (the title machine or the first level); `cb` gets the verdict once. */
export function startFrameProbe(cb: (slow: boolean, frameMs: number) => void) { probe = { last: 0, t: 0, gaps: [], cb }; }
/** Called once per animation frame by the game loops. */
export function noteFrame(now: number) {
  const p = probe;
  if (!p) return;
  const gap = p.last ? now - p.last : 0;
  p.last = now;
  if (gap <= 0 || gap >= PAUSE_MS) return;
  p.t += gap;
  if (p.t < WARMUP_MS) return;
  p.gaps.push(gap);
  if (p.t < WARMUP_MS + WATCH_MS) return;
  probe = null;
  p.cb(slowFromFrames(p.gaps), typicalFrame(p.gaps));
}

/** Cosmetic part variants bought in the star shop (part type -> skin id). Same shape, same physics. */
export const partSkins: Record<string, string> = {};
