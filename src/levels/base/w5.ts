import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// The original levels of world 5 (ids w5-1 … w5-5).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
void B; void S;

export const BASE_W5_LEVELS: LevelData[] = [
  // ======================================================== WORLD 5: the fair (ropes, pulleys, rockets, air)
  {
    id: 'w5-1', world: 5,
    title: { es: 'El péndulo', en: 'The pendulum' },
    intro: { es: '¡El bowling de la feria! La pelota cuelga de una cuerda y va y viene, va y viene… {n}, ¿en qué momento la soltarías para voltear los tres bolos?', en: 'The fair’s bowling game! The ball hangs from a rope and goes back and forth, back and forth… {n}, when would you let it go to knock down all three pins?' },
    goals: [{ type: 'knockPins' }],
    parts: [{ t: 'rope', x: 500, y: 120, a: 60, w: 260, lock: true }, { t: 'ball', x: 275, y: 250 }, ...[790, 830, 870].map((x) => ({ t: 'pin' as const, x, y: 740, lock: true })), { t: 'wall', x: 1080, y: 620, w: 240, a: 90, lock: true }, S(500, 400), S(695, 555)],
    inventory: { scissors: 1 },
    hint: { es: 'Poné la tijera en el camino de la cuerda. Si corta cuando la pelota va rápido hacia la derecha, ¡sale volando hacia los bolos!', en: 'Put the scissors in the rope’s path. If it cuts while the ball is speeding right, off it flies toward the pins!' },
    concept: {
      title: { es: 'El péndulo', en: 'The pendulum' },
      text: { es: 'Un péndulo cambia energía de altura por velocidad y al revés: va más rápido abajo de todo y casi se frena en las puntas. Si cortás la cuerda, la pelota sigue en la dirección en que iba en ese instante.', en: 'A pendulum trades height for speed and back again: it’s fastest at the bottom and nearly stops at the ends. Cut the rope and the ball keeps going in the direction it had at that instant.' },
      home: { es: 'Colgá una llave de un hilo y contá cuántas veces va y vuelve en 10 segundos. ¿Cambia si el hilo es más corto?', en: 'Hang a key from a string and count its swings in 10 seconds. Does it change with a shorter string?' },
    },
    solution: [{ t: 'scissors', x: 500, y: 260, a: 225 }],
  },
  {
    id: 'w5-2', world: 5,
    title: { es: 'El ascensor', en: 'The elevator' },
    intro: { es: 'La caja cuelga de una polea y el botón de la luz está en el techo. ¿Qué colgás del otro lado para subirla?', en: 'The crate hangs from a pulley and the light button is on the ceiling. What will you hang on the other side to lift it?' },
    goals: [{ type: 'lampOn' }],
    parts: [
      { t: 'pulley', x: 500, y: 130, w: 320, lock: true }, { t: 'crate', x: 474, y: 450 },
      { t: 'plank', x: 474, y: 228, w: 120, lock: true }, { t: 'button', x: 474, y: 250, a: 180, lock: true },
      { t: 'lamp', x: 1000, y: 732, lock: true }, S(526, 560), S(474, 330),
    ],
    inventory: { steelball: 1, ball: 1, feather: 1 },
    hint: { es: 'Colgá algo en el gancho libre (justo en la punta). Tiene que pesar MÁS que la caja.', en: 'Hang something on the free hook (right at its tip). It must weigh MORE than the crate.' },
    concept: {
      title: { es: 'Las poleas', en: 'Pulleys' },
      text: { es: 'En una polea la cuerda une los dos lados: si uno baja, el otro sube la misma distancia. Gana el lado más pesado. Así funcionan los ascensores, que usan un contrapeso para subir la cabina con menos esfuerzo.', en: 'In a pulley the rope joins both sides: when one goes down, the other goes up the same distance. The heavier side wins. Elevators work this way, using a counterweight to lift the car with less effort.' },
      home: { es: 'Pasá un cordón por el picaporte de una puerta y atá un juguete en cada punta. ¿Cuál baja?', en: 'Run a string over a door handle and tie a toy to each end. Which one goes down?' },
    },
    solution: [{ t: 'steelball', x: 536, y: 440 }],
  },
  {
    id: 'w5-3', world: 5,
    title: { es: '¡Despegue!', en: 'Lift-off!' },
    intro: { es: '¡La campana de la torre de la feria está altísima! Nada rueda ni rebota hasta ahí… pero un cohete sí puede volar y hacerla sonar.', en: 'The fair tower’s bell is way up high! Nothing rolls or bounces up there… but a rocket can fly and make it ring.' },
    goals: [{ type: 'ringBell' }],
    parts: [{ t: 'plank', x: 1000, y: 101, w: 80, lock: true }, { t: 'bell', x: 1000, y: 150, lock: true }, { t: 'wall', x: 1000, y: 512, w: 520, a: 90, lock: true }, { t: 'wall', x: 700, y: 610, w: 320, a: 90, lock: true }, S(566, 440), S(900, 222)],
    inventory: { rocket: 1, fan: 1 },
    hint: { es: 'Inclinalo hacia la campana. Cuanto más lo inclines, más lejos va y menos alto sube.', en: 'Tilt it toward the bell. The more you tilt it, the farther it goes, but the less it climbs.' },
    concept: {
      title: { es: 'Acción y reacción', en: 'Action and reaction' },
      text: { es: 'El cohete empuja los gases para atrás y los gases empujan al cohete para adelante, con la misma fuerza. Es la tercera ley de Newton, y funciona hasta en el espacio, donde no hay aire contra el cual empujar.', en: 'The rocket pushes gas backward and the gas pushes the rocket forward, just as hard. That’s Newton’s third law, and it even works in space, where there’s no air to push against.' },
      home: { es: 'Inflá un globo, no lo ates y soltalo. El aire sale para un lado y el globo sale disparado para el otro.', en: 'Blow up a balloon, don’t tie it, and let it go. The air rushes one way and the balloon zooms the other.' },
    },
    solution: [{ t: 'rocket', x: 400, y: 340, a: 30 }],
  },
  {
    id: 'w5-4', world: 5, air: 0,
    title: { es: 'Sin aire', en: 'No air' },
    intro: { es: 'Sacamos todo el aire de la carpa, {n}. ¿Qué hará la pluma? ¿Y el globo? ¡Pensalo antes de arrancar!', en: 'We pumped all the air out of the tent, {n}. What will the feather do? And the balloon? Think before you start!' },
    goals: [{ type: 'inBasket', target: 'feather' }, { type: 'popBalloons' }],
    parts: [{ t: 'feather', x: 260, y: 110 }, { t: 'balloon', x: 900, y: 200 }, { ...B, x: 640, y: 740 }, { t: 'wall', x: 760, y: 620, w: 240, a: 90, lock: true }, S(260, 300), S(900, 420)],
    inventory: { plank: 1, cactus: 1, fan: 1 },
    hint: { es: 'Sin aire no hay viento ni nada que haga flotar al globo: todo cae como una piedra.', en: 'Without air there’s no wind and nothing to float the balloon: everything drops like a stone.' },
    concept: {
      title: { es: 'El aire frena y empuja', en: 'Air slows and pushes' },
      text: { es: 'El aire frena a la pluma y hace flotar al globo. Sin aire, la pluma cae tan rápido como una bola de acero y el globo se cae como cualquier otra cosa. ¡Y el ventilador no sirve, porque no tiene aire que mover!', en: 'Air slows the feather and floats the balloon. Without air, the feather drops as fast as a steel ball and the balloon falls like anything else. And the fan is useless, because there’s no air to move!' },
      home: { es: 'Soltá una hoja de papel lisa y otra hecha bollito. ¿Por qué caen distinto si pesan lo mismo?', en: 'Drop a flat sheet of paper and a crumpled one. Why do they fall differently if they weigh the same?' },
    },
    solution: [{ t: 'plank', x: 370, y: 530, a: 45, w: 440 }, { t: 'cactus', x: 870, y: 672, a: 270 }],
  },
  {
    id: 'w5-5', world: 5,
    title: { es: 'El gran número', en: 'The grand finale' },
    intro: { es: '¡El show final de la feria! Péndulo, botón, cohete y luz. ¿Podés hacer que todo pase en cadena?', en: 'The fair’s grand show! Pendulum, button, rocket and light. Can you make it all happen in a chain?' },
    goals: [{ type: 'inBasket', target: 'rocket' }, { type: 'lampOn' }],
    parts: [
      { t: 'rope', x: 380, y: 100, a: 60, w: 240, lock: true }, { t: 'steelball', x: 172, y: 220 },
      { t: 'button', x: 840, y: 760, lock: true }, { t: 'rocket', x: 1000, y: 740, off: true, lock: true },
      { t: 'wall', x: 920, y: 700, w: 140, a: 90, lock: true },
      { t: 'wall', x: 1140, y: 300, w: 280, lock: true }, { ...B, x: 1214, y: 248 }, { t: 'lamp', x: 640, y: 732, lock: true },
      S(380, 360), S(1080, 160),
    ],
    inventory: { scissors: 1, plank: 2 },
    hint: { es: 'Soltá la bola en el momento justo para que caiga sobre el botón. El botón prende el cohete y la luz.', en: 'Release the ball at the right moment so it lands on the button. The button lights the rocket and the lamp.' },
    concept: {
      title: { es: 'Encadenar energías', en: 'Chaining energies' },
      text: { es: 'La altura de la bola se vuelve velocidad en el péndulo; al cortar la cuerda, esa velocidad la lleva al botón; el botón libera la energía química del cohete. ¡Cada paso transforma la energía en otra cosa!', en: 'The ball’s height becomes speed in the pendulum; when the rope is cut, that speed carries it to the button; the button releases the rocket’s chemical energy. Every step turns energy into something else!' },
      home: { es: 'Inventá con tu familia un invento en cadena que termine encendiendo una linterna.', en: 'Build a chain invention with your family that ends by switching on a flashlight.' },
    },
    solution: [{ t: 'scissors', x: 420, y: 230, a: 315 }, { t: 'plank', x: 920, y: 360, a: 60, w: 400 }],
  },
];

