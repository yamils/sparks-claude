import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// The original levels of world 4 (ids w4-1 … w4-5).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
void B; void S;

export const BASE_W4_LEVELS: LevelData[] = [
  // ======================================================== WORLD 4
  {
    id: 'w4-1', world: 4,
    title: { es: 'Fila de dominós', en: 'Domino row', pt: 'Fila de dominós' },
    intro: { es: '¡Una fila de dominós! Con un solo empujoncito pueden caer todos.', en: 'A row of dominoes! One little push can knock them all down.', pt: 'Uma fila de dominós! Com um empurrãozinho só, todos podem cair.' },
    goals: [{ type: 'dominoes' }],
    parts: [{ t: 'ball', x: 200, y: 200 }, ...[640, 690, 740, 790, 840, 890, 940, 990, 1040].map((x) => ({ t: 'domino' as const, x, y: 737, lock: true })), S(300, 330), S(1100, 735)],
    inventory: { plank: 1 },
    hint: { es: 'Hacé que la pelota baje por una rampa y llegue con fuerza al primer dominó.', en: 'Make the ball roll down a ramp and hit the first domino hard.', pt: 'Faça a bola descer por uma rampa e chegar com força no primeiro dominó.' },
    concept: {
      title: { es: 'Reacción en cadena', en: 'Chain reaction', pt: 'Reação em cadeia' },
      text: { es: 'Cada dominó parado guarda un poquito de energía. Cuando cae, la libera y empuja al siguiente. ¡Un empujón chiquito provoca algo enorme!', en: 'Each standing domino stores a little energy. When it falls, it releases it and pushes the next one. A tiny push causes something huge!', pt: 'Cada dominó em pé guarda um pouquinho de energia. Quando cai, ele libera essa energia e empurra o próximo. Um empurrão pequenininho causa algo enorme!' },
      home: { es: 'Armá una fila de libros parados o de fichas de dominó y empujá el primero. ¿Qué distancia entre fichas funciona mejor?', en: 'Make a row of standing books or dominoes and push the first one. What spacing works best?', pt: 'Monte uma fila de livros em pé ou de peças de dominó e empurre o primeiro. Qual distância entre as peças funciona melhor?' },
    },
    solution: [{ t: 'plank', x: 220, y: 430, a: 15, w: 280 }],
  },
  {
    id: 'w4-2', world: 4,
    title: { es: 'La palanca', en: 'The lever', pt: 'A alavanca' },
    intro: { es: 'La pelota está sentada en un balancín. Si algo pesado cae del otro lado…', en: 'The ball is sitting on a seesaw. If something heavy lands on the other side…', pt: 'A bola está sentada numa gangorra. Se algo pesado cair do outro lado…' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'seesaw', x: 420, y: 700, lock: true }, { t: 'ball', x: 330, y: 640 }, { t: 'plank', x: 640, y: 600, a: 30, w: 200, lock: true }, { ...B, x: 790, y: 740 }, { t: 'wall', x: 870, y: 560, w: 280, a: 90, lock: true }, S(420, 450), S(660, 420)],
    inventory: { steelball: 1 },
    hint: { es: 'Poné la bola de acero bien alto, arriba de la punta DERECHA del balancín. ¡Mirá para dónde sale volando la pelota!', en: 'Put the steel ball up high, above the RIGHT end of the seesaw. Watch which way the ball flies!', pt: 'Coloque a bola de aço bem alto, em cima da ponta DIREITA da gangorra. Veja para onde a bola sai voando!' },
    concept: {
      title: { es: 'Las palancas', en: 'Levers', pt: 'As alavancas' },
      text: { es: 'Una palanca es una barra que gira sobre un punto de apoyo. Si empujás fuerte de un lado, el otro lado se mueve rápido para el otro lado. ¡Con palancas, los humanos movieron piedras gigantes!', en: 'A lever is a bar that turns on a pivot. Push hard on one side and the other side moves quickly the other way. With levers, people moved giant stones!', pt: 'Uma alavanca é uma barra que gira em volta de um ponto de apoio. Se você empurra forte de um lado, o outro lado se move rápido no sentido contrário. Com alavancas, as pessoas moveram pedras gigantes!' },
      home: { es: 'Poné una regla sobre un lápiz, una goma en una punta y dale un golpecito a la otra punta. ¡Catapulta casera!', en: 'Balance a ruler on a pencil, put an eraser on one end and tap the other end. Homemade catapult!', pt: 'Equilibre uma régua em cima de um lápis, coloque uma borracha numa ponta e dê um tapinha na outra ponta. Catapulta caseira!' },
    },
    solution: [{ t: 'steelball', x: 510, y: 140 }],
  },
  {
    id: 'w4-3', world: 4,
    title: { es: 'Luz en cadena', en: 'Chain of light', pt: 'Luz em cadeia' },
    intro: { es: 'Está todo oscuro… El último dominó está justo al lado del botón de la luz.', en: 'It’s all dark… The last domino is right next to the light button.', pt: 'Está tudo escuro… O último dominó está bem do lado do botão da luz.' },
    goals: [{ type: 'lampOn' }],
    parts: [
      ...[560, 610, 660, 710, 760, 810].map((x) => ({ t: 'domino' as const, x, y: 737, lock: true })),
      { t: 'button', x: 880, y: 760, lock: true }, { t: 'lamp', x: 1140, y: 732, lock: true }, S(250, 560), S(480, 600),
    ],
    inventory: { ball: 1, plank: 1 },
    hint: { es: 'Soltá la pelota desde arriba sobre una rampa que apunte a los dominós.', en: 'Drop the ball from up high onto a ramp aimed at the dominoes.', pt: 'Solte a bola lá de cima numa rampa apontada para os dominós.' },
    concept: {
      title: { es: 'Causa y efecto', en: 'Cause and effect', pt: 'Causa e efeito' },
      text: { es: 'En un invento en cadena, cada cosa provoca la siguiente: la pelota tira el dominó, el último dominó aprieta el botón y el botón prende la luz. ¡Los inventores piensan así, paso a paso!', en: 'In a chain invention, each thing causes the next: the ball knocks the domino, the last domino presses the button, and the button turns on the light. Inventors think like this, step by step!', pt: 'Numa invenção em cadeia, cada coisa provoca a seguinte: a bola derruba o dominó, o último dominó aperta o botão e o botão acende a luz. Os inventores pensam assim, passo a passo!' },
      home: { es: 'Inventá con tu familia un invento en cadena de 3 pasos con cosas de la casa. ¡Dibujala primero!', en: 'Invent a 3-step chain invention with your family using things from home. Draw it first!', pt: 'Invente com a sua família uma invenção em cadeia de 3 passos com coisas da casa. Desenhe ela primeiro!' },
    },
    solution: [{ t: 'ball', x: 200, y: 200 }, { t: 'plank', x: 320, y: 560, a: 30, w: 400 }],
  },
  {
    id: 'w4-4', world: 4,
    title: { es: 'Catapulta casera', en: 'Homemade catapult', pt: 'Catapulta caseira' },
    intro: { es: '¡Tornillo quedó del otro lado del paredón, {n}, y no ve su hueso! Esta vez el balancín lo ponés vos: con la bola de acero, lanzale el hueso por arriba. ¡Pensá bien dónde!', en: 'Tornillo is stuck on the other side of the big wall, {n}, and he can’t see his bone! This time you place the seesaw: use the steel ball to throw the bone over to him. Think carefully about where!', pt: 'O Tornillo ficou do outro lado do paredão, {n}, e não consegue ver o osso dele! Desta vez é você quem coloca a gangorra: com a bola de aço, jogue o osso por cima. Pense bem onde!' },
    goals: [{ type: 'happy', who: 'puppy' }],
    parts: [{ t: 'steelball', x: 560, y: 80, wt: 2 }, { t: 'wall', x: 760, y: 652, w: 240, a: 90, lock: true }, { t: 'puppy', x: 1150, y: 750, f: true, lock: true }, { t: 'bone', x: 400, y: 600, lock: true }, S(560, 300), S(660, 160)],
    inventory: { seesaw: 1, ball: 1, plank: 1 },
    hint: { es: 'El hueso y la bola de acero caen derecho. Poné el balancín entre los dos: el hueso tiene que caer en la punta IZQUIERDA y la bola de acero en la DERECHA.', en: 'The bone and the steel ball both drop straight down. Put the seesaw between them: the bone must land on the LEFT end and the steel ball on the RIGHT end.', pt: 'O osso e a bola de aço caem reto. Coloque a gangorra entre os dois: o osso tem que cair na ponta ESQUERDA e a bola de aço na DIREITA.' },
    concept: {
      title: { es: 'Fuerza y velocidad', en: 'Force and speed', pt: 'Força e velocidade' },
      text: { es: 'Del lado donde cae la bola pesada hay mucha fuerza. Del otro lado, la palanca la convierte en velocidad. Cuanto más alto y más pesado cae el peso, ¡más lejos vuela lo que está del otro lado!', en: 'On the side where the heavy ball lands there is a lot of force. On the other side, the lever turns it into speed. The higher and heavier the falling weight, the farther the thing on the other end flies!', pt: 'Do lado onde a bola pesada cai, tem muita força. Do outro lado, a alavanca transforma essa força em velocidade. Quanto mais alto e mais pesado for o peso que cai, mais longe voa o que está do outro lado!' },
      home: { es: 'Con la catapulta de regla, probá soltar la goma desde más alto. ¿Llega más lejos?', en: 'With your ruler catapult, try dropping the eraser from higher up. Does it go farther?', pt: 'Com a catapulta de régua, tente soltar a borracha de mais alto. Ela vai mais longe?' },
    },
    solution: [{ t: 'seesaw', x: 490, y: 680 }],
  },
  {
    id: 'w4-5', world: 4,
    title: { es: 'El gran invento', en: 'The great invention', pt: 'A grande invenção' },
    intro: { es: '¡El desafío final! Pelota, dominós, botón, ventilador, globo… ¡y luz! Todo tiene que funcionar junto.', en: 'The final challenge! Ball, dominoes, button, fan, balloon… and light! Everything has to work together.', pt: 'O desafio final! Bola, dominós, botão, ventilador, balão… e luz! Tudo tem que funcionar junto.' },
    goals: [{ type: 'popBalloons' }, { type: 'lampOn' }],
    parts: [{ t: 'ball', x: 100, y: 80 }, { t: 'wall', x: 800, y: 420, w: 440, lock: true }, ...[640, 690, 740, 790, 840].map((x) => ({ t: 'domino' as const, x, y: 365, lock: true })), { t: 'button', x: 930, y: 387, lock: true }, { t: 'lamp', x: 1210, y: 732, lock: true }, { t: 'plank', x: 480, y: 600, w: 560, lock: true }, { t: 'fan', x: 250, y: 680, off: true, lock: true }, { t: 'balloon', x: 360, y: 700 }, { t: 'cactus', x: 700, y: 640, a: 180, lock: true }, S(330, 330), S(990, 360)],
    inventory: { plank: 2, trampoline: 1 },
    hint: { es: 'Llevá la pelota hasta los dominós. El último va a apretar el botón, que prende el ventilador y la luz.', en: 'Get the ball to the dominoes. The last one will press the button, which turns on the fan and the light.', pt: 'Leve a bola até os dominós. O último vai apertar o botão, que liga o ventilador e a luz.' },
    concept: {
      title: { es: '¡Sos un inventor!', en: 'You’re an inventor!', pt: 'Você é um inventor!' },
      text: { es: 'Usaste gravedad, rampas, energía, reacciones en cadena, electricidad y fuerza del viento, todo en un solo invento. Así trabajan los ingenieros: juntan ideas simples para resolver problemas grandes.', en: 'You used gravity, ramps, energy, chain reactions, electricity and wind force, all in one invention. That’s how engineers work: they combine simple ideas to solve big problems.', pt: 'Você usou gravidade, rampas, energia, reações em cadeia, eletricidade e força do vento, tudo numa invenção só. É assim que os engenheiros trabalham: juntam ideias simples para resolver problemas grandes.' },
      home: { es: 'Ahora andá al Taller libre y creá tu propio invento loco. ¡Después compartila con un código!', en: 'Now go to the Free workshop and build your own wacky invention. Then share it with a code!', pt: 'Agora vá para a Oficina livre e crie a sua própria invenção maluca. Depois compartilhe com um código!' },
    },
    solution: [{ t: 'plank', x: 280, y: 300, a: 15, w: 480 }],
  },

];

