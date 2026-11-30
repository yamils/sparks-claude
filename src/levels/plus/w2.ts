import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// Extra levels for world 2 (ids w2-6 .. w2-8), using the newer mechanics.
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });

export const PLUS_W2_LEVELS: LevelData[] = [
  {
    id: 'w2-6', world: 2,
    title: { es: 'El resorte saltarín', en: 'The bouncy spring' },
    intro: { es: '¡Pieza nueva, {n}! El resorte se aplasta cuando algo cae encima y después lo empuja para arriba con la misma energía. ¿Lo usamos para hacer sonar la campana?', en: 'New part, {n}! The spring squashes when something lands on it, then pushes it back up with the same energy. Shall we use it to ring the bell?' },
    goals: [{ type: 'ringBell' }],
    parts: [
      { t: 'ball', x: 120, y: 90, lock: true }, { t: 'plank', x: 220, y: 170, a: 15, w: 280, lock: true },
      { t: 'bell', x: 800, y: 470, lock: true },
      S(500, 330), S(700, 540),
    ],
    inventory: { spring: 1 },
    hint: { es: 'Mirá con el rastro dónde pica la pelota la primera vez y poné el resorte justo ahí, en el piso.', en: 'Use trails to see where the ball first lands and put the spring right there, on the floor.' },
    concept: {
      title: { es: 'El resorte guarda energía', en: 'A spring stores energy' },
      text: { es: 'Cuando la pelota cae, el resorte se aplasta y guarda la energía de la caída. Al estirarse de nuevo, se la devuelve y la manda para arriba. Pero nunca le da más de la que recibió: la pelota no sube más alto de donde salió.', en: 'When the ball lands, the spring squashes and stores the energy of the fall. As it stretches back, it gives that energy back and sends the ball up. But it never gives more than it got: the ball never rises higher than where it started.' },
      home: { es: 'Sacale el resorte a una birome vieja (con permiso). Apretalo sobre la mesa y soltalo: ¿salta más alto si lo apretás más?', en: 'Take the spring out of an old pen (with permission). Press it on the table and let go: does it jump higher if you squeeze it more?' },
    },
    solution: [{ t: 'spring', x: 640, y: 744 }],
  },
  {
    id: 'w2-7', world: 2,
    title: { es: 'Superrebote', en: 'Super bounce' },
    intro: { es: 'Esta pelota es superrebotadora: cada vez que pica, vuelve a subir casi hasta donde estaba. ¿Podés mandarla de un rebote a los bolos del estante?', en: 'This ball is super bouncy: every time it lands, it goes back up almost to where it was. Can you send it with one bounce to the pins on the shelf?' },
    goals: [{ type: 'knockPins' }],
    parts: [
      { t: 'ball', x: 200, y: 100, bo: 2, lock: true },
      { t: 'wall', x: 800, y: 580, w: 280, lock: true },
      { t: 'pin', x: 720, y: 527, lock: true }, { t: 'pin', x: 760, y: 527, lock: true }, { t: 'pin', x: 800, y: 527, lock: true },
      S(400, 415), S(575, 424),
    ],
    inventory: { plank: 1 },
    hint: { es: 'Poné la tabla abajo de la pelota, cerca del piso, inclinada hacia los bolos. Si se pasa o no llega, cambiale la inclinación.', en: 'Put the plank under the ball, near the floor, tilted toward the pins. If it flies too far or falls short, change the tilt.' },
    concept: {
      title: { es: 'Rebotar es devolver energía', en: 'Bouncing gives energy back' },
      text: { es: 'Al picar, la pelota se aplasta y guarda la energía de la caída; al recuperar su forma, se la devuelve. Una pelota superrebotadora devuelve casi toda, por eso sube casi hasta donde salió. Y si la superficie está inclinada, sale para el costado: con el mismo ángulo con que llegó.', en: 'When it lands, the ball squashes and stores the energy of the fall; as it springs back, it gives it back. A super bouncy ball returns almost all of it, so it rises almost to where it started. And if the surface is tilted, it shoots off sideways, at the same angle it arrived.' },
      home: { es: 'Soltá distintas pelotas (de tenis, de goma, de trapo) desde la misma altura y marcá en la pared hasta dónde sube cada una.', en: 'Drop different balls (tennis, rubber, rag) from the same height and mark on the wall how high each one bounces back.' },
    },
    solution: [{ t: 'plank', x: 200, y: 660, a: 15, w: 200 }],
  },
  {
    id: 'w2-8', world: 2,
    title: { es: '¡Arreglá el invento! La campana de los saltos', en: 'Fix the invention! The bouncing bell' },
    intro: { es: 'En este invento de la juguetería la pelota va saltando de trampolín en trampolín hasta la campana… pero falta un trampolín. ¿Dónde iba?', en: 'In this toy-shop invention the ball hops from trampoline to trampoline up to the bell… but one trampoline is missing. Where did it go?' },
    goals: [{ type: 'ringBell' }],
    parts: [
      { t: 'ball', x: 120, y: 80, lock: true }, { t: 'plank', x: 230, y: 190, a: 15, w: 300, lock: true },
      { t: 'bell', x: 1180, y: 400, lock: true },
      S(500, 500), S(800, 300),
    ],
    inventory: { trampoline: 1, spring: 1 },
    hint: { es: 'x', en: 'x' },
    concept: {
      title: { es: 'x', en: 'x' },
      text: { es: 'x', en: 'x' },
      home: { es: 'x', en: 'x' },
    },
    solution: [{ t: 'trampoline', x: 670, y: 740, a: 15 }],
  },
];

export const PLUS_W2_BRIEFS: Record<string, Brief> = {};
export const PLUS_W2_CLUES: Record<string, [LStr, LStr, LStr]> = {};