export const BASE_W5_BRIEFS: Record<string, Brief> = {
  'w5-1': {
    idea: { es: 'El péndulo va más rápido abajo de todo. Si se corta la cuerda, la pelota sigue en la dirección que llevaba.', en: 'A pendulum is fastest at the bottom. If the rope is cut, the ball keeps the direction it had.' },
    ask: { es: 'Si cortás la cuerda abajo de todo, ¿la pelota sale hacia arriba, hacia abajo o de costado?', en: 'If you cut the rope at the very bottom, does the ball fly up, down or sideways?' },
    fact: { es: 'Los relojes de péndulo usaron durante 300 años esta idea: cada ida y vuelta tarda siempre lo mismo.', en: 'Pendulum clocks used this idea for 300 years: each swing always takes the same time.' },
    diff: 2,
  },
  'w5-2': {
    idea: { es: 'En una polea, si un lado baja el otro sube. Gana el lado más pesado.', en: 'In a pulley, when one side goes down the other goes up. The heavier side wins.' },
    ask: { es: '¿Qué pasa si colgás algo más liviano que la caja?', en: 'What happens if you hang something lighter than the crate?' },
    fact: { es: 'Las pirámides y los castillos se construyeron con poleas y palancas, sin motores.', en: 'Pyramids and castles were built with pulleys and levers, without motors.' },
    diff: 3,
  },
  'w5-3': {
    idea: { es: 'El cohete empuja gas hacia atrás y el gas lo empuja hacia adelante: acción y reacción.', en: 'The rocket pushes gas backward and the gas pushes it forward: action and reaction.' },
    ask: { es: 'Si lo ponés derechito para arriba, debajo de la campana, ¿la llega a golpear?', en: 'If you point it straight up, under the bell, will it hit it?' },
    fact: { es: 'Para llegar a la órbita, un cohete tiene que ir a unos 28.000 km/h: ¡daría la vuelta a la Tierra en hora y media!', en: 'To reach orbit, a rocket must go about 28,000 km/h: it would circle the Earth in an hour and a half!' },
    diff: 2,
  },
  'w5-4': {
    idea: { es: 'Sin aire no hay rozamiento del aire, ni viento, ni flotación.', en: 'Without air there’s no air drag, no wind and no floating.' },
    ask: { es: 'Sin aire, ¿el globo sube, baja o se queda quieto?', en: 'Without air, does the balloon go up, down or stay still?' },
    fact: { es: 'En el espacio no hay aire: por eso los astronautas usan trajes con su propio aire, y no se escucha ningún sonido.', en: 'There’s no air in space: that’s why astronauts wear suits with their own air, and no sound can be heard.' },
    diff: 4,
  },
  'w5-5': {
    idea: { es: 'Cortar en el momento justo decide hacia dónde vuela la bola. El resto lo hace la cadena.', en: 'Cutting at the right moment decides where the ball flies. The chain does the rest.' },
    ask: { es: '¿Dónde tiene que estar la bola cuando la soltás para que caiga sobre el botón?', en: 'Where must the ball be when you release it so it lands on the button?' },
    fact: { es: 'Los fuegos artificiales también son cohetes: la pólvora empuja hacia abajo y el cohete sube.', en: 'Fireworks are rockets too: the burning powder pushes gas down and the rocket goes up.' },
    diff: 4,
  },
};

