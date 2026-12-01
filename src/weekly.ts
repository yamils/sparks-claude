import type { Challenge } from './core/challenge';

/**
 * "Desafío de la semana": every week one of the extra challenges of a level the player has
 * already won becomes the week's challenge, with bonus stars. Worked out on the device from the
 * date: no server, no streaks, nothing lost if a week is skipped. The pick is frozen the first
 * time the week's card is seen, so winning more levels mid-week doesn't change it.
 */

export const WEEKLY_STARS = 5;

export interface WeeklyState { week: string; level: string; ch: string; done?: boolean }

/** ISO-8601 week of a date, as "2026-W49" (weeks start on Monday). */
export function weekKey(d = new Date()): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const year = t.getUTCFullYear();
  const week = Math.ceil(((t.getTime() - Date.UTC(year, 0, 1)) / 86_400_000 + 1) / 7);
  return `${year}-W${String(week).padStart(2, '0')}`;
}

/** small, stable string hash (FNV-1a) */
function hash(s: string) {
  let x = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193); }
  return x >>> 0;
}

/**
 * The challenge for `week` among the levels in `won` (in play order). Prefers challenges the
 * player hasn't beaten yet; if every one is beaten, any of them. null if there is nothing yet.
 */
export function pickWeekly(all: Record<string, Challenge[]>, won: string[], week: string, beaten: (level: string, ch: string) => boolean): WeeklyState | null {
  const pool: [string, string][] = [];
  for (const id of won) for (const c of all[id] ?? []) pool.push([id, c.id]);
  if (!pool.length) return null;
  const fresh = pool.filter(([l, c]) => !beaten(l, c));
  const list = fresh.length ? fresh : pool;
  const [level, ch] = list[hash(week) % list.length];
  return { week, level, ch };
}

/** The week's challenge: kept if it is still this week's, picked again otherwise. */
export function currentWeekly(saved: WeeklyState | undefined, all: Record<string, Challenge[]>, won: string[], beaten: (level: string, ch: string) => boolean, now = new Date()): WeeklyState | null {
  const week = weekKey(now);
  if (saved && saved.week === week && all[saved.level]?.some((c) => c.id === saved.ch)) return saved;
  return pickWeekly(all, won, week, beaten);
}

/** Monday 00:00 of the next week, local time (for "new challenge on Monday"). */
export function nextMonday(now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  d.setDate(d.getDate() + ((8 - (d.getDay() || 7)) % 7 || 7));
  return d;
}
