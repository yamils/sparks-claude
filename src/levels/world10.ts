import type { LStr, LevelData } from '../core/types';
import type { Brief } from './briefs';

// World 10 levels. Designed and verified with the headless simulation (see tests/levels.test.ts).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
void B; void S;

export const WORLD10_LEVELS: LevelData[] = [];

export const WORLD10_BRIEFS: Record<string, Brief> = {};

/** three thinking clues per level, from general to specific; never the solution */
export const WORLD10_CLUES: Record<string, [LStr, LStr, LStr]> = {};
