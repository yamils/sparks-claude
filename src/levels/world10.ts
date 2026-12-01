import type { LStr, LevelData, Placement } from '../core/types';
import { plugPoint } from '../core/links';
import type { Brief } from './briefs';

// World 10 levels. Designed and verified with the headless simulation (see tests/levels.test.ts).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
const T = (es: string, en: string, pt: string): LStr => ({ es, en, pt });
/** a cable from one part's plug to another's (the way the editor stores it) */
const wire = (a: Placement, b: Placement, lock = true): Placement => {
  const p = plugPoint(a), q = plugPoint(b);
  return { t: 'cable', x: Math.round(p.x), y: Math.round(p.y), x2: Math.round(q.x), y2: Math.round(q.y), ...(lock ? { lock: true } : {}) };
};
// w10-2: the switch at the bottom of the pool is wired to the battery and the lamp; the fan still needs its cable
const r2 = {
  sw: { t: 'switch', x: 750, y: 758, lock: true } as Placement,
  bat: { t: 'battery', x: 1060, y: 755, lock: true } as Placement,
  lamp: { t: 'lamp', x: 1200, y: 732, lock: true } as Placement,
  fan: { t: 'fan', x: 940, y: 620, f: true, off: true, lock: true } as Placement,
};

// ======================================================== WORLD 10: the clock tower (everything together)
export const WORLD10_LEVELS: LevelData[] = [
  {
    // gear trains: each gear turns the other way, so the number of gears decides the paddle's direction
    id: 'w10-1', world: 10,
    title: T('Los engranajes dormidos', 'The sleeping gears', 'As engrenagens adormecidas'),
    intro: T(
      'El reloj del pueblo sigue parado, {n}. El motor gira al revés que las agujas, pero la paleta tiene que girar como las agujas del reloj para tirar los dominós. ¿Cuántos engranajes hacen falta?',
      'The town clock is still stopped, {n}. The motor turns the opposite way to the clock hands, but the paddle must turn like the clock hands to knock the dominoes over. How many gears do you need?',
      'O relógio da cidade continua parado, {n}. O motor gira ao contrário dos ponteiros, mas a pá tem que girar como os ponteiros do relógio para derrubar os dominós. Quantas engrenagens são necessárias?',
    ),
    goals: [{ type: 'dominoes' }, { type: 'lampOn' }],
    parts: [
      { t: 'motor', x: 330, y: 300, f: true, lock: true }, { t: 'gear', x: 560, y: 300, w: 50, a: 180, lock: true },
      { t: 'plank', x: 830, y: 344, w: 380, lock: true },
      ...[650, 700, 800, 850, 900].map((x) => ({ t: 'domino' as const, x, y: 300 })),
      { t: 'button', x: 966, y: 322, lock: true }, { t: 'lamp', x: 1180, y: 732, lock: true },
      S(735, 312), S(935, 312),
    ],
    inventory: { gear: 3, domino: 1, ball: 1 },
    hint: T(
      'Con un solo engranaje en el medio, la paleta gira al revés. Poné DOS engranajes chicos en fila entre el motor y la paleta, y completá el hueco de la fila de dominós.',
      'With just one gear in the middle, the paddle turns the wrong way. Put TWO small gears in a row between the motor and the paddle, and fill the gap in the domino row.',
      'Com uma engrenagem só no meio, a pá gira ao contrário. Coloque DUAS engrenagens pequenas em fila entre o motor e a pá, e complete o buraco na fila de dominós.',
    ),
    concept: {
      title: T('Trenes de engranajes', 'Gear trains', 'Trens de engrenagens'),
      text: T(
        'Cuando dos engranajes se tocan, giran en sentidos contrarios. Si ponés varios en fila, el sentido se va alternando: uno sí, uno no. Por eso, contando los engranajes podés saber hacia dónde va a girar el último. Los relojes de verdad usan trenes de engranajes para mover las agujas.',
        'When two gears touch, they turn in opposite directions. Put several in a row and the direction keeps switching: one way, the other way. So by counting the gears you can tell which way the last one will turn. Real clocks use gear trains to move their hands.',
        'Quando duas engrenagens se tocam, elas giram em sentidos contrários. Se você colocar várias em fila, o sentido vai alternando: uma para um lado, a seguinte para o outro. Por isso, contando as engrenagens, você descobre para onde a última vai girar. Os relógios de verdade usam trens de engrenagens para mover os ponteiros.',
      ),
      home: T(
        'Poné tres tapitas de frascos en fila sobre la mesa, tocándose. Girá la primera con el dedo: ¿hacia dónde gira la tercera? (Si resbalan, envolvelas con una bandita elástica.)',
        'Line up three jar lids on a table so they touch. Turn the first one with your finger: which way does the third one turn? (If they slip, wrap each in a rubber band.)',
        'Coloque três tampinhas de pote em fila sobre a mesa, encostadas. Gire a primeira com o dedo: para onde gira a terceira? (Se escorregarem, enrole um elástico em cada uma.)',
      ),
    },
    solution: [{ t: 'gear', x: 400, y: 300, w: 30 }, { t: 'gear', x: 470, y: 300, w: 40 }, { t: 'domino', x: 750, y: 300 }],
  },
  {
    // pendulum + cutting the rope at the right moment + sinking vs floating
    id: 'w10-2', world: 10,
    title: T('El péndulo y la pileta', 'The pendulum and the pool', 'O pêndulo e a piscina'),
    intro: T(
      'El péndulo del reloj se balancea sin parar. En el fondo de la pileta hay un interruptor que ya está cableado a la pila y a la lámpara, pero el ventilador quedó sin enchufar. ¿Qué cuerda cortás, y en qué momento?',
      'The clock’s pendulum keeps swinging. At the bottom of the pool there’s a switch already wired to the battery and the lamp, but the fan was left unplugged. Which rope will you cut, and when?',
      'O pêndulo do relógio balança sem parar. No fundo da piscina tem um interruptor que já está ligado por fios à pilha e à lâmpada, mas o ventilador ficou sem fio. Que corda você corta, e em que momento?',
    ),
    goals: [{ type: 'lampOn' }, { type: 'inBasket', target: 'ball' }],
    parts: [
      { t: 'rope', x: 300, y: 60, a: 60, w: 260, lock: true }, { t: 'steelball', x: 75, y: 190 },
      { t: 'rope', x: 850, y: 60, w: 200, lock: true }, { t: 'crate', x: 850, y: 260 },
      { t: 'water', x: 760, y: 702, w: 240, lock: true }, r2.sw, { t: 'ball', x: 820, y: 630 },
      { t: 'wall', x: 940, y: 678, w: 80, lock: true }, r2.fan,
      { ...B, x: 580, y: 740 }, r2.bat, r2.lamp, wire(r2.bat, r2.sw), wire(r2.sw, r2.lamp),
      S(420, 360), S(700, 628),
    ],
    inventory: { scissors: 1, plank: 1, cable: 1, trampoline: 1 },
    hint: T(
      'La caja flota: no sirve. Poné la tijera justo debajo del clavo del péndulo de acero, para cortarlo cuando pasa por abajo. Un cable de la lámpara al ventilador. Y una tabla parada a la izquierda de la canasta, para frenar la pelota.',
      'The crate floats: it won’t work. Put the scissors right under the steel pendulum’s nail, so it cuts when the ball swings through the bottom. A cable from the lamp to the fan. And stand a plank up just left of the basket to stop the ball.',
      'A caixa flutua: não serve. Coloque a tesoura bem embaixo do prego do pêndulo de aço, para cortar a corda quando a bola passar lá embaixo. Um fio da lâmpada até o ventilador. E uma tábua em pé à esquerda da cesta, para frear a bola.',
    ),
    concept: {
      title: T('Péndulos, cortes y densidad', 'Pendulums, cuts and density', 'Pêndulos, cortes e densidade'),
      text: T(
        'Un péndulo va más rápido en la parte de abajo de su vaivén. Si cortás la cuerda justo ahí, la bola sale disparada hacia adelante y va cayendo en curva. El acero es mucho más denso que el agua, así que se hunde y cierra el interruptor: la corriente de la pila llega a la lámpara y, por tu cable, al ventilador. La pelota de goma y la caja de madera son menos densas y flotan.',
        'A pendulum moves fastest at the bottom of its swing. Cut the rope right there and the ball shoots forward, falling along a curve. Steel is much denser than water, so it sinks and closes the switch: the battery’s current reaches the lamp and, through your cable, the fan. The rubber ball and the wooden crate are less dense, so they float.',
        'Um pêndulo vai mais rápido na parte de baixo do seu vaivém. Se você cortar a corda bem ali, a bola sai disparada para a frente e vai caindo em curva. O aço é muito mais denso que a água, então afunda e fecha o interruptor: a corrente da pilha chega à lâmpada e, pelo seu fio, ao ventilador. A bola de borracha e a caixa de madeira são menos densas e flutuam.',
      ),
      home: T(
        'Atá una goma de borrar a un hilo y hacela balancear. ¿En qué punto va más rápido? Después, con un adulto, soltá el hilo en distintos momentos (sobre una cama) y mirá dónde cae.',
        'Tie an eraser to a string and let it swing. Where does it go fastest? Then, with an adult, let go of the string at different moments (over a bed) and see where it lands.',
        'Amarre uma borracha num barbante e deixe ela balançar. Em que ponto ela vai mais rápido? Depois, com um adulto, solte o barbante em momentos diferentes (em cima de uma cama) e veja onde ela cai.',
      ),
    },
    solution: [{ t: 'scissors', x: 310, y: 240 }, { t: 'plank', x: 500, y: 650, a: 90, w: 120 }, wire(r2.lamp, r2.fan, false)],
  },
  {
    // a balloon blocks the light: free it, route the beam with two mirrors, and the fan pops the balloon
    id: 'w10-3', world: 10,
    title: T('La ventana del sol', 'The sun window', 'A janela do sol'),
    intro: T(
      'La luz tiene que llegar al panel solar de la torre, pero un globo atado le tapa el camino. Y el panel está escondido debajo de un estante. ¡Pensá todo el recorrido de la luz!',
      'The light has to reach the tower’s solar panel, but a tied balloon is blocking its way. And the panel is hidden under a shelf. Think through the whole path of the light!',
      'A luz tem que chegar ao painel solar da torre, mas um balão amarrado está no caminho. E o painel está escondido embaixo de uma prateleira. Pense em todo o caminho da luz!',
    ),
    goals: [{ type: 'lampOn' }, { type: 'popBalloons' }],
    parts: [
      { t: 'flashlight', x: 80, y: 300, lock: true },
      { t: 'rope', x: 360, y: 460, a: 180, w: 160, lock: true }, { t: 'balloon', x: 360, y: 300 },
      { t: 'plank', x: 450, y: 90, w: 520, lock: true }, { t: 'fan', x: 200, y: 140, off: true, lock: true }, { t: 'cactus', x: 650, y: 130, a: 180, lock: true },
      { t: 'plank', x: 960, y: 500, w: 520, lock: true }, { t: 'solar', x: 1250, y: 640, a: 90, lock: true },
      { t: 'lamp', x: 150, y: 732, lock: true },
      S(360, 200), S(520, 125),
    ],
    inventory: { scissors: 1, mirror: 2, magnet: 1 },
    hint: T(
      'Cortá la cuerda del globo con la tijera para que suba y deje pasar la luz. Después usá los dos espejos inclinados como \\: uno manda la luz para abajo y el otro la manda a la derecha, por debajo del estante.',
      'Cut the balloon’s string with the scissors so it rises and lets the light through. Then use both mirrors tilted like \\: one sends the light down and the other sends it right, under the shelf.',
      'Corte a corda do balão com a tesoura para ele subir e deixar a luz passar. Depois use os dois espelhos inclinados como \\: um manda a luz para baixo e o outro manda a luz para a direita, por baixo da prateleira.',
    ),
    concept: {
      title: T('La luz no atraviesa lo opaco', 'Light can’t pass through opaque things', 'A luz não atravessa o que é opaco'),
      text: T(
        'La luz viaja en línea recta y se frena en cualquier cosa opaca, como un globo. Los espejos la desvían: rebota con el mismo ángulo con que llega. Con dos espejos podés hacer que la luz dé la vuelta a un obstáculo, como en un periscopio. Y la electricidad del panel solar enciende el ventilador.',
        'Light travels in straight lines and stops at anything opaque, like a balloon. Mirrors redirect it: it bounces off at the same angle it arrives. With two mirrors you can send light around an obstacle, like in a periscope. And the solar panel’s electricity starts the fan.',
        'A luz viaja em linha reta e para em qualquer coisa opaca, como um balão. Os espelhos desviam a luz: ela rebate com o mesmo ângulo com que chega. Com dois espelhos, você pode fazer a luz contornar um obstáculo, como num periscópio. E a eletricidade do painel solar liga o ventilador.',
      ),
      home: T(
        'En una pieza oscura, con una linterna y dos espejitos, intentá iluminar un juguete escondido detrás de una caja. ¿Dónde tenés que poner cada espejo?',
        'In a dark room, with a flashlight and two small mirrors, try to light up a toy hidden behind a box. Where does each mirror need to go?',
        'Num quarto escuro, com uma lanterna e dois espelhinhos, tente iluminar um brinquedo escondido atrás de uma caixa. Onde você tem que colocar cada espelho?',
      ),
    },
    solution: [{ t: 'scissors', x: 350, y: 400 }, { t: 'mirror', x: 600, y: 300, a: 45 }, { t: 'mirror', x: 600, y: 640, a: 45 }],
  },
  {
    // a heavy hammer carries more momentum: only steel knocks the crate into the button
    id: 'w10-4', world: 10,
    title: T('El martillo de la campana', 'The bell hammer', 'O martelo do sino'),
    intro: T(
      '¡Llegamos a la Torre del Reloj, {n}! El reloj del pueblo se paró y la campana de las horas está muda. La cuerda del martillo está vacía: lo que cuelgues va a golpear la caja contra el botón, y el botón arranca la cinta que lleva la pelota hasta la campana de las horas. ¿Cualquier cosa sirve como martillo?',
      'We made it to the Clock Tower, {n}! The town clock has stopped and the hour bell is silent. The hammer rope is empty: whatever you hang on it will smash the crate into the button, and the button starts the belt that carries the ball to the hour bell. Will anything work as a hammer?',
      'Chegamos à Torre do Relógio, {n}! O relógio da cidade parou e o sino das horas está mudo. A corda do martelo está vazia: o que você pendurar nela vai bater na caixa e jogá-la contra o botão, e o botão liga a esteira que leva a bola até o sino das horas. Qualquer coisa serve como martelo?',
    ),
    goals: [{ type: 'lampOn' }, { type: 'ringBell' }],
    parts: [
      { t: 'rope', x: 300, y: 60, a: 60, w: 300, lock: true },
      { t: 'plank', x: 350, y: 402, w: 60, lock: true }, { t: 'crate', x: 350, y: 365 },
      { t: 'button', x: 406, y: 375, a: 270, lock: true }, { t: 'wall', x: 440, y: 300, w: 200, a: 90, lock: true }, { t: 'plank', x: 373, y: 316, w: 90, lock: true },
      { t: 'conveyor', x: 820, y: 400, w: 280, off: true, lock: true },
      { t: 'bell', x: 790, y: 690, lock: true }, { t: 'lamp', x: 140, y: 732, lock: true },
      S(160, 320), S(1000, 420),
    ],
    inventory: { steelball: 1, ball: 1, balloon: 1, plank: 1 },
    hint: T(
      'Colgá la bola de acero en la punta de la cuerda: la pelota de goma es muy liviana para mover la caja. Poné la pelota sobre la cinta y una tabla inclinada después de la cinta que la haga rebotar de vuelta contra la campana.',
      'Hang the steel ball on the end of the rope: the rubber ball is too light to move the crate. Put the ball on the belt, and a tilted plank past the belt that bounces it back into the bell.',
      'Pendure a bola de aço na ponta da corda: a bola de borracha é leve demais para mover a caixa. Coloque a bola de borracha em cima da esteira e uma tábua inclinada depois da esteira, para ela quicar de volta contra o sino.',
    ),
    concept: {
      title: T('Cantidad de movimiento', 'Momentum', 'Quantidade de movimento'),
      text: T(
        'Todos los péndulos de igual largo llegan abajo con la misma velocidad, pesen lo que pesen. Pero el pesado lleva más "cantidad de movimiento" (masa por velocidad), así que empuja mucho más fuerte cuando choca. Una pelota liviana rebota contra la caja; la bola de acero la manda volando. Al final, la pelota choca la campana: el golpe hace vibrar el metal y esa vibración es el sonido.',
        'Pendulums of the same length all reach the bottom at the same speed, however heavy they are. But the heavy one carries more momentum (mass times speed), so it pushes much harder when it hits. A light ball bounces off the crate; the steel ball sends it flying. At the end, the ball hits the bell: the blow makes the metal vibrate, and that vibration is the sound.',
        'Todos os pêndulos do mesmo comprimento chegam lá embaixo com a mesma velocidade, não importa quanto pesem. Mas o pesado leva mais “quantidade de movimento” (massa vezes velocidade), então empurra com muito mais força quando bate. Uma bola leve rebate na caixa; a bola de aço manda a caixa voando. No final, a bola bate no sino: a pancada faz o metal vibrar, e essa vibração é o som.',
      ),
      home: T(
        'Poné una caja de fósforos vacía sobre la mesa. Hacé rodar hacia ella una pelotita de papel y después una canica, desde la misma rampa de libros. ¿Cuál la empuja más lejos?',
        'Put an empty matchbox on a table. Roll a paper ball at it, then a marble, from the same book ramp. Which one pushes it farther?',
        'Coloque uma caixa de fósforos vazia sobre a mesa. Faça rolar até ela uma bolinha de papel e depois uma bolinha de gude, da mesma rampa de livros. Qual delas empurra a caixa mais longe?',
      ),
    },
    solution: [{ t: 'steelball', x: 40, y: 210 }, { t: 'ball', x: 740, y: 360 }, { t: 'plank', x: 1020, y: 540, a: 330, w: 280 }],
  },
  {
    // grand finale: light -> solar -> motor -> gear train -> paddle -> ball -> ramp -> bell; the fan pops the balloon
    id: 'w10-5', world: 10,
    title: T('Un rayo para todo el reloj', 'One beam for the whole clock', 'Um raio para o relógio inteiro'),
    intro: T(
      '¡La gran prueba, {n}! Un solo rayo de luz tiene que despertar a todo el reloj: la lámpara, el motor, los engranajes y la paleta, y además meter la pelota en la canasta y reventar el globo. Pensalo de atrás para adelante.',
      'The big test, {n}! A single beam of light has to wake up the whole clock: the lamp, the motor, the gears and the paddle, then get the ball into the basket and pop the balloon. Plan it backwards.',
      'A grande prova, {n}! Um único raio de luz tem que acordar o relógio inteiro: a lâmpada, o motor, as engrenagens e a pá, e ainda colocar a bola na cesta e estourar o balão. Pense de trás para a frente.',
    ),
    goals: [{ type: 'lampOn' }, { type: 'inBasket', target: 'ball' }, { type: 'popBalloons' }],
    parts: [
      { t: 'flashlight', x: 80, y: 90, lock: true }, { t: 'solar', x: 760, y: 300, lock: true },
      { t: 'plank', x: 1060, y: 170, w: 400, lock: true }, { t: 'fan', x: 880, y: 215, off: true, lock: true }, { t: 'balloon', x: 960, y: 210 },
      { t: 'motor', x: 160, y: 460, off: true, lock: true }, { t: 'gear', x: 450, y: 460, w: 50, a: 180, lock: true },
      { t: 'plank', x: 630, y: 499, w: 180, lock: true }, { t: 'ball', x: 550, y: 468 },
      { ...B, x: 1040, y: 740 }, { t: 'lamp', x: 1200, y: 732, lock: true },
      S(700, 460), S(1080, 205),
    ],
    inventory: { mirror: 1, gear: 3, cactus: 1, plank: 1 },
    hint: T(
      'Un espejo como \\ arriba del panel solar manda la luz para abajo. Dos engranajes medianos unen el motor con la paleta. El cactus va en la punta derecha del techo, y una tabla apenas inclinada lleva la pelota a la canasta.',
      'A mirror tilted like \\ above the solar panel sends the light down. Two medium gears join the motor to the paddle. The cactus goes at the right end of the ceiling, and a gently tilted plank carries the ball to the basket.',
      'Um espelho inclinado como \\ em cima do painel solar manda a luz para baixo. Duas engrenagens médias ligam o motor à pá. O cacto vai na ponta direita do teto, e uma tábua só um pouquinho inclinada leva a bola até a cesta.',
    ),
    concept: {
      title: T('Un sistema completo', 'A complete system', 'Um sistema completo'),
      text: T(
        'Tu invento final transforma la energía una y otra vez: luz en electricidad (panel solar), electricidad en giro (motor), giro en un golpe (paleta), movimiento en caída (rampa) y electricidad en viento (ventilador). Las máquinas de verdad, como un reloj de torre, son muchas máquinas simples trabajando juntas.',
        'Your final invention transforms energy again and again: light into electricity (solar panel), electricity into spinning (motor), spinning into a hit (paddle), motion into a fall (ramp) and electricity into wind (fan). Real machines, like a tower clock, are many simple machines working together.',
        'A sua invenção final transforma a energia várias vezes: luz em eletricidade (painel solar), eletricidade em giro (motor), giro em pancada (pá), movimento em queda (rampa) e eletricidade em vento (ventilador). As máquinas de verdade, como um relógio de torre, são muitas máquinas simples trabalhando juntas.',
      ),
      home: T(
        'Dibujá tu propio reloj-invento con al menos 5 pasos y flechas que muestren qué energía pasa de cada paso al siguiente. ¡Después armalo en el Taller libre!',
        'Draw your own clock invention with at least 5 steps and arrows showing which energy goes from each step to the next. Then build it in the Free workshop!',
        'Desenhe o seu próprio relógio-invenção com pelo menos 5 passos e setas que mostrem que energia passa de cada passo para o seguinte. Depois monte tudo na Oficina livre!',
      ),
    },
    solution: [
      { t: 'mirror', x: 760, y: 90, a: 45 }, { t: 'gear', x: 250, y: 460, w: 50 }, { t: 'gear', x: 350, y: 460, w: 50 },
      { t: 'cactus', x: 1200, y: 220, a: 270 }, { t: 'plank', x: 820, y: 620, a: 15, w: 240 },
    ],
  },
];

