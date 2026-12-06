import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// Extra levels for world 4 (ids w4-6 .. w4-8), using the newer mechanics.
// The factory: belts carry turning, a generator makes electricity, and levers start chain reactions.

const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });

export const PLUS_W4_LEVELS: LevelData[] = [
  {
    id: 'w4-6', world: 4,
    title: { es: 'La correa de la fábrica', en: 'The factory belt', pt: 'A correia da fábrica', fr: 'La courroie de l’usine', it: 'La cinghia della fabbrica' },
    intro: {
      es: '¡Las máquinas de la fábrica también hacen cadenas, {n}! La pelota espera sobre la cinta, pero la cinta no tiene motor. Poné el motor y uní su rueda con la cinta usando la correa.',
      en: 'Factory machines make chains too, {n}! The ball is waiting on the conveyor, but the conveyor has no motor. Place the motor and join it to the conveyor with the belt.',
      pt: 'As máquinas da fábrica também fazem correntes, {n}! A bola está esperando em cima da esteira, mas a esteira não tem motor. Coloque o motor e ligue a roda dele à esteira com a correia.',
      fr: 'Les machines de l’usine font aussi des réactions en chaîne, {n} ! La balle attend sur le tapis roulant, mais le tapis n’a pas de moteur. Pose le moteur et relie sa roue au tapis avec la courroie.',
      it: 'Anche le macchine della fabbrica fanno reazioni a catena, {n}! La palla aspetta sul nastro trasportatore, ma il nastro non ha un motore. Metti il motore e collega la sua ruota al nastro con la cinghia.',
    },
    goals: [{ type: 'dominoes' }],
    parts: [
      { t: 'conveyor', x: 440, y: 560, w: 400, off: true, lock: true },
      { t: 'ball', x: 400, y: 524, lock: true },
      { t: 'plank', x: 700, y: 680, w: 200, a: 30, lock: true },
      ...[820, 870, 920, 970, 1020, 1070, 1120].map((x) => ({ t: 'domino' as const, x, y: 737, lock: true })),
      S(560, 520), S(790, 690),
    ],
    inventory: { motor: 1, belt: 1, gear: 1, fan: 1 },
    hint: {
      es: 'Poné el motor a la izquierda, más arriba que la cinta. Arrastrá la correa al motor y tocá el rodillo izquierdo de la cinta.',
      en: 'Put the motor on the left, higher than the conveyor. Drag the belt onto the motor and tap the conveyor’s left roller.',
      pt: 'Coloque o motor à esquerda, mais alto que a esteira. Arraste a correia até o motor e toque no rolo esquerdo da esteira.',
      fr: 'Pose le moteur à gauche, plus haut que le tapis. Fais glisser la courroie sur le moteur et touche le rouleau gauche du tapis.',
      it: 'Metti il motore a sinistra, più in alto del nastro. Trascina la cinghia sul motore e tocca il rullo sinistro del nastro.',
    },
    concept: {
      title: { es: 'La correa de transmisión', en: 'The drive belt', pt: 'A correia de transmissão', fr: 'La courroie de transmission', it: 'La cinghia di trasmissione' },
      text: {
        es: 'El motor gira, la correa abraza su rueda y la del rodillo, y les pasa el giro. Con una correa las dos ruedas giran para el MISMO lado. Así se mueven muchas máquinas de las fábricas, ¡y también tu bici, que usa una cadena!',
        en: 'The motor turns, the belt wraps around its wheel and the roller’s, and passes the spin along. With a belt both wheels turn the SAME way. Lots of factory machines move like this, and so does your bike, which uses a chain!',
        pt: 'O motor gira, a correia abraça a roda dele e a do rolo, e passa o giro adiante. Com uma correia, as duas rodas giram para o MESMO lado. Muitas máquinas das fábricas funcionam assim, e a sua bicicleta também, que usa uma corrente!',
        fr: 'Le moteur tourne, la courroie entoure sa roue et celle du rouleau, et leur passe le mouvement. Avec une courroie, les deux roues tournent dans le MÊME sens. Beaucoup de machines d’usine marchent comme ça, et ton vélo aussi, qui utilise une chaîne !',
        it: 'Il motore gira, la cinghia abbraccia la sua ruota e quella del rullo, e passa loro il giro. Con una cinghia le due ruote girano nello STESSO verso. Molte macchine delle fabbriche funzionano così, e anche la tua bici, che usa una catena!',
      },
      home: {
        es: 'Poné dos tapitas de frasco sobre dos lápices clavados en una caja y uní las tapitas con una gomita. Girá una: ¿para qué lado gira la otra?',
        en: 'Put two jar lids on two pencils stuck into a box and join the lids with a rubber band. Turn one: which way does the other one turn?',
        pt: 'Coloque duas tampinhas de pote em dois lápis espetados numa caixa e ligue as tampinhas com um elástico. Gire uma: para que lado a outra gira?',
        fr: 'Pose deux couvercles de bocal sur deux crayons plantés dans une boîte et relie les couvercles avec un élastique. Fais tourner l’un : dans quel sens tourne l’autre ?',
        it: 'Metti due tappi di barattolo su due matite infilate in una scatola e collega i tappi con un elastico. Gira un tappo: da che parte gira l’altro?',
      },
    },
    solution: [{ t: 'motor', x: 160, y: 400 }, { t: 'belt', x: 160, y: 400, x2: 253, y2: 560 }],
  },
  {
    id: 'w4-7', world: 4,
    title: { es: 'La dínamo de la palanca', en: 'The lever dynamo', pt: 'O dínamo da alavanca', fr: 'La dynamo du levier', it: 'La dinamo della leva' },
    intro: {
      es: 'La palanca ya está lista: la bola cae, el balancín lanza la pelota y la pelota aprieta el botón que prende el motor. Pero el motor solo gira… ¿cómo llega esa energía hasta las lámparas?',
      en: 'The lever is ready: the ball drops, the seesaw throws the ball and the ball presses the button that starts the motor. But the motor only spins… how does that energy get to the lamps?',
      pt: 'A alavanca já está pronta: a bola cai, a gangorra lança a bola e a bola aperta o botão que liga o motor. Mas o motor só gira… como essa energia chega até as lâmpadas?',
      fr: 'Le levier est prêt : la bille tombe, la bascule lance la balle et la balle appuie sur le bouton qui allume le moteur. Mais le moteur ne fait que tourner… comment cette énergie arrive-t-elle jusqu’aux lampes ?',
      it: 'La leva è pronta: la biglia cade, l’altalena a bilico lancia la palla e la palla preme il pulsante che accende il motore. Ma il motore gira e basta… come arriva quell’energia fino alle lampade?',
    },
    goals: [{ type: 'lampOn' }],
    parts: [
      { t: 'seesaw', x: 420, y: 700, lock: true }, { t: 'ball', x: 330, y: 640, lock: true }, { t: 'steelball', x: 510, y: 140, lock: true },
      { t: 'plank', x: 640, y: 600, a: 30, w: 200, lock: true }, { t: 'wall', x: 880, y: 600, w: 320, a: 90, lock: true },
      { t: 'button', x: 800, y: 758, lock: true }, { t: 'motor', x: 1040, y: 380, off: true, lock: true },
      { t: 'lamp', x: 1180, y: 732, lock: true }, { t: 'lamp', x: 1020, y: 732, lock: true },
      { t: 'cable', x: 1020, y: 768, x2: 1180, y2: 768, lock: true },
      S(500, 420), S(700, 575),
    ],
    inventory: { generator: 1, cable: 1, gear: 1, spring: 1 },
    hint: {
      es: 'Poné el generador justo debajo del motor, tocándolo, para que el motor lo haga girar. Después arrastrá el cable al generador y tocá una lámpara.',
      en: 'Put the generator right under the motor, touching it, so the motor turns it. Then drag the cable onto the generator and tap a lamp.',
      pt: 'Coloque o gerador logo embaixo do motor, encostado nele, para o motor fazer ele girar. Depois arraste o fio até o gerador e toque numa lâmpada.',
      fr: 'Pose le générateur juste sous le moteur, en le touchant, pour que le moteur le fasse tourner. Ensuite fais glisser le câble sur le générateur et touche une lampe.',
      it: 'Metti il generatore proprio sotto il motore, a contatto, così il motore lo fa girare. Poi trascina il cavo sul generatore e tocca una lampada.',
    },
    concept: {
      title: { es: 'Del movimiento a la electricidad', en: 'From motion to electricity', pt: 'Do movimento à eletricidade', fr: 'Du mouvement à l’électricité', it: 'Dal movimento all’elettricità' },
      text: {
        es: 'Adentro del generador hay imanes y alambre de cobre: cuando gira, los imanes empujan a los electrones del alambre y aparece la corriente. Si deja de girar, se acaba la luz. Las grandes centrales eléctricas hacen lo mismo con turbinas gigantes que mueve el agua o el vapor.',
        en: 'Inside the generator there are magnets and copper wire: when it turns, the magnets push the electrons in the wire and a current appears. When it stops turning, the light goes out. Big power stations do the same with giant turbines turned by water or steam.',
        pt: 'Dentro do gerador tem ímãs e fio de cobre: quando ele gira, os ímãs empurram os elétrons do fio e aparece a corrente. Se ele para de girar, a luz se apaga. As grandes usinas elétricas fazem a mesma coisa com turbinas gigantes movidas pela água ou pelo vapor.',
        fr: 'Dans le générateur, il y a des aimants et du fil de cuivre : quand il tourne, les aimants poussent les électrons du fil et le courant apparaît. S’il arrête de tourner, la lumière s’éteint. Les grandes centrales électriques font la même chose avec des turbines géantes que fait tourner l’eau ou la vapeur.',
        it: 'Dentro il generatore ci sono calamite e filo di rame: quando gira, le calamite spingono gli elettroni del filo e nasce la corrente. Se smette di girare, la luce si spegne. Le grandi centrali elettriche fanno lo stesso con turbine giganti mosse dall’acqua o dal vapore.',
      },
      home: {
        es: 'Si tenés una bici con luz de dínamo, levantá la rueda con un adulto y girala despacio y después rápido. ¿Cómo cambia la luz?',
        en: 'If you have a bike with a dynamo light, lift the wheel with an adult and spin it slowly, then fast. How does the light change?',
        pt: 'Se você tem uma bicicleta com farol de dínamo, levante a roda com um adulto e gire devagar, depois rápido. Como a luz muda?',
        fr: 'Si tu as un vélo avec une lumière à dynamo, soulève la roue avec un adulte et fais-la tourner doucement, puis vite. Comment change la lumière ?',
        it: 'Se hai una bici con la luce a dinamo, solleva la ruota insieme a un adulto e falla girare piano e poi veloce. Come cambia la luce?',
      },
    },
    solution: [{ t: 'generator', x: 1040, y: 446 }, { t: 'cable', x: 1062, y: 486, x2: 1180, y2: 768 }],
  },
  {
    id: 'w4-8', world: 4,
    title: { es: '¡Arreglá el invento! La cinta al revés', en: 'Fix the invention! The backward belt', pt: 'Conserte a invenção! A esteira ao contrário', fr: 'Répare l’invention ! Le tapis à l’envers', it: 'Ripara l’invenzione! Il nastro al contrario' },
    intro: {
      es: '¡Uy, {n}! Alguien desarmó la línea de montaje. El motor gira para el lado equivocado: si la caja va hacia la izquierda, nunca llega al interruptor. Pieza nueva: la rueda gira libre en su eje, y la mueve algo que gira tocándola o una correa. ¿Qué le falta al invento?',
      en: 'Oops, {n}! Someone took the assembly line apart. The motor turns the wrong way: if the crate goes left, it never reaches the switch. New part: the wheel spins freely on its axle, turned by something spinning that touches it or by a belt. What is the invention missing?',
      pt: 'Ops, {n}! Alguém desmontou a linha de montagem. O motor gira para o lado errado: se a caixa for para a esquerda, nunca chega ao interruptor. Peça nova: a roda gira solta no eixo, movida por algo que gira encostado nela ou por uma correia. O que está faltando na invenção?',
      fr: 'Oups, {n} ! Quelqu’un a démonté la chaîne de montage. Le moteur tourne dans le mauvais sens : si la caisse part vers la gauche, elle n’arrive jamais à l’interrupteur. Nouvelle pièce : la roue tourne librement sur son axe, et ce qui la fait tourner, c’est quelque chose qui tourne en la touchant, ou une courroie. Que manque-t-il à l’invention ?',
      it: 'Ops, {n}! Qualcuno ha smontato la catena di montaggio. Il motore gira dalla parte sbagliata: se la cassa va verso sinistra, non arriva mai all’interruttore. Pezzo nuovo: la ruota gira libera sul suo asse, e la fa girare qualcosa che gira toccandola, oppure una cinghia. Cosa manca all’invenzione?',
    },
    goals: [{ type: 'lampOn' }, { type: 'fireConfetti' }],
    parts: [
      { t: 'ball', x: 140, y: 100, lock: true }, { t: 'plank', x: 140, y: 330, w: 200, lock: true }, { t: 'button', x: 140, y: 308, lock: true },
      { t: 'motor', x: 160, y: 560, f: true, off: true, lock: true },
      { t: 'conveyor', x: 560, y: 600, w: 400, f: true, off: true, lock: true }, { t: 'crate', x: 520, y: 558, lock: true },
      { t: 'switch', x: 830, y: 758, lock: true }, { t: 'battery', x: 1000, y: 755, lock: true }, { t: 'lamp', x: 1180, y: 732, lock: true },
      { t: 'cannon', x: 1140, y: 380, f: true, lock: true }, { t: 'plank', x: 1140, y: 440, w: 200, lock: true },
      { t: 'cable', x: 1028, y: 755, x2: 830, y2: 764, lock: true },
      { t: 'cable', x: 830, y: 764, x2: 1180, y2: 768, lock: true },
      { t: 'cable', x: 1180, y: 768, x2: 1140, y2: 410, lock: true },
      S(660, 545), S(820, 650),
    ],
    inventory: { wheel: 2, belt: 1, gear: 1 },
    hint: {
      es: 'Poné una rueda tocando el motor: al tocarse, giran al revés. Después uní esa rueda con la cinta usando la correa, que no cambia el sentido.',
      en: 'Put a wheel touching the motor: when they touch, they turn opposite ways. Then join that wheel to the conveyor with the belt, which keeps the direction.',
      pt: 'Coloque uma roda encostada no motor: quando elas se tocam, giram ao contrário. Depois ligue essa roda à esteira com a correia, que não muda o sentido.',
      fr: 'Pose une roue qui touche le moteur : quand elles se touchent, elles tournent en sens inverse. Ensuite relie cette roue au tapis avec la courroie, qui ne change pas le sens.',
      it: 'Metti una ruota che tocchi il motore: quando si toccano, girano al contrario. Poi collega quella ruota al nastro con la cinghia, che non cambia il verso.',
    },
    concept: {
      title: { es: 'Cambiar el sentido del giro', en: 'Changing the direction of spin', pt: 'Mudar o sentido do giro', fr: 'Changer le sens de rotation', it: 'Cambiare il verso del giro' },
      text: {
        es: 'Dos ruedas que se tocan giran en sentidos contrarios, como dos engranajes. Una correa, en cambio, mantiene el sentido. Combinando las dos cosas, los ingenieros eligen para dónde gira cada parte de una máquina.',
        en: 'Two wheels that touch turn in opposite directions, just like two gears. A belt, instead, keeps the direction. By combining both, engineers choose which way each part of a machine turns.',
        pt: 'Duas rodas que se tocam giram em sentidos contrários, como duas engrenagens. Já uma correia mantém o sentido. Combinando as duas coisas, os engenheiros escolhem para que lado gira cada parte de uma máquina.',
        fr: 'Deux roues qui se touchent tournent en sens contraire, comme deux engrenages. Une courroie, elle, garde le sens. En combinant les deux, les ingénieurs choisissent dans quel sens tourne chaque partie d’une machine.',
        it: 'Due ruote che si toccano girano in versi opposti, come due ingranaggi. Una cinghia, invece, mantiene il verso. Combinando le due cose, gli ingegneri scelgono da che parte gira ogni parte di una macchina.',
      },
      home: {
        es: 'Poné dos tapitas de frasco tocándose sobre la mesa y girá una con el dedo: ¿para dónde gira la otra? Después uní dos con una gomita y compará.',
        en: 'Put two jar lids touching on the table and turn one with your finger: which way does the other go? Then join two with a rubber band and compare.',
        pt: 'Coloque duas tampinhas de pote encostadas na mesa e gire uma com o dedo: para que lado a outra gira? Depois ligue duas com um elástico e compare.',
        fr: 'Pose deux couvercles de bocal qui se touchent sur la table et fais tourner l’un avec le doigt : dans quel sens tourne l’autre ? Ensuite relie-en deux avec un élastique et compare.',
        it: 'Metti sul tavolo due tappi di barattolo che si toccano e girane uno con il dito: da che parte gira l’altro? Poi collegane due con un elastico e confronta.',
      },
    },
    solution: [{ t: 'wheel', x: 240, y: 560, w: 40 }, { t: 'belt', x: 240, y: 560, x2: 373, y2: 600 }],
  },
];

