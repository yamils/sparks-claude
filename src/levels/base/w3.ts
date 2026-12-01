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
    title: { es: 'Globo para arriba', en: 'Balloon goes up', pt: 'Balão para cima' },
    intro: { es: 'Los globos de helio no se caen… ¡se suben! Reventá el globo antes de que se escape.', en: 'Helium balloons don’t fall… they rise! Pop the balloon before it floats away.', pt: 'Os balões de hélio não caem… eles sobem! Estoure o balão antes que ele fuja.' },
    goals: [{ type: 'popBalloons' }],
    parts: [{ t: 'balloon', x: 640, y: 660 }, { t: 'plank', x: 760, y: 300, a: 345, w: 360, lock: true }, S(640, 500), S(880, 300)],
    inventory: { cactus: 1 },
    hint: { es: 'El globo sube y la tabla lo desvía hacia un costado. Poné el cactus donde el globo termine (lo podés dar vuelta).', en: 'The balloon rises and the plank steers it to one side. Put the cactus where the balloon ends up (you can turn it upside down).', pt: 'O balão sobe e a tábua desvia ele para um lado. Coloque o cacto onde o balão parar (você pode virar ele de cabeça para baixo).' },
    concept: {
      title: { es: 'Flotar en el aire', en: 'Floating in air', pt: 'Flutuar no ar' },
      text: { es: 'El helio es más liviano que el aire. El aire que lo rodea empuja al globo hacia arriba, como el agua empuja a un corcho. Por eso, si lo soltás, ¡se va al cielo!', en: 'Helium is lighter than air. The air around the balloon pushes it up, just like water pushes a cork. That’s why it floats away if you let go!', pt: 'O hélio é mais leve que o ar. O ar em volta empurra o balão para cima, como a água empurra uma rolha. Por isso, se você soltar, ele vai embora para o céu!' },
      home: { es: 'Hundí un corcho o una pelotita en un balde con agua y soltalo. ¿Qué pasa? ¡Es lo mismo que le hace el aire al globo!', en: 'Push a cork or a small ball under water in a bucket and let go. What happens? Air does the same to the balloon!', pt: 'Afunde uma rolha ou uma bolinha num balde com água e solte. O que acontece? É o mesmo que o ar faz com o balão!' },
    },
    solution: [{ t: 'cactus', x: 980, y: 40, a: 180 }],
  },
  {
    id: 'w3-2', world: 3,
    title: { es: 'Soplando', en: 'Blowing', pt: 'Soprando' },
    intro: { es: 'El globo quedó atrapado bajo el techo. ¡Necesitamos un poco de viento!', en: 'The balloon is stuck under the ceiling. We need some wind!', pt: 'O balão ficou preso embaixo do teto. Precisamos de um pouco de vento!' },
    goals: [{ type: 'popBalloons' }],
    parts: [
      { t: 'balloon', x: 320, y: 560 }, { t: 'plank', x: 640, y: 200, w: 960, lock: true },
      { t: 'cactus', x: 900, y: 240, a: 180, lock: true }, S(320, 400), S(620, 240),
    ],
    inventory: { fan: 1 },
    hint: { es: 'Poné el ventilador al lado del globo, debajo del techo, soplando hacia el cactus.', en: 'Put the fan next to the balloon, under the ceiling, blowing toward the cactus.', pt: 'Coloque o ventilador ao lado do balão, embaixo do teto, soprando na direção do cacto.' },
    concept: {
      title: { es: 'Las fuerzas empujan', en: 'Forces push', pt: 'As forças empurram' },
      text: { es: 'Una fuerza es un empujón o un tirón. El ventilador empuja el aire, y el aire empuja al globo. Sin una fuerza, el globo se quedaría quieto para siempre.', en: 'A force is a push or a pull. The fan pushes the air, and the air pushes the balloon. Without a force, the balloon would stay still forever.', pt: 'Uma força é um empurrão ou um puxão. O ventilador empurra o ar, e o ar empurra o balão. Sem uma força, o balão ficaria parado para sempre.' },
      home: { es: 'Soplá una pelotita de ping-pong sobre la mesa con un sorbete. ¿Podés guiarla por un camino?', en: 'Blow a ping-pong ball across the table with a straw. Can you steer it along a path?', pt: 'Sopre uma bolinha de pingue-pongue pela mesa com um canudo. Você consegue guiar ela por um caminho?' },
    },
    solution: [{ t: 'fan', x: 280, y: 270 }],
  },
  {
    id: 'w3-3', world: 3,
    title: { es: 'La cinta del súper', en: 'Checkout belt', pt: 'A esteira do mercado' },
    intro: { es: 'Esta caja cae justo en el lugar equivocado. ¿Quién la lleva hasta la canasta?', en: 'This crate falls in exactly the wrong place. Who will carry it to the basket?', pt: 'Esta caixa cai bem no lugar errado. Quem vai levar ela até a cesta?' },
    goals: [{ type: 'inBasket', target: 'crate' }],
    parts: [{ t: 'crate', x: 220, y: 100 }, { t: 'wall', x: 480, y: 670, w: 200, a: 90, lock: true }, { ...B, x: 760, y: 738 }, S(220, 290), S(660, 445)],
    inventory: { conveyor: 1 },
    hint: { es: 'Poné la cinta debajo de la caja: la va a llevar hacia la derecha y la va a dejar caer en la canasta.', en: 'Put the belt under the crate: it will carry it right and drop it into the basket.', pt: 'Coloque a esteira embaixo da caixa: ela vai levar a caixa para a direita e deixar cair na cesta.' },
    concept: {
      title: { es: 'El rozamiento también ayuda', en: 'Friction helps too', pt: 'O atrito também ajuda' },
      text: { es: 'El rozamiento no solo frena: también agarra. La cinta se mueve y, gracias al rozamiento, arrastra la caja con ella. Lo mismo pasa con tus zapatillas cuando caminás.', en: 'Friction doesn’t only slow things down, it also grips. The belt moves and, thanks to friction, drags the crate along. Your shoes work the same way when you walk.', pt: 'O atrito não só freia: ele também segura. A esteira se move e, graças ao atrito, arrasta a caixa junto. O mesmo acontece com os seus tênis quando você anda.' },
      home: { es: 'Poné un juguete sobre una hoja de papel y tirá de la hoja despacio. ¿Qué hace el juguete? ¿Y si tirás muy rápido?', en: 'Put a toy on a sheet of paper and pull the sheet slowly. What does the toy do? And if you pull really fast?', pt: 'Coloque um brinquedo em cima de uma folha de papel e puxe a folha devagar. O que o brinquedo faz? E se você puxar bem rápido?' },
    },
    solution: [{ t: 'conveyor', x: 400, y: 380, w: 400 }],
  },
  {
    id: 'w3-4', world: 3,
    title: { es: 'Atracción magnética', en: 'Magnetic pull', pt: 'Atração magnética' },
    intro: { es: 'La bola de acero cae derechito… ¡pero la canasta está al costado! ¿Se te ocurre algo que tire sin tocar?', en: 'The steel ball falls straight down… but the basket is off to the side! Can you think of something that pulls without touching?', pt: 'A bola de aço cai retinho… mas a cesta está do lado! Você consegue pensar em alguma coisa que puxa sem tocar?' },
    goals: [{ type: 'inBasket', target: 'steelball' }],
    parts: [{ t: 'steelball', x: 360, y: 80 }, { t: 'wall', x: 600, y: 660, w: 220, a: 90, lock: true }, { ...B, x: 820, y: 738 }, S(360, 300), S(560, 420)],
    inventory: { magnet: 1, plank: 1 },
    hint: { es: 'El imán atrae al acero aunque no lo toque. Una rampa puede ayudar a que la bola llegue hasta el imán.', en: 'The magnet pulls steel even without touching it. A ramp can help the ball reach the magnet.', pt: 'O ímã atrai o aço mesmo sem tocar nele. Uma rampa pode ajudar a bola a chegar até o ímã.' },
    concept: {
      title: { es: 'Fuerzas a distancia', en: 'Forces at a distance', pt: 'Forças a distância' },
      text: { es: 'La mayoría de las fuerzas necesitan tocar para empujar. Pero el imán y la gravedad tiran desde lejos, ¡sin tocar! El imán solo atrae a ciertos metales, como el hierro y el acero.', en: 'Most forces only push when things touch. But magnets and gravity pull from far away, without touching! A magnet only attracts some metals, like iron and steel.', pt: 'A maioria das forças precisa tocar para empurrar. Mas o ímã e a gravidade puxam de longe, sem tocar! O ímã só atrai alguns metais, como o ferro e o aço.' },
      home: { es: 'Con un imán de la heladera, probá qué cosas de la casa atrae: una cuchara, una moneda, papel de aluminio…', en: 'With a fridge magnet, test what it attracts at home: a spoon, a coin, aluminum foil…', pt: 'Com um ímã de geladeira, teste quais coisas da casa ele atrai: uma colher, uma moeda, papel-alumínio…' },
    },
    solution: [{ t: 'plank', x: 400, y: 320, a: 30, w: 200 }, { t: 'magnet', x: 540, y: 240, a: 180 }],
  },
  {
    id: 'w3-5', world: 3,
    title: { es: 'El interruptor del viento', en: 'The wind switch', pt: 'O interruptor do vento' },
    intro: { es: '¡Piezas nuevas! La pila da electricidad, los cables la llevan, y el interruptor la deja pasar cuando algo empuja su palanca. Ese ventilador está apagado… ¿quién empuja la palanca?', en: 'New parts! The battery makes electricity, cables carry it, and the switch lets it through when something pushes its lever. That fan is off… who will push the lever?', pt: 'Peças novas! A pilha dá eletricidade, os fios levam essa eletricidade, e o interruptor deixa ela passar quando alguma coisa empurra a alavanca dele. Aquele ventilador está desligado… quem vai empurrar a alavanca?' },
    goals: [{ type: 'popBalloons' }],
    parts: [
      { t: 'balloon', x: 520, y: 330 }, { t: 'plank', x: 760, y: 260, w: 760, lock: true },
      { t: 'fan', x: 430, y: 330, off: true, lock: true }, { t: 'cactus', x: 1020, y: 300, a: 180, lock: true },
      { t: 'switch', x: 900, y: 756, lock: true }, { t: 'battery', x: 1080, y: 755, lock: true },
      { t: 'cable', x: 1060, y: 755, x2: 900, y2: 750, lock: true }, { t: 'cable', x: 900, y: 750, x2: 430, y2: 340, lock: true },
      { t: 'ball', x: 120, y: 80 }, S(410, 450), S(760, 640),
    ],
    inventory: { plank: 2, trampoline: 1 },
    hint: { es: 'Con las dos tablas hacé una bajada en escalones, las dos inclinadas hacia la derecha, para que la pelota llegue hasta la palanca del interruptor. Así la corriente de la pila llega al ventilador.', en: 'Use the two planks to make a stepped slope, both tilted down to the right, so the ball reaches the switch’s lever. Then the battery’s current reaches the fan.', pt: 'Com as duas tábuas, faça uma descida em degraus, as duas inclinadas para a direita, para a bola chegar até a alavanca do interruptor. Assim a corrente da pilha chega ao ventilador.' },
    concept: {
      title: { es: 'Circuitos y energía eléctrica', en: 'Circuits and electricity', pt: 'Circuitos e energia elétrica' },
      text: { es: 'La electricidad necesita un camino cerrado, un circuito: de la pila, por los cables, hasta el ventilador. El interruptor es una puerta en ese camino: cuando la pelota empuja la palanca, la puerta se cierra y la corriente pasa. Así una cosa chiquita puede provocar algo grande. ¡Como la tecla de la luz de tu casa!', en: 'Electricity needs a closed path, a circuit: from the battery, along the cables, to the fan. The switch is a gate on that path: when the ball pushes the lever, the gate closes and the current flows. That way something tiny can cause something big. Like the light switch in your home!', pt: 'A eletricidade precisa de um caminho fechado, um circuito: da pilha, pelos fios, até o ventilador. O interruptor é uma porta nesse caminho: quando a bola empurra a alavanca, a porta se fecha e a corrente passa. Assim uma coisa pequenininha pode causar algo grande. Igual ao interruptor de luz da sua casa!' },
      home: { es: 'Buscá en tu casa tres aparatos que se prendan con un botón o una tecla. ¿Qué pasa adentro cuando lo apretás?', en: 'Find three things at home that turn on with a button or a switch. What happens inside when you press it?', pt: 'Procure na sua casa três aparelhos que ligam com um botão ou uma tecla. O que acontece lá dentro quando você aperta?' },
    },
    solution: [{ t: 'plank', x: 260, y: 400, a: 30, w: 360 }, { t: 'plank', x: 480, y: 600, a: 15, w: 320 }],
  },
];

