import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';
import { PLUS_W1_BRIEFS, PLUS_W1_CLUES, PLUS_W1_LEVELS } from './w1';
import { PLUS_W2_BRIEFS, PLUS_W2_CLUES, PLUS_W2_LEVELS } from './w2';
import { PLUS_W3_BRIEFS, PLUS_W3_CLUES, PLUS_W3_LEVELS } from './w3';
import { PLUS_W4_BRIEFS, PLUS_W4_CLUES, PLUS_W4_LEVELS } from './w4';
import { PLUS_W5_BRIEFS, PLUS_W5_CLUES, PLUS_W5_LEVELS } from './w5';
import { PLUS_W6_BRIEFS, PLUS_W6_CLUES, PLUS_W6_LEVELS } from './w6';
import { PLUS_W7_BRIEFS, PLUS_W7_CLUES, PLUS_W7_LEVELS } from './w7';
import { PLUS_W8_BRIEFS, PLUS_W8_CLUES, PLUS_W8_LEVELS } from './w8';
import { PLUS_W9_BRIEFS, PLUS_W9_CLUES, PLUS_W9_LEVELS } from './w9';
import { PLUS_W10_BRIEFS, PLUS_W10_CLUES, PLUS_W10_LEVELS } from './w10';

/** Extra levels (6–8) of every world, appended after each world's original five. */
export const PLUS_LEVELS: LevelData[] = [...PLUS_W1_LEVELS, ...PLUS_W2_LEVELS, ...PLUS_W3_LEVELS, ...PLUS_W4_LEVELS, ...PLUS_W5_LEVELS, ...PLUS_W6_LEVELS, ...PLUS_W7_LEVELS, ...PLUS_W8_LEVELS, ...PLUS_W9_LEVELS, ...PLUS_W10_LEVELS];
export const PLUS_BRIEFS: Record<string, Brief> = { ...PLUS_W1_BRIEFS, ...PLUS_W2_BRIEFS, ...PLUS_W3_BRIEFS, ...PLUS_W4_BRIEFS, ...PLUS_W5_BRIEFS, ...PLUS_W6_BRIEFS, ...PLUS_W7_BRIEFS, ...PLUS_W8_BRIEFS, ...PLUS_W9_BRIEFS, ...PLUS_W10_BRIEFS };
export const PLUS_CLUES: Record<string, [LStr, LStr, LStr]> = { ...PLUS_W1_CLUES, ...PLUS_W2_CLUES, ...PLUS_W3_CLUES, ...PLUS_W4_CLUES, ...PLUS_W5_CLUES, ...PLUS_W6_CLUES, ...PLUS_W7_CLUES, ...PLUS_W8_CLUES, ...PLUS_W9_CLUES, ...PLUS_W10_CLUES };
