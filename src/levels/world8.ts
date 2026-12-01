import type { LStr, LevelData } from '../core/types';
import type { Brief } from './briefs';

// World 8 levels. Designed and verified with the headless simulation (see tests/levels.test.ts).
// Story: Chispa and the player go down the crystal mine looking for the Singing Crystal,
// the quartz that keeps the rhythm of the town clock. Every level is a long chain of energy.
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });

export const WORLD8_LEVELS: LevelData[] = [
  {
    id: 'w8-1', world: 8,
    title: { es: 'Luces de la mina', en: 'Mine lights', pt: 'Luzes da mina' },
    intro: { es: '¡Bajamos a la mina, {n}! Buscamos el Cristal Cantor, pero acá está todo oscuro. Si la pelota llega a los dominós de la repisa, el botón prende la luz… y algo más.', en: 'Down into the mine, {n}! We’re looking for the Singing Crystal, but it’s pitch dark in here. If the ball reaches the dominoes on the ledge, the button turns on the light… and something else.', pt: 'Vamos descer na mina, {n}! Estamos procurando o Cristal Cantor, mas aqui está tudo escuro. Se a bola chegar aos dominós da prateleira, o botão acende a luz… e mais alguma coisa.' },
    goals: [{ type: 'popBalloons' }, { type: 'lampOn' }],
    parts: [
      { t: 'ball', x: 100, y: 300 },
      { t: 'wall', x: 800, y: 420, w: 640, lock: true }, ...[800, 850, 900, 950, 1000].map((x) => ({ t: 'domino' as const, x, y: 365, lock: true })), { t: 'button', x: 1080, y: 387, lock: true },
      { t: 'plank', x: 940, y: 600, w: 480, lock: true }, { t: 'fan', x: 750, y: 690, off: true, lock: true }, { t: 'balloon', x: 860, y: 700 }, { t: 'cactus', x: 1130, y: 640, a: 180, lock: true },
      { t: 'lamp', x: 480, y: 732, lock: true }, S(260, 450), S(640, 350),
    ],
    inventory: { trampoline: 1, plank: 1, magnet: 1 },
    hint: { es: 'Poné el trampolín en el piso, justo debajo de la pelota, apenas inclinado hacia la repisa.', en: 'Put the trampoline on the floor right under the ball, tilted just a little toward the ledge.', pt: 'Coloque a cama elástica no chão, bem embaixo da bola, só um pouquinho inclinada para a prateleira.' },
    concept: {
      title: { es: 'Energía que pasa de mano en mano', en: 'Energy passed from hand to hand', pt: 'Energia que passa de mão em mão' },
      text: { es: 'La pelota cae (energía de altura), el trampolín la devuelve para arriba (energía del resorte), rueda y tira los dominós (movimiento), el último aprieta el botón (electricidad) y el ventilador mueve el aire (viento). La energía no aparece de la nada: va pasando de una forma a otra.', en: 'The ball falls (height energy), the trampoline sends it back up (spring energy), it rolls and knocks the dominoes (motion), the last one presses the button (electricity) and the fan moves the air (wind). Energy doesn’t come from nowhere: it passes from one form to another.', pt: 'A bola cai (energia de altura), a cama elástica a joga de volta para cima (energia da mola), ela rola e derruba os dominós (movimento), o último aperta o botão (eletricidade) e o ventilador move o ar (vento). A energia não aparece do nada: ela vai passando de uma forma para outra.' },
      home: { es: 'Armá una fila de fichas de dominó que termine en un vaso de plástico. ¿Cuántos pasos podés encadenar antes de que el vaso se caiga?', en: 'Build a row of dominoes that ends at a plastic cup. How many steps can you chain before the cup tips over?', pt: 'Monte uma fila de dominós que termine num copo de plástico. Quantos passos você consegue encadear antes de o copo cair?' },
    },
    solution: [{ t: 'trampoline', x: 90, y: 730, a: 15 }],
  },
  {
    id: 'w8-2', world: 8,
    title: { es: 'El ascensor minero', en: 'The mine elevator', pt: 'O elevador da mina' },
    intro: { es: 'En las minas, los ascensores suben con contrapeso. Acá el ascensor se rompió: solo quedó la rueda del techo y la caja en el piso. Armalo de nuevo con la soga, {n}. Si la caja llega al botón del techo, se prende la luz y arranca la cinta de la vagoneta. ¿Adónde va a ir a parar?', en: 'In mines, elevators go up with a counterweight. This one is broken: only the ceiling wheel and the crate on the floor are left. Rebuild it with the cord, {n}. If the crate reaches the ceiling button, the light comes on and the cart’s belt starts. Where will the cart end up?', pt: 'Nas minas, os elevadores sobem com contrapeso. Aqui o elevador quebrou: só sobraram a roda do teto e a caixa no chão. Monte o elevador de novo com a corda, {n}. Se a caixa chegar ao botão do teto, a luz acende e a esteira do vagonete começa a andar. Onde será que ele vai parar?' },
    goals: [{ type: 'lampOn' }, { type: 'inBasket', target: 'crate' }],
    parts: [
      { t: 'wheel', x: 280, y: 100, w: 40, lock: true }, { t: 'crate', x: 240, y: 744 },
      { t: 'plank', x: 234, y: 208, w: 120, lock: true }, { t: 'button', x: 234, y: 230, a: 180, lock: true },
      { t: 'conveyor', x: 800, y: 300, w: 320, off: true, lock: true }, { t: 'crate', x: 700, y: 259 },
      { ...B, x: 700, y: 740 }, { t: 'lamp', x: 460, y: 732, lock: true }, S(290, 510), S(1025, 360),
    ],
    inventory: { steelball: 1, ball: 1, cord: 1, plank: 1 },
    hint: { es: 'Poné la bola de acero en el aire, a la derecha de la rueda, y atá la soga de la caja, pasando por arriba de la rueda, hasta la bola: pesa más que la caja. Después poné la tabla inclinada debajo del final de la cinta, bajando hacia la canasta.', en: 'Put the steel ball in the air to the right of the wheel and tie the cord from the crate, over the top of the wheel, to the ball: it weighs more than the crate. Then put the plank at a slant under the end of the belt, sloping down toward the basket.', pt: 'Coloque a bola de aço no ar, à direita da roda, e amarre a corda da caixa, passando por cima da roda, até a bola: ela pesa mais que a caixa. Depois coloque a tábua inclinada embaixo do fim da esteira, descendo em direção à cesta.' },
    concept: {
      title: { es: 'El contrapeso', en: 'The counterweight', pt: 'O contrapeso' },
      text: { es: 'Con una soga sobre una rueda (una polea), el lado más pesado baja y el otro sube. La bola de acero que baja (energía de altura) levanta la caja, la caja aprieta el botón (electricidad) y la cinta mueve la vagoneta (movimiento). Los ascensores de verdad usan un contrapeso para gastar mucha menos energía.', en: 'With a cord over a wheel (a pulley), the heavier side goes down and the other goes up. The falling steel ball (height energy) lifts the crate, the crate presses the button (electricity) and the belt moves the cart (motion). Real elevators use a counterweight so they need much less energy.', pt: 'Com uma corda sobre uma roda (uma polia), o lado mais pesado desce e o outro sobe. A bola de aço que desce (energia de altura) levanta a caixa, a caixa aperta o botão (eletricidade) e a esteira move o vagonete (movimento). Os elevadores de verdade usam um contrapeso para gastar muito menos energia.' },
      home: { es: 'Pasá un hilo por el respaldo de una silla y atá un vasito de plástico en cada punta. Poné una goma en uno y andá sumando monedas en el otro. ¿Con cuántas sube la goma?', en: 'Run a string over the back of a chair and tie a plastic cup to each end. Put an eraser in one and keep adding coins to the other. How many coins lift the eraser?', pt: 'Passe um barbante pelo encosto de uma cadeira e amarre um copinho de plástico em cada ponta. Coloque uma borracha em um deles e vá colocando moedas no outro. Com quantas moedas a borracha sobe?' },
    },
    solution: [{ t: 'steelball', x: 320, y: 220 }, { t: 'cord', x: 240, y: 744, px: 280, py: 100, x2: 320, y2: 220 }, { t: 'plank', x: 940, y: 500, a: 330, w: 360 }],
  },
  {
    id: 'w8-3', world: 8,
    title: { es: 'El péndulo del túnel', en: 'The tunnel swing', pt: 'O pêndulo do túnel' },
    intro: { es: 'Una bola de acero se hamaca colgada de una cuerda. Del otro lado del túnel hay un botón y una canasta. {n}, ¿en qué momento la soltarías?', en: 'A steel ball is swinging from a rope. On the other side of the tunnel there’s a button and a basket. {n}, when would you let it go?', pt: 'Uma bola de aço está balançando pendurada numa corda. Do outro lado do túnel tem um botão e uma cesta. {n}, em que momento você soltaria a bola?' },
    goals: [{ type: 'lampOn' }, { type: 'inBasket', target: 'steelball' }],
    parts: [
      { t: 'rope', x: 300, y: 80, a: 60, w: 240, lock: true }, { t: 'steelball', x: 92, y: 200 },
      { t: 'wall', x: 900, y: 620, w: 400, lock: true }, { t: 'wall', x: 720, y: 706, w: 120, a: 90, lock: true }, { t: 'button', x: 740, y: 587, lock: true },
      { ...B, x: 1215, y: 740 }, { t: 'lamp', x: 900, y: 732, lock: true }, S(370, 345), S(1000, 555),
    ],
    inventory: { scissors: 1, plank: 1, trampoline: 1, crate: 1 },
    hint: { es: 'Poné la tijera donde la cuerda queda derecha, abajo de todo. Y una tabla como puente, que lleve la bola hasta el botón del estante.', en: 'Put the scissors where the rope hangs straight down, at the very bottom. And a plank as a bridge that carries the ball to the button on the shelf.', pt: 'Coloque a tesoura onde a corda fica reta, lá embaixo. E uma tábua como ponte, que leve a bola até o botão da prateleira.' },
    concept: {
      title: { es: 'Altura que se vuelve velocidad', en: 'Height that turns into speed', pt: 'Altura que vira velocidade' },
      text: { es: 'Al hamacarse, la bola cambia altura por velocidad: abajo de todo va más rápido. Si cortás la cuerda justo ahí, sale disparada hacia adelante. La tabla la lleva al botón (electricidad) y la bola sigue rodando hasta la canasta.', en: 'As it swings, the ball trades height for speed: it’s fastest at the very bottom. Cut the rope right there and it shoots forward. The plank carries it to the button (electricity) and the ball keeps rolling into the basket.', pt: 'Ao balançar, a bola troca altura por velocidade: lá embaixo ela vai mais rápido. Se você cortar a corda bem ali, ela sai disparada para a frente. A tábua leva a bola até o botão (eletricidade) e ela continua rolando até a cesta.' },
      home: { es: 'Colgá una pelotita de un hilo y soltala desde distintas alturas contra un vasito de plástico. ¿Desde dónde lo empuja más lejos?', en: 'Hang a small ball from a string and release it from different heights against a plastic cup. From which height does it push the cup farthest?', pt: 'Pendure uma bolinha num barbante e solte de alturas diferentes contra um copinho de plástico. De onde ela empurra o copo mais longe?' },
    },
    solution: [{ t: 'scissors', x: 292, y: 250 }, { t: 'plank', x: 540, y: 520, a: 15, w: 200 }],
  },
  {
    id: 'w8-4', world: 8,
    title: { es: 'La catapulta de la galería', en: 'The gallery catapult', pt: 'A catapulta da galeria' },
    intro: { es: 'Una bola de acero colgada sobre un balancín, un botón en la pared y una vagoneta esperando en una cinta apagada. ¡Pensá el invento de atrás para adelante!', en: 'A steel ball hanging over a seesaw, a button on the wall and a cart waiting on a switched-off belt. Plan the invention backwards!', pt: 'Uma bola de aço pendurada sobre uma gangorra, um botão na parede e um vagonete esperando numa esteira desligada. Pense a invenção de trás para a frente!' },
    goals: [{ type: 'lampOn' }, { type: 'inBasket', target: 'crate' }],
    parts: [
      { t: 'rope', x: 400, y: 40, w: 120, lock: true }, { t: 'steelball', x: 400, y: 160 },
      { t: 'seesaw', x: 310, y: 700, lock: true }, { t: 'ball', x: 220, y: 640 }, { t: 'wall', x: 530, y: 480, w: 160, a: 90, lock: true }, { t: 'button', x: 497, y: 480, a: 270, lock: true },
      { t: 'conveyor', x: 950, y: 250, w: 320, off: true, lock: true }, { t: 'crate', x: 880, y: 209 },
      { ...B, x: 860, y: 740 }, { t: 'lamp', x: 620, y: 732, lock: true }, S(340, 480), S(1160, 300),
    ],
    inventory: { scissors: 1, plank: 2, fan: 1 },
    hint: { es: 'Cortá la cuerda: la bola de acero cae sobre el balancín y lanza la pelota contra el botón de la pared. Después, una tabla al final de la cinta lleva la vagoneta a la canasta.', en: 'Cut the rope: the steel ball lands on the seesaw and launches the ball at the wall button. Then a plank at the end of the belt sends the cart into the basket.', pt: 'Corte a corda: a bola de aço cai na gangorra e lança a bola contra o botão da parede. Depois, uma tábua no fim da esteira leva o vagonete até a cesta.' },
    concept: {
      title: { es: 'Palancas en cadena', en: 'Levers in a chain', pt: 'Alavancas em cadeia' },
      text: { es: 'La bola de acero cae (energía de altura) y golpea un lado del balancín; la palanca convierte esa fuerza en velocidad del otro lado y lanza la pelota. La pelota aprieta el botón (electricidad) y la cinta mueve la vagoneta. ¡Un solo corte y cuatro pasos de energía!', en: 'The steel ball falls (height energy) and hits one side of the seesaw; the lever turns that force into speed on the other side and launches the ball. The ball presses the button (electricity) and the belt moves the cart. Just one cut and four energy steps!', pt: 'A bola de aço cai (energia de altura) e bate num lado da gangorra; a alavanca transforma essa força em velocidade do outro lado e lança a bola. A bola aperta o botão (eletricidade) e a esteira move o vagonete. Um único corte e quatro passos de energia!' },
      home: { es: 'Apoyá una regla sobre un lápiz, poné una goma en una punta y dejá caer una cartuchera sobre la otra. ¿Hasta dónde sale volando la goma? (¡Lejos de la cara!)', en: 'Balance a ruler on a pencil, put an eraser on one end and drop a pencil case on the other. How far does the eraser fly? (Keep it away from faces!)', pt: 'Apoie uma régua sobre um lápis, coloque uma borracha numa ponta e deixe cair um estojo na outra. Até onde a borracha voa? (Longe do rosto!)' },
    },
    solution: [{ t: 'scissors', x: 392, y: 90 }, { t: 'plank', x: 1100, y: 480, a: 330, w: 320 }],
  },
  {
    id: 'w8-5', world: 8,
    title: { es: 'El Cristal Cantor', en: 'The Singing Crystal', pt: 'O Cristal Cantor' },
    intro: { es: '¡Ahí está el Cristal Cantor, {n}! Viaja en el carrito de acero, arriba de la cinta. ¿Te acordás de la primera galería? Ahora la pelota cuelga de una cuerda y hay tres metas a la vez.', en: 'There’s the Singing Crystal, {n}! It rides in the steel cart on top of the belt. Remember the first gallery? Now the ball hangs from a rope and there are three goals at once.', pt: 'Lá está o Cristal Cantor, {n}! Ele viaja no carrinho de aço, em cima da esteira. Lembra da primeira galeria? Agora a bola está pendurada numa corda e há três metas ao mesmo tempo.' },
    goals: [{ type: 'lampOn' }, { type: 'popBalloons' }, { type: 'inBasket', target: 'steelball' }],
    parts: [
      { t: 'rope', x: 100, y: 180, w: 120, lock: true }, { t: 'ball', x: 100, y: 300 },
      { t: 'wall', x: 800, y: 420, w: 640, lock: true }, ...[800, 850, 900, 950, 1000].map((x) => ({ t: 'domino' as const, x, y: 365, lock: true })), { t: 'button', x: 1080, y: 387, lock: true },
      { t: 'plank', x: 940, y: 600, w: 480, lock: true }, { t: 'fan', x: 750, y: 690, off: true, lock: true }, { t: 'balloon', x: 860, y: 700 }, { t: 'cactus', x: 1130, y: 640, a: 180, lock: true },
      { t: 'conveyor', x: 1060, y: 200, w: 320, off: true, lock: true }, { t: 'steelball', x: 960, y: 167 },
      { ...B, x: 560, y: 740 }, { t: 'lamp', x: 400, y: 732, lock: true }, S(300, 420), S(1000, 550),
    ],
    inventory: { scissors: 1, trampoline: 1, plank: 1, magnet: 1 },
    hint: { es: 'Cortá la cuerda y poné el trampolín abajo, inclinado hacia los dominós. Para el carrito: una tabla bajo el final de la cinta que lo deje sobre el techo de madera; de ahí rueda solo a la canasta.', en: 'Cut the rope and put the trampoline below, tilted toward the dominoes. For the cart: a plank under the end of the belt that drops it onto the wooden roof; from there it rolls into the basket by itself.', pt: 'Corte a corda e coloque a cama elástica embaixo, inclinada para os dominós. Para o carrinho: uma tábua embaixo do fim da esteira que o deixe sobre o telhado de madeira; de lá ele rola sozinho até a cesta.' },
    concept: {
      title: { es: 'Un invento con muchas energías', en: 'An invention with many energies', pt: 'Uma invenção com muitas energias' },
      text: { es: 'Acá la energía cambió de forma un montón de veces: altura, rebote, movimiento, electricidad, viento y otra vez movimiento. El Cristal Cantor es de cuarzo: cuando le llega electricidad vibra exactamente 32.768 veces por segundo, y por eso los relojes de cuarzo marcan la hora tan bien.', en: 'Here energy changed form lots of times: height, bounce, motion, electricity, wind and motion again. The Singing Crystal is quartz: when electricity reaches it, it vibrates exactly 32,768 times per second, which is why quartz clocks keep such good time.', pt: 'Aqui a energia mudou de forma um montão de vezes: altura, quique, movimento, eletricidade, vento e de novo movimento. O Cristal Cantor é de quartzo: quando a eletricidade chega nele, ele vibra exatamente 32.768 vezes por segundo, e é por isso que os relógios de quartzo marcam a hora tão bem.' },
      home: { es: 'Buscá en tu casa un reloj a pilas y fijate si dice QUARTZ. Adentro tiene un cristalito que vibra miles de veces por segundo para contar el tiempo.', en: 'Look for a battery clock or watch at home and check if it says QUARTZ. Inside there’s a tiny crystal that vibrates thousands of times per second to count time.', pt: 'Procure na sua casa um relógio de pilha e veja se ele diz QUARTZ. Lá dentro tem um cristalzinho que vibra milhares de vezes por segundo para contar o tempo.' },
    },
    solution: [{ t: 'scissors', x: 92, y: 240 }, { t: 'trampoline', x: 90, y: 730, a: 15 }, { t: 'plank', x: 1190, y: 520, a: 345, w: 160 }],
  },
];

