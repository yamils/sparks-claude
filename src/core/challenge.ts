import type { Simulation } from './simulation';
import type { LevelData, Placement } from './types';
import type { PartType } from './types';

/**
 * Kept free of the physics engine and the parts catalogue (only types from them): the menus use
 * it before the game code has loaded. Headless runs live in ./challengeRun.ts.
 */
/** = STEPS_PER_SEC in ./simulation.ts (checked by tests/challenges.test.ts) */
export const SIM_STEPS_PER_SEC = 120;

/**
 * "Desafíos extra": optional variants of a level the player already solved, the replay value of
 * the classic puzzle games without changing the physics. Each one is a rule checked when the
 * machine wins (see challengeCheck); the per-level list, each with a reference solution that
 * proves it can be done, lives in src/levels/challenges.ts (tests/challenges.test.ts runs them).
 */
export type ChallengeRule =
  /** win without using this part type (it leaves the toolbox) */
  | { kind: 'without'; part: PartType }
  /** win placing at most this many parts */
  | { kind: 'budget'; max: number }
  /** every spark has to be collected before the machine wins */
  | { kind: 'sparks' }
  /** the same level with another gravity (0.17 = Moon, 2.5 = Jupiter, 1 = Earth) */
  | { kind: 'gravity'; g: number }
  /** the machine has to win before this many seconds */
  | { kind: 'fast'; sec: number };

export interface Challenge {
  /** stable id inside its level (progress is stored as `${level}/${id}`) */
  id: string;
  rule: ChallengeRule;
  /** reference solution under the rule (placements added by the player) */
  solution: Placement[];
}

export const GRAV = { moon: 0.17, jupiter: 2.5, earth: 1 } as const;

export const challengeKey = (levelId: string, ch: Challenge | string) => `${levelId}/${typeof ch === 'string' ? ch : ch.id}`;
/** where a challenge run keeps the player's machine (separate from the level's own draft) */
export const challengeDraftKey = (levelId: string, ch: Challenge | string) => `ch:${challengeKey(levelId, ch)}`;

/** what the board needs for a challenge run: the same level with the rule applied */
export function challengeLevel(lv: LevelData, ch: Challenge): LevelData {
  const out: LevelData = { ...lv, inventory: { ...lv.inventory }, solution: ch.solution.map((p) => ({ ...p })) };
  if (ch.rule.kind === 'without') delete out.inventory[ch.rule.part];
  if (ch.rule.kind === 'gravity') out.gravity = ch.rule.g;
  return out;
}

/** the parts limit of a challenge run (Infinity: no limit) */
export const partsLimit = (ch: Challenge | null | undefined) => (ch?.rule.kind === 'budget' ? ch.rule.max : Infinity);

export type ChallengeFail = 'usedPart' | 'tooMany' | 'missedSparks' | 'tooSlow' | 'notWon';

/**
 * Checks a finished run against the challenge rule. `mine` = the parts the player placed,
 * `sim` = the run (it has to be won; the time is when it won).
 */
export function challengeCheck(ch: Challenge, mine: Placement[], sim: Pick<Simulation, 'won' | 'wonAt' | 'steps' | 'sparksGot' | 'sparksTotal' | 'gravity'>): ChallengeFail | null {
  if (!sim.won) return 'notWon';
  const r = ch.rule;
  switch (r.kind) {
    case 'without': return mine.some((p) => p.t === r.part) ? 'usedPart' : null;
    case 'budget': return mine.length > r.max ? 'tooMany' : null;
    case 'sparks': return sim.sparksGot < sim.sparksTotal ? 'missedSparks' : null;
    case 'gravity': return Math.abs(sim.gravity - r.g) > 1e-6 ? 'notWon' : null;
    case 'fast': return winTime(sim) > r.sec ? 'tooSlow' : null;
  }
}

/** seconds of simulated time until the machine won */
/** when every goal was met: the simulation only calls it a win after the goals hold for 0.4 s
 *  (see Simulation.dwell), so that confirmation time is not counted against the player */
export const WIN_DWELL_SEC = 0.4;
export const winTime = (sim: Pick<Simulation, 'wonAt' | 'steps'>) => (sim.wonAt >= 0 ? Math.max(0, sim.wonAt / SIM_STEPS_PER_SEC - WIN_DWELL_SEC) : sim.steps / SIM_STEPS_PER_SEC);

