import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// Extra levels for world 1 (ids w1-6 .. w1-8), using the newer mechanics.
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });

export const PLUS_W1_LEVELS: LevelData[] = [
  {
    id: 'w1-6', world: 1,
    title: { es: 'El hueso de Tornillo', en: 'Tornillo’s bone', pt: 'O osso do Tornillo' },
    intro: { es: '¡Te presento a Tornillo, {n}! Es un perrito que camina solito hasta su hueso apenas lo ve. Pero desde su repisa, el camino tiene un paredón…', en: 'Meet Tornillo, {n}! He’s a puppy who walks to his bone all by himself as soon as he sees it. But from his ledge, there’s a big wall in the way…', pt: 'Este é o Tornillo, {n}! Ele é um cachorrinho que vai andando sozinho até o osso assim que o vê. Mas, lá da plataforma dele, tem um paredão no caminho…' },
    goals: [{ type: 'happy', who: 'puppy' }],
    parts: [
      { t: 'puppy', x: 120, y: 418, lock: true }, { t: 'wall', x: 200, y: 460, w: 400, lock: true },
      { t: 'wall', x: 560, y: 672, w: 200, a: 90, lock: true }, { t: 'bone', x: 1000, y: 760, lock: true },
      S(520, 500), S(760, 640),
    ],
    inventory: { plank: 1 },
    hint: { es: 'Poné la tabla larga inclinada desde el borde de la repisa, bajando hacia la derecha y pasando por arriba del paredón.', en: 'Put the long plank at a slant from the edge of the ledge, sloping down to the right and passing over the big wall.', pt: 'Coloque a tábua comprida inclinada a partir da beirada da plataforma, descendo para a direita e passando por cima do paredão.' },
    concept: {
      title: { es: 'El plano inclinado', en: 'The inclined plane', pt: 'O plano inclinado' },
      text: { es: 'Saltar desde muy alto es peligroso, pero una rampa deja bajar de a poquito: la gravedad sigue tirando para abajo, y la rampa reparte esa caída a lo largo del camino. ¡Por eso hay rampas en las veredas y en los edificios!', en: 'Jumping from high up is risky, but a ramp lets you go down little by little: gravity still pulls down, and the ramp spreads that fall along the way. That’s why sidewalks and buildings have ramps!', pt: 'Pular de muito alto é perigoso, mas uma rampa deixa você descer aos pouquinhos: a gravidade continua puxando para baixo, e a rampa espalha essa queda ao longo do caminho. É por isso que existem rampas nas calçadas e nos prédios!' },
      home: { es: 'Apoyá un libro en una pila de otros libros para hacer una rampa y hacé bajar un autito. Después probá soltarlo desde la misma altura sin rampa. ¿Cuál llega más suave?', en: 'Lean a book on a stack of books to make a ramp and let a toy car roll down. Then drop it from the same height without the ramp. Which one lands more gently?', pt: 'Apoie um livro numa pilha de outros livros para fazer uma rampa e deixe um carrinho descer. Depois solte o carrinho da mesma altura, sem a rampa. Qual chega mais suave?' },
    },
    solution: [{ t: 'plank', x: 620, y: 572, a: 30, w: 480 }],
  },
  {
    id: 'w1-7', world: 1,
    title: { es: '¡Arreglá el invento! La pista de la campana', en: 'Fix the invention! The bell run', pt: 'Conserte a invenção! A pista do sino' },
    intro: { es: 'Esta pista de canicas termina en la campana. Pero se cayó una rampa… ¿dónde iba?', en: 'This marble run ends at the bell. But one ramp fell off… where did it go?', pt: 'Esta pista de bolinhas de gude termina no sino. Mas uma rampa caiu… onde ela ficava?' },
    goals: [{ type: 'ringBell' }],
    parts: [
      { t: 'ball', x: 150, y: 100, lock: true },
      { t: 'plank', x: 300, y: 200, a: 15, w: 360, lock: true },
      { t: 'plank', x: 640, y: 360, a: 345, w: 360, lock: true },
      { t: 'wall', x: 250, y: 540, w: 200, a: 90, lock: true }, { t: 'bell', x: 890, y: 615, lock: true },
      S(470, 500), S(720, 566),
    ],
    inventory: { plank: 1 },
    hint: { es: 'Falta una rampa debajo de la punta izquierda de la segunda tabla, bajando hacia la derecha, hacia la campana.', en: 'A ramp is missing under the left end of the second plank, sloping down to the right, toward the bell.', pt: 'Falta uma rampa embaixo da ponta esquerda da segunda tábua, descendo para a direita, em direção ao sino.' },
    concept: {
      title: { es: 'Cadena de rampas', en: 'A chain of ramps', pt: 'Corrente de rampas' },
      text: { es: 'Cada rampa cambia la dirección de la pelota, pero quien la mueve siempre es la gravedad. Al bajar, la pelota gana velocidad; por eso al final golpea la campana con fuerza y la hace sonar.', en: 'Each ramp changes the ball’s direction, but gravity is always what moves it. Going down, the ball picks up speed; that’s why at the end it hits the bell hard and makes it ring.', pt: 'Cada rampa muda a direção da bola, mas quem faz a bola andar é sempre a gravidade. Descendo, a bola ganha velocidade; por isso, no final, ela bate forte no sino e faz ele tocar.' },
      home: { es: 'Armá una pista con tubos de cartón pegados en una pared y poné una tapa de olla al final. ¿Desde qué altura tiene que salir la bolita para que suene?', en: 'Build a run with cardboard tubes taped to a wall and put a pot lid at the end. How high does the marble need to start to make it ring?', pt: 'Monte uma pista com tubos de papelão colados numa parede e coloque uma tampa de panela no final. De que altura a bolinha precisa sair para fazer a tampa tocar?' },
    },
    solution: [{ t: 'plank', x: 512, y: 540, a: 15, w: 480 }],
  },
  {
    id: 'w1-8', world: 1,
    title: { es: 'Rueda o se arrastra', en: 'Roll or slide', pt: 'Rola ou arrasta' },
    intro: { es: 'Una pelota y una caja van a bajar por la misma rampa. La caja tiene que quedarse quieta en la zona ⭐ y la pelota tiene que llegar a la campana. ¿Una sola tabla alcanza?', en: 'A ball and a crate will go down the same ramp. The crate has to stop in the ⭐ zone and the ball has to reach the bell. Is one plank enough?', pt: 'Uma bola e uma caixa vão descer pela mesma rampa. A caixa tem que parar na zona ⭐ e a bola tem que chegar ao sino. Uma tábua só basta?' },
    goals: [{ type: 'reachZone', target: 'crate' }, { type: 'ringBell' }],
    parts: [
      { t: 'crate', x: 170, y: 150, lock: true }, { t: 'ball', x: 300, y: 150, lock: true },
      { t: 'zone', x: 580, y: 688, w: 240, lock: true }, { t: 'bell', x: 1180, y: 728, lock: true },
      S(505, 498), S(850, 712),
    ],
    inventory: { plank: 1 },
    hint: { es: 'Poné la tabla debajo de las dos, bien inclinada hacia la derecha (como 30°). La caja se frena sola en el piso; la pelota sigue rodando.', en: 'Put the plank under both of them, sloping well down to the right (about 30°). The crate stops by itself on the floor; the ball keeps rolling.', pt: 'Coloque a tábua embaixo das duas, bem inclinada para a direita (uns 30°). A caixa freia sozinha no chão; a bola continua rolando.' },
    concept: {
      title: { es: 'Rodar contra arrastrar', en: 'Rolling vs sliding', pt: 'Rolar ou arrastar' },
      text: { es: 'La caja se arrastra: su panza frota contra el piso y el rozamiento le va robando velocidad hasta frenarla. La pelota rueda: casi no frota, así que sigue y sigue. ¡Por eso inventamos las ruedas!', en: 'The crate slides: its bottom rubs on the floor and friction keeps stealing its speed until it stops. The ball rolls: it barely rubs, so it keeps going and going. That’s why we invented wheels!', pt: 'A caixa se arrasta: a barriga dela esfrega no chão e o atrito vai roubando velocidade até ela parar. A bola rola: quase não esfrega, então continua e continua. Foi por isso que inventamos as rodas!' },
      home: { es: 'Empujá suavecito una caja de zapatos y después una lata acostada, con la misma fuerza. ¿Cuál llega más lejos?', en: 'Give a shoebox a gentle push, then a can lying on its side, with the same force. Which one goes farther?', pt: 'Empurre de leve uma caixa de sapatos e depois uma lata deitada, com a mesma força. Qual vai mais longe?' },
    },
    solution: [{ t: 'plank', x: 300, y: 440, a: 30, w: 360 }],
  },
];