export const BASE_W3_BRIEFS: Record<string, Brief> = {
  'w3-1': {
    idea: { es: 'El aire empuja hacia arriba a lo que es más liviano que él. Por eso el globo sube.', en: 'Air pushes up on anything lighter than it. That’s why the balloon rises.', pt: 'O ar empurra para cima o que é mais leve que ele. Por isso o balão sobe.' },
    ask: { es: 'Cuando el globo toque la tabla, ¿hacia qué lado se va a ir?', en: 'When the balloon touches the plank, which way will it go?', pt: 'Quando o balão tocar a tábua, para que lado ele vai?' },
    fact: { es: 'Los globos aerostáticos usan aire caliente en vez de helio: el aire caliente es más liviano que el frío.', en: 'Hot-air balloons use hot air instead of helium: hot air is lighter than cold air.', pt: 'Os balões de ar quente usam ar quente em vez de hélio: o ar quente é mais leve que o frio.' },
    diff: 1,
  },
  'w3-2': {
    idea: { es: 'Una fuerza es un empujón o un tirón. Sin fuerza, las cosas no cambian su movimiento.', en: 'A force is a push or a pull. Without a force, things don’t change how they move.', pt: 'Uma força é um empurrão ou um puxão. Sem força, as coisas não mudam o seu movimento.' },
    ask: { es: '¿Dónde tiene que estar el viento para empujar el globo?', en: 'Where does the wind need to be to push the balloon?', pt: 'Onde o vento tem que estar para empurrar o balão?' },
    fact: { es: 'Los veleros pueden avanzar contra el viento usando la forma de la vela. ¡El aire empuja de maneras sorprendentes!', en: 'Sailboats can move against the wind thanks to the shape of the sail. Air pushes in surprising ways!', pt: 'Os veleiros conseguem avançar contra o vento usando o formato da vela. O ar empurra de jeitos surpreendentes!' },
    diff: 2,
  },
  'w3-3': {
    idea: { es: 'El rozamiento también agarra: así una cinta puede arrastrar lo que tiene encima.', en: 'Friction also grips: that’s how a belt drags whatever sits on it.', pt: 'O atrito também segura: é assim que uma esteira arrasta o que está em cima dela.' },
    ask: { es: '¿Qué tan larga tiene que ser la cinta para pasar el muro?', en: 'How long does the belt need to be to get past the wall?', pt: 'Qual tem que ser o comprimento da esteira para passar o muro?' },
    fact: { es: 'Los aeropuertos tienen cintas de kilómetros para mover valijas. ¡Algunas valijas viajan más que sus dueños dentro del edificio!', en: 'Airports have kilometers of belts to move suitcases. Some bags travel farther inside the building than their owners!', pt: 'Os aeroportos têm quilômetros de esteiras para levar malas. Algumas malas viajam mais dentro do prédio do que os próprios donos!' },
    diff: 1,
  },
  'w3-4': {
    idea: { es: 'El imán atrae al acero desde lejos, sin tocarlo. Cuanto más cerca, más fuerte.', en: 'A magnet pulls steel from afar, without touching. The closer, the stronger.', pt: 'O ímã atrai o aço de longe, sem tocar. Quanto mais perto, mais forte.' },
    ask: { es: '¿Qué pasa si ponés el imán muy lejos de la bola?', en: 'What happens if you put the magnet very far from the ball?', pt: 'O que acontece se você colocar o ímã muito longe da bola?' },
    fact: { es: 'La Tierra entera es un imán gigante. Por eso las brújulas siempre apuntan al norte.', en: 'The whole Earth is a giant magnet. That’s why compasses always point north.', pt: 'A Terra inteira é um ímã gigante. Por isso as bússolas sempre apontam para o norte.' },
    diff: 2,
  },
  'w3-5': {
    idea: { es: 'Un interruptor cierra un circuito: deja pasar la electricidad de la pila y enciende los aparatos.', en: 'A switch closes a circuit: it lets the battery’s electricity flow and turns devices on.', pt: 'Um interruptor fecha um circuito: deixa passar a eletricidade da pilha e liga os aparelhos.' },
    ask: { es: '¿Qué tiene que pasar primero para que el globo se mueva?', en: 'What has to happen first for the balloon to move?', pt: 'O que tem que acontecer primeiro para o balão se mover?' },
    fact: { es: 'La electricidad viaja por los cables casi a la velocidad de la luz: por eso la lámpara se prende apenas tocás la tecla.', en: 'Electrical signals travel through wires at nearly the speed of light: that’s why the lamp turns on the moment you flip the switch.', pt: 'O sinal elétrico viaja pelos fios quase na velocidade da luz: por isso a lâmpada acende assim que você aperta o interruptor.' },
    diff: 2,
  },
};

