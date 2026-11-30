import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// The original levels of world 7 (ids w7-1 … w7-5).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
void B; void S;

export const BASE_W7_LEVELS: LevelData[] = [
  // ======================================================== WORLD 7: challenges (for experts and grown-ups)
  {
    id: 'w7-1', world: 7, gravity: 0.17,
    title: { es: 'Paseo lunar', en: 'Moonwalk' },
    intro: { es: '¡Estamos en la Luna, {n}! Acá todo pesa seis veces menos. Ojo: los saltos se vuelven enormes.', en: 'We’re on the Moon, {n}! Everything weighs six times less here. Careful: jumps get huge.' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'ball', x: 120, y: 90 }, { t: 'wall', x: 560, y: 590, w: 360, a: 90, lock: true }, { ...B, x: 1000, y: 740 }, { t: 'wall', x: 1080, y: 620, w: 240, a: 90, lock: true }, S(185, 125), S(800, 260)],
    inventory: { trampoline: 1, plank: 2, fan: 1 },
    hint: { es: 'Con tan poca gravedad, un trampolín apenas inclinado manda la pelota lejísimos.', en: 'With so little gravity, a barely tilted trampoline sends the ball really far.' },
    concept: {
      title: { es: 'La gravedad cambia según el planeta', en: 'Gravity depends on the planet' },
      text: { es: 'La Luna tiene mucha menos masa que la Tierra, así que tira con menos fuerza. Las cosas caen más despacio y los saltos duran más, pero la forma de la curva es la misma.', en: 'The Moon has much less mass than Earth, so it pulls more weakly. Things fall slower and jumps last longer, but the shape of the curve is the same.' },
      home: { es: 'Buscá videos de astronautas saltando en la Luna y compará cuánto tardan en caer con un salto tuyo.', en: 'Watch videos of astronauts jumping on the Moon and compare how long they take to land with one of your jumps.' },
    },
    solution: [{ t: 'trampoline', x: 120, y: 330, a: 15 }],
  },
  {
    id: 'w7-2', world: 7,
    title: { es: 'Cada cual a su canasta', en: 'Each to its basket' },
    intro: { es: 'Dos bolas, dos caminos muy distintos. Algunas piezas de la caja no te van a servir: ¡elegí bien!', en: 'Two balls, two very different paths. Some parts in the toolbox won’t help: choose wisely!' },
    goals: [{ type: 'inBasket', target: 'steelball' }, { type: 'inBasket', target: 'ball' }],
    parts: [
      { t: 'steelball', x: 300, y: 80 }, { t: 'ball', x: 980, y: 80 },
      { t: 'wall', x: 640, y: 600, w: 240, lock: true }, { ...B, x: 640, y: 548 },
      { t: 'wall', x: 640, y: 690, w: 140, a: 90, lock: true }, S(440, 380), S(850, 212),
    ],
    inventory: { magnet: 1, trampoline: 1, plank: 2, fan: 1 },
    hint: { es: 'El imán solo atrae al acero. Para la pelota de goma, pensá en un rebote.', en: 'The magnet only pulls steel. For the rubber ball, think of a bounce.' },
    concept: {
      title: { es: 'Elegir la fuerza correcta', en: 'Choosing the right force' },
      text: { es: 'No todas las fuerzas sirven para todo: el imán no mueve la goma y el viento casi no mueve el acero. Los ingenieros eligen la herramienta según el material.', en: 'Not every force works on everything: magnets don’t move rubber and wind barely moves steel. Engineers pick the tool based on the material.' },
      home: { es: 'Mezclá clips y botones en un plato. ¿Cómo los separarías sin tocarlos con las manos?', en: 'Mix paper clips and buttons on a plate. How could you separate them without touching them?' },
    },
    solution: [{ t: 'plank', x: 370, y: 400, a: 15, w: 240 }, { t: 'magnet', x: 730, y: 470, a: 0 }, { t: 'trampoline', x: 970, y: 320, a: 330 }],
  },
  {
    id: 'w7-3', world: 7,
    title: { es: 'La caja eléctrica', en: 'The electric crate' },
    intro: { es: 'Una caja que cae, un interruptor lejos, un ventilador sin cable y un globo… ¿Cómo se conecta todo?', en: 'A falling crate, a faraway switch, a fan with no cable and a balloon… How does it all connect?' },
    goals: [{ type: 'popBalloons' }, { type: 'lampOn' }],
    parts: [
      { t: 'crate', x: 200, y: 90 }, { t: 'plank', x: 640, y: 200, w: 560, lock: true },
      { t: 'fan', x: 420, y: 250, off: true, lock: true }, { t: 'balloon', x: 520, y: 330 }, { t: 'cactus', x: 880, y: 240, a: 180, lock: true },
      { t: 'switch', x: 980, y: 758, lock: true }, { t: 'battery', x: 1090, y: 755, lock: true }, { t: 'lamp', x: 1210, y: 732, lock: true },
      { t: 'cable', x: 1118, y: 755, x2: 980, y2: 764, lock: true }, { t: 'cable', x: 980, y: 764, x2: 1210, y2: 768, lock: true },
      S(330, 372), S(760, 640),
    ],
    inventory: { conveyor: 1, plank: 2, trampoline: 1, cable: 1 },
    hint: { es: 'La caja no rueda: necesita algo que la arrastre hasta el interruptor. Y el ventilador solo anda si un cable le trae la corriente desde el interruptor.', en: 'The crate doesn’t roll: it needs something to drag it to the switch. And the fan only works if a cable brings it current from the switch.' },
    concept: {
      title: { es: 'Transformar un tipo de energía en otro', en: 'Turning one energy into another' },
      text: { es: 'La caja cae (energía de altura), la cinta la arrastra (movimiento), el interruptor cierra el circuito de la pila (electricidad) y el ventilador mueve el aire (viento). ¡Cuatro formas de energía en un invento!', en: 'The crate falls (height energy), the belt drags it (motion), the switch closes the battery’s circuit (electricity) and the fan moves air (wind). Four kinds of energy in one invention!' },
      home: { es: 'Mirá un secador de pelo: ¿qué energía entra por el enchufe y en qué se convierte?', en: 'Look at a hair dryer: what energy comes in through the plug and what does it turn into?' },
    },
    solution: [{ t: 'conveyor', x: 340, y: 430, w: 480 }, { t: 'plank', x: 700, y: 640, a: 30, w: 280 }, { t: 'cable', x: 980, y: 764, x2: 420, y2: 282 }],
  },
  {
    id: 'w7-4', world: 7, gravity: 2.5,
    title: { es: 'Gravedad de Júpiter', en: 'Jupiter gravity' },
    intro: { es: 'Bienvenido a Júpiter{n,}: acá todo pesa dos veces y media más. Los saltos son cortitos y las caídas, rapidísimas. ¿Podés hacer sonar la campana de la cima?', en: 'Welcome to Jupiter{n,}: everything weighs two and a half times more here. Jumps are short and falls are lightning fast. Can you ring the bell on the summit?' },
    goals: [{ type: 'ringBell' }],
    parts: [
      { t: 'ball', x: 100, y: 80 }, { t: 'wall', x: 1120, y: 340, w: 320, lock: true }, { t: 'bell', x: 1180, y: 274, lock: true },
      { t: 'wall', x: 760, y: 620, w: 300, a: 90, lock: true }, S(400, 118), S(905, 75),
    ],
    inventory: { trampoline: 2, plank: 2, magnet: 1 },
    hint: { es: 'Un solo salto no alcanza: encadená dos trampolines. El segundo va flotando a mitad de camino, donde la pelota empieza a bajar, para mandarla otra vez para arriba.', en: 'One jump isn’t enough: chain two trampolines. The second one floats halfway along, where the ball starts coming down, to send it up again.' },
    concept: {
      title: { es: 'Más gravedad, más peso', en: 'More gravity, more weight' },
      text: { es: 'Júpiter es el planeta más grande del sistema solar y su gravedad es 2,5 veces la de la Tierra. Tu masa sería la misma, pero tu peso (la fuerza con que te tira el planeta) sería mucho mayor.', en: 'Jupiter is the biggest planet in the solar system and its gravity is 2.5 times Earth’s. Your mass would be the same, but your weight (how hard the planet pulls you) would be much bigger.' },
      home: { es: 'Multiplicá tu peso por 2,5: eso pesarías en Júpiter. ¿Y en la Luna? Dividilo por 6.', en: 'Multiply your weight by 2.5: that’s what you’d weigh on Jupiter. And on the Moon? Divide it by 6.' },
    },
    solution: [{ t: 'trampoline', x: 80, y: 480, a: 15 }, { t: 'trampoline', x: 660, y: 340, a: 0 }],
  },
  {
    id: 'w7-5', world: 7,
    title: { es: 'El invento imposible', en: 'The impossible invention' },
    intro: { es: 'Un gran desafío del laboratorio, {n}: tres metas a la vez. ¡Pensá el invento de atrás para adelante!', en: 'A big lab challenge, {n}: three goals at once. Plan the invention backwards!' },
    goals: [{ type: 'lampOn' }, { type: 'popBalloons' }, { type: 'inBasket', target: 'crate' }],
    parts: [
      { t: 'ball', x: 100, y: 80 }, { t: 'wall', x: 720, y: 440, w: 400, lock: true },
      ...[600, 650, 700, 750].map((x) => ({ t: 'domino' as const, x, y: 385, lock: true })),
      { t: 'button', x: 810, y: 407, lock: true },
      { t: 'plank', x: 380, y: 620, w: 480, lock: true }, { t: 'fan', x: 190, y: 690, off: true, lock: true }, { t: 'balloon', x: 300, y: 700 }, { t: 'cactus', x: 580, y: 660, a: 180, lock: true },
      { t: 'conveyor', x: 1040, y: 330, w: 240, off: true, lock: true }, { t: 'crate', x: 960, y: 289 },
      { ...B, x: 1214, y: 740 }, { t: 'lamp', x: 960, y: 732, lock: true }, S(330, 300), S(1220, 560),
    ],
    inventory: { trampoline: 1, plank: 2, conveyor: 1 },
    hint: { es: 'Un solo botón prende el ventilador, la cinta Y la lámpara. Hacé que la pelota caiga desde arriba sobre los dominós.', en: 'A single button turns on the fan, the belt AND the lamp. Make the ball drop onto the dominoes from above.' },
    concept: {
      title: { es: 'Sistemas: muchas partes, un objetivo', en: 'Systems: many parts, one goal' },
      text: { es: 'Una sola acción (apretar un botón) activó tres cosas a la vez. Así funcionan los sistemas reales: una casa, un auto o una fábrica son muchas máquinas simples conectadas.', en: 'One single action (pressing a button) triggered three things at once. That’s how real systems work: a house, a car or a factory is many simple machines connected together.' },
      home: { es: 'Dibujá en un papel tu propio invento imposible de 5 pasos. Después intentá armarla en el Taller libre.', en: 'Draw your own 5-step impossible invention on paper. Then try to build it in the Free workshop.' },
    },
    solution: [{ t: 'trampoline', x: 100, y: 490, a: 30 }],
  },
];

