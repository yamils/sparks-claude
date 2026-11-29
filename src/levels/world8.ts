import type { LStr, LevelData } from '../core/types';
import type { Brief } from './briefs';

// World 8 levels. Designed and verified with the headless simulation (see tests/levels.test.ts).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
const T = (es: string, en: string): LStr => ({ es, en });
void B; void S;

export const WORLD8_LEVELS: LevelData[] = [
  {
    id: 'w8-1', world: 8,
    title: T('a', 'a'), intro: T('a', 'a'),
    goals: [{ type: 'popBalloons' }, { type: 'lampOn' }],
    parts: [
      { t: 'ball', x: 160, y: 300 },
      { t: 'wall', x: 900, y: 250, w: 480, lock: true }, ...[720, 770, 820, 870, 920].map((x) => ({ t: 'domino' as const, x, y: 195, lock: true })), { t: 'button', x: 1010, y: 217, lock: true },
      { t: 'plank', x: 940, y: 600, w: 480, lock: true }, { t: 'fan', x: 750, y: 690, off: true, lock: true }, { t: 'balloon', x: 860, y: 700 }, { t: 'cactus', x: 1130, y: 640, a: 180, lock: true },
      { t: 'lamp', x: 480, y: 732, lock: true },
    ],
    inventory: { trampoline: 1, plank: 1, steelball: 1 },
    hint: T('a', 'a'),
    concept: { title: T('a', 'a'), text: T('a', 'a'), home: T('a', 'a') },
    solution: [{ t: 'trampoline', x: 160, y: 700, a: 15 }],
  },
];

export const WORLD8_BRIEFS: Record<string, Brief> = {};

/** three thinking clues per level, from general to specific; never the solution */
export const WORLD8_CLUES: Record<string, [LStr, LStr, LStr]> = {};