export const BASE_W3_CLUES: Record<string, [LStr, LStr, LStr]> = {
  // ======================================================== WORLD 3: the wind workshop (air, magnets, forces)
  'w3-1': [
    { es: 'Cuando arranque el invento, ¿el globo va a caer o va a subir?', en: 'When the invention starts, will the balloon fall or rise?', pt: 'Quando a invenção começar, o balão vai cair ou subir?' },
    { es: 'El aire empuja al globo para arriba. Cuando choque con la tabla inclinada, ¿para qué lado se va a escurrir?', en: 'Air pushes the balloon up. When it bumps the tilted plank, which way will it slide?', pt: 'O ar empurra o balão para cima. Quando ele bater na tábua inclinada, para que lado vai escorregar?' },
    { es: 'Seguí con el dedo el viaje del globo hasta donde se queda quieto. ¿Y si el cactus lo espera ahí… con las púas para el lado correcto?', en: 'Trace the balloon’s trip with your finger to where it stops. What if the cactus waited there… with its spikes facing the right way?', pt: 'Siga com o dedo a viagem do balão até onde ele para. E se o cacto estiver esperando ali… com os espinhos virados para o lado certo?' },
  ],
  'w3-2': [
    { es: 'El globo sube y queda pegado al techo. ¿Se va a mover solo hacia el cactus?', en: 'The balloon rises and sticks to the ceiling. Will it move to the cactus on its own?', pt: 'O balão sobe e fica grudado no teto. Ele vai se mover sozinho até o cacto?' },
    { es: 'Sin una fuerza, nada cambia su movimiento. ¿Qué cosa de tu caja puede empujar sin tocar?', en: 'Without a force, nothing changes how it moves. What in your toolbox can push without touching?', pt: 'Sem uma força, nada muda o seu movimento. Que coisa da sua caixa pode empurrar sem tocar?' },
    { es: 'El viento empuja para un solo lado. ¿De qué lado del globo tendría que soplar, y a qué altura?', en: 'Wind pushes one way only. Which side of the balloon should it blow from, and at what height?', pt: 'O vento empurra para um lado só. De que lado do balão ele deveria soprar, e em que altura?' },
  ],
  'w3-3': [
    { es: '¿Dónde va a caer la caja? ¿Y dónde está la canasta, del otro lado del muro?', en: 'Where will the crate land? And where is the basket, on the other side of the wall?', pt: 'Onde a caixa vai cair? E onde está a cesta, do outro lado do muro?' },
    { es: 'El rozamiento no solo frena: también agarra. ¿Qué pasa con algo apoyado sobre una superficie que se mueve?', en: 'Friction doesn’t only slow things: it also grips. What happens to something resting on a moving surface?', pt: 'O atrito não só freia: também segura. O que acontece com uma coisa apoiada numa superfície que se move?' },
    { es: '¿Y si la caja no cae al piso sino sobre algo que se mueve hacia la canasta? Fijate a qué altura la podrías atajar.', en: 'What if the crate didn’t land on the floor but on something moving toward the basket? Think about how high you could catch it.', pt: 'E se a caixa não caísse no chão, e sim em cima de algo que se move até a cesta? Pense em que altura você poderia pegar ela.' },
  ],
  'w3-4': [
    { es: 'La bola de acero cae derechito… ¿hacia qué lado tendría que desviarse para llegar a la canasta?', en: 'The steel ball drops straight down… which way does it need to swerve to reach the basket?', pt: 'A bola de aço cai retinho… para que lado ela teria que desviar para chegar na cesta?' },
    { es: 'El imán tira del acero sin tocarlo, y cuanto más cerca, más fuerte. ¿Qué pasa si está muy lejos de la bola?', en: 'The magnet pulls steel without touching, and the closer, the stronger. What happens if it’s very far from the ball?', pt: 'O ímã puxa o aço sem tocar, e quanto mais perto, mais forte. O que acontece se ele estiver muito longe da bola?' },
    { es: 'Probá primero acercar la bola hacia el muro con una rampa. Después pensá dónde el imán puede darle el último tirón.', en: 'First try moving the ball toward the wall with a ramp. Then think about where the magnet could give it the last tug.', pt: 'Primeiro tente aproximar a bola do muro com uma rampa. Depois pense onde o ímã pode dar o último puxão.' },
  ],
  'w3-5': [
    { es: 'El ventilador está apagado. ¿Qué tiene que pasar para que se prenda?', en: 'The fan is switched off. What has to happen for it to turn on?', pt: 'O ventilador está desligado. O que tem que acontecer para ele ligar?' },
    { es: 'Seguí los cables con el dedo: de la pila al interruptor, y del interruptor al ventilador. ¿Dónde está cortado el camino de la corriente?', en: 'Trace the cables with your finger: from the battery to the switch, and from the switch to the fan. Where is the current’s path broken?', pt: 'Siga os fios com o dedo: da pilha até o interruptor, e do interruptor até o ventilador. Onde o caminho da corrente está cortado?' },
    { es: 'La pelota está lejos de la palanca. Pensá un camino de rampas para llevarla… ¿te hacen falta todas las piezas de la caja?', en: 'The ball is far from the lever. Plan a path of ramps to get it there… do you need every part in the toolbox?', pt: 'A bola está longe da alavanca. Pense num caminho de rampas para levar ela até lá… você precisa de todas as peças da caixa?' },
  ],
};
