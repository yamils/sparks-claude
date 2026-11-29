// Dev tool: grid-search one solution part (IDX) while the others stay fixed.
// LEVEL=w1-4 IDX=0 X=300,700,20 Y=250,500,20 A=0,330,345 W=120,160,200 npx vitest run scripts/grid.test.ts
import { it } from 'vitest';
import { LEVELS } from '../src/levels';
import { Simulation, STEPS_PER_SEC } from '../src/core/simulation';
import { placementValid } from '../src/core/geometry';
import type { Placement } from '../src/core/types';

const lv = LEVELS.find((l) => l.id === process.env.LEVEL)!;
const idx = Number(process.env.IDX ?? 0);
const rng = (s: string | undefined, d: number[]) => { if (!s) return d; const [a, b, st] = s.split(',').map(Number); const r = []; for (let v = a; v <= b; v += st) r.push(v); return r; };
const list = (s: string | undefined, d: (number | undefined)[]) => (s ? s.split(',').map(Number) : d);
function win(sol: Placement[]) {
  const all = [...lv.parts, ...sol];
  if (!all.every((p) => placementValid(p, all))) return -1;
  const sim = new Simulation({ parts: all, goals: lv.goals, gravity: lv.gravity, air: lv.air });
  while (!sim.won && sim.steps < 12 * STEPS_PER_SEC) sim.step();
  return sim.won ? 1 + sim.sparksGot : 0;
}
it('grid', () => {
  const base = lv.solution!;
  const p0 = base[idx];
  const xs = rng(process.env.X, [p0.x]), ys = rng(process.env.Y, [p0.y]);
  const as = list(process.env.A, [p0.a]), ws = list(process.env.W, [p0.w]);
  const res = new Map<string, number>();
  let wins = 0, valid = 0;
  for (const a of as) for (const w of ws) for (const x of xs) for (const y of ys) {
    const q: Placement = { ...p0, x, y, a, w };
    if (a === undefined) delete q.a; if (w === undefined) delete q.w;
    const sol = base.map((p, i) => (i === idx ? q : p));
    const r = win(sol);
    res.set(`${a}|${w}|${x}|${y}`, r);
    if (r >= 0) valid++; if (r > 0) wins++;
  }
  // robustness = number of winning neighbours (same a,w; +-1 grid step)
  const sx = xs[1] - xs[0] || 1, sy = ys[1] - ys[0] || 1;
  const scored = [...res.entries()].filter(([, r]) => r > 0).map(([k, r]) => {
    const [a, w, x, y] = k.split('|');
    let n = 0;
    for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) if ((res.get(`${a}|${w}|${+x + dx * sx}|${+y + dy * sy}`) ?? 0) > 0) n++;
    return { k, r, n };
  }).sort((A, B) => B.n * 10 + B.r - (A.n * 10 + A.r));
  console.log(`GRID ${lv.id}#${idx}: ${wins} wins / ${valid} valid placements`);
  for (const s of scored.slice(0, 6)) console.log(`GRID   a|w|x|y=${s.k} sparks+1=${s.r} neighbours=${s.n}/9`);
});
