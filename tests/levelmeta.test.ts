import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/levels';
import { LEVEL_META, metaOfWorld } from '../src/levels/meta';
import { metaSource } from '../scripts/level-meta';
import generated from '../src/levels/meta.gen.ts?raw';
import { SCENES, STORY_ORDER } from '../src/story';

describe('level meta (what the title screen knows before the levels load)', () => {
  it('is up to date — if not, run: npx vite-node scripts/gen-level-meta.ts', () => {
    expect(generated).toBe(metaSource());
  });
  it('matches the levels in play order', () => {
    expect(LEVEL_META.map((m) => [m.id, m.world, m.title.es, m.title.en])).toEqual(LEVELS.map((l) => [l.id, l.world, l.title.es, l.title.en]));
    for (let w = 1; w <= 10; w++) expect(metaOfWorld(w).map((m) => m.id)).toEqual(LEVELS.filter((l) => l.world === w).map((l) => l.id));
  });
  it('STORY_ORDER lists exactly the story scenes (the menus check it before loading the scenes)', () => {
    expect([...STORY_ORDER].sort()).toEqual(Object.keys(SCENES).sort());
  });
});