export const PLUS_W4_BRIEFS: Record<string, Brief> = {
  'w4-6': {
    idea: { es: 'Una correa pasa el giro de una rueda a otra, y las dos giran para el mismo lado.', en: 'A belt passes spin from one wheel to another, and both turn the same way.', pt: 'Uma correia passa o giro de uma roda para outra, e as duas giram para o mesmo lado.', fr: 'Une courroie passe le mouvement d’une roue à l’autre, et les deux tournent dans le même sens.', it: 'Una cinghia passa il giro da una ruota all’altra, e tutte e due girano nello stesso verso.' },
    ask: { es: 'Si el motor gira como las agujas del reloj, ¿para qué lado va a llevar la cinta a la pelota?', en: 'If the motor turns clockwise, which way will the conveyor carry the ball?', pt: 'Se o motor girar no sentido dos ponteiros do relógio, para que lado a esteira vai levar a bola?', fr: 'Si le moteur tourne dans le sens des aiguilles d’une montre, de quel côté le tapis va-t-il emmener la balle ?', it: 'Se il motore gira in senso orario, da che parte il nastro porterà la palla?' },
    fact: { es: 'Las primeras fábricas tenían un solo motor enorme y decenas de correas que llevaban el giro a todas las máquinas a la vez.', en: 'The first factories had one huge engine and dozens of belts carrying its spin to every machine at once.', pt: 'As primeiras fábricas tinham um único motor enorme e dezenas de correias que levavam o giro para todas as máquinas ao mesmo tempo.', fr: 'Les premières usines avaient un seul moteur énorme et des dizaines de courroies qui emmenaient le mouvement à toutes les machines en même temps.', it: 'Le prime fabbriche avevano un solo motore enorme e decine di cinghie che portavano il giro a tutte le macchine insieme.' },
    diff: 1,
  },
  'w4-7': {
    idea: { es: 'Un generador solo da electricidad mientras gira, y la corriente necesita un cable para llegar.', en: 'A generator only makes electricity while it turns, and the current needs a cable to get anywhere.', pt: 'Um gerador só dá eletricidade enquanto gira, e a corrente precisa de um fio para chegar aonde vai.', fr: 'Un générateur ne donne de l’électricité que pendant qu’il tourne, et le courant a besoin d’un câble pour arriver.', it: 'Un generatore dà elettricità solo mentre gira, e la corrente ha bisogno di un cavo per arrivare.' },
    ask: { es: 'Si el generador no toca al motor, ¿se va a prender la luz cuando el motor arranque?', en: 'If the generator doesn’t touch the motor, will the light turn on when the motor starts?', pt: 'Se o gerador não encostar no motor, a luz vai acender quando o motor ligar?', fr: 'Si le générateur ne touche pas le moteur, la lumière va-t-elle s’allumer quand le moteur démarre ?', it: 'Se il generatore non tocca il motore, la luce si accenderà quando il motore parte?' },
    fact: { es: 'Hay linternas que se cargan dándole vueltas a una manivela: adentro tienen un generador chiquito.', en: 'Some flashlights charge when you wind a crank: inside there’s a tiny generator.', pt: 'Tem lanternas que carregam quando você gira uma manivela: dentro delas tem um gerador pequenininho.', fr: 'Il existe des lampes de poche qu’on recharge en tournant une manivelle : à l’intérieur, elles ont un tout petit générateur.', it: 'Esistono torce che si caricano girando una manovella: dentro hanno un generatore piccolissimo.' },
    diff: 3,
  },
  'w4-8': {
    idea: { es: 'Ruedas que se tocan giran al revés; ruedas unidas por una correa giran para el mismo lado.', en: 'Wheels that touch turn opposite ways; wheels joined by a belt turn the same way.', pt: 'Rodas que se tocam giram ao contrário; rodas ligadas por uma correia giram para o mesmo lado.', fr: 'Des roues qui se touchent tournent en sens inverse ; des roues reliées par une courroie tournent dans le même sens.', it: 'Ruote che si toccano girano al contrario; ruote collegate da una cinghia girano nello stesso verso.' },
    ask: { es: 'Si ponés una rueda tocando al motor, ¿para qué lado va a girar esa rueda?', en: 'If you put a wheel touching the motor, which way will that wheel turn?', pt: 'Se você colocar uma roda encostada no motor, para que lado essa roda vai girar?', fr: 'Si tu mets une roue qui touche le moteur, dans quel sens cette roue va-t-elle tourner ?', it: 'Se metti una ruota che tocca il motore, da che parte girerà quella ruota?' },
    fact: { es: 'En los relojes de cuerda, una fila de ruedas dentadas va alternando el sentido del giro hasta llegar a las agujas.', en: 'In wind-up clocks, a row of toothed wheels keeps flipping the direction of spin all the way to the hands.', pt: 'Nos relógios de corda, uma fileira de rodas dentadas vai alternando o sentido do giro até chegar aos ponteiros.', fr: 'Dans les montres mécaniques, une file de roues dentées change le sens de rotation à chaque roue jusqu’aux aiguilles.', it: 'Negli orologi a carica, una fila di ruote dentate alterna il verso del giro fino ad arrivare alle lancette.' },
    diff: 4,
  },
};

