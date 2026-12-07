import { describe, expect, it } from 'vitest';
import Matter from 'matter-js';
import { PLAYGROUNDS, playgroundFor } from '../src/levels/playgrounds';
import { LEVELS } from '../src/levels/index';
import { CATALOG } from '../src/core/catalog';
import { placementValid } from '../src/core/geometry';
import { linkProblem } from '../src/core/links';
import { Simulation, STEPS_PER_SEC } from '../src/core/simulation';
import type { PartType } from '../src/core/types';

const { Body } = Matter;
type Sim = Simulation;
const of = (s: Sim, t: PartType) => s.parts.filter((p) => p.type === t);
const one = (s: Sim, t: PartType) => of(s, t)[0];

/**
 * What "the new part does something" means for each playground: checked on every physics step
 * of a headless run (true at any moment counts).
 */
const PROOF: Record<string, (s: Sim, start: Map<number, { x: number; y: number }>) => boolean> = {
  ice: (s, st) => { const [wood, ice] = of(s, 'crate'); return ice.main.position.x - st.get(ice.id)!.x > 150 && wood.main.position.x - st.get(wood.id)!.x < 80; },
  funnel: (s) => [one(s, 'ball'), one(s, 'steelball')].every((b) => b.main.position.y > 650 && Math.abs(b.main.position.x - 640) < 40),
  halfpipe: (s, st) => one(s, 'ball').main.position.x - st.get(one(s, 'ball').id)!.x > 250 && one(s, 'ball').main.position.y < 560,
  pendulum: (s, st) => one(s, 'ball').main.position.x - st.get(one(s, 'ball').id)!.x > 150,
  spring: (s) => of(s, 'spring').every((p) => (p.s.maxc ?? 0) > 1),
  conveyor: (s, st) => one(s, 'crate').main.position.x - st.get(one(s, 'crate').id)!.x > 80,
  cable: (s) => one(s, 'lamp').on,
  windmill: (s) => one(s, 'lamp').on && Math.abs(Body.getAngularVelocity(one(s, 'windmill').main)) > 0.02,
  bird: (s) => one(s, 'bird').main.position.x > 850 && one(s, 'lamp').on,
  cannon: (s, st) => s.parts.some((p) => p.s.fromCannon) && of(s, 'ball').some((b) => Math.abs(b.main.position.x - st.get(b.id)!.x) > 60 && st.get(b.id)!.x > 1000),
  gear: (s) => of(s, 'gear').every((g) => Math.abs(Body.getAngularVelocity(g.main)) > 0.01),
  scissors: (s) => !one(s, 'rope').alive,
  pulley: (s, st) => st.get(one(s, 'crate').id)!.y - one(s, 'crate').main.position.y > 60,
  rocket: (s) => of(s, 'rocket').every((r) => r.main.position.y < 600),
  hamster: (s) => one(s, 'lamp').on && (one(s, 'hamster').s.run ?? 0) > 0,
  solar: (s) => one(s, 'lamp').on,
  tap: (s) => of(s, 'bucket').every((b) => (b.s.water ?? 0) > 3),
  lens: (s) => !!one(s, 'balloon').s.popped || !one(s, 'balloon').alive,
};

/** first level (campaign order) whose board or toolbox has the part */
const firstWith = (t: PartType) => LEVELS.find((lv) => lv.parts.some((p) => p.t === t) || (lv.inventory[t] ?? 0) > 0)?.id;

describe('playgrounds before a new mechanic', () => {
  it('there are about a dozen, each for a different part and level', () => {
    expect(PLAYGROUNDS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PLAYGROUNDS.map((p) => p.part)).size).toBe(PLAYGROUNDS.length);
    expect(new Set(PLAYGROUNDS.map((p) => p.level)).size).toBe(PLAYGROUNDS.length);
  });

  for (const pg of PLAYGROUNDS) {
    describe(`${pg.icon} ${pg.part} (before ${pg.level})`, () => {
      it('is offered before the first level that brings in that part', () => {
        expect(firstWith(pg.part)).toBe(pg.level);
        expect(playgroundFor(pg.level)).toBe(pg);
      });
      it('has texts in both languages, the new part first in the toolbox and on the board', () => {
        expect(pg.say.es.length).toBeGreaterThan(20);
        expect(pg.say.en.length).toBeGreaterThan(20);
        expect(pg.tools[0]).toBe(pg.part);
        for (const t of pg.tools) expect(CATALOG[t], t).toBeDefined();
        expect(pg.setup.some((p) => p.t === pg.part)).toBe(true);
      });
      it('every part sits in a valid place (and links hook up)', () => {
        for (const p of pg.setup) {
          expect(placementValid(p, pg.setup), `${p.t}@${p.x},${p.y}`).toBe(true);
          if (CATALOG[p.t].link) expect(linkProblem(p, pg.setup), `${p.t} link`).toBe(null);
        }
      });
      it('the new part visibly does something when the kid taps ¡Arrancar!', () => {
        const proof = PROOF[pg.part];
        expect(proof, 'add a proof for this playground').toBeDefined();
        const s = new Simulation({ parts: pg.setup, goals: [] });
        const start = new Map(s.parts.map((p) => [p.id, { x: p.main?.position.x ?? 0, y: p.main?.position.y ?? 0 }]));
        let ok = false;
        while (!ok && s.steps < 10 * STEPS_PER_SEC) { s.step(); ok = proof(s, start); }
        expect(ok).toBe(true);
      });
    });
  }
});
