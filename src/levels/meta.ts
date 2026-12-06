import type { LStr } from '../core/types';
import { LEVEL_ROWS } from './meta.gen';
import { FLASH_META } from './flash.meta.gen';

/**
 * What the menus need to know about every level without downloading the levels themselves
 * (the level data is most of the game's code: it loads on demand, see ./load.ts).
 */
export interface LevelMeta { id: string; world: number; title: LStr }

export const LEVEL_META: LevelMeta[] = LEVEL_ROWS.map(([id, world, es, en, pt, fr, it]) => ({ id, world, title: { es, en, pt, fr, it } }));
const byWorld = new Map<number, LevelMeta[]>();
for (const m of LEVEL_META) byWorld.set(m.world, [...(byWorld.get(m.world) ?? []), m]);

export const metaOfWorld = (w: number): LevelMeta[] => byWorld.get(w) ?? [];
export const metaById = (id: string) => LEVEL_META.find((m) => m.id === id);

/** "Relámpago" levels: shown in a world's level list right after level `after` (1-based) */
export interface SpecialMeta { id: string; world: number; after: number; src: string }
export const FLASH: SpecialMeta[] = FLASH_META.map(([id, world, after, src]) => ({ id, world, after, src }));
export const flashOfWorld = (w: number) => FLASH.filter((f) => f.world === w);
