import type { LStr, LevelData, Placement } from '../../core/types';
import type { Brief } from '../briefs';
import { plugPoint } from '../../core/links';

// Extra levels for world 10 (ids w10-6 .. w10-8), using the newer mechanics.
// The Clock Tower after the Bell of Time rang: the whole workshop gang joins in for the
// biggest inventions of the game — belts, cords, cables, animals, bells and confetti together.
const S = (x: number, y: number): Placement => ({ t: 'spark', x, y });
/** a cable from one part's plug to another's (the way the editor stores it) */
const wire = (a: Placement, b: Placement, lock = true): Placement => {
  const p = plugPoint(a), q = plugPoint(b);
  return { t: 'cable', x: Math.round(p.x), y: Math.round(p.y), x2: Math.round(q.x), y2: Math.round(q.y), ...(lock ? { lock: true } : {}) };
};

// ---------------------------------------------------------------- w10-6: Tornillo starts the clock
const r6 = {
  bat: { t: 'battery', x: 260, y: 520, lock: true } as Placement,
  sw: { t: 'switch', x: 400, y: 758, lock: true } as Placement,
  conv: { t: 'conveyor', x: 640, y: 400, w: 280, off: true, lock: true } as Placement,
  ham: { t: 'hamster', x: 1170, y: 703, lock: true } as Placement,
  gen: { t: 'generator', x: 960, y: 720, lock: true } as Placement,
  lamp: { t: 'lamp', x: 800, y: 732, lock: true } as Placement,
};
// ---------------------------------------------------------------- w10-7: the clock weight
const r7 = {
  wheel: { t: 'wheel', x: 600, y: 120, w: 40, lock: true } as Placement,
  gen: { t: 'generator', x: 900, y: 720, lock: true } as Placement,
  lamp: { t: 'lamp', x: 1060, y: 732, lock: true } as Placement,
  can: { t: 'cannon', x: 1180, y: 730, f: true, lock: true } as Placement,
};
// ---------------------------------------------------------------- w10-8: fix the great clock
const r8 = {
  bat: { t: 'battery', x: 120, y: 420, lock: true } as Placement,
  sw: { t: 'switch', x: 330, y: 758, lock: true } as Placement,
  conv: { t: 'conveyor', x: 260, y: 200, w: 240, off: true, lock: true } as Placement,
  ham: { t: 'hamster', x: 960, y: 703, lock: true } as Placement,
  gen: { t: 'generator', x: 1180, y: 720, lock: true } as Placement,
  lamp: { t: 'lamp', x: 1180, y: 300, lock: true } as Placement,
  can: { t: 'cannon', x: 1060, y: 730, f: true, lock: true } as Placement,
};

