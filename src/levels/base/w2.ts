import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// The original levels of world 2 (ids w2-1 … w2-5).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
void B; void S;

export const BASE_W2_LEVELS: LevelData[] = [
  // ======================================================== WORLD 2
  {
    id: 'w2-1', world: 2,
    title: { es: '¡Boing!', en: 'Boing!' },
    intro: { es: '¡Un muro gigante! Por ahí no se pasa caminando… pero saltando, quizás sí.', en: 'A giant wall! You can’t walk past it… but maybe you can jump.' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'ball', x: 260, y: 90 }, { t: 'wall', x: 620, y: 650, w: 240, a: 90, lock: true }, { ...B, x: 1214, y: 740 }, S(260, 500), S(740, 224)],
    inventory: { trampoline: 1 },
    hint: { es: 'Poné el trampolín debajo de la pelota y giralo un poquito hacia el muro.', en: 'Put the trampoline under the ball and tilt it a little toward the wall.' },
    concept: {
      title: { es: 'Energía elástica', en: 'Elastic energy' },
      text: { es: 'Al caer, la pelota aplasta los resortes. Los resortes guardan esa energía y la devuelven empujando la pelota hacia arriba. ¡Por eso se puede saltar tan alto en una cama elástica!', en: 'When the ball lands, it squashes the springs. The springs store that energy and give it back by pushing the ball up. That’s why you can jump so high on a trampoline!' },
      home: { es: 'Apretá un resorte de birome o una esponja y soltalo. ¿Sentís cómo empuja?', en: 'Squeeze a pen spring or a sponge and let go. Can you feel it push?' },
    },
    solution: [{ t: 'trampoline', x: 240, y: 590, a: 15 }],
  },
  {
    id: 'w2-2', world: 2,
    title: { es: 'Carambola', en: 'Bank shot' },
    intro: { es: 'La canasta está escondida detrás de una pared. ¿Y si rebotamos?', en: 'The basket is hidden behind a wall. What if we bounce?' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [
      { t: 'ball', x: 160, y: 80 }, { t: 'plank', x: 640, y: 300, w: 560, lock: true },
      { ...B, x: 1080, y: 738 }, { t: 'wall', x: 860, y: 640, w: 240, a: 90, lock: true }, S(340, 270), S(1024, 430),
    ],
    inventory: { plank: 1, trampoline: 1 },
    hint: { es: 'Con el trampolín inclinado podés lanzar la pelota por encima de todo. Usá la tabla para que no se escape.', en: 'A tilted trampoline can launch the ball over everything. Use the plank so it doesn’t get away.' },
    concept: {
      title: { es: 'El ángulo del rebote', en: 'The bounce angle' },
      text: { es: 'Una pelota rebota con el mismo ángulo con el que llega, como la luz en un espejo. Si inclinás la superficie, cambiás hacia dónde sale.', en: 'A ball bounces off at the same angle it arrives, like light on a mirror. Tilt the surface and you change where it goes.' },
      home: { es: 'Hacé rebotar una pelota contra la pared desde distintos ángulos. ¿Podés predecir dónde va a caer?', en: 'Bounce a ball off a wall from different angles. Can you predict where it will land?' },
    },
    solution: [{ t: 'trampoline', x: 200, y: 700, a: 15 }, { t: 'plank', x: 960, y: 620, a: 150, w: 120 }],
  },
  {
    id: 'w2-3', world: 2,
    title: { es: 'Sube y baja', en: 'Up and down' },
    intro: { es: 'La pelota tiene que bajar… ¡y después subir hasta el estante y quedarse quieta en la zona ⭐!', en: 'The ball has to go down… and then climb up to the shelf and stop in the ⭐ zone!' },
    goals: [{ type: 'reachZone', target: 'ball' }],
    parts: [{ t: 'ball', x: 100, y: 120 }, { t: 'wall', x: 1080, y: 742, w: 280, lock: true }, { t: 'zone', x: 1070, y: 680, w: 200, lock: true }, { t: 'wall', x: 1190, y: 600, w: 200, a: 90, lock: true }, S(420, 655), S(900, 640)],
    inventory: { plank: 2 },
    hint: { es: 'Hacé una bajada larga y empinada y después una subida suave que termine justo arriba del estante, como un skatepark. La subida no puede ser más alta que el punto de partida.', en: 'Make a long, steep slope down and then a gentle one up that ends right above the shelf, like a skatepark. The climb can’t be higher than where it started.' },
    concept: {
      title: { es: 'La energía se transforma', en: 'Energy changes form' },
      text: { es: 'Arriba, la pelota tiene energía de altura. Al bajar, se convierte en energía de movimiento (velocidad). Al subir, vuelve a ser energía de altura. ¡Nunca puede subir más alto de donde salió!', en: 'Up high, the ball has height energy. Going down, it turns into motion energy (speed). Going up, it turns back into height energy. It can never climb higher than where it started!' },
      home: { es: 'En una hamaca, ¿podés llegar más alto sin impulsarte con las piernas? ¿Qué hacés para subir más?', en: 'On a swing, can you go higher without pumping your legs? What do you do to go higher?' },
    },
    solution: [{ t: 'plank', x: 210, y: 500, a: 45, w: 440 }, { t: 'plank', x: 840, y: 690, a: 345, w: 440 }],
  },
  {
    id: 'w2-4', world: 2,
    title: { es: 'Escalera de saltos', en: 'Bounce staircase' },
    intro: { es: 'Allá arriba, en el estante, hay una campana. ¡Dos trampolines para llegar bien alto y hacerla sonar! Este nivel es para expertos en saltos.', en: 'Up there on the shelf there’s a bell. Two trampolines to get really high and ring it! This level is for jumping experts.' },
    goals: [{ type: 'ringBell' }],
    parts: [{ t: 'ball', x: 120, y: 100 }, { t: 'wall', x: 1140, y: 440, w: 280, lock: true }, { t: 'wall', x: 1040, y: 610, w: 300, a: 90, lock: true }, { t: 'bell', x: 1190, y: 374, lock: true }, S(500, 200), S(950, 338)],
    inventory: { trampoline: 2, plank: 1 },
    hint: { es: 'El primer trampolín, debajo de la pelota y apenas inclinado, la manda hacia adelante; el segundo, en el piso donde aterriza, la lanza bien alto hacia la campana.', en: 'The first trampoline, under the ball and slightly tilted, sends it forward; the second one, on the floor where it lands, launches it high toward the bell.' },
    concept: {
      title: { es: 'Cadena de energía', en: 'Energy chain' },
      text: { es: 'Un trampolín guarda en sus resortes la energía del golpe y se la devuelve a la pelota, casi toda: un poquito siempre se pierde en ruido y calor. Por eso, solo, nunca la hace subir más alto de donde cayó. Los del taller tienen un empujoncito extra, como cuando vos te impulsás con las piernas en una cama elástica. Y encadenando rebotes inclinados, la pelota cambia de dirección y llega a lugares a los que nunca llegaría sola.', en: 'A trampoline stores the energy of the hit in its springs and gives it back to the ball — almost all of it: a little is always lost as sound and heat. That’s why, on its own, it never sends the ball higher than where it fell from. The workshop’s trampolines add a little push, like when you push off with your legs on a real trampoline. And by chaining tilted bounces, the ball changes direction and reaches places it never could alone.' },
      home: { es: 'Soltá una pelota de goma desde la altura de tu cintura. ¿Rebota hasta tu cintura otra vez? ¿Por qué no?', en: 'Drop a rubber ball from waist height. Does it bounce back to your waist? Why not?' },
    },
    solution: [{ t: 'trampoline', x: 110, y: 470, a: 15 }, { t: 'trampoline', x: 670, y: 550, a: 15 }],
  },
  {
    id: 'w2-5', world: 2,
    title: { es: 'El acero no rebota', en: 'Steel doesn’t bounce' },
    intro: { es: 'Si soltás la pelota de goma, rebota. Si soltás la bola de acero… ¡clonc! Se queda ahí. ¿Podés meter las dos en la canasta?', en: 'Drop the rubber ball and it bounces. Drop the steel ball… clonk! It just stops. Can you get both into the basket?' },
    goals: [{ type: 'inBasket', target: 'steelball' }, { type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'steelball', x: 160, y: 100 }, { t: 'ball', x: 440, y: 100 }, { t: 'wall', x: 1140, y: 620, w: 280, lock: true }, { ...B, x: 1214, y: 568 }, S(440, 420), S(830, 220)],
    inventory: { trampoline: 2 },
    hint: { es: 'Un trampolín debajo de cada bola. ¡El resorte hace saltar hasta al acero!', en: 'One trampoline under each ball. The spring makes even steel jump!' },
    concept: {
      title: { es: 'Choques elásticos e inelásticos', en: 'Elastic and inelastic collisions' },
      text: { es: 'La goma se deforma y vuelve a su forma: devuelve la energía y rebota. El acero casi no se deforma y la energía del golpe se va en ruido y calor. ¡Pero un resorte puede devolvérsela!', en: 'Rubber squashes and springs back: it returns the energy and bounces. Steel barely squashes, so the energy turns into sound and heat. But a spring can give it back!' },
      home: { es: 'Soltá una pelota de goma y una bolita de plastilina desde la misma altura. Escuchá el ruido que hace cada una.', en: 'Drop a rubber ball and a ball of play dough from the same height. Listen to the sound each one makes.' },
    },
    solution: [{ t: 'trampoline', x: 100, y: 640, a: 15 }, { t: 'trampoline', x: 400, y: 610, a: 30 }],
  },
];

