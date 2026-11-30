import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// The original levels of world 4 (ids w4-1 … w4-5).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
void B; void S;

export const BASE_W4_LEVELS: LevelData[] = [
  // ======================================================== WORLD 4
  {
    id: 'w4-1', world: 4,
    title: { es: 'Fila de dominós', en: 'Domino row' },
    intro: { es: '¡Una fila de dominós! Con un solo empujoncito pueden caer todos.', en: 'A row of dominoes! One little push can knock them all down.' },
    goals: [{ type: 'dominoes' }],
    parts: [{ t: 'ball', x: 200, y: 200 }, ...[640, 690, 740, 790, 840, 890, 940, 990, 1040].map((x) => ({ t: 'domino' as const, x, y: 737, lock: true })), S(300, 330), S(1100, 735)],
    inventory: { plank: 1 },
    hint: { es: 'Hacé que la pelota baje por una rampa y llegue con fuerza al primer dominó.', en: 'Make the ball roll down a ramp and hit the first domino hard.' },
    concept: {
      title: { es: 'Reacción en cadena', en: 'Chain reaction' },
      text: { es: 'Cada dominó parado guarda un poquito de energía. Cuando cae, la libera y empuja al siguiente. ¡Un empujón chiquito provoca algo enorme!', en: 'Each standing domino stores a little energy. When it falls, it releases it and pushes the next one. A tiny push causes something huge!' },
      home: { es: 'Armá una fila de libros parados o de fichas de dominó y empujá el primero. ¿Qué distancia entre fichas funciona mejor?', en: 'Make a row of standing books or dominoes and push the first one. What spacing works best?' },
    },
    solution: [{ t: 'plank', x: 220, y: 430, a: 15, w: 280 }],
  },
  {
    id: 'w4-2', world: 4,
    title: { es: 'La palanca', en: 'The lever' },
    intro: { es: 'La pelota está sentada en un balancín. Si algo pesado cae del otro lado…', en: 'The ball is sitting on a seesaw. If something heavy lands on the other side…' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'seesaw', x: 420, y: 700, lock: true }, { t: 'ball', x: 330, y: 640 }, { t: 'plank', x: 640, y: 600, a: 30, w: 200, lock: true }, { ...B, x: 790, y: 740 }, { t: 'wall', x: 870, y: 560, w: 280, a: 90, lock: true }, S(420, 450), S(660, 420)],
    inventory: { steelball: 1 },
    hint: { es: 'Poné la bola de acero bien alto, arriba de la punta DERECHA del balancín. ¡Mirá para dónde sale volando la pelota!', en: 'Put the steel ball up high, above the RIGHT end of the seesaw. Watch which way the ball flies!' },
    concept: {
      title: { es: 'Las palancas', en: 'Levers' },
      text: { es: 'Una palanca es una barra que gira sobre un punto de apoyo. Si empujás fuerte de un lado, el otro lado se mueve rápido para el otro lado. ¡Con palancas, los humanos movieron piedras gigantes!', en: 'A lever is a bar that turns on a pivot. Push hard on one side and the other side moves quickly the other way. With levers, people moved giant stones!' },
      home: { es: 'Poné una regla sobre un lápiz, una goma en una punta y dale un golpecito a la otra punta. ¡Catapulta casera!', en: 'Balance a ruler on a pencil, put an eraser on one end and tap the other end. Homemade catapult!' },
    },
    solution: [{ t: 'steelball', x: 510, y: 140 }],
  },
  {
    id: 'w4-3', world: 4,
    title: { es: 'Luz en cadena', en: 'Chain of light' },
    intro: { es: 'Está todo oscuro… El último dominó está justo al lado del botón de la luz.', en: 'It’s all dark… The last domino is right next to the light button.' },
    goals: [{ type: 'lampOn' }],
    parts: [
      ...[560, 610, 660, 710, 760, 810].map((x) => ({ t: 'domino' as const, x, y: 737, lock: true })),
      { t: 'button', x: 880, y: 760, lock: true }, { t: 'lamp', x: 1140, y: 732, lock: true }, S(250, 560), S(480, 600),
    ],
    inventory: { ball: 1, plank: 1 },
    hint: { es: 'Soltá la pelota desde arriba sobre una rampa que apunte a los dominós.', en: 'Drop the ball from up high onto a ramp aimed at the dominoes.' },
    concept: {
      title: { es: 'Causa y efecto', en: 'Cause and effect' },
      text: { es: 'En un invento en cadena, cada cosa provoca la siguiente: la pelota tira el dominó, el último dominó aprieta el botón y el botón prende la luz. ¡Los inventores piensan así, paso a paso!', en: 'In a chain invention, each thing causes the next: the ball knocks the domino, the last domino presses the button, and the button turns on the light. Inventors think like this, step by step!' },
      home: { es: 'Inventá con tu familia un invento en cadena de 3 pasos con cosas de la casa. ¡Dibujala primero!', en: 'Invent a 3-step chain invention with your family using things from home. Draw it first!' },
    },
    solution: [{ t: 'ball', x: 200, y: 200 }, { t: 'plank', x: 320, y: 560, a: 30, w: 400 }],
  },
  {
    id: 'w4-4', world: 4,
    title: { es: 'Catapulta casera', en: 'Homemade catapult' },
    intro: { es: '¡Tornillo quedó del otro lado del paredón, {n}, y no ve su hueso! Esta vez el balancín lo ponés vos: con la bola de acero, lanzale el hueso por arriba. ¡Pensá bien dónde!', en: 'Tornillo is stuck on the other side of the big wall, {n}, and he can’t see his bone! This time you place the seesaw: use the steel ball to throw the bone over to him. Think carefully about where!' },
    goals: [{ type: 'happy', who: 'puppy' }],
    parts: [{ t: 'steelball', x: 560, y: 80, wt: 2 }, { t: 'wall', x: 760, y: 652, w: 240, a: 90, lock: true }, { t: 'puppy', x: 1150, y: 750, f: true, lock: true }, { t: 'bone', x: 400, y: 600, lock: true }, S(560, 300), S(660, 160)],
    inventory: { seesaw: 1, ball: 1, plank: 1 },
    hint: { es: 'El hueso y la bola de acero caen derecho. Poné el balancín entre los dos: el hueso tiene que caer en la punta IZQUIERDA y la bola de acero en la DERECHA.', en: 'The bone and the steel ball both drop straight down. Put the seesaw between them: the bone must land on the LEFT end and the steel ball on the RIGHT end.' },
    concept: {
      title: { es: 'Fuerza y velocidad', en: 'Force and speed' },
      text: { es: 'Del lado donde cae la bola pesada hay mucha fuerza. Del otro lado, la palanca la convierte en velocidad. Cuanto más alto y más pesado cae el peso, ¡más lejos vuela lo que está del otro lado!', en: 'On the side where the heavy ball lands there is a lot of force. On the other side, the lever turns it into speed. The higher and heavier the falling weight, the farther the thing on the other end flies!' },
      home: { es: 'Con la catapulta de regla, probá soltar la goma desde más alto. ¿Llega más lejos?', en: 'With your ruler catapult, try dropping the eraser from higher up. Does it go farther?' },
    },
    solution: [{ t: 'seesaw', x: 490, y: 680 }],
  },
  {
    id: 'w4-5', world: 4,
    title: { es: 'El gran invento', en: 'The great invention' },
    intro: { es: '¡El desafío final! Pelota, dominós, botón, ventilador, globo… ¡y luz! Todo tiene que funcionar junto.', en: 'The final challenge! Ball, dominoes, button, fan, balloon… and light! Everything has to work together.' },
    goals: [{ type: 'popBalloons' }, { type: 'lampOn' }],
    parts: [{ t: 'ball', x: 100, y: 80 }, { t: 'wall', x: 800, y: 420, w: 440, lock: true }, ...[640, 690, 740, 790, 840].map((x) => ({ t: 'domino' as const, x, y: 365, lock: true })), { t: 'button', x: 930, y: 387, lock: true }, { t: 'lamp', x: 1210, y: 732, lock: true }, { t: 'plank', x: 480, y: 600, w: 560, lock: true }, { t: 'fan', x: 250, y: 680, off: true, lock: true }, { t: 'balloon', x: 360, y: 700 }, { t: 'cactus', x: 700, y: 640, a: 180, lock: true }, S(330, 330), S(990, 360)],
    inventory: { plank: 2, trampoline: 1 },
    hint: { es: 'Llevá la pelota hasta los dominós. El último va a apretar el botón, que prende el ventilador y la luz.', en: 'Get the ball to the dominoes. The last one will press the button, which turns on the fan and the light.' },
    concept: {
      title: { es: '¡Sos un inventor!', en: 'You’re an inventor!' },
      text: { es: 'Usaste gravedad, rampas, energía, reacciones en cadena, electricidad y fuerza del viento, todo en un solo invento. Así trabajan los ingenieros: juntan ideas simples para resolver problemas grandes.', en: 'You used gravity, ramps, energy, chain reactions, electricity and wind force, all in one invention. That’s how engineers work: they combine simple ideas to solve big problems.' },
      home: { es: 'Ahora andá al Taller libre y creá tu propio invento loco. ¡Después compartila con un código!', en: 'Now go to the Free workshop and build your own wacky invention. Then share it with a code!' },
    },
    solution: [{ t: 'plank', x: 300, y: 340, a: 15, w: 480 }],
  },

];

