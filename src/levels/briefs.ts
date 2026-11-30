import type { LStr } from '../core/types';

/**
 * Pedagogy layer, following Predict → Observe → Explain:
 *  - idea: the one thing to keep in mind (shown before playing)
 *  - ask:  a prediction question, to activate thinking before building
 *  - fact: a wow fact that widens the concept after winning
 *  - diff: 1 (gentle) … 5 (expert) shown as gears on the level card
 */
export interface Brief { idea: LStr; ask: LStr; fact: LStr; diff: number }

import { WORLD8_BRIEFS } from './world8';
import { WORLD9_BRIEFS } from './world9';
import { WORLD10_BRIEFS } from './world10';
import { PLUS_BRIEFS } from './plus';
import { BASE_BRIEFS } from './base';


export const BRIEFS: Record<string, Brief> = { ...BASE_BRIEFS, ...WORLD8_BRIEFS, ...WORLD9_BRIEFS, ...WORLD10_BRIEFS, ...PLUS_BRIEFS };
