import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { decodeLevel } from '../src/share';
import { isNameCode } from '../src/levelNames';
import { CATALOG } from '../src/core/catalog';
import { BOARD_H, BOARD_W, Simulation } from '../src/core/simulation';
import type { PartType, Placement } from '../src/core/types';

// Property-based checks (fast-check): instead of a few hand-picked cases, hundreds of random ones.

const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

describe('shared level codes never trust what arrives', () => {
  it('any text at all: no crash, and either nothing or a clean level', () => {
    fc.assert(fc.property(fc.string({ maxLength: 400 }), (s) => {
      const out = decodeLevel(s);
      if (out) expect(isNameCode(out.name)).toBe(true);
    }), { numRuns: 500 });
  });

  it('any JSON inside a real prefix: no crash; parts are real parts, sizes and counts bounded, names are word codes', () => {
    fc.assert(fc.property(fc.jsonValue({ maxDepth: 4 }), (v) => {
      const out = decodeLevel(`CHISPA1:${b64(JSON.stringify(v))}`);
      if (!out) return;
      expect(isNameCode(out.name)).toBe(true);
      expect(out.parts.length).toBeLessThanOrEqual(200);
      for (const p of out.parts) {
        expect(Object.prototype.hasOwnProperty.call(CATALOG, p.t)).toBe(true);
        expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
        if (p.w !== undefined) expect(p.w >= 40 && p.w <= 480).toBe(true);
      }
      for (const n of Object.values(out.inventory)) expect(n! >= 0 && n! <= 9).toBe(true);
    }), { numRuns: 400 });
  });
});

describe('physics stays sane', () => {
  // a few free bodies dropped anywhere above a floor of planks: no NaN, nothing falls through the ground
  const BODIES: PartType[] = ['ball', 'steelball', 'crate', 'domino', 'balloon'];
  const part = fc.record({ t: fc.constantFrom(...BODIES), x: fc.integer({ min: 60, max: BOARD_W - 60 }), y: fc.integer({ min: 40, max: 500 }) });
  it('random drops: positions stay finite and above the bottom of the board', () => {
    fc.assert(fc.property(fc.array(part, { minLength: 1, maxLength: 6 }), (parts) => {
      const sim = new Simulation({ parts: parts as Placement[], goals: [] });
      for (let i = 0; i < 360; i++) sim.step();
      for (const inst of sim.parts) {
        if (!inst.alive || !inst.main) continue;
        const { x, y } = inst.main.position;
        expect(Number.isFinite(x) && Number.isFinite(y), `${inst.type} at ${x},${y}`).toBe(true);
        if (inst.type !== 'balloon') expect(y, `${inst.type} fell through the floor`).toBeLessThan(BOARD_H + 40);
      }
    }), { numRuns: 60 });
  });

  // tunnelling (the physics-tuning checklist): the fastest thing in the game (a rocket) reaches
  // ~28 px per step; dropped from any height, even on Jupiter, a ball or a steel ball lands ON a plank
  it('falling bodies never pass through a plank, whatever the gravity and the height', () => {
    fc.assert(fc.property(
      fc.constantFrom<PartType>('ball', 'steelball', 'crate'),
      fc.integer({ min: 0, max: 560 }), fc.constantFrom(0.17, 1, 2.5), fc.integer({ min: 200, max: 1080 }),
      (t, y0, gravity, x) => {
        const plank: Placement = { t: 'plank', x, y: 680, w: 400, lock: true };
        const sim = new Simulation({ parts: [plank, { t, x, y: y0 }], goals: [], gravity });
        for (let i = 0; i < 480; i++) sim.step();
        const body = sim.parts.find((p) => p.type === t)!;
        expect(body.main.position.y, `${t} from y ${y0} at g ${gravity}`).toBeLessThan(680);
      }), { numRuns: 60 });
  });
});

