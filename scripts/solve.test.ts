// Dev tool: coordinate-descent solver with a shaped objective (how close we got).
// LEVEL=w1-2 ROUNDS=2 npx vitest run scripts/solve.test.ts
import { it } from 'vitest';
import { LEVELS } from '../src/levels';
import { Simulation, STEPS_PER_SEC } from '../src/core/simulation';
import { placementValid } from '../src/core/geometry';
import { CATALOG } from '../src/core/catalog';
import type { Placement } from '../src/core/types';

const lv = LEVELS.find((l) => l.id === process.env.LEVEL)!;
const R = Number(process.env.R ?? 200), ST = Number(process.env.ST ?? 40);

function score(sol: Placement[]) {
  const all = [...lv.parts, ...sol];
  if (!all.every((p) => placementValid(p, all))) return -1e9;
  const sim = new Simulation({ parts: all, goals: lv.goals, gravity: lv.gravity, air: lv.air });
  let best = 1e9;
  const near = () => {
    let d = 0;
    for (const g of lv.goals) {
      let m = 1e9;
      const P = sim.parts;
      if (g.type === 'inBasket') for (const b of P.filter((p) => p.type === 'basket')) for (const o of P.filter((p) => p.alive && (g.target ? p.type === g.target : CATALOG[p.type].dynamic))) m = Math.min(m, Math.hypot(o.main.position.x - b.p.x, o.main.position.y - b.p.y));
      if (g.type === 'popBalloons') { const bs = P.filter((p) => p.type === 'balloon'); m = bs.filter((b) => !b.s.popped).length * 300; for (const b of bs.filter((b) => !b.s.popped)) for (const c of P.filter((p) => p.type === 'cactus')) m = Math.min(m, Math.hypot(b.main.position.x - c.p.x, b.main.position.y - c.p.y)); }
      if (g.type === 'lampOn') { if (P.some((p) => p.type === 'lamp' && p.on)) m = 0; else for (const b of P.filter((p) => p.type === 'button')) for (const o of P.filter((p) => p.alive && CATALOG[p.type].dynamic)) m = Math.min(m, Math.hypot(o.main.position.x - b.p.x, o.main.position.y - b.p.y)); }
      if (g.type === 'dominoes') m = P.filter((p) => p.type === 'domino' && Math.abs(Math.sin(p.main.angle)) < 0.5).length * 50;
      d += m;
    }
    return d;
  };
  while (!sim.won && sim.steps < 12 * STEPS_PER_SEC) { sim.step(); if (sim.steps % 6 === 0) best = Math.min(best, near()); }
  return sim.won ? 10000 - sim.time * 10 + sim.sparksGot * 100 : -best;
}
it('solve', () => {
  let sol = lv.solution!.map((p) => ({ ...p }));
  let cur = score(sol);
  console.log(`SOLVE ${lv.id} start score ${cur.toFixed(0)}`);
  for (let round = 0; round < Number(process.env.ROUNDS ?? 2); round++) {
    for (let i = 0; i < sol.length; i++) {
      const p0 = sol[i], m = CATALOG[p0.t];
      const as = m.rotStep ? [-3, -2, -1, 0, 1, 2, 3].map((k) => ((((p0.a ?? 0) + k * m.rotStep) % 360) + 360) % 360) : [p0.a];
      const ws = m.resizable ? [-2, -1, 0, 1, 2].map((k) => Math.max(m.resizable!.min, Math.min(m.resizable!.max, (p0.w ?? m.resizable!.def) + k * m.resizable!.step))) : [p0.w];
      let best = { s: cur, p: p0 };
      for (const a of [...new Set(as)]) for (const w of [...new Set(ws)]) for (let dx = -R; dx <= R; dx += ST) for (let dy = -R; dy <= R; dy += ST) {
        const q: Placement = { ...p0, x: p0.x + dx, y: p0.y + dy };
        if (a !== undefined) q.a = a; if (w !== undefined) q.w = w;
        const s = score(sol.map((p, j) => (j === i ? q : p)));
        if (s > best.s) best = { s, p: q };
      }
      sol[i] = best.p; cur = best.s;
      console.log(`SOLVE  r${round} part${i} -> ${cur.toFixed(0)} ${JSON.stringify(sol)}`);
    }
  }
});