export const BASE_W7_BRIEFS: Record<string, Brief> = {
  'w7-1': {
    idea: { es: 'En la Luna la gravedad es 6 veces más débil: todo cae despacio y vuela lejos.', en: 'On the Moon gravity is 6 times weaker: everything falls slowly and flies far.' },
    ask: { es: '¿Vas a necesitar un salto más fuerte o más suave que en la Tierra?', en: 'Will you need a stronger or a gentler jump than on Earth?' },
    fact: { es: 'En la Luna podrías saltar unos 3 metros de alto. ¡Pero el traje espacial pesa casi lo mismo que vos!', en: 'On the Moon you could jump about 3 meters high. But the spacesuit weighs almost as much as you do!' },
    diff: 4,
  },
  'w7-2': {
    idea: { es: 'Cada material responde a fuerzas distintas. Y no todas las piezas de la caja sirven.', en: 'Each material responds to different forces. And not every part in the toolbox is useful.' },
    ask: { es: '¿Qué pieza vas a dejar sin usar? ¿Por qué?', en: 'Which part will you leave unused? Why?' },
    fact: { es: 'En los centros de reciclaje usan imanes gigantes para separar las latas de acero de las de aluminio.', en: 'Recycling centers use giant magnets to separate steel cans from aluminum ones.' },
    diff: 5,
  },
  'w7-3': {
    idea: { es: 'La energía pasa de una forma a otra: caída, arrastre, electricidad, viento.', en: 'Energy passes from one form to another: falling, dragging, electricity, wind.' },
    ask: { es: '¿Qué tiene que tocar el interruptor? ¿Puede llegar rodando?', en: 'What has to touch the switch? Can it roll there?' },
    fact: { es: 'Una represa hace lo mismo: el agua cae, mueve una turbina y la turbina genera la electricidad de tu casa.', en: 'A dam does the same: water falls, spins a turbine and the turbine makes the electricity for your home.' },
    diff: 5,
  },
  'w7-4': {
    idea: { es: 'Con gravedad fuerte los saltos son cortos: vas a necesitar más impulso o más pasos.', en: 'With strong gravity jumps are short: you’ll need more push or more steps.' },
    ask: { es: '¿Llega la pelota hasta la campana con un solo rebote?', en: 'Can the ball reach the bell with just one bounce?' },
    fact: { es: 'Júpiter es tan grande que dentro entrarían más de 1.300 planetas Tierra.', en: 'Jupiter is so big that more than 1,300 Earths would fit inside it.' },
    diff: 5,
  },
  'w7-5': {
    idea: { es: 'Buscá la acción que dispara todo lo demás. A veces un solo paso resuelve tres problemas.', en: 'Find the action that triggers everything else. Sometimes one step solves three problems.' },
    ask: { es: '¿Qué tienen en común el ventilador, la cinta y la lámpara?', en: 'What do the fan, the belt and the lamp have in common?' },
    fact: { es: 'Los grandes inventos en cadena de los concursos se planifican al revés: primero el final, después cada paso hacia atrás.', en: 'The giant chain inventions in contests are planned in reverse: the ending first, then each step backward.' },
    diff: 4,
  },
};

