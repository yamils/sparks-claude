import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';
import { BASE_W1_BRIEFS, BASE_W1_CLUES, BASE_W1_LEVELS } from './w1';
import { BASE_W2_BRIEFS, BASE_W2_CLUES, BASE_W2_LEVELS } from './w2';
import { BASE_W3_BRIEFS, BASE_W3_CLUES, BASE_W3_LEVELS } from './w3';
import { BASE_W4_BRIEFS, BASE_W4_CLUES, BASE_W4_LEVELS } from './w4';
import { BASE_W5_BRIEFS, BASE_W5_CLUES, BASE_W5_LEVELS } from './w5';
import { BASE_W6_BRIEFS, BASE_W6_CLUES, BASE_W6_LEVELS } from './w6';
import { BASE_W7_BRIEFS, BASE_W7_CLUES, BASE_W7_LEVELS } from './w7';

export const BASE_LEVELS: LevelData[] = [...BASE_W1_LEVELS, ...BASE_W2_LEVELS, ...BASE_W3_LEVELS, ...BASE_W4_LEVELS, ...BASE_W5_LEVELS, ...BASE_W6_LEVELS, ...BASE_W7_LEVELS];
export const BASE_BRIEFS: Record<string, Brief> = { ...BASE_W1_BRIEFS, ...BASE_W2_BRIEFS, ...BASE_W3_BRIEFS, ...BASE_W4_BRIEFS, ...BASE_W5_BRIEFS, ...BASE_W6_BRIEFS, ...BASE_W7_BRIEFS };
export const BASE_CLUES: Record<string, [LStr, LStr, LStr]> = { ...BASE_W1_CLUES, ...BASE_W2_CLUES, ...BASE_W3_CLUES, ...BASE_W4_CLUES, ...BASE_W5_CLUES, ...BASE_W6_CLUES, ...BASE_W7_CLUES };
