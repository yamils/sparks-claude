/**
 * Short vibrations on phones and tablets (Android; iOS browsers have no vibration API).
 * Off with the "Vibración" setting. Not tied to "less motion": nothing moves on screen.
 */
import type { FxEvent, Material } from './core/simulation';
import { isNative } from './native';

export type Buzz = 'pick' | 'drop' | 'link' | 'invalid' | 'win';

export const PATTERNS: Record<Buzz, number | number[]> = {
  pick: 10,
  drop: 10,
  link: 15,
  // two short buzzes: "no"
  invalid: [30, 60, 30],
  // a happy little rhythm
  win: [25, 40, 25, 40, 60, 60, 120],
};

/** vibrates if allowed and supported; returns whether a vibration was requested */
export function buzz(kind: Buzz, enabled: boolean, nav: { vibrate?: (p: number | number[]) => boolean } | undefined = typeof navigator !== 'undefined' ? navigator : undefined): boolean {
  if (enabled && isNative()) { nativeBuzz(kind); return true; }
  if (!enabled || !nav || typeof nav.vibrate !== 'function') return false;
  try { return nav.vibrate(PATTERNS[kind]) !== false; } catch { return false; }
}

export const canVibrate = () => isNative() || typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

/**
 * Android app: the system's own haptic effects (@capacitor/haptics), which feel better than raw
 * vibration patterns and respect the device's touch-feedback settings. Loaded only inside the app.
 */
let plugin: Promise<typeof import('@capacitor/haptics')> | null = null;
function nativeBuzz(kind: Buzz) {
  plugin ??= import('@capacitor/haptics');
  plugin.then(({ Haptics, ImpactStyle, NotificationType }) => {
    if (kind === 'invalid') return Haptics.notification({ type: NotificationType.Error });
    if (kind === 'win') return Haptics.notification({ type: NotificationType.Success });
    return Haptics.impact({ style: kind === 'link' ? ImpactStyle.Medium : ImpactStyle.Light });
  }).catch(() => { /* no haptics on this device */ });
}

// ---------------------------------------------------------------- the machine, felt in the hand
// While a machine runs, the bumps you see are also felt: each material its own way (a dull knock
// for wood, a ringing double tap for metal, a soft one for rubber), the pops and the boings, a
// click when a button is pressed. Only the strong ones, and never more than one every 90 ms: it
// should feel like the machine, not like the phone ringing.
type Feel = { web: number | number[]; native: 'light' | 'medium' | 'heavy' };
export const FEELS: Record<Material | 'pop' | 'boing' | 'press' | 'launch', Feel> = {
  wood: { web: 14, native: 'medium' },
  steel: { web: [8, 30, 6], native: 'heavy' },
  metal: { web: [8, 30, 6], native: 'heavy' },
  stone: { web: 20, native: 'heavy' },
  glass: { web: [5, 25, 4], native: 'light' },
  rubber: { web: [4, 20, 4], native: 'light' },
  balloon: { web: 5, native: 'light' },
  plant: { web: 5, native: 'light' },
  fur: { web: 6, native: 'light' },
  spring: { web: [6, 20, 10], native: 'medium' },
  water: { web: 4, native: 'light' },
  pop: { web: [30, 20, 10], native: 'heavy' },
  boing: { web: [10, 25, 14], native: 'medium' },
  press: { web: 8, native: 'light' },
  launch: { web: [20, 30, 40], native: 'heavy' },
};
const GAP_MS = 90;
/** how hard a bump has to be to be felt (the same scale as its sound) */
export const FELT_FROM = 4;
let lastFelt = -Infinity;

/** which feeling an event of the running machine gives (null: none) */
export function feelOf(e: FxEvent): Feel | null {
  if (e.kind === 'hit') return (e.power ?? 0) >= FELT_FROM ? FEELS[e.material ?? 'wood'] ?? FEELS.wood : null;
  if (e.kind === 'pop' || e.kind === 'boing' || e.kind === 'press' || e.kind === 'launch') return FEELS[e.kind];
  if (e.kind === 'switch') return FEELS.press;
  return null;
}

/** felt while the machine runs; returns whether a vibration was requested */
export function buzzFx(e: FxEvent, enabled: boolean, now = Date.now(), nav: { vibrate?: (p: number | number[]) => boolean } | undefined = typeof navigator !== 'undefined' ? navigator : undefined): boolean {
  if (!enabled) return false;
  const f = feelOf(e);
  if (!f || now - lastFelt < GAP_MS) return false;
  if (isNative()) {
    lastFelt = now;
    plugin ??= import('@capacitor/haptics');
    plugin.then(({ Haptics, ImpactStyle }) => Haptics.impact({ style: f.native === 'heavy' ? ImpactStyle.Heavy : f.native === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light })).catch(() => {});
    return true;
  }
  if (!nav || typeof nav.vibrate !== 'function') return false;
  lastFelt = now;
  try { return nav.vibrate(f.web) !== false; } catch { return false; }
}
/** (tests) forget the last vibration */
export function resetFelt() { lastFelt = -Infinity; }
