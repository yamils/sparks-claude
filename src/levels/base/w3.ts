import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// The original levels of world 3 (ids w3-1 … w3-5).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
void B; void S;

export const BASE_W3_LEVELS: LevelData[] = [
  // ======================================================== WORLD 3
  {
    id: 'w3-1', world: 3,
    title: { es: 'Globo para arriba', en: 'Balloon goes up' },
    intro: { es: 'Los globos de helio no se caen… ¡se suben! Reventá el globo antes de que se escape.', en: 'Helium balloons don’t fall… they rise! Pop the balloon before it floats away.' },
    goals: [{ type: 'popBalloons' }],
    parts: [{ t: 'balloon', x: 640, y: 660 }, { t: 'plank', x: 760, y: 300, a: 345, w: 360, lock: true }, S(640, 500), S(880, 300)],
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
    parts: [{ t: 'crate', x: 220, y: 100 }, { t: 'wall', x: 480, y: 670, w: 200, a: 90, lock: true }, { ...B, x: 760, y: 738 }, S(220, 290), S(660, 445)],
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
      text: { es: 'La mayoría de las fuerzas necesitan tocar para empujar. Pero el imán y la gravedad tiran desde lejos, ¡sin tocar! El imán solo atrae a ciertos metales, como el hierro y el acero.', en: 'Most forces only push when things touch. But magnets and gravity pull from far away, without touching! A magnet only attracts some metals, like iron and steel.' },
      home: { es: 'Con un imán de la heladera, probá qué cosas de la casa atrae: una cuchara, una moneda, papel de aluminio…', en: 'With a fridge magnet, test what it attracts at home: a spoon, a coin, aluminum foil…' },
    },
    solution: [{ t: 'plank', x: 400, y: 320, a: 30, w: 200 }, { t: 'magnet', x: 540, y: 240, a: 180 }],
  },
  {
    id: 'w3-5', world: 3,
    title: { es: 'El interruptor del viento', en: 'The wind switch' },
    intro: { es: '¡Piezas nuevas! La pila da electricidad, los cables la llevan, y el interruptor la deja pasar cuando algo empuja su palanca. Ese ventilador está apagado… ¿quién empuja la palanca?', en: 'New parts! The battery makes electricity, cables carry it, and the switch lets it through when something pushes its lever. That fan is off… who will push the lever?' },
    goals: [{ type: 'popBalloons' }],
    parts: [
      { t: 'balloon', x: 520, y: 330 }, { t: 'plank', x: 760, y: 260, w: 760, lock: true },
      { t: 'fan', x: 430, y: 330, off: true, lock: true }, { t: 'cactus', x: 1020, y: 300, a: 180, lock: true },
      { t: 'switch', x: 900, y: 756, lock: true }, { t: 'battery', x: 1080, y: 755, lock: true },
      { t: 'cable', x: 1060, y: 755, x2: 900, y2: 750, lock: true }, { t: 'cable', x: 900, y: 750, x2: 430, y2: 340, lock: true },
      { t: 'ball', x: 120, y: 80 }, S(410, 450), S(760, 640),
    ],
    inventory: { plank: 2, trampoline: 1 },
    hint: { es: 'Con las dos tablas hacé una bajada en escalones, las dos inclinadas hacia la derecha, para que la pelota llegue hasta la palanca del interruptor. Así la corriente de la pila llega al ventilador.', en: 'Use the two planks to make a stepped slope, both tilted down to the right, so the ball reaches the switch’s lever. Then the battery’s current reaches the fan.' },
    concept: {
      title: { es: 'Circuitos y energía eléctrica', en: 'Circuits and electricity' },
      text: { es: 'La electricidad necesita un camino cerrado, un circuito: de la pila, por los cables, hasta el ventilador. El interruptor es una puerta en ese camino: cuando la pelota empuja la palanca, la puerta se cierra y la corriente pasa. Así una cosa chiquita puede provocar algo grande. ¡Como la tecla de la luz de tu casa!', en: 'Electricity needs a closed path, a circuit: from the battery, along the cables, to the fan. The switch is a gate on that path: when the ball pushes the lever, the gate closes and the current flows. That way something tiny can cause something big. Like the light switch in your home!' },
      home: { es: 'Buscá en tu casa tres aparatos que se prendan con un botón o una tecla. ¿Qué pasa adentro cuando lo apretás?', en: 'Find three things at home that turn on with a button or a switch. What happens inside when you press it?' },
    },
    solution: [{ t: 'plank', x: 260, y: 400, a: 30, w: 360 }, { t: 'plank', x: 480, y: 600, a: 15, w: 320 }],
  },
];

