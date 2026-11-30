import type { LevelData } from '../core/types';
import { WORLD8_LEVELS } from './world8';
import { WORLD9_LEVELS } from './world9';
import { WORLD10_LEVELS } from './world10';
import { PLUS_LEVELS } from './plus';
import { BASE_LEVELS } from './base';
import { ORDER } from './order';

export { WORLDS, type World } from './worlds';

/**
 * Every world's levels in play order. Each world lists its levels in
 * src/levels/order.ts (ORDER); levels not listed there go last.
 */
const ALL: LevelData[] = [...BASE_LEVELS, ...WORLD8_LEVELS, ...WORLD9_LEVELS, ...WORLD10_LEVELS, ...PLUS_LEVELS];
const rank = (l: LevelData) => { const o = ORDER[l.world] ?? []; const i = o.indexOf(l.id); return i < 0 ? 100 + Number(l.id.split('-')[1]) : i; };
export const LEVELS: LevelData[] = [...ALL].sort((a, b) => a.world - b.world || rank(a) - rank(b));

export const levelById = (id: string) => LEVELS.find((l) => l.id === id);
export const levelsOfWorld = (w: number) => LEVELS.filter((l) => l.world === w);