export const BASE_W4_BRIEFS: Record<string, Brief> = {
  'w4-1': {
    idea: { es: 'Un empujoncito puede desatar algo enorme: cada dominó libera energía y empuja al siguiente.', en: 'A tiny push can unleash something huge: each domino releases energy and pushes the next.', pt: 'Um empurrãozinho pode desencadear algo enorme: cada dominó libera energia e empurra o próximo.' },
    ask: { es: '¿Alcanza con tirar el primer dominó para que caigan todos?', en: 'Is knocking down the first domino enough to topple them all?', pt: 'Basta derrubar o primeiro dominó para todos caírem?' },
    fact: { es: 'Un dominó puede tirar a otro 1,5 veces más grande. Con 29 fichas, cada una más grande, ¡la última sería tan alta como un edificio!', en: 'A domino can topple one 1.5 times bigger. With 29 growing dominoes, the last would be as tall as a skyscraper!', pt: 'Um dominó consegue derrubar outro 1,5 vez maior. Com 29 peças, cada uma maior que a anterior, a última seria alta como um prédio!' },
    diff: 1,
  },
  'w4-2': {
    idea: { es: 'La palanca gira sobre un punto de apoyo: si un lado baja, el otro sube.', en: 'A lever turns on a pivot: when one side goes down, the other goes up.', pt: 'A alavanca gira em volta de um ponto de apoio: se um lado desce, o outro sobe.' },
    ask: { es: 'Si la bola de acero cae de más alto, ¿la pelota vuela más o menos?', en: 'If the steel ball drops from higher, will the ball fly more or less?', pt: 'Se a bola de aço cair de mais alto, a bola voa mais ou menos?' },
    fact: { es: 'Arquímedes dijo: "Dadme un punto de apoyo y moveré el mundo". Con una palanca lo bastante larga, ¡tenía razón!', en: 'Archimedes said: “Give me a place to stand and I will move the world.” With a long enough lever, he was right!', pt: 'Arquimedes disse: “Deem-me um ponto de apoio e moverei o mundo”. Com uma alavanca comprida o bastante, ele tinha razão!' },
    diff: 2,
  },
  'w4-3': {
    idea: { es: 'En un invento en cadena, cada paso provoca el siguiente. Pensá de atrás para adelante.', en: 'In a chain invention, each step causes the next. Think backwards from the goal.', pt: 'Numa invenção em cadeia, cada passo provoca o seguinte. Pense de trás para a frente.' },
    ask: { es: '¿Qué tiene que apretar el botón? ¿Y qué tiene que mover a eso?', en: 'What has to press the button? And what has to move that?', pt: 'O que tem que apertar o botão? E o que tem que mover essa coisa?' },
    fact: { es: 'Los ingenieros usan "diagramas de causa y efecto" para encontrar fallas: preguntan "¿por qué?" paso a paso, igual que vos.', en: 'Engineers use “cause and effect diagrams” to find faults: they ask “why?” step by step, just like you.', pt: 'Os engenheiros usam “diagramas de causa e efeito” para encontrar falhas: perguntam “por quê?” passo a passo, igualzinho a você.' },
    diff: 1,
  },
  'w4-4': {
    idea: { es: 'La catapulta lanza hacia el lado donde cae el peso. ¡Ubicala con cuidado!', en: 'A catapult launches toward the side where the weight lands. Place it carefully!', pt: 'A catapulta lança para o lado onde o peso cai. Posicione com cuidado!' },
    ask: { es: '¿De qué lado del balancín tiene que caer la bola de acero para que el hueso vuele hacia Tornillo?', en: 'On which side of the seesaw should the steel ball land so the bone flies toward Tornillo?', pt: 'De que lado da gangorra a bola de aço tem que cair para o osso voar até o Tornillo?' },
    fact: { es: 'Hace casi 2.000 años ya existían catapultas que lanzaban piedras a cientos de metros, usando palancas y cuerdas retorcidas.', en: 'Almost 2,000 years ago, catapults could hurl stones hundreds of meters using levers and twisted ropes.', pt: 'Há quase 2.000 anos já existiam catapultas que lançavam pedras a centenas de metros, usando alavancas e cordas torcidas.' },
    diff: 2,
  },
  'w4-5': {
    idea: { es: 'Gravedad, dominós, electricidad y viento, todo junto. Seguí el camino de la energía.', en: 'Gravity, dominoes, electricity and wind, all together. Follow the path of the energy.', pt: 'Gravidade, dominós, eletricidade e vento, tudo junto. Siga o caminho da energia.' },
    ask: { es: '¿Cuál es el primer paso de la cadena? ¿Y el último?', en: 'What’s the first step of the chain? And the last?', pt: 'Qual é o primeiro passo da cadeia? E o último?' },
    fact: { es: 'Hay concursos de inventos en cadena donde equipos arman inventos de cientos de pasos solo para hacer algo simple, ¡como regar una planta!', en: 'There are chain-reaction machine contests where teams build machines with hundreds of steps just to do something simple, like water a plant!', pt: 'Existem concursos de invenções em cadeia em que equipes montam invenções de centenas de passos só para fazer algo simples, como regar uma planta!' },
    diff: 4,
  },
};

