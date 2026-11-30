import { describe, expect, it } from 'vitest';
import { CATALOG } from '../src/core/catalog';
import { corners, placementValid } from '../src/core/geometry';
import { SIM_STEPS_PER_SEC, challengeCheck, challengeLevel, partsLimit, type Challenge } from '../src/core/challenge';
import { fitsInventory, runChallenge } from '../src/core/challengeRun';
import { STEPS_PER_SEC } from '../src/core/simulation';
import { LEVELS, WORLDS } from '../src/levels';
import { CHALLENGES } from '../src/levels/challenges';

const level = (id: string) => LEVELS.find((l) => l.id === id)!;
const entries = Object.entries(CHALLENGES).flatMap(([id, list]) => list.map((ch) => [`${id}/${ch.id}`, id, ch] as const));

describe('extra challenges catalogue', () => {
  it('belong to real levels, with unique ids inside each level and 1–3 per level', () => {
    for (const [id, list] of Object.entries(CHALLENGES)) {
      expect(level(id), id).toBeDefined();
      expect(list.length, id).toBeGreaterThanOrEqual(1);
      expect(list.length, id).toBeLessThanOrEqual(3);
      expect(new Set(list.map((c) => c.id)).size, id).toBe(list.length);
    }
  });

  it('cover most of the game: at least 60 levels, many with two or more, in every world', () => {
    const levels = Object.keys(CHALLENGES);
    expect(levels.length).toBeGreaterThanOrEqual(60);
    expect(levels.filter((id) => CHALLENGES[id].length >= 2).length).toBeGreaterThanOrEqual(25);
    for (const w of WORLDS) expect(levels.filter((id) => level(id).world === w.n).length, `world ${w.n}`).toBeGreaterThanOrEqual(3);
  });

  it('mix the rule types', () => {
    const kinds = new Set(entries.map(([, , ch]) => ch.rule.kind));
    for (const k of ['without', 'budget', 'sparks', 'gravity', 'fast']) expect(kinds.has(k as Challenge['rule']['kind']), k).toBe(true);
  });
});

describe('challenge rules', () => {
  const won = { won: true, wonAt: 3 * STEPS_PER_SEC, steps: 3 * STEPS_PER_SEC, sparksGot: 2, sparksTotal: 2, gravity: 1 };
  const plank = { t: 'plank' as const, x: 100, y: 100 };
  it('"sin pieza" rejects a machine that uses the banned part', () => {
    const ch: Challenge = { id: 'x', rule: { kind: 'without', part: 'trampoline' }, solution: [] };
    expect(challengeCheck(ch, [plank], won)).toBeNull();
    expect(challengeCheck(ch, [plank, { t: 'trampoline', x: 300, y: 300 }], won)).toBe('usedPart');
    expect(challengeLevel(level('w2-2'), ch).inventory.trampoline).toBeUndefined();
  });
  it('the parts budget counts every placed part', () => {
    const ch: Challenge = { id: 'x', rule: { kind: 'budget', max: 1 }, solution: [] };
    expect(partsLimit(ch)).toBe(1);
    expect(challengeCheck(ch, [plank], won)).toBeNull();
    expect(challengeCheck(ch, [plank, plank], won)).toBe('tooMany');
  });
  it('counts time like the simulation does', () => expect(SIM_STEPS_PER_SEC).toBe(STEPS_PER_SEC));
  it('sparks, time and gravity', () => {
    expect(challengeCheck({ id: 's', rule: { kind: 'sparks' }, solution: [] }, [], { ...won, sparksGot: 1 })).toBe('missedSparks');
    expect(challengeCheck({ id: 'f', rule: { kind: 'fast', sec: 2 }, solution: [] }, [], won)).toBe('tooSlow');
    expect(challengeCheck({ id: 'f', rule: { kind: 'fast', sec: 4 }, solution: [] }, [], won)).toBeNull();
    expect(challengeCheck({ id: 'm', rule: { kind: 'gravity', g: 0.17 }, solution: [] }, [], { ...won, gravity: 0.17 })).toBeNull();
    expect(challengeCheck({ id: 'm', rule: { kind: 'gravity', g: 0.17 }, solution: [] }, [], won)).toBe('notWon');
    expect(challengeCheck({ id: 'm', rule: { kind: 'sparks' }, solution: [] }, [], { ...won, won: false })).toBe('notWon');
  });
});

describe.each(entries)('challenge %s', (_k, id, ch) => {
  const lv = level(id);
  const ref = lv.solution!;

  it('is a fair variant of the level (the rule really changes something)', () => {
    const r = ch.rule;
    if (r.kind === 'without') {
      expect(ref.some((p) => p.t === r.part), 'the classic solution uses the banned part').toBe(true);
      expect(Object.entries(lv.inventory).some(([t, n]) => t !== r.part && (n ?? 0) > 0), 'other parts are left').toBe(true);
    }
    if (r.kind === 'budget') expect(r.max).toBeLessThan(ref.length);
    if (r.kind === 'gravity') expect(Math.abs(r.g - (lv.gravity ?? 1))).toBeGreaterThan(0.1);
  });

  it('its reference solution uses allowed parts, placed validly', () => {
    expect(ch.solution.length).toBeGreaterThan(0);
    expect(fitsInventory(lv, ch, ch.solution)).toBe(true);
    const all = [...challengeLevel(lv, ch).parts, ...ch.solution];
    for (const p of all) expect(placementValid(p, all), `${p.t}@${p.x},${p.y}`).toBe(true);
    // the player can build it: the part's rotation steps, on the visible board where a finger can drop it
    for (const p of ch.solution) {
      if (CATALOG[p.t].link) continue;
      for (const v of corners(p)) expect(v.y >= 0 && v.x >= 0 && v.x <= 1280, `${p.t}@${p.x},${p.y} off the board`).toBe(true);
      if (p.a && CATALOG[p.t].rotStep) expect(p.a % CATALOG[p.t].rotStep, `${p.t} angle`).toBe(0);
    }
  });

  it('is solvable: the reference solution wins under the rule', () => {
    const { sim, fail } = runChallenge(lv, ch, ch.solution);
    expect(sim.won).toBe(true);
    expect(fail).toBeNull();
  });

  it('cannot be won without placing anything', () => {
    expect(runChallenge(lv, ch, []).sim.won).toBe(false);
  });

  // a challenge is a new puzzle: the level's classic solution doesn't pass it
  // (a gravity trip may keep it only when it is the level's single challenge)
  it('rejects the level’s original reference solution', () => {
    const { sim, fail } = runChallenge(lv, ch, ref);
    if (ch.rule.kind === 'gravity' && CHALLENGES[id].length === 1 && !fail) return;
    expect(fail, `won=${sim.won}`).not.toBeNull();
  });
});
