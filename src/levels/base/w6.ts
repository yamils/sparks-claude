import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// The original levels of world 6 (ids w6-1 … w6-5).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
void B; void S;

export const BASE_W6_LEVELS: LevelData[] = [
  // ======================================================== WORLD 6: the lighthouse (water, gears, magnetic poles, light)
  {
    id: 'w6-1', world: 6,
    title: { es: '¿Flota o se hunde?', en: 'Float or sink?' },
    intro: { es: 'El botón del faro está en el fondo del agua. ¿Qué cosa podés tirar para que llegue hasta abajo?', en: 'The lighthouse button is at the bottom of the water. What could you drop so it reaches the bottom?' },
    goals: [{ type: 'lampOn' }],
    parts: [{ t: 'water', x: 700, y: 702, w: 320, lock: true }, { t: 'button', x: 700, y: 760, lock: true }, { t: 'lamp', x: 1100, y: 732, lock: true }, S(700, 300), S(700, 560)],
    inventory: { ball: 1, crate: 1, steelball: 1 },
    hint: { es: 'Solo se hunde lo que es más denso que el agua. ¿Cuál de las tres cosas es la más densa?', en: 'Only what’s denser than water sinks. Which of the three is the densest?' },
    concept: {
      title: { es: 'Flotar o hundirse', en: 'Floating or sinking' },
      text: { es: 'El agua empuja hacia arriba a todo lo que se mete en ella. Si el objeto es menos denso que el agua (como la madera o la goma), ese empuje gana y flota. El acero es mucho más denso, así que se hunde.', en: 'Water pushes up on everything that goes into it. If an object is less dense than water (like wood or rubber), that push wins and it floats. Steel is much denser, so it sinks.' },
      home: { es: 'Llená un balde y probá: una manzana, una moneda, una llave, un corcho. Antes de soltar cada cosa, adivinen si flota.', en: 'Fill a bucket and test: an apple, a coin, a key, a cork. Before dropping each one, guess if it floats.' },
    },
    solution: [{ t: 'steelball', x: 700, y: 300 }],
  },
  {
    id: 'w6-2', world: 6,
    title: { es: 'La campana del faro', en: 'The lighthouse bell' },
    intro: { es: 'La pelota tiene que caer sobre la campana del faro. El motor gira, pero no llega a la paleta: ¡falta un engranaje en el medio!', en: 'The ball has to drop onto the lighthouse bell. The motor spins, but it doesn’t reach the paddle: a gear is missing in the middle!' },
    goals: [{ type: 'ringBell' }],
    parts: [
      { t: 'motor', x: 300, y: 500, lock: true }, { t: 'gear', x: 510, y: 500, w: 50, a: 90, lock: true },
      { t: 'plank', x: 695, y: 509, w: 180, lock: true }, { t: 'ball', x: 610, y: 478 },
      { t: 'bell', x: 900, y: 700, lock: true }, { t: 'wall', x: 990, y: 620, w: 240, a: 90, lock: true }, S(740, 470), S(880, 580),
    ],
    inventory: { gear: 1 },
    hint: { es: 'El engranaje nuevo tiene que tocar al motor y a la paleta al mismo tiempo. Probá distintos tamaños.', en: 'The new gear has to touch both the motor and the paddle gear. Try different sizes.' },
    concept: {
      title: { es: 'Engranajes', en: 'Gears' },
      text: { es: 'Los dientes de un engranaje empujan a los del otro, así que giran en sentidos contrarios. Si el engranaje es más grande, gira más despacio pero con más fuerza. Las bicicletas usan esta idea con sus cambios, y los relojes de los campanarios también.', en: 'One gear’s teeth push the other’s, so they turn in opposite directions. A bigger gear turns slower but with more force. Bicycles use this idea with their gears, and so do bell-tower clocks.' },
      home: { es: 'Mirá los cambios de una bicicleta: ¿qué pasa con los pedales cuando ponés el plato grande o el chico?', en: 'Look at a bike’s gears: what happens to the pedals with the big or the small gear?' },
    },
    solution: [{ t: 'gear', x: 400, y: 500, w: 60 }],
  },
  {
    id: 'w6-3', world: 6,
    title: { es: 'Polos opuestos', en: 'Opposite poles' },
    intro: { es: 'Este imán de barra tiene un lado norte (rojo) y un lado sur (azul). ¿Lo empujamos sin tocarlo?', en: 'This bar magnet has a north side (red) and a south side (blue). Shall we push it without touching it?' },
    goals: [{ type: 'inBasket', target: 'barmagnet' }],
    parts: [
      { t: 'plank', x: 620, y: 420, w: 280, lock: true }, { t: 'barmagnet', x: 620, y: 398 },
      { ...B, x: 900, y: 740 }, { t: 'wall', x: 980, y: 620, w: 240, a: 90, lock: true }, S(800, 470), S(900, 620),
    ],
    inventory: { magnet: 1 },
    hint: { es: 'Poné el imán a la izquierda de la barra. Si la atrae en vez de empujarla, tocá "Dar vuelta" para cambiarle el polo.', en: 'Put the magnet to the left of the bar. If it pulls instead of pushing, tap "Flip" to change its pole.' },
    concept: {
      title: { es: 'Los polos de un imán', en: 'Magnetic poles' },
      text: { es: 'Todo imán tiene dos polos: norte y sur. Dos polos iguales se empujan y dos polos distintos se atraen, aunque no se toquen. Por eso los imanes a veces "se escapan" cuando los acercás.', en: 'Every magnet has two poles: north and south. Like poles push each other away and opposite poles attract, even without touching. That’s why magnets sometimes "run away" when you bring them close.' },
      home: { es: 'Con dos imanes de heladera, probá acercarlos por distintos lados. ¿Cuándo se pegan y cuándo se empujan?', en: 'With two fridge magnets, bring them together from different sides. When do they stick, and when do they push?' },
    },
    solution: [{ t: 'magnet', x: 480, y: 300, a: 180, f: true }],
  },
  {
    id: 'w6-4', world: 6,
    title: { es: 'Rayo de luz', en: 'Light beam' },
    intro: { es: 'Pipa quiere posarse en la lámpara del faro, pero la lámpara necesita la electricidad del panel solar… y la luz de la linterna no llega: ¡hay una pared en el medio!', en: 'Pipa wants to perch on the lighthouse lamp, but the lamp needs electricity from the solar panel… and the flashlight’s light can’t get there: there’s a wall in the way!' },
    goals: [{ type: 'happy', who: 'bird' }],
    parts: [{ t: 'flashlight', x: 110, y: 300, lock: true }, { t: 'wall', x: 640, y: 450, w: 640, a: 90, lock: true }, { t: 'solar', x: 1100, y: 80, a: 90, lock: true }, { t: 'lamp', x: 1180, y: 732, lock: true }, { t: 'bird', x: 860, y: 740 }, S(968, 685), S(1085, 623)],
    inventory: { mirror: 2 },
    hint: { es: 'Como un periscopio: un espejo manda la luz para arriba y otro, arriba de todo, la manda por encima de la pared hasta el panel. Cuando la lámpara se prenda, Pipa vuela sola.', en: 'Like a periscope: one mirror sends the light up and another, at the top, sends it over the wall to the panel. Once the lamp lights up, Pipa flies there on her own.' },
    concept: {
      title: { es: 'La reflexión de la luz', en: 'Reflection of light' },
      text: { es: 'La luz viaja en línea recta. Cuando choca con un espejo rebota, y sale con el mismo ángulo con que llegó. Los periscopios de los submarinos usan dos espejos para ver por arriba del agua.', en: 'Light travels in straight lines. When it hits a mirror it bounces off at the same angle it arrived. Submarine periscopes use two mirrors to see above the water.' },
      home: { es: 'De noche, con una linterna y un espejo de mano, intentá iluminar un juguete que está a la vuelta de un mueble.', en: 'At night, with a flashlight and a hand mirror, try to light up a toy hidden around a piece of furniture.' },
    },
    solution: [{ t: 'mirror', x: 400, y: 300, a: 315 }, { t: 'mirror', x: 400, y: 80, a: 315 }],
  },
  {
    id: 'w6-5', world: 6,
    title: { es: 'El faro se enciende', en: 'The lighthouse lights up' },
    intro: { es: 'La gran prueba del faro: luz, electricidad y engranajes, todo junto. ¡El pueblo te está mirando, {n}!', en: 'The lighthouse’s great test: light, electricity and gears, all together. The town is watching, {n}!' },
    goals: [{ type: 'inBasket', target: 'ball' }, { type: 'lampOn' }],
    parts: [
      { t: 'flashlight', x: 110, y: 160, lock: true }, { t: 'solar', x: 1100, y: 70, a: 90, lock: true },
      { t: 'motor', x: 300, y: 500, off: true, lock: true }, { t: 'gear', x: 510, y: 500, w: 50, a: 90, lock: true },
      { t: 'plank', x: 695, y: 509, w: 180, lock: true }, { t: 'ball', x: 610, y: 478 },
      { ...B, x: 890, y: 740 }, { t: 'wall', x: 970, y: 620, w: 240, a: 90, lock: true }, { t: 'lamp', x: 1200, y: 732, lock: true },
      { t: 'wall', x: 640, y: 150, w: 120, a: 90, lock: true },
      S(740, 470), S(892, 640),
    ],
    inventory: { mirror: 2, gear: 1, plank: 1 },
    hint: { es: 'La luz tiene que esquivar el bloque y llegar al panel solar, que prende el motor. ¿Y el motor cómo llega a la paleta?', en: 'The light has to get around the block and reach the solar panel, which starts the motor. And how does the motor reach the paddle?' },
    concept: {
      title: { es: 'Energía de la luz', en: 'Energy from light' },
      text: { es: 'El panel solar convirtió la luz en electricidad, la electricidad hizo girar el motor y los engranajes llevaron ese giro hasta la paleta. ¡La luz terminó moviendo una pelota!', en: 'The solar panel turned light into electricity, electricity spun the motor and the gears carried that spin to the paddle. Light ended up moving a ball!' },
      home: { es: 'Buscá una calculadora o una lucecita de jardín con panel solar y tapá el panel con la mano. ¿Qué pasa?', en: 'Find a calculator or a garden light with a solar panel and cover the panel with your hand. What happens?' },
    },
    solution: [{ t: 'mirror', x: 410, y: 170, a: 315 }, { t: 'mirror', x: 400, y: 70, a: 315 }, { t: 'gear', x: 400, y: 500, w: 60 }],
  },
];

