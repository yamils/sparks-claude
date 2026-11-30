import type { LStr } from '../core/types';
import { WORLD8_CLUES } from './world8';
import { WORLD9_CLUES } from './world9';
import { WORLD10_CLUES } from './world10';
import { PLUS_CLUES } from './plus';
import { BASE_CLUES } from './base';

/**
 * Chispa's clues: up to three per level, asked for by the player.
 * They make the child THINK instead of telling the answer:
 *  1. look: what to notice on the board (a question)
 *  2. think: the physics idea that unlocks it (a question or a nudge)
 *  3. try: a more concrete suggestion, still not the exact solution
 */

export const CLUES: Record<string, [LStr, LStr, LStr]> = { ...BASE_CLUES, ...WORLD8_CLUES, ...WORLD9_CLUES, ...WORLD10_CLUES, ...PLUS_CLUES };
