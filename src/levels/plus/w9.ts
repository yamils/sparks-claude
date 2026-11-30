import type { LStr, LevelData, Placement } from '../../core/types';
import type { Brief } from '../briefs';
import { plugPoint } from '../../core/links';

// Extra levels for world 9 (ids w9-6 .. w9-8), using the newer mechanics.
// The Observatory after the Star Lens was found: magnifiers, light-powered circuits,
// a confetti signal on the Moon and Pipa looking for the lit dome.
const S = (x: number, y: number): Placement => ({ t: 'spark', x, y });
/** a cable from one part's plug to another's (the way the editor stores it) */
const wire = (a: Placement, b: Placement, lock = true): Placement => {
  const p = plugPoint(a), q = plugPoint(b);
  return { t: 'cable', x: Math.round(p.x), y: Math.round(p.y), x2: Math.round(q.x), y2: Math.round(q.y), ...(lock ? { lock: true } : {}) };
};

// ---------------------------------------------------------------- w9-6: the magnifier wakes Rulo
const r6 = {
  ham: { t: 'hamster', x: 500, y: 703, lock: true } as Placement,
  gen: { t: 'generator', x: 820, y: 720, lock: true } as Placement,
  lamp: { t: 'lamp', x: 1150, y: 300, lock: true } as Placement,
};
// ---------------------------------------------------------------- w9-7: a confetti signal from the Moon
const r7 = {
  can: { t: 'cannon', x: 120, y: 300, a: 45, lock: true } as Placement,
  solar: { t: 'solar', x: 150, y: 560, a: 90, lock: true } as Placement,
  lamp: { t: 'lamp', x: 640, y: 732, lock: true } as Placement,
};
// ---------------------------------------------------------------- w9-8: fix the dome
const r8 = {
  solar: { t: 'solar', x: 300, y: 450, a: 90, lock: true } as Placement,
  mag: { t: 'magnet', x: 1020, y: 744, off: true, lock: true } as Placement,
  sw: { t: 'switch', x: 860, y: 712, a: 180, lock: true } as Placement,
  bat: { t: 'battery', x: 1200, y: 755, lock: true } as Placement,
  lamp: { t: 'lamp', x: 1150, y: 400, lock: true } as Placement,
};

