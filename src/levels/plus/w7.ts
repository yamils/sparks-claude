import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// Extra levels for world 7 (ids w7-6 .. w7-8), using the newer mechanics.
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });

export const PLUS_W7_LEVELS: LevelData[] = [
  {
    id: 'w7-6', world: 7, gravity: 0.38,
    title: { es: 'Rebotes en Marte', en: 'Bounces on Mars' },
    intro: {
      es: '¡Llegamos a Marte, {n}! Acá la gravedad tira menos de la mitad que en la Tierra. En este laboratorio las pelotas vienen ajustadas: la de goma es superrebotadora y la de acero no rebota nada. Hacé sonar la campana y dejá la bola de acero quieta en la zona de estrellas.',
      en: 'We made it to Mars, {n}! Here gravity pulls less than half as hard as on Earth. In this lab the balls come pre-set: the rubber one is super bouncy and the steel one doesn’t bounce at all. Ring the bell and leave the steel ball resting in the star zone.',
    },
    goals: [{ type: 'ringBell' }, { type: 'reachZone', target: 'steelball' }],
    parts: [
      { t: 'ball', x: 250, y: 80, bo: 2, lock: true },
      { t: 'bell', x: 400, y: 330, lock: true },
      { t: 'steelball', x: 860, y: 80, bo: -1, lock: true },
      { t: 'zone', x: 1140, y: 716, w: 160, lock: true }, { t: 'wall', x: 1240, y: 690, w: 160, a: 90, lock: true },
      S(250, 300), S(1010, 500),
    ],
    inventory: { plank: 2, trampoline: 1, fan: 1 },
    hint: {
      es: 'Debajo de la pelota de goma poné una tabla inclinada hacia la campana: el superrebote la manda para ese lado. Debajo de la bola de acero, una rampa que baje hasta la zona: como no rebota, se queda donde llega.',
      en: 'Under the rubber ball put a plank tilted toward the bell: the super bounce sends it that way. Under the steel ball, a ramp sloping down to the zone: since it doesn’t bounce, it stays where it arrives.',
    },
    concept: {
      title: { es: 'Rebotar depende del material, no del planeta', en: 'Bounce depends on the material, not the planet' },
      text: {
        es: 'Cuánto rebota algo depende de qué tan elástico es: la goma se aplasta y devuelve casi toda la energía, y una bola sin rebote la pierde toda en el golpe. Eso es igual en Marte y en la Tierra. Lo que cambia la gravedad es la velocidad: en Marte todo cae más despacio y los vuelos duran más.',
        en: 'How much something bounces depends on how elastic it is: rubber squashes and gives back almost all its energy, and a no-bounce ball loses it all in the hit. That’s the same on Mars and on Earth. What gravity changes is speed: on Mars everything falls slower and flights last longer.',
      },
      home: {
        es: 'Soltá desde la misma altura una pelota de goma, una de tenis y un bollo de plastilina. ¿Cuál sube más? Marcá en la pared hasta dónde llega cada una.',
        en: 'Drop a rubber ball, a tennis ball and a lump of play dough from the same height. Which goes highest? Mark on the wall how high each one gets.',
      },
    },
    solution: [{ t: 'plank', x: 250, y: 560, a: 15, w: 160 }, { t: 'plank', x: 940, y: 500, a: 30, w: 360 }],
  },
  {
    id: 'w7-7', world: 7,
    title: { es: 'El despertador de Rulo', en: 'Rulo’s alarm clock' },
    intro: {
      es: 'Rulo, el hámster, duerme en su rueda: un ruido fuerte lo despierta y sale corriendo. Una correa une dos ruedas para que giren juntas (arrastrá de una rueda a la otra), y el generador hace electricidad solo mientras gira. ¿Podés hacer que la carrera de Rulo prenda la lámpara y dispare el confeti?',
      en: 'Rulo the hamster is asleep in his wheel: a loud noise wakes him and off he runs. A belt joins two wheels so they turn together (drag from one wheel to the other), and the generator makes electricity only while it turns. Can you make Rulo’s run light the lamp and fire the confetti?',
    },
    goals: [{ type: 'lampOn' }, { type: 'fireConfetti' }],
    parts: [
      { t: 'ball', x: 130, y: 110 }, { t: 'plank', x: 250, y: 200, a: 20, w: 300, lock: true },
      { t: 'bell', x: 540, y: 360, lock: true },
      { t: 'wall', x: 790, y: 640, w: 260, a: 90, lock: true },
      { t: 'hamster', x: 340, y: 690, lock: true },
      { t: 'generator', x: 620, y: 690, lock: true },
      { t: 'lamp', x: 900, y: 732, lock: true },
      { t: 'cannon', x: 1150, y: 730, lock: true },
      { t: 'cable', x: 900, y: 768, x2: 1150, y2: 760, lock: true },
      S(330, 198), S(450, 250),
    ],
    inventory: { belt: 1, cable: 1, spring: 1, magnet: 1 },
    hint: {
      es: 'Poné la correa desde la rueda de Rulo hasta el generador, y un cable desde el generador hasta la lámpara. La pelota toca la campana y el ruido despierta a Rulo.',
      en: 'Run the belt from Rulo’s wheel to the generator, and a cable from the generator to the lamp. The ball hits the bell and the noise wakes Rulo up.',
    },
    concept: {
      title: { es: 'De sonido a movimiento a electricidad', en: 'From sound to motion to electricity' },
      text: {
        es: 'El golpe hizo vibrar la campana (sonido), el sonido asustó a Rulo, que corrió e hizo girar su rueda (movimiento). La correa llevó ese giro al generador, que adentro tiene imanes y alambre: al girar, empuja la corriente por el cable. ¡Las centrales eléctricas hacen lo mismo, pero girando con agua, vapor o viento!',
        en: 'The hit made the bell vibrate (sound), the sound startled Rulo, who ran and turned his wheel (motion). The belt carried that turning to the generator, which has magnets and wire inside: as it spins, it pushes current through the cable. Power stations do the same, only turned by water, steam or wind!',
      },
      home: {
        es: 'Si tenés una bici con dínamo (la lucecita que se prende al pedalear), girá la rueda despacio y rápido: ¿cambia el brillo?',
        en: 'If you have a bike with a dynamo (the little light that turns on when you pedal), turn the wheel slowly and quickly: does the brightness change?',
      },
    },
    solution: [{ t: 'belt', x: 340, y: 690, x2: 620, y2: 690 }, { t: 'cable', x: 642, y: 730, x2: 900, y2: 768 }],
  },
  {
    id: 'w7-8', world: 7, gravity: 0.17,
    title: { es: '¡Arreglá la bolera lunar!', en: 'Fix the Moon bowling alley!' },
    intro: {
      es: '¡Arreglá el invento, {n}! En la base lunar, la bola de acero baja por la rampa, tiene que subir hasta la campana y después caer en la rampa de los bolos… pero falta la pieza que la hace subir. El resorte se aplasta con el peso y lo devuelve empujando para arriba.',
      en: 'Fix the invention, {n}! At the Moon base, the steel ball rolls down the ramp, has to fly up to the bell and then land on the ramp to the pins… but the part that sends it up is missing. The spring squashes under weight and gives it back with an upward push.',
    },
    goals: [{ type: 'ringBell' }, { type: 'knockPins' }],
    parts: [
      { t: 'steelball', x: 110, y: 205 }, { t: 'plank', x: 220, y: 300, a: 20, w: 300, lock: true },
      { t: 'bell', x: 705, y: 515, lock: true },
      { t: 'plank', x: 870, y: 722, a: 12, w: 360, lock: true },
      { t: 'pin', x: 1100, y: 740, lock: true }, { t: 'pin', x: 1135, y: 740, lock: true }, { t: 'pin', x: 1170, y: 740, lock: true },
      S(260, 280), S(775, 630),
    ],
    inventory: { spring: 1, trampoline: 1, magnet: 1 },
    hint: {
      es: 'Poné el resorte en el piso, justo donde cae la bola cuando sale de la rampa. En la Luna sube muchísimo: si no llega a la campana, corrélo un poquito.',
      en: 'Put the spring on the floor, right where the ball lands after leaving the ramp. On the Moon it flies very high: if it misses the bell, nudge it a little.',
    },
    concept: {
      title: { es: 'Energía guardada en un resorte', en: 'Energy stored in a spring' },
      text: {
        es: 'Al caer, la bola aplasta el resorte y le pasa su energía de movimiento; el resorte la guarda un instante y la devuelve empujando para arriba. En la Luna la gravedad es seis veces más débil, así que con el mismo empujón la bola sube mucho más alto y tarda más en bajar.',
        en: 'As it lands, the ball squashes the spring and hands over its energy of motion; the spring stores it for a moment and gives it back pushing upward. On the Moon gravity is six times weaker, so the same push sends the ball much higher and it takes longer to come down.',
      },
      home: {
        es: 'Apretá un resorte de birome con el dedo sobre la mesa y soltalo. ¿Hasta dónde salta? Probá apretarlo poquito y mucho.',
        en: 'Press a ballpoint pen spring against the table with your finger and let go. How far does it jump? Try pressing it a little and a lot.',
      },
    },
    solution: [{ t: 'spring', x: 630, y: 744 }],
  },
];

