import { runHeadless } from './simulation';
import { challengeCheck, challengeLevel, partsLimit, type Challenge } from './challenge';
import type { LevelData, PartType, Placement } from './types';

/** Runs a solution of a challenge headlessly: did it win, and did it follow the rule? */
export function runChallenge(lv: LevelData, ch: Challenge, mine: Placement[], seconds = 20) {
  const v = challengeLevel(lv, ch);
  const sim = runHeadless({ parts: [...v.parts, ...mine], goals: v.goals, gravity: v.gravity, air: v.air }, seconds);
  return { sim, fail: challengeCheck(ch, mine, sim) };
}

/** the parts a solution may use under a challenge (inventory without the banned part, parts budget) */
export function fitsInventory(lv: LevelData, ch: Challenge, mine: Placement[]) {
  const inv = challengeLevel(lv, ch).inventory;
  const used: Partial<Record<PartType, number>> = {};
  for (const p of mine) used[p.t] = (used[p.t] ?? 0) + 1;
  return Object.entries(used).every(([t, n]) => n! <= (inv[t as PartType] ?? 0)) && mine.length <= partsLimit(ch);
}