export const WORLD8_BRIEFS: Record<string, Brief> = {
  'w8-1': {
    idea: { es: 'Un solo rebote puede arrancar un invento larguísimo: cada parte le pasa la energía a la siguiente.', en: 'A single bounce can start a very long invention: each part passes its energy to the next.', pt: 'Um único quique pode começar uma invenção compridíssima: cada parte passa a energia para a próxima.' },
    ask: { es: 'La repisa está un poco más baja que la pelota. ¿Podría una pelota rebotar más alto que desde donde cayó?', en: 'The ledge is a bit lower than the ball. Could a ball ever bounce higher than where it fell from?', pt: 'A prateleira está um pouco mais baixa que a bola. Será que uma bola pode quicar mais alto do que o lugar de onde caiu?' },
    fact: { es: 'Los mineros de antes usaban la lámpara de Davy (1815): una llama encerrada en una malla de metal para que no encendiera los gases de la mina.', en: 'Miners long ago used the Davy lamp (1815): a flame inside a metal mesh so it wouldn’t ignite the mine’s gases.', pt: 'Os mineiros de antigamente usavam a lâmpada de Davy (1815): uma chama presa dentro de uma tela de metal para não acender os gases da mina.' },
    diff: 4,
  },
  'w8-2': {
    idea: { es: 'En una polea gana el lado más pesado. ¡Elegí bien qué colgar!', en: 'In a pulley the heavier side wins. Choose carefully what to hang!', pt: 'Numa polia, ganha o lado mais pesado. Escolha bem o que pendurar!' },
    ask: { es: '¿Qué pesa más: la caja, la pelota de goma o la bola de acero? Si la atás del otro lado de la rueda, ¿cuál puede levantar la caja?', en: 'What weighs more: the crate, the rubber ball or the steel ball? If you tie it on the other side of the wheel, which one can lift the crate?', pt: 'O que pesa mais: a caixa, a bola de borracha ou a bola de aço? Se você amarrar do outro lado da roda, qual delas consegue levantar a caixa?' },
    fact: { es: 'Algunas minas de oro de Sudáfrica llegan a casi 4 kilómetros de profundidad. ¡Los mineros bajan en ascensores gigantes con contrapesos!', en: 'Some gold mines in South Africa go almost 4 kilometers deep. Miners ride down in giant elevators with counterweights!', pt: 'Algumas minas de ouro da África do Sul chegam a quase 4 quilômetros de profundidade. Os mineiros descem em elevadores gigantes com contrapesos!' },
    diff: 4,
  },
  'w8-3': {
    idea: { es: 'Un péndulo va más rápido en su punto más bajo. Ese es el mejor momento para soltarlo hacia adelante.', en: 'A pendulum is fastest at its lowest point. That’s the best moment to let it fly forward.', pt: 'Um pêndulo vai mais rápido no seu ponto mais baixo. Esse é o melhor momento para soltá-lo para a frente.' },
    ask: { es: 'Si cortás la cuerda cuando la bola está en la punta más alta de la hamaca, ¿para dónde se va?', en: 'If you cut the rope when the ball is at the highest point of its swing, which way does it go?', pt: 'Se você cortar a corda quando a bola está no ponto mais alto do balanço, para onde ela vai?' },
    fact: { es: 'Durante casi 300 años los relojes más precisos fueron de péndulo: cada ida y vuelta tarda siempre lo mismo. Después llegaron los de cuarzo, ¡como el Cristal Cantor!', en: 'For almost 300 years the most accurate clocks used pendulums: every swing takes the same time. Then came quartz clocks, like the Singing Crystal!', pt: 'Durante quase 300 anos, os relógios mais precisos foram os de pêndulo: cada ida e volta leva sempre o mesmo tempo. Depois chegaram os de quartzo, como o Cristal Cantor!' },
    diff: 4,
  },
  'w8-4': {
    idea: { es: 'Pensalo al revés: ¿qué aprieta el botón? ¿Y qué lanza a eso que aprieta el botón?', en: 'Think backwards: what presses the button? And what launches the thing that presses it?', pt: 'Pense ao contrário: o que aperta o botão? E o que lança essa coisa que aperta o botão?' },
    ask: { es: 'Si la bola de acero cae sobre una punta del balancín, ¿qué le pasa a la pelota de la otra punta?', en: 'If the steel ball drops onto one end of the seesaw, what happens to the ball on the other end?', pt: 'Se a bola de aço cair numa ponta da gangorra, o que acontece com a bola da outra ponta?' },
    fact: { es: 'Las catapultas medievales llamadas trebuchets dejaban caer un contrapeso enorme para lanzar piedras a cientos de metros. ¡Es la misma palanca!', en: 'Medieval catapults called trebuchets dropped a huge counterweight to hurl stones hundreds of meters. It’s the same lever!', pt: 'As catapultas medievais chamadas trabucos deixavam cair um contrapeso enorme para lançar pedras a centenas de metros. É a mesma alavanca!' },
    diff: 5,
  },
  'w8-5': {
    idea: { es: 'Tres metas y un solo comienzo: todo arranca con la pelota. Planificá cada paso antes de probar.', en: 'Three goals and a single start: everything begins with the ball. Plan each step before you try.', pt: 'Três metas e um só começo: tudo começa com a bola. Planeje cada passo antes de testar.' },
    ask: { es: 'Cuando el botón se aprieta, ¿cuántas cosas se encienden a la vez?', en: 'When the button is pressed, how many things switch on at once?', pt: 'Quando o botão é apertado, quantas coisas ligam ao mesmo tempo?' },
    fact: { es: 'El cuarzo es piezoeléctrico: si lo apretás, produce un poquito de electricidad. ¡Los encendedores de cocina que hacen chispa usan ese truco!', en: 'Quartz is piezoelectric: squeeze it and it makes a little electricity. Kitchen lighters that click and spark use that trick!', pt: 'O quartzo é piezoelétrico: se você apertar, ele produz um pouquinho de eletricidade. Os acendedores de fogão que fazem faísca usam esse truque!' },
    diff: 5,
  },
};

