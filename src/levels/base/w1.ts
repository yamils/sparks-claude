import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// The original levels of world 1 (ids w1-1 … w1-5).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
void B; void S;

export const BASE_W1_LEVELS: LevelData[] = [
  // ======================================================== WORLD 1
  {
    id: 'w1-1', world: 1,
    title: { es: '¡Todo cae!', en: 'Everything falls!' },
    intro: { es: '¡Arranquemos, {n}! Cuando el invento arranque, la pelota se va a caer. ¿Podés hacer que llegue a la canasta? Arrastrá la tabla al tablero.', en: 'Let’s start, {n}! When the invention starts, the ball will fall. Can you get it into the basket? Drag the plank onto the board.' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'ball', x: 300, y: 120 }, { ...B, x: 760, y: 738 }, S(400, 296), S(560, 560)],
    inventory: { plank: 1 },
    hint: { es: 'Poné la tabla inclinada debajo de la pelota, como un tobogán que baja hacia la canasta.', en: 'Put the plank at a slant under the ball, like a slide going down toward the basket.' },
    concept: {
      title: { es: 'La gravedad', en: 'Gravity' },
      text: { es: 'La Tierra tira de todas las cosas hacia abajo: eso es la gravedad. Por eso la pelota cae sola. La rampa no la empuja: solo cambia la dirección en la que cae.', en: 'Earth pulls everything downward: that’s gravity. That’s why the ball falls on its own. The ramp doesn’t push it, it just changes the direction it falls.' },
      home: { es: 'Soltá una medialuna de papel y una cuchara a la vez desde la misma altura. ¿Cuál llega primero? ¿Por qué?', en: 'Drop a crumpled paper ball and a spoon from the same height at the same time. Which lands first? Why?' },
    },
    solution: [{ t: 'plank', x: 280, y: 280, a: 30, w: 200 }],
  },
  {
    id: 'w1-2', world: 1,
    title: { es: 'Zigzag', en: 'Zigzag' },
    intro: { es: 'La pelota va a caer sobre ese techo de ladrillos… y la canasta está abajo. ¡Hay que hacer un zigzag!', en: 'The ball will land on that brick ledge… and the basket is underneath. Time for a zigzag!' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'ball', x: 1160, y: 230 }, { t: 'wall', x: 1040, y: 420, w: 480, lock: true }, { ...B, x: 1120, y: 740 }, S(870, 378), S(920, 554)],
    inventory: { plank: 2 },
    hint: { es: 'Una tabla arriba del techo para que la pelota se baje por la izquierda, y otra abajo para que vuelva hacia la canasta.', en: 'One plank on top of the ledge so the ball rolls off to the left, and another below to send it back to the basket.' },
    concept: {
      title: { es: 'Las rampas cambian el camino', en: 'Ramps change the path' },
      text: { es: 'La gravedad siempre tira para abajo, pero con rampas podemos guiar a la pelota para la izquierda o para la derecha. ¡Así funcionan los toboganes y las pistas de canicas!', en: 'Gravity always pulls down, but ramps let us guide the ball left or right. That’s how slides and marble runs work!' },
      home: { es: 'Armá una pista con cajas de cereal o tubos de papel en una pared y probá una bolita.', en: 'Build a marble run on a wall with cereal boxes or paper tubes and try a marble.' },
    },
    solution: [{ t: 'plank', x: 1200, y: 270, a: 300, w: 240 }, { t: 'plank', x: 820, y: 560, a: 15, w: 320 }],
  },
  {
    id: 'w1-3', world: 1,
    title: { es: 'Pesado y liviano', en: 'Heavy and light' },
    intro: { es: 'Una bola de acero pesadísima y una pelota de goma livianita… ¿cuál cae más rápido? ¡Mirá con atención!', en: 'A super heavy steel ball and a light rubber ball… which falls faster? Watch closely!' },
    goals: [{ type: 'inBasket', target: 'steelball' }, { type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'steelball', x: 200, y: 200 }, { t: 'ball', x: 1080, y: 200 }, { ...B, x: 460, y: 740 }, { ...B, x: 820, y: 740 }, S(200, 400), S(1080, 400)],
    inventory: { plank: 2 },
    hint: { es: 'Cada bola necesita su propia rampa hacia una canasta. Activá la cámara lenta para ver cómo caen.', en: 'Each ball needs its own ramp toward a basket. Turn on slow motion to watch them fall.' },
    concept: {
      title: { es: 'Todo cae igual de rápido', en: 'Everything falls equally fast' },
      text: { es: 'Hace más de 400 años, Galileo descubrió que las cosas pesadas y livianas caen con la misma rapidez. Si una pluma cae más lento es porque el aire la frena, ¡no por ser liviana!', en: 'Over 400 years ago, Galileo discovered that heavy and light things fall equally fast. A feather falls slower only because air slows it down, not because it’s light!' },
      home: { es: 'Soltá un libro y una hoja de papel juntos. Después poné la hoja ENCIMA del libro y soltalos de nuevo. ¿Qué cambió?', en: 'Drop a book and a sheet of paper together. Then put the sheet ON TOP of the book and drop them again. What changed?' },
    },
    solution: [{ t: 'plank', x: 180, y: 420, a: 15, w: 200 }, { t: 'plank', x: 1080, y: 540, a: 285, w: 320 }],
  },
  {
    id: 'w1-4', world: 1,
    title: { es: 'El gran salto', en: 'The big jump' },
    intro: { es: '¡Pieza nueva! Arriba de esa torre lejana hay una campana: suena cuando algo la golpea fuerte. Para llegar hasta ahí, ¡la pelota va a tener que volar!', en: 'New part! On top of that faraway tower there’s a bell: it rings when something hits it hard. To get there, the ball is going to have to fly!' },
    goals: [{ type: 'ringBell' }],
    parts: [{ t: 'ball', x: 160, y: 90 }, { t: 'wall', x: 660, y: 660, w: 200, lock: true }, { t: 'wall', x: 660, y: 726, w: 80, a: 90, lock: true }, { t: 'wall', x: 740, y: 510, w: 240, a: 90, lock: true }, { t: 'bell', x: 660, y: 592, lock: true }, S(440, 360), S(580, 470)],
    inventory: { plank: 1 },
    hint: { es: 'Poné la tabla larga debajo de la pelota, apenas inclinada hacia la torre: la rampa le da velocidad y la pelota sale volando hacia la campana. ¡Mirá la curva con el rastro!', en: 'Put the long plank under the ball, slightly tilted toward the tower: the ramp gives it speed and the ball flies off toward the bell. Watch the curve with trails on!' },
    concept: {
      title: { es: 'Inercia y trayectoria', en: 'Inertia and trajectory' },
      text: { es: 'Algo que se mueve quiere seguir moviéndose: eso es la inercia. Al saltar, la pelota sigue avanzando mientras la gravedad la baja, y por eso dibuja una curva. ¡Activá el rastro para verla!', en: 'A moving thing wants to keep moving: that’s inertia. In the air, the ball keeps going forward while gravity pulls it down, so it draws a curve. Turn on trails to see it!' },
      home: { es: 'Tirá una pelota suave hacia adelante y mirá la curva que hace. ¿Qué pasa si la tirás más fuerte?', en: 'Toss a soft ball forward and watch the curve it makes. What happens if you throw harder?' },
    },
    solution: [{ t: 'plank', x: 280, y: 340, a: 15, w: 360 }],
  },
  {
    id: 'w1-5', world: 1,
    title: { es: 'La caja testaruda', en: 'The stubborn crate' },
    intro: { es: 'Las cajas no ruedan como las pelotas… ¡se arrastran! Llevá esta caja hasta la canasta, del otro lado del muro.', en: 'Crates don’t roll like balls… they slide! Get this crate into the basket on the other side of the wall.' },
    goals: [{ type: 'inBasket', target: 'crate' }],
    parts: [{ t: 'crate', x: 300, y: 160 }, { t: 'wall', x: 540, y: 690, w: 160, a: 90, lock: true }, { ...B, x: 780, y: 740 }, S(400, 380), S(660, 512)],
    inventory: { plank: 2 },
    hint: { es: 'Si la rampa es muy acostada, la caja se queda quieta. ¡Probá una más empinada!', en: 'If the ramp is too flat, the crate just sits there. Try a steeper one!' },
    concept: {
      title: { es: 'El rozamiento', en: 'Friction' },
      text: { es: 'Cuando dos superficies se frotan, aparece el rozamiento, una fuerza que frena. Una pelota casi no roza porque rueda; una caja roza mucho, así que necesita una rampa más empinada o un buen empujón.', en: 'When two surfaces rub, friction appears, a force that slows things down. A ball barely rubs because it rolls; a crate rubs a lot, so it needs a steeper ramp or a good push.' },
      home: { es: 'Deslizá un libro sobre la mesa y después sobre una alfombra. ¿Dónde llega más lejos?', en: 'Slide a book across a table and then across a rug. Where does it go farther?' },
    },
    solution: [{ t: 'plank', x: 340, y: 360, a: 30, w: 360 }, { t: 'plank', x: 600, y: 540, a: 15, w: 240 }],
  },
];