export const BASE_W4_BRIEFS: Record<string, Brief> = {
  'w4-1': {
    idea: { es: 'Un empujoncito puede desatar algo enorme: cada dominó libera energía y empuja al siguiente.', en: 'A tiny push can unleash something huge: each domino releases energy and pushes the next.' },
    ask: { es: '¿Alcanza con tirar el primer dominó para que caigan todos?', en: 'Is knocking down the first domino enough to topple them all?' },
    fact: { es: 'Un dominó puede tirar a otro 1,5 veces más grande. Con 29 fichas, cada una más grande, ¡la última sería tan alta como un edificio!', en: 'A domino can topple one 1.5 times bigger. With 29 growing dominoes, the last would be as tall as a skyscraper!' },
    diff: 1,
  },
  'w4-2': {
    idea: { es: 'La palanca gira sobre un punto de apoyo: si un lado baja, el otro sube.', en: 'A lever turns on a pivot: when one side goes down, the other goes up.' },
    ask: { es: 'Si la bola de acero cae de más alto, ¿la pelota vuela más o menos?', en: 'If the steel ball drops from higher, will the ball fly more or less?' },
    fact: { es: 'Arquímedes dijo: "Dadme un punto de apoyo y moveré el mundo". Con una palanca lo bastante larga, ¡tenía razón!', en: 'Archimedes said: “Give me a place to stand and I will move the world.” With a long enough lever, he was right!' },
    diff: 2,
  },
  'w4-3': {
    idea: { es: 'En un invento en cadena, cada paso provoca el siguiente. Pensá de atrás para adelante.', en: 'In a chain invention, each step causes the next. Think backwards from the goal.' },
    ask: { es: '¿Qué tiene que apretar el botón? ¿Y qué tiene que mover a eso?', en: 'What has to press the button? And what has to move that?' },
    fact: { es: 'Los ingenieros usan "diagramas de causa y efecto" para encontrar fallas: preguntan "¿por qué?" paso a paso, igual que vos.', en: 'Engineers use “cause and effect diagrams” to find faults: they ask “why?” step by step, just like you.' },
    diff: 1,
  },
  'w4-4': {
    idea: { es: 'La catapulta lanza hacia el lado donde cae el peso. ¡Ubicala con cuidado!', en: 'A catapult launches toward the side where the weight lands. Place it carefully!' },
    ask: { es: '¿De qué lado del balancín tiene que caer la bola de acero para que el hueso vuele hacia Tornillo?', en: 'On which side of the seesaw should the steel ball land so the bone flies toward Tornillo?' },
    fact: { es: 'Hace casi 2.000 años ya existían catapultas que lanzaban piedras a cientos de metros, usando palancas y cuerdas retorcidas.', en: 'Almost 2,000 years ago, catapults could hurl stones hundreds of meters using levers and twisted ropes.' },
    diff: 2,
  },
  'w4-5': {
    idea: { es: 'Gravedad, dominós, electricidad y viento, todo junto. Seguí el camino de la energía.', en: 'Gravity, dominoes, electricity and wind, all together. Follow the path of the energy.' },
    ask: { es: '¿Cuál es el primer paso de la cadena? ¿Y el último?', en: 'What’s the first step of the chain? And the last?' },
    fact: { es: 'Hay concursos de inventos en cadena donde equipos arman inventos de cientos de pasos solo para hacer algo simple, ¡como regar una planta!', en: 'There are chain-reaction machine contests where teams build machines with hundreds of steps just to do something simple, like water a plant!' },
    diff: 4,
  },
};