export const PLUS_W10_LEVELS: LevelData[] = [
  {
    id: 'w10-6', world: 10,
    title: { es: 'Tornillo da la hora', en: 'Tornillo strikes the hour' },
    intro: {
      es: '¡Tornillo subió a la Torre del Reloj, {n}! Cuando ve su hueso camina derechito hacia él, y aprieta todo lo que pisa en el camino. ¿Dónde tiene que estar el hueso para que arranque el reloj?',
      en: 'Tornillo climbed up the Clock Tower, {n}! When he sees his bone he walks straight toward it, pressing whatever he steps on along the way. Where should the bone be so the clock starts?',
    },
    goals: [{ type: 'happy', who: 'puppy' }, { type: 'ringBell' }, { type: 'lampOn' }],
    parts: [
      { t: 'puppy', x: 100, y: 750 },
      r6.bat, { t: 'wall', x: 260, y: 557, w: 120, lock: true }, r6.sw, r6.conv, wire(r6.bat, r6.sw), wire(r6.sw, r6.conv),
      { t: 'steelball', x: 560, y: 367 }, { t: 'bell', x: 860, y: 520, lock: true },
      r6.ham, r6.gen, r6.lamp,
      S(300, 735), S(840, 420),
    ],
    inventory: { bone: 1, belt: 1, cable: 1, ball: 1, plank: 1 },
    hint: {
      es: 'Tirá el hueso al piso del otro lado del interruptor (más o menos debajo del medio de la cinta): Tornillo lo pisa al caminar. El talán de la campana despierta a Rulo: una correa de su rueda al generador y un cable del generador a la lámpara.',
      en: 'Drop the bone on the floor beyond the switch (about under the middle of the conveyor): Tornillo steps on it as he walks. The bell’s clang wakes Rulo: a belt from his wheel to the generator and a cable from the generator to the lamp.',
    },
    concept: {
      title: { es: 'Un invento con muchos amigos', en: 'An invention with many friends' },
      text: {
        es: 'Tornillo camina hacia el hueso (energía de sus músculos) y su peso cierra el interruptor: la pila manda corriente a la cinta, que lleva la bola de acero hasta la campana. El golpe hace vibrar la campana y el sonido viaja por el aire hasta Rulo, que despierta y hace girar el generador. ¡La energía pasó por un perro, un motor, un sonido y un hámster!',
        en: 'Tornillo walks to his bone (energy from his muscles) and his weight closes the switch: the battery sends current to the conveyor, which carries the steel ball to the bell. The hit makes the bell vibrate and the sound travels through the air to Rulo, who wakes up and turns the generator. The energy went through a dog, a motor, a sound and a hamster!',
      },
      home: {
        es: 'Armá una cadena con lo que tengas: una bolita que baja por un libro inclinado, choca un vasito, el vasito empuja un lápiz… ¿Cuántos pasos lográs antes de que algo falle?',
        en: 'Build a chain with whatever you have: a marble rolls down a tilted book, hits a cup, the cup pushes a pencil… How many steps can you get before something fails?',
      },
    },
    solution: [
      { t: 'bone', x: 620, y: 755 },
      { t: 'belt', x: 1170, y: 703, x2: 960, y2: 720 },
      wire(r6.gen, r6.lamp, false),
    ],
  },
  {
    id: 'w10-7', world: 10,
    title: { es: 'La pesa del reloj', en: 'The clock weight' },
    intro: {
      es: 'Los relojes de torre antiguos no tenían pilas, {n}: los movía una pesa que bajaba despacito colgada de una soga. Colgá una pesa de un lado de la rueda y la pelota del otro: atá la soga a la pesa, pasala por la rueda y llevala hasta la pelota.',
      en: 'Old tower clocks had no batteries, {n}: a weight slowly going down on a cord drove them. Hang a weight on one side of the wheel and the ball on the other: tie the cord to the weight, run it over the wheel and on to the ball.',
    },
    goals: [{ type: 'ringBell' }, { type: 'lampOn' }, { type: 'fireConfetti' }],
    parts: [
      r7.wheel, r7.gen, r7.lamp, r7.can, wire(r7.lamp, r7.can),
      { t: 'ball', x: 640, y: 750 }, { t: 'bell', x: 640, y: 400, lock: true },
      S(560, 520), S(640, 600),
    ],
    inventory: { steelball: 1, cord: 1, belt: 1, cable: 1, balloon: 1, spring: 1 },
    hint: {
      es: 'Poné la bola de acero en el aire, justo debajo del borde izquierdo de la rueda. Atá la soga de la bola de acero, pasando por la rueda, hasta la pelota. Después una correa de la rueda al generador y un cable del generador a la lámpara.',
      en: 'Put the steel ball in the air, right under the wheel’s left edge. Tie the cord from the steel ball, over the wheel, to the ball. Then a belt from the wheel to the generator and a cable from the generator to the lamp.',
    },
    concept: {
      title: { es: 'La energía de una pesa', en: 'The energy of a weight' },
      text: {
        es: 'Una pesa levantada guarda energía de altura. Al bajar, tira de la soga: la rueda gira y, del otro lado, la pelota liviana sube hasta la campana. Gana el lado más pesado. El giro de la rueda pasa por la correa al generador y se vuelve electricidad para la lámpara y el cañón. Los relojes de torre usaban pesas así: ¡había que subirlas a mano cada semana!',
        en: 'A raised weight stores height energy. As it goes down it pulls the cord: the wheel turns and, on the other side, the light ball rises to the bell. The heavier side wins. The wheel’s turning goes through the belt to the generator and becomes electricity for the lamp and the cannon. Tower clocks used weights like this: someone had to wind them back up by hand every week!',
      },
      home: {
        es: 'Pasá un hilo por el picaporte de una puerta y atá una cartuchera en una punta y una goma en la otra. Soltalas: ¿cuál sube y cuál baja? ¿Qué pasa si cambiás la goma por algo más pesado?',
        en: 'Run a string over a door handle and tie a pencil case to one end and an eraser to the other. Let go: which one goes up and which goes down? What if you swap the eraser for something heavier?',
      },
    },
    solution: [
      { t: 'steelball', x: 560, y: 300 },
      { t: 'cord', x: 560, y: 300, px: 600, py: 120, x2: 640, y2: 750 },
      { t: 'belt', x: 600, y: 120, x2: 900, y2: 720 },
      wire(r7.gen, r7.lamp, false),
    ],
  },
  {
    id: 'w10-8', world: 10,
    title: { es: '¡Arreglá el invento! El gran reloj', en: 'Fix the invention! The great clock' },
    intro: {
      es: '¡El último invento del Taller, {n}! Tornillo, Rulo y Pipa armaron juntos el gran reloj de la torre: cinco metas en una sola cadena. Pero falta la rampa de la campana y se cortó la correa de Rulo. ¡Arreglalo y que suenen las campanas!',
      en: 'The Workshop’s last invention, {n}! Tornillo, Rulo and Pipa built the tower’s great clock together: five goals in a single chain. But the bell’s ramp is missing and Rulo’s belt snapped. Fix it and let the bells ring!',
    },
    goals: [{ type: 'happy', who: 'puppy' }, { type: 'ringBell' }, { type: 'lampOn' }, { type: 'happy', who: 'bird' }, { type: 'fireConfetti' }],
    parts: [
      { t: 'puppy', x: 80, y: 750 }, { t: 'bone', x: 560, y: 755 },
      r8.bat, { t: 'wall', x: 120, y: 457, w: 120, lock: true }, r8.sw, r8.conv, wire(r8.bat, r8.sw), wire(r8.sw, r8.conv),
      { t: 'steelball', x: 200, y: 167 }, { t: 'bell', x: 700, y: 380, lock: true }, { t: 'basket', x: 650, y: 740, lock: true },
      r8.ham, r8.gen, r8.lamp, { t: 'wall', x: 1180, y: 360, w: 120, lock: true }, r8.can, wire(r8.gen, r8.lamp), wire(r8.lamp, r8.can),
      { t: 'bird', x: 840, y: 750 },
      S(480, 270), S(1000, 470),
    ],
    inventory: { plank: 1, belt: 1, cable: 1, wheel: 1, bell: 1 },
    hint: {
      es: 'La tabla va inclinada bajando hacia la derecha, entre el final de la cinta y la campana: la bola de acero rueda por ella y choca la campana. La correa va de la rueda de Rulo al generador.',
      en: 'The plank goes tilted down to the right, between the end of the conveyor and the bell: the steel ball rolls along it and hits the bell. The belt goes from Rulo’s wheel to the generator.',
    },
    concept: {
      title: { es: 'El gran sistema', en: 'The great system' },
      text: {
        es: 'Un reloj de torre es una cadena de máquinas simples. Acá la energía de Tornillo cierra un circuito, la pila mueve la cinta, la bola cae por la rampa (energía de altura), la campana convierte el golpe en sonido, el sonido despierta a Rulo, su rueda mueve el generador y la electricidad prende la luz que guía a Pipa y dispara el confeti. ¡Si falta una sola pieza, se corta toda la cadena!',
        en: 'A tower clock is a chain of simple machines. Here Tornillo’s energy closes a circuit, the battery moves the conveyor, the ball rolls down the ramp (height energy), the bell turns the hit into sound, the sound wakes Rulo, his wheel turns the generator and the electricity lights the lamp that guides Pipa and fires the confetti. If a single part is missing, the whole chain breaks!',
      },
      home: {
        es: 'Pensá en una máquina de tu casa (un lavarropas, una bici, un secador). Hacé una lista de cada paso de energía, desde el enchufe o tus piernas hasta lo que hace. ¿Cuántos pasos encontraste?',
        en: 'Think of a machine at home (a washing machine, a bike, a hair dryer). List every energy step, from the socket or your legs to what it does. How many steps did you find?',
      },
    },
    solution: [
      { t: 'plank', x: 480, y: 300, w: 200, a: 30 },
      { t: 'belt', x: 960, y: 703, x2: 1180, y2: 720 },
    ],
  },
];

