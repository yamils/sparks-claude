// Dev tool: move each solution part to the centre of its winning region.
// LEVEL=w2-2 npx vitest run --dir scripts scripts/robust.test.ts
import { it } from 'vitest';
import { LEVELS } from '../src/levels';
import { runHeadless } from '../src/core/simulation';
import { placementValid } from '../src/core/geometry';
import { CATALOG } from '../src/core/catalog';
import type { Placement } from '../src/core/types';

const lv = LEVELS.find((l) => l.id === process.env.LEVEL)!;
const R = Number(process.env.R ?? 60), ST = Number(process.env.ST ?? 10);
const win = (sol: Placement[]) => { const all = [...lv.parts, ...sol]; return all.every((p) => placementValid(p, all)) && runHeadless({ parts: all, goals: lv.goals, gravity: lv.gravity, air: lv.air }, 14).won; };
const nb = (sol: Placement[], i: number) => {
  let n = 0;
  for (const [dx, dy] of [[0, 0], [-10, 0], [10, 0], [0, -10], [0, 10], [-20, 0], [20, 0], [0, -20], [0, 20]]) if (win(sol.map((p, j) => (j === i ? { ...p, x: p.x + dx, y: p.y + dy } : p)))) n++;
  return n;
};
it('robust', () => {
  const sol = lv.solution!.map((p) => ({ ...p }));
  for (let round = 0; round < 2; round++) for (let i = 0; i < sol.length; i++) {
    const p0 = sol[i], m = CATALOG[p0.t];
    const as = m.rotStep ? [-1, 0, 1].map((k) => ((((p0.a ?? 0) + k * m.rotStep) % 360) + 360) % 360) : [p0.a];
    let best = { n: nb(sol, i), p: p0 };
    for (const a of as) for (let dx = -R; dx <= R; dx += ST) for (let dy = -R; dy <= R; dy += ST) {
      const q = { ...p0, x: p0.x + dx, y: p0.y + dy, ...(a !== undefined ? { a } : {}) };
      const cand = sol.map((p, j) => (j === i ? q : p));
      if (!win(cand)) continue;
      const n = nb(cand, i);
      if (n > best.n) best = { n, p: q };
    }
    sol[i] = best.p;
    console.log(`ROBUST ${lv.id} r${round} part${i} n=${best.n}/9 ${JSON.stringify(sol)}`);
  }
});
