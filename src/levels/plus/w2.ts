import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// Extra levels for world 2 (ids w2-6 .. w2-8), using the newer mechanics.
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });

export const PLUS_W2_LEVELS: LevelData[] = [
  {
    id: 'w2-6', world: 2,
    title: { es: 'El resorte saltarín', en: 'The bouncy spring', pt: 'A mola saltitante' },
    intro: { es: '¡Pieza nueva, {n}! El resorte se aplasta cuando algo cae encima y después lo empuja para arriba con la misma energía. ¿Lo usamos para hacer sonar la campana?', en: 'New part, {n}! The spring squashes when something lands on it, then pushes it back up with the same energy. Shall we use it to ring the bell?', pt: 'Peça nova, {n}! A mola se achata quando algo cai em cima dela e depois empurra de volta para cima com a mesma energia. Vamos usar a mola para fazer o sino tocar?' },
    goals: [{ type: 'ringBell' }],
    parts: [
      { t: 'ball', x: 120, y: 90, lock: true }, { t: 'plank', x: 220, y: 170, a: 15, w: 280, lock: true },
      { t: 'bell', x: 800, y: 470, lock: true },
      S(500, 330), S(700, 540),
    ],
    inventory: { spring: 1 },
    hint: { es: 'Mirá con el rastro dónde pica la pelota la primera vez y poné el resorte justo ahí, en el piso.', en: 'Use trails to see where the ball first lands and put the spring right there, on the floor.', pt: 'Use o rastro para ver onde a bola quica pela primeira vez e coloque a mola bem ali, no chão.' },
    concept: {
      title: { es: 'El resorte guarda energía', en: 'A spring stores energy', pt: 'A mola guarda energia' },
      text: { es: 'Cuando la pelota cae, el resorte se aplasta y guarda la energía de la caída. Al estirarse de nuevo, se la devuelve y la manda para arriba. Pero nunca le da más de la que recibió: la pelota no sube más alto de donde salió.', en: 'When the ball lands, the spring squashes and stores the energy of the fall. As it stretches back, it gives that energy back and sends the ball up. But it never gives more than it got: the ball never rises higher than where it started.', pt: 'Quando a bola cai, a mola se achata e guarda a energia da queda. Ao se esticar de novo, ela devolve essa energia e manda a bola para cima. Mas nunca dá mais do que recebeu: a bola não sobe mais alto do que o lugar de onde saiu.' },
      home: { es: 'Sacale el resorte a una birome vieja (con permiso). Apretalo sobre la mesa y soltalo: ¿salta más alto si lo apretás más?', en: 'Take the spring out of an old pen (with permission). Press it on the table and let go: does it jump higher if you squeeze it more?', pt: 'Tire a mola de uma caneta velha (com permissão). Aperte a mola contra a mesa e solte: ela pula mais alto se você apertar mais?' },
    },
    solution: [{ t: 'spring', x: 640, y: 744 }],
  },
  {
    id: 'w2-7', world: 2,
    title: { es: 'Superrebote', en: 'Super bounce', pt: 'Superquique' },
    intro: { es: 'Esta pelota es superrebotadora: cada vez que pica, vuelve a subir casi hasta donde estaba. ¿Podés mandarla de un rebote a voltear los bolos del estante?', en: 'This ball is super bouncy: every time it lands, it goes back up almost to where it was. Can you send it to the pins on the shelf in a single bounce?', pt: 'Esta bola é superquicante: cada vez que quica, ela sobe de novo quase até onde estava. Você consegue mandar a bola, com um quique só, derrubar os pinos da prateleira?' },
    goals: [{ type: 'knockPins' }],
    parts: [
      { t: 'ball', x: 200, y: 100, bo: 2, lock: true },
      { t: 'wall', x: 800, y: 580, w: 280, lock: true },
      { t: 'pin', x: 720, y: 527, lock: true }, { t: 'pin', x: 760, y: 527, lock: true }, { t: 'pin', x: 800, y: 527, lock: true },
      S(400, 415), S(575, 424),
    ],
    inventory: { plank: 1 },
    hint: { es: 'Poné la tabla abajo de la pelota, cerca del piso, inclinada hacia los bolos. Si se pasa o no llega, cambiale la inclinación.', en: 'Put the plank under the ball, near the floor, tilted toward the pins. If it flies too far or falls short, change the tilt.', pt: 'Coloque a tábua embaixo da bola, perto do chão, inclinada na direção dos pinos. Se a bola passar direto ou não chegar, mude a inclinação.' },
    concept: {
      title: { es: 'Rebotar es devolver energía', en: 'Bouncing gives energy back', pt: 'Quicar é devolver energia' },
      text: { es: 'Al picar, la pelota se aplasta y guarda la energía de la caída; al recuperar su forma, se la devuelve. Una pelota superrebotadora devuelve casi toda, por eso sube casi hasta donde salió. Y si la superficie está inclinada, sale para el costado: con el mismo ángulo con que llegó.', en: 'When it lands, the ball squashes and stores the energy of the fall; as it springs back, it gives it back. A super bouncy ball returns almost all of it, so it rises almost to where it started. And if the surface is tilted, it shoots off sideways, at the same angle it arrived.', pt: 'Ao quicar, a bola se achata e guarda a energia da queda; quando volta ao formato normal, devolve essa energia. Uma bola superquicante devolve quase tudo, por isso sobe quase até onde saiu. E se a superfície estiver inclinada, ela sai para o lado, com o mesmo ângulo com que chegou.' },
      home: { es: 'Soltá distintas pelotas (de tenis, de goma, de trapo) desde la misma altura y marcá en la pared hasta dónde sube cada una.', en: 'Drop different balls (tennis, rubber, rag) from the same height and mark on the wall how high each one bounces back.', pt: 'Solte bolas diferentes (de tênis, de borracha, de pano) da mesma altura e marque na parede até onde cada uma sobe.' },
    },
    solution: [{ t: 'plank', x: 200, y: 660, a: 15, w: 200 }],
  },
  {
    id: 'w2-8', world: 2,
    title: { es: '¡Arreglá el invento! La campana de los saltos', en: 'Fix the invention! The bouncing bell', pt: 'Conserte a invenção! O sino dos pulos' },
    intro: { es: 'En este invento de la juguetería la pelota va saltando de trampolín en trampolín hasta la campana… pero falta un trampolín. ¿Dónde iba?', en: 'In this toy-shop invention the ball hops from trampoline to trampoline up to the bell… but one trampoline is missing. Where did it go?', pt: 'Nesta invenção da loja de brinquedos, a bola vai pulando de cama elástica em cama elástica até o sino… mas falta uma cama elástica. Onde ela ficava?' },
    goals: [{ type: 'ringBell' }],
    parts: [
      { t: 'steelball', x: 80, y: 50, lock: true }, { t: 'plank', x: 140, y: 130, a: 30, w: 200, lock: true },
      { t: 'plank', x: 380, y: 210, w: 240, lock: true }, { t: 'ball', x: 330, y: 179, lock: true },
      { t: 'basket', x: 770, y: 738, lock: true }, { t: 'bell', x: 1100, y: 220, lock: true },
      S(840, 600), S(1000, 380),
    ],
    inventory: { trampoline: 1, spring: 1 },
    hint: { es: 'Poné el trampolín derechito en el piso, a la derecha de la canasta, justo donde cae la pelota de goma.', en: 'Put the trampoline flat on the floor, to the right of the basket, right where the rubber ball lands.', pt: 'Coloque a cama elástica retinha no chão, à direita da cesta, bem onde a bola de borracha cai.' },
    concept: {
      title: { es: 'La energía pasa de mano en mano', en: 'Energy is passed along', pt: 'A energia passa de mão em mão' },
      text: { es: 'La bola de acero baja y gana velocidad (energía de altura que se vuelve movimiento). Al chocar, le pasa gran parte de ese movimiento a la pelota de goma, que es más liviana y sale disparada. El trampolín recibe la caída y la devuelve para arriba, hasta la campana. ¡Una cadena de energía!', en: 'The steel ball rolls down and speeds up (height energy turning into motion). When it hits, it passes much of that motion to the lighter rubber ball, which shoots off. The trampoline catches the fall and sends it back up, all the way to the bell. A chain of energy!', pt: 'A bola de aço desce e ganha velocidade (energia de altura que vira movimento). Quando bate, ela passa boa parte desse movimento para a bola de borracha, que é mais leve e sai disparada. A cama elástica recebe a queda e devolve para cima, até o sino. Uma corrente de energia!' },
      home: { es: 'Poné una bolita quieta en la mesa y hacé rodar otra contra ella. Probá con una bolita más grande y pesada: ¿cuál sale más rápido?', en: 'Put a marble still on the table and roll another one into it. Try with a bigger, heavier marble: which one shoots off faster?', pt: 'Coloque uma bolinha parada na mesa e faça outra rolar contra ela. Teste com uma bolinha maior e mais pesada: qual sai mais rápido?' },
    },
    solution: [{ t: 'trampoline', x: 900, y: 740 }],
  },
];