export const BASE_W6_BRIEFS: Record<string, Brief> = {
  'w6-1': {
    idea: { es: 'En el agua, lo menos denso que el agua flota y lo más denso se hunde.', en: 'In water, things less dense than water float and denser things sink.' },
    ask: { es: '¿Cuál de las tres cosas va a llegar al fondo?', en: 'Which of the three things will reach the bottom?' },
    fact: { es: 'Los barcos gigantes de acero flotan porque por dentro están llenos de aire: en total son menos densos que el agua.', en: 'Huge steel ships float because they\u2019re full of air inside: overall they\u2019re less dense than water.' },
    diff: 1,
  },
  'w6-2': {
    idea: { es: 'Los engranajes que se tocan giran al revés. Cada uno empuja al siguiente con sus dientes.', en: 'Touching gears turn in opposite directions. Each one pushes the next with its teeth.' },
    ask: { es: 'Si el motor gira para un lado, ¿para dónde gira la paleta?', en: 'If the motor turns one way, which way does the paddle turn?' },
    fact: { es: 'Un reloj de agujas tiene engranajes adentro: uno hace que la aguja de los minutos gire 12 veces más rápido que la de las horas.', en: 'A clock with hands has gears inside: one makes the minute hand turn 12 times faster than the hour hand.' },
    diff: 2,
  },
  'w6-3': {
    idea: { es: 'Polos iguales se empujan; polos distintos se atraen.', en: 'Like poles push apart; opposite poles attract.' },
    ask: { es: '¿Qué polo tiene que mirar hacia la barra para empujarla?', en: 'Which pole has to face the bar to push it?' },
    fact: { es: 'Algunos trenes súper rápidos flotan sobre las vías gracias a imanes que se empujan. ¡No tocan los rieles!', en: 'Some super-fast trains float above the track thanks to magnets pushing apart. They never touch the rails!' },
    diff: 1,
  },
  'w6-4': {
    idea: { es: 'La luz va en línea recta y rebota en los espejos con el mismo ángulo con que llega.', en: 'Light goes in straight lines and bounces off mirrors at the same angle it arrives.' },
    ask: { es: 'Si el espejo está inclinado a 45°, ¿hacia dónde sale la luz?', en: 'If the mirror is tilted at 45°, which way does the light go?' },
    fact: { es: 'La luz del Sol tarda unos 8 minutos en llegar a la Tierra, ¡viajando a 300.000 kilómetros por segundo!', en: 'Sunlight takes about 8 minutes to reach Earth, travelling at 300,000 kilometres per second!' },
    diff: 3,
  },
  'w6-5': {
    idea: { es: 'La luz puede volverse electricidad, y la electricidad, movimiento.', en: 'Light can become electricity, and electricity can become motion.' },
    ask: { es: '¿Cuál es el primer paso de esta cadena: la luz, el motor o la pelota?', en: 'What\u2019s the first step of this chain: the light, the motor or the ball?' },
    fact: { es: 'Los faros de verdad usan lentes enormes para que su luz se vea a más de 30 kilómetros en el mar.', en: 'Real lighthouses use huge lenses so their light can be seen more than 30 kilometres out at sea.' },
    diff: 4,
  },
};

