// Dev tool: looks for reference solutions of the "Desafíos extra" (src/levels/challenges.ts).
// For every level it tries each challenge type, starting from the level's own solution, with a
// hill climb on a shaped score (how close the run got, see core/learn.ts ApproachTracker), and
// prints one JSON line per challenge it could prove.
//   LEVELS=w1-1,w2-3 KINDS=moon,jupiter,without,budget,sparks,fast ITERS=900 npx vite-node scripts/challenge-search.ts
import { LEVELS } from '../src/levels';
import { Simulation, STEPS_PER_SEC, runHeadless } from '../src/core/simulation';
import { corners, placementValid } from '../src/core/geometry';
import { CATALOG } from '../src/core/catalog';
import { ApproachTracker, probesOf } from '../src/core/learn';
import { GRAV, challengeLevel, type Challenge, type ChallengeRule } from '../src/core/challenge';
import { fitsInventory, runChallenge } from '../src/core/challengeRun';
import type { LevelData, PartType, Placement } from '../src/core/types';

const ids = process.env.LEVELS ? process.env.LEVELS.split(',') : LEVELS.map((l) => l.id);
const KINDS = (process.env.KINDS ?? 'moon,jupiter,without,budget,sparks,fast').split(',');
const ITERS = Number(process.env.ITERS ?? 900);
let seed = Number(process.env.SEED ?? 7);
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const pick = <T>(a: T[]) => a[Math.floor(rnd() * a.length)];
const snap = (v: number) => Math.round(v / 10) * 10;

function refRun(lv: LevelData, gravity = lv.gravity) {
  return runHeadless({ parts: [...lv.parts, ...lv.solution!], goals: lv.goals, gravity, air: lv.air }, 20);
}

/** the player can only drop parts on the visible board */
export const onBoard = (p: Placement) => CATALOG[p.t].link || corners(p).every((v) => v.x >= 0 && v.x <= 1280 && v.y >= 0);

/** shaped score of a candidate: >= 1e6 means it wins under the rule */
function score(lv: LevelData, ch: Challenge, sol: Placement[], maxSec: number): number {
  if (!fitsInventory(lv, ch, sol)) return -1e9;
  const v = challengeLevel(lv, ch);
  const all = [...v.parts, ...sol];
  if (!all.every((p) => placementValid(p, all)) || !sol.every(onBoard)) return -1e9;
  const sim = new Simulation({ parts: all, goals: v.goals, gravity: v.gravity, air: v.air });
  const tr = new ApproachTracker(v.goals);
  let metBest = 0, still = 0;
  const max = maxSec * STEPS_PER_SEC;
  while (!sim.won && sim.steps < max) {
    sim.step();
    if (sim.steps % 6 === 0) {
      tr.sample(probesOf(sim));
      metBest = Math.max(metBest, sim.goalStatus().filter(Boolean).length);
      // nothing moves any more: the run is over
      const moving = sim.dynamic.some((b) => b.speed > 0.05 || Math.abs(b.angularSpeed) > 0.003);
      still = moving ? 0 : still + 6;
      if (still > 180 && sim.steps > 240) break;
    }
  }
  const r = ch.rule;
  const sparks = sim.sparksGot * (r.kind === 'sparks' ? 400 : 0);
  if (sim.won) {
    if (r.kind === 'sparks' && sim.sparksGot < sim.sparksTotal) return 20000 + sparks;
    if (r.kind === 'fast' && sim.wonAt / STEPS_PER_SEC > r.sec) return 20000 - (sim.wonAt / STEPS_PER_SEC) * 500;
    return 1e6;
  }
  let d = 0;
  v.goals.forEach((_, i) => {
    const a = tr.bestOf(i);
    if (!a) d += 700;
    else if (a.kind === 'dist') d += Math.min(700, a.d);
    else d += a.of ? (1 - a.n / a.of) * 500 : 500;
  });
  return metBest * 1000 - d + sparks;
}

/** move a part and drag along the ends of the links that hang from it */
function moveWith(sol: Placement[], i: number, q: Placement): Placement[] {
  const p0 = sol[i];
  const dx = q.x - p0.x, dy = q.y - p0.y;
  return sol.map((p, j) => {
    if (j === i) return q;
    if (!CATALOG[p.t].link || CATALOG[p0.t].link || (!dx && !dy)) return p;
    const n = { ...p };
    if (Math.hypot(p.x - p0.x, p.y - p0.y) < 50) { n.x += dx; n.y += dy; }
    if (p.x2 !== undefined && Math.hypot(p.x2 - p0.x, p.y2! - p0.y) < 50) { n.x2 = p.x2 + dx; n.y2 = p.y2! + dy; }
    if (p.px !== undefined && Math.hypot(p.px - p0.x, p.py! - p0.y) < 50) { n.px = p.px + dx; n.py = p.py! + dy; }
    return n;
  });
}

