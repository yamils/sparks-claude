import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// The original levels of world 7 (ids w7-1 … w7-5).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
void B; void S;

export const BASE_W7_LEVELS: LevelData[] = [
  // ======================================================== WORLD 7: challenges (for experts and grown-ups)
  {
    id: 'w7-1', world: 7, gravity: 0.17,
    title: { es: 'Paseo lunar', en: 'Moonwalk', pt: 'Passeio lunar' },
    intro: { es: '¡Estamos en la Luna, {n}! Acá todo pesa seis veces menos. Ojo: los saltos se vuelven enormes.', en: 'We’re on the Moon, {n}! Everything weighs six times less here. Careful: jumps get huge.', pt: 'Estamos na Lua, {n}! Aqui tudo pesa seis vezes menos. Cuidado: os saltos ficam enormes.' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'ball', x: 120, y: 90 }, { t: 'wall', x: 560, y: 590, w: 360, a: 90, lock: true }, { ...B, x: 1000, y: 740 }, { t: 'wall', x: 1080, y: 620, w: 240, a: 90, lock: true }, S(185, 125), S(800, 260)],
    inventory: { trampoline: 1, plank: 2, fan: 1 },
    hint: { es: 'Con tan poca gravedad, un trampolín apenas inclinado manda la pelota lejísimos.', en: 'With so little gravity, a barely tilted trampoline sends the ball really far.', pt: 'Com tão pouca gravidade, uma cama elástica só um pouquinho inclinada manda a bola para muito longe.' },
    concept: {
      title: { es: 'La gravedad cambia según el planeta', en: 'Gravity depends on the planet', pt: 'A gravidade muda de planeta para planeta' },
      text: { es: 'La Luna tiene mucha menos masa que la Tierra, así que tira con menos fuerza. Las cosas caen más despacio y los saltos duran más, pero la forma de la curva es la misma.', en: 'The Moon has much less mass than Earth, so it pulls more weakly. Things fall slower and jumps last longer, but the shape of the curve is the same.', pt: 'A Lua tem muito menos massa que a Terra, então puxa com menos força. As coisas caem mais devagar e os saltos duram mais, mas o formato da curva é o mesmo.' },
      home: { es: 'Buscá videos de astronautas saltando en la Luna y compará cuánto tardan en caer con un salto tuyo.', en: 'Watch videos of astronauts jumping on the Moon and compare how long they take to land with your own jumps.', pt: 'Procure vídeos de astronautas pulando na Lua e compare quanto tempo eles levam para cair com um pulo seu.' },
    },
    solution: [{ t: 'trampoline', x: 120, y: 330, a: 15 }],
  },
  {
    id: 'w7-2', world: 7,
    title: { es: 'Cada cual a su canasta', en: 'Each ball to its basket', pt: 'Cada uma na sua cesta' },
    intro: { es: 'Dos bolas, dos caminos muy distintos. Algunas piezas de la caja no te van a servir: ¡elegí bien!', en: 'Two balls, two very different paths. Some parts in the toolbox won’t help: choose wisely!', pt: 'Duas bolas, dois caminhos bem diferentes. Algumas peças da caixa não vão ajudar: escolha bem!' },
    goals: [{ type: 'inBasket', target: 'steelball' }, { type: 'inBasket', target: 'ball' }],
    parts: [
      { t: 'steelball', x: 300, y: 80 }, { t: 'ball', x: 980, y: 80 },
      { t: 'wall', x: 640, y: 600, w: 240, lock: true }, { ...B, x: 640, y: 548 },
      { t: 'wall', x: 640, y: 690, w: 140, a: 90, lock: true }, S(440, 380), S(850, 212),
    ],
    inventory: { magnet: 1, trampoline: 1, plank: 2, fan: 1 },
    hint: { es: 'El imán solo atrae al acero. Para la pelota de goma, pensá en un rebote.', en: 'The magnet only pulls steel. For the rubber ball, think of a bounce.', pt: 'O ímã só atrai o aço. Para a bola de borracha, pense num quique.' },
    concept: {
      title: { es: 'Elegir la fuerza correcta', en: 'Choosing the right force', pt: 'Escolher a força certa' },
      text: { es: 'No todas las fuerzas sirven para todo: el imán no mueve la goma y el viento casi no mueve el acero. Los ingenieros eligen la herramienta según el material.', en: 'Not every force works on everything: magnets don’t move rubber and wind barely moves steel. Engineers pick the tool based on the material.', pt: 'Nem toda força serve para tudo: o ímã não move a borracha e o vento quase não move o aço. Os engenheiros escolhem a ferramenta de acordo com o material.' },
      home: { es: 'Mezclá clips y botones en un plato. ¿Cómo los separarías sin tocarlos con las manos?', en: 'Mix paper clips and buttons on a plate. How could you separate them without touching them?', pt: 'Misture clipes e botões num prato. Como você separaria uns dos outros sem tocar neles com as mãos?' },
    },
    solution: [{ t: 'plank', x: 370, y: 400, a: 15, w: 240 }, { t: 'magnet', x: 730, y: 470, a: 0 }, { t: 'trampoline', x: 970, y: 320, a: 330 }],
  },
  {
    id: 'w7-3', world: 7,
    title: { es: 'La caja eléctrica', en: 'The electric crate', pt: 'A caixa elétrica' },
    intro: { es: 'Una caja que cae, un interruptor lejos, un ventilador sin cable y un globo… ¿Cómo se conecta todo?', en: 'A falling crate, a faraway switch, a fan with no cable and a balloon… How does it all connect?', pt: 'Uma caixa que cai, um interruptor longe, um ventilador sem fio e um balão… Como tudo isso se conecta?' },
    goals: [{ type: 'popBalloons' }, { type: 'lampOn' }],
    parts: [
      { t: 'crate', x: 200, y: 90 }, { t: 'plank', x: 640, y: 200, w: 560, lock: true },
      { t: 'fan', x: 420, y: 250, off: true, lock: true }, { t: 'balloon', x: 520, y: 330 }, { t: 'cactus', x: 880, y: 240, a: 180, lock: true },
      { t: 'switch', x: 980, y: 758, lock: true }, { t: 'battery', x: 1090, y: 755, lock: true }, { t: 'lamp', x: 1210, y: 732, lock: true },
      { t: 'cable', x: 1118, y: 755, x2: 980, y2: 764, lock: true }, { t: 'cable', x: 980, y: 764, x2: 1210, y2: 768, lock: true },
      S(330, 372), S(760, 640),
    ],
    inventory: { conveyor: 1, plank: 2, trampoline: 1, cable: 1 },
    hint: { es: 'La caja no rueda: necesita algo que la arrastre hasta el interruptor. Y el ventilador solo anda si un cable le trae la corriente desde el interruptor.', en: 'The crate doesn’t roll: it needs something to drag it to the switch. And the fan only works if a cable brings it current from the switch.', pt: 'A caixa não rola: precisa de algo que a arraste até o interruptor. E o ventilador só funciona se um fio levar a corrente do interruptor até ele.' },
    concept: {
      title: { es: 'Transformar un tipo de energía en otro', en: 'Turning one kind of energy into another', pt: 'Transformar um tipo de energia em outro' },
      text: { es: 'La caja cae (energía de altura), la cinta la arrastra (movimiento), el interruptor cierra el circuito de la pila (electricidad) y el ventilador mueve el aire (viento). ¡Cuatro formas de energía en un invento!', en: 'The crate falls (height energy), the belt drags it (motion), the switch closes the battery’s circuit (electricity) and the fan moves air (wind). Four kinds of energy in one invention!', pt: 'A caixa cai (energia de altura), a esteira a arrasta (movimento), o interruptor fecha o circuito da pilha (eletricidade) e o ventilador move o ar (vento). Quatro formas de energia numa invenção só!' },
      home: { es: 'Mirá un secador de pelo: ¿qué energía entra por el enchufe y en qué se convierte?', en: 'Look at a hair dryer: what energy comes in through the plug and what does it turn into?', pt: 'Olhe um secador de cabelo: que energia entra pela tomada e em que ela se transforma?' },
    },
    solution: [{ t: 'conveyor', x: 340, y: 430, w: 480 }, { t: 'plank', x: 700, y: 640, a: 30, w: 280 }, { t: 'cable', x: 980, y: 764, x2: 420, y2: 282 }],
  },
  {
    id: 'w7-4', world: 7, gravity: 2.5,
    title: { es: 'Gravedad de Júpiter', en: 'Jupiter’s gravity', pt: 'Gravidade de Júpiter' },
    intro: { es: 'Bienvenido a Júpiter{n,}: acá todo pesa dos veces y media más. Los saltos son cortitos y las caídas, rapidísimas. ¿Podés hacer sonar la campana de la cima?', en: 'Welcome to Jupiter{n,}: everything weighs two and a half times more here. Jumps are short and falls are lightning fast. Can you ring the bell on the summit?', pt: 'Boas-vindas a Júpiter{n,}: aqui tudo pesa duas vezes e meia mais. Os saltos são curtinhos e as quedas, rapidíssimas. Você consegue fazer tocar o sino lá do topo?' },
    goals: [{ type: 'ringBell' }],
    parts: [
      { t: 'ball', x: 100, y: 80 }, { t: 'wall', x: 1120, y: 340, w: 320, lock: true }, { t: 'bell', x: 1180, y: 274, lock: true },
      { t: 'wall', x: 760, y: 620, w: 300, a: 90, lock: true }, S(400, 118), S(905, 75),
    ],
    inventory: { trampoline: 2, plank: 2, magnet: 1 },
    hint: { es: 'Un solo salto no alcanza: encadená dos trampolines. El segundo va flotando a mitad de camino, donde la pelota empieza a bajar, para mandarla otra vez para arriba.', en: 'One jump isn’t enough: chain two trampolines. The second one floats halfway along, where the ball starts coming down, to send it up again.', pt: 'Um salto só não basta: encadeie duas camas elásticas. A segunda fica flutuando no meio do caminho, onde a bola começa a descer, para mandá-la para cima de novo.' },
    concept: {
      title: { es: 'Más gravedad, más peso', en: 'More gravity, more weight', pt: 'Mais gravidade, mais peso' },
      text: { es: 'Júpiter es el planeta más grande del sistema solar y su gravedad es 2,5 veces la de la Tierra. Tu masa sería la misma, pero tu peso (la fuerza con que te tira el planeta) sería mucho mayor.', en: 'Jupiter is the biggest planet in the solar system and its gravity is 2.5 times Earth’s. Your mass would be the same, but your weight (how hard the planet pulls you) would be much bigger.', pt: 'Júpiter é o maior planeta do sistema solar e sua gravidade é 2,5 vezes a da Terra. Sua massa seria a mesma, mas seu peso (a força com que o planeta puxa você) seria muito maior.' },
      home: { es: 'Multiplicá tu peso por 2,5: eso pesarías en Júpiter. ¿Y en la Luna? Dividilo por 6.', en: 'Multiply your weight by 2.5: that’s what you’d weigh on Jupiter. And on the Moon? Divide it by 6.', pt: 'Multiplique o seu peso por 2,5: é quanto você pesaria em Júpiter. E na Lua? Divida por 6.' },
    },
    solution: [{ t: 'trampoline', x: 80, y: 480, a: 15 }, { t: 'trampoline', x: 660, y: 340, a: 0 }],
  },
  {
    id: 'w7-5', world: 7,
    title: { es: 'El invento imposible', en: 'The impossible invention', pt: 'A invenção impossível' },
    intro: { es: 'Un gran desafío del laboratorio, {n}: tres metas a la vez. ¡Pensá el invento de atrás para adelante!', en: 'A big lab challenge, {n}: three goals at once. Plan the invention backwards!', pt: 'Um grande desafio do laboratório, {n}: três metas ao mesmo tempo. Pense na invenção de trás para a frente!' },
    goals: [{ type: 'lampOn' }, { type: 'popBalloons' }, { type: 'inBasket', target: 'crate' }],
    parts: [
      { t: 'ball', x: 100, y: 80 }, { t: 'wall', x: 720, y: 440, w: 400, lock: true },
      ...[600, 650, 700, 750].map((x) => ({ t: 'domino' as const, x, y: 385, lock: true })),
      { t: 'button', x: 810, y: 407, lock: true },
      { t: 'plank', x: 380, y: 620, w: 480, lock: true }, { t: 'fan', x: 190, y: 690, off: true, lock: true }, { t: 'balloon', x: 300, y: 700 }, { t: 'cactus', x: 580, y: 660, a: 180, lock: true },
      { t: 'conveyor', x: 1040, y: 330, w: 240, off: true, lock: true }, { t: 'crate', x: 960, y: 289 },
      { ...B, x: 1214, y: 740 }, { t: 'lamp', x: 960, y: 732, lock: true }, S(330, 300), S(1220, 560),
    ],
    inventory: { trampoline: 1, plank: 2, conveyor: 1 },
    hint: { es: 'Un solo botón prende el ventilador, la cinta Y la lámpara. Hacé que la pelota caiga desde arriba sobre los dominós.', en: 'A single button turns on the fan, the belt AND the lamp. Make the ball drop onto the dominoes from above.', pt: 'Um só botão liga o ventilador, a esteira E a lâmpada. Faça a bola cair lá de cima sobre os dominós.' },
    concept: {
      title: { es: 'Sistemas: muchas partes, un objetivo', en: 'Systems: many parts, one goal', pt: 'Sistemas: muitas partes, um objetivo' },
      text: { es: 'Una sola acción (apretar un botón) activó tres cosas a la vez. Así funcionan los sistemas reales: una casa, un auto o una fábrica son muchas máquinas simples conectadas.', en: 'One single action (pressing a button) triggered three things at once. That’s how real systems work: a house, a car or a factory is many simple machines connected together.', pt: 'Uma única ação (apertar um botão) ativou três coisas ao mesmo tempo. Os sistemas reais funcionam assim: uma casa, um carro ou uma fábrica são muitas máquinas simples conectadas.' },
      home: { es: 'Dibujá en un papel tu propio invento imposible de 5 pasos. Después intentá armarla en el Taller libre.', en: 'Draw your own 5-step impossible invention on paper. Then try to build it in the Free workshop.', pt: 'Desenhe num papel a sua própria invenção impossível de 5 passos. Depois tente montá-la na Oficina livre.' },
    },
    solution: [{ t: 'trampoline', x: 100, y: 490, a: 30 }],
  },
];

