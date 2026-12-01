import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// Extra levels for world 3 (ids w3-6 .. w3-8), using the newer mechanics.
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });

export const PLUS_W3_LEVELS: LevelData[] = [
  {
    id: 'w3-6', world: 3,
    title: { es: 'El molino de viento', en: 'The windmill', pt: 'O cata-vento' },
    intro: { es: '¡Piezas nuevas, {n}! El molino gira cuando le sopla viento, y el generador hace electricidad mientras gira: el cable ya la lleva a la cinta. Falta la correa: tocá el molino y después el generador para unirlos.', en: 'New parts, {n}! The windmill turns when wind blows on it, and the generator makes electricity while it spins: the cable already carries it to the conveyor. The belt is missing: tap the windmill and then the generator to join them.', pt: 'Peças novas, {n}! O cata-vento gira quando o vento sopra nele, e o gerador faz eletricidade enquanto gira: o fio já leva essa eletricidade até a esteira. Falta a correia: toque no cata-vento e depois no gerador para ligar os dois.' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [
      { t: 'windmill', x: 560, y: 654, lock: true }, { t: 'generator', x: 820, y: 720, lock: true },
      { t: 'conveyor', x: 1000, y: 560, w: 240, lock: true }, { t: 'ball', x: 920, y: 525, lock: true },
      { t: 'cable', x: 842, y: 760, x2: 1000, y2: 564, lock: true }, { t: 'basket', x: 1190, y: 738, lock: true },
      S(1050, 525), S(1170, 620),
    ],
    inventory: { fan: 1, belt: 1, magnet: 1 },
    hint: { es: 'Poné el ventilador a la izquierda del molino, a la altura de las aspas, soplando hacia él. Después la correa: tocá el molino y luego el generador.', en: 'Put the fan to the left of the windmill, level with the blades, blowing at it. Then the belt: tap the windmill and then the generator.', pt: 'Coloque o ventilador à esquerda do cata-vento, na altura das pás, soprando na direção dele. Depois, a correia: toque no cata-vento e depois no gerador.' },
    concept: {
      title: { es: 'Del viento a la electricidad', en: 'From wind to electricity', pt: 'Do vento à eletricidade' },
      text: { es: 'El aire que se mueve también empuja: el viento empuja las aspas y el molino gira. La correa le pasa ese giro al generador, que convierte el movimiento en electricidad. Los molinos gigantes que hay en el campo y en el mar hacen lo mismo para dar luz a ciudades enteras.', en: 'Moving air pushes too: the wind pushes the blades and the windmill turns. The belt passes that spin to the generator, which turns motion into electricity. The giant wind turbines in fields and at sea do the same to light up whole cities.', pt: 'O ar em movimento também empurra: o vento empurra as pás e o cata-vento gira. A correia passa esse giro para o gerador, que transforma o movimento em eletricidade. As turbinas eólicas gigantes que ficam no campo e no mar fazem a mesma coisa para iluminar cidades inteiras.' },
      home: { es: 'Hacé un molinete de papel con un alfiler y un sorbete. Soplalo de frente, de costado y desde lejos: ¿cuándo gira más rápido?', en: 'Make a paper pinwheel with a pin and a straw. Blow at it from the front, from the side and from far away: when does it spin fastest?', pt: 'Faça um cata-vento de papel com um alfinete e um canudo. Sopre de frente, de lado e de longe: quando ele gira mais rápido?' },
    },
    solution: [{ t: 'fan', x: 300, y: 640 }, { t: 'belt', x: 560, y: 654, x2: 820, y2: 720 }],
  },
  {
    id: 'w3-7', world: 3,
    title: { es: '¡Arreglá el invento! La luz de Pipa', en: 'Fix the invention! Pipa’s light', pt: 'Conserte a invenção! A luz da Pipa' },
    intro: { es: 'Te presento a Pipa: esta pajarita vuela hasta una lámpara prendida, pero si le llega el viento de un ventilador se asusta y se la lleva el aire. La pila prende la lámpara cuando algo empuja la palanca del interruptor del techo… y para que el globo llegue falta una pieza.', en: 'Meet Pipa: this little bird flies to a lit lamp, but if a fan’s wind reaches her she gets scared and the air carries her off. The battery lights the lamp when something pushes the lever of the switch on the ceiling… and a part is missing for the balloon to get there.', pt: 'Esta é a Pipa: essa passarinha voa até uma lâmpada acesa, mas, se o vento de um ventilador chegar nela, ela se assusta e o ar a leva embora. A pilha acende a lâmpada quando alguma coisa empurra a alavanca do interruptor do teto… e, para o balão chegar lá, está faltando uma peça.' },
    goals: [{ type: 'happy', who: 'bird' }],
    parts: [
      { t: 'plank', x: 500, y: 200, w: 480, lock: true }, { t: 'balloon', x: 380, y: 420, lock: true },
      { t: 'switch', x: 660, y: 225, a: 180, lock: true }, { t: 'battery', x: 900, y: 755, lock: true },
      { t: 'lamp', x: 1100, y: 732, lock: true },
      { t: 'cable', x: 928, y: 755, x2: 660, y2: 219, lock: true }, { t: 'cable', x: 660, y: 219, x2: 1100, y2: 768, lock: true },
      { t: 'bird', x: 150, y: 750, lock: true },
      S(520, 236), S(760, 640),
    ],
    inventory: { fan: 1, magnet: 1, trampoline: 1 },
    hint: { es: 'Poné el ventilador arriba a la izquierda del globo, a la altura del techo, soplando hacia la derecha: empuja el globo hasta el interruptor y no le llega a Pipa.', en: 'Put the fan up to the left of the balloon, level with the ceiling, blowing right: it pushes the balloon to the switch and doesn’t reach Pipa.', pt: 'Coloque o ventilador no alto, à esquerda do balão, na altura do teto, soprando para a direita: ele empurra o balão até o interruptor e não chega na Pipa.' },
    concept: {
      title: { es: 'El viento empuja más a lo liviano', en: 'Wind pushes light things more', pt: 'O vento empurra mais o que é leve' },
      text: { es: 'El ventilador empuja el aire, y el aire empuja lo que encuentra. Al globo, que es livianito, lo mueve enseguida; a una bola de acero casi no la movería. Con la misma fuerza, lo que tiene menos masa acelera más.', en: 'The fan pushes the air, and the air pushes whatever it meets. The light balloon moves right away; a steel ball would barely budge. With the same force, whatever has less mass speeds up more.', pt: 'O ventilador empurra o ar, e o ar empurra o que encontrar pela frente. O balão, que é levinho, se mexe na hora; uma bola de aço quase não se mexeria. Com a mesma força, o que tem menos massa acelera mais.' },
      home: { es: 'Poné en la mesa una pelotita de papel y una goma de borrar. Soplá las dos con la misma fuerza: ¿cuál se va más lejos?', en: 'Put a paper ball and an eraser on the table. Blow on both with the same strength: which one goes farther?', pt: 'Coloque na mesa uma bolinha de papel e uma borracha. Sopre as duas com a mesma força: qual vai mais longe?' },
    },
    solution: [{ t: 'fan', x: 200, y: 250 }],
  },
  {
    id: 'w3-8', world: 3,
    title: { es: 'Fiesta sin tocar', en: 'A party without touching', pt: 'Festa sem encostar' },
    intro: { es: 'La bola de acero cuelga quieta de una soga. Si empuja la palanca del interruptor, se cierra el circuito… pero faltan los dos cables: de la pila al interruptor y del interruptor al cañón de confeti, que se dispara cuando le llega la corriente. Para tender un cable, tocá una pieza y después la otra. ¿Y quién mueve la bola sin tocarla? (El pompón que dispara el cañón también puede hacer sonar la campana.)', en: 'The steel ball hangs still from a cord. If it pushes the switch’s lever, the circuit closes… but both cables are missing: from the battery to the switch and from the switch to the confetti cannon, which fires when the current reaches it. To lay a cable, tap one part and then the other. And who will move the ball without touching it? (The pompom the cannon shoots can also ring the bell.)', pt: 'A bola de aço está pendurada, parada, numa corda. Se ela empurrar a alavanca do interruptor, o circuito se fecha… mas faltam os dois fios: da pilha até o interruptor e do interruptor até o canhão de confete, que dispara quando a corrente chega nele. Para puxar um fio, toque numa peça e depois na outra. E quem vai mexer a bola sem encostar nela? (O pompom que o canhão dispara também pode tocar o sino.)' },
    goals: [{ type: 'fireConfetti' }, { type: 'ringBell' }],
    parts: [
      { t: 'plank', x: 500, y: 191, w: 240, lock: true }, { t: 'steelball', x: 500, y: 400, lock: true },
      { t: 'cord', x: 500, y: 400, x2: 500, y2: 200, lock: true },
      { t: 'switch', x: 626, y: 400, a: 270, lock: true }, { t: 'battery', x: 760, y: 755, lock: true },
      { t: 'cannon', x: 980, y: 730, lock: true }, { t: 'bell', x: 1170, y: 545, lock: true },
      S(560, 400), S(1090, 625),
    ],
    inventory: { magnet: 1, cable: 2, fan: 1 },
    hint: { es: 'Poné el imán a la derecha del interruptor, a la altura de la bola: la va a atraer contra la palanca. Después tendé los dos cables: de la pila al interruptor y del interruptor al cañón.', en: 'Put the magnet to the right of the switch, level with the ball: it will pull it against the lever. Then lay both cables: from the battery to the switch and from the switch to the cannon.', pt: 'Coloque o ímã à direita do interruptor, na altura da bola: ele vai puxar a bola contra a alavanca. Depois puxe os dois fios: da pilha até o interruptor e do interruptor até o canhão.' },
    concept: {
      title: { es: 'Fuerzas a distancia', en: 'Forces at a distance', pt: 'Forças a distância' },
      text: { es: 'El imán tira de la bola de acero sin tocarla, aunque haya aire (¡o un interruptor!) en el medio. La bola empuja la palanca, el circuito se cierra y la corriente viaja por los cables hasta el cañón. El viento del ventilador, en cambio, casi no mueve algo tan pesado.', en: 'The magnet pulls the steel ball without touching it, even with air (or a switch!) in between. The ball pushes the lever, the circuit closes and the current travels along the cables to the cannon. A fan’s wind, on the other hand, can barely move something so heavy.', pt: 'O ímã puxa a bola de aço sem encostar nela, mesmo com ar (ou um interruptor!) no meio. A bola empurra a alavanca, o circuito se fecha e a corrente viaja pelos fios até o canhão. Já o vento do ventilador quase não mexe uma coisa tão pesada.' },
      home: { es: 'Colgá un clip de un hilo y acercale un imán despacito, sin tocarlo. ¿Desde qué distancia empieza a moverse?', en: 'Hang a paper clip from a thread and slowly bring a magnet close without touching it. From how far away does it start to move?', pt: 'Pendure um clipe num fio de linha e aproxime um ímã bem devagar, sem encostar. A que distância o clipe começa a se mexer?' },
    },
    solution: [{ t: 'magnet', x: 700, y: 400 }, { t: 'cable', x: 788, y: 755, x2: 632, y2: 400 }, { t: 'cable', x: 632, y: 400, x2: 980, y2: 760 }],
  },
];

export const PLUS_W3_BRIEFS: Record<string, Brief> = {
  'w3-6': {
    idea: { es: 'El aire en movimiento empuja: el viento hace girar el molino, y el giro se puede volver electricidad.', en: 'Moving air pushes: wind turns the windmill, and that spin can become electricity.', pt: 'O ar em movimento empurra: o vento faz o cata-vento girar, e esse giro pode virar eletricidade.' },
    ask: { es: 'Si el ventilador sopla desde muy lejos o desde muy abajo, ¿el molino va a girar igual?', en: 'If the fan blows from very far away or from too low, will the windmill still turn?', pt: 'Se o ventilador soprar de muito longe ou de muito baixo, o cata-vento vai girar do mesmo jeito?' },
    fact: { es: 'Un solo molino gigante de los que hay en el mar puede dar electricidad a miles de casas. ¡Las aspas de los más grandes son casi tan largas como una cancha de fútbol!', en: 'A single giant offshore wind turbine can power thousands of homes. The biggest ones have blades almost as long as a soccer field!', pt: 'Uma única turbina eólica gigante no mar pode dar eletricidade para milhares de casas. As pás das maiores são quase tão compridas quanto um campo de futebol!' },
    diff: 2,
  },
  'w3-7': {
    idea: { es: 'La misma fuerza mueve mucho a lo liviano y poco a lo pesado.', en: 'The same force moves light things a lot and heavy things a little.', pt: 'A mesma força mexe muito o que é leve e pouco o que é pesado.' },
    ask: { es: 'Si ponés el ventilador cerca de Pipa, ¿qué le va a pasar cuando quiera volar?', en: 'If you put the fan near Pipa, what will happen when she tries to fly?', pt: 'Se você colocar o ventilador perto da Pipa, o que vai acontecer quando ela quiser voar?' },
    fact: { es: 'Los pájaros de verdad aprovechan el viento: las gaviotas y los cóndores planean horas sin mover las alas, subiendo con corrientes de aire.', en: 'Real birds use the wind: gulls and condors glide for hours without flapping, rising on air currents.', pt: 'Os pássaros de verdade aproveitam o vento: as gaivotas e os condores planam por horas sem bater as asas, subindo nas correntes de ar.' },
    diff: 3,
  },
  'w3-8': {
    idea: { es: 'El imán tira del acero sin tocarlo, y su fuerza es más grande cuanto más cerca está.', en: 'A magnet pulls steel without touching it, and its pull gets stronger the closer it is.', pt: 'O ímã puxa o aço sem encostar nele, e a força dele fica maior quanto mais perto ele está.' },
    ask: { es: '¿Qué va a mover más a la bola de acero: el viento de un ventilador o un imán?', en: 'What will move the steel ball more: a fan’s wind or a magnet?', pt: 'O que vai mexer mais a bola de aço: o vento de um ventilador ou um ímã?' },
    fact: { es: 'Las grúas de los desarmaderos usan electroimanes gigantes para levantar autos enteros, ¡y los sueltan con solo apagar la corriente!', en: 'Scrapyard cranes use giant electromagnets to lift whole cars, and drop them just by switching off the current!', pt: 'Os guindastes dos ferros-velhos usam eletroímãs gigantes para levantar carros inteiros, e soltam os carros só desligando a corrente!' },
    diff: 4,
  },
};

export const PLUS_W3_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w3-6': [
    { es: 'Seguí el camino de la energía al revés: ¿qué mueve la cinta? ¿Y qué tendría que mover al generador?', en: 'Follow the energy path backwards: what runs the conveyor? And what should turn the generator?', pt: 'Siga o caminho da energia ao contrário: o que move a esteira? E o que teria que fazer o gerador girar?' },
    { es: 'El molino solo gira si el viento le pega en las aspas. ¿Desde dónde tiene que soplar?', en: 'The windmill only turns if the wind hits its blades. Where should it blow from?', pt: 'O cata-vento só gira se o vento bater nas pás. De onde ele tem que soprar?' },
    { es: 'Aunque el molino gire, el generador está solo. ¿Qué pieza pasa el giro de una rueda a otra?', en: 'Even if the windmill turns, the generator is on its own. Which part passes spin from one wheel to another?', pt: 'Mesmo que o cata-vento gire, o gerador está sozinho. Que peça passa o giro de uma roda para outra?' },
  ],
  'w3-7': [
    { es: '¿Qué tiene que pasar para que se prenda la lámpara? Fijate en la palanca del techo.', en: 'What has to happen for the lamp to light up? Look at the lever on the ceiling.', pt: 'O que tem que acontecer para a lâmpada acender? Repare na alavanca do teto.' },
    { es: 'El globo sube solo, pero no se mueve para el costado. ¿Qué cosa empuja sin tocar a algo tan liviano?', en: 'The balloon rises by itself, but it doesn’t move sideways. What can push something so light without touching it?', pt: 'O balão sobe sozinho, mas não se mexe para o lado. O que consegue empurrar uma coisa tão leve sem encostar nela?' },
    { es: 'El viento asusta a Pipa. ¿Dónde podrías poner el ventilador para que le llegue al globo y no a ella?', en: 'Wind scares Pipa. Where could you put the fan so it reaches the balloon but not her?', pt: 'O vento assusta a Pipa. Onde você poderia colocar o ventilador para o vento chegar no balão e não nela?' },
  ],
  'w3-8': [
    { es: 'Mirá la palanca del interruptor: ¿hacia qué lado tiene que moverse la bola para empujarla?', en: 'Look at the switch’s lever: which way does the ball need to move to push it?', pt: 'Olhe a alavanca do interruptor: para que lado a bola tem que se mexer para empurrar a alavanca?' },
    { es: 'El acero es pesado: el viento casi no lo mueve. ¿Qué fuerza atrae al acero aunque no lo toque?', en: 'Steel is heavy: wind hardly moves it. Which force pulls steel even without touching it?', pt: 'O aço é pesado: o vento quase não mexe nele. Que força puxa o aço mesmo sem encostar?' },
    { es: 'Aunque el interruptor se cierre, ¿la corriente puede llegar al cañón? Revisá qué está conectado con qué.', en: 'Even if the switch closes, can the current reach the cannon? Check what is connected to what.', pt: 'Mesmo que o interruptor se feche, a corrente consegue chegar ao canhão? Confira o que está ligado com o quê.' },
  ],
};

/** Play order of world 3 (all its level ids, first to last). Reordering or remodelling existing levels is a big change: bump CONTENT_VERSION in src/storage.ts. */
export const ORDER_W3: string[] = ['w3-1', 'w3-3', 'w3-2', 'w3-4', 'w3-5', 'w3-6', 'w3-7', 'w3-8'];
