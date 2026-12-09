import type { LStr, LevelData, Placement } from '../core/types';
import { plugPoint } from '../core/links';
import type { Brief } from './briefs';

// World 10 levels. Designed and verified with the headless simulation (see tests/levels.test.ts).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
const T = (es: string, en: string, pt: string, fr: string, it: string): LStr => ({ es, en, pt, fr, it });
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
    title: T('Los engranajes dormidos', 'The sleeping gears', 'As engrenagens adormecidas', 'Les engrenages endormis', 'Gli ingranaggi addormentati'),
    intro: T(
      'El reloj del pueblo sigue parado, {n}. El motor gira al revés que las agujas, pero la paleta tiene que girar como las agujas del reloj para tirar los dominós. ¿Cuántos engranajes hacen falta? Y antes hay que darle cuerda: la pesa del reloj tiene que subir hasta las estrellas. Colgala de la polea con un contrapeso.',
      'The town clock is still stopped, {n}. The motor turns the opposite way to the clock hands, but the paddle must turn like the clock hands to knock the dominoes over. How many gears do you need? And first, wind it up: the clock’s weight has to rise to the stars. Hang it from the pulley with a counterweight.',
      'O relógio da cidade continua parado, {n}. O motor gira ao contrário dos ponteiros, mas a pá tem que girar como os ponteiros do relógio para derrubar os dominós. Quantas engrenagens são necessárias? E antes é preciso dar corda: o peso do relógio tem que subir até as estrelas. Pendure-o na polia com um contrapeso.',
      'L’horloge du village est toujours arrêtée, {n}. Le moteur tourne dans le sens inverse des aiguilles, mais la palette doit tourner dans le sens des aiguilles d’une montre pour renverser les dominos. Combien d’engrenages faut-il ? Et d’abord, il faut remonter l’horloge : le poids doit monter jusqu’aux étoiles. Accroche-le à la poulie avec un contrepoids.',
      'L’orologio del paese è ancora fermo, {n}. Il motore gira al contrario delle lancette, ma la paletta deve girare come le lancette dell’orologio per far cadere i domino. Quanti ingranaggi servono? E prima bisogna dare la carica: il peso dell’orologio deve salire fino alle stelle. Appendilo alla carrucola con un contrappeso.',
    ),
    goals: [{ type: 'dominoes' }, { type: 'lampOn' }, { type: 'reachZone', target: 'crate' }],
    parts: [
      { t: 'motor', x: 330, y: 300, f: true, lock: true }, { t: 'gear', x: 560, y: 300, w: 50, a: 180, lock: true },
      { t: 'plank', x: 830, y: 344, w: 380, lock: true },
      ...[650, 700, 800, 850, 900].map((x) => ({ t: 'domino' as const, x, y: 300 })),
      { t: 'button', x: 966, y: 322, lock: true }, { t: 'lamp', x: 1180, y: 732, lock: true },
      { t: 'crate', x: 180, y: 620, lock: true }, { t: 'wall', x: 180, y: 670, w: 80, lock: true }, { t: 'zone', x: 180, y: 500, w: 140, lock: true },
      S(735, 312), S(935, 312),
    ],
    inventory: { gear: 3, domino: 1, pulley: 1, steelball: 1, ball: 1 },
    hint: T(
      'Con un solo engranaje en el medio, la paleta gira al revés. Poné DOS engranajes chicos en fila entre el motor y la paleta, y completá el hueco de la fila de dominós. Para la pesa: la polea arriba de la caja, con su soga izquierda en la caja y la bola de acero en la derecha.',
      'With just one gear in the middle, the paddle turns the wrong way. Put TWO small gears in a row between the motor and the paddle, and fill the gap in the domino row. For the weight: the pulley above the crate, its left rope on the crate and the steel ball on the right.',
      'Com uma engrenagem só no meio, a pá gira ao contrário. Coloque DUAS engrenagens pequenas em fila entre o motor e a pá, e complete o buraco na fila de dominós. Para o peso: a polia em cima da caixa, com a corda da esquerda na caixa e a bola de aço na da direita.',
      'Avec un seul engrenage au milieu, la palette tourne dans le mauvais sens. Mets DEUX petits engrenages à la file entre le moteur et la palette, et bouche le trou dans la file de dominos. Pour le poids : la poulie au-dessus de la caisse, sa corde de gauche sur la caisse et la bille d’acier à droite.',
      'Con un solo ingranaggio in mezzo, la paletta gira al contrario. Metti DUE ingranaggi piccoli in fila tra il motore e la paletta, e riempi il buco nella fila di domino. Per il peso: la carrucola sopra la cassa, la corda di sinistra sulla cassa e la biglia d’acciaio a destra.',
    ),
    concept: {
      title: T('Trenes de engranajes', 'Gear trains', 'Trens de engrenagens', 'Trains d’engrenages', 'Treni di ingranaggi'),
      text: T(
        'Cuando dos engranajes se tocan, giran en sentidos contrarios. Si ponés varios en fila, el sentido se va alternando: uno sí, uno no. Por eso, contando los engranajes podés saber hacia dónde va a girar el último. Los relojes de verdad usan trenes de engranajes para mover las agujas.',
        'When two gears touch, they turn in opposite directions. Put several in a row and the direction keeps switching: one way, the other way. So by counting the gears you can tell which way the last one will turn. Real clocks use gear trains to move their hands.',
        'Quando duas engrenagens se tocam, elas giram em sentidos contrários. Se você colocar várias em fila, o sentido vai alternando: uma para um lado, a seguinte para o outro. Por isso, contando as engrenagens, você descobre para onde a última vai girar. Os relógios de verdade usam trens de engrenagens para mover os ponteiros.',
        'Quand deux engrenages se touchent, ils tournent en sens contraires. Si tu en mets plusieurs à la file, le sens alterne : un dans un sens, le suivant dans l’autre. Alors, en comptant les engrenages, tu peux savoir dans quel sens tournera le dernier. Les vraies horloges utilisent des trains d’engrenages pour faire bouger leurs aiguilles.',
        'Quando due ingranaggi si toccano, girano in versi opposti. Se ne metti tanti in fila, il verso si alterna: uno da una parte, il successivo dall’altra. Per questo, contando gli ingranaggi, puoi sapere da che parte girerà l’ultimo. Gli orologi veri usano treni di ingranaggi per muovere le lancette.',
      ),
      home: T(
        'Poné tres tapitas de frascos en fila sobre la mesa, tocándose. Girá la primera con el dedo: ¿hacia dónde gira la tercera? (Si resbalan, envolvelas con una bandita elástica.)',
        'Line up three jar lids on a table so they touch. Turn the first one with your finger: which way does the third one turn? (If they slip, wrap each in a rubber band.)',
        'Coloque três tampinhas de pote em fila sobre a mesa, encostadas. Gire a primeira com o dedo: para onde gira a terceira? (Se escorregarem, enrole um elástico em cada uma.)',
        'Aligne sur la table trois couvercles de bocaux qui se touchent. Tourne le premier avec le doigt : dans quel sens tourne le troisième ? (S’ils glissent, entoure chacun d’un élastique.)',
        'Metti in fila sul tavolo tre tappi di barattolo che si tocchino. Gira il primo con il dito: da che parte gira il terzo? (Se scivolano, avvolgi ognuno con un elastico.)',
      ),
    },
    solution: [{ t: 'gear', x: 400, y: 300, w: 30 }, { t: 'gear', x: 470, y: 300, w: 40 }, { t: 'domino', x: 750, y: 300 }, { t: 'pulley', x: 206, y: 420, w: 200 }, { t: 'steelball', x: 232, y: 620 }],
  },
  {
    // pendulum + cutting the rope at the right moment + sinking vs floating
    id: 'w10-2', world: 10,
    title: T('El péndulo y la pileta', 'The pendulum and the pool', 'O pêndulo e a piscina', 'Le pendule et le bassin', 'Il pendolo e la vasca'),
    intro: T(
      'El péndulo del reloj se balancea sin parar. En el fondo de la pileta hay un interruptor que ya está cableado a la pila y a la lámpara, pero el ventilador quedó sin enchufar. ¿Qué cuerda cortás, y en qué momento?',
      'The clock’s pendulum keeps swinging. At the bottom of the pool there’s a switch already wired to the battery and the lamp, but the fan was left unplugged. Which rope will you cut, and when?',
      'O pêndulo do relógio balança sem parar. No fundo da piscina tem um interruptor que já está ligado por fios à pilha e à lâmpada, mas o ventilador ficou sem fio. Que corda você corta, e em que momento?',
      'Le pendule de l’horloge se balance sans arrêt. Au fond du bassin, il y a un interrupteur déjà relié par des câbles à la pile et à la lampe, mais le ventilateur n’a pas été branché. Quelle corde vas-tu couper, et à quel moment ?',
      'Il pendolo dell’orologio oscilla senza sosta. Sul fondo della vasca c’è un interruttore già collegato con i cavi alla pila e alla lampada, ma il ventilatore è rimasto senza cavo. Quale corda tagli, e in quale momento?',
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
      'La caisse flotte : elle ne sert à rien. Place les ciseaux juste sous le clou du pendule d’acier, pour couper la corde quand la bille passe tout en bas. Un câble de la lampe au ventilateur. Et une planche debout à gauche du panier, pour arrêter la balle.',
      'La cassa galleggia: non serve. Metti le forbici proprio sotto il chiodo del pendolo d’acciaio, così tagliano la corda quando la biglia passa nel punto più basso. Un cavo dalla lampada al ventilatore. E un’asse in piedi a sinistra del cesto, per fermare la palla.',
    ),
    concept: {
      title: T('Péndulos, cortes y densidad', 'Pendulums, cuts and density', 'Pêndulos, cortes e densidade', 'Pendules, coupures et densité', 'Pendoli, tagli e densità'),
      text: T(
        'Un péndulo va más rápido en la parte de abajo de su vaivén. Si cortás la cuerda justo ahí, la bola sale disparada hacia adelante y va cayendo en curva. El acero es mucho más denso que el agua, así que se hunde y cierra el interruptor: la corriente de la pila llega a la lámpara y, por tu cable, al ventilador. La pelota de goma y la caja de madera son menos densas y flotan.',
        'A pendulum moves fastest at the bottom of its swing. Cut the rope right there and the ball shoots forward, falling along a curve. Steel is much denser than water, so it sinks and closes the switch: the battery’s current reaches the lamp and, through your cable, the fan. The rubber ball and the wooden crate are less dense, so they float.',
        'Um pêndulo vai mais rápido na parte de baixo do seu vaivém. Se você cortar a corda bem ali, a bola sai disparada para a frente e vai caindo em curva. O aço é muito mais denso que a água, então afunda e fecha o interruptor: a corrente da pilha chega à lâmpada e, pelo seu fio, ao ventilador. A bola de borracha e a caixa de madeira são menos densas e flutuam.',
        'Un pendule va le plus vite en bas de son balancement. Si tu coupes la corde juste à ce moment-là, la bille part vers l’avant et tombe en suivant une courbe. L’acier est beaucoup plus dense que l’eau, alors la bille coule et ferme l’interrupteur : le courant de la pile arrive à la lampe et, grâce à ton câble, au ventilateur. La balle en caoutchouc et la caisse en bois sont moins denses et flottent.',
        'Un pendolo va più veloce nella parte bassa della sua oscillazione. Se tagli la corda proprio lì, la biglia schizza in avanti e cade disegnando una curva. L’acciaio è molto più denso dell’acqua, quindi la biglia affonda e chiude l’interruttore: la corrente della pila arriva alla lampada e, grazie al tuo cavo, al ventilatore. La palla di gomma e la cassa di legno sono meno dense e galleggiano.',
      ),
      home: T(
        'Atá una goma de borrar a un hilo y hacela balancear. ¿En qué punto va más rápido? Después, con un adulto, soltá el hilo en distintos momentos (sobre una cama) y mirá dónde cae.',
        'Tie an eraser to a string and let it swing. Where does it go fastest? Then, with an adult, let go of the string at different moments (over a bed) and see where it lands.',
        'Amarre uma borracha num barbante e deixe ela balançar. Em que ponto ela vai mais rápido? Depois, com um adulto, solte o barbante em momentos diferentes (em cima de uma cama) e veja onde ela cai.',
        'Attache une gomme à un fil et fais-la se balancer. À quel endroit va-t-elle le plus vite ? Ensuite, avec un adulte, lâche le fil à différents moments (au-dessus d’un lit) et regarde où elle tombe.',
        'Lega una gomma a un filo e falla dondolare. In che punto va più veloce? Poi, con un adulto, lascia andare il filo in momenti diversi (sopra un letto) e guarda dove cade.',
      ),
    },
    solution: [{ t: 'scissors', x: 310, y: 240 }, { t: 'plank', x: 500, y: 650, a: 90, w: 120 }, wire(r2.lamp, r2.fan, false)],
  },
  {
    // a balloon blocks the light: free it, route the beam with two mirrors, and the fan pops the balloon
    id: 'w10-3', world: 10,
    title: T('La ventana del sol', 'The sun window', 'A janela do sol', 'La fenêtre du soleil', 'La finestra del sole'),
    intro: T(
      'La luz tiene que llegar al panel solar de la torre, pero un globo atado le tapa el camino. Y el panel está escondido debajo de un estante. ¡Pensá todo el recorrido de la luz! Y cuando el panel reciba la luz, también se abre la canilla del jardín del relojero: ¡que el agua llegue a la planta! Y la otra canilla tiene que llenar el balde, que quedó un poco corrido.',
      'The light has to reach the tower’s solar panel, but a tied balloon is blocking its way. And the panel is hidden under a shelf. Think through the whole path of the light! And when the panel gets the light, the clockmaker’s garden tap opens too: get the water to the plant! And the other tap has to fill the bucket, which ended up a little off to the side.',
      'A luz tem que chegar ao painel solar da torre, mas um balão amarrado está no caminho. E o painel está escondido embaixo de uma prateleira. Pense em todo o caminho da luz! E quando o painel receber a luz, a torneira do jardim do relojoeiro também abre: faça a água chegar à planta! E a outra torneira tem que encher o balde, que ficou um pouco fora do lugar.',
      'La lumière doit arriver jusqu’au panneau solaire de la tour, mais un ballon attaché lui barre le chemin. Et le panneau est caché sous une étagère. Pense à tout le trajet de la lumière ! Et quand le panneau recevra la lumière, le robinet du jardin de l’horloger s’ouvrira aussi : fais arriver l’eau jusqu’à la plante ! Et l’autre robinet doit remplir le seau, qui est un peu décalé.',
      'La luce deve arrivare al pannello solare della torre, ma un palloncino legato le sbarra la strada. E il pannello è nascosto sotto una mensola. Pensa a tutto il percorso della luce! E quando il pannello riceverà la luce, si aprirà anche il rubinetto del giardino dell’orologiaio: fai arrivare l’acqua alla pianta! E l’altro rubinetto deve riempire il secchio, che è rimasto un po’ spostato.',
    ),
    goals: [{ type: 'lampOn' }, { type: 'popBalloons' }, { type: 'waterPlant' }, { type: 'fillBucket' }],
    parts: [
      { t: 'flashlight', x: 80, y: 300, lock: true },
      { t: 'rope', x: 360, y: 460, a: 180, w: 160, lock: true }, { t: 'balloon', x: 360, y: 300 },
      { t: 'plank', x: 450, y: 90, w: 520, lock: true }, { t: 'fan', x: 200, y: 140, off: true, lock: true }, { t: 'cactus', x: 650, y: 130, a: 180, lock: true },
      { t: 'plank', x: 960, y: 500, w: 520, lock: true }, { t: 'solar', x: 1250, y: 640, a: 90, lock: true },
      { t: 'lamp', x: 150, y: 732, lock: true },
      { t: 'tap', x: 760, y: 140, off: true, lock: true }, { t: 'plant', x: 380, y: 726, lock: true },
      { t: 'tap', x: 180, y: 400, off: true, lock: true }, { t: 'bucket', x: 280, y: 738, lock: true },
      S(360, 200), S(520, 125),
    ],
    inventory: { scissors: 1, mirror: 2, pipe: 1, funnel: 1, magnet: 1 },
    hint: T(
      'Cortá la cuerda del globo con la tijera para que suba y deje pasar la luz. Después usá los dos espejos inclinados como \\: uno manda la luz para abajo y el otro la manda a la derecha, por debajo del estante. El caño lleva el agua de la canilla por encima del rayo: poné el embudo justo debajo de la canilla. Para el balde, poné el embudo entre la canilla de abajo y el balde: junta las gotas y las larga justo adentro.',
      'Cut the balloon’s string with the scissors so it rises and lets the light through. Then use both mirrors tilted like \\: one sends the light down and the other sends it right, under the shelf. The pipe carries the tap’s water above the beam: put the funnel right under the tap. For the bucket, put the funnel between the lower tap and the bucket: it gathers the drops and lets them out right inside.',
      'Corte a corda do balão com a tesoura para ele subir e deixar a luz passar. Depois use os dois espelhos inclinados como \\: um manda a luz para baixo e o outro manda a luz para a direita, por baixo da prateleira. O cano leva a água da torneira por cima do raio: coloque o funil bem embaixo da torneira. Para o balde, coloque o funil entre a torneira de baixo e o balde: ele junta as gotas e solta bem dentro.',
      'Coupe la corde du ballon avec les ciseaux pour qu’il monte et laisse passer la lumière. Ensuite, utilise les deux miroirs inclinés comme \\ : l’un envoie la lumière vers le bas et l’autre l’envoie vers la droite, sous l’étagère. Le tuyau emporte l’eau du robinet au-dessus du rayon : place l’entonnoir juste sous le robinet. Pour le seau, place l’entonnoir entre le robinet du bas et le seau : il rassemble les gouttes et les lâche pile dedans.',
      'Taglia la corda del palloncino con le forbici, così sale e lascia passare la luce. Poi usa i due specchi inclinati come \\: uno manda la luce verso il basso e l’altro la manda a destra, sotto la mensola. Il tubo porta l’acqua del rubinetto sopra il raggio: metti l’imbuto proprio sotto il rubinetto. Per il secchio, metti l’imbuto tra il rubinetto in basso e il secchio: raccoglie le gocce e le fa cadere proprio dentro.',
    ),
    concept: {
      title: T('La luz no atraviesa lo opaco', 'Light can’t pass through opaque things', 'A luz não atravessa o que é opaco', 'La lumière ne traverse pas ce qui est opaque', 'La luce non attraversa ciò che è opaco'),
      text: T(
        'La luz viaja en línea recta y se frena en cualquier cosa opaca, como un globo. Los espejos la desvían: rebota con el mismo ángulo con que llega. Con dos espejos podés hacer que la luz dé la vuelta a un obstáculo, como en un periscopio. Y la electricidad del panel solar enciende el ventilador y abre la canilla.',
        'Light travels in straight lines and stops at anything opaque, like a balloon. Mirrors redirect it: it bounces off at the same angle it arrives. With two mirrors you can send light around an obstacle, like in a periscope. And the solar panel’s electricity starts the fan and opens the tap.',
        'A luz viaja em linha reta e para em qualquer coisa opaca, como um balão. Os espelhos desviam a luz: ela rebate com o mesmo ângulo com que chega. Com dois espelhos, você pode fazer a luz contornar um obstáculo, como num periscópio. E a eletricidade do painel solar liga o ventilador e abre a torneira.',
        'La lumière voyage en ligne droite et s’arrête sur tout ce qui est opaque, comme un ballon. Les miroirs la dévient : elle rebondit avec le même angle que celui avec lequel elle arrive. Avec deux miroirs, tu peux faire contourner un obstacle à la lumière, comme dans un périscope. Et l’électricité du panneau solaire allume le ventilateur et ouvre le robinet.',
        'La luce viaggia in linea retta e si ferma contro qualsiasi cosa opaca, come un palloncino. Gli specchi la deviano: rimbalza con lo stesso angolo con cui arriva. Con due specchi puoi far girare la luce intorno a un ostacolo, come in un periscopio. E l’elettricità del pannello solare accende il ventilatore e apre il rubinetto.',
      ),
      home: T(
        'En una pieza oscura, con una linterna y dos espejitos, intentá iluminar un juguete escondido detrás de una caja. ¿Dónde tenés que poner cada espejo?',
        'In a dark room, with a flashlight and two small mirrors, try to light up a toy hidden behind a box. Where does each mirror need to go?',
        'Num quarto escuro, com uma lanterna e dois espelhinhos, tente iluminar um brinquedo escondido atrás de uma caixa. Onde você tem que colocar cada espelho?',
        'Dans une pièce sombre, avec une lampe de poche et deux petits miroirs, essaie d’éclairer un jouet caché derrière une boîte. Où dois-tu placer chaque miroir ?',
        'In una stanza buia, con una torcia e due specchietti, prova a illuminare un giocattolo nascosto dietro una scatola. Dove devi mettere ogni specchio?',
      ),
    },
    solution: [{ t: 'scissors', x: 350, y: 400 }, { t: 'mirror', x: 600, y: 300, a: 45 }, { t: 'mirror', x: 600, y: 640, a: 45 }, { t: 'pipe', x: 630, y: 210, a: 180, w: 360 }, { t: 'funnel', x: 265, y: 540 }],
  },
  {
    // a heavy hammer carries more momentum: only steel knocks the crate into the button
    id: 'w10-4', world: 10,
    title: T('El martillo de la campana', 'The bell hammer', 'O martelo do sino', 'Le marteau de la cloche', 'Il martello della campana'),
    intro: T(
      '¡Llegamos a la Torre del Reloj, {n}! El reloj del pueblo se paró y la campana de las horas está muda: se perdió el péndulo que hacía de martillo. Colgá uno nuevo: al hamacarse va a golpear la caja contra el botón, y el botón arranca la cinta que lleva la pelota hasta la campana. ¿Desde dónde lo soltás?',
      'We made it to the Clock Tower, {n}! The town clock has stopped and the hour bell is silent: the pendulum that worked as a hammer is lost. Hang a new one: as it swings it will knock the crate against the button, and the button starts the belt that carries the ball to the bell. Where do you let it go from?',
      'Chegamos à Torre do Relógio, {n}! O relógio da cidade parou e o sino das horas está mudo: sumiu o pêndulo que servia de martelo. Pendure um novo: quando balançar, ele vai bater a caixa contra o botão, e o botão liga a esteira que leva a bola até o sino. De onde você solta?',
      'Nous voilà à la Tour de l’Horloge, {n} ! L’horloge du village s’est arrêtée et la cloche des heures est muette : le pendule qui servait de marteau a disparu. Accroches-en un nouveau : en se balançant, il va pousser la caisse contre le bouton, et le bouton démarre le tapis qui emmène la balle jusqu’à la cloche. D’où le lâches-tu ?',
      'Siamo arrivati alla Torre dell’Orologio, {n}! L’orologio del paese si è fermato e la campana delle ore è muta: si è perso il pendolo che faceva da martello. Appendine uno nuovo: oscillando colpirà la cassa contro il pulsante, e il pulsante fa partire il nastro che porta la palla fino alla campana. Da dove lo lasci andare?',
    ),

    goals: [{ type: 'lampOn' }, { type: 'ringBell' }],
    parts: [
      { t: 'plank', x: 350, y: 402, w: 60, lock: true }, { t: 'crate', x: 350, y: 365 },
      { t: 'button', x: 406, y: 375, a: 270, lock: true }, { t: 'wall', x: 440, y: 300, w: 200, a: 90, lock: true }, { t: 'plank', x: 373, y: 316, w: 90, lock: true },
      { t: 'conveyor', x: 820, y: 400, w: 280, off: true, lock: true },
      { t: 'bell', x: 790, y: 690, lock: true }, { t: 'lamp', x: 140, y: 732, lock: true },
      S(160, 320), S(1000, 420),
    ],
    inventory: { pendulum: 1, ball: 1, balloon: 1, plank: 1 },
    hint: T(
      'Clavá el péndulo arriba a la izquierda de la caja, con una varilla larga, y giralo para que la bola arranque levantada hacia la izquierda: abajo de todo va a golpear la caja. Poné la pelota sobre la cinta y una tabla inclinada después de la cinta, hacia la campana.',
      'Pin the pendulum up and to the left of the crate, with a long rod, and turn it so the ball starts raised to the left: at the very bottom it will hit the crate. Put the ball on the belt, and a tilted plank past the end of the belt, toward the bell.',
      'Prenda o pêndulo no alto, à esquerda da caixa, com uma vareta comprida, e gire para a bola começar levantada para a esquerda: lá embaixo ela vai bater na caixa. Coloque a bola de borracha em cima da esteira e uma tábua inclinada depois da esteira, na direção do sino.',
      'Fixe le pendule en haut à gauche de la caisse, avec une longue tige, et tourne-le pour que la bille parte levée vers la gauche : tout en bas, elle va frapper la caisse. Pose la balle sur le tapis, et une planche penchée après le tapis, vers la cloche.',
      'Fissa il pendolo in alto a sinistra della cassa, con un’asta lunga, e giralo perché la biglia parta sollevata verso sinistra: in fondo colpirà la cassa. Metti la palla sul nastro e un’asse inclinata dopo il nastro, verso la campana.',
    ),

    concept: {
      title: T('Cantidad de movimiento', 'Momentum', 'Quantidade de movimento', 'Quantité de mouvement', 'Quantità di moto'),
      text: T(
        'Todos los péndulos de igual largo llegan abajo con la misma velocidad, pesen lo que pesen. Pero el pesado lleva más "cantidad de movimiento" (masa por velocidad), así que empuja mucho más fuerte cuando choca. Una pelota liviana rebota contra la caja; la bola de acero la manda volando. Al final, la pelota choca la campana: el golpe hace vibrar el metal y esa vibración es el sonido.',
        'Pendulums of the same length all reach the bottom at the same speed, however heavy they are. But the heavy one carries more momentum (mass times speed), so it pushes much harder when it hits. A light ball bounces off the crate; the steel ball sends it flying. At the end, the ball hits the bell: the blow makes the metal vibrate, and that vibration is the sound.',
        'Todos os pêndulos do mesmo comprimento chegam lá embaixo com a mesma velocidade, não importa quanto pesem. Mas o pesado leva mais “quantidade de movimento” (massa vezes velocidade), então empurra com muito mais força quando bate. Uma bola leve rebate na caixa; a bola de aço manda a caixa voando. No final, a bola bate no sino: a pancada faz o metal vibrar, e essa vibração é o som.',
        'Tous les pendules de même longueur arrivent en bas à la même vitesse, quel que soit leur poids. Mais le plus lourd a plus de « quantité de mouvement » (masse fois vitesse), alors il pousse beaucoup plus fort quand il cogne. Une balle légère rebondit sur la caisse ; la bille d’acier l’envoie valser. À la fin, la balle frappe la cloche : le choc fait vibrer le métal, et cette vibration, c’est le son.',
        'Tutti i pendoli della stessa lunghezza arrivano in basso alla stessa velocità, qualunque sia il loro peso. Ma quello pesante ha più “quantità di moto” (massa per velocità), quindi spinge molto più forte quando urta. Una palla leggera rimbalza contro la cassa; la biglia d’acciaio la fa volare via. Alla fine la palla colpisce la campana: il colpo fa vibrare il metallo, e quella vibrazione è il suono.',
      ),
      home: T(
        'Poné una caja de fósforos vacía sobre la mesa. Hacé rodar hacia ella una pelotita de papel y después una canica, desde la misma rampa de libros. ¿Cuál la empuja más lejos?',
        'Put an empty matchbox on a table. Roll a paper ball at it, then a marble, from the same book ramp. Which one pushes it farther?',
        'Coloque uma caixa de fósforos vazia sobre a mesa. Faça rolar até ela uma bolinha de papel e depois uma bolinha de gude, da mesma rampa de livros. Qual delas empurra a caixa mais longe?',
        'Pose une boîte d’allumettes vide sur la table. Fais rouler vers elle une boulette de papier, puis une bille, depuis la même rampe de livres. Laquelle la pousse le plus loin ?',
        'Metti una scatola di fiammiferi vuota sul tavolo. Fai rotolare verso di lei una pallina di carta e poi una biglia, dalla stessa rampa di libri. Quale la spinge più lontano?',
      ),
    },
    solution: [{ t: 'pendulum', x: 300, y: 100, w: 260, a: 60 }, { t: 'ball', x: 740, y: 360 }, { t: 'plank', x: 1020, y: 540, a: 330, w: 280 }],
  },
  {
    // grand finale: light -> solar -> motor -> gear train -> paddle -> ball -> ramp -> bell; the fan pops the balloon
    id: 'w10-5', world: 10,
    title: T('Un rayo para todo el reloj', 'One beam for the whole clock', 'Um raio para o relógio inteiro', 'Un rayon pour toute l’horloge', 'Un raggio per tutto l’orologio'),
    intro: T(
      '¡La gran prueba, {n}! Un solo rayo de luz tiene que despertar a todo el reloj: la lámpara, el motor, los engranajes y la paleta, y además dejar la pelota quieta en la zona de estrellas y reventar el globo. Pensalo de atrás para adelante.',
      'The big test, {n}! A single beam of light has to wake up the whole clock: the lamp, the motor, the gears and the paddle, then stop the ball in the star zone and pop the balloon. Plan it backwards.',
      'A grande prova, {n}! Um único raio de luz tem que acordar o relógio inteiro: a lâmpada, o motor, as engrenagens e a pá, e ainda deixar a bola parada na zona das estrelas e estourar o balão. Pense de trás para a frente.',
      'La grande épreuve, {n} ! Un seul rayon de lumière doit réveiller toute l’horloge : la lampe, le moteur, les engrenages et la palette, et en plus arrêter la balle dans la zone des étoiles et faire éclater le ballon. Réfléchis en partant de la fin.',
      'La grande prova, {n}! Un solo raggio di luce deve svegliare tutto l’orologio: la lampada, il motore, gli ingranaggi e la paletta, e in più fermare la palla nella zona delle stelle e far scoppiare il palloncino. Pensaci partendo dalla fine.',
    ),
    goals: [{ type: 'lampOn' }, { type: 'reachZone', target: 'ball' }, { type: 'popBalloons' }],
    parts: [
      { t: 'flashlight', x: 80, y: 90, lock: true }, { t: 'solar', x: 760, y: 300, lock: true },
      { t: 'plank', x: 1060, y: 170, w: 400, lock: true }, { t: 'fan', x: 880, y: 215, off: true, lock: true }, { t: 'balloon', x: 960, y: 210 },
      { t: 'motor', x: 160, y: 460, off: true, lock: true }, { t: 'gear', x: 450, y: 460, w: 50, a: 180, lock: true },
      { t: 'plank', x: 630, y: 499, w: 180, lock: true }, { t: 'ball', x: 550, y: 468 },
      { t: 'zone', x: 900, y: 716, w: 160, lock: true }, { t: 'lamp', x: 1200, y: 732, lock: true },
      S(700, 460), S(1080, 205),
    ],
    inventory: { mirror: 1, gear: 3, cactus: 1, mat: 1 },
    hint: T(
      'Un espejo como \\ arriba del panel solar manda la luz para abajo. Dos engranajes medianos unen el motor con la paleta. El cactus va en la punta derecha del techo, y una alfombra en el piso de la zona frena la pelota justo ahí.',
      'A mirror tilted like \\ above the solar panel sends the light down. Two medium gears join the motor to the paddle. The cactus goes at the right end of the ceiling, and a mat on the floor of the zone stops the ball right there.',
      'Um espelho inclinado como \\ em cima do painel solar manda a luz para baixo. Duas engrenagens médias ligam o motor à pá. O cacto vai na ponta direita do teto, e um tapete no chão da zona freia a bola bem ali.',
      'Un miroir incliné comme \\ au-dessus du panneau solaire envoie la lumière vers le bas. Deux engrenages moyens relient le moteur à la palette. Le cactus va au bout droit du plafond, et un tapis au sol de la zone freine la balle juste là.',
      'Uno specchio inclinato come \\ sopra il pannello solare manda la luce verso il basso. Due ingranaggi medi collegano il motore alla paletta. Il cactus va all’estremità destra del soffitto, e un tappeto sul pavimento della zona frena la palla proprio lì.',
    ),
    concept: {
      title: T('Un sistema completo', 'A complete system', 'Um sistema completo', 'Un système complet', 'Un sistema completo'),
      text: T(
        'Tu invento final transforma la energía una y otra vez: luz en electricidad (panel solar), electricidad en giro (motor), giro en un golpe (paleta), movimiento en caída (rampa) y electricidad en viento (ventilador). Las máquinas de verdad, como un reloj de torre, son muchas máquinas simples trabajando juntas.',
        'Your final invention transforms energy again and again: light into electricity (solar panel), electricity into spinning (motor), spinning into a hit (paddle), motion into a fall (ramp) and electricity into wind (fan). Real machines, like a tower clock, are many simple machines working together.',
        'A sua invenção final transforma a energia várias vezes: luz em eletricidade (painel solar), eletricidade em giro (motor), giro em pancada (pá), movimento em queda (rampa) e eletricidade em vento (ventilador). As máquinas de verdade, como um relógio de torre, são muitas máquinas simples trabalhando juntas.',
        'Ton invention finale transforme l’énergie encore et encore : la lumière en électricité (panneau solaire), l’électricité en rotation (moteur), la rotation en coup (palette), le mouvement en chute (rampe) et l’électricité en vent (ventilateur). Les vraies machines, comme une horloge de clocher, sont faites de plein de machines simples qui travaillent ensemble.',
        'La tua invenzione finale trasforma l’energia più e più volte: luce in elettricità (pannello solare), elettricità in rotazione (motore), rotazione in colpo (paletta), movimento in caduta (rampa) ed elettricità in vento (ventilatore). Le macchine vere, come l’orologio di una torre, sono tante macchine semplici che lavorano insieme.',
      ),
      home: T(
        'Dibujá tu propio reloj-invento con al menos 5 pasos y flechas que muestren qué energía pasa de cada paso al siguiente. ¡Después armalo en el Taller libre!',
        'Draw your own clock invention with at least 5 steps and arrows showing which energy goes from each step to the next. Then build it in the Free workshop!',
        'Desenhe o seu próprio relógio-invenção com pelo menos 5 passos e setas que mostrem que energia passa de cada passo para o seguinte. Depois monte tudo na Oficina livre!',
        'Dessine ta propre horloge-invention avec au moins 5 étapes et des flèches qui montrent quelle énergie passe d’une étape à la suivante. Ensuite, construis-la dans l’Atelier libre !',
        'Disegna il tuo orologio-invenzione con almeno 5 passaggi e frecce che mostrano quale energia passa da un passaggio al successivo. Poi costruiscilo nella Bottega libera!',
      ),
    },
    solution: [
      { t: 'mirror', x: 760, y: 90, a: 45 }, { t: 'gear', x: 250, y: 460, w: 50 }, { t: 'gear', x: 350, y: 460, w: 50 },
      { t: 'cactus', x: 1200, y: 220, a: 270 }, { t: 'mat', x: 880, y: 763, w: 200 },
    ],
  },
];