export const PLUS_W7_BRIEFS: Record<string, Brief> = {
  'w7-6': {
    idea: { es: 'Cuánto rebota algo depende de su material; la gravedad del planeta solo cambia qué tan rápido pasa todo.', en: 'How much something bounces depends on its material; the planet’s gravity only changes how fast it all happens.' },
    ask: { es: 'Si las dos bolas caen sobre tablas inclinadas, ¿cuál va a salir disparada y cuál va a seguir rodando?', en: 'If both balls land on tilted planks, which one will shoot off and which one will keep rolling?' },
    fact: { es: 'Un año en Marte dura casi dos años de la Tierra, y una persona de 30 kilos pesaría allá como una de 11 kilos acá.', en: 'A year on Mars lasts almost two Earth years, and a 30-kilo person would weigh there what an 11-kilo person weighs here.' },
    diff: 4,
  },
  'w7-7': {
    idea: { es: 'Un generador convierte movimiento en electricidad, pero solo mientras alguien lo hace girar.', en: 'A generator turns motion into electricity, but only while something keeps it turning.' },
    ask: { es: '¿Qué tiene que girar para que haya electricidad? ¿Y quién puede hacerlo girar en este tablero?', en: 'What has to turn for there to be electricity? And who on this board can make it turn?' },
    fact: { es: 'Hay gimnasios con bicicletas fijas conectadas a generadores: ¡la gente pedalea y ayuda a prender las luces del lugar!', en: 'Some gyms have exercise bikes connected to generators: people pedal and help power the lights!' },
    diff: 5,
  },
  'w7-8': {
    idea: { es: 'Un resorte guarda la energía del golpe y la devuelve; con poca gravedad, ese empujón te lleva más lejos.', en: 'A spring stores the energy of a hit and gives it back; with little gravity, that push carries you farther.' },
    ask: { es: 'En la Luna, ¿la bola va a caer más rápido o más despacio que en la Tierra cuando salga de la rampa?', en: 'On the Moon, will the ball fall faster or slower than on Earth when it leaves the ramp?' },
    fact: { es: 'En 1971 el astronauta Alan Shepard jugó al golf en la Luna: con un golpe de una sola mano mandó la pelota mucho más lejos de lo que podría en la Tierra.', en: 'In 1971 astronaut Alan Shepard played golf on the Moon: with a one-handed swing he sent the ball much farther than he could on Earth.' },
    diff: 5,
  },
};
export const PLUS_W7_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w7-6': [
    { es: 'Fijate en los iconos de cada bola: ¿cuál rebota muchísimo y cuál nada? ¿Dónde está la campana y dónde la zona?', en: 'Look at each ball’s icons: which one bounces a lot and which one not at all? Where is the bell and where is the zone?' },
    { es: 'Una bola que rebota sale para el lado al que mira la tabla. Una que no rebota se queda pegada y rueda. ¿Cómo aprovechás cada cosa?', en: 'A bouncy ball flies off toward the side the plank faces. One that doesn’t bounce sticks and rolls. How can you use each of those?' },
    { es: 'Pensá cada bola por separado: primero una tabla para la que rebota, después otra para la que rueda.', en: 'Think about each ball on its own: first one plank for the bouncy one, then another for the rolling one.' },
  ],
  'w7-7': [
    { es: 'Mirá la cadena desde el final: ¿qué necesita el cañón de confeti para disparar? ¿De dónde podría salir esa corriente?', en: 'Look at the chain from the end: what does the confetti cannon need to fire? Where could that current come from?' },
    { es: 'Rulo corre cuando se asusta con un ruido fuerte. Su rueda gira… pero ¿cómo llega ese giro a otra pieza?', en: 'Rulo runs when a loud noise startles him. His wheel turns… but how does that turning reach another part?' },
    { es: 'Hay que unir dos cosas que giran y dos cosas eléctricas. ¿Qué pieza de tu caja une cada pareja?', en: 'You need to join two things that turn and two electric things. Which part in your box joins each pair?' },
  ],
  'w7-8': [
    { es: 'Mirá el camino de la bola: ¿en qué parte se corta? ¿Dónde toca el piso cuando sale de la rampa?', en: 'Follow the ball’s path: where does it break off? Where does it touch the floor after leaving the ramp?' },
    { es: 'Para llegar a la campana, la bola tiene que cambiar su caída por una subida. ¿Qué pieza guarda la energía de un golpe y la devuelve?', en: 'To reach the bell, the ball has to turn its fall into a climb. Which part stores the energy of a hit and gives it back?' },
    { es: 'Probá una vez sin agregar nada y marcá con la vista dónde aterriza la bola. Ahí empieza tu arreglo.', en: 'Try once without adding anything and note where the ball lands. That’s where your fix begins.' },
  ],
};

/** Play order of world 7 (all its level ids, first to last). Reordering or remodelling existing levels is a big change: bump CONTENT_VERSION in src/storage.ts. */
export const ORDER_W7: string[] = ['w7-1', 'w7-2', 'w7-3', 'w7-4', 'w7-5', 'w7-6', 'w7-7', 'w7-8'];