export const PLUS_W10_BRIEFS: Record<string, Brief> = {
  'w10-6': {
    idea: { es: 'Los animales también pueden ser parte de un invento: Tornillo camina hacia lo que ve, y Rulo corre cuando algo lo asusta.', en: 'Animals can be part of an invention too: Tornillo walks toward what he sees, and Rulo runs when something startles him.' },
    ask: { es: 'Si el hueso queda antes del interruptor, ¿Tornillo lo va a pisar?', en: 'If the bone lands before the switch, will Tornillo ever step on it?' },
    fact: { es: 'Muchos relojes de torre tienen autómatas: muñecos que salen y golpean la campana a cada hora. ¡El de Praga funciona desde 1410!', en: 'Many tower clocks have automatons: figures that come out and strike the bell every hour. The one in Prague has been working since 1410!' },
    diff: 4,
  },
  'w10-7': {
    idea: { es: 'Una pesa que baja guarda energía y la va soltando: puede mover una rueda, levantar otra cosa y hasta hacer electricidad.', en: 'A falling weight stores energy and lets it out: it can turn a wheel, lift something else and even make electricity.' },
    ask: { es: 'Si colgás algo más liviano que la pelota del otro lado de la rueda, ¿quién sube y quién baja?', en: 'If you hang something lighter than the ball on the other side of the wheel, which one goes up and which goes down?' },
    fact: { es: 'El Big Ben de Londres tiene pesas de más de una tonelada colgadas adentro de la torre. Antes se las subía a mano con una manivela, durante horas.', en: 'London’s Big Ben has weights of more than a tonne hanging inside the tower. They used to be wound up by hand with a crank, for hours.' },
    diff: 5,
  },
  'w10-8': {
    idea: { es: 'En una cadena larga, cada paso depende del anterior. Mirá el invento andar y encontrá el primer paso que falla.', en: 'In a long chain, every step depends on the one before. Watch the invention run and find the first step that fails.' },
    ask: { es: 'Cuando la bola de acero se cae de la cinta, ¿adónde va? ¿Llega a la campana?', en: 'When the steel ball falls off the conveyor, where does it go? Does it reach the bell?' },
    fact: { es: 'Las máquinas de Rube Goldberg son inventos larguísimos y divertidos para hacer algo simple. ¡Hay concursos donde las más locas tienen cientos de pasos!', en: 'Rube Goldberg machines are super long, fun inventions that do something simple. There are contests where the craziest ones have hundreds of steps!' },
    diff: 5,
  },
};