export const PLUS_W4_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w4-6': [
    { es: '¿Qué tiene que pasar para que la pelota llegue a los dominós? ¿Se mueve la cinta sola?', en: 'What has to happen for the ball to reach the dominoes? Does the conveyor move by itself?', pt: 'O que tem que acontecer para a bola chegar aos dominós? A esteira se mexe sozinha?', fr: 'Que faut-il pour que la balle arrive aux dominos ? Le tapis bouge-t-il tout seul ?', it: 'Cosa deve succedere perché la palla arrivi ai domino? Il nastro si muove da solo?' },
    { es: 'Una rueda que nadie empuja no gira. ¿Cuál de tus piezas gira solita?', en: 'A wheel nobody pushes doesn’t turn. Which of your parts turns all by itself?', pt: 'Uma roda que ninguém empurra não gira. Qual das suas peças gira sozinha?', fr: 'Une roue que personne ne pousse ne tourne pas. Laquelle de tes pièces tourne toute seule ?', it: 'Una ruota che nessuno spinge non gira. Quale dei tuoi pezzi gira da solo?' },
    { es: 'Fijate para qué lado gira el motor y para qué lado tiene que ir la pelota. La correa no cambia el sentido.', en: 'Check which way the motor turns and which way the ball has to go. The belt doesn’t change the direction.', pt: 'Repare para que lado o motor gira e para que lado a bola tem que ir. A correia não muda o sentido.', fr: 'Regarde dans quel sens tourne le moteur et de quel côté doit aller la balle. La courroie ne change pas le sens.', it: 'Guarda da che parte gira il motore e da che parte deve andare la palla. La cinghia non cambia il verso.' },
  ],
  'w4-7': [
    { es: 'Seguí la cadena con el dedo: bola, balancín, pelota, botón, motor… ¿y después qué?', en: 'Follow the chain with your finger: ball, seesaw, ball, button, motor… and then what?', pt: 'Siga a corrente com o dedo: bola, gangorra, bola, botão, motor… e depois?', fr: 'Suis la chaîne du doigt : bille, bascule, balle, bouton, moteur… et ensuite ?', it: 'Segui la catena con il dito: biglia, altalena, palla, pulsante, motore… e poi?' },
    { es: 'El motor gira, pero las lámparas necesitan electricidad. ¿Qué pieza convierte giro en corriente?', en: 'The motor turns, but the lamps need electricity. Which part turns spin into current?', pt: 'O motor gira, mas as lâmpadas precisam de eletricidade. Que peça transforma giro em corrente?', fr: 'Le moteur tourne, mais les lampes ont besoin d’électricité. Quelle pièce transforme la rotation en courant ?', it: 'Il motore gira, ma le lampade hanno bisogno di elettricità. Quale pezzo trasforma il giro in corrente?' },
    { es: 'Dos ruedas que se tocan se pasan el giro. ¿Dónde podría tocar el generador al motor? ¿Y cómo llega la corriente a la luz?', en: 'Two wheels that touch pass the spin along. Where could the generator touch the motor? And how does the current reach the light?', pt: 'Duas rodas que se tocam passam o giro uma para a outra. Onde o gerador poderia encostar no motor? E como a corrente chega até a luz?', fr: 'Deux roues qui se touchent se passent le mouvement. Où le générateur pourrait-il toucher le moteur ? Et comment le courant arrive-t-il à la lumière ?', it: 'Due ruote che si toccano si passano il giro. Dove potrebbe toccare il motore il generatore? E come arriva la corrente alla luce?' },
  ],
  'w4-8': [
    { es: 'Mirá el motor: ¿para qué lado gira? ¿Y para qué lado tiene que ir la caja?', en: 'Look at the motor: which way does it turn? And which way does the crate need to go?', pt: 'Olhe o motor: para que lado ele gira? E para que lado a caixa precisa ir?', fr: 'Regarde le moteur : dans quel sens tourne-t-il ? Et de quel côté doit aller la caisse ?', it: 'Guarda il motore: da che parte gira? E da che parte deve andare la cassa?' },
    { es: 'Una correa copia el sentido del giro. ¿Qué pasa con el sentido cuando dos ruedas se tocan?', en: 'A belt keeps the direction of spin. What happens to the direction when two wheels touch?', pt: 'Uma correia copia o sentido do giro. O que acontece com o sentido quando duas rodas se tocam?', fr: 'Une courroie copie le sens de rotation. Que se passe-t-il avec le sens quand deux roues se touchent ?', it: 'Una cinghia copia il verso del giro. Cosa succede al verso quando due ruote si toccano?' },
    { es: 'Probá poner algo entre el motor y la correa que dé vuelta el giro antes de llegar a la cinta.', en: 'Try putting something between the motor and the belt that flips the spin before it reaches the conveyor.', pt: 'Tente colocar alguma coisa entre o motor e a correia que inverta o giro antes de chegar à esteira.', fr: 'Essaie de mettre entre le moteur et la courroie quelque chose qui inverse la rotation avant d’arriver au tapis.', it: 'Prova a mettere tra il motore e la cinghia qualcosa che inverta il giro prima di arrivare al nastro.' },
  ],
};

/** Play order of world 4 (all its level ids, first to last). Reordering or remodelling existing levels is a big change: bump CONTENT_VERSION in src/storage.ts. */
export const ORDER_W4: string[] = ['w4-1', 'w4-6', 'w4-3', 'w4-2', 'w4-4', 'w4-7', 'w4-8', 'w4-5'];