/** three thinking clues per level, from general to specific; never the solution */
export const WORLD8_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w8-1': [
    { es: '¿Qué tiene que pasar para que se prenda el ventilador? Seguí la cadena desde el final hacia atrás.', en: 'What has to happen for the fan to switch on? Follow the chain from the end backwards.', pt: 'O que precisa acontecer para o ventilador ligar? Siga a cadeia do fim para o começo.' },
    { es: 'Lo que cae lleva energía. Un trampolín puede guardarla y devolverla en otra dirección: para arriba y para adelante.', en: 'Falling things carry energy. A trampoline can store it and give it back in another direction: up and forward.', pt: 'O que cai leva energia. Uma cama elástica pode guardar essa energia e devolver em outra direção: para cima e para a frente.' },
    { es: 'Sola, la pelota cae derecho al piso. ¿Qué pieza de la caja puede mandarla hacia la repisa? Probá distintas inclinaciones.', en: 'On its own, the ball drops straight to the floor. Which part in the toolbox can send it toward the ledge? Try different tilts.', pt: 'Sozinha, a bola cai direto no chão. Qual peça da caixa pode mandá-la para a prateleira? Teste inclinações diferentes.' },
  ],
  'w8-2': [
    { es: '¿Qué tiene que tocar el botón del techo? ¿Y qué le pasa a la vagoneta cuando la cinta arranca?', en: 'What has to touch the ceiling button? And what happens to the cart when the belt starts?', pt: 'O que tem que encostar no botão do teto? E o que acontece com o vagonete quando a esteira começa a andar?' },
    { es: 'Una soga que pasa por arriba de una rueda une los dos lados: si uno baja, el otro sube. Gana el que pesa más.', en: 'A cord running over a wheel joins both sides: when one goes down, the other goes up. The heavier one wins.', pt: 'Uma corda que passa por cima de uma roda une os dois lados: se um desce, o outro sobe. Ganha o que pesa mais.' },
    { es: 'Hay dos problemas: algo pesado, bien alto, para el otro lado de la soga, y un camino para la vagoneta cuando se cae de la cinta.', en: 'There are two problems: something heavy, up high, for the other end of the cord, and a path for the cart when it falls off the belt.', pt: 'São dois problemas: algo pesado, bem no alto, para o outro lado da corda, e um caminho para o vagonete quando ele cair da esteira.' },
  ],
  'w8-3': [
    { es: 'Mirá la bola un rato: ¿dónde va más rápido? ¿Y hacia dónde se mueve en ese momento?', en: 'Watch the ball for a while: where is it fastest? And which way is it moving at that moment?', pt: 'Observe a bola por um tempo: onde ela vai mais rápido? E para que lado está se movendo nesse momento?' },
    { es: 'Cuando se corta la cuerda, la bola sigue con la velocidad y la dirección que tenía justo en ese instante.', en: 'When the rope is cut, the ball keeps the speed and direction it had at that exact instant.', pt: 'Quando a corda é cortada, a bola continua com a velocidade e a direção que tinha exatamente naquele instante.' },
    { es: 'Aunque salga bien disparada, la bola cae antes de llegar al estante. Le falta un puente.', en: 'Even with a good launch, the ball drops before it reaches the shelf. It needs a bridge.', pt: 'Mesmo saindo bem disparada, a bola cai antes de chegar à prateleira. Falta uma ponte.' },
  ],
  'w8-4': [
    { es: 'El botón está de costado, en la pared. ¿Qué cosa del tablero podría volar hasta ahí?', en: 'The button is sideways, on the wall. What on the board could fly over there?', pt: 'O botão está de lado, na parede. Que coisa do tabuleiro poderia voar até lá?' },
    { es: 'En una palanca, si algo pesado cae de un lado, el otro lado sube rápido. ¿Qué hay justo arriba del balancín?', en: 'With a lever, when something heavy lands on one side, the other side shoots up. What’s right above the seesaw?', pt: 'Numa alavanca, se algo pesado cai de um lado, o outro lado sobe rápido. O que tem bem em cima da gangorra?' },
    { es: 'Son dos inventos en uno: primero liberar lo que cuelga, y después pensar adónde cae la vagoneta cuando la cinta arranque.', en: 'It’s two inventions in one: first free what’s hanging, then think about where the cart falls when the belt starts.', pt: 'São duas invenções em uma: primeiro soltar o que está pendurado, e depois pensar onde o vagonete cai quando a esteira começar a andar.' },
  ],
  'w8-5': [
    { es: 'Hay tres metas: la luz, el globo y el carrito. ¿Qué pieza del tablero hace arrancar a las tres?', en: 'There are three goals: the light, the balloon and the cart. Which part on the board starts all three?', pt: 'São três metas: a luz, o balão e o carrinho. Qual peça do tabuleiro faz as três começarem?' },
    { es: 'Un solo botón apretado cierra el circuito y prende todo lo que estaba apagado: la lámpara, el ventilador y la cinta.', en: 'A single pressed button closes the circuit and switches on everything that was off: the lamp, the fan and the belt.', pt: 'Um único botão apertado fecha o circuito e liga tudo o que estava desligado: a lâmpada, o ventilador e a esteira.' },
    { es: 'La pelota necesita dos ayudas: que la suelten y que rebote hacia la repisa. Y el carrito, más tarde, necesita un camino al salir de la cinta.', en: 'The ball needs two kinds of help: someone to release it and a bounce toward the ledge. And later the cart needs a path when it leaves the belt.', pt: 'A bola precisa de duas ajudas: que alguém a solte e que ela quique em direção à prateleira. E o carrinho, depois, precisa de um caminho ao sair da esteira.' },
  ],
};
