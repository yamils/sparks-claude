import type { LStr, LevelData, Placement } from '../../core/types';
import type { Brief } from '../briefs';
import { plugPoint } from '../../core/links';

// Extra levels for world 10 (ids w10-6 .. w10-8), using the newer mechanics.
// The Clock Tower after the Bell of Time rang: the whole workshop gang joins in for the
// biggest inventions of the game — belts, cords, cables, animals, bells and confetti together.
const S = (x: number, y: number): Placement => ({ t: 'spark', x, y });
/** a cable from one part's plug to another's (the way the editor stores it) */
const wire = (a: Placement, b: Placement, lock = true): Placement => {
  const p = plugPoint(a), q = plugPoint(b);
  return { t: 'cable', x: Math.round(p.x), y: Math.round(p.y), x2: Math.round(q.x), y2: Math.round(q.y), ...(lock ? { lock: true } : {}) };
};

// ---------------------------------------------------------------- w10-6: Tornillo starts the clock
const r6 = {
  bat: { t: 'battery', x: 260, y: 520, lock: true } as Placement,
  sw: { t: 'switch', x: 400, y: 758, lock: true } as Placement,
  conv: { t: 'conveyor', x: 640, y: 400, w: 280, off: true, lock: true } as Placement,
  ham: { t: 'hamster', x: 1170, y: 703, lock: true } as Placement,
  gen: { t: 'generator', x: 960, y: 720, lock: true } as Placement,
  lamp: { t: 'lamp', x: 800, y: 732, lock: true } as Placement,
};
// ---------------------------------------------------------------- w10-7: the clock weight
const r7 = {
  wheel: { t: 'wheel', x: 600, y: 120, w: 40, lock: true } as Placement,
  gen: { t: 'generator', x: 900, y: 720, lock: true } as Placement,
  lamp: { t: 'lamp', x: 1060, y: 732, lock: true } as Placement,
  can: { t: 'cannon', x: 1180, y: 730, f: true, lock: true } as Placement,
};
// ---------------------------------------------------------------- w10-8: fix the great clock
const r8 = {
  bat: { t: 'battery', x: 120, y: 420, lock: true } as Placement,
  sw: { t: 'switch', x: 330, y: 758, lock: true } as Placement,
  conv: { t: 'conveyor', x: 260, y: 200, w: 240, off: true, lock: true } as Placement,
  ham: { t: 'hamster', x: 960, y: 703, lock: true } as Placement,
  gen: { t: 'generator', x: 1180, y: 720, lock: true } as Placement,
  lamp: { t: 'lamp', x: 1180, y: 300, lock: true } as Placement,
  can: { t: 'cannon', x: 1060, y: 730, f: true, lock: true } as Placement,
};