function mutate(lv: LevelData, ch: Challenge, sol: Placement[], big: boolean): Placement[] {
  const inv = challengeLevel(lv, ch).inventory;
  const roll = rnd();
  const movable = sol.map((p, i) => i).filter((i) => !CATALOG[sol[i].t].link);
  // add a part the inventory still has (no links: they need two ends)
  const spare = (Object.keys(inv) as PartType[]).filter((t) => !CATALOG[t].link && (inv[t] ?? 0) > sol.filter((p) => p.t === t).length);
  const limit = ch.rule.kind === 'budget' ? ch.rule.max : Infinity;
  if ((roll < 0.12 || !movable.length) && spare.length && sol.length < limit) {
    const t = pick(spare), m = CATALOG[t];
    const near = movable.length && rnd() < 0.5 ? sol[pick(movable)] : pick(lv.parts);
    const q: Placement = { t, x: snap(near.x + (rnd() - 0.5) * 500), y: snap(near.y + (rnd() - 0.5) * 400) };
    if (m.rotStep) q.a = Math.floor(rnd() * (360 / m.rotStep)) * m.rotStep;
    if (m.resizable) q.w = m.resizable.def;
    return [...sol, q];
  }
  if (roll < 0.16 && movable.length > 1 && ch.rule.kind !== 'budget') {
    const i = pick(movable);
    return sol.filter((_, j) => j !== i);
  }
  if (!movable.length) return sol;
  const i = pick(movable), p0 = sol[i], m = CATALOG[p0.t];
  const R = big ? 240 : 60;
  const q: Placement = { ...p0 };
  const what = rnd();
  if (what < 0.55 || (!m.rotStep && !m.resizable)) { q.x = snap(p0.x + (rnd() - 0.5) * 2 * R); q.y = snap(p0.y + (rnd() - 0.5) * 2 * R); }
  else if (what < 0.8 && m.rotStep) q.a = ((((p0.a ?? 0) + (Math.floor(rnd() * 7) - 3) * m.rotStep) % 360) + 360) % 360;
  else if (m.resizable) q.w = Math.max(m.resizable.min, Math.min(m.resizable.max, (p0.w ?? m.resizable.def) + (Math.floor(rnd() * 5) - 2) * m.resizable.step));
  else if (m.flippable) q.f = !p0.f;
  if (rnd() < 0.3) { q.x = snap(q.x + (rnd() - 0.5) * 40); q.y = snap(q.y + (rnd() - 0.5) * 40); }
  return moveWith(sol, i, q);
}

/** drop links whose ends no longer sit on parts */
const clean = (lv: LevelData, sol: Placement[]) => { const all = [...lv.parts, ...sol]; return sol.filter((p) => !CATALOG[p.t].link || placementValid(p, all)); };

function climb(lv: LevelData, ch: Challenge, starts: Placement[][], maxSec: number): Placement[] | null {
  let bestAll: { s: number; sol: Placement[] } | null = null;
  const per = Math.ceil(ITERS / starts.length);
  for (const st of starts) {
    let cur = clean(lv, st), cs = score(lv, ch, cur, maxSec);
    if (cs >= 1e6) return cur;
    let stale = 0;
    for (let k = 0; k < per; k++) {
      const cand = mutate(lv, ch, cur, stale > 40 || rnd() < 0.25);
      const s = score(lv, ch, cand, maxSec);
      if (s >= 1e6) return cand;
      if (s >= cs) { if (s > cs) stale = 0; cur = cand; cs = s; } else stale++;
      if (stale > 120) { // restart from the best so far with a kick
        stale = 0;
        if (bestAll && rnd() < 0.5) { cur = bestAll.sol; cs = bestAll.s; } else { cur = clean(lv, st); cs = score(lv, ch, cur, maxSec); }
      }
      if (!bestAll || cs > bestAll.s) bestAll = { s: cs, sol: cur };
    }
  }
  return null;
}

/** how many ±10 px nudges of single parts still win (kids drag imprecisely) */
function robustness(lv: LevelData, ch: Challenge, sol: Placement[]) {
  let ok = 0, total = 0;
  for (const [dx, dy] of [[-10, 0], [10, 0], [0, -10], [0, 10]]) for (let i = 0; i < sol.length; i++) {
    if (CATALOG[sol[i].t].link) continue;
    const s2 = moveWith(sol, i, { ...sol[i], x: sol[i].x + dx, y: sol[i].y + dy });
    const v = challengeLevel(lv, ch), all = [...v.parts, ...s2];
    if (!all.every((p) => placementValid(p, all))) continue;
    total++;
    if (!runChallenge(lv, ch, s2).fail) ok++;
  }
  return total ? ok / total : 1;
}