export const WORLD10_BRIEFS: Record<string, Brief> = {
  'w10-1': {
    idea: T('Dos engranajes que se tocan giran al revés. En una fila, el sentido se alterna con cada engranaje.', 'Two touching gears turn opposite ways. In a row, the direction switches with every gear.', 'Duas engrenagens que se tocam giram ao contrário. Numa fila, o sentido alterna a cada engrenagem.', 'Deux engrenages qui se touchent tournent en sens contraires. Dans une file, le sens change à chaque engrenage.', 'Due ingranaggi che si toccano girano al contrario. In una fila, il verso cambia a ogni ingranaggio.'),
    ask: T('Si el motor gira al revés que las agujas del reloj y ponés un engranaje en el medio, ¿hacia dónde gira la paleta?', 'If the motor turns opposite to the clock hands and you put one gear in the middle, which way does the paddle turn?', 'Se o motor gira ao contrário dos ponteiros do relógio e você coloca uma engrenagem no meio, para onde gira a pá?', 'Si le moteur tourne dans le sens inverse des aiguilles d’une montre et que tu mets un engrenage au milieu, dans quel sens tourne la palette ?', 'Se il motore gira al contrario delle lancette dell’orologio e metti un ingranaggio in mezzo, da che parte gira la paletta?'),
    fact: T('El reloj Big Ben de Londres tiene engranajes que mueven agujas de más de 4 metros. ¡Funciona desde 1859!', 'London’s Big Ben clock has gears that move hands over 4 meters long. It has been running since 1859!', 'O relógio Big Ben, de Londres, tem engrenagens que movem ponteiros de mais de 4 metros. Ele funciona desde 1859!', 'L’horloge de Big Ben, à Londres, a des engrenages qui font bouger des aiguilles de plus de 4 mètres. Elle fonctionne depuis 1859 !', 'L’orologio del Big Ben di Londra ha ingranaggi che muovono lancette lunghe più di 4 metri. Funziona dal 1859!'),
    diff: 5,
  },
  'w10-2': {
    idea: T('Un péndulo va más rápido abajo de todo. Lo denso se hunde y lo liviano flota.', 'A pendulum is fastest at the very bottom. Dense things sink and light ones float.', 'Um pêndulo é mais rápido bem lá embaixo. O que é denso afunda e o que é leve flutua.', 'Un pendule va le plus vite tout en bas. Ce qui est dense coule et ce qui est léger flotte.', 'Un pendolo è più veloce proprio in basso. Ciò che è denso affonda e ciò che è leggero galleggia.'),
    ask: T('Si cortás la cuerda cuando la bola pasa por abajo de todo, ¿cae derecho para abajo o sale hacia adelante?', 'If you cut the rope as the ball passes the bottom, does it drop straight down or fly forward?', 'Se você cortar a corda quando a bola passa lá embaixo, ela cai reto para baixo ou sai para a frente?', 'Si tu coupes la corde quand la bille passe tout en bas, est-ce qu’elle tombe tout droit ou part vers l’avant ?', 'Se tagli la corda quando la biglia passa nel punto più basso, cade dritta giù o parte in avanti?'),
    fact: T('Galileo descubrió que un péndulo tarda lo mismo en cada vaivén, sea grande o chico. Por eso durante siglos los relojes usaron péndulos.', 'Galileo discovered that a pendulum takes the same time for each swing, big or small. That’s why clocks used pendulums for centuries.', 'Galileu descobriu que um pêndulo leva o mesmo tempo em cada vaivém, seja ele grande ou pequeno. Por isso, durante séculos, os relógios usaram pêndulos.', 'Galilée a découvert qu’un pendule met le même temps pour chaque balancement, qu’il soit ample ou petit. C’est pour ça que, pendant des siècles, les horloges ont utilisé des pendules.', 'Galileo scoprì che un pendolo impiega lo stesso tempo per ogni oscillazione, ampia o piccola che sia. Per questo, per secoli, gli orologi hanno usato i pendoli.'),
    diff: 5,
  },
  'w10-3': {
    idea: T('La luz va en línea recta y no atraviesa lo opaco. Los espejos le cambian la dirección.', 'Light goes in straight lines and can’t pass through opaque things. Mirrors change its direction.', 'A luz anda em linha reta e não atravessa o que é opaco. Os espelhos mudam a direção dela.', 'La lumière va en ligne droite et ne traverse pas ce qui est opaque. Les miroirs changent sa direction.', 'La luce va in linea retta e non attraversa ciò che è opaco. Gli specchi le cambiano direzione.'),
    ask: T('Si soltás el globo, ¿la luz pasa enseguida? ¿Y adónde va a parar el globo después?', 'If you free the balloon, does the light get through right away? And where does the balloon end up afterwards?', 'Se você soltar o balão, a luz passa na hora? E onde o balão vai parar depois?', 'Si tu libères le ballon, la lumière passe-t-elle tout de suite ? Et où le ballon va-t-il finir ensuite ?', 'Se liberi il palloncino, la luce passa subito? E dove andrà a finire il palloncino dopo?'),
    fact: T('Los submarinos usan periscopios con dos espejos (o prismas) para ver por encima del agua sin salir a la superficie.', 'Submarines use periscopes with two mirrors (or prisms) to see above the water without surfacing.', 'Os submarinos usam periscópios com dois espelhos (ou prismas) para ver acima da água sem subir à superfície.', 'Les sous-marins utilisent des périscopes à deux miroirs (ou prismes) pour voir au-dessus de l’eau sans remonter à la surface.', 'I sottomarini usano periscopi con due specchi (o prismi) per vedere sopra l’acqua senza risalire in superficie.'),
    diff: 5,
  },
  'w10-4': {
    idea: T('Lo pesado que se mueve empuja más fuerte: lleva más cantidad de movimiento.', 'Heavy moving things push harder: they carry more momentum.', 'O que é pesado e está em movimento empurra com mais força: leva mais quantidade de movimento.', 'Un objet lourd qui bouge pousse plus fort : il a plus de quantité de mouvement.', 'Una cosa pesante in movimento spinge più forte: ha più quantità di moto.'),
    ask: T('Si soltás el péndulo desde más alto, ¿llega más rápido abajo? ¿Golpea más fuerte la caja?', 'If you let the pendulum go from higher up, is it faster at the bottom? Does it hit the crate harder?', 'Se você soltar o pêndulo de mais alto, ele chega mais rápido lá embaixo? Bate mais forte na caixa?', 'Si tu lâches le pendule de plus haut, va-t-il plus vite en bas ? Frappe-t-il la caisse plus fort ?', 'Se lasci andare il pendolo da più in alto, arriva più veloce in fondo? Colpisce più forte la cassa?'),
    fact: T('Las campanas grandes se tocan con un badajo pesado de metal: ¡la Campana de la Libertad de Filadelfia pesa casi una tonelada!', 'Big bells are rung with a heavy metal clapper: the Liberty Bell in Philadelphia weighs almost a ton!', 'Os sinos grandes são tocados com um badalo pesado de metal: o Sino da Liberdade, na Filadélfia, pesa quase uma tonelada!', 'On fait sonner les grosses cloches avec un battant en métal très lourd : la Cloche de la Liberté, à Philadelphie, pèse presque une tonne !', 'Le campane grandi si suonano con un batacchio pesante di metallo: la Campana della Libertà di Filadelfia pesa quasi una tonnellata!'),
    diff: 4,
  },
  'w10-5': {
    idea: T('Un invento grande es una cadena de inventos chicos: cada uno le pasa la energía al siguiente.', 'A big invention is a chain of small ones: each passes its energy to the next.', 'Uma invenção grande é uma cadeia de invenções pequenas: cada uma passa a energia para a seguinte.', 'Une grande invention est une chaîne de petites inventions : chacune passe son énergie à la suivante.', 'Una grande invenzione è una catena di piccole invenzioni: ognuna passa l’energia alla successiva.'),
    ask: T('¿Qué tiene que pasar primero para que el motor arranque? ¿Y qué tiene que pasar antes de eso?', 'What has to happen first for the motor to start? And what has to happen before that?', 'O que tem que acontecer primeiro para o motor ligar? E o que tem que acontecer antes disso?', 'Qu’est-ce qui doit se passer en premier pour que le moteur démarre ? Et qu’est-ce qui doit se passer avant ça ?', 'Cosa deve succedere per primo perché il motore parta? E cosa deve succedere prima ancora?'),
    fact: T('El Reloj del Largo Ahora, que se construye dentro de una montaña en Estados Unidos, está pensado para funcionar 10.000 años.', 'The Clock of the Long Now, being built inside a mountain in the USA, is designed to run for 10,000 years.', 'O Relógio do Longo Agora, que está sendo construído dentro de uma montanha nos Estados Unidos, foi pensado para funcionar por 10.000 anos.', 'L’Horloge du Long Maintenant, en construction dans une montagne aux États-Unis, est conçue pour fonctionner 10 000 ans.', 'L’Orologio del Lungo Presente, che si sta costruendo dentro una montagna negli Stati Uniti, è pensato per funzionare 10.000 anni.'),
    diff: 5,
  },
};