export const PLUS_W10_LEVELS: LevelData[] = [
  {
    id: 'w10-6', world: 10,
    title: { es: 'Tornillo da la hora', en: 'Tornillo strikes the hour', pt: 'Tornillo marca a hora' },
    intro: {
      es: '¡Tornillo subió a la Torre del Reloj, {n}! Cuando ve su hueso camina derechito hacia él, y aprieta todo lo que pisa en el camino. ¿Dónde tiene que estar el hueso para que arranque el reloj?',
      en: 'Tornillo climbed up the Clock Tower, {n}! When he sees his bone he walks straight toward it, pressing whatever he steps on along the way. Where should the bone be so the clock starts?',
      pt: 'O Tornillo subiu na Torre do Relógio, {n}! Quando ele vê o osso, anda direitinho até ele e aperta tudo o que pisa no caminho. Onde o osso tem que estar para o relógio começar a funcionar?',
    },
    goals: [{ type: 'happy', who: 'puppy' }, { type: 'ringBell' }, { type: 'lampOn' }],
    parts: [
      { t: 'puppy', x: 100, y: 750 },
      r6.bat, { t: 'wall', x: 260, y: 557, w: 120, lock: true }, r6.sw, r6.conv, wire(r6.bat, r6.sw), wire(r6.sw, r6.conv),
      { t: 'steelball', x: 560, y: 367 }, { t: 'bell', x: 860, y: 520, lock: true },
      r6.ham, r6.gen, r6.lamp,
      S(300, 735), S(840, 420),
    ],
    inventory: { bone: 1, belt: 1, cable: 1, ball: 1, plank: 1 },
    hint: {
      es: 'Tirá el hueso al piso del otro lado del interruptor (más o menos debajo del medio de la cinta): Tornillo lo pisa al caminar. El talán de la campana despierta a Rulo: una correa de su rueda al generador y un cable del generador a la lámpara.',
      en: 'Drop the bone on the floor beyond the switch (about under the middle of the conveyor): Tornillo steps on it as he walks. The bell’s clang wakes Rulo: a belt from his wheel to the generator and a cable from the generator to the lamp.',
      pt: 'Jogue o osso no chão do outro lado do interruptor (mais ou menos embaixo do meio da esteira): o Tornillo pisa no interruptor ao andar. O blém-blém do sino acorda o Rulo: uma correia da rodinha dele até o gerador e um fio do gerador até a lâmpada.',
    },
    concept: {
      title: { es: 'Un invento con muchos amigos', en: 'An invention with many friends', pt: 'Uma invenção com muitos amigos' },
      text: {
        es: 'Tornillo camina hacia el hueso (energía de sus músculos) y su peso cierra el interruptor: la pila manda corriente a la cinta, que lleva la bola de acero hasta la campana. El golpe hace vibrar la campana y el sonido viaja por el aire hasta Rulo, que despierta y hace girar el generador. ¡La energía pasó por un perro, un motor, un sonido y un hámster!',
        en: 'Tornillo walks to his bone (energy from his muscles) and his weight closes the switch: the battery sends current to the conveyor, which carries the steel ball to the bell. The hit makes the bell vibrate and the sound travels through the air to Rulo, who wakes up and turns the generator. The energy went through a dog, a motor, a sound and a hamster!',
        pt: 'O Tornillo anda até o osso (energia dos músculos dele) e o peso dele fecha o interruptor: a pilha manda corrente para a esteira, que leva a bola de aço até o sino. A batida faz o sino vibrar e o som viaja pelo ar até o Rulo, que acorda e faz o gerador girar. A energia passou por um cachorro, um motor, um som e um hamster!',
      },
      home: {
        es: 'Armá una cadena con lo que tengas: una bolita que baja por un libro inclinado, choca un vasito, el vasito empuja un lápiz… ¿Cuántos pasos lográs antes de que algo falle?',
        en: 'Build a chain with whatever you have: a marble rolls down a tilted book, hits a cup, the cup pushes a pencil… How many steps can you get before something fails?',
        pt: 'Monte uma cadeia com o que você tiver: uma bolinha desce por um livro inclinado, bate num copinho, o copinho empurra um lápis… Quantos passos você consegue antes de algo falhar?',
      },
    },
    solution: [
      { t: 'bone', x: 620, y: 755 },
      { t: 'belt', x: 1170, y: 703, x2: 960, y2: 720 },
      wire(r6.gen, r6.lamp, false),
    ],
  },
  {
    id: 'w10-7', world: 10,
    title: { es: 'La pesa del reloj', en: 'The clock weight', pt: 'O peso do relógio' },
    intro: {
      es: 'Los relojes de torre antiguos no tenían pilas, {n}: los movía una pesa que bajaba despacito colgada de una soga. Colgá una pesa de un lado de la rueda y la pelota del otro: atá la soga a la pesa, pasala por la rueda y llevala hasta la pelota.',
      en: 'Old tower clocks had no batteries, {n}: they were driven by a weight slowly going down on a cord. Hang a weight on one side of the wheel and the ball on the other: tie the cord to the weight, run it over the wheel and on to the ball.',
      pt: 'Os relógios de torre antigos não tinham pilhas, {n}: eles eram movidos por um peso que descia devagarinho, pendurado numa corda. Pendure um peso de um lado da roda e a bola do outro: amarre a corda no peso, passe pela roda e leve até a bola.',
    },
    goals: [{ type: 'ringBell' }, { type: 'lampOn' }, { type: 'fireConfetti' }],
    parts: [
      r7.wheel, r7.gen, r7.lamp, r7.can, wire(r7.lamp, r7.can),
      { t: 'ball', x: 640, y: 750 }, { t: 'bell', x: 640, y: 400, lock: true },
      S(560, 520), S(640, 600),
    ],
    inventory: { steelball: 1, cord: 1, belt: 1, cable: 1, balloon: 1, spring: 1 },
    hint: {
      es: 'Poné la bola de acero en el aire, justo debajo del borde izquierdo de la rueda. Atá la soga de la bola de acero, pasando por la rueda, hasta la pelota. Después una correa de la rueda al generador y un cable del generador a la lámpara.',
      en: 'Put the steel ball in the air, right under the wheel’s left edge. Tie the cord from the steel ball, over the wheel, to the ball. Then a belt from the wheel to the generator and a cable from the generator to the lamp.',
      pt: 'Coloque a bola de aço no ar, bem embaixo da borda esquerda da roda. Amarre a corda da bola de aço, passando pela roda, até a bola. Depois uma correia da roda até o gerador e um fio do gerador até a lâmpada.',
    },
    concept: {
      title: { es: 'La energía de una pesa', en: 'The energy of a weight', pt: 'A energia de um peso' },
      text: {
        es: 'Una pesa levantada guarda energía de altura. Al bajar, tira de la soga: la rueda gira y, del otro lado, la pelota liviana sube hasta la campana. Gana el lado más pesado. El giro de la rueda pasa por la correa al generador y se vuelve electricidad para la lámpara y el cañón. Los relojes de torre usaban pesas así: ¡había que subirlas a mano cada semana!',
        en: 'A raised weight stores height energy. As it goes down it pulls the cord: the wheel turns and, on the other side, the light ball rises to the bell. The heavier side wins. The wheel’s spin goes through the belt to the generator and becomes electricity for the lamp and the cannon. Tower clocks used weights like this: someone had to wind them back up by hand every week!',
        pt: 'Um peso levantado guarda energia de altura. Ao descer, ele puxa a corda: a roda gira e, do outro lado, a bola leve sobe até o sino. Ganha o lado mais pesado. O giro da roda passa pela correia até o gerador e vira eletricidade para a lâmpada e o canhão. Os relógios de torre usavam pesos assim: alguém tinha que subi-los com a mão toda semana!',
      },
      home: {
        es: 'Pasá un hilo por el picaporte de una puerta y atá una cartuchera en una punta y una goma en la otra. Soltalas: ¿cuál sube y cuál baja? ¿Qué pasa si cambiás la goma por algo más pesado?',
        en: 'Run a string over a door handle and tie a pencil case to one end and an eraser to the other. Let go: which one goes up and which goes down? What if you swap the eraser for something heavier?',
        pt: 'Passe um barbante pela maçaneta de uma porta e amarre um estojo numa ponta e uma borracha na outra. Solte: qual sobe e qual desce? E se você trocar a borracha por algo mais pesado?',
      },
    },
    solution: [
      { t: 'steelball', x: 560, y: 300 },
      { t: 'cord', x: 560, y: 300, px: 600, py: 120, x2: 640, y2: 750 },
      { t: 'belt', x: 600, y: 120, x2: 900, y2: 720 },
      wire(r7.gen, r7.lamp, false),
    ],
  },
  {
    id: 'w10-8', world: 10,
    title: { es: '¡Arreglá el invento! El gran reloj', en: 'Fix the invention! The Great Clock', pt: 'Conserte a invenção! O Grande Relógio' },
    intro: {
      es: '¡El último invento del Taller, {n}! Tornillo, Rulo y Pipa armaron juntos el gran reloj de la torre: cinco metas en una sola cadena. Pero falta la rampa de la campana y se cortó la correa de Rulo. ¡Arreglalo y que suenen las campanas!',
      en: 'The workshop’s last invention, {n}! Tornillo, Rulo and Pipa built the tower’s Great Clock together: five goals in a single chain. But the bell’s ramp is missing and Rulo’s belt snapped. Fix it and let the bells ring!',
      pt: 'A última invenção da Oficina, {n}! Tornillo, Rulo e Pipa montaram juntos o Grande Relógio da torre: cinco metas numa só cadeia. Mas falta a rampa do sino e a correia do Rulo arrebentou. Conserte tudo e deixe os sinos tocarem!',
    },
    goals: [{ type: 'happy', who: 'puppy' }, { type: 'ringBell' }, { type: 'lampOn' }, { type: 'happy', who: 'bird' }, { type: 'fireConfetti' }],
    parts: [
      { t: 'puppy', x: 80, y: 750 }, { t: 'bone', x: 560, y: 755 },
      r8.bat, { t: 'wall', x: 120, y: 457, w: 120, lock: true }, r8.sw, r8.conv, wire(r8.bat, r8.sw), wire(r8.sw, r8.conv),
      { t: 'steelball', x: 200, y: 167 }, { t: 'bell', x: 700, y: 380, lock: true }, { t: 'basket', x: 650, y: 740, lock: true },
      r8.ham, r8.gen, r8.lamp, { t: 'wall', x: 1180, y: 360, w: 120, lock: true }, r8.can, wire(r8.gen, r8.lamp), wire(r8.lamp, r8.can),
      { t: 'bird', x: 840, y: 750 },
      S(480, 270), S(1000, 470),
    ],
    inventory: { plank: 1, belt: 1, cable: 1, wheel: 1, bell: 1 },
    hint: {
      es: 'La tabla va inclinada bajando hacia la derecha, entre el final de la cinta y la campana: la bola de acero rueda por ella y choca la campana. La correa va de la rueda de Rulo al generador.',
      en: 'The plank goes tilted down to the right, between the end of the conveyor and the bell: the steel ball rolls along it and hits the bell. The belt goes from Rulo’s wheel to the generator.',
      pt: 'A tábua vai inclinada, descendo para a direita, entre o fim da esteira e o sino: a bola de aço rola por ela e bate no sino. A correia vai da rodinha do Rulo até o gerador.',
    },
    concept: {
      title: { es: 'El gran sistema', en: 'The great system', pt: 'O grande sistema' },
      text: {
        es: 'Un reloj de torre es una cadena de máquinas simples. Acá la energía de Tornillo cierra un circuito, la pila mueve la cinta, la bola cae por la rampa (energía de altura), la campana convierte el golpe en sonido, el sonido despierta a Rulo, su rueda mueve el generador y la electricidad prende la luz que guía a Pipa y dispara el confeti. ¡Si falta una sola pieza, se corta toda la cadena!',
        en: 'A tower clock is a chain of simple machines. Here Tornillo’s energy closes a circuit, the battery moves the conveyor, the ball rolls down the ramp (height energy), the bell turns the hit into sound, the sound wakes Rulo, his wheel turns the generator and the electricity lights the lamp that guides Pipa and fires the confetti. If a single part is missing, the whole chain breaks!',
        pt: 'Um relógio de torre é uma cadeia de máquinas simples. Aqui a energia do Tornillo fecha um circuito, a pilha move a esteira, a bola cai pela rampa (energia de altura), o sino transforma a batida em som, o som acorda o Rulo, a rodinha dele move o gerador e a eletricidade acende a luz que guia a Pipa e dispara o confete. Se faltar uma única peça, a cadeia inteira para!',
      },
      home: {
        es: 'Pensá en una máquina de tu casa (un lavarropas, una bici, un secador). Hacé una lista de cada paso de energía, desde el enchufe o tus piernas hasta lo que hace. ¿Cuántos pasos encontraste?',
        en: 'Think of a machine at home (a washing machine, a bike, a hair dryer). List every energy step, from the socket or your legs to what it does. How many steps did you find?',
        pt: 'Pense numa máquina da sua casa (uma máquina de lavar, uma bicicleta, um secador de cabelo). Faça uma lista de cada passo de energia, desde a tomada ou as suas pernas até o que ela faz. Quantos passos você encontrou?',
      },
    },
    solution: [
      { t: 'plank', x: 480, y: 300, w: 200, a: 30 },
      { t: 'belt', x: 960, y: 703, x2: 1180, y2: 720 },
    ],
  },
];