export const BASE_W5_CLUES: Record<string, [LStr, LStr, LStr]> = {
  // ======================================================== WORLD 5: the fair (ropes, pulleys, pendulums, rockets)
  'w5-1': [
    { es: 'Mirá la pelota hamacándose. ¿En qué parte del viaje va más rápido? ¿Y para qué lado?', en: 'Watch the ball swing. Where in its trip is it fastest? And which way is it going?' },
    { es: 'Si la cuerda se corta, la pelota sigue en la dirección que llevaba en ese instante. ¿Qué dirección te conviene para llegar a los bolos?', en: 'If the rope is cut, the ball keeps going the way it was moving at that instant. Which direction gets it to the pins?' },
    { es: 'La tijera corta cuando la cuerda pasa por ella. ¿En qué lugar del recorrido la pondrías?', en: 'The scissors cut when the rope swings through them. Where along the swing would you put them?' },
  ],
  'w5-2': [
    { es: 'La caja cuelga de un lado de la polea. ¿Qué hay del otro lado de la cuerda?', en: 'The crate hangs on one side of the pulley. What’s on the other side of the rope?' },
    { es: 'En una polea gana el lado más pesado: si uno baja, el otro sube. ¿Qué tendría que pesar lo que cuelgues?', en: 'On a pulley, the heavier side wins: when one goes down, the other goes up. How heavy should the thing you hang be?' },
    { es: 'Tenés tres cosas en la caja. Comparalas con la caja de madera: ¿cuál podría ganarle?', en: 'You have three things in the toolbox. Compare them with the wooden crate: which could beat it?' },
  ],
  'w5-3': [
    { es: 'La campana está en lo más alto, arriba de una torre. ¿Qué pieza puede subir sola, sin rampas ni rebotes?', en: 'The bell is way up high, on top of a tower. Which part can go up on its own, without ramps or bounces?' },
    { es: 'El cohete empuja los gases para atrás y los gases lo empujan para adelante. ¿Hacia dónde apunta "adelante"?', en: 'The rocket pushes gas backward and the gas pushes it forward. Which way is “forward”?' },
    { es: 'Si apunta derecho para arriba, sube y sube pero no avanza, y la torre le tapa el camino. ¿Qué pasa si lo inclinás? ¿Te sirven todas las piezas?', en: 'Pointing straight up, it climbs and climbs but doesn’t move sideways, and the tower is in the way. What if you tilt it? Do you need every part?' },
  ],
  'w5-4': [
    { es: 'Acá no hay aire{n,}. En la Tierra la pluma baja flotando despacito… ¿y acá, qué camino va a hacer?', en: 'There’s no air here{n,}. On Earth the feather floats down slowly… what path will it take here?' },
    { es: 'Sin aire nada frena a la pluma ni empuja al globo para arriba. ¿Todo cae igual que una piedra?', en: 'Without air, nothing slows the feather or pushes the balloon up. Does everything fall like a stone?' },
    { es: 'Pensá dónde va a terminar cada cosa si cae derecho. ¿Y el ventilador… tiene algo para soplar?', en: 'Think where each thing ends up if it drops straight down. And the fan… does it have anything to blow?' },
  ],
  'w5-5': [
    { es: 'Mirá todas las piezas fijas: ¿qué prende el cohete y la luz?', en: 'Look at all the fixed parts: what lights the rocket and the lamp?' },
    { es: 'La bola del péndulo gana velocidad al bajar. Si cortás la cuerda, ¿adónde la puede llevar esa velocidad?', en: 'The pendulum ball speeds up as it swings down. If you cut the rope, where could that speed carry it?' },
    { es: 'Fijate para dónde vuela el cohete cuando se prende. ¿Llega solo al estante, o necesita que algo lo desvíe?', en: 'Watch which way the rocket flies when it lights up. Does it reach the shelf on its own, or does something need to steer it?' },
  ],
};