export const BASE_W7_CLUES: Record<string, [LStr, LStr, LStr]> = {
  // ======================================================== WORLD 7: the lab (other planets, combined inventions)
  'w7-1': [
    { es: 'En la Luna todo pesa menos. ¿Cómo te imaginás que va a ser un salto acá?', en: 'On the Moon everything weighs less. What do you think a jump will be like here?' },
    { es: 'Con poca gravedad, la pelota tarda muchísimo en volver a bajar. Mientras está en el aire, ¿cuánto avanza para adelante?', en: 'With little gravity, the ball takes ages to come back down. While it’s in the air, how far does it travel forward?' },
    { es: 'Si el invento se pasa de largo, no le agregues fuerza: probá con algo más suave. ¿Hacen falta todas las piezas?', en: 'If your invention overshoots, don’t add more power: try something gentler. Do you need every part?' },
  ],
  'w7-2': [
    { es: 'Una bola es de acero y la otra de goma. ¿Hacia dónde tiene que ir cada una para llegar a la canasta del medio?', en: 'One ball is steel and the other is rubber. Which way does each need to go to reach the middle basket?' },
    { es: 'No todas las fuerzas sirven para todo. ¿Qué pieza tira del acero pero no de la goma? ¿Y qué le sirve a la goma?', en: 'Not every force works on everything. Which part pulls steel but not rubber? And what works for rubber?' },
    { es: 'Resolvé una bola a la vez. Y pensá: ¿el ventilador puede mover una bola de acero?', en: 'Solve one ball at a time. And think: can a fan move a steel ball?' },
  ],
  'w7-3': [
    { es: 'Mirá cómo cae la caja. ¿Rueda como una pelota o se queda donde aterriza?', en: 'Watch how the crate falls. Does it roll like a ball, or stay where it lands?' },
    { es: 'Altura → movimiento → electricidad → viento. La caja ya tiene altura… ¿cómo convertís eso en un viaje hasta el interruptor? ¿Y por dónde viaja la electricidad hasta el ventilador?', en: 'Height → motion → electricity → wind. The crate already has height… how do you turn that into a trip to the switch? And how does the electricity travel to the fan?' },
    { es: 'Lo que se arrastra necesita ayuda para viajar lejos. ¿Qué pieza de tu caja puede llevar algo que no rueda?', en: 'Things that slide need help to travel far. Which part in your toolbox can carry something that doesn’t roll?' },
  ],
  'w7-4': [
    { es: 'En Júpiter todo cae rapidísimo{n,}. ¿Qué tan alto llega un salto acá comparado con la Tierra?', en: 'On Jupiter everything falls super fast{n,}. How high does a jump get here compared with Earth?' },
    { es: 'Con más gravedad, la pelota pierde altura enseguida. ¿Cómo podés darle energía más de una vez en el camino?', en: 'With more gravity, the ball loses height right away. How can you give it energy more than once along the way?' },
    { es: 'Mirá con el rastro dónde cae la pelota después del primer salto. ¿Qué podría estar esperándola ahí?', en: 'Use trails to see where the ball lands after the first jump. What could be waiting for it there?' },
  ],
  'w7-5': [
    { es: 'Fijate en el botón de arriba del muro: ¿cuántas cosas se prenden cuando lo apretan?', en: 'Look at the button on top of the wall: how many things turn on when it’s pressed?' },
    { es: 'Pensalo de atrás para adelante: las tres metas dependen de una sola cosa. ¿Qué tiene que pasar justo antes?', en: 'Think backwards: all three goals depend on one single thing. What has to happen right before it?' },
    { es: 'La pelota está abajo a la izquierda y los dominós arriba del muro. ¿Qué pieza la puede mandar para arriba? ¿Necesitás todo lo de la caja?', en: 'The ball starts low on the left and the dominoes are up on the wall. Which part could send it upward? Do you need everything in the toolbox?' },
  ],
};