export const PLUS_W10_BRIEFS: Record<string, Brief> = {
  'w10-6': {
    idea: { es: 'Los animales también pueden ser parte de un invento: Tornillo camina hacia lo que ve, y Rulo corre cuando algo lo asusta.', en: 'Animals can be part of an invention too: Tornillo walks toward what he sees, and Rulo runs when something startles him.', pt: 'Os animais também podem fazer parte de uma invenção: o Tornillo anda até o que vê, e o Rulo corre quando algo o assusta.' },
    ask: { es: 'Si el hueso queda antes del interruptor, ¿Tornillo lo va a pisar?', en: 'If the bone lands before the switch, will Tornillo ever step on it?', pt: 'Se o osso ficar antes do interruptor, o Tornillo vai pisar nele?' },
    fact: { es: 'Muchos relojes de torre tienen autómatas: muñecos que salen y golpean la campana a cada hora. ¡El de Praga funciona desde 1410!', en: 'Many tower clocks have automatons: figures that come out and strike the bell every hour. The one in Prague has been working since 1410!', pt: 'Muitos relógios de torre têm autômatos: bonecos que saem e batem no sino a cada hora. O de Praga funciona desde 1410!' },
    diff: 4,
  },
  'w10-7': {
    idea: { es: 'Una pesa que baja guarda energía y la va soltando: puede mover una rueda, levantar otra cosa y hasta hacer electricidad.', en: 'A falling weight stores energy and lets it out: it can turn a wheel, lift something else and even make electricity.', pt: 'Um peso que desce guarda energia e vai soltando aos poucos: pode girar uma roda, levantar outra coisa e até fazer eletricidade.' },
    ask: { es: 'Si colgás algo más liviano que la pelota del otro lado de la rueda, ¿quién sube y quién baja?', en: 'If you hang something lighter than the ball on the other side of the wheel, which one goes up and which goes down?', pt: 'Se você pendurar algo mais leve que a bola do outro lado da roda, quem sobe e quem desce?' },
    fact: { es: 'El Big Ben de Londres tiene pesas de más de una tonelada colgadas adentro de la torre. Antes se las subía a mano con una manivela, durante horas.', en: 'London’s Big Ben has weights of more than a ton hanging inside the tower. They used to be wound up by hand with a crank, for hours.', pt: 'O Big Ben de Londres tem pesos de mais de uma tonelada pendurados dentro da torre. Antigamente eles eram subidos à mão com uma manivela, durante horas.' },
    diff: 5,
  },
  'w10-8': {
    idea: { es: 'En una cadena larga, cada paso depende del anterior. Mirá el invento andar y encontrá el primer paso que falla.', en: 'In a long chain, every step depends on the one before. Watch the invention run and find the first step that fails.', pt: 'Numa cadeia comprida, cada passo depende do anterior. Olhe a invenção funcionar e encontre o primeiro passo que falha.' },
    ask: { es: 'Cuando la bola de acero se cae de la cinta, ¿adónde va? ¿Llega a la campana?', en: 'When the steel ball falls off the conveyor, where does it go? Does it reach the bell?', pt: 'Quando a bola de aço cai da esteira, para onde ela vai? Ela chega ao sino?' },
    fact: { es: 'Las máquinas de Rube Goldberg son inventos larguísimos y divertidos para hacer algo simple. ¡Hay concursos donde las más locas tienen cientos de pasos!', en: 'Rube Goldberg machines are super long, fun inventions that do something simple. There are contests where the craziest ones have hundreds of steps!', pt: 'As máquinas de Rube Goldberg são invenções compridíssimas e divertidas para fazer uma coisa simples. Tem concursos em que as mais malucas têm centenas de passos!' },
    diff: 5,
  },
};