/** three thinking clues per level, from general to specific; never the solution */
export const WORLD10_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w10-1': [
    T('Mirá las flechas: ¿hacia dónde gira el motor? ¿Y hacia dónde tiene que girar la paleta para empujar los dominós hacia la derecha?', 'Look at the arrows: which way does the motor turn? And which way must the paddle turn to push the dominoes to the right?', 'Olhe as setas: para onde gira o motor? E para onde a pá tem que girar para empurrar os dominós para a direita?', 'Regarde les flèches : dans quel sens tourne le moteur ? Et dans quel sens doit tourner la palette pour pousser les dominos vers la droite ?', 'Guarda le frecce: da che parte gira il motore? E da che parte deve girare la paletta per spingere i domino verso destra?'),
    T('Cada engranaje gira al revés del que lo empuja. ¿Qué pasa con el sentido si agregás uno más a la fila?', 'Each gear turns opposite to the one pushing it. What happens to the direction if you add one more to the row?', 'Cada engrenagem gira ao contrário da que a empurra. O que acontece com o sentido se você colocar mais uma na fila?', 'Chaque engrenage tourne dans le sens inverse de celui qui le pousse. Que devient le sens si tu en ajoutes un de plus dans la file ?', 'Ogni ingranaggio gira al contrario di quello che lo spinge. Cosa succede al verso se ne aggiungi un altro alla fila?'),
    T('Probá el invento con un engranaje y mirá la paleta. Si gira para el lado equivocado, ¿cuántos engranajes cambiarían eso? Y no te olvides de la fila de dominós.', 'Try the invention with one gear and watch the paddle. If it turns the wrong way, how many gears would change that? And don’t forget the domino row.', 'Teste a invenção com uma engrenagem e olhe a pá. Se ela girar para o lado errado, quantas engrenagens mudariam isso? E não se esqueça da fila de dominós.', 'Teste l’invention avec un engrenage et regarde la palette. Si elle tourne dans le mauvais sens, combien d’engrenages changeraient ça ? Et n’oublie pas la file de dominos.', 'Prova l’invenzione con un ingranaggio e guarda la paletta. Se gira dalla parte sbagliata, quanti ingranaggi cambierebbero le cose? E non dimenticare la fila di domino.'),
  ],
  'w10-2': [
    T('Hay dos cosas colgando. ¿Cuál de las dos llegaría al fondo de la pileta para cerrar el interruptor?', 'Two things are hanging. Which one could reach the bottom of the pool to close the switch?', 'Tem duas coisas penduradas. Qual delas chegaria ao fundo da piscina para fechar o interruptor?', 'Il y a deux choses suspendues. Laquelle pourrait atteindre le fond du bassin pour fermer l’interrupteur ?', 'Ci sono due cose appese. Quale delle due arriverebbe sul fondo della vasca per chiudere l’interruttore?'),
    T('El péndulo va más rápido abajo de todo. Si la cuerda se corta en ese momento, ¿para dónde sigue la bola?', 'The pendulum is fastest at the bottom. If the rope is cut at that moment, which way does the ball keep going?', 'O pêndulo vai mais rápido lá embaixo. Se a corda for cortada nesse momento, para onde a bola continua?', 'Le pendule va le plus vite tout en bas. Si la corde est coupée à ce moment-là, dans quelle direction la bille continue-t-elle ?', 'Il pendolo è più veloce nel punto più basso. Se la corda viene tagliata in quel momento, da che parte continua la biglia?'),
    T('Cuando el ventilador sople, la pelota va a salir rápido de la pileta. ¿Qué podría frenarla justo arriba de la canasta?', 'When the fan blows, the ball will leave the pool fast. What could stop it right above the basket?', 'Quando o ventilador soprar, a bola vai sair rápido da piscina. O que poderia frear a bola bem em cima da cesta?', 'Quand le ventilateur soufflera, la balle va sortir vite du bassin. Qu’est-ce qui pourrait l’arrêter juste au-dessus du panier ?', 'Quando il ventilatore soffierà, la palla uscirà veloce dalla vasca. Cosa potrebbe fermarla proprio sopra il cesto?'),
  ],
  'w10-3': [
    T('Seguí el rayo de luz con el dedo desde la linterna. ¿Qué es lo primero que lo frena?', 'Follow the light beam with your finger from the flashlight. What’s the first thing that stops it?', 'Siga o raio de luz com o dedo desde a lanterna. Qual é a primeira coisa que o bloqueia?', 'Suis le rayon de lumière avec ton doigt depuis la lampe de poche. Quelle est la première chose qui l’arrête ?', 'Segui il raggio di luce con il dito partendo dalla torcia. Qual è la prima cosa che lo ferma?'),
    T('La luz rebota en un espejo con el mismo ángulo con que llega. ¿Cómo la llevarías por debajo del estante hasta el panel?', 'Light bounces off a mirror at the same angle it arrives. How would you get it under the shelf to the panel?', 'A luz rebate num espelho com o mesmo ângulo com que chega. Como você levaria a luz por baixo da prateleira até o painel?', 'La lumière rebondit sur un miroir avec le même angle que celui avec lequel elle arrive. Comment l’emmènerais-tu sous l’étagère jusqu’au panneau ?', 'La luce rimbalza su uno specchio con lo stesso angolo con cui arriva. Come la porteresti sotto la mensola fino al pannello?'),
    T('Primero hay que liberar el globo. Después, los dos espejos tienen que trabajar en equipo: uno baja la luz y el otro la dobla.', 'First you have to free the balloon. Then both mirrors must work as a team: one brings the light down and the other turns it.', 'Primeiro é preciso soltar o balão. Depois, os dois espelhos têm que trabalhar em equipe: um leva a luz para baixo e o outro faz a luz dobrar.', 'D’abord, il faut libérer le ballon. Ensuite, les deux miroirs doivent faire équipe : l’un fait descendre la lumière et l’autre la fait tourner.', 'Prima bisogna liberare il palloncino. Poi i due specchi devono lavorare in squadra: uno porta giù la luce e l’altro la fa girare.'),
  ],
  'w10-4': [
    T('¿Qué hay arriba de la caja? ¿Qué podría golpearla fuerte desde un costado?', 'What is above the crate? What could hit it hard from the side?', 'O que tem em cima da caixa? O que poderia bater forte nela de lado?', 'Qu’y a-t-il au-dessus de la caisse ? Qu’est-ce qui pourrait la frapper fort par le côté ?', 'Cosa c’è sopra la cassa? Cosa potrebbe colpirla forte di lato?'),
    T('Un péndulo va más rápido abajo de todo. ¿Dónde tiene que estar la caja: arriba o abajo del arco?', 'A pendulum is fastest at the very bottom. Where should the crate be: high or low on the arc?', 'Um pêndulo vai mais rápido lá embaixo. Onde a caixa tem que estar: no alto ou embaixo do arco?', 'Un pendule va le plus vite tout en bas. Où doit être la caisse : en haut ou en bas de l’arc ?', 'Un pendolo va più veloce in fondo. Dove deve stare la cassa: in alto o in basso nell’arco?'),
    T('El botón enciende la cinta. ¿Qué querés que lleve la cinta, y adónde cae cuando se termina? La campana está del otro lado.', 'The button turns on the belt. What do you want the belt to carry, and where does it fall when the belt ends? The bell is back the other way.', 'O botão liga a esteira. O que você quer que a esteira leve, e onde isso cai quando a esteira acaba? O sino está do outro lado.', 'Le bouton allume le tapis. Qu’est-ce que tu veux que le tapis transporte, et où ça tombe au bout du tapis ? La cloche est de l’autre côté.', 'Il pulsante accende il nastro. Cosa vuoi che porti il nastro, e dove cade quando il nastro finisce? La campana è dall’altra parte.'),
  ],
  'w10-5': [
    T('Empezá por el final: ¿qué hace que la paleta gire? ¿Y qué enciende al motor?', 'Start from the end: what makes the paddle spin? And what switches the motor on?', 'Comece pelo final: o que faz a pá girar? E o que liga o motor?', 'Commence par la fin : qu’est-ce qui fait tourner la palette ? Et qu’est-ce qui allume le moteur ?', 'Comincia dalla fine: cosa fa girare la paletta? E cosa accende il motore?'),
    T('La luz da electricidad, el motor da giro y el sentido del giro depende de cuántos engranajes hay. ¿Cuántos necesitás para que la paleta empuje la pelota hacia la derecha?', 'Light gives electricity, the motor gives spin, and the spin direction depends on how many gears there are. How many do you need for the paddle to push the ball to the right?', 'A luz dá eletricidade, o motor dá giro e o sentido do giro depende de quantas engrenagens há. Quantas você precisa para a pá empurrar a bola para a direita?', 'La lumière donne de l’électricité, le moteur donne la rotation, et le sens de rotation dépend du nombre d’engrenages. Combien t’en faut-il pour que la palette pousse la balle vers la droite ?', 'La luce dà elettricità, il motore dà la rotazione e il verso di rotazione dipende da quanti ingranaggi ci sono. Quanti te ne servono perché la paletta spinga la palla verso destra?'),
    T('El ventilador va a empujar el globo por debajo del techo. ¿Hasta dónde llega? Y la pelota, ¿dónde cae cuando sale del estante?', 'The fan will push the balloon along under the ceiling. How far does it go? And where does the ball land when it leaves the shelf?', 'O ventilador vai empurrar o balão por baixo do teto. Até onde ele vai? E a bola, onde cai quando sai da prateleira?', 'Le ventilateur va pousser le ballon sous le plafond. Jusqu’où va-t-il ? Et la balle, où tombe-t-elle quand elle quitte l’étagère ?', 'Il ventilatore spingerà il palloncino sotto il soffitto. Fin dove arriva? E la palla, dove cade quando lascia la mensola?'),
  ],
};
