import { describe, expect, it } from 'vitest';
import { currentWeekly, nextMonday, pickWeekly, weekKey } from '../src/weekly';
import { CHALLENGES } from '../src/levels/challenges';
import { decodeLevel, encodeLevel, levelFromHash, levelLink, PUBLIC_URL } from '../src/share';
import type { CustomLevel } from '../src/core/types';

const none = () => false;

describe('weekly challenge', () => {
  it('names ISO weeks (Monday to Sunday)', () => {
    expect(weekKey(new Date(2026, 11, 1))).toBe('2026-W49'); // Tuesday
    expect(weekKey(new Date(2026, 10, 30))).toBe('2026-W49'); // Monday
    expect(weekKey(new Date(2026, 10, 29))).toBe('2026-W48'); // Sunday
    expect(weekKey(new Date(2027, 0, 1))).toBe('2026-W53');
  });
  it('needs a won level with challenges', () => {
    expect(pickWeekly(CHALLENGES, [], '2026-W49', none)).toBeNull();
    const w = pickWeekly(CHALLENGES, ['w1-1'], '2026-W49', none)!;
    expect(w.level).toBe('w1-1');
    expect(CHALLENGES['w1-1'].some((c) => c.id === w.ch)).toBe(true);
  });
  it('is the same all week and prefers challenges not beaten yet', () => {
    const won = Object.keys(CHALLENGES).slice(0, 12);
    const a = pickWeekly(CHALLENGES, won, '2026-W49', none)!;
    expect(pickWeekly(CHALLENGES, won, '2026-W49', none)).toEqual(a);
    const b = pickWeekly(CHALLENGES, won, '2026-W49', (l, c) => l === a.level && c === a.ch)!;
    expect(`${b.level}/${b.ch}`).not.toBe(`${a.level}/${a.ch}`);
    const weeks = new Set(Array.from({ length: 10 }, (_, i) => JSON.stringify(pickWeekly(CHALLENGES, won, `2027-W${10 + i}`, none))));
    expect(weeks.size).toBeGreaterThan(3);
  });
  it('keeps the saved pick during its week and moves on after', () => {
    const now = new Date(2026, 11, 2);
    const saved = { week: weekKey(now), level: 'w1-1', ch: CHALLENGES['w1-1'][0].id, done: true };
    expect(currentWeekly(saved, CHALLENGES, ['w1-1', 'w1-4'], none, now)).toBe(saved);
    const later = currentWeekly(saved, CHALLENGES, ['w1-1'], none, new Date(2026, 11, 9))!;
    expect(later.week).toBe('2026-W50');
    expect(later.done).toBeUndefined();
  });
  it('knows when the next one comes', () => {
    const m = nextMonday(new Date(2026, 11, 2, 15));
    expect([m.getFullYear(), m.getMonth(), m.getDate(), m.getDay()]).toEqual([2026, 11, 7, 1]);
    expect(nextMonday(new Date(2026, 10, 30)).getDate()).toBe(7);
  });
});

describe('shared level links', () => {
  const lv: CustomLevel = { id: 'c1', name: 'Mi nivel ñandú', goals: [{ type: 'inBasket', target: 'ball' }], parts: [{ t: 'ball', x: 200, y: 100 }, { t: 'basket', x: 900, y: 600 }], inventory: { plank: 2 }, updated: 1 };
  it('round trips through a link', () => {
    const url = levelLink(lv);
    expect(url.startsWith(`${PUBLIC_URL}#nivel=`)).toBe(true);
    const back = levelFromHash(url.slice(PUBLIC_URL.length))!;
    expect(back.name).toBe(lv.name);
    expect(back.goals).toEqual(lv.goals);
    expect(back.parts.map((p) => p.t)).toEqual(['ball', 'basket']);
    expect(decodeLevel(encodeLevel(lv))!.name).toBe(lv.name);
  });
  it('ignores other hashes and rejects broken links', () => {
    expect(levelFromHash('')).toBeUndefined();
    expect(levelFromHash('#algo')).toBeUndefined();
    expect(levelFromHash('#nivel=%%%nope')).toBeNull();
    expect(levelFromHash('#nivel=abc')).toBeNull();
  });
});