export const PLUS_W10_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w10-6': [
    { es: 'Tornillo se queda quieto. ¿Qué tiene que ver para empezar a caminar?', en: 'Tornillo stays still. What does he have to see to start walking?', pt: 'O Tornillo fica parado. O que ele precisa ver para começar a andar?' },
    { es: 'Tornillo para justo antes de llegar al hueso. ¿Qué pieza del piso tiene que pisar antes de frenar?', en: 'Tornillo stops just before he reaches the bone. Which part on the floor must he step on before he stops?', pt: 'O Tornillo para logo antes de chegar ao osso. Em qual peça do chão ele tem que pisar antes de parar?' },
    { es: 'Cuando suena la campana, Rulo corre, pero la lámpara sigue apagada. ¿Qué une su rueda con la electricidad?', en: 'When the bell rings Rulo runs, but the lamp stays dark. What links his wheel to the electricity?', pt: 'Quando o sino toca, o Rulo corre, mas a lâmpada continua apagada. O que liga a rodinha dele à eletricidade?' },
  ],
  'w10-7': [
    { es: 'La rueda está sola arriba y la pelota en el piso. ¿Qué haría girar la rueda?', en: 'The wheel is alone up high and the ball is on the floor. What would make the wheel turn?', pt: 'A roda está sozinha lá em cima e a bola, no chão. O que faria a roda girar?' },
    { es: 'Con una soga sobre una rueda, si un lado baja el otro sube. ¿Qué lado tiene que pesar más para que la pelota suba?', en: 'With a cord over a wheel, if one side goes down the other goes up. Which side must be heavier for the ball to rise?', pt: 'Com uma corda sobre uma roda, se um lado desce, o outro sobe. Qual lado tem que pesar mais para a bola subir?' },
    { es: 'La rueda gira, pero el generador no se entera. Pensá cómo pasaba el giro de Rulo al generador en la mina.', en: 'The wheel turns, but the generator doesn’t notice. Think about how Rulo’s spin reached the generator in the mine.', pt: 'A roda gira, mas o gerador nem fica sabendo. Pense em como o giro do Rulo chegava ao gerador na mina.' },
  ],
  'w10-8': [
    { es: 'Dale play sin tocar nada y seguí la bola de acero con la vista. ¿Dónde se pierde?', en: 'Tap Go! without touching anything and follow the steel ball with your eyes. Where does it get lost?', pt: 'Aperte Começar! sem mexer em nada e siga a bola de aço com os olhos. Onde ela se perde?' },
    { es: 'Algo que cae puede cambiar de dirección si encuentra una superficie inclinada. ¿Hacia dónde está la campana?', en: 'A falling thing can change direction if it meets a sloping surface. Which way is the bell?', pt: 'Uma coisa que cai pode mudar de direção se encontrar uma superfície inclinada. Para que lado está o sino?' },
    { es: 'Cuando la campana suena, Rulo corre… pero su rueda no está unida a nada. ¿Y entonces quién prende la luz de Pipa?', en: 'When the bell rings, Rulo runs… but his wheel isn’t joined to anything. So who lights Pipa’s lamp?', pt: 'Quando o sino toca, o Rulo corre… mas a rodinha dele não está ligada a nada. E então, quem acende a luz da Pipa?' },
  ],
};

/** Play order of world 10 (all its level ids, first to last). Reordering or remodelling existing levels is a big change: bump CONTENT_VERSION in src/storage.ts. */
export const ORDER_W10: string[] = ['w10-4', 'w10-6', 'w10-2', 'w10-7', 'w10-1', 'w10-3', 'w10-5', 'w10-8'];
