import type { LStr, LevelData } from '../core/types';

export interface World {
  n: number;
  name: LStr;
  topic: LStr;
  color: string;
  emoji: string;
}

export const WORLDS: World[] = [
  { n: 1, name: { es: 'El Patio', en: 'The Backyard' }, topic: { es: 'Gravedad, rampas y rozamiento', en: 'Gravity, ramps and friction' }, color: '#7bc96f', emoji: '🌳' },
  { n: 2, name: { es: 'La Juguetería', en: 'The Toy Shop' }, topic: { es: 'Rebotes y energía', en: 'Bounces and energy' }, color: '#b48ad8', emoji: '🧸' },
  { n: 3, name: { es: 'El Taller del Viento', en: 'The Wind Workshop' }, topic: { es: 'Aire, imanes y fuerzas', en: 'Air, magnets and forces' }, color: '#4fb3bf', emoji: '🌬️' },
  { n: 4, name: { es: 'La Fábrica', en: 'The Factory' }, topic: { es: 'Palancas y reacciones en cadena', en: 'Levers and chain reactions' }, color: '#e08e45', emoji: '⚙️' },
];

const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });

export const LEVELS: LevelData[] = [
  // ======================================================== WORLD 1
  {
    id: 'w1-1', world: 1,
    title: { es: '¡Todo cae!', en: 'Everything falls!' },
    intro: { es: '¡Hola! Soy Chispa. Cuando arranque la máquina, la pelota se va a caer. ¿Podés hacer que llegue a la canasta? Arrastrá la tabla al tablero.', en: 'Hi! I’m Spark. When the machine starts, the ball will fall. Can you get it into the basket? Drag the plank onto the board.' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'ball', x: 300, y: 120 }, { ...B, x: 760, y: 738 }, S(300, 300), S(560, 560)],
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
    parts: [{ t: 'ball', x: 1160, y: 230 }, { t: 'wall', x: 1040, y: 420, w: 480, lock: true }, { ...B, x: 1120, y: 740 }, S(720, 380), S(860, 600)],
    inventory: { plank: 2 },
    hint: { es: 'Una tabla arriba del techo para que la pelota se baje por la izquierda, y otra abajo para que vuelva hacia la canasta.', en: 'One plank on top of the ledge so the ball rolls off to the left, and another below to send it back to the basket.' },
    concept: {
      title: { es: 'Las rampas cambian el camino', en: 'Ramps change the path' },
      text: { es: 'La gravedad siempre tira para abajo, pero con rampas podemos guiar a la pelota para la izquierda o para la derecha. ¡Así funcionan los toboganes y las pistas de canicas!', en: 'Gravity always pulls down, but ramps let us guide the ball left or right. That’s how slides and marble runs work!' },
      home: { es: 'Armá una pista con cajas de cereal o tubos de papel en una pared y probá una bolita.', en: 'Build a marble run on a wall with cereal boxes or paper tubes and try a marble.' },
    },
    solution: [{ t: 'plank', x: 1180, y: 290, a: 315, w: 240 }, { t: 'plank', x: 820, y: 600, a: 15, w: 320 }],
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
      text: { es: 'Hace más de 400 años, Galileo descubrió que las cosas pesadas y livianas caen con la misma rapidez. Si una pluma cae más lento es porque el aire la frena, ¡no por ser liviana!', en: 'Over 400 years ago, Galileo discovered that heavy and light things fall equally fast. A feather falls slower only because air slows it down, not because it is light!' },
      home: { es: 'Soltá un libro y una hoja de papel juntos. Después poné la hoja ENCIMA del libro y soltalos de nuevo. ¿Qué cambió?', en: 'Drop a book and a sheet of paper together. Then put the sheet ON TOP of the book and drop them again. What changed?' },
    },
    solution: [{ t: 'plank', x: 160, y: 460, a: 30, w: 200 }, { t: 'plank', x: 1060, y: 580, a: 285, w: 320 }],
  },
  {
    id: 'w1-4', world: 1,
    title: { es: 'El gran salto', en: 'The big jump' },
    intro: { es: 'La canasta está arriba de una torre, lejos. ¡La pelota va a tener que volar!', en: 'The basket is on top of a tower, far away. The ball is going to have to fly!' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'ball', x: 160, y: 90 }, { t: 'wall', x: 660, y: 660, w: 200, lock: true }, { t: 'wall', x: 660, y: 726, w: 80, a: 90, lock: true }, { t: 'wall', x: 740, y: 510, w: 240, a: 90, lock: true }, { ...B, x: 660, y: 608 }, S(440, 360), S(580, 470)],
    inventory: { plank: 1 },
    hint: { es: 'La rampa le da velocidad a la pelota. Probá distintas inclinaciones y alturas: ¡mirá la curva con el rastro!', en: 'The ramp gives the ball speed. Try different slopes and heights, and watch the curve with trails on!' },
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
    parts: [{ t: 'crate', x: 300, y: 160 }, { t: 'wall', x: 540, y: 690, w: 160, a: 90, lock: true }, { ...B, x: 780, y: 740 }, S(400, 380), S(640, 560)],
    inventory: { plank: 2 },
    hint: { es: 'Si la rampa es muy acostada, la caja se queda quieta. ¡Probá una más empinada!', en: 'If the ramp is too flat, the crate just sits there. Try a steeper one!' },
    concept: {
      title: { es: 'El rozamiento', en: 'Friction' },
      text: { es: 'Cuando dos superficies se frotan, aparece el rozamiento, una fuerza que frena. Una pelota casi no roza porque rueda; una caja roza mucho, así que necesita una rampa más empinada o un buen empujón.', en: 'When two surfaces rub, friction appears, a force that slows things down. A ball barely rubs because it rolls; a crate rubs a lot, so it needs a steeper ramp or a good push.' },
      home: { es: 'Deslizá un libro sobre la mesa y después sobre una alfombra. ¿Dónde llega más lejos?', en: 'Slide a book across a table and then across a rug. Where does it go farther?' },
    },
    solution: [{ t: 'plank', x: 380, y: 400, a: 45, w: 360 }, { t: 'plank', x: 640, y: 580, a: 30, w: 240 }],
  },
  // ======================================================== WORLD 2
  {
    id: 'w2-1', world: 2,
    title: { es: '¡Boing!', en: 'Boing!' },
    intro: { es: '¡Un muro gigante! Por ahí no se pasa caminando… pero saltando, quizás sí.', en: 'A giant wall! You can’t walk past it… but maybe you can jump.' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'ball', x: 260, y: 90 }, { t: 'wall', x: 620, y: 650, w: 240, a: 90, lock: true }, { ...B, x: 1214, y: 740 }, S(260, 500), S(700, 300)],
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
      { ...B, x: 1080, y: 738 }, { t: 'wall', x: 860, y: 640, w: 240, a: 90, lock: true }, S(430, 500), S(1080, 450),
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
    intro: { es: 'La pelota tiene que bajar… ¡y después subir hasta la canasta del estante!', en: 'The ball has to go down… and then climb up to the basket on the shelf!' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'ball', x: 100, y: 120 }, { t: 'wall', x: 1080, y: 742, w: 280, lock: true }, { ...B, x: 1100, y: 690 }, { t: 'wall', x: 1190, y: 600, w: 200, a: 90, lock: true }, S(420, 640), S(880, 560)],
    inventory: { plank: 2 },
    hint: { es: 'Hacé una bajada larga y después una subida más corta, como un skatepark. La subida no puede ser más alta que el punto de partida.', en: 'Make a long slope down and then a shorter one up, like a skatepark. The climb can’t be higher than where it started.' },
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
    intro: { es: '¡Dos trampolines para llegar bien alto! Este nivel es para expertos en saltos.', en: 'Two trampolines to get really high! This level is for jumping experts.' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'ball', x: 120, y: 100 }, { t: 'wall', x: 1140, y: 440, w: 280, lock: true }, { t: 'wall', x: 1040, y: 610, w: 300, a: 90, lock: true }, { ...B, x: 1214, y: 388 }, S(400, 300), S(860, 220)],
    inventory: { trampoline: 2 },
    hint: { es: 'El primer trampolín manda la pelota hacia adelante; el segundo, más lejos, la lanza bien alto hacia la canasta.', en: 'The first trampoline sends the ball forward; the second one, farther along, launches it high toward the basket.' },
    concept: {
      title: { es: 'Cadena de energía', en: 'Energy chain' },
      text: { es: 'Cada trampolín le devuelve a la pelota la energía del golpe y un poquito más. Encadenando rebotes, la pelota puede llegar a lugares a los que nunca llegaría sola.', en: 'Each trampoline gives the ball back the energy of the hit, plus a little more. By chaining bounces, the ball can reach places it never could alone.' },
      home: { es: 'Soltá una pelota de goma desde la altura de tu cintura. ¿Rebota hasta tu cintura otra vez? ¿Por qué no?', en: 'Drop a rubber ball from waist height. Does it bounce back to your waist? Why not?' },
    },
    solution: [{ t: 'trampoline', x: 160, y: 570, a: 15 }, { t: 'trampoline', x: 550, y: 580, a: 15 }],
  },
  {
    id: 'w2-5', world: 2,
    title: { es: 'El acero no rebota', en: 'Steel doesn’t bounce' },
    intro: { es: 'Si soltás la pelota de goma, rebota. Si soltás la bola de acero… ¡clonc! Se queda ahí. ¿Podés meter las dos en la canasta?', en: 'Drop the rubber ball and it bounces. Drop the steel ball… clonk! It just stops. Can you get both into the basket?' },
    goals: [{ type: 'inBasket', target: 'steelball' }, { type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'steelball', x: 160, y: 100 }, { t: 'ball', x: 440, y: 100 }, { t: 'wall', x: 1140, y: 620, w: 280, lock: true }, { ...B, x: 1214, y: 568 }, S(440, 420), S(800, 300)],
    inventory: { trampoline: 2 },
    hint: { es: 'Un trampolín debajo de cada bola. ¡El resorte hace saltar hasta al acero!', en: 'One trampoline under each ball. The spring makes even steel jump!' },
    concept: {
      title: { es: 'Choques elásticos e inelásticos', en: 'Elastic and inelastic collisions' },
      text: { es: 'La goma se deforma y vuelve a su forma: devuelve la energía y rebota. El acero casi no se deforma y la energía del golpe se va en ruido y calor. ¡Pero un resorte puede devolvérsela!', en: 'Rubber squashes and springs back: it returns the energy and bounces. Steel barely squashes, so the energy turns into sound and heat. But a spring can give it back!' },
      home: { es: 'Soltá una pelota de goma y una bolita de plastilina desde la misma altura. Escuchá el ruido que hace cada una.', en: 'Drop a rubber ball and a ball of play-dough from the same height. Listen to the sound each one makes.' },
    },
    solution: [{ t: 'trampoline', x: 100, y: 640, a: 15 }, { t: 'trampoline', x: 400, y: 610, a: 30 }],
  },
  // ======================================================== WORLD 3
  {
    id: 'w3-1', world: 3,
    title: { es: 'Globo para arriba', en: 'Balloon goes up' },
    intro: { es: 'Los globos de helio no se caen… ¡se suben! Reventá el globo antes de que se escape.', en: 'Helium balloons don’t fall… they rise! Pop the balloon before it floats away.' },
    goals: [{ type: 'popBalloons' }],
    parts: [{ t: 'balloon', x: 640, y: 660 }, { t: 'plank', x: 760, y: 300, a: 345, w: 360, lock: true }, S(700, 520), S(880, 300)],
    inventory: { cactus: 1 },
    hint: { es: 'El globo sube y la tabla lo desvía hacia un costado. Poné el cactus donde el globo termine (lo podés dar vuelta).', en: 'The balloon rises and the plank steers it to one side. Put the cactus where the balloon ends up (you can turn it upside down).' },
    concept: {
      title: { es: 'Flotar en el aire', en: 'Floating in air' },
      text: { es: 'El helio es más liviano que el aire. El aire que lo rodea empuja al globo hacia arriba, como el agua empuja a un corcho. Por eso, si lo soltás, ¡se va al cielo!', en: 'Helium is lighter than air. The air around the balloon pushes it up, just like water pushes a cork. That’s why it floats away if you let go!' },
      home: { es: 'Hundí un corcho o una pelotita en un balde con agua y soltalo. ¿Qué pasa? ¡Es lo mismo que le hace el aire al globo!', en: 'Push a cork or a small ball under water in a bucket and let go. What happens? Air does the same to the balloon!' },
    },
    solution: [{ t: 'cactus', x: 980, y: 40, a: 180 }],
  },
  {
    id: 'w3-2', world: 3,
    title: { es: 'Soplando', en: 'Blowing' },
    intro: { es: 'El globo quedó atrapado bajo el techo. ¡Necesitamos un poco de viento!', en: 'The balloon is stuck under the ceiling. We need some wind!' },
    goals: [{ type: 'popBalloons' }],
    parts: [
      { t: 'balloon', x: 320, y: 560 }, { t: 'plank', x: 640, y: 200, w: 960, lock: true },
      { t: 'cactus', x: 900, y: 240, a: 180, lock: true }, S(320, 400), S(620, 240),
    ],
    inventory: { fan: 1 },
    hint: { es: 'Poné el ventilador al lado del globo, debajo del techo, soplando hacia el cactus.', en: 'Put the fan next to the balloon, under the ceiling, blowing toward the cactus.' },
    concept: {
      title: { es: 'Las fuerzas empujan', en: 'Forces push' },
      text: { es: 'Una fuerza es un empujón o un tirón. El ventilador empuja el aire, y el aire empuja al globo. Sin una fuerza, el globo se quedaría quieto para siempre.', en: 'A force is a push or a pull. The fan pushes the air, and the air pushes the balloon. Without a force, the balloon would stay still forever.' },
      home: { es: 'Soplá una pelotita de ping-pong sobre la mesa con un sorbete. ¿Podés guiarla por un camino?', en: 'Blow a ping-pong ball across the table with a straw. Can you steer it along a path?' },
    },
    solution: [{ t: 'fan', x: 280, y: 270 }],
  },
  {
    id: 'w3-3', world: 3,
    title: { es: 'La cinta del súper', en: 'Checkout belt' },
    intro: { es: 'Esta caja cae justo en el lugar equivocado. ¿Quién la lleva hasta la canasta?', en: 'This crate falls in exactly the wrong place. Who will carry it to the basket?' },
    goals: [{ type: 'inBasket', target: 'crate' }],
    parts: [{ t: 'crate', x: 220, y: 100 }, { t: 'wall', x: 480, y: 670, w: 200, a: 90, lock: true }, { ...B, x: 760, y: 738 }, S(220, 380), S(560, 440)],
    inventory: { conveyor: 1 },
    hint: { es: 'Poné la cinta debajo de la caja: la va a llevar hacia la derecha y la va a dejar caer en la canasta.', en: 'Put the belt under the crate: it will carry it right and drop it into the basket.' },
    concept: {
      title: { es: 'El rozamiento también ayuda', en: 'Friction helps too' },
      text: { es: 'El rozamiento no solo frena: también agarra. La cinta se mueve y, gracias al rozamiento, arrastra la caja con ella. Lo mismo pasa con tus zapatillas cuando caminás.', en: 'Friction doesn’t only slow things down, it also grips. The belt moves and, thanks to friction, drags the crate along. Your shoes work the same way when you walk.' },
      home: { es: 'Poné un juguete sobre una hoja de papel y tirá de la hoja despacio. ¿Qué hace el juguete? ¿Y si tirás muy rápido?', en: 'Put a toy on a sheet of paper and pull the sheet slowly. What does the toy do? And if you pull really fast?' },
    },
    solution: [{ t: 'conveyor', x: 400, y: 380, w: 400 }],
  },
  {
    id: 'w3-4', world: 3,
    title: { es: 'Atracción magnética', en: 'Magnetic pull' },
    intro: { es: 'La bola de acero cae derechito… ¡pero la canasta está al costado! ¿Se te ocurre algo que tire sin tocar?', en: 'The steel ball falls straight down… but the basket is off to the side! Can you think of something that pulls without touching?' },
    goals: [{ type: 'inBasket', target: 'steelball' }],
    parts: [{ t: 'steelball', x: 360, y: 80 }, { t: 'wall', x: 600, y: 660, w: 220, a: 90, lock: true }, { ...B, x: 820, y: 738 }, S(360, 300), S(560, 420)],
    inventory: { magnet: 1, plank: 1 },
    hint: { es: 'El imán atrae al acero aunque no lo toque. Una rampa puede ayudar a que la bola llegue hasta el imán.', en: 'The magnet pulls steel even without touching it. A ramp can help the ball reach the magnet.' },
    concept: {
      title: { es: 'Fuerzas a distancia', en: 'Forces at a distance' },
      text: { es: 'La mayoría de las fuerzas necesitan tocar para empujar. Pero el imán y la gravedad tiran desde lejos, ¡sin tocar! El imán solo atrae a ciertos metales, como el hierro y el acero.', en: 'Most forces need to touch to push. But magnets and gravity pull from far away, without touching! A magnet only attracts some metals, like iron and steel.' },
      home: { es: 'Con un imán de la heladera, probá qué cosas de la casa atrae: una cuchara, una moneda, papel de aluminio…', en: 'With a fridge magnet, test what it attracts at home: a spoon, a coin, aluminum foil…' },
    },
    solution: [{ t: 'plank', x: 400, y: 320, a: 30, w: 200 }, { t: 'magnet', x: 540, y: 240, a: 180 }],
  },
  {
    id: 'w3-5', world: 3,
    title: { es: 'El botón del viento', en: 'The wind button' },
    intro: { es: 'Ese ventilador está apagado. Si algo aprieta el botón… ¡se prende!', en: 'That fan is switched off. If something presses the button… it turns on!' },
    goals: [{ type: 'popBalloons' }],
    parts: [
      { t: 'balloon', x: 520, y: 330 }, { t: 'plank', x: 760, y: 260, w: 760, lock: true },
      { t: 'fan', x: 430, y: 330, off: true, lock: true }, { t: 'cactus', x: 1020, y: 300, a: 180, lock: true },
      { t: 'button', x: 900, y: 760, lock: true }, { t: 'ball', x: 120, y: 80 }, S(300, 520), S(760, 640),
    ],
    inventory: { plank: 2 },
    hint: { es: 'Guiá la pelota hasta el botón con las tablas. El botón prende el ventilador.', en: 'Guide the ball to the button with the planks. The button turns on the fan.' },
    concept: {
      title: { es: 'Circuitos y energía eléctrica', en: 'Circuits and electricity' },
      text: { es: 'El botón cierra un circuito: deja pasar la electricidad hasta el ventilador. Así una cosa chiquita (apretar un botón) puede provocar algo grande. ¡Como el timbre de tu casa!', en: 'The button closes a circuit: it lets electricity flow to the fan. That way something tiny (pressing a button) can cause something big. Like your doorbell!' },
      home: { es: 'Buscá en tu casa tres aparatos que se prendan con un botón. ¿Qué pasa adentro cuando lo apretás?', en: 'Find three things at home that turn on with a button. What happens inside when you press it?' },
    },
    solution: [{ t: 'plank', x: 260, y: 400, a: 30, w: 360 }, { t: 'plank', x: 480, y: 600, a: 15, w: 320 }],
  },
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
      text: { es: 'En una máquina en cadena, cada cosa provoca la siguiente: la pelota tira el dominó, el último dominó aprieta el botón y el botón prende la luz. ¡Los inventores piensan así, paso a paso!', en: 'In a chain machine, each thing causes the next: the ball knocks the domino, the last domino presses the button, and the button turns on the light. Inventors think like this, step by step!' },
      home: { es: 'Inventá con tu familia una máquina en cadena de 3 pasos con cosas de la casa. ¡Dibujala primero!', en: 'Invent a 3-step chain machine with your family using things at home. Draw it first!' },
    },
    solution: [{ t: 'ball', x: 200, y: 200 }, { t: 'plank', x: 320, y: 560, a: 30, w: 400 }],
  },
  {
    id: 'w4-4', world: 4,
    title: { es: 'Catapulta casera', en: 'Homemade catapult' },
    intro: { es: 'Esta vez el balancín lo ponés vos. ¡Pensá bien dónde!', en: 'This time you place the seesaw. Think carefully about where!' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'steelball', x: 560, y: 80 }, { t: 'plank', x: 760, y: 600, a: 30, w: 320, lock: true }, { ...B, x: 950, y: 740 }, { t: 'wall', x: 1030, y: 560, w: 280, a: 90, lock: true }, S(560, 300), S(820, 480)],
    inventory: { seesaw: 1, ball: 1 },
    hint: { es: 'La bola de acero va a caer derecho. Poné el balancín con la punta DERECHA justo debajo, y la pelota en la punta izquierda.', en: 'The steel ball will drop straight down. Put the seesaw with its RIGHT end right under it, and the ball on the left end.' },
    concept: {
      title: { es: 'Fuerza y velocidad', en: 'Force and speed' },
      text: { es: 'Del lado donde cae la bola pesada hay mucha fuerza. Del otro lado, la palanca la convierte en velocidad. Cuanto más alto cae la bola de acero, ¡más lejos vuela la pelota!', en: 'On the side where the heavy ball lands there is a lot of force. On the other side, the lever turns it into speed. The higher the steel ball falls from, the farther the ball flies!' },
      home: { es: 'Con la catapulta de regla, probá soltar la goma desde más alto. ¿Llega más lejos?', en: 'With your ruler catapult, try dropping the eraser from higher up. Does it go farther?' },
    },
    solution: [{ t: 'seesaw', x: 470, y: 700 }, { t: 'ball', x: 380, y: 640 }],
  },
  {
    id: 'w4-5', world: 4,
    title: { es: 'La gran máquina', en: 'The great machine' },
    intro: { es: '¡El desafío final! Pelota, dominós, botón, ventilador, globo… ¡y luz! Todo tiene que funcionar junto.', en: 'The final challenge! Ball, dominoes, button, fan, balloon… and light! Everything has to work together.' },
    goals: [{ type: 'popBalloons' }, { type: 'lampOn' }],
    parts: [{ t: 'ball', x: 100, y: 80 }, { t: 'wall', x: 800, y: 420, w: 440, lock: true }, ...[640, 690, 740, 790, 840].map((x) => ({ t: 'domino' as const, x, y: 365, lock: true })), { t: 'button', x: 930, y: 387, lock: true }, { t: 'lamp', x: 1210, y: 732, lock: true }, { t: 'plank', x: 480, y: 600, w: 560, lock: true }, { t: 'fan', x: 250, y: 680, off: true, lock: true }, { t: 'balloon', x: 360, y: 700 }, { t: 'cactus', x: 700, y: 640, a: 180, lock: true }, S(330, 330), S(990, 360)],
    inventory: { plank: 2 },
    hint: { es: 'Llevá la pelota hasta los dominós. El último va a apretar el botón, que prende el ventilador y la luz.', en: 'Get the ball to the dominoes. The last one will press the button, which turns on the fan and the light.' },
    concept: {
      title: { es: '¡Sos un inventor!', en: 'You’re an inventor!' },
      text: { es: 'Usaste gravedad, rampas, energía, reacciones en cadena, electricidad y fuerza del viento, todo en una sola máquina. Así trabajan los ingenieros: juntan ideas simples para resolver problemas grandes.', en: 'You used gravity, ramps, energy, chain reactions, electricity and wind force, all in one machine. That’s how engineers work: they combine simple ideas to solve big problems.' },
      home: { es: 'Ahora andá al Taller libre y creá tu propia máquina loca. ¡Después compartila con un código!', en: 'Now go to the Free workshop and build your own wacky machine. Then share it with a code!' },
    },
    solution: [{ t: 'plank', x: 300, y: 340, a: 15, w: 480 }],
  },
];

export const levelById = (id: string) => LEVELS.find((l) => l.id === id);
export const levelsOfWorld = (w: number) => LEVELS.filter((l) => l.world === w);