export const BASE_W7_BRIEFS: Record<string, Brief> = {
  'w7-1': {
    idea: { es: 'En la Luna la gravedad es 6 veces más débil: todo cae despacio y vuela lejos.', en: 'On the Moon gravity is 6 times weaker: everything falls slowly and flies far.', pt: 'Na Lua a gravidade é 6 vezes mais fraca: tudo cai devagar e voa longe.' },
    ask: { es: '¿Vas a necesitar un salto más fuerte o más suave que en la Tierra?', en: 'Will you need a stronger or a gentler jump than on Earth?', pt: 'Você vai precisar de um salto mais forte ou mais suave que na Terra?' },
    fact: { es: 'En la Luna podrías saltar unos 3 metros de alto. ¡Pero el traje espacial pesa casi lo mismo que vos!', en: 'On the Moon you could jump about 3 meters high. But the spacesuit weighs almost as much as you do!', pt: 'Na Lua você poderia pular uns 3 metros de altura. Mas o traje espacial pesa quase o mesmo que você!' },
    diff: 4,
  },
  'w7-2': {
    idea: { es: 'Cada material responde a fuerzas distintas. Y no todas las piezas de la caja sirven.', en: 'Each material responds to different forces. And not every part in the toolbox is useful.', pt: 'Cada material responde a forças diferentes. E nem todas as peças da caixa servem.' },
    ask: { es: '¿Qué pieza vas a dejar sin usar? ¿Por qué?', en: 'Which part will you leave unused? Why?', pt: 'Que peça você vai deixar sem usar? Por quê?' },
    fact: { es: 'En los centros de reciclaje usan imanes gigantes para separar las latas de acero de las de aluminio.', en: 'Recycling centers use giant magnets to separate steel cans from aluminum ones.', pt: 'Nos centros de reciclagem, usam ímãs gigantes para separar as latas de aço das de alumínio.' },
    diff: 5,
  },
  'w7-3': {
    idea: { es: 'La energía pasa de una forma a otra: caída, arrastre, electricidad, viento.', en: 'Energy passes from one form to another: falling, dragging, electricity, wind.', pt: 'A energia passa de uma forma para outra: queda, arrasto, eletricidade, vento.' },
    ask: { es: '¿Qué tiene que tocar el interruptor? ¿Puede llegar rodando?', en: 'What has to touch the switch? Can it roll there?', pt: 'O que tem que encostar no interruptor? Pode chegar rolando?' },
    fact: { es: 'Una represa hace lo mismo: el agua cae, mueve una turbina y la turbina genera la electricidad de tu casa.', en: 'A dam does the same: water falls, spins a turbine and the turbine makes the electricity for your home.', pt: 'Uma represa faz a mesma coisa: a água cai, gira uma turbina e a turbina gera a eletricidade da sua casa.' },
    diff: 5,
  },
  'w7-4': {
    idea: { es: 'Con gravedad fuerte los saltos son cortos: vas a necesitar más impulso o más pasos.', en: 'With strong gravity jumps are short: you’ll need more push or more steps.', pt: 'Com gravidade forte os saltos são curtos: você vai precisar de mais impulso ou de mais passos.' },
    ask: { es: '¿Llega la pelota hasta la campana con un solo rebote?', en: 'Can the ball reach the bell with just one bounce?', pt: 'A bola chega até o sino com um quique só?' },
    fact: { es: 'Júpiter es tan grande que dentro entrarían más de 1.300 planetas Tierra.', en: 'Jupiter is so big that more than 1,300 Earths would fit inside it.', pt: 'Júpiter é tão grande que caberiam dentro dele mais de 1.300 planetas Terra.' },
    diff: 5,
  },
  'w7-5': {
    idea: { es: 'Buscá la acción que dispara todo lo demás. A veces un solo paso resuelve tres problemas.', en: 'Find the action that triggers everything else. Sometimes one step solves three problems.', pt: 'Procure a ação que dispara todo o resto. Às vezes um só passo resolve três problemas.' },
    ask: { es: '¿Qué tienen en común el ventilador, la cinta y la lámpara?', en: 'What do the fan, the belt and the lamp have in common?', pt: 'O que o ventilador, a esteira e a lâmpada têm em comum?' },
    fact: { es: 'Los grandes inventos en cadena de los concursos se planifican al revés: primero el final, después cada paso hacia atrás.', en: 'The giant chain inventions in contests are planned in reverse: the ending first, then each step backward.', pt: 'As grandes invenções em cadeia dos concursos são planejadas ao contrário: primeiro o final, depois cada passo para trás.' },
    diff: 4,
  },
};

