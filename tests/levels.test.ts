import { describe, expect, it } from 'vitest';
import { CATALOG } from '../src/core/catalog';
import { placementValid } from '../src/core/geometry';
import { runHeadless } from '../src/core/simulation';
import type { LStr, Placement } from '../src/core/types';
import { LEVELS, WORLDS } from '../src/levels';
import { BRIEFS } from '../src/levels/briefs';
import { CLUES } from '../src/levels/clues';

const wins = (parts: Placement[], lv: (typeof LEVELS)[number]) => runHeadless({ parts, goals: lv.goals, gravity: lv.gravity, air: lv.air }, 20).won;
const filled = (s: LStr) => s.es.trim().length > 0 && s.en.trim().length > 0;

describe('level catalogue', () => {
  it('has 10 worlds (the last ones for experts) with 8 levels each and unique ids', () => {
    expect(WORLDS).toHaveLength(10);
    expect(WORLDS[WORLDS.length - 1].challenge).toBe(true);
    for (const w of WORLDS) expect(LEVELS.filter((l) => l.world === w.n)).toHaveLength(8);
    expect(new Set(LEVELS.map((l) => l.id)).size).toBe(LEVELS.length);
  });
});

describe('difficulty curve', () => {
  // Rising sawtooth: each world eases in with its new mechanic, but its floor, peak and average keep rising
  const diffs = (w: number) => LEVELS.filter((x) => x.world === w).map((x) => BRIEFS[x.id].diff);
  it('inside a world difficulty never drops, and the second half is harder', () => {
    for (const w of WORLDS) {
      const d = diffs(w.n);
      for (let i = 1; i < d.length; i++) expect(d[i - 1] - d[i], `world ${w.n} level ${i + 1}`).toBeLessThanOrEqual(0);
      const half = Math.floor(d.length / 2), avgOf = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;
      expect(avgOf(d.slice(half)), `world ${w.n}`).toBeGreaterThanOrEqual(avgOf(d.slice(0, half)));
    }
  });
  it('the play order lists every level of its world exactly once', async () => {
    const { ORDER } = await import('../src/levels/order');
    for (const w of WORLDS) expect([...ORDER[w.n]].sort()).toEqual(LEVELS.filter((l) => l.world === w.n).map((l) => l.id).sort());
  });
  it('each world starts gentle and ends harder than it began', () => {
    for (const w of WORLDS) { const d = diffs(w.n); expect(d[d.length - 1]).toBeGreaterThan(d[0]); }
  });
  it('the hardest level of each world is never easier than the previous world\'s', () => {
    for (let w = 2; w <= WORLDS.length; w++) expect(Math.max(...diffs(w))).toBeGreaterThanOrEqual(Math.max(...diffs(w - 1)));
  });
  const avg = (w: number) => diffs(w).reduce((a, b) => a + b, 0) / diffs(w).length;
  it('every world is harder on average than the one before (a steady climb across the whole game)', () => {
    for (let w = 2; w <= WORLDS.length; w++) expect(avg(w), `world ${w}`).toBeGreaterThan(avg(w - 1));
  });
  it('each world eases in, but never below where the previous world started', () => {
    for (let w = 2; w <= WORLDS.length; w++) expect(diffs(w)[0], `world ${w}`).toBeGreaterThanOrEqual(diffs(w - 1)[0]);
  });
  it('the expert worlds are clearly harder than the story worlds', () => {
    for (const ch of WORLDS.filter((w) => w.challenge)) for (const w of WORLDS.filter((x) => !x.challenge)) expect(avg(ch.n)).toBeGreaterThan(avg(w.n) + 0.5);
  });
  it('the expert worlds also get more complex: more parts to place and more goals', () => {
    const cx = (w: number) => { const l = LEVELS.filter((x) => x.world === w); return l.reduce((a, x) => a + x.solution!.length + x.goals.length, 0) / l.length; };
    for (let w = 8; w <= WORLDS.length; w++) expect(cx(w), `world ${w}`).toBeGreaterThan(cx(w - 1));
  });
});

describe.each(LEVELS.map((l) => [l.id, l] as const))('level %s', (_id, lv) => {
  it('is fully translated (es + en) and teaches a concept', () => {
    for (const s of [lv.title, lv.intro, lv.hint, lv.concept.title, lv.concept.text, lv.concept.home]) expect(filled(s)).toBe(true);
  });

  it('has a pre-level briefing (idea + prediction question), a fun fact and a difficulty', () => {
    const b = BRIEFS[lv.id];
    expect(b).toBeDefined();
    for (const s of [b.idea, b.ask, b.fact]) expect(filled(s)).toBe(true);
    expect(b.diff).toBeGreaterThanOrEqual(1);
    expect(b.diff).toBeLessThanOrEqual(5);
  });

  it('has three thinking clues from Chispa that never just repeat the answer', () => {
    const c = CLUES[lv.id];
    expect(c).toBeDefined();
    expect(c).toHaveLength(3);
    for (const s of c) { expect(filled(s)).toBe(true); expect(s.es).not.toBe(lv.hint.es); }
    expect(new Set(c.map((s) => s.es)).size).toBe(3);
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

describe('tutorial', () => {
  it('cannot be won without placing the plank, and a flat plank never wins', async () => {
    const { TUTORIAL } = await import('../src/levels/tutorial');
    expect(wins(TUTORIAL.parts, TUTORIAL)).toBe(false);
    expect(wins([...TUTORIAL.parts, { ...TUTORIAL.solution![0], a: 0 }], TUTORIAL)).toBe(false);
  });
  it('is solvable and very forgiving with the reference solution (±20 px)', async () => {
    const { TUTORIAL } = await import('../src/levels/tutorial');
    let ok = 0;
    const shifts = [[0, 0], [-20, 0], [20, 0], [0, -20], [0, 20]];
    for (const [dx, dy] of shifts) if (wins([...TUTORIAL.parts, { ...TUTORIAL.solution![0], x: TUTORIAL.solution![0].x + dx, y: TUTORIAL.solution![0].y + dy }], TUTORIAL)) ok++;
    expect(ok).toBe(shifts.length);
  });
});