export const PLUS_W1_BRIEFS: Record<string, Brief> = {
  'w1-6': {
    idea: { es: 'Una rampa es un camino en bajada: la gravedad sigue tirando, pero se baja de a poco.', en: 'A ramp is a downhill path: gravity still pulls, but you go down a little at a time.', pt: 'Uma rampa é um caminho em descida: a gravidade continua puxando, mas você desce aos poucos.' },
    ask: { es: 'Si Tornillo salta de la repisa, ¿dónde cae? ¿Y si baja por una rampa?', en: 'If Tornillo jumps off the ledge, where does he land? And if he walks down a ramp?', pt: 'Se o Tornillo pular da plataforma, onde ele cai? E se ele descer por uma rampa?' },
    fact: { es: 'Los antiguos egipcios habrían usado rampas larguísimas para subir las piedras de las pirámides. ¡Una rampa hace más fácil subir y bajar cosas pesadas!', en: 'The ancient Egyptians probably used very long ramps to haul the stones of the pyramids. A ramp makes it easier to move heavy things up and down!', pt: 'Os antigos egípcios provavelmente usaram rampas compridíssimas para levar as pedras das pirâmides lá para cima. Uma rampa facilita subir e descer coisas pesadas!' },
    diff: 1,
  },
  'w1-7': {
    idea: { es: 'En una pista, cada rampa le pasa la pelota a la siguiente. Si falta una, se corta la cadena.', en: 'On a run, each ramp hands the ball to the next one. If one is missing, the chain breaks.', pt: 'Numa pista, cada rampa passa a bola para a seguinte. Se faltar uma, a corrente se rompe.' },
    ask: { es: 'Mirá la pista sin la rampa que falta: ¿dónde va a caer la pelota?', en: 'Look at the run without the missing ramp: where will the ball fall?', pt: 'Olhe a pista sem a rampa que falta: onde a bola vai cair?' },
    fact: { es: 'Hay pistas de canicas gigantes en museos de ciencia, con cientos de rampas, campanas y xilofones. ¡Todas funcionan solo con gravedad!', en: 'Science museums have giant marble runs with hundreds of ramps, bells and xylophones. They all run on gravity alone!', pt: 'Tem pistas de bolinhas de gude gigantes em museus de ciências, com centenas de rampas, sinos e xilofones. Todas funcionam só com a gravidade!' },
    diff: 2,
  },
  'w1-8': {
    idea: { es: 'Lo que rueda casi no se frena; lo que se arrastra, el rozamiento lo frena enseguida.', en: 'Rolling things barely slow down; sliding things get stopped quickly by friction.', pt: 'O que rola quase não freia; o que se arrasta logo é freado pelo atrito.' },
    ask: { es: 'Por la misma rampa, ¿quién llega más lejos: la pelota o la caja?', en: 'Down the same ramp, which goes farther: the ball or the crate?', pt: 'Pela mesma rampa, quem vai mais longe: a bola ou a caixa?' },
    fact: { es: 'La rueda se inventó hace unos 5.500 años. Antes, para mover piedras pesadas, la gente las arrastraba o las ponía sobre troncos que rodaban.', en: 'The wheel was invented about 5,500 years ago. Before that, people dragged heavy stones or rolled them on logs.', pt: 'A roda foi inventada há uns 5.500 anos. Antes, para mover pedras pesadas, as pessoas arrastavam as pedras ou colocavam em cima de troncos que rolavam.' },
    diff: 2,
  },
};