export const PLUS_W2_BRIEFS: Record<string, Brief> = {
  'w2-6': {
    idea: { es: 'Un resorte aplastado guarda energía y la devuelve cuando se estira.', en: 'A squashed spring stores energy and gives it back as it stretches.', pt: 'Uma mola achatada guarda energia e devolve quando se estica.' },
    ask: { es: 'Si la pelota cae sobre el resorte, ¿va a subir más alto, igual o menos que si cae en el piso?', en: 'If the ball lands on the spring, will it bounce higher, the same, or lower than on the floor?', pt: 'Se a bola cair em cima da mola, ela vai subir mais alto, igual ou menos do que se cair no chão?' },
    fact: { es: 'Los colchones, las camas elásticas y hasta los relojes a cuerda funcionan con resortes que guardan energía.', en: 'Mattresses, trampolines and even wind-up clocks work with springs that store energy.', pt: 'Os colchões, as camas elásticas e até os relógios de corda funcionam com molas que guardam energia.' },
    diff: 1,
  },
  'w2-7': {
    idea: { es: 'Rebota con el mismo ángulo con que llega: inclinando la tabla elegís hacia dónde sale.', en: 'It bounces off at the angle it arrives: tilting the plank chooses where it goes.', pt: 'A bola quica com o mesmo ângulo com que chega: inclinando a tábua, você escolhe para onde ela vai.' },
    ask: { es: 'Si la tabla está muy acostada, ¿la pelota sale más para arriba o más para el costado?', en: 'If the plank is almost flat, does the ball shoot off more upward or more sideways?', pt: 'Se a tábua estiver quase deitada, a bola sai mais para cima ou mais para o lado?' },
    fact: { es: 'Las pelotitas superrebotadoras se inventaron en 1965 con una goma especial muy apretada. ¡Tiradas fuerte contra el piso, pueden rebotar más alto que una casa!', en: 'Super bouncy balls were invented in 1965 from a special tightly-packed rubber. Thrown hard at the ground, one can bounce higher than a house!', pt: 'As bolinhas superquicantes foram inventadas em 1965, com uma borracha especial bem compactada. Jogadas com força no chão, elas podem quicar mais alto que uma casa!' },
    diff: 1,
  },
  'w2-8': {
    idea: { es: 'La energía pasa de una cosa a otra: del acero a la goma, de la goma al trampolín, del trampolín a la campana.', en: 'Energy passes from one thing to the next: steel to rubber, rubber to trampoline, trampoline to bell.', pt: 'A energia passa de uma coisa para outra: do aço para a borracha, da borracha para a cama elástica, da cama elástica para o sino.' },
    ask: { es: 'Cuando la bola de acero choque a la pelota de goma, ¿quién va a salir más rápido?', en: 'When the steel ball hits the rubber ball, which one will shoot off faster?', pt: 'Quando a bola de aço bater na bola de borracha, qual vai sair mais rápido?' },
    fact: { es: 'En el juego del péndulo de Newton, las bolitas se pasan el golpe de una a otra: la del medio casi no se mueve, ¡pero la energía la atraviesa!', en: 'In a Newton’s cradle, the balls pass the hit from one to the next: the middle ones barely move, but the energy travels through them!', pt: 'No pêndulo de Newton, as bolinhas passam a batida de uma para a outra: as do meio quase não se mexem, mas a energia atravessa todas elas!' },
    diff: 2,
  },
};

