// Builds the "Modo ingeniero" (engineer mode) version of every level that can have one: the same
// level, but some fixed parts of its machine come apart and go to the toolbox, so the player has
// to build more of the machine. That is how the classic puzzle games get harder: fewer fixed
// parts, more to build. Everything is checked with the real simulation:
//  - every part taken apart is needed (without it the reference machine fails);
//  - the player can place it as it was (it fits on the board, its angle, length, side and switch
//    are things the player can set);
//  - it is not tied to a fixed belt, cord or cable;
//  - the whole machine (taken parts + the level's own solution) still forgives ±10 px nudges.
//   npx vite-node scripts/gen-build.ts   (writes src/levels/build.gen.ts)
import { writeFileSync } from 'node:fs';
import { LEVELS } from '../src/levels';
import { runHeadless } from '../src/core/simulation';
import { CATALOG } from '../src/core/catalog';
import { corners, placementValid } from '../src/core/geometry';
import { challengeLevel, type Challenge } from '../src/core/challenge';
import type { LevelData, PartType, Placement } from '../src/core/types';

/** parts a player already knows how to place and that make sense to build */
const OK = new Set<PartType>(['plank', 'wall', 'trampoline', 'spring', 'fan', 'conveyor', 'magnet', 'mirror', 'lens', 'cactus', 'seesaw', 'wheel', 'gear', 'barmagnet', 'pulley', 'pipe', 'flashlight', 'motor', 'battery', 'solar', 'windmill', 'switch', 'rocket', 'scissors']);
/** at most this many parts to place in the engineer version (the level's own + the taken ones) */
const MAX_TOTAL = 6;
const takeFor = (world: number) => (world <= 3 ? 2 : world <= 6 ? 3 : 4);

const run = (lv: LevelData, parts: Placement[]) => {
  if (!parts.every((p) => placementValid(p, parts))) return null;
  return runHeadless({ parts, goals: lv.goals, gravity: lv.gravity, air: lv.air }, 20).won;
};

/** the part as a player can build it from the toolbox: angle, length and position on the steps the
 *  game snaps to (designers sometimes place fixed parts between steps); null if it can't be built */
function asPlayer(p: Placement): Placement | null {
  const m = CATALOG[p.t];
  if (p.wt || p.bo || (p.f && !m.flippable) || (p.off && !m.switchable)) return null;
  const { lock: _l, ...q } = p;
  q.x = Math.round(p.x / 10) * 10; q.y = Math.round(p.y / 10) * 10;
  if (p.a) { if (!m.rotStep) return null; q.a = (Math.round(p.a / m.rotStep) * m.rotStep) % 360; if (!q.a) delete q.a; }
  if (p.w !== undefined) {
    if (!m.resizable) return null;
    const r = m.resizable;
    q.w = Math.max(r.min, Math.min(r.max, r.min + Math.round((p.w - r.min) / r.step) * r.step));
  }
  return corners(q).every((v) => v.x >= 0 && v.x <= 1280 && v.y >= 0 && v.y <= 800) ? q : null;
}

/** a fixed link (belt, cord, cable) hangs from it: moving it would leave the link dangling */
const tied = (p: Placement, parts: Placement[]) => parts.some((l) => CATALOG[l.t].link && [[l.x, l.y], [l.x2, l.y2], [l.px, l.py]].some(([x, y]) => x !== undefined && Math.hypot(x - p.x, y! - p.y) < 60));

/** share of ±10 px nudges of single player parts that still win */
function tolerance(lv: LevelData, ch: Challenge) {
  const v = challengeLevel(lv, ch);
  let ok = 0, n = 0;
  ch.solution.forEach((p, i) => {
    if (CATALOG[p.t].link) return;
    for (const [dx, dy] of [[10, 0], [-10, 0], [0, 10], [0, -10]]) {
      const s = ch.solution.map((q, j) => (j === i ? { ...q, x: q.x + dx, y: q.y + dy } : q));
      const r = run(v, [...v.parts, ...s]);
      if (r === null) continue;
      n++; if (r) ok++;
    }
  });
  return n ? ok / n : 1;
}

const make = (lv: LevelData, take: Placement[]): Challenge => ({
  id: 'build',
  rule: { kind: 'build', take: take.map((p) => ({ t: p.t, x: p.x, y: p.y })) },
  solution: [...take.map((p) => asPlayer(p)!), ...lv.solution!],
});

const out: Record<string, Challenge> = {};
for (const lv of LEVELS) {
  const sol = lv.solution!;
  const room = Math.min(takeFor(lv.world), MAX_TOTAL - sol.length);
  if (room < 1) { console.log(`--  ${lv.id} no room`); continue; }
  const cands = lv.parts.filter((p) => p.lock && OK.has(p.t) && !CATALOG[p.t].link && asPlayer(p) && !tied(p, lv.parts))
    .filter((p) => run(lv, [...lv.parts.filter((q) => q !== p), ...sol]) === false)
    .map((p) => ({ p, tol: tolerance(lv, make(lv, [p])) }))
    .filter((c) => c.tol >= 0.5)
    .sort((a, b) => b.tol - a.tol);
  // greedy: add the most forgiving parts first, keeping the whole machine forgiving; one of each type first
  const take: Placement[] = [];
  for (const pass of [0, 1]) for (const c of cands) {
    if (take.length >= room || take.includes(c.p)) continue;
    if (pass === 0 && take.some((q) => q.t === c.p.t)) continue;
    const ch = make(lv, [...take, c.p]);
    const v = challengeLevel(lv, ch);
    if (run(v, [...v.parts, ...ch.solution]) !== true) continue;
    if (tolerance(lv, ch) < 0.5) continue;
    take.push(c.p);
  }
  if (!take.length) { console.log(`--  ${lv.id} nothing to take apart`); continue; }
  const ch = make(lv, take);
  out[lv.id] = ch;
  console.log(`ok  ${lv.id} +${take.length} (${take.map((p) => p.t).join(', ')}) → ${ch.solution.length} parts, tolerance ${tolerance(lv, ch).toFixed(2)}`);
}

writeFileSync('src/levels/build.gen.ts', `// GENERATED by scripts/gen-build.ts — do not edit. Regenerate: npx vite-node scripts/gen-build.ts
import type { Challenge } from '../core/challenge';

/** "Modo ingeniero": per level, fixed parts of the machine that come apart and go to the toolbox */
export const BUILD_CHALLENGES: Record<string, Challenge> = {
${Object.entries(out).map(([id, ch]) => `  ${JSON.stringify(id)}: ${JSON.stringify(ch)},`).join('\n')}
};
`);
console.log(`${Object.keys(out).length} levels with an engineer version`);
