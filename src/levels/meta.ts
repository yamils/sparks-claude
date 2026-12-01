import type { LStr } from '../core/types';
import { LEVEL_ROWS } from './meta.gen';

/**
 * What the menus need to know about every level without downloading the levels themselves
 * (the level data is most of the game's code: it loads on demand, see ./load.ts).
 */
export interface LevelMeta { id: string; world: number; title: LStr }

export const LEVEL_META: LevelMeta[] = LEVEL_ROWS.map(([id, world, es, en, pt]) => ({ id, world, title: { es, en, pt } }));
const byWorld = new Map<number, LevelMeta[]>();
for (const m of LEVEL_META) byWorld.set(m.world, [...(byWorld.get(m.world) ?? []), m]);

export const metaOfWorld = (w: number): LevelMeta[] => byWorld.get(w) ?? [];
export const metaById = (id: string) => LEVEL_META.find((m) => m.id === id);