export const PLUS_W9_LEVELS: LevelData[] = [
  {
    id: 'w9-6', world: 9,
    title: { es: 'El punto caliente', en: 'The hot spot' },
    intro: {
      es: 'Con la Lente Estelar aprendimos un truco, {n}: una lupa junta la luz en un punto chiquito y caliente. Si el globo explota, el ruido despierta a Rulo… y Pipa está esperando que se prenda la luz de la cúpula.',
      en: 'The Star Lens taught us a trick, {n}: a magnifier gathers light into a tiny hot spot. If the balloon pops, the noise wakes Rulo… and Pipa is waiting for the dome light to come on.',
    },
    goals: [{ type: 'popBalloons' }, { type: 'lampOn' }, { type: 'happy', who: 'bird' }],
    parts: [
      { t: 'flashlight', x: 90, y: 120, a: 90, lock: true },
      { t: 'balloon', x: 562, y: 305 }, { t: 'plank', x: 562, y: 262, w: 120, lock: true },
      r6.ham, r6.gen, r6.lamp, { t: 'wall', x: 1150, y: 360, w: 160, lock: true },
      { t: 'bird', x: 720, y: 750 },
      S(870, 545), S(1045, 290),
    ],
    inventory: { mirror: 1, lens: 1, belt: 1, cable: 1, magnet: 1, plank: 1 },
    hint: {
      es: 'Un espejo bajo la linterna, inclinado, manda la luz hacia la derecha. La lupa va a mitad de camino, unos 150 pasos antes del globo. Después, una correa de Rulo al generador y un cable del generador a la lámpara.',
      en: 'A tilted mirror under the flashlight sends the light to the right. The magnifier goes halfway, about 150 steps before the balloon. Then a belt from Rulo to the generator and a cable from the generator to the lamp.',
    },
    concept: {
      title: { es: 'La lupa concentra la luz', en: 'A magnifier concentrates light' },
      text: {
        es: 'Una lupa es una lente convergente: dobla los rayos de luz y los junta en un punto, el foco. Toda la luz que entra por el vidrio termina en ese puntito, que se calienta mucho. El calor del foco reventó el globo, el ruido despertó a Rulo, su rueda movió el generador y la luz guió a Pipa.',
        en: 'A magnifier is a converging lens: it bends light rays and brings them together at one point, the focus. All the light going through the glass ends up in that tiny spot, which gets very hot. The heat at the focus popped the balloon, the noise woke Rulo, his wheel turned the generator and the light guided Pipa.',
      },
      home: {
        es: 'De noche, con una lupa, apuntá a una lámpara del techo y mové una hoja blanca más cerca y más lejos hasta ver la lámpara chiquita y nítida en el papel. ¡Esa distancia es la distancia focal! (Nunca uses la lupa con el Sol.)',
        en: 'At night, point a magnifier at a ceiling lamp and move a white sheet closer and farther until you see a tiny sharp image of the lamp on the paper. That distance is the focal length! (Never use a magnifier with the Sun.)',
      },
    },
    solution: [
      { t: 'mirror', x: 90, y: 300, a: 45 },
      { t: 'lens', x: 400, y: 300 },
      { t: 'belt', x: 500, y: 703, x2: 820, y2: 720 },
      wire(r6.gen, r6.lamp, false),
    ],
  },
  {
    id: 'w9-7', world: 9, gravity: 0.17, air: 0,
    title: { es: 'Señal desde la Luna', en: 'A signal from the Moon' },
    intro: {
      es: '¡Volvimos a la Luna{n,}! El cañón de confeti es nuestra señal para la Tierra, pero acá no hay enchufes: toda la corriente tiene que salir del panel solar. Y acordate: sin aire, nada sopla.',
      en: 'Back on the Moon{n,}! The confetti cannon is our signal to Earth, but there are no sockets up here: all the current must come from the solar panel. And remember: with no air, nothing blows.',
    },
    goals: [{ type: 'lampOn' }, { type: 'fireConfetti' }, { type: 'inBasket', target: 'ball' }],
    parts: [
      r7.can, { t: 'wall', x: 60, y: 363, w: 80, lock: true },
      r7.solar, { t: 'wall', x: 120, y: 660, w: 40, a: 90, lock: true }, r7.lamp,
      { t: 'flashlight', x: 1000, y: 700, a: 180, lock: true },
      { t: 'basket', x: 1222, y: 490, lock: true }, { t: 'wall', x: 1222, y: 542, w: 120, lock: true },
      S(600, 322), S(1060, 380),
    ],
    inventory: { mirror: 2, cable: 2, fan: 1, plank: 1 },
    hint: {
      es: 'Dos espejos inclinados en la misma columna: el de abajo sube la luz de la linterna y el de arriba la manda a la izquierda, al panel. Después un cable del panel a la lámpara y otro de la lámpara al cañón.',
      en: 'Two tilted mirrors in the same column: the lower one sends the flashlight’s beam up and the upper one sends it left, to the panel. Then a cable from the panel to the lamp and another from the lamp to the cannon.',
    },
    concept: {
      title: { es: 'Caer despacito en la Luna', en: 'Falling slowly on the Moon' },
      text: {
        es: 'En la Luna la gravedad es seis veces más débil que en la Tierra, y no hay aire que frene. Por eso el pompón del cañón casi no baja mientras cruza todo el cráter: en el mismo tiempo, en la Tierra habría caído seis veces más. La luz, en cambio, viaja igual en el vacío y el panel solar la convierte en electricidad.',
        en: 'On the Moon gravity is six times weaker than on Earth, and there’s no air to slow things down. That’s why the cannon’s pompom barely drops as it crosses the whole crater: in the same time, on Earth it would have fallen six times as far. Light, though, travels just fine in a vacuum, and the solar panel turns it into electricity.',
      },
      home: {
        es: 'Tirá una pelotita de papel derecho hacia adelante desde la altura de tu cintura y fijate dónde cae. Imaginá que la gravedad fuera seis veces más débil: ¿llegaría más lejos o más cerca?',
        en: 'Throw a paper ball straight forward from waist height and see where it lands. Imagine gravity were six times weaker: would it go farther or closer?',
      },
    },
    solution: [
      { t: 'mirror', x: 400, y: 700, a: 45 },
      { t: 'mirror', x: 400, y: 560, a: 45 },
      wire(r7.solar, r7.lamp, false),
      wire(r7.lamp, r7.can, false),
    ],
  },
  {
    id: 'w9-8', world: 9,
    title: { es: '¡Arreglá el invento! La cúpula dormida', en: 'Fix the invention! The sleeping dome' },
    intro: {
      es: 'Los astrónomos dejaron un invento para prender la luz de la cúpula al anochecer, {n}, pero alguien se llevó un espejo y desenchufó la lámpara. Pipa quiere volver a su lámpara: ¡arreglalo!',
      en: 'The astronomers left an invention that turns on the dome light at dusk, {n}, but someone took a mirror away and unplugged the lamp. Pipa wants to get back to her lamp: fix it!',
    },
    goals: [{ type: 'lampOn' }, { type: 'happy', who: 'bird' }, { type: 'ringBell' }],
    parts: [
      { t: 'flashlight', x: 80, y: 120, lock: true }, { t: 'mirror', x: 700, y: 120, a: 45, lock: true },
      r8.solar, { t: 'wall', x: 300, y: 632, w: 280, a: 90, lock: true },
      r8.mag, r8.sw, { t: 'wall', x: 860, y: 678, w: 80, lock: true }, r8.bat, r8.lamp, { t: 'wall', x: 1150, y: 460, w: 120, lock: true },
      wire(r8.bat, r8.sw), wire(r8.solar, r8.mag),
      { t: 'steelball', x: 760, y: 752 }, { t: 'bell', x: 935, y: 720, lock: true },
      { t: 'bird', x: 450, y: 750 },
      S(810, 750), S(880, 440),
    ],
    inventory: { mirror: 1, cable: 1, lens: 1, barmagnet: 1 },
    hint: {
      es: 'El espejo que falta va justo debajo del espejo de arriba, a la altura del panel solar, inclinado para mandar la luz a la izquierda. Y el cable va del interruptor a la lámpara.',
      en: 'The missing mirror goes right below the top mirror, level with the solar panel, tilted to send the light left. And the cable goes from the switch to the lamp.',
    },
    concept: {
      title: { es: 'El electroimán', en: 'The electromagnet' },
      text: {
        es: 'El panel solar convierte la luz en electricidad, y la electricidad que pasa por el imán eléctrico lo vuelve un imán de verdad. Atrae la bola de acero, que pasa por el interruptor, cierra el circuito de la pila y choca la campana. Si tapás la luz, el electroimán se apaga: ¡no es un imán para siempre!',
        en: 'The solar panel turns light into electricity, and electricity flowing through the electric magnet turns it into a real magnet. It pulls the steel ball, which passes the switch, closes the battery’s circuit and hits the bell. Block the light and the electromagnet switches off: it isn’t a magnet forever!',
      },
      home: {
        es: 'Con ayuda de un adulto, enrollá un cable fino alrededor de un clavo grande y tocá con las puntas una pila común. ¿El clavo levanta clips? ¿Y cuando soltás la pila?',
        en: 'With an adult’s help, wrap a thin wire around a big nail and touch its ends to an ordinary battery. Does the nail pick up paper clips? And when you let go of the battery?',
      },
    },
    solution: [
      { t: 'mirror', x: 700, y: 450, a: 315 },
      wire(r8.sw, r8.lamp, false),
    ],
  },
];