export const BASE_W2_BRIEFS: Record<string, Brief> = {
  'w2-1': {
    idea: { es: 'Un resorte guarda la energía del golpe y la devuelve.', en: 'A spring stores the energy of a hit and gives it back.' },
    ask: { es: 'Si inclinás el trampolín, ¿hacia dónde sale disparada la pelota?', en: 'If you tilt the trampoline, which way does the ball shoot off?' },
    fact: { es: 'Las zapatillas para correr tienen una suela que funciona como un resorte chiquito: devuelve parte de la energía de cada paso.', en: 'Running shoes have soles that work like tiny springs: they give back some energy on every step.' },
    diff: 1,
  },
  'w2-2': {
    idea: { es: 'Rebota con el mismo ángulo con que llega. Inclinando la superficie, elegís hacia dónde sale.', en: 'It bounces off at the angle it arrives. Tilt the surface to choose where it goes.' },
    ask: { es: '¿Dónde poner una tabla para que la pelota "frene" y caiga en la canasta?', en: 'Where would a plank make the ball “stop” and drop into the basket?' },
    fact: { es: 'Los jugadores de pool calculan rebotes en las bandas igual que vos: ángulo de llegada = ángulo de salida.', en: 'Pool players calculate cushion bounces just like you: angle in = angle out.' },
    diff: 3,
  },
  'w2-3': {
    idea: { es: 'Bajando se gana velocidad; subiendo se pierde. Nunca se sube más alto de donde se salió.', en: 'Going down gains speed; going up loses it. Nothing climbs higher than where it started.' },
    ask: { es: 'Si la bajada es más alta, ¿la pelota sube más o menos del otro lado?', en: 'If the drop is higher, will the ball climb more or less on the other side?' },
    fact: { es: 'La energía nunca desaparece: solo cambia de forma. Esto es una de las leyes más importantes de toda la física.', en: 'Energy never disappears: it only changes form. It’s one of the most important laws in all of physics.' },
    diff: 4,
  },
  'w2-4': {
    idea: { es: 'Encadenando rebotes, cada trampolín le cambia la dirección a la pelota y le da un empujoncito: así llega a donde uno solo no alcanza.', en: 'When you chain bounces, each trampoline changes the ball’s direction and gives it a little push: that’s how it reaches places one alone can’t.' },
    ask: { es: '¿Dónde tiene que caer la pelota después del primer salto?', en: 'Where does the ball need to land after the first jump?' },
    fact: { es: 'Los canguros saltan usando sus tendones como resortes: guardan energía al aterrizar y la usan en el próximo salto.', en: 'Kangaroos hop using their tendons as springs: they store energy on landing and use it for the next jump.' },
    diff: 3,
  },
  'w2-5': {
    idea: { es: 'La goma devuelve la energía del choque; el acero casi no. Pero un resorte se la puede dar.', en: 'Rubber gives back the energy of a hit; steel barely does. But a spring can do it for steel.' },
    ask: { es: '¿Qué va a rebotar más en el trampolín: la goma o el acero?', en: 'Which will bounce more on the trampoline: rubber or steel?' },
    fact: { es: 'Las pelotas de tenis se prueban soltándolas desde 2,5 metros: tienen que rebotar entre 1,35 y 1,47 metros.', en: 'Tennis balls are tested by dropping them from 2.5 meters: they must bounce between 1.35 and 1.47 meters.' },
    diff: 4,
  },
};

