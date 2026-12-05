import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// Extra levels for world 6 (ids w6-6 .. w6-8), using the newer mechanics.
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });

export const PLUS_W6_LEVELS: LevelData[] = [
  {
    id: 'w6-6', world: 6,
    title: { es: 'El caño del faro', en: 'The lighthouse pipe', pt: 'O cano do farol' },
    intro: {
      es: 'El cuidador del faro necesita agua, {n}. La canilla larga gotitas cuando se abre, el caño lleva el agua que cae en su embudo hasta la otra punta, y el balde se llena si le cae adentro. ¡Llevá el agua hasta el balde!',
      en: 'The lighthouse keeper needs water, {n}. The tap lets out drops once it opens, the pipe carries the water that falls into its funnel to the other end, and the bucket fills if the water lands inside. Get the water to the bucket!',
      pt: 'O faroleiro precisa de água, {n}. A torneira solta gotinhas quando abre, o cano leva a água que cai no funil dele até a outra ponta, e o balde enche se a água cair dentro dele. Leve a água até o balde!',
    },
    goals: [{ type: 'fillBucket' }],
    parts: [
      { t: 'tap', x: 200, y: 200, off: true, lock: true },
      { t: 'plank', x: 1060, y: 300, a: 20, w: 240, lock: true }, { t: 'ball', x: 1000, y: 230 },
      { t: 'button', x: 1200, y: 758, lock: true },
      { t: 'bucket', x: 680, y: 738, lock: true },
      S(1130, 300), S(1195, 600),
    ],
    inventory: { pipe: 1, magnet: 1 },
    hint: {
      es: 'Poné el embudo del caño justo debajo de la canilla y inclinalo un poco para que baje hacia el balde: la otra punta tiene que quedar arriba del balde.',
      en: 'Put the pipe’s funnel right under the tap and tilt it a little so it slopes down toward the bucket: the other end has to sit above the bucket.',
      pt: 'Coloque o funil do cano bem embaixo da torneira e incline um pouco para ele descer na direção do balde: a outra ponta tem que ficar em cima do balde.',
    },
    concept: {
      title: { es: 'El agua siempre baja', en: 'Water always flows downhill', pt: 'A água sempre desce' },
      text: {
        es: 'La gravedad tira del agua hacia abajo, así que adentro de un caño inclinado el agua corre hacia la punta más baja. Las cañerías de las casas y los acueductos de hace miles de años funcionan con esa misma idea.',
        en: 'Gravity pulls water down, so inside a tilted pipe the water runs toward the lower end. House plumbing and the aqueducts built thousands of years ago work on that very idea.',
        pt: 'A gravidade puxa a água para baixo, então dentro de um cano inclinado a água corre para a ponta mais baixa. Os encanamentos das casas e os aquedutos de milhares de anos atrás funcionam com essa mesma ideia.',
      },
      home: {
        es: 'Cortá una botella de plástico a lo largo (con un adulto) y usala de canaleta: echá agua en una punta y probá distintas inclinaciones sobre la pileta.',
        en: 'Cut a plastic bottle lengthwise (with an adult) and use it as a gutter: pour water in one end and try different slopes over the sink.',
        pt: 'Corte uma garrafa de plástico no sentido do comprimento (com um adulto) e use como calha: jogue água numa ponta e teste inclinações diferentes em cima da pia.',
      },
    },
    solution: [{ t: 'pipe', x: 417, y: 360, a: 15, w: 400 }],
  },
  {
    id: 'w6-7', world: 6,
    title: { es: 'La lupa del faro', en: 'The lighthouse magnifier', pt: 'A lupa do farol' },
    intro: {
      es: 'Un globo tapa la luz que tiene que llegar al panel solar, y Pipa, la pajarita, espera que se prenda la lámpara para volar hasta ella. La lupa junta toda la luz en un puntito caliente: ¡usala!',
      en: 'A balloon is blocking the light that should reach the solar panel, and Pipa the bird is waiting for the lamp to turn on so she can fly to it. The magnifier gathers all the light into one hot spot: use it!',
      pt: 'Um balão está tapando a luz que tem que chegar ao painel solar, e a Pipa, a passarinha, está esperando a lâmpada acender para voar até ela. A lupa junta toda a luz num pontinho quente: use a lupa!',
    },
    goals: [{ type: 'popBalloons' }, { type: 'happy', who: 'bird' }],
    parts: [
      { t: 'flashlight', x: 120, y: 700, a: 270, lock: true },
      { t: 'plank', x: 900, y: 205, w: 140, lock: true }, { t: 'balloon', x: 900, y: 252 },
      { t: 'solar', x: 1180, y: 250, a: 90, lock: true },
      { t: 'lamp', x: 1150, y: 732, lock: true },
      { t: 'bird', x: 360, y: 740 },
      S(680, 683), S(1020, 605),
    ],
    inventory: { mirror: 1, lens: 1, fan: 1 },
    hint: {
      es: 'Con el espejo mandá la luz de la linterna hacia la derecha, a la altura del globo. Después poné la lupa en ese rayo, más o menos a un paso y medio (150 de distancia) antes del globo: el puntito caliente tiene que caer justo en el globo.',
      en: 'Use the mirror to send the flashlight’s beam to the right, at the balloon’s height. Then put the magnifier in that beam, about a step and a half (150 away) before the balloon: the hot spot has to land right on the balloon.',
      pt: 'Com o espelho, mande a luz da lanterna para a direita, na altura do balão. Depois coloque a lupa nesse raio, mais ou menos a um passo e meio (150 de distância) antes do balão: o pontinho quente tem que cair bem no balão.',
    },
    concept: {
      title: { es: 'Una lente junta la luz', en: 'A lens gathers light', pt: 'Uma lente junta a luz' },
      text: {
        es: 'El vidrio curvo de la lupa desvía cada rayo un poquito, y todos se juntan en un mismo punto: el foco. Ahí la energía de la luz está concentrada y calienta mucho. Los faros de verdad usan lentes enormes para hacer lo contrario: juntar la luz de una lamparita en un haz que se ve desde lejísimos.',
        en: 'The magnifier’s curved glass bends each ray a little, and they all meet at one point: the focus. There the light’s energy is concentrated and gets very hot. Real lighthouses use huge lenses for the opposite job: gathering a small lamp’s light into a beam you can see from very far away.',
        pt: 'O vidro curvo da lupa desvia cada raio um pouquinho, e todos se encontram num mesmo ponto: o foco. Ali a energia da luz fica concentrada e esquenta muito. Os faróis de verdade usam lentes enormes para fazer o contrário: juntar a luz de uma lampadinha num feixe que dá para ver de muito, muito longe.',
      },
      home: {
        es: 'En un cuarto oscuro, alumbrá una pared con una linterna y poné una lupa en el medio. Acercala y alejala hasta que la luz forme un puntito chiquito y brillante. (Nunca la uses con el sol sin un adulto).',
        en: 'In a dark room, shine a flashlight at a wall and hold a magnifier in between. Move it closer and farther until the light makes a tiny bright dot. (Never use one in sunlight without an adult.)',
        pt: 'Num quarto escuro, ilumine uma parede com uma lanterna e coloque uma lupa no meio. Aproxime e afaste a lupa até a luz formar um pontinho pequeno e brilhante. (Nunca use a lupa no sol sem um adulto.)',
      },
    },
    solution: [{ t: 'mirror', x: 110, y: 270, a: 315 }, { t: 'lens', x: 760, y: 260 }],
  },
  {
    id: 'w6-8', world: 6,
    title: { es: '¡Arreglá el faro!', en: 'Fix the lighthouse!', pt: 'Conserte o farol!' },
    intro: {
      es: '¡Arreglá el invento, {n}! La bola cierra el interruptor, la corriente de la pila abre la canilla y sigue por el cable hasta la lámpara del faro… pero falta un pedazo de cable, y el agua no llega a la planta. La planta florece cuando le cae suficiente agua en la maceta.',
      en: 'Fix the invention, {n}! The ball closes the switch, the battery’s current opens the tap and runs on through the cable to the lighthouse lamp… but a piece of cable is missing, and the water doesn’t reach the plant. The plant blooms once enough water falls into its pot.',
      pt: 'Conserte a invenção, {n}! A bola fecha o interruptor, a corrente da pilha abre a torneira e segue pelo fio até a lâmpada do farol… mas falta um pedaço de fio, e a água não chega na planta. A planta floresce quando cai água suficiente no vaso dela.',
    },
    goals: [{ type: 'waterPlant' }, { type: 'happy', who: 'bird' }],
    parts: [
      { t: 'battery', x: 100, y: 755, lock: true },
      { t: 'switch', x: 480, y: 758, lock: true },
      { t: 'cable', x: 128, y: 755, x2: 480, y2: 764, lock: true },
      { t: 'plank', x: 200, y: 560, a: 25, w: 260, lock: true }, { t: 'steelball', x: 110, y: 470 },
      { t: 'tap', x: 420, y: 180, off: true, lock: true },
      { t: 'wall', x: 1100, y: 560, w: 400, a: 90, lock: true },
      { t: 'lamp', x: 1100, y: 320, lock: true },
      { t: 'cable', x: 396, y: 180, x2: 1100, y2: 356, lock: true },
      { t: 'plant', x: 890, y: 726, lock: true },
      { t: 'bird', x: 1220, y: 740 },
      S(230, 545), S(380, 650),
    ],
    inventory: { cable: 1, pipe: 1, magnet: 1 },
    hint: {
      es: 'Falta el cable entre el interruptor y la canilla: tocá el interruptor y después la canilla. Y para la planta, poné el embudo de un caño debajo de la canilla, bajando hacia la derecha hasta quedar arriba de la maceta.',
      en: 'The cable between the switch and the tap is missing: tap the switch and then the tap. And for the plant, put a pipe’s funnel under the tap, sloping down to the right until it ends above the pot.',
      pt: 'Falta o fio entre o interruptor e a torneira: toque no interruptor e depois na torneira. E, para a planta, coloque o funil de um cano embaixo da torneira, descendo para a direita até ficar em cima do vaso.',
    },
    concept: {
      title: { es: 'Un circuito cerrado', en: 'A closed circuit', pt: 'Um circuito fechado' },
      text: {
        es: 'La corriente eléctrica solo viaja si tiene un camino completo, sin cortes, desde la pila hasta cada aparato. El interruptor es un corte que se puede cerrar, y un cable que falta es un corte que nadie puede cerrar. Por eso cuando algo no anda, los electricistas siguen el camino de la corriente buscando dónde se corta.',
        en: 'Electric current only travels if it has a complete path, with no gaps, from the battery to every device. A switch is a gap that can be closed, and a missing cable is a gap nobody can close. That’s why, when something doesn’t work, electricians follow the current’s path looking for the break.',
        pt: 'A corrente elétrica só viaja se tiver um caminho completo, sem interrupções, da pilha até cada aparelho. O interruptor é uma interrupção que dá para fechar, e um fio que falta é uma interrupção que ninguém consegue fechar. Por isso, quando alguma coisa não funciona, os eletricistas seguem o caminho da corrente procurando onde ele se interrompe.',
      },
      home: {
        es: 'Mirá una linterna por dentro con un adulto: buscá la pila, el interruptor y la lamparita, y seguí con el dedo el camino de metal que los une.',
        en: 'Look inside a flashlight with an adult: find the battery, the switch and the bulb, and follow with your finger the metal path that joins them.',
        pt: 'Olhe uma lanterna por dentro com um adulto: procure a pilha, o interruptor e a lampadinha, e siga com o dedo o caminho de metal que liga tudo.',
      },
    },
    solution: [{ t: 'cable', x: 480, y: 764, x2: 396, y2: 180 }, { t: 'pipe', x: 637, y: 330, a: 15, w: 400 }],
  },
];