export const BASE_W4_CLUES: Record<string, [LStr, LStr, LStr]> = {
  // ======================================================== WORLD 4: the factory (levers and chain reactions)
  'w4-1': [
    { es: 'Mirá dónde está la pelota y dónde empieza la fila de dominós. ¿Se van a encontrar solos?', en: 'Look where the ball is and where the row of dominoes starts. Will they meet on their own?', pt: 'Veja onde está a bola e onde começa a fila de dominós. Elas vão se encontrar sozinhas?' },
    { es: 'Una pelota que viene rodando trae energía de movimiento. ¿Cómo hacés para que la pelota se acerque a la fila?', en: 'A rolling ball carries motion energy. How can you get the ball moving toward the row?', pt: 'Uma bola que vem rolando traz energia de movimento. Como você faz para a bola chegar perto da fila?' },
    { es: 'Si la pelota llega muy despacito, quizás el dominó ni se mueve. ¿Qué cambia si la rampa arranca más arriba?', en: 'If the ball arrives very slowly, the domino might not even budge. What changes if the ramp starts higher?', pt: 'Se a bola chegar muito devagarinho, talvez o dominó nem se mexa. O que muda se a rampa começar mais alto?' },
  ],
  'w4-2': [
    { es: 'La pelota está sentada en una punta del balancín. ¿Qué pasa con esa punta si la otra baja de golpe?', en: 'The ball sits on one end of the seesaw. What happens to that end if the other one drops suddenly?', pt: 'A bola está sentada numa ponta da gangorra. O que acontece com essa ponta se a outra descer de repente?' },
    { es: 'En una palanca, si un lado baja, el otro sube. ¿Qué pasaría si algo pesado aterriza de golpe en la punta vacía?', en: 'On a lever, when one side goes down, the other goes up. What would happen if something heavy suddenly landed on the empty end?', pt: 'Numa alavanca, se um lado desce, o outro sobe. O que aconteceria se algo pesado caísse de repente na ponta vazia?' },
    { es: 'Fijate para qué lado queda la canasta. Y probá soltar la bola de acero desde distintas alturas: ¿cambia el vuelo?', en: 'Notice which side the basket is on. And try dropping the steel ball from different heights: does the flight change?', pt: 'Repare de que lado está a cesta. E tente soltar a bola de aço de alturas diferentes: o voo muda?' },
  ],
  'w4-3': [
    { es: 'Mirá el final del invento: ¿qué toca el último dominó cuando cae?', en: 'Look at the end of the invention: what does the last domino hit when it falls?', pt: 'Olhe o final da invenção: o que o último dominó toca quando cai?' },
    { es: 'Pensalo de atrás para adelante: luz ← botón ← dominós ← ¿qué cosa?', en: 'Think backwards: light ← button ← dominoes ← what?', pt: 'Pense de trás para a frente: luz ← botão ← dominós ← o quê?' },
    { es: 'Esta vez la pelota también la ponés vos. ¿Desde dónde tendría que arrancar para llegar con fuerza?', en: 'This time you place the ball too. Where should it start so it arrives with some punch?', pt: 'Desta vez a bola também é você quem coloca. De onde ela teria que sair para chegar com força?' },
  ],
  'w4-4': [
    { es: '¿Para dónde va a caer la bola de acero? Fijate bien qué hay justo debajo.', en: 'Where will the steel ball fall? Look closely at what’s right below it.', pt: 'Para onde a bola de aço vai cair? Olhe bem o que tem logo embaixo dela.' },
    { es: 'La palanca convierte la fuerza de la bola pesada en velocidad del otro lado. ¿Qué necesita haber en ese otro lado?', en: 'The lever turns the heavy ball’s force into speed on the other side. What needs to be on that other side?', pt: 'A alavanca transforma a força da bola pesada em velocidade do outro lado. O que precisa estar desse outro lado?' },
    { es: 'Tornillo solo camina hacia el hueso cuando lo ve. ¿Qué tiene que pasar por arriba del paredón? ¿Te sirven todas las piezas de la caja?', en: 'Tornillo only walks to his bone once he sees it. What has to fly over the big wall? Do you need every part in the toolbox?', pt: 'O Tornillo só anda até o osso quando consegue ver ele. O que tem que passar por cima do paredão? Você precisa de todas as peças da caixa?' },
  ],
  'w4-5': [
    { es: '¿Qué cosa prende el ventilador y la luz? Seguí los pasos del invento desde el final.', en: 'What turns on the fan and the light? Follow the invention’s steps from the end.', pt: 'O que liga o ventilador e a luz? Siga os passos da invenção a partir do final.' },
    { es: 'Es una reacción en cadena: si se mueve la primera pieza, las demás se encadenan solas. ¿Qué pieza tiene que llegar a los dominós?', en: 'It’s a chain reaction: once the first piece moves, the rest follow on their own. What has to reach the dominoes?', pt: 'É uma reação em cadeia: se a primeira peça se mexe, as outras vão junto sozinhas. Que peça tem que chegar aos dominós?' },
    { es: 'Mirá dónde está la pelota y dónde están los dominós. ¿Hace falta un camino largo o alcanza con uno corto?', en: 'Look where the ball is and where the dominoes are. Do you need a long path, or will a short one do?', pt: 'Veja onde está a bola e onde estão os dominós. Precisa de um caminho longo ou basta um curto?' },
  ],
};