export const WORLD10_BRIEFS: Record<string, Brief> = {
  'w10-1': {
    idea: T('Dos engranajes que se tocan giran al revés. En una fila, el sentido se alterna con cada engranaje.', 'Two touching gears turn opposite ways. In a row, the direction switches with every gear.', 'Duas engrenagens que se tocam giram ao contrário. Numa fila, o sentido alterna a cada engrenagem.'),
    ask: T('Si el motor gira al revés que las agujas del reloj y ponés un engranaje en el medio, ¿hacia dónde gira la paleta?', 'If the motor turns opposite to the clock hands and you put one gear in the middle, which way does the paddle turn?', 'Se o motor gira ao contrário dos ponteiros do relógio e você coloca uma engrenagem no meio, para onde gira a pá?'),
    fact: T('El reloj Big Ben de Londres tiene engranajes que mueven agujas de más de 4 metros. ¡Funciona desde 1859!', 'London’s Big Ben clock has gears that move hands over 4 meters long. It has been running since 1859!', 'O relógio Big Ben, de Londres, tem engrenagens que movem ponteiros de mais de 4 metros. Ele funciona desde 1859!'),
    diff: 5,
  },
  'w10-2': {
    idea: T('Un péndulo va más rápido abajo de todo. Lo denso se hunde y lo liviano flota.', 'A pendulum is fastest at the very bottom. Dense things sink and light ones float.', 'Um pêndulo é mais rápido bem lá embaixo. O que é denso afunda e o que é leve flutua.'),
    ask: T('Si cortás la cuerda cuando la bola pasa por abajo de todo, ¿cae derecho para abajo o sale hacia adelante?', 'If you cut the rope as the ball passes the bottom, does it drop straight down or fly forward?', 'Se você cortar a corda quando a bola passa lá embaixo, ela cai reto para baixo ou sai para a frente?'),
    fact: T('Galileo descubrió que un péndulo tarda lo mismo en cada vaivén, sea grande o chico. Por eso durante siglos los relojes usaron péndulos.', 'Galileo discovered that a pendulum takes the same time for each swing, big or small. That’s why clocks used pendulums for centuries.', 'Galileu descobriu que um pêndulo leva o mesmo tempo em cada vaivém, seja ele grande ou pequeno. Por isso, durante séculos, os relógios usaram pêndulos.'),
    diff: 5,
  },
  'w10-3': {
    idea: T('La luz va en línea recta y no atraviesa lo opaco. Los espejos le cambian la dirección.', 'Light goes in straight lines and can’t pass through opaque things. Mirrors change its direction.', 'A luz anda em linha reta e não atravessa o que é opaco. Os espelhos mudam a direção dela.'),
    ask: T('Si soltás el globo, ¿la luz pasa enseguida? ¿Y adónde va a parar el globo después?', 'If you free the balloon, does the light get through right away? And where does the balloon end up afterwards?', 'Se você soltar o balão, a luz passa na hora? E onde o balão vai parar depois?'),
    fact: T('Los submarinos usan periscopios con dos espejos (o prismas) para ver por encima del agua sin salir a la superficie.', 'Submarines use periscopes with two mirrors (or prisms) to see above the water without surfacing.', 'Os submarinos usam periscópios com dois espelhos (ou prismas) para ver acima da água sem subir à superfície.'),
    diff: 5,
  },
  'w10-4': {
    idea: T('Lo pesado que se mueve empuja más fuerte: lleva más cantidad de movimiento.', 'Heavy moving things push harder: they carry more momentum.', 'O que é pesado e está em movimento empurra com mais força: leva mais quantidade de movimento.'),
    ask: T('Una pelota de goma y una bola de acero se balancean desde la misma altura. ¿Cuál llega más rápido abajo? ¿Cuál golpea más fuerte?', 'A rubber ball and a steel ball swing from the same height. Which reaches the bottom faster? Which hits harder?', 'Uma bola de borracha e uma bola de aço balançam da mesma altura. Qual chega mais rápido lá embaixo? Qual bate com mais força?'),
    fact: T('Las campanas grandes se tocan con un badajo pesado de metal: ¡la Campana de la Libertad de Filadelfia pesa casi una tonelada!', 'Big bells are rung with a heavy metal clapper: the Liberty Bell in Philadelphia weighs almost a ton!', 'Os sinos grandes são tocados com um badalo pesado de metal: o Sino da Liberdade, na Filadélfia, pesa quase uma tonelada!'),
    diff: 4,
  },
  'w10-5': {
    idea: T('Un invento grande es una cadena de inventos chicos: cada uno le pasa la energía al siguiente.', 'A big invention is a chain of small ones: each passes its energy to the next.', 'Uma invenção grande é uma cadeia de invenções pequenas: cada uma passa a energia para a seguinte.'),
    ask: T('¿Qué tiene que pasar primero para que el motor arranque? ¿Y qué tiene que pasar antes de eso?', 'What has to happen first for the motor to start? And what has to happen before that?', 'O que tem que acontecer primeiro para o motor ligar? E o que tem que acontecer antes disso?'),
    fact: T('El Reloj del Largo Ahora, que se construye dentro de una montaña en Estados Unidos, está pensado para funcionar 10.000 años.', 'The Clock of the Long Now, being built inside a mountain in the USA, is designed to run for 10,000 years.', 'O Relógio do Longo Agora, que está sendo construído dentro de uma montanha nos Estados Unidos, foi pensado para funcionar por 10.000 anos.'),
    diff: 5,
  },
};

