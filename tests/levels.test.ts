import { describe, expect, it } from 'vitest';
import { CATALOG } from '../src/core/catalog';
import { placementValid } from '../src/core/geometry';
import { runHeadless } from '../src/core/simulation';
import type { LStr, Placement } from '../src/core/types';
import { LEVELS, WORLDS } from '../src/levels';

const wins = (parts: Placement[], lv: (typeof LEVELS)[number]) => runHeadless({ parts, goals: lv.goals, gravity: lv.gravity }, 20).won;
const filled = (s: LStr) => s.es.trim().length > 0 && s.en.trim().length > 0;

describe('level catalogue', () => {
  it('has 4 worlds with 5 levels each and unique ids', () => {
    expect(WORLDS).toHaveLength(4);
    for (const w of WORLDS) expect(LEVELS.filter((l) => l.world === w.n)).toHaveLength(5);
    expect(new Set(LEVELS.map((l) => l.id)).size).toBe(LEVELS.length);
  });
});

describe.each(LEVELS.map((l) => [l.id, l] as const))('level %s', (_id, lv) => {
  it('is fully translated (es + en) and teaches a concept', () => {
    for (const s of [lv.title, lv.intro, lv.hint, lv.concept.title, lv.concept.text, lv.concept.home]) expect(filled(s)).toBe(true);
  });

  it('has a goal, gives the player parts and places them validly', () => {
    expect(lv.goals.length).toBeGreaterThan(0);
    const all = [...lv.parts, ...(lv.solution ?? [])];
    for (const p of all) expect(placementValid(p, all), `${p.t}@${p.x},${p.y}`).toBe(true);
    // the solution only uses parts from the inventory
    const used: Record<string, number> = {};
    for (const p of lv.solution ?? []) used[p.t] = (used[p.t] ?? 0) + 1;
    for (const [t, n] of Object.entries(used)) expect(n, t).toBeLessThanOrEqual(lv.inventory[t as keyof typeof CATALOG] ?? 0);
  });

  it('cannot be won without the player doing anything', () => {
    expect(wins(lv.parts, lv)).toBe(false);
  });

  it('is solvable with the reference solution', () => {
    expect(wins([...lv.parts, ...lv.solution!], lv)).toBe(true);
  });

  it('forgives small placement errors (kids drag imprecisely)', () => {
    let ok = 0, total = 0;
    for (const [dx, dy] of [[-10, 0], [10, 0], [0, -10], [0, 10]]) {
      for (let i = 0; i < lv.solution!.length; i++) {
        const sol = lv.solution!.map((p, j) => (j === i ? { ...p, x: p.x + dx, y: p.y + dy } : p));
        const all = [...lv.parts, ...sol];
        if (!all.every((p) => placementValid(p, all))) continue;
        total++;
        if (wins(all, lv)) ok++;
      }
    }
    expect(ok / Math.max(1, total)).toBeGreaterThanOrEqual(0.5);
  });
});