export const PLUS_W6_BRIEFS: Record<string, Brief> = {
  'w6-6': {
    idea: { es: 'El agua cae por la gravedad y adentro de un caño corre hacia la punta más baja.', en: 'Water falls because of gravity, and inside a pipe it runs toward the lower end.', pt: 'A água cai por causa da gravidade, e dentro de um cano corre para a ponta mais baixa.' },
    ask: { es: 'Si el caño baja hacia la derecha, ¿por qué punta va a salir el agua?', en: 'If the pipe slopes down to the right, which end will the water come out of?', pt: 'Se o cano desce para a direita, por qual ponta a água vai sair?' },
    fact: { es: 'Los romanos llevaban agua a sus ciudades por acueductos de decenas de kilómetros, ¡sin bombas! Solo con una bajada suavecita todo el camino.', en: 'The Romans carried water to their cities through aqueducts tens of kilometers long, with no pumps! Just a gentle downhill slope all the way.', pt: 'Os romanos levavam água para as cidades por aquedutos de dezenas de quilômetros, sem bombas! Só com uma descida bem suave o caminho todo.' },
    diff: 2,
  },
  'w6-7': {
    idea: { es: 'Una lupa junta la luz en un punto, el foco, donde se concentra su energía y calienta.', en: 'A magnifier gathers light into one point, the focus, where its energy is concentrated and heats things up.', pt: 'Uma lupa junta a luz num ponto, o foco, onde a energia dela se concentra e esquenta.' },
    ask: { es: '¿Qué va a pasar con la luz que estaba tapada cuando el globo ya no esté?', en: 'What will happen to the blocked light once the balloon is gone?', pt: 'O que vai acontecer com a luz que estava tapada quando o balão não estiver mais lá?' },
    fact: { es: 'Las lentes de los faros antiguos, llamadas lentes de Fresnel, estaban hechas de anillos de vidrio y mandaban la luz a más de 30 kilómetros mar adentro.', en: 'Old lighthouse lenses, called Fresnel lenses, were made of glass rings and sent light more than 30 kilometers out to sea.', pt: 'As lentes dos faróis antigos, chamadas lentes de Fresnel, eram feitas de anéis de vidro e mandavam a luz a mais de 30 quilômetros mar adentro.' },
    diff: 4,
  },
  'w6-8': {
    idea: { es: 'La corriente necesita un camino completo: un solo corte apaga todo lo que viene después.', en: 'Current needs a complete path: a single break switches off everything after it.', pt: 'A corrente precisa de um caminho completo: uma única interrupção apaga tudo o que vem depois.' },
    ask: { es: 'Si la corriente pasa por la canilla antes de llegar a la lámpara, ¿qué pasa con la lámpara si la canilla no recibe corriente?', en: 'If the current goes through the tap before reaching the lamp, what happens to the lamp when the tap gets no current?', pt: 'Se a corrente passa pela torneira antes de chegar à lâmpada, o que acontece com a lâmpada se a torneira não recebe corrente?' },
    fact: { es: 'Muchas aves migran de noche y usan las luces para orientarse. Por eso hoy muchos faros y edificios cambian sus luces en época de migración, para no confundirlas.', en: 'Many birds migrate at night and use lights to find their way. That’s why today many lighthouses and buildings change their lights during migration season, so the birds don’t get confused.', pt: 'Muitas aves migram à noite e usam as luzes para se orientar. Por isso, hoje muitos faróis e prédios mudam as luzes na época da migração, para não confundir as aves.' },
    diff: 3,
  },
};
export const PLUS_W6_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w6-6': [
    { es: '¿Qué tiene que pasar para que la canilla se abra? ¿Y dónde caen las gotas cuando sale el agua?', en: 'What has to happen for the tap to open? And where do the drops land once the water comes out?', pt: 'O que tem que acontecer para a torneira abrir? E onde as gotas caem quando a água sai?' },
    { es: 'El agua no sube sola: siempre busca bajar. ¿Cómo podés hacer que viaje de costado mientras baja?', en: 'Water doesn’t climb on its own: it always looks for a way down. How can you make it travel sideways while it goes down?', pt: 'A água não sobe sozinha: ela sempre procura descer. Como você pode fazer a água viajar para o lado enquanto desce?' },
    { es: 'Mirá bien el caño: tiene un embudo en una sola punta. ¿Qué punta va arriba y cuál abajo?', en: 'Look closely at the pipe: it has a funnel at one end only. Which end goes up and which goes down?', pt: 'Olhe bem o cano: ele tem um funil numa ponta só. Qual ponta vai em cima e qual vai embaixo?' },
  ],
  'w6-7': [
    { es: 'Seguí con el dedo la luz de la linterna. ¿Hasta dónde llega ahora? ¿Y hasta dónde tendría que llegar?', en: 'Follow the flashlight’s beam with your finger. Where does it reach now? And where should it reach?', pt: 'Siga com o dedo a luz da lanterna. Até onde ela chega agora? E até onde ela teria que chegar?' },
    { es: 'La luz común no alcanza para pinchar un globo. ¿Qué pasa si toda esa luz se junta en un solo puntito?', en: 'Plain light isn’t enough to pop a balloon. What happens if all that light gathers into one tiny spot?', pt: 'A luz comum não basta para estourar um balão. O que acontece se toda essa luz se juntar num pontinho só?' },
    { es: 'Cuando la lupa está en el rayo aparece un puntito caliente. Movela hacia adelante y hacia atrás y mirá dónde cae ese puntito.', en: 'When the magnifier is in the beam a hot spot appears. Move it forward and back and watch where that spot lands.', pt: 'Quando a lupa está no raio, aparece um pontinho quente. Mexa a lupa para a frente e para trás e veja onde esse pontinho cai.' },
  ],
  'w6-8': [
    { es: 'Mirá los cables uno por uno, desde la pila. ¿Hasta dónde puede viajar la corriente hoy?', en: 'Look at the cables one by one, starting from the battery. How far can the current travel right now?', pt: 'Olhe os fios um por um, a partir da pilha. Até onde a corrente consegue viajar agora?' },
    { es: 'Una lámpara o una canilla eléctrica funcionan solo si la corriente llega sin cortes. ¿Dónde está el corte?', en: 'An electric lamp or tap only works if the current arrives with no breaks. Where is the break?', pt: 'Uma lâmpada ou uma torneira elétrica só funcionam se a corrente chegar sem interrupções. Onde está a interrupção?' },
    { es: 'Arreglá primero la electricidad y mirá qué hace el agua. Después pensá cómo llevarla hasta la maceta.', en: 'Fix the electricity first and watch what the water does. Then think about how to carry it to the pot.', pt: 'Conserte primeiro a eletricidade e veja o que a água faz. Depois pense em como levar a água até o vaso.' },
  ],
};

/** Play order of world 6 (all its level ids, first to last). Reordering or remodelling existing levels is a big change: bump CONTENT_VERSION in src/storage.ts. */
export const ORDER_W6: string[] = ['w6-1', 'w6-3', 'w6-2', 'w6-6', 'w6-8', 'w6-4', 'w6-7', 'w6-5'];