export const PLUS_W10_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w10-6': [
    { es: 'Tornillo se queda quieto. ¿Qué tiene que ver para empezar a caminar?', en: 'Tornillo stays still. What does he have to see to start walking?' },
    { es: 'Tornillo para justo antes de llegar al hueso. ¿Qué pieza del piso tiene que pisar antes de frenar?', en: 'Tornillo stops just before he reaches the bone. Which part on the floor must he step on before he stops?' },
    { es: 'Cuando suena la campana, Rulo corre, pero la lámpara sigue apagada. ¿Qué une su rueda con la electricidad?', en: 'When the bell rings Rulo runs, but the lamp stays dark. What links his wheel to the electricity?' },
  ],
  'w10-7': [
    { es: 'La rueda está sola arriba y la pelota en el piso. ¿Qué haría girar la rueda?', en: 'The wheel is alone up high and the ball is on the floor. What would make the wheel turn?' },
    { es: 'Con una soga sobre una rueda, si un lado baja el otro sube. ¿Qué lado tiene que pesar más para que la pelota suba?', en: 'With a cord over a wheel, if one side goes down the other goes up. Which side must be heavier for the ball to rise?' },
    { es: 'La rueda gira, pero el generador no se entera. Pensá cómo pasaba el giro de Rulo al generador en la mina.', en: 'The wheel turns, but the generator doesn’t notice. Think about how Rulo’s turning reached the generator in the mine.' },
  ],
  'w10-8': [
    { es: 'Dale play sin tocar nada y seguí la bola de acero con la vista. ¿Dónde se pierde?', en: 'Press play without touching anything and follow the steel ball with your eyes. Where does it get lost?' },
    { es: 'Algo que cae puede cambiar de dirección si encuentra una superficie inclinada. ¿Hacia dónde está la campana?', en: 'A falling thing can change direction if it meets a sloping surface. Which way is the bell?' },
    { es: 'Cuando la campana suena, Rulo corre… pero su rueda no está unida a nada. ¿Y entonces quién prende la luz de Pipa?', en: 'When the bell rings, Rulo runs… but his wheel isn’t joined to anything. So who lights Pipa’s lamp?' },
  ],
};

/** Play order of world 10 (all its level ids, first to last). Reordering or remodelling existing levels is a big change: bump CONTENT_VERSION in src/storage.ts. */
export const ORDER_W10: string[] = ['w10-4', 'w10-6', 'w10-2', 'w10-7', 'w10-1', 'w10-3', 'w10-5', 'w10-8'];