export const BASE_W7_CLUES: Record<string, [LStr, LStr, LStr]> = {
  // ======================================================== WORLD 7: the lab (other planets, combined inventions)
  'w7-1': [
    { es: 'En la Luna todo pesa menos. ¿Cómo te imaginás que va a ser un salto acá?', en: 'On the Moon everything weighs less. What do you think a jump will be like here?', pt: 'Na Lua tudo pesa menos. Como você imagina que vai ser um salto aqui?' },
    { es: 'Con poca gravedad, la pelota tarda muchísimo en volver a bajar. Mientras está en el aire, ¿cuánto avanza para adelante?', en: 'With little gravity, the ball takes ages to come back down. While it’s in the air, how far does it travel forward?', pt: 'Com pouca gravidade, a bola demora muito para voltar a descer. Enquanto está no ar, quanto ela avança para a frente?' },
    { es: 'Si el invento se pasa de largo, no le agregues fuerza: probá con algo más suave. ¿Hacen falta todas las piezas?', en: 'If your invention overshoots, don’t add more power: try something gentler. Do you need every part?', pt: 'Se a invenção passar do ponto, não coloque mais força: tente algo mais suave. Você precisa de todas as peças?' },
  ],
  'w7-2': [
    { es: 'Una bola es de acero y la otra de goma. ¿Hacia dónde tiene que ir cada una para llegar a la canasta del medio?', en: 'One ball is steel and the other is rubber. Which way does each need to go to reach the middle basket?', pt: 'Uma bola é de aço e a outra de borracha. Para onde cada uma tem que ir para chegar à cesta do meio?' },
    { es: 'No todas las fuerzas sirven para todo. ¿Qué pieza tira del acero pero no de la goma? ¿Y qué le sirve a la goma?', en: 'Not every force works on everything. Which part pulls steel but not rubber? And what works for rubber?', pt: 'Nem toda força serve para tudo. Que peça puxa o aço mas não a borracha? E o que funciona para a borracha?' },
    { es: 'Resolvé una bola a la vez. Y pensá: ¿el ventilador puede mover una bola de acero?', en: 'Solve one ball at a time. And think: can a fan move a steel ball?', pt: 'Resolva uma bola de cada vez. E pense: o ventilador consegue mover uma bola de aço?' },
  ],
  'w7-3': [
    { es: 'Mirá cómo cae la caja. ¿Rueda como una pelota o se queda donde aterriza?', en: 'Watch how the crate falls. Does it roll like a ball, or stay where it lands?', pt: 'Olhe como a caixa cai. Ela rola como uma bola ou fica onde aterrissa?' },
    { es: 'Altura → movimiento → electricidad → viento. La caja ya tiene altura… ¿cómo convertís eso en un viaje hasta el interruptor? ¿Y por dónde viaja la electricidad hasta el ventilador?', en: 'Height → motion → electricity → wind. The crate already has height… how do you turn that into a trip to the switch? And how does the electricity travel to the fan?', pt: 'Altura → movimento → eletricidade → vento. A caixa já tem altura… como você transforma isso numa viagem até o interruptor? E por onde a eletricidade viaja até o ventilador?' },
    { es: 'Lo que se arrastra necesita ayuda para viajar lejos. ¿Qué pieza de tu caja puede llevar algo que no rueda?', en: 'Things that slide need help to travel far. Which part in your toolbox can carry something that doesn’t roll?', pt: 'O que vai se arrastando precisa de ajuda para ir longe. Que peça da sua caixa pode levar algo que não rola?' },
  ],
  'w7-4': [
    { es: 'En Júpiter todo cae rapidísimo{n,}. ¿Qué tan alto llega un salto acá comparado con la Tierra?', en: 'On Jupiter everything falls super fast{n,}. How high does a jump get here compared with Earth?', pt: 'Em Júpiter tudo cai rapidíssimo{n,}. Até que altura chega um salto aqui, comparado com a Terra?' },
    { es: 'Con más gravedad, la pelota pierde altura enseguida. ¿Cómo podés darle energía más de una vez en el camino?', en: 'With more gravity, the ball loses height right away. How can you give it energy more than once along the way?', pt: 'Com mais gravidade, a bola perde altura logo. Como você pode dar energia a ela mais de uma vez no caminho?' },
    { es: 'Mirá con el rastro dónde cae la pelota después del primer salto. ¿Qué podría estar esperándola ahí?', en: 'Use trails to see where the ball lands after the first jump. What could be waiting for it there?', pt: 'Use o rastro para ver onde a bola cai depois do primeiro salto. O que poderia estar esperando por ela ali?' },
  ],
  'w7-5': [
    { es: 'Fijate en el botón de arriba del muro: ¿cuántas cosas se prenden cuando lo apretan?', en: 'Look at the button on top of the wall: how many things turn on when it’s pressed?', pt: 'Repare no botão em cima do muro: quantas coisas ligam quando ele é apertado?' },
    { es: 'Pensalo de atrás para adelante: las tres metas dependen de una sola cosa. ¿Qué tiene que pasar justo antes?', en: 'Think backwards: all three goals depend on one single thing. What has to happen right before it?', pt: 'Pense de trás para a frente: as três metas dependem de uma coisa só. O que tem que acontecer logo antes?' },
    { es: 'La pelota está abajo a la izquierda y los dominós arriba del muro. ¿Qué pieza la puede mandar para arriba? ¿Necesitás todo lo de la caja?', en: 'The ball starts low on the left and the dominoes are up on the wall. Which part could send it upward? Do you need everything in the toolbox?', pt: 'A bola está embaixo, à esquerda, e os dominós em cima do muro. Que peça pode mandá-la para cima? Você precisa de tudo o que está na caixa?' },
  ],
};
