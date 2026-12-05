// Dev tool: measures every level's real difficulty without a screen.
//   npx vitest run -c scripts/vitest.config.ts scripts/curve.test.ts   (LEVEL=w1 to filter, K=samples)
// Writes docs/curva/medidas.json: parts to place, goals, decoys, tolerance to small errors and how
// much of the board works for each part (blind search). Links (belts, cords, cables) are not
// measured by the blind search: their difficulty is knowing what to connect, not where (see `links`).
import { it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { LEVELS } from '../src/levels';
import { BRIEFS } from '../src/levels/briefs';
import { CHALLENGES } from '../src/levels/challenges';
import { runHeadless } from '../src/core/simulation';
import { placementValid } from '../src/core/geometry';
import type { Placement } from '../src/core/types';
import { CATALOG } from '../src/core/catalog';

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

it('curve', () => {
  const only = process.env.LEVEL, K = Number(process.env.K ?? 30);
  const out: unknown[] = [];
  for (const lv of LEVELS) {
    if (only && !lv.id.startsWith(only)) continue;
    const t0 = Date.now();
    const sol = lv.solution!;
    const wins = (s: Placement[]) => { const all = [...lv.parts, ...s]; if (!all.every((p) => placementValid(p, all))) return null; return runHeadless({ parts: all, goals: lv.goals, gravity: lv.gravity, air: lv.air }, 20); };
    const best = wins(sol)!;
    // tolerance: move/turn one part at a time
    const tol = (d: number, da: number) => { let ok = 0, n = 0; for (let i = 0; i < sol.length; i++) for (const [dx, dy, a] of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, da], [0, 0, -da]]) { if (!dx && !dy && !a) continue; const r = wins(sol.map((p, j) => (j === i ? { ...p, x: p.x + dx, y: p.y + dy, a: ((p.a ?? 0) + a + 360) % 360 } : p))); if (r === null) continue; n++; if (r.won) ok++; } return n ? ok / n : 1; };
    const t10 = tol(10, 0), t20 = tol(20, 15), t40 = tol(40, 30);
    // blind search: one part anywhere on the board (others in place), K tries
    const area = sol.map((p, i) => { if (CATALOG[p.t].link) return null; let ok = 0, n = 0; for (let k = 0; k < K * 4 && n < K; k++) { const q = { ...p, x: 60 + rnd() * 1160, y: 60 + rnd() * 680, a: Math.floor(rnd() * 24) * 15 }; const r = wins(sol.map((s, j) => (j === i ? q : s))); if (r === null) continue; n++; if (r.won) ok++; } return n ? ok / n : 0; });
    const inv = Object.values(lv.inventory).reduce((a, b) => a + (b ?? 0), 0);
    const search = area.reduce((a: number, p) => (p === null ? a : a - Math.log10(Math.max(p, 0.5 / K))), 0);
    const links = sol.filter((p) => CATALOG[p.t].link).length;
    const row = { id: lv.id, world: lv.world, diff: BRIEFS[lv.id].diff, parts: sol.length, goals: lv.goals.length, decoys: inv - sol.length, links, sparks: best.sparksTotal, t10, t20, t40, area, search: +search.toFixed(2), time: +best.time.toFixed(1), challenges: (CHALLENGES[lv.id] ?? []).map((c) => c.rule.kind) };
    out.push(row);
    console.log(JSON.stringify(row), `${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  mkdirSync('docs/curva', { recursive: true });
  if (!only) writeFileSync('docs/curva/medidas.json', JSON.stringify(out, null, 1));
});