export const BASE_W6_CLUES: Record<string, [LStr, LStr, LStr]> = {
  // ======================================================== WORLD 6: the lighthouse (water, gears, poles, light)
  'w6-1': [
    { es: 'El botón está en el fondo del agua. ¿Todo lo que cae en el agua llega hasta abajo?', en: 'The button is at the bottom of the water. Does everything that falls in reach the bottom?' },
    { es: 'El agua empuja para arriba a todo lo que entra. ¿Qué cosas le ganan a ese empujón?', en: 'Water pushes up on everything that goes in. Which things beat that push?' },
    { es: 'Pensá en la pileta o la bañadera: ¿qué flota, la madera, la goma o el metal?', en: 'Think of a pool or a bathtub: what floats, wood, rubber or metal?' },
  ],
  'w6-2': [
    { es: 'Mirá el motor y la paleta. ¿Se están tocando? ¿Qué hay en el hueco entre los dos?', en: 'Look at the motor and the paddle. Are they touching? What’s in the gap between them?' },
    { es: 'Los dientes de un engranaje empujan a los del vecino. ¿Qué pasa si hay un engranaje que no toca a nadie?', en: 'A gear’s teeth push its neighbor’s. What happens with a gear that touches nothing?' },
    { es: 'El engranaje nuevo tiene que llenar justo ese hueco. ¿Qué tamaño te parece que entra?', en: 'The new gear has to fill exactly that gap. What size do you think fits?' },
  ],
  'w6-3': [
    { es: 'Fijate en los colores del imán de barra: ¿qué polo mira para cada lado?', en: 'Look at the bar magnet’s colors: which pole faces which way?' },
    { es: 'Polos iguales se empujan y polos distintos se atraen. ¿Querés que la barra se acerque o que se aleje?', en: 'Like poles push apart and opposite poles attract. Do you want the bar to come closer or move away?' },
    { es: 'Para empujar la barra hacia la canasta, ¿de qué lado pondrías tu imán? Si hace lo contrario, ¡no está mal: fijate qué polo le muestra!', en: 'To push the bar toward the basket, which side would you put your magnet on? If it does the opposite, no problem: check which pole it’s showing!' },
  ],
  'w6-4': [
    { es: 'Seguí la luz de la linterna: ¿dónde choca? ¿Dónde está el panel solar?', en: 'Follow the flashlight’s beam: where does it hit? Where is the solar panel?' },
    { es: 'La luz viaja en línea recta y rebota en un espejo con el mismo ángulo con que llega. ¿Cómo podés hacerla doblar?', en: 'Light travels straight and bounces off a mirror at the same angle it arrives. How can you make it turn a corner?' },
    { es: 'Un espejo dobla la luz una vez. Para pasar por encima de la pared, ¿cuántas veces tiene que doblar?', en: 'One mirror turns the light once. To get over the wall, how many times does it need to turn?' },
  ],
  'w6-5': [
    { es: 'Hay dos problemas para resolver. ¿Qué cosa no le llega al panel solar? ¿Y qué no le llega a la paleta?', en: 'There are two problems to solve. What isn’t reaching the solar panel? And what isn’t reaching the paddle?' },
    { es: 'Luz → electricidad → giro → pelota. ¿En qué pasos de esa cadena se corta el camino?', en: 'Light → electricity → spin → ball. At which steps does the chain break?' },
    { es: '¿Te acordás cómo resolviste los niveles del espejo y del engranaje? ¡Acá se juntan los dos!', en: 'Remember how you solved the mirror level and the gear level? Here they come together!' },
  ],
};
