/**
 * Short vibrations on phones and tablets (Android; iOS browsers have no vibration API).
 * Off with the "Vibración" setting. Not tied to "less motion": nothing moves on screen.
 */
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
  if (!enabled || !nav || typeof nav.vibrate !== 'function') return false;
  try { return nav.vibrate(PATTERNS[kind]) !== false; } catch { return false; }
}

export const canVibrate = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
