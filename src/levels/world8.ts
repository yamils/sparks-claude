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
      { t: 'ball', x: 100, y: 300 },
      { t: 'wall', x: 800, y: 420, w: 640, lock: true }, ...[800, 850, 900, 950, 1000].map((x) => ({ t: 'domino' as const, x, y: 365, lock: true })), { t: 'button', x: 1080, y: 387, lock: true },
      { t: 'plank', x: 940, y: 600, w: 480, lock: true }, { t: 'fan', x: 750, y: 690, off: true, lock: true }, { t: 'balloon', x: 860, y: 700 }, { t: 'cactus', x: 1130, y: 640, a: 180, lock: true },
      { t: 'lamp', x: 480, y: 732, lock: true },
    ],
    inventory: { trampoline: 1, plank: 1, magnet: 1 },
    hint: T('a', 'a'),
    concept: { title: T('a', 'a'), text: T('a', 'a'), home: T('a', 'a') },
    solution: [{ t: 'trampoline', x: 90, y: 730, a: 15 }],
  },
  {
    id: 'w8-2', world: 8,
    title: T('a', 'a'), intro: T('a', 'a'),
    goals: [{ type: 'lampOn' }, { type: 'inBasket', target: 'steelball' }],
    parts: [
      { t: 'pulley', x: 260, y: 100, w: 320, lock: true }, { t: 'crate', x: 234, y: 420 },
      { t: 'plank', x: 234, y: 208, w: 120, lock: true }, { t: 'button', x: 234, y: 230, a: 180, lock: true },
      { t: 'conveyor', x: 800, y: 300, w: 320, off: true, lock: true }, { t: 'crate', x: 700, y: 259 },
      { ...B, x: 700, y: 740 }, { t: 'lamp', x: 460, y: 732, lock: true },
    ],
    inventory: { steelball: 1, ball: 1, plank: 1 },
    hint: T('a', 'a'),
    concept: { title: T('a', 'a'), text: T('a', 'a'), home: T('a', 'a') },
    solution: [{ t: 'steelball', x: 296, y: 420 }, { t: 'plank', x: 940, y: 500, a: 330, w: 360 }],
  },
  {
    id: 'w8-3', world: 8,
    title: T('a', 'a'), intro: T('a', 'a'),
    goals: [{ type: 'lampOn' }, { type: 'inBasket', target: 'steelball' }],
    parts: [
      { t: 'rope', x: 300, y: 80, a: 60, w: 240, lock: true }, { t: 'steelball', x: 92, y: 200 },
      { t: 'wall', x: 900, y: 620, w: 400, lock: true }, { t: 'wall', x: 720, y: 706, w: 120, a: 90, lock: true }, { t: 'button', x: 740, y: 587, lock: true },
      { ...B, x: 1215, y: 740 }, { t: 'lamp', x: 900, y: 732, lock: true },
    ],
    inventory: { scissors: 1, plank: 1 },
    hint: T('a', 'a'),
    concept: { title: T('a', 'a'), text: T('a', 'a'), home: T('a', 'a') },
    solution: [{ t: 'scissors', x: 292, y: 250 }, { t: 'plank', x: 540, y: 520, a: 15, w: 200 }],
  },
  {
    id: 'w8-4', world: 8,
    title: T('a', 'a'), intro: T('a', 'a'),
    goals: [{ type: 'lampOn' }, { type: 'inBasket', target: 'crate' }],
    parts: [
      { t: 'rope', x: 1030, y: 60, a: 300, w: 200, lock: true }, { t: 'steelball', x: 1203, y: 160 },
      { t: 'seesaw', x: 650, y: 700, lock: true }, { t: 'plank', x: 720, y: 478, w: 80, lock: true }, { t: 'button', x: 720, y: 500, a: 180, lock: true },
      
      { t: 'conveyor', x: 250, y: 300, w: 320, f: true, off: true, lock: true }, { t: 'crate', x: 330, y: 259 },
      { ...B, x: 300, y: 740 }, { t: 'lamp', x: 900, y: 732, lock: true },
    ],
    inventory: { scissors: 1, ball: 1, plank: 2, fan: 1 },
    hint: T('a', 'a'),
    concept: { title: T('a', 'a'), text: T('a', 'a'), home: T('a', 'a') },
    solution: [{ t: 'scissors', x: 1038, y: 220 }, { t: 'ball', x: 580, y: 590 }, { t: 'plank', x: 110, y: 520, a: 30, w: 200 }],
  },
];

export const WORLD8_BRIEFS: Record<string, Brief> = {};

/** three thinking clues per level, from general to specific; never the solution */
export const WORLD8_CLUES: Record<string, [LStr, LStr, LStr]> = {};
