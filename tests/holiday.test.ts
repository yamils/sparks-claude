import { describe, expect, it } from 'vitest';
import { HOLIDAY_LEVELS } from '../src/levels/holiday';
import { runHeadless } from '../src/core/simulation';
import { holidaySeason } from '../src/season';

describe('holiday season', () => {
  it('runs from December 1 to January 6', () => {
    expect(holidaySeason(new Date(2026, 11, 1))).toBe(true);
    expect(holidaySeason(new Date(2026, 11, 31))).toBe(true);
    expect(holidaySeason(new Date(2027, 0, 6))).toBe(true);
    expect(holidaySeason(new Date(2027, 0, 7))).toBe(false);
    expect(holidaySeason(new Date(2026, 10, 30))).toBe(false);
    expect(holidaySeason(new Date(2026, 6, 15))).toBe(false);
  });

  it('has three levels, each won by its reference solution and not without it', () => {
    expect(HOLIDAY_LEVELS.map((l) => l.id)).toEqual(['x1', 'x2', 'x3']);
    for (const lv of HOLIDAY_LEVELS) {
      const run = (extra: typeof lv.parts) => runHeadless({ parts: [...lv.parts, ...extra], goals: lv.goals, gravity: lv.gravity, air: lv.air }, 14).won;
      expect(run(lv.solution!), lv.id).toBe(true);
      expect(run([]), lv.id).toBe(false);
      // the inventory has the parts the solution uses
      for (const p of lv.solution!) expect(lv.inventory[p.t] ?? 0, `${lv.id} ${p.t}`).toBeGreaterThan(0);
    }
  });
});
