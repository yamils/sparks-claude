// The special levels: a grand finale per world (src/levels/finales.ts) and the "relámpago" one-part
// levels (src/levels/flash.ts, made by scripts/gen-flash.ts). Each must be winnable with its
// reference part, must NOT be winnable without it, and must leave the player exactly that part.
import { describe, expect, it } from 'vitest';
import { runHeadless } from '../src/core/simulation';
import { placementValid } from '../src/core/geometry';
import type { LStr, LevelData } from '../src/core/types';
import { FINALES } from '../src/levels/finales';
import { FLASH_LEVELS } from '../src/levels/flash';
import { FLASH } from '../src/levels/meta';
import { LEVELS, WORLDS } from '../src/levels';
import { ORDER } from '../src/levels/order';

const filled = (s: LStr) => s.es.trim().length > 0 && s.en.trim().length > 0 && !!s.pt?.trim();
// the game says "not yet" after 14 s: every special level must finish well before that
const run = (lv: LevelData, withSolution: boolean) =>
  runHeadless({ parts: [...lv.parts, ...(withSolution ? lv.solution! : [])], goals: lv.goals, gravity: lv.gravity, air: lv.air }, 13.5);

describe('grand finales', () => {
  it('one per world, with unique ids', () => {
    expect(FINALES.map((f) => f.world).sort((a, b) => a - b)).toEqual(WORLDS.map((w) => w.n));
    expect(new Set(FINALES.map((f) => f.id)).size).toBe(FINALES.length);
  });
  describe.each(FINALES.map((f) => [f.id, f] as const))('%s', (_id, lv) => {
    it('is translated (es, en, pt) and teaches something', () => {
      for (const s of [lv.title, lv.intro, lv.hint, lv.concept.title, lv.concept.text, lv.concept.home]) expect(filled(s)).toBe(true);
    });
    it('is a big machine that misses exactly one part, which the player has', () => {
      expect(lv.solution).toHaveLength(1);
      expect(lv.inventory[lv.solution![0].t]).toBeGreaterThanOrEqual(1);
      expect(lv.parts.length).toBeGreaterThanOrEqual(10);
      const all = [...lv.parts, ...lv.solution!];
      for (const p of all) expect(placementValid(p, all), `${p.t}@${p.x},${p.y}`).toBe(true);
    });
    it('wins with the missing part and only with it', () => {
      expect(run(lv, true).won).toBe(true);
      expect(run(lv, false).won).toBe(false);
    });
  });
});

describe('lightning levels', () => {
  it('two per world, after levels 3 and 6, made from a level the player already met', () => {
    for (const w of WORLDS) expect(FLASH.filter((f) => f.world === w.n).map((f) => f.after)).toEqual([3, 6]);
    for (const f of FLASH) {
      const pos = ORDER[f.world].indexOf(f.src);
      expect(pos, f.id).toBeGreaterThanOrEqual(0);
      expect(pos, `${f.id} comes from a level played before it`).toBeLessThan(f.after);
    }
    expect(FLASH_LEVELS.map((l) => l.id)).toEqual(FLASH.map((f) => f.id));
  });
  describe.each(FLASH_LEVELS.map((l) => [l.id, l] as const))('%s', (_id, lv) => {
    it('gives the player one part and wins only with it', () => {
      expect(lv.solution).toHaveLength(1);
      expect(Object.values(lv.inventory).reduce((a, b) => a + (b ?? 0), 0)).toBe(1);
      expect(run(lv, true).won).toBe(true);
      expect(run(lv, false).won).toBe(false);
    });
    it('keeps its source level’s goals and is translated', () => {
      const src = LEVELS.find((l) => l.id === FLASH.find((f) => f.id === lv.id)!.src)!;
      expect(lv.goals).toEqual(src.goals);
      for (const s of [lv.title, lv.intro, lv.hint]) expect(filled(s)).toBe(true);
    });
  });
});