export const BASE_W4_CLUES: Record<string, [LStr, LStr, LStr]> = {
  // ======================================================== WORLD 4: the factory (levers and chain reactions)
  'w4-1': [
    { es: 'Mirá dónde está la pelota y dónde empieza la fila de dominós. ¿Se van a encontrar solos?', en: 'Look where the ball is and where the row of dominoes starts. Will they meet on their own?' },
    { es: 'Una pelota que viene rodando trae energía de movimiento. ¿Cómo hacés para que la pelota se acerque a la fila?', en: 'A rolling ball carries motion energy. How can you get the ball moving toward the row?' },
    { es: 'Si la pelota llega muy despacito, quizás el dominó ni se mueve. ¿Qué cambia si la rampa arranca más arriba?', en: 'If the ball arrives very slowly, the domino might not even budge. What changes if the ramp starts higher?' },
  ],
  'w4-2': [
    { es: 'La pelota está sentada en una punta del balancín. ¿Qué pasa con esa punta si la otra baja de golpe?', en: 'The ball sits on one end of the seesaw. What happens to that end if the other one drops suddenly?' },
    { es: 'En una palanca, si un lado baja, el otro sube. ¿Qué pasaría si algo pesado aterriza de golpe en la punta vacía?', en: 'On a lever, when one side goes down, the other goes up. What would happen if something heavy suddenly landed on the empty end?' },
    { es: 'Fijate para qué lado queda la canasta. Y probá soltar la bola de acero desde distintas alturas: ¿cambia el vuelo?', en: 'Notice which side the basket is on. And try dropping the steel ball from different heights: does the flight change?' },
  ],
  'w4-3': [
    { es: 'Mirá el final del invento: ¿qué toca el último dominó cuando cae?', en: 'Look at the end of the invention: what does the last domino hit when it falls?' },
    { es: 'Pensalo de atrás para adelante: luz ← botón ← dominós ← ¿qué cosa?', en: 'Think backwards: light ← button ← dominoes ← what?' },
    { es: 'Esta vez la pelota también la ponés vos. ¿Desde dónde tendría que arrancar para llegar con fuerza?', en: 'This time you place the ball too. Where should it start so it arrives with some punch?' },
  ],
  'w4-4': [
    { es: '¿Para dónde va a caer la bola de acero? Fijate bien qué hay justo debajo.', en: 'Where will the steel ball fall? Look closely at what’s right below it.' },
    { es: 'La palanca convierte la fuerza de la bola pesada en velocidad del otro lado. ¿Qué necesita haber en ese otro lado?', en: 'The lever turns the heavy ball’s force into speed on the other side. What needs to be on that other side?' },
    { es: 'Tornillo solo camina hacia el hueso cuando lo ve. ¿Qué tiene que pasar por arriba del paredón? ¿Te sirven todas las piezas de la caja?', en: 'Tornillo only walks to his bone once he sees it. What has to fly over the big wall? Do you need every part in the toolbox?' },
  ],
  'w4-5': [
    { es: '¿Qué cosa prende el ventilador y la luz? Seguí los pasos del invento desde el final.', en: 'What turns on the fan and the light? Follow the invention’s steps from the end.' },
    { es: 'Es una reacción en cadena: si se mueve la primera pieza, las demás se encadenan solas. ¿Qué pieza tiene que llegar a los dominós?', en: 'It’s a chain reaction: once the first piece moves, the rest follow on their own. What has to reach the dominoes?' },
    { es: 'Mirá dónde está la pelota y dónde están los dominós. ¿Hace falta un camino largo o alcanza con uno corto?', en: 'Look where the ball is and where the dominoes are. Do you need a long path, or will a short one do?' },
  ],
};