export const BASE_W1_BRIEFS: Record<string, Brief> = {
  'w1-1': {
    idea: { es: 'La gravedad tira todo hacia abajo. Una rampa no empuja: solo cambia hacia dónde cae.', en: 'Gravity pulls everything down. A ramp doesn’t push: it only changes where things fall.' },
    ask: { es: '¿Hacia dónde va a rodar la pelota si la rampa baja hacia la derecha?', en: 'Which way will the ball roll if the ramp slopes down to the right?' },
    fact: { es: 'La gravedad también mantiene a la Luna dando vueltas alrededor de la Tierra. ¡Es la misma fuerza que hace caer tu pelota!', en: 'Gravity also keeps the Moon circling the Earth. It’s the same force that makes your ball fall!' },
    diff: 1,
  },
  'w1-2': {
    idea: { es: 'Con varias rampas podés llevar algo de un lado al otro: cada una cambia la dirección.', en: 'With several ramps you can move things back and forth: each one changes direction.' },
    ask: { es: '¿Cuántas veces tiene que cambiar de dirección la pelota para llegar?', en: 'How many times does the ball need to change direction to get there?' },
    fact: { es: 'Las montañas rusas son rampas gigantes: la mayoría no tiene motor después de la primera subida. ¡Funcionan solo con gravedad!', en: 'Roller coasters are giant ramps: most have no motor after the first climb. They run on gravity alone!' },
    diff: 3,
  },
  'w1-3': {
    idea: { es: 'Lo pesado y lo liviano caen igual de rápido (si el aire no molesta).', en: 'Heavy and light things fall equally fast (when air doesn’t get in the way).' },
    ask: { es: 'Si soltás las dos bolas a la vez, ¿cuál llega primero al piso?', en: 'If you drop both balls at once, which hits the floor first?' },
    fact: { es: 'En 1971 un astronauta soltó un martillo y una pluma en la Luna, donde no hay aire. ¡Tocaron el suelo al mismo tiempo!', en: 'In 1971 an astronaut dropped a hammer and a feather on the Moon, where there’s no air. They landed at the same time!' },
    diff: 3,
  },
  'w1-4': {
    idea: { es: 'Lo que se mueve quiere seguir moviéndose. En el aire, avanza y cae a la vez: hace una curva.', en: 'Moving things want to keep moving. In the air they go forward and fall at once: they make a curve.' },
    ask: { es: 'Si la rampa es más empinada, ¿la pelota vuela más lejos o más cerca?', en: 'If the ramp is steeper, will the ball fly farther or closer?' },
    fact: { es: 'Esa curva se llama parábola. Los basquetbolistas la usan sin saberlo en cada tiro al aro.', en: 'That curve is called a parabola. Basketball players use it on every shot without even knowing.' },
    diff: 1,
  },
  'w1-5': {
    idea: { es: 'El rozamiento frena lo que se arrastra. Las cajas necesitan rampas más empinadas que las pelotas.', en: 'Friction slows things that slide. Crates need steeper ramps than balls.' },
    ask: { es: '¿Con una rampa casi plana, la caja baja o se queda quieta?', en: 'On an almost flat ramp, will the crate slide down or stay put?' },
    fact: { es: 'Sin rozamiento no podrías caminar: tus pies resbalarían como en hielo. ¡El rozamiento también ayuda!', en: 'Without friction you couldn’t walk: your feet would slip like on ice. Friction helps too!' },
    diff: 2,
  },
};