/** three thinking clues per level, from general to specific; never the solution */
export const WORLD10_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w10-1': [
    T('Mirá las flechas: ¿hacia dónde gira el motor? ¿Y hacia dónde tiene que girar la paleta para empujar los dominós hacia la derecha?', 'Look at the arrows: which way does the motor turn? And which way must the paddle turn to push the dominoes to the right?', 'Olhe as setas: para onde gira o motor? E para onde a pá tem que girar para empurrar os dominós para a direita?'),
    T('Cada engranaje gira al revés del que lo empuja. ¿Qué pasa con el sentido si agregás uno más a la fila?', 'Each gear turns opposite to the one pushing it. What happens to the direction if you add one more to the row?', 'Cada engrenagem gira ao contrário da que a empurra. O que acontece com o sentido se você colocar mais uma na fila?'),
    T('Probá el invento con un engranaje y mirá la paleta. Si gira para el lado equivocado, ¿cuántos engranajes cambiarían eso? Y no te olvides de la fila de dominós.', 'Try the invention with one gear and watch the paddle. If it turns the wrong way, how many gears would change that? And don’t forget the domino row.', 'Teste a invenção com uma engrenagem e olhe a pá. Se ela girar para o lado errado, quantas engrenagens mudariam isso? E não se esqueça da fila de dominós.'),
  ],
  'w10-2': [
    T('Hay dos cosas colgando. ¿Cuál de las dos llegaría al fondo de la pileta para cerrar el interruptor?', 'Two things are hanging. Which one could reach the bottom of the pool to close the switch?', 'Tem duas coisas penduradas. Qual delas chegaria ao fundo da piscina para fechar o interruptor?'),
    T('El péndulo va más rápido abajo de todo. Si la cuerda se corta en ese momento, ¿para dónde sigue la bola?', 'The pendulum is fastest at the bottom. If the rope is cut at that moment, which way does the ball keep going?', 'O pêndulo vai mais rápido lá embaixo. Se a corda for cortada nesse momento, para onde a bola continua?'),
    T('Cuando el ventilador sople, la pelota va a salir rápido de la pileta. ¿Qué podría frenarla justo arriba de la canasta?', 'When the fan blows, the ball will leave the pool fast. What could stop it right above the basket?', 'Quando o ventilador soprar, a bola vai sair rápido da piscina. O que poderia frear a bola bem em cima da cesta?'),
  ],
  'w10-3': [
    T('Seguí el rayo de luz con el dedo desde la linterna. ¿Qué es lo primero que lo frena?', 'Follow the light beam with your finger from the flashlight. What’s the first thing that stops it?', 'Siga o raio de luz com o dedo desde a lanterna. Qual é a primeira coisa que o bloqueia?'),
    T('La luz rebota en un espejo con el mismo ángulo con que llega. ¿Cómo la llevarías por debajo del estante hasta el panel?', 'Light bounces off a mirror at the same angle it arrives. How would you get it under the shelf to the panel?', 'A luz rebate num espelho com o mesmo ângulo com que chega. Como você levaria a luz por baixo da prateleira até o painel?'),
    T('Primero hay que liberar el globo. Después, los dos espejos tienen que trabajar en equipo: uno baja la luz y el otro la dobla.', 'First you have to free the balloon. Then both mirrors must work as a team: one brings the light down and the other turns it.', 'Primeiro é preciso soltar o balão. Depois, os dois espelhos têm que trabalhar em equipe: um leva a luz para baixo e o outro faz a luz dobrar.'),
  ],
  'w10-4': [
    T('¿Qué hay en la punta de la cuerda del martillo? ¿Qué pasa si la dejás así?', 'What’s on the end of the hammer rope? What happens if you leave it like that?', 'O que tem na ponta da corda do martelo? O que acontece se você deixar assim?'),
    T('Algo liviano rebota contra la caja; algo pesado la empuja. ¿Cuál de tus objetos tiene más masa?', 'Something light bounces off the crate; something heavy pushes it. Which of your objects has the most mass?', 'Algo leve rebate na caixa; algo pesado empurra a caixa. Qual dos seus objetos tem mais massa?'),
    T('El botón enciende la cinta. ¿Qué querés que lleve la cinta, y adónde cae cuando se termina? La campana está del otro lado.', 'The button turns on the belt. What do you want the belt to carry, and where does it fall when the belt ends? The bell is back the other way.', 'O botão liga a esteira. O que você quer que a esteira leve, e onde isso cai quando a esteira acaba? O sino está do outro lado.'),
  ],
  'w10-5': [
    T('Empezá por el final: ¿qué hace que la paleta gire? ¿Y qué enciende al motor?', 'Start from the end: what makes the paddle spin? And what switches the motor on?', 'Comece pelo final: o que faz a pá girar? E o que liga o motor?'),
    T('La luz da electricidad, el motor da giro y el sentido del giro depende de cuántos engranajes hay. ¿Cuántos necesitás para que la paleta empuje la pelota hacia la derecha?', 'Light gives electricity, the motor gives spin, and the spin direction depends on how many gears there are. How many do you need for the paddle to push the ball to the right?', 'A luz dá eletricidade, o motor dá giro e o sentido do giro depende de quantas engrenagens há. Quantas você precisa para a pá empurrar a bola para a direita?'),
    T('El ventilador va a empujar el globo por debajo del techo. ¿Hasta dónde llega? Y la pelota, ¿dónde cae cuando sale del estante?', 'The fan will push the balloon along under the ceiling. How far does it go? And where does the ball land when it leaves the shelf?', 'O ventilador vai empurrar o balão por baixo do teto. Até onde ele vai? E a bola, onde cai quando sai da prateleira?'),
  ],
};