export const PLUS_W9_BRIEFS: Record<string, Brief> = {
  'w9-6': {
    idea: { es: 'Una lupa junta toda la luz que la atraviesa en un solo punto: el foco. Ahí se pone muy caliente.', en: 'A magnifier gathers all the light passing through it into a single point: the focus. That spot gets very hot.' },
    ask: { es: 'Si ponés la lupa muy cerca o muy lejos del globo, ¿el punto caliente le cae encima?', en: 'If you put the magnifier very close to the balloon or very far from it, will the hot spot land on it?' },
    fact: { es: 'Los telescopios más grandes del mundo usan espejos de más de 8 metros para juntar la luz de estrellas lejanísimas, igual que una lupa gigante.', en: 'The world’s biggest telescopes use mirrors over 8 metres wide to gather light from very distant stars, just like a giant magnifier.' },
    diff: 5,
  },
  'w9-7': {
    idea: { es: 'En la Luna las cosas caen mucho más despacio, y sin aire nada las frena: un tiro vuela lejísimos.', en: 'On the Moon things fall much more slowly, and with no air nothing slows them down: a shot flies very far.' },
    ask: { es: 'En la Luna no hay aire. ¿Te sirve un ventilador? ¿Y la luz de la linterna, llega igual?', en: 'There’s no air on the Moon. Is a fan any use? And does the flashlight’s light still get through?' },
    fact: { es: 'En 1971 el astronauta Alan Shepard golpeó dos pelotas de golf en la Luna. ¡Con la gravedad tan débil, una voló unos 36 metros!', en: 'In 1971 astronaut Alan Shepard hit two golf balls on the Moon. With such weak gravity, one flew about 36 metres!' },
    diff: 5,
  },
  'w9-8': {
    idea: { es: 'Un electroimán solo es imán mientras le pasa corriente. Seguí la luz y la corriente para ver dónde se corta.', en: 'An electromagnet is only a magnet while current flows through it. Follow the light and the current to see where they stop.' },
    ask: { es: 'Mirá el rayo de luz cuando arranca el invento. ¿Hasta dónde llega? ¿Llega al panel solar?', en: 'Watch the beam when the invention starts. How far does it get? Does it reach the solar panel?' },
    fact: { es: 'Los trenes maglev de Japón y China flotan sobre las vías gracias a electroimanes gigantes, ¡y pueden ir a más de 500 km por hora!', en: 'Maglev trains in Japan and China float above their tracks thanks to giant electromagnets, and they can go faster than 500 km per hour!' },
    diff: 5,
  },
};