export const BASE_W1_CLUES: Record<string, [LStr, LStr, LStr]> = {
  // ======================================================== WORLD 1: the backyard (gravity, ramps, friction)
  'w1-1': [
    { es: '¿Para dónde va a caer la pelota cuando arranque el invento? ¿Y dónde está la canasta?', en: 'Which way will the ball fall when the invention starts? And where is the basket?' },
    { es: 'La gravedad solo tira para abajo. ¿Qué cosa podría cambiarle el camino mientras cae?', en: 'Gravity only pulls down. What could change the ball’s path while it falls?' },
    { es: 'Pensá en un tobogán de plaza: ¿qué lado tiene que quedar más alto y cuál más bajo?', en: 'Think of a playground slide: which end should be higher and which lower?' },
  ],
  'w1-2': [
    { es: 'Fijate: ¿qué pasa con la pelota si cae sobre el techo de ladrillos y nadie la ayuda?', en: 'Look: what happens to the ball if it lands on the brick ledge with no help?' },
    { es: 'Una rampa manda la pelota para un solo lado. ¿Cuántas veces tiene que cambiar de dirección para llegar abajo?', en: 'A ramp sends the ball one way only. How many times does it need to change direction to get down there?' },
    { es: 'Probá pensar el camino en dos partes: primero sacarla del techo, después traerla de vuelta.', en: 'Try thinking of the path in two parts: first get it off the ledge, then bring it back.' },
  ],
  'w1-3': [
    { es: 'Mirá dónde arranca cada bola y dónde están las canastas. ¿Cada una tiene su camino?', en: 'Look where each ball starts and where the baskets are. Does each one have its own path?' },
    { es: '¿Te parece que la bola pesada va a caer más rápido que la liviana? Activá la cámara lenta y fijate.', en: 'Do you think the heavy ball will fall faster than the light one? Turn on slow motion and see.' },
    { es: 'Tenés dos tablas y dos bolas… ¿hacia qué lado tendría que bajar cada rampa?', en: 'You have two planks and two balls… which way should each ramp slope?' },
  ],
  'w1-4': [
    { es: 'Si la pelota cae derechito, ¿llega a la campana de la torre? ¿Qué le falta para llegar tan lejos?', en: 'If the ball falls straight down, does it reach the bell on the tower? What does it need to get that far?' },
    { es: 'Algo que se mueve quiere seguir moviéndose. ¿Qué pasa si la pelota sale de la rampa ya yendo para adelante?', en: 'A moving thing wants to keep moving. What happens if the ball leaves the ramp already going forward?' },
    { es: 'Prendé el rastro y probá varias rampas: ¿la curva cambia si la rampa es más larga o más acostada?', en: 'Turn on trails and try a few ramps: does the curve change if the ramp is longer or flatter?' },
  ],
  'w1-5': [
    { es: 'La caja no tiene ruedas. ¿Qué hace cuando cae sobre una tabla casi plana?', en: 'The crate has no wheels. What does it do when it lands on an almost flat plank?' },
    { es: 'El rozamiento frena lo que se arrastra. ¿Qué podés cambiar en la rampa para que la gravedad le gane al rozamiento?', en: 'Friction slows things that slide. What can you change about the ramp so gravity beats friction?' },
    { es: 'Además de llegar al muro, la caja tiene que pasarlo. ¿La segunda tabla podría ayudarla a seguir viaje?', en: 'Besides reaching the wall, the crate has to get past it. Could the second plank help it keep going?' },
  ],
};
