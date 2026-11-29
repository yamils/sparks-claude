import type { LStr, LevelData } from '../core/types';
import type { Brief } from './briefs';

// World 9 levels. Designed and verified with the headless simulation (see tests/levels.test.ts).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
const T: LStr = { es: 'x', en: 'x' };

export const WORLD9_LEVELS: LevelData[] = [
  {
    id: 'w9-1', world: 9,
    title: T, intro: T,
    goals: [{ type: 'lampOn' }, { type: 'inBasket', target: 'steelball' }],
    parts: [
      { t: 'flashlight', x: 100, y: 700, lock: true },
      { t: 'wall', x: 640, y: 552, w: 440, a: 90, lock: true },
      { t: 'solar', x: 640, y: 320, lock: true },
      { t: 'plank', x: 1100, y: 560, w: 160, lock: true }, { t: 'steelball', x: 1100, y: 531 },
      { t: 'magnet', x: 870, y: 744, off: true, lock: true }, { ...B, x: 980, y: 740 },
      { t: 'lamp', x: 1220, y: 732, lock: true },
      S(400, 400), S(1000, 640),
    ],
    inventory: { mirror: 3 },
    hint: T,
    concept: { title: T, text: T, home: T },
    solution: [{ t: 'mirror', x: 400, y: 700, a: 315 }, { t: 'mirror', x: 400, y: 150, a: 315 }, { t: 'mirror', x: 640, y: 150, a: 45 }],
  },
];

export const WORLD9_BRIEFS: Record<string, Brief> = {};

/** three thinking clues per level, from general to specific; never the solution */
export const WORLD9_CLUES: Record<string, [LStr, LStr, LStr]> = {};
