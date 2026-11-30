/**
 * Healthy breaks and play time: pure timing logic (no DOM, no storage), driven by a clock the
 * caller passes in, so it can be tested with a fake one. Everything is computed on the device.
 *
 * - Play time counts only while a level or the free workshop is on screen and the app is in front
 *   (`'play'`). Menus (`'menu'`) neither add nor reset; being away (`'away'`: app hidden or not
 *   focused) for RESET_AFTER_MIN or more counts as a real break and restarts the continuous count.
 * - The break suggestion is due after `breakMin` minutes of continuous play; "keep going a bit"
 *   snoozes it for SNOOZE_MIN more minutes of play.
 * - The optional daily limit compares today's play time with `dailyMin`; a grown-up can lift it
 *   for the rest of the day.
 */

export type PlayState = 'play' | 'menu' | 'away';

export const SNOOZE_MIN = 10;
export const RESET_AFTER_MIN = 5;
/** play time is kept per day for about 8 weeks, then forgotten */
export const KEEP_DAYS = 56;
/** a single tick never counts more than this (timers paused by the system, a sleeping device) */
export const MAX_STEP_MS = 5000;
/** if a run is going on when the daily limit is reached, it waits at most this long for a natural moment */
export const LIMIT_GRACE_MIN = 10;

const MIN = 60_000;

/** local calendar day of a time, as 'YYYY-MM-DD' */
export function dayKey(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** the local day `n` days before the day of `t` (DST-safe: steps by calendar date, not 24 h) */
export function dayKeyBefore(t: number, n: number): string {
  const d = new Date(t);
  return dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - n, 12).getTime());
}

/** Forgets days older than KEEP_DAYS (and anything that isn't a day). Mutates and returns `log`. */
export function prunePlay(log: Record<string, number>, now: number): Record<string, number> {
  const oldest = dayKeyBefore(now, KEEP_DAYS - 1);
  for (const k of Object.keys(log)) if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k < oldest || !(log[k] > 0)) delete log[k];
  return log;
}

/** Adds `sec` seconds of play to the day of `now` (and prunes old days). */
export function addPlay(log: Record<string, number>, now: number, sec: number): Record<string, number> {
  if (sec > 0 && isFinite(sec)) {
    const k = dayKey(now);
    log[k] = Math.round(((log[k] ?? 0) + sec) * 10) / 10;
  }
  return prunePlay(log, now);
}

export const playToday = (log: Record<string, number>, now: number) => log[dayKey(now)] ?? 0;

/** the last 7 days, oldest first, today last */
export function lastWeek(log: Record<string, number>, now: number): { day: string; sec: number }[] {
  return Array.from({ length: 7 }, (_, i) => { const day = dayKeyBefore(now, 6 - i); return { day, sec: log[day] ?? 0 }; });
}
export const playWeek = (log: Record<string, number>, now: number) => lastWeek(log, now).reduce((a, d) => a + d.sec, 0);
/** everything still remembered (about the last 8 weeks) */
export const playTotal = (log: Record<string, number>) => Object.values(log).reduce((a, b) => a + (b > 0 ? b : 0), 0);

/** Today's limit is reached (and a grown-up hasn't lifted it today). `dailyMin` 0 = no limit. */
export function limitReached(todaySec: number, dailyMin: number, unlockedDay: string, now: number): boolean {
  return dailyMin > 0 && unlockedDay !== dayKey(now) && todaySec >= dailyMin * 60;
}

/** Continuous-play clock. Call tick() regularly (about once a second) with the current state. */
export class PlayClock {
  /** ms of continuous play since the last real break */
  cont = 0;
  private last: number | null = null;
  private awaySince: number | null = null;
  /** continuous ms at which the suggestion is due again after "keep going a bit" */
  private snoozedTo = 0;

  /** Advances the clock; returns the ms of play to add to today's play time. */
  tick(now: number, state: PlayState): number {
    const prev = this.last ?? now;
    const gap = Math.max(0, now - prev);
    const dt = Math.min(MAX_STEP_MS, gap);
    this.last = now;
    // the timer itself was frozen that long (device asleep, app in the background): a real break
    if (gap >= RESET_AFTER_MIN * MIN) this.reset();
    if (state === 'away') {
      this.awaySince ??= prev;
      if (now - this.awaySince >= RESET_AFTER_MIN * MIN) this.reset();
      return 0;
    }
    // coming back after a long absence (also when the timer itself was frozen meanwhile)
    if (this.awaySince !== null && now - this.awaySince >= RESET_AFTER_MIN * MIN) this.reset();
    this.awaySince = null;
    if (state !== 'play') return 0;
    this.cont += dt;
    return dt;
  }

  private reset() { this.cont = 0; this.snoozedTo = 0; }

  /** A break suggestion is due (`breakMin` 0 = breaks are off). */
  breakDue(breakMin: number): boolean {
    if (!(breakMin > 0)) return false;
    return this.cont >= Math.max(breakMin * MIN, this.snoozedTo);
  }

  /** "Keep going a bit": ask again after SNOOZE_MIN more minutes of play. */
  snooze() { this.snoozedTo = this.cont + SNOOZE_MIN * MIN; }

  /** The family took the break: start counting again. */
  tookBreak() { this.reset(); }

  /** minutes of continuous play (rounded down) */
  get minutes() { return Math.floor(this.cont / MIN); }
}
