import type { LStr, LevelData } from '../core/types';
import type { Brief } from './briefs';

// World 10 levels. Designed and verified with the headless simulation (see tests/levels.test.ts).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
const T = (es: string, en: string): LStr => ({ es, en });
void B;

export const WORLD10_LEVELS: LevelData[] = [
  {
    id: 'w10-1', world: 10,
    title: T('a', 'a'), intro: T('a', 'a'),
    goals: [{ type: 'dominoes' }, { type: 'lampOn' }],
    parts: [
      { t: 'motor', x: 330, y: 300, f: true, lock: true }, { t: 'gear', x: 560, y: 300, w: 50, a: 180, lock: true },
      { t: 'plank', x: 830, y: 344, w: 380, lock: true },
      ...[650, 700, 800, 850, 900].map((x) => ({ t: 'domino' as const, x, y: 300 })),
      { t: 'button', x: 966, y: 322, lock: true }, { t: 'lamp', x: 1180, y: 732, lock: true },
      S(735, 312), S(935, 312),
    ],
    inventory: { gear: 3, domino: 1, ball: 1 },
    hint: T('a', 'a'),
    concept: { title: T('a', 'a'), text: T('a', 'a'), home: T('a', 'a') },
    solution: [{ t: 'gear', x: 400, y: 300, w: 30 }, { t: 'gear', x: 470, y: 300, w: 40 }, { t: 'domino', x: 750, y: 300 }],
  },
  {
    id: 'w10-2', world: 10,
    title: T('a', 'a'), intro: T('a', 'a'),
    goals: [{ type: 'lampOn' }, { type: 'inBasket', target: 'ball' }],
    parts: [
      { t: 'rope', x: 300, y: 60, a: 60, w: 260, lock: true }, { t: 'steelball', x: 75, y: 190 },
      { t: 'rope', x: 780, y: 60, w: 200, lock: true }, { t: 'crate', x: 780, y: 260 },
      { t: 'water', x: 760, y: 702, w: 240, lock: true }, { t: 'button', x: 750, y: 760, lock: true }, { t: 'ball', x: 820, y: 630 },
      { t: 'wall', x: 940, y: 678, w: 80, lock: true }, { t: 'fan', x: 940, y: 620, f: true, off: true, lock: true },
      { ...B, x: 580, y: 740 }, { t: 'lamp', x: 1200, y: 732, lock: true },
      S(420, 360), S(700, 628),
    ],
    inventory: { scissors: 1, plank: 1, trampoline: 1 },
    hint: T('a', 'a'),
    concept: { title: T('a', 'a'), text: T('a', 'a'), home: T('a', 'a') },
    solution: [{ t: 'scissors', x: 292, y: 250 }, { t: 'plank', x: 505, y: 650, a: 90, w: 120 }],
  },
  {
    id: 'w10-3', world: 10,
    title: T('a', 'a'), intro: T('a', 'a'),
    goals: [{ type: 'lampOn' }, { type: 'popBalloons' }],
    parts: [
      { t: 'flashlight', x: 80, y: 300, lock: true },
      { t: 'rope', x: 360, y: 460, a: 180, w: 160, lock: true }, { t: 'balloon', x: 360, y: 300 },
      { t: 'plank', x: 450, y: 90, w: 520, lock: true }, { t: 'fan', x: 200, y: 140, off: true, lock: true }, { t: 'cactus', x: 650, y: 130, a: 180, lock: true },
      { t: 'plank', x: 960, y: 500, w: 520, lock: true }, { t: 'solar', x: 1250, y: 640, a: 90, lock: true },
      { t: 'lamp', x: 150, y: 732, lock: true },
      S(360, 200), S(520, 125),
    ],
    inventory: { scissors: 1, mirror: 2, magnet: 1 },
    hint: T('a', 'a'),
    concept: { title: T('a', 'a'), text: T('a', 'a'), home: T('a', 'a') },
    solution: [{ t: 'scissors', x: 354, y: 400 }, { t: 'mirror', x: 600, y: 300, a: 45 }, { t: 'mirror', x: 600, y: 640, a: 45 }],
  },
  {
    id: 'w10-4', world: 10,
    title: T('a', 'a'), intro: T('a', 'a'),
    goals: [{ type: 'lampOn' }, { type: 'inBasket', target: 'ball' }],
    parts: [
      { t: 'rope', x: 300, y: 60, a: 60, w: 300, lock: true },
      { t: 'plank', x: 350, y: 402, w: 60, lock: true }, { t: 'crate', x: 350, y: 365 }, { t: 'button', x: 400, y: 365, a: 270, lock: true },
      { t: 'plank', x: 900, y: 352, w: 280, lock: true }, { t: 'fan', x: 790, y: 305, off: true, lock: true }, { t: 'ball', x: 880, y: 321 },
      { ...B, x: 480, y: 740 }, { t: 'lamp', x: 140, y: 732, lock: true },
      S(160, 320), S(1150, 340),
    ],
    inventory: { steelball: 1, crate: 1, plank: 2, trampoline: 1 },
    hint: T('a', 'a'),
    concept: { title: T('a', 'a'), text: T('a', 'a'), home: T('a', 'a') },
    solution: [{ t: 'steelball', x: 40, y: 210 }, { t: 'plank', x: 1080, y: 560, a: 345, w: 360 }, { t: 'plank', x: 700, y: 620, a: 345, w: 360 }],
  },
];

export const WORLD10_BRIEFS: Record<string, Brief> = {};

/** three thinking clues per level, from general to specific; never the solution */
export const WORLD10_CLUES: Record<string, [LStr, LStr, LStr]> = {};