/** nudge parts toward the middle of the winning region (like scripts/robust.test.ts) */
function polish(lv: LevelData, ch: Challenge, sol: Placement[]) {
  let cur = sol, r = robustness(lv, ch, cur);
  for (let round = 0; round < 2 && r < 0.75; round++) for (let i = 0; i < cur.length; i++) {
    if (CATALOG[cur[i].t].link) continue;
    for (const [dx, dy] of [[-20, 0], [20, 0], [0, -20], [0, 20], [-10, 0], [10, 0], [0, -10], [0, 10]]) {
      const cand = moveWith(cur, i, { ...cur[i], x: cur[i].x + dx, y: cur[i].y + dy });
      if (!fitsInventory(lv, ch, cand) || runChallenge(lv, ch, cand).fail) continue;
      const v = challengeLevel(lv, ch), all = [...v.parts, ...cand];
      if (!all.every((p) => placementValid(p, all))) continue;
      const rc = robustness(lv, ch, cand);
      if (rc > r) { cur = cand; r = rc; }
    }
  }
  return { sol: cur, r };
}

function emit(lv: LevelData, ch: Challenge, sol: Placement[], extra: Record<string, unknown> = {}) {
  const p = polish(lv, ch, sol);
  const { sim } = runChallenge(lv, ch, p.sol);
  console.log('CH ' + JSON.stringify({ level: lv.id, id: ch.id, rule: ch.rule, solution: p.sol, robust: +p.r.toFixed(2), time: +(sim.wonAt / STEPS_PER_SEC).toFixed(2), ...extra }));
}

for (const id of ids) {
  const lv = LEVELS.find((l) => l.id === id)!;
  const ref = lv.solution!;
  const base = refRun(lv);
  const refT = base.wonAt / STEPS_PER_SEC;
  const tried = (rule: ChallengeRule, chId: string, starts: Placement[][], maxSec = Math.min(20, Math.max(9, refT * 2 + 4))) => {
    const ch: Challenge = { id: chId, rule, solution: [] };
    const t0 = Date.now();
    const sol = climb(lv, ch, starts, maxSec);
    if (sol) emit(lv, ch, sol, { ms: Date.now() - t0 });
    else console.log(`MISS ${lv.id} ${chId} ${Date.now() - t0}ms`);
  };
  const g0 = lv.gravity ?? 1;
  if (KINDS.includes('moon') && g0 > 0.3) {
    if (refRun(lv, GRAV.moon).won) console.log(`TRIVIAL ${lv.id} moon`);
    else tried({ kind: 'gravity', g: GRAV.moon }, 'moon', [ref], 20);
  }
  if (KINDS.includes('jupiter') && g0 < 2) {
    if (refRun(lv, GRAV.jupiter).won) console.log(`TRIVIAL ${lv.id} jupiter`);
    else tried({ kind: 'gravity', g: GRAV.jupiter }, 'jupiter', [ref]);
  }
  if (KINDS.includes('earth') && Math.abs(g0 - 1) > 0.1) {
    if (refRun(lv, 1).won) console.log(`TRIVIAL ${lv.id} earth`);
    else tried({ kind: 'gravity', g: GRAV.earth }, 'earth', [ref]);
  }
  if (KINDS.includes('without')) {
    for (const t of [...new Set(ref.map((p) => p.t))]) {
      if (CATALOG[t].link) continue;
      const others = Object.keys(lv.inventory).filter((k) => k !== t && (lv.inventory[k as PartType] ?? 0) > 0);
      if (!others.length) continue;
      tried({ kind: 'without', part: t }, `no-${t}`, [ref.filter((p) => p.t !== t)]);
    }
  }
  if (KINDS.includes('budget') && ref.filter((p) => !CATALOG[p.t].link).length >= 2) {
    const starts = ref.map((_, i) => ref.filter((__, j) => j !== i)).filter((s) => s.some((p) => !CATALOG[p.t].link));
    tried({ kind: 'budget', max: ref.length - 1 }, 'budget', starts);
  }
  if (KINDS.includes('sparks') && base.sparksGot < base.sparksTotal) tried({ kind: 'sparks' }, 'sparks', [ref]);
  if (KINDS.includes('fast') && refT >= 3) {
    const sec = Math.max(2, Math.floor(refT * Number(process.env.FASTF ?? 0.7)));
    tried({ kind: 'fast', sec }, 'fast', [ref]);
  }
}