export const PLUS_W9_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w9-6': [
    { es: '¿Para dónde apunta la linterna? ¿Y dónde está el globo?', en: 'Which way does the flashlight point? And where is the balloon?' },
    { es: 'La luz común de la linterna no alcanza para reventar nada. ¿Qué pieza la concentra en un puntito?', en: 'Plain flashlight light isn’t enough to pop anything. Which part concentrates it into a tiny spot?' },
    { es: 'Pipa solo vuela hacia una lámpara prendida, y esta lámpara no tiene pila. ¿Quién puede hacer girar el generador?', en: 'Pipa only flies toward a lit lamp, and this lamp has no battery. Who could turn the generator?' },
  ],
  'w9-7': [
    { es: 'Seguí el rayo de la linterna: ¿adónde va a parar? ¿Dónde está el panel solar?', en: 'Follow the flashlight’s beam: where does it end up? Where is the solar panel?' },
    { es: 'Un espejo cambia la dirección de la luz. ¿Cuántas veces tiene que doblar el rayo para llegar al panel?', en: 'A mirror changes the light’s direction. How many times must the beam turn to reach the panel?' },
    { es: 'La electricidad del panel puede pasar por la lámpara y seguir viaje por otro cable. ¿Qué más necesita corriente acá?', en: 'The panel’s electricity can go through the lamp and keep travelling along another cable. What else needs current here?' },
  ],
  'w9-8': [
    { es: 'Mirá el invento andar sin tocar nada. ¿Qué se mueve y qué se queda quieto?', en: 'Watch the invention run without touching anything. What moves and what stays still?' },
    { es: 'El rayo baja y se pierde en el piso. ¿Qué podría doblarlo hacia el panel solar?', en: 'The beam goes down and gets lost on the floor. What could turn it toward the solar panel?' },
    { es: 'Aunque el interruptor se cierre, la lámpara no se entera. ¿Qué une a una pieza eléctrica con otra?', en: 'Even when the switch closes, the lamp doesn’t know. What joins one electric part to another?' },
  ],
};

/** Play order of world 9 (all its level ids, first to last). Reordering or remodelling existing levels is a big change: bump CONTENT_VERSION in src/storage.ts. */
export const ORDER_W9: string[] = ['w9-1', 'w9-2', 'w9-3', 'w9-4', 'w9-5', 'w9-6', 'w9-7', 'w9-8'];
