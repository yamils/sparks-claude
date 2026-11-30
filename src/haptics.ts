/**
 * Short vibrations on phones and tablets (Android; iOS browsers have no vibration API).
 * Off with the "Vibración" setting. Not tied to "less motion": nothing moves on screen.
 */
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