export const BASE_W3_BRIEFS: Record<string, Brief> = {
  'w3-1': {
    idea: { es: 'El aire empuja hacia arriba a lo que es más liviano que él. Por eso el globo sube.', en: 'Air pushes up on anything lighter than it. That’s why the balloon rises.' },
    ask: { es: 'Cuando el globo toque la tabla, ¿hacia qué lado se va a ir?', en: 'When the balloon touches the plank, which way will it go?' },
    fact: { es: 'Los globos aerostáticos usan aire caliente en vez de helio: el aire caliente es más liviano que el frío.', en: 'Hot-air balloons use hot air instead of helium: hot air is lighter than cold air.' },
    diff: 1,
  },
  'w3-2': {
    idea: { es: 'Una fuerza es un empujón o un tirón. Sin fuerza, las cosas no cambian su movimiento.', en: 'A force is a push or a pull. Without a force, things don’t change how they move.' },
    ask: { es: '¿Dónde tiene que estar el viento para empujar el globo?', en: 'Where does the wind need to be to push the balloon?' },
    fact: { es: 'Los veleros pueden avanzar contra el viento usando la forma de la vela. ¡El aire empuja de maneras sorprendentes!', en: 'Sailboats can move against the wind thanks to the shape of the sail. Air pushes in surprising ways!' },
    diff: 2,
  },
  'w3-3': {
    idea: { es: 'El rozamiento también agarra: así una cinta puede arrastrar lo que tiene encima.', en: 'Friction also grips: that’s how a belt drags whatever sits on it.' },
    ask: { es: '¿Qué tan larga tiene que ser la cinta para pasar el muro?', en: 'How long does the belt need to be to get past the wall?' },
    fact: { es: 'Los aeropuertos tienen cintas de kilómetros para mover valijas. ¡Algunas valijas viajan más que sus dueños dentro del edificio!', en: 'Airports have kilometers of belts to move suitcases. Some bags travel farther inside the building than their owners!' },
    diff: 1,
  },
  'w3-4': {
    idea: { es: 'El imán atrae al acero desde lejos, sin tocarlo. Cuanto más cerca, más fuerte.', en: 'A magnet pulls steel from afar, without touching. The closer, the stronger.' },
    ask: { es: '¿Qué pasa si ponés el imán muy lejos de la bola?', en: 'What happens if you put the magnet very far from the ball?' },
    fact: { es: 'La Tierra entera es un imán gigante. Por eso las brújulas siempre apuntan al norte.', en: 'The whole Earth is a giant magnet. That’s why compasses always point north.' },
    diff: 2,
  },
  'w3-5': {
    idea: { es: 'Un interruptor cierra un circuito: deja pasar la electricidad de la pila y enciende los aparatos.', en: 'A switch closes a circuit: it lets the battery’s electricity flow and turns devices on.' },
    ask: { es: '¿Qué tiene que pasar primero para que el globo se mueva?', en: 'What has to happen first for the balloon to move?' },
    fact: { es: 'La electricidad viaja por los cables casi a la velocidad de la luz: por eso la lámpara se prende apenas tocás la tecla.', en: 'Electrical signals travel through wires at nearly the speed of light: that’s why the lamp turns on the moment you flip the switch.' },
    diff: 2,
  },
};

export const BASE_W3_CLUES: Record<string, [LStr, LStr, LStr]> = {
  // ======================================================== WORLD 3: the wind workshop (air, magnets, forces)
  'w3-1': [
    { es: 'Cuando arranque el invento, ¿el globo va a caer o va a subir?', en: 'When the invention starts, will the balloon fall or rise?' },
    { es: 'El aire empuja al globo para arriba. Cuando choque con la tabla inclinada, ¿para qué lado se va a escurrir?', en: 'Air pushes the balloon up. When it bumps the tilted plank, which way will it slide?' },
    { es: 'Seguí con el dedo el viaje del globo hasta donde se queda quieto. ¿Y si el cactus lo espera ahí… con las púas para el lado correcto?', en: 'Trace the balloon’s trip with your finger to where it stops. What if the cactus waited there… with its spikes facing the right way?' },
  ],
  'w3-2': [
    { es: 'El globo sube y queda pegado al techo. ¿Se va a mover solo hacia el cactus?', en: 'The balloon rises and sticks to the ceiling. Will it move to the cactus on its own?' },
    { es: 'Sin una fuerza, nada cambia su movimiento. ¿Qué cosa de tu caja puede empujar sin tocar?', en: 'Without a force, nothing changes how it moves. What in your toolbox can push without touching?' },
    { es: 'El viento empuja para un solo lado. ¿De qué lado del globo tendría que soplar, y a qué altura?', en: 'Wind pushes one way only. Which side of the balloon should it blow from, and at what height?' },
  ],
  'w3-3': [
    { es: '¿Dónde va a caer la caja? ¿Y dónde está la canasta, del otro lado del muro?', en: 'Where will the crate land? And where is the basket, on the other side of the wall?' },
    { es: 'El rozamiento no solo frena: también agarra. ¿Qué pasa con algo apoyado sobre una superficie que se mueve?', en: 'Friction doesn’t only slow things: it also grips. What happens to something resting on a moving surface?' },
    { es: '¿Y si la caja no cae al piso sino sobre algo que se mueve hacia la canasta? Fijate a qué altura la podrías atajar.', en: 'What if the crate didn’t land on the floor but on something moving toward the basket? Think about how high you could catch it.' },
  ],
  'w3-4': [
    { es: 'La bola de acero cae derechito… ¿hacia qué lado tendría que desviarse para llegar a la canasta?', en: 'The steel ball drops straight down… which way does it need to swerve to reach the basket?' },
    { es: 'El imán tira del acero sin tocarlo, y cuanto más cerca, más fuerte. ¿Qué pasa si está muy lejos de la bola?', en: 'The magnet pulls steel without touching, and the closer, the stronger. What happens if it’s very far from the ball?' },
    { es: 'Probá primero acercar la bola hacia el muro con una rampa. Después pensá dónde el imán puede darle el último tirón.', en: 'First try moving the ball toward the wall with a ramp. Then think about where the magnet could give it the last tug.' },
  ],
  'w3-5': [
    { es: 'El ventilador está apagado. ¿Qué tiene que pasar para que se prenda?', en: 'The fan is switched off. What has to happen for it to turn on?' },
    { es: 'Seguí los cables con el dedo: de la pila al interruptor, y del interruptor al ventilador. ¿Dónde está cortado el camino de la corriente?', en: 'Trace the cables with your finger: from the battery to the switch, and from the switch to the fan. Where is the current’s path broken?' },
    { es: 'La pelota está lejos de la palanca. Pensá un camino de rampas para llevarla… ¿te hacen falta todas las piezas de la caja?', en: 'The ball is far from the lever. Plan a path of ramps to get it there… do you need every part in the toolbox?' },
  ],
};
