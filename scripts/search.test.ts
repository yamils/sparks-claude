// Dev tool: random-search robust solutions for a level.
// LEVEL=w1-1 N=300 npx vitest run scripts/search.test.ts
import { it } from 'vitest';
import { LEVELS } from '../src/levels';
import { Simulation, STEPS_PER_SEC } from '../src/core/simulation';
import { placementValid } from '../src/core/geometry';
import { CATALOG } from '../src/core/catalog';
import type { Placement } from '../src/core/types';
import { mulberry } from '../src/render/renderer.math';

const lv = LEVELS.find((l) => l.id === process.env.LEVEL)!;
const N = Number(process.env.N ?? 300);
const R = Number(process.env.R ?? 160);
const rnd = mulberry(Number(process.env.SEED ?? 1));
const snap = (v: number) => Math.round(v / 10) * 10;

function test(sol: Placement[], secs = 14) {
  const all = [...lv.parts, ...sol];
  if (!all.every((p) => placementValid(p, all))) return null;
  const sim = new Simulation({ parts: all, goals: lv.goals, gravity: lv.gravity, air: lv.air });
  while (!sim.won && sim.steps < secs * STEPS_PER_SEC) sim.step();
  return sim.won ? { t: sim.time, sparks: sim.sparksGot } : null;
}
function perturb(p: Placement, r: number, angSteps: number): Placement {
  const m = CATALOG[p.t];
  const q: Placement = { ...p, x: snap(p.x + (rnd() * 2 - 1) * r), y: snap(p.y + (rnd() * 2 - 1) * r) };
  if (m.rotStep && angSteps) q.a = (((p.a ?? 0) + m.rotStep * Math.round((rnd() * 2 - 1) * angSteps)) % 360 + 360) % 360;
  if (m.resizable && angSteps) { const rz = m.resizable; q.w = Math.max(rz.min, Math.min(rz.max, (p.w ?? rz.def) + rz.step * Math.round((rnd() * 2 - 1) * 2))); }
  return q;
}
function robustness(sol: Placement[]) {
  let ok = 0;
  for (let i = 0; i < 10; i++) if (test(sol.map((p) => perturb(p, 20, 0)))) ok++;
  return ok;
}
it('search', () => {
  const base = lv.solution!;
  const wins: { sol: Placement[]; t: number; sparks: number; rob: number }[] = [];
  const cur = test(base);
  if (cur) wins.push({ sol: base, ...cur, rob: robustness(base) });
  for (let i = 0; i < N; i++) {
    const sol = base.map((p) => perturb(p, R, 3));
    const r = test(sol);
    if (r) wins.push({ sol, ...r, rob: robustness(sol) });
  }
  wins.sort((a, b) => b.sparks * 3 + b.rob - (a.sparks * 3 + a.rob));
  console.log(`RESULT ${lv.id}: ${wins.length} wins / ${N}`);
  for (const w of wins.slice(0, 5)) console.log(`RESULT  sparks=${w.sparks} rob=${w.rob}/10 t=${w.t.toFixed(1)} ${JSON.stringify(w.sol)}`);
});