export const PLUS_W2_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w2-6': [
    { es: 'Fijate hasta dónde sube la pelota cuando pica en el piso. ¿Llega a la campana?', en: 'Look how high the ball goes when it bounces on the floor. Does it reach the bell?', pt: 'Repare até onde a bola sobe quando quica no chão. Ela chega ao sino?' },
    { es: 'El piso casi no devuelve la energía de la caída. ¿Qué pieza la guarda y la devuelve mejor?', en: 'The floor hardly gives back the energy of the fall. Which part stores it and gives it back better?', pt: 'O chão quase não devolve a energia da queda. Que peça guarda essa energia e devolve melhor?' },
    { es: 'El resorte sirve si la pelota cae justo encima. ¿Dónde toca el piso por primera vez?', en: 'The spring only helps if the ball lands right on it. Where does it first touch the floor?', pt: 'A mola só ajuda se a bola cair bem em cima dela. Onde a bola toca o chão pela primeira vez?' },
  ],
  'w2-7': [
    { es: 'Mirá cómo rebota la pelota en el piso sin ayuda. ¿Para qué lado sale?', en: 'Watch how the ball bounces on the floor with no help. Which way does it go?', pt: 'Veja como a bola quica no chão sem ajuda. Para que lado ela vai?' },
    { es: 'Una superficie inclinada manda el rebote para el costado. ¿Cuánto tiene que estar inclinada para llegar al estante?', en: 'A tilted surface sends the bounce sideways. How much does it need to tilt to reach the shelf?', pt: 'Uma superfície inclinada manda o quique para o lado. Quanto ela precisa estar inclinada para a bola chegar à prateleira?' },
    { es: 'Prendé el rastro y mirá la curva del rebote. Si se pasa por arriba, ¿subís o bajás la tabla?', en: 'Turn on trails and watch the bounce’s curve. If it flies over, do you move the plank up or down?', pt: 'Ligue o rastro e veja a curva do quique. Se a bola passar por cima, você sobe ou desce a tábua?' },
  ],
  'w2-8': [
    { es: 'Mirá el invento andando sin tocar nada. ¿Dónde se corta la cadena?', en: 'Watch the invention run without touching anything. Where does the chain break?', pt: 'Veja a invenção funcionando sem mexer em nada. Onde a corrente se rompe?' },
    { es: 'La campana está muy alta. ¿Qué pieza puede devolver la caída de la pelota para arriba?', en: 'The bell is very high. Which part can send the ball’s fall back upward?', pt: 'O sino está bem alto. Que peça pode mandar a queda da bola de volta para cima?' },
    { es: 'Probá las dos piezas que tenés, de a una. ¿Cuál manda la pelota más alto?', en: 'Try the two parts you have, one at a time. Which one sends the ball higher?', pt: 'Teste as duas peças que você tem, uma de cada vez. Qual manda a bola mais alto?' },
  ],
};

/** Play order of world 2 (all its level ids, first to last). Reordering or remodelling existing levels is a big change: bump CONTENT_VERSION in src/storage.ts. */
export const ORDER_W2: string[] = ['w2-1', 'w2-6', 'w2-7', 'w2-8', 'w2-2', 'w2-4', 'w2-3', 'w2-5'];
