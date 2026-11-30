import { renderPrefs, startFrameProbe } from '../render/prefs';
import { store } from '../storage';

/**
 * Battery saver / low-end mode. Only the drawing gets lighter (lower canvas resolution, fewer
 * particles, no soft glows): the physics are deterministic and never change, so an invention
 * works exactly the same in every mode.
 *
 * 'auto' (the default) turns it on for slow devices: at once when the browser reports few cores
 * and little memory, otherwise after watching the frame rate for ~2 s of the title machine or
 * the first level. A slow verdict is remembered on this device (localStorage, nothing leaves it),
 * so the next launch starts light right away.
 */
const SLOW_KEY = 'chispa.slowDevice';

/** few cores and little memory (deviceMemory is only reported by some browsers) */
export function slowHint(nav: { hardwareConcurrency?: number; deviceMemory?: number } | undefined = typeof navigator !== 'undefined' ? (navigator as any) : undefined) {
  const cores = nav?.hardwareConcurrency, mem = nav?.deviceMemory;
  return !!cores && cores <= 4 && !!mem && mem <= 2;
}

const remembered = () => { try { return localStorage.getItem(SLOW_KEY) === '1'; } catch { return false; } };
let probing = false;
/** what the probe measured this launch (for the settings screen / checks), ms per frame */
export const measured = { frameMs: 0, slow: false, done: false };

/** Applies the saved choice; in 'auto' starts the frame-rate probe if the device isn't known yet. */
export function applyBattery() {
  const mode = store().battery ?? 'auto';
  if (mode !== 'auto') { renderPrefs.lite = mode === 'on'; return; }
  renderPrefs.lite = remembered() || slowHint();
  if (renderPrefs.lite || probing || measured.done) return;
  probing = true;
  startFrameProbe((slow, frameMs) => {
    probing = false;
    Object.assign(measured, { frameMs, slow, done: true });
    if (!slow) return;
    try { localStorage.setItem(SLOW_KEY, '1'); } catch { /* storage blocked: decide again next time */ }
    if ((store().battery ?? 'auto') === 'auto') renderPrefs.lite = true;
  });
}

/** whether the battery saver is on right now (for the settings screen) */
export const batteryActive = () => renderPrefs.lite;