export const PLUS_W1_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w1-6': [
    { es: 'Tornillo ya ve su hueso. ¿Qué le pasa si camina derecho hasta el borde de la repisa?', en: 'Tornillo can already see his bone. What happens if he walks straight to the edge of the ledge?', pt: 'O Tornillo já está vendo o osso. O que acontece se ele andar reto até a beirada da plataforma?' },
    { es: 'Tornillo no puede saltar paredes. ¿Cómo podría bajar sin caer justo delante del paredón?', en: 'Tornillo can’t jump over walls. How could he get down without landing right in front of the big wall?', pt: 'O Tornillo não consegue pular paredes. Como ele poderia descer sem cair bem na frente do paredão?' },
    { es: 'Pensá en un tobogán que arranca en la repisa. ¿Dónde tendría que terminar?', en: 'Think of a slide that starts at the ledge. Where should it end?', pt: 'Pense num escorregador que começa na plataforma. Onde ele teria que terminar?' },
  ],
  'w1-7': [
    { es: 'Seguí con el dedo el camino de la pelota. ¿En qué momento deja de haber pista?', en: 'Trace the ball’s path with your finger. At what moment does the track run out?', pt: 'Siga com o dedo o caminho da bola. Em que momento a pista acaba?' },
    { es: 'Cada rampa cambia la dirección: derecha, izquierda… ¿para qué lado tendría que ir la que falta?', en: 'Each ramp changes the direction: right, left… which way should the missing one go?', pt: 'Cada rampa muda a direção: direita, esquerda… para que lado teria que ir a que falta?' },
    { es: 'Probá sin la tabla y mirá con el rastro dónde cae la pelota. Ahí empieza el trabajo.', en: 'Try it without the plank and use trails to see where the ball falls. That’s where the job starts.', pt: 'Teste sem a tábua e use o rastro para ver onde a bola cai. É ali que o trabalho começa.' },
  ],
  'w1-8': [
    { es: 'Mirá dónde está la zona ⭐ y dónde está la campana. ¿Cuál queda más lejos?', en: 'Look where the ⭐ zone is and where the bell is. Which one is farther away?', pt: 'Veja onde fica a zona ⭐ e onde fica o sino. Qual está mais longe?' },
    { es: 'La caja se arrastra y la pelota rueda. ¿Cuál de las dos frena antes en el piso?', en: 'The crate slides and the ball rolls. Which one stops sooner on the floor?', pt: 'A caixa se arrasta e a bola rola. Qual das duas freia antes no chão?' },
    { es: 'Una sola tabla tiene que atajar a las dos al caer. ¿Qué tan larga y qué tan inclinada?', en: 'A single plank has to catch both of them as they fall. How long and how steep?', pt: 'Uma tábua só tem que aparar as duas na queda. De que tamanho e com que inclinação?' },
  ],
};

/** Play order of world 1 (all its level ids, first to last). Reordering or remodelling existing levels is a big change: bump CONTENT_VERSION in src/storage.ts. */
export const ORDER_W1: string[] = ['w1-1', 'w1-4', 'w1-6', 'w1-5', 'w1-7', 'w1-8', 'w1-2', 'w1-3'];
