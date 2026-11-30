import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// Extra levels for world 3 (ids w3-6 .. w3-8), using the newer mechanics.
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });

export const PLUS_W3_LEVELS: LevelData[] = [
  {
    id: 'w3-6', world: 3,
    title: { es: 'El molino de viento', en: 'The windmill' },
    intro: { es: '¡Piezas nuevas, {n}! El molino gira cuando le sopla viento, y el generador hace electricidad mientras gira: el cable ya la lleva a la lámpara. Falta la correa: tocá el molino y después el generador para unirlos.', en: 'New parts, {n}! The windmill turns when wind blows on it, and the generator makes electricity while it spins: the cable already carries it to the lamp. The belt is missing: tap the windmill and then the generator to join them.' },
    goals: [{ type: 'lampOn' }],
    parts: [
      { t: 'windmill', x: 560, y: 654, lock: true }, { t: 'generator', x: 820, y: 720, lock: true },
      { t: 'lamp', x: 1100, y: 732, lock: true }, { t: 'cable', x: 842, y: 760, x2: 1100, y2: 768, lock: true },
      S(400, 640), S(690, 690),
    ],
    inventory: { fan: 1, belt: 1, magnet: 1 },
    hint: { es: 'Poné el ventilador a la izquierda del molino, a la altura de las aspas, soplando hacia él. Después la correa: tocá el molino y luego el generador.', en: 'Put the fan to the left of the windmill, level with the blades, blowing at it. Then the belt: tap the windmill and then the generator.' },
    concept: {
      title: { es: 'Del viento a la luz', en: 'From wind to light' },
      text: { es: 'El aire que se mueve también empuja: el viento empuja las aspas y el molino gira. La correa le pasa ese giro al generador, que convierte el movimiento en electricidad. Los molinos gigantes que hay en el campo y en el mar hacen lo mismo para dar luz a ciudades enteras.', en: 'Moving air pushes too: the wind pushes the blades and the windmill turns. The belt passes that turning to the generator, which turns motion into electricity. The giant wind turbines in fields and at sea do the same to light up whole cities.' },
      home: { es: 'Hacé un molinete de papel con un alfiler y un sorbete. Soplalo de frente, de costado y desde lejos: ¿cuándo gira más rápido?', en: 'Make a paper pinwheel with a pin and a straw. Blow at it from the front, from the side and from far away: when does it spin fastest?' },
    },
    solution: [{ t: 'fan', x: 300, y: 640 }, { t: 'belt', x: 560, y: 654, x2: 820, y2: 720 }],
  },
];

export const PLUS_W3_BRIEFS: Record<string, Brief> = {};
export const PLUS_W3_CLUES: Record<string, [LStr, LStr, LStr]> = {};