export const BASE_W2_CLUES: Record<string, [LStr, LStr, LStr]> = {
  // ======================================================== WORLD 2: the toy shop (bounces and energy)
  'w2-1': [
    { es: 'Ese muro es altísimo. ¿Rodando se puede pasar, o hace falta otra cosa?', en: 'That wall is really tall. Can you get past by rolling, or do you need something else?' },
    { es: 'Un resorte aplastado devuelve el empujón. ¿Hacia dónde empuja el trampolín cuando la pelota lo aplasta?', en: 'A squashed spring pushes back. Which way does the trampoline push when the ball squashes it?' },
    { es: 'Si el trampolín está derechito, la pelota sube y baja en el mismo lugar. ¿Qué pasa si lo inclinás un poco?', en: 'If the trampoline is flat, the ball just goes up and down in place. What happens if you tilt it a bit?' },
  ],
  'w2-2': [
    { es: 'Fijate en el techo largo y en la pared que tapa la canasta. ¿Por dónde puede pasar la pelota?', en: 'Look at the long ceiling and the wall hiding the basket. Where can the ball get through?' },
    { es: 'La pelota rebota con el mismo ángulo con que llega. ¿Qué pasa con su camino si inclinás el trampolín?', en: 'The ball bounces off at the same angle it arrives. What happens to its path if you tilt the trampoline?' },
    { es: 'Primero hacé que la pelota pase por encima de todo, aunque se pase de largo. Después mirá con el rastro por dónde se escapa: ahí hay trabajo para la tabla.', en: 'First get the ball over everything, even if it overshoots. Then use trails to see where it escapes: that’s a job for the plank.' },
  ],
  'w2-3': [
    { es: 'Mirá la altura de la pelota y la del estante con la zona ⭐. ¿Cuál está más arriba?', en: 'Compare the ball’s height with the height of the shelf with the ⭐ zone. Which one is higher?' },
    { es: 'Bajando, la altura se vuelve velocidad; subiendo, la velocidad se vuelve altura. ¿Puede subir más alto de donde salió?', en: 'Going down, height turns into speed; going up, speed turns back into height. Can it climb higher than where it started?' },
    { es: 'Pensá en un skatepark: ¿qué necesita la pelota antes de empezar a subir?', en: 'Think of a skatepark: what does the ball need before it starts climbing?' },
  ],
  'w2-4': [
    { es: 'La campana está muy alta y muy lejos. ¿Un solo salto alcanza para llegar?', en: 'The bell is very high and very far. Is a single jump enough?' },
    { es: 'Cada rebote le devuelve energía a la pelota. ¿Qué pasa si después de un salto cae sobre otro trampolín?', en: 'Each bounce gives the ball energy back. What happens if after one jump it lands on another trampoline?' },
    { es: 'Mirá con el rastro dónde aterriza la pelota después del primer salto. ¡Ese es un buen lugar para pensar!', en: 'Use trails to see where the ball lands after the first jump. That’s a good spot to think about!' },
  ],
  'w2-5': [
    { es: 'Fijate: ¿qué hace la bola de acero cuando cae al piso? ¿Y la pelota de goma?', en: 'Look: what does the steel ball do when it hits the floor? And the rubber ball?' },
    { es: 'El acero casi no se aplasta, así que no devuelve la energía del golpe. ¿Qué cosa sí se aplasta y la devuelve?', en: 'Steel barely squashes, so it doesn’t give back the energy of the hit. What does squash and give it back?' },
    { es: 'Las dos bolas tienen que viajar hasta el mismo estante. ¿Cuántos saltadores necesitás y dónde arranca cada bola?', en: 'Both balls have to travel to the same shelf. How many trampolines do you need, and where does each ball start?' },
  ],
};
