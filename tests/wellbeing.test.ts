import { describe, expect, it } from 'vitest';
import {
  KEEP_DAYS, MAX_STEP_MS, PlayClock, RESET_AFTER_MIN, SNOOZE_MIN, addPlay, dayKey, dayKeyBefore, lastWeek, limitReached, playToday, playTotal, playWeek, prunePlay, type PlayState,
} from '../src/wellbeing';

const MIN = 60_000;
/** a fake clock: runs `clock` for `ms` in steps of one second in state `s` */
function run(clock: PlayClock, t: { now: number }, ms: number, s: PlayState) {
  let played = 0;
  const end = t.now + ms;
  while (t.now < end) { t.now += 1000; played += clock.tick(t.now, s); }
  return played;
}
const T0 = new Date(2026, 10, 30, 10, 0, 0).getTime();

describe('play clock (continuous play and breaks)', () => {
  it('counts only time with a level on screen', () => {
    const c = new PlayClock(); const t = { now: T0 };
    c.tick(t.now, 'menu');
    expect(run(c, t, 5 * MIN, 'play')).toBe(5 * MIN);
    expect(run(c, t, 3 * MIN, 'menu')).toBe(0);
    expect(c.minutes).toBe(5);
  });

  it('suggests a break after the chosen minutes, never when off', () => {
    const c = new PlayClock(); const t = { now: T0 };
    c.tick(t.now, 'play');
    run(c, t, 29 * MIN, 'play');
    expect(c.breakDue(30)).toBe(false);
    run(c, t, 1 * MIN, 'play');
    expect(c.breakDue(30)).toBe(true);
    expect(c.breakDue(0)).toBe(false);
    expect(c.breakDue(45)).toBe(false);
  });

  it('"keep going a bit" asks again after 10 more minutes of play (menus do not count)', () => {
    const c = new PlayClock(); const t = { now: T0 };
    c.tick(t.now, 'play');
    run(c, t, 30 * MIN, 'play');
    c.snooze();
    expect(c.breakDue(30)).toBe(false);
    run(c, t, 20 * MIN, 'menu');
    expect(c.breakDue(30)).toBe(false);
    run(c, t, (SNOOZE_MIN - 1) * MIN, 'play');
    expect(c.breakDue(30)).toBe(false);
    run(c, t, 1 * MIN, 'play');
    expect(c.breakDue(30)).toBe(true);
  });

  it('taking the break starts the count again', () => {
    const c = new PlayClock(); const t = { now: T0 };
    c.tick(t.now, 'play');
    run(c, t, 31 * MIN, 'play');
    c.tookBreak();
    expect(c.breakDue(30)).toBe(false);
    run(c, t, 29 * MIN, 'play');
    expect(c.breakDue(30)).toBe(false);
  });

  it('being away for a while is a real break; a short look away is not', () => {
    const c = new PlayClock(); const t = { now: T0 };
    c.tick(t.now, 'play');
    run(c, t, 25 * MIN, 'play');
    run(c, t, 2 * MIN, 'away');
    run(c, t, 5 * MIN, 'play');
    expect(c.breakDue(30)).toBe(true);
    run(c, t, RESET_AFTER_MIN * MIN, 'away');
    expect(c.cont).toBe(0);
    expect(c.breakDue(30)).toBe(false);
  });

  it('a frozen timer (device asleep) does not count as play and resets after a long gap', () => {
    const c = new PlayClock(); const t = { now: T0 };
    c.tick(t.now, 'play');
    run(c, t, 25 * MIN, 'play');
    t.now += 30_000;
    expect(c.tick(t.now, 'play')).toBe(MAX_STEP_MS);
    t.now += 60 * MIN;
    expect(c.tick(t.now, 'play')).toBe(MAX_STEP_MS);
    expect(c.cont).toBe(MAX_STEP_MS);
  });
});

describe('play time per day', () => {
  it('adds to the local day and sums the week and the total', () => {
    const log: Record<string, number> = {};
    addPlay(log, T0, 600);
    addPlay(log, T0 + 3 * MIN, 120);
    addPlay(log, T0 - 86_400_000, 300);
    addPlay(log, T0 - 8 * 86_400_000, 1000);
    expect(playToday(log, T0)).toBe(720);
    expect(playWeek(log, T0)).toBe(1020);
    expect(playTotal(log)).toBe(2020);
    const w = lastWeek(log, T0);
    expect(w).toHaveLength(7);
    expect(w[6]).toEqual({ day: dayKey(T0), sec: 720 });
    expect(w[5].sec).toBe(300);
  });

  it('keeps only about 8 weeks (and ignores junk)', () => {
    const log: Record<string, number> = { [dayKeyBefore(T0, KEEP_DAYS + 3)]: 50, [dayKeyBefore(T0, KEEP_DAYS - 1)]: 40, nope: 5, [dayKey(T0)]: -3 };
    prunePlay(log, T0);
    expect(Object.keys(log)).toEqual([dayKeyBefore(T0, KEEP_DAYS - 1)]);
  });

  it('a new day starts from zero', () => {
    const log: Record<string, number> = {};
    const late = new Date(2026, 10, 30, 23, 59, 30).getTime();
    addPlay(log, late, 1800);
    expect(playToday(log, late + 60_000)).toBe(0);
  });

  it('day keys step by calendar date', () => {
    expect(dayKey(new Date(2026, 0, 5, 0, 30).getTime())).toBe('2026-01-05');
    expect(dayKeyBefore(new Date(2026, 2, 1, 9).getTime(), 1)).toBe('2026-02-28');
  });
});

describe('daily limit', () => {
  it('is off by default and only counts today', () => {
    expect(limitReached(10_000, 0, '', T0)).toBe(false);
    expect(limitReached(29 * 60, 30, '', T0)).toBe(false);
    expect(limitReached(30 * 60, 30, '', T0)).toBe(true);
  });
  it('a grown-up can lift it for the rest of the day (not for tomorrow)', () => {
    expect(limitReached(40 * 60, 30, dayKey(T0), T0)).toBe(false);
    expect(limitReached(40 * 60, 30, dayKey(T0), T0 + 86_400_000)).toBe(true);
  });
});
