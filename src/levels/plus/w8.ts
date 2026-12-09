import type { LStr, LevelData, Placement } from '../../core/types';
import type { Brief } from '../briefs';
import { plugPoint } from '../../core/links';

// Extra levels for world 8 (ids w8-6 .. w8-8), using the newer mechanics.
// The Crystal Mine on the way to the Singing Crystal: Rulo's wheel, the mine's ventilation
// and a whole chain of carts and bells. Every level is still a long chain of energy.
const S = (x: number, y: number): Placement => ({ t: 'spark', x, y });
/** a cable from one part's plug to another's (the way the editor stores it) */
const wire = (a: Placement, b: Placement, lock = true): Placement => {
  const p = plugPoint(a), q = plugPoint(b);
  return { t: 'cable', x: Math.round(p.x), y: Math.round(p.y), x2: Math.round(q.x), y2: Math.round(q.y), ...(lock ? { lock: true } : {}) };
};

// ---------------------------------------------------------------- w8-6: Rulo lights the mine
const r6 = {
  ham: { t: 'hamster', x: 250, y: 703, lock: true } as Placement,
  gen: { t: 'generator', x: 560, y: 720, lock: true } as Placement,
  lamp: { t: 'lamp', x: 760, y: 732, lock: true } as Placement,
  conv: { t: 'conveyor', x: 860, y: 300, w: 320, off: true, lock: true } as Placement,
};
// ---------------------------------------------------------------- w8-7: water for the miners
const r7 = {
  fan: { t: 'fan', x: 90, y: 200, lock: true } as Placement,
  mill: { t: 'windmill', x: 330, y: 200, lock: true } as Placement,
  gen: { t: 'generator', x: 560, y: 720, lock: true } as Placement,
  tapA: { t: 'tap', x: 640, y: 160, off: true, lock: true } as Placement,
  tapB: { t: 'tap', x: 940, y: 160, off: true, lock: true } as Placement,
  bat: { t: 'battery', x: 50, y: 755, lock: true } as Placement,
  sw: { t: 'switch', x: 410, y: 758, lock: true } as Placement,
};
// ---------------------------------------------------------------- w8-8: fix the cart line
const r8 = {
  bat: { t: 'battery', x: 1100, y: 755, lock: true } as Placement,
  sw: { t: 'switch', x: 1225, y: 758, lock: true } as Placement,
  lamp: { t: 'lamp', x: 990, y: 732, lock: true } as Placement,
  can: { t: 'cannon', x: 820, y: 730, f: true, lock: true } as Placement,
  ham: { t: 'hamster', x: 870, y: 560, lock: true } as Placement,
  conv: { t: 'conveyor', x: 960, y: 260, w: 280, off: true, lock: true } as Placement,
};

export const PLUS_W8_LEVELS: LevelData[] = [
  {
    id: 'w8-6', world: 8,
    title: { es: 'La rueda de Rulo', en: 'Rulo’s wheel', pt: 'A roda do Rulo', fr: 'La roue de Rulo', it: 'La ruota di Rulo' },
    intro: {
      es: '¡Rulo nos acompaña en la mina, {n}! Duerme en su rueda, pero si algo lo despierta corre como loco. ¡Pero la pelota que lo despierta se cayó a un pozo! Una correa lleva el giro de su rueda al generador, y con cables (de un enchufe a otro) la electricidad viaja a la lámpara y a la cinta de la vagoneta. Ojo: la vagoneta sale volando lejos de la canasta. ¿Por dónde la hacés volver?',
      en: 'Rulo is keeping us company in the mine, {n}! He’s asleep in his wheel, but if something wakes him he runs like crazy. But the ball that wakes him fell into a pit! A belt carries his wheel’s spin to the generator, and with cables (from one plug to another) the electricity travels to the lamp and the cart’s conveyor. Careful: the cart flies off far from the basket. How will you bring it back?',
      pt: 'O Rulo está com a gente na mina, {n}! Ele dorme na rodinha, mas, se alguma coisa acordar ele, ele corre feito doido. Mas a bola que acorda ele caiu num poço! Uma correia leva o giro da roda dele até o gerador, e com fios (de uma tomada a outra) a eletricidade viaja até a lâmpada e até a esteira do vagonete. Cuidado: o vagonete sai voando para longe da cesta. Por onde você vai fazê-lo voltar?',
      fr: 'Rulo nous accompagne dans la mine, {n} ! Il dort dans sa roue, mais si quelque chose le réveille, il court comme un fou. Mais la balle qui le réveille est tombée dans un puits ! Une courroie emmène le mouvement de sa roue au générateur, et avec des câbles (d’une prise à l’autre), l’électricité voyage jusqu’à la lampe et au tapis roulant du wagonnet. Attention : le wagonnet s’envole loin du panier. Par où vas-tu le faire revenir ?',
      it: 'Rulo ci accompagna nella miniera, {n}! Dorme nella sua ruota, ma se qualcosa lo sveglia corre come un matto. Ma la palla che lo sveglia è caduta in un pozzo! Una cinghia porta il giro della sua ruota al generatore, e con i cavi (da una presa all’altra) l’elettricità viaggia fino alla lampada e al nastro trasportatore del carrello. Attenzione: il carrello vola via lontano dal cesto. Da dove lo farai tornare?',
    },
    goals: [{ type: 'happy', who: 'hamster' }, { type: 'lampOn' }, { type: 'inBasket', target: 'crate' }],
    parts: [
      r6.ham, r6.gen, r6.lamp, r6.conv, { t: 'crate', x: 760, y: 259 },
      { t: 'wall', x: 420, y: 520, w: 160, a: 90, lock: true },
      { t: 'basket', x: 840, y: 740, lock: true },
      { t: 'wall', x: 340, y: 720, w: 100, a: 90, lock: true }, { t: 'wall', x: 480, y: 720, w: 100, a: 90, lock: true }, { t: 'ball', x: 410, y: 745 },
      S(320, 615), S(1130, 470),
    ],
    inventory: { water: 1, belt: 1, cable: 2, ice: 1, fan: 1, magnet: 1 },
    hint: {
      es: 'Llená el pozo con la pileta de agua: la pelota flota y sube. Un ventilador mirando hacia Rulo la sopla hasta su rueda. Después: una correa de su rueda al generador, un cable del generador a la lámpara y otro de la lámpara a la cinta. Al final, poné el hielo donde cae la vagoneta, bajando hacia la canasta: sobre el hielo la caja se desliza sin frenar.',
      en: 'Fill the pit with the water tank: the ball floats and rises. A fan facing Rulo blows it onto his wheel. Then: a belt from his wheel to the generator, a cable from the generator to the lamp and another from the lamp to the conveyor. Finally, put the ice where the cart lands, sloping down toward the basket: on ice the crate slides without stopping.',
      pt: 'Encha o poço com o tanque de água: a bola flutua e sobe. Um ventilador virado para o Rulo sopra a bola até a roda dele. Depois: uma correia da roda dele até o gerador, um fio do gerador até a lâmpada e outro da lâmpada até a esteira. No fim, coloque o gelo onde o vagonete cai, descendo para a cesta: no gelo a caixa desliza sem frear.',
      fr: 'Remplis le puits avec le bassin d’eau : la balle flotte et remonte. Un ventilateur tourné vers Rulo la souffle jusqu’à sa roue. Ensuite : une courroie de sa roue au générateur, un câble du générateur à la lampe et un autre de la lampe au tapis roulant. Pour finir, pose la glace là où tombe le wagonnet, en descente vers le panier : sur la glace, la caisse glisse sans freiner.',
      it: 'Riempi il pozzo con la vasca d’acqua: la palla galleggia e sale. Un ventilatore rivolto verso Rulo la soffia fino alla sua ruota. Poi: una cinghia dalla sua ruota al generatore, un cavo dal generatore alla lampada e un altro dalla lampada al nastro. Alla fine, metti il ghiaccio dove cade il carrello, in discesa verso il cesto: sul ghiaccio la cassa scivola senza frenare.',
    },
    concept: {
      title: { es: 'Músculos que se vuelven luz', en: 'Muscles that turn into light', pt: 'Músculos que viram luz', fr: 'Des muscles qui deviennent lumière', it: 'Muscoli che diventano luce' },
      text: {
        es: 'Rulo corre y hace girar su rueda (movimiento). La correa pasa ese giro al generador, que lo convierte en electricidad. Los cables llevan la corriente a la lámpara (luz) y de ahí a la cinta (otra vez movimiento). Cuando Rulo se cansa y para, ¡todo se apaga! El generador solo da electricidad mientras gira.',
        en: 'Rulo runs and turns his wheel (motion). The belt passes that spin to the generator, which changes it into electricity. The cables carry the current to the lamp (light) and on to the conveyor (motion again). When Rulo gets tired and stops, everything goes dark! A generator only makes electricity while it turns.',
        pt: 'O Rulo corre e faz a rodinha girar (movimento). A correia passa esse giro para o gerador, que transforma o giro em eletricidade. Os fios levam a corrente até a lâmpada (luz) e de lá até a esteira (movimento de novo). Quando o Rulo cansa e para, tudo se apaga! O gerador só dá eletricidade enquanto gira.',
        fr: 'Rulo court et fait tourner sa roue (le mouvement). La courroie passe ce mouvement au générateur, qui le transforme en électricité. Les câbles emmènent le courant à la lampe (la lumière), puis de là au tapis roulant (encore du mouvement). Quand Rulo est fatigué et s’arrête, tout s’éteint ! Le générateur ne donne de l’électricité que pendant qu’il tourne.',
        it: 'Rulo corre e fa girare la sua ruota (movimento). La cinghia passa quel giro al generatore, che lo trasforma in elettricità. I cavi portano la corrente alla lampada (luce) e da lì al nastro (di nuovo movimento). Quando Rulo si stanca e si ferma, si spegne tutto! Il generatore dà elettricità solo mentre gira.',
      },
      home: {
        es: 'Si tenés una bici con luz de dínamo, levantá la rueda y hacela girar con la mano: rápido, despacio, quieta. ¿Qué pasa con la luz cada vez?',
        en: 'If you have a bike with a dynamo light, lift the wheel and spin it by hand: fast, slow, stopped. What happens to the light each time?',
        pt: 'Se você tem uma bicicleta com farol de dínamo, levante a roda e gire com a mão: rápido, devagar, parada. O que acontece com a luz em cada caso?',
        fr: 'Si tu as un vélo avec une lumière à dynamo, soulève la roue et fais-la tourner avec la main : vite, doucement, à l’arrêt. Que se passe-t-il avec la lumière à chaque fois ?',
        it: 'Se hai una bici con la luce a dinamo, solleva la ruota e falla girare con la mano: veloce, piano, ferma. Cosa succede alla luce ogni volta?',
      },
    },
    solution: [
      { t: 'water', x: 410, y: 700, w: 120 }, { t: 'fan', x: 490, y: 610, f: true },
      { t: 'belt', x: 250, y: 703, x2: 560, y2: 720 },
      wire(r6.gen, r6.lamp, false),
      wire(r6.lamp, r6.conv, false),
      { t: 'ice', x: 1100, y: 560, a: 330, w: 320 },
    ],
  },
  {
    id: 'w8-7', world: 8,
    title: { es: 'Agua para los mineros', en: 'Water for the miners', pt: 'Água para os mineiros', fr: 'De l’eau pour les mineurs', it: 'Acqua per i minatori' },
    intro: {
      es: 'En el fondo de la mina hay sed, {n}. El ventilador de la galería sopla cuando la pelota cierra el interruptor, el viento mueve el molino… y las canillas eléctricas necesitan corriente. Los caños con embudo llevan el agua de una punta a la otra.',
      en: 'It’s thirsty work at the bottom of the mine, {n}. The tunnel fan blows once the ball closes the switch, the wind turns the windmill… and the electric taps need current. Pipes with a funnel carry water from one end to the other.',
      pt: 'Lá no fundo da mina está todo mundo com sede, {n}. O ventilador do túnel sopra quando a bola fecha o interruptor, o vento move o cata-vento… e as torneiras elétricas precisam de corrente. Os canos com funil levam a água de uma ponta à outra.',
      fr: 'Au fond de la mine, on a soif, {n}. Le ventilateur de la galerie souffle quand la balle ferme l’interrupteur, le vent fait bouger le moulin… et les robinets électriques ont besoin de courant. Les tuyaux à entonnoir emmènent l’eau d’un bout à l’autre.',
      it: 'In fondo alla miniera si ha sete, {n}. Il ventilatore della galleria soffia quando la palla chiude l’interruttore, il vento muove il mulino… e i rubinetti elettrici hanno bisogno di corrente. I tubi con imbuto portano l’acqua da un’estremità all’altra.',
    },
    goals: [{ type: 'fillBucket' }, { type: 'waterPlant' }],
    parts: [
      r7.fan, { t: 'wall', x: 90, y: 258, w: 120, lock: true },
      r7.mill, { t: 'wall', x: 330, y: 338, w: 160, lock: true },
      r7.gen, r7.tapA, r7.tapB, wire(r7.tapA, r7.tapB),
      r7.bat, r7.sw, wire(r7.bat, r7.sw), wire(r7.sw, r7.fan),
      { t: 'ball', x: 60, y: 470 }, { t: 'plank', x: 150, y: 560, w: 280, a: 25, lock: true },
      { t: 'bucket', x: 915, y: 738, lock: true }, { t: 'plant', x: 1215, y: 726, lock: true },
      S(250, 560), S(380, 680),
    ],
    inventory: { belt: 1, cable: 1, pipe: 2, plank: 1, wheel: 1 },
    hint: {
      es: 'Una correa del molino al generador y un cable del generador a la primera canilla (las dos canillas ya están unidas). Debajo de cada canilla, un caño inclinado con el embudo justo bajo el chorro: uno termina sobre el balde y el otro sobre la planta.',
      en: 'A belt from the windmill to the generator and a cable from the generator to the first tap (the two taps are already joined). Under each tap, a slanted pipe with its funnel right under the stream: one ends over the bucket and the other over the plant.',
      pt: 'Uma correia do cata-vento até o gerador e um fio do gerador até a primeira torneira (as duas torneiras já estão ligadas). Embaixo de cada torneira, um cano inclinado com o funil bem embaixo do jato: um termina em cima do balde e o outro em cima da planta.',
      fr: 'Une courroie du moulin au générateur et un câble du générateur au premier robinet (les deux robinets sont déjà reliés). Sous chaque robinet, un tuyau penché avec l’entonnoir juste sous le jet : l’un finit au-dessus du seau et l’autre au-dessus de la plante.',
      it: 'Una cinghia dal mulino al generatore e un cavo dal generatore al primo rubinetto (i due rubinetti sono già collegati). Sotto ogni rubinetto, un tubo inclinato con l’imbuto proprio sotto il getto: uno finisce sopra il secchio e l’altro sopra la piantina.',
    },
    concept: {
      title: { es: 'Del viento al agua', en: 'From wind to water', pt: 'Do vento à água', fr: 'Du vent à l’eau', it: 'Dal vento all’acqua' },
      text: {
        es: 'La pelota cierra el interruptor y la pila prende el ventilador. El viento empuja las aspas del molino, la correa hace girar el generador y la electricidad abre las canillas. El agua cae por la gravedad y los caños la llevan, siempre cuesta abajo. ¡Seis formas de energía en un solo invento!',
        en: 'The ball closes the switch and the battery switches on the fan. The wind pushes the windmill’s blades, the belt turns the generator and the electricity opens the taps. Water falls because of gravity and the pipes carry it, always downhill. Six kinds of energy in a single invention!',
        pt: 'A bola fecha o interruptor e a pilha liga o ventilador. O vento empurra as pás do cata-vento, a correia faz o gerador girar e a eletricidade abre as torneiras. A água cai por causa da gravidade e os canos levam a água, sempre ladeira abaixo. Seis formas de energia numa invenção só!',
        fr: 'La balle ferme l’interrupteur et la pile allume le ventilateur. Le vent pousse les ailes du moulin, la courroie fait tourner le générateur et l’électricité ouvre les robinets. L’eau tombe à cause de la gravité et les tuyaux l’emmènent, toujours en descente. Six formes d’énergie dans une seule invention !',
        it: 'La palla chiude l’interruttore e la pila accende il ventilatore. Il vento spinge le pale del mulino, la cinghia fa girare il generatore e l’elettricità apre i rubinetti. L’acqua cade per la gravità e i tubi la portano, sempre in discesa. Sei forme di energia in una sola invenzione!',
      },
      home: {
        es: 'Cortá un sorbete por la mitad y usalo de canaleta: echá unas gotas en la punta alta con distintas inclinaciones. ¿Con qué inclinación llega más rápido el agua al otro lado?',
        en: 'Cut a straw in half lengthwise and use it as a gutter: drip water at the high end with different slopes. At what slope does the water reach the other end fastest?',
        pt: 'Corte um canudo ao meio no sentido do comprimento e use como calha: pingue umas gotas na ponta mais alta com inclinações diferentes. Com que inclinação a água chega mais rápido do outro lado?',
        fr: 'Coupe une paille en deux dans la longueur et utilise-la comme gouttière : verse quelques gouttes au bout le plus haut avec différentes pentes. Avec quelle pente l’eau arrive-t-elle le plus vite de l’autre côté ?',
        it: 'Taglia una cannuccia a metà per il lungo e usala come grondaia: versa qualche goccia nell’estremità più alta con diverse inclinazioni. Con quale inclinazione l’acqua arriva più veloce dall’altra parte?',
      },
    },
    solution: [
      { t: 'belt', x: 330, y: 200, x2: 560, y2: 720 },
      wire(r7.gen, r7.tapA, false),
      { t: 'pipe', x: 761, y: 420, a: 15, w: 200 },
      { t: 'pipe', x: 1061, y: 340, a: 15, w: 200 },
    ],
  },
  {
    id: 'w8-8', world: 8,
    title: { es: '¡Arreglá el invento! La línea de vagonetas', en: 'Fix the invention! The cart line', pt: 'Conserte a invenção! A linha de vagonetes', fr: 'Répare l’invention ! La ligne des wagonnets', it: 'Ripara l’invenzione! La linea dei carrelli' },
    intro: {
      es: 'Los mineros armaron un invento larguísimo para avisar que sale la línea de vagonetas, {n}, y Rulo, el hámster del taller, corre en su rueda para mover la cinta. Pero se rompió: la campana se cayó, el péndulo que empuja la bola de acero desapareció y la correa de Rulo se soltó. ¡Encontrá dónde iban!',
      en: 'The miners built a super long invention to announce that the cart line is leaving, {n}, and Rulo, the workshop’s hamster, runs in his wheel to move the conveyor. But it broke: the bell fell down, the pendulum that pushes the steel ball went missing and Rulo’s belt came off. Find where they go!',
      pt: 'Os mineiros montaram uma invenção compridíssima para avisar que a linha de vagonetes vai partir, {n}, e o Rulo, o hamster da oficina, corre na rodinha para mover a esteira. Mas ela quebrou: o sino caiu, o pêndulo que empurra a bola de aço sumiu e a correia do Rulo se soltou. Descubra onde eles ficavam!',
      fr: 'Les mineurs ont construit une invention très longue pour annoncer le départ de la ligne des wagonnets, {n}, et Rulo, le hamster de l’atelier, court dans sa roue pour faire avancer le tapis roulant. Mais elle s’est cassée : la cloche est tombée, le pendule qui pousse la bille d’acier a disparu et la courroie de Rulo s’est détachée. Trouve où elles allaient !',
      it: 'I minatori hanno costruito un’invenzione lunghissima per avvisare che parte la linea dei carrelli, {n}, e Rulo, il criceto della bottega, corre nella sua ruota per muovere il nastro. Ma si è rotta: la campana è caduta, il pendolo che spinge la biglia d’acciaio è sparito e la cinghia di Rulo si è staccata. Trova dove andavano!',
    },
    goals: [{ type: 'ringBell' }, { type: 'lampOn' }, { type: 'fireConfetti' }],
    parts: [
      r8.bat, r8.sw, r8.lamp, r8.can, r8.ham, r8.conv,
      wire(r8.bat, r8.sw), wire(r8.sw, r8.lamp), wire(r8.lamp, r8.can),
      { t: 'crate', x: 880, y: 219 },
      { t: 'steelball', x: 240, y: 170 }, { t: 'plank', x: 260, y: 200, w: 280, lock: true },
      { t: 'wall', x: 870, y: 649, w: 160, lock: true },
      S(465, 320), S(1170, 450),
    ],
    inventory: { pendulum: 1, bell: 1, belt: 1, plank: 1, cable: 1, ball: 1 },
    hint: {
      es: 'Colgá el péndulo arriba a la izquierda de la bola de acero y soltalo inclinado: al bajar, la empuja por la repisa. Poné la campana donde cae la bola, más o menos a mitad de camino entre la repisa y el piso: su “talán” despierta a Rulo. Y la correa va de la rueda de Rulo a la punta izquierda de la cinta.',
      en: 'Hang the pendulum up and to the left of the steel ball and release it tilted: as it swings down, it pushes the ball along the shelf. Put the bell where the ball falls, about halfway between the shelf and the floor: its clang wakes Rulo. And the belt goes from Rulo’s wheel to the left end of the conveyor.',
      pt: 'Pendure o pêndulo em cima e à esquerda da bola de aço e solte inclinado: ao descer, ele empurra a bola pela prateleira. Coloque o sino onde a bola cai, mais ou menos no meio do caminho entre a prateleira e o chão: o “blém” dele acorda o Rulo. E a correia vai da roda do Rulo até a ponta esquerda da esteira.',
      fr: 'Accroche le pendule en haut à gauche de la bille d’acier et lâche-le penché : en descendant, il la pousse le long de l’étagère. Pose la cloche là où tombe la bille, à peu près à mi-chemin entre l’étagère et le sol : son « ding-dong » réveille Rulo. Et la courroie va de la roue de Rulo au bout gauche du tapis roulant.',
      it: 'Appendi il pendolo in alto a sinistra della biglia d’acciaio e lascialo andare inclinato: scendendo, la spinge lungo la mensola. Metti la campana dove cade la biglia, più o meno a metà strada tra la mensola e il pavimento: il suo “din don” sveglia Rulo. E la cinghia va dalla ruota di Rulo all’estremità sinistra del nastro.',
    },
    concept: {
      title: { es: 'Sonido, giro y circuito', en: 'Sound, spin and circuit', pt: 'Som, giro e circuito', fr: 'Son, rotation et circuit', it: 'Suono, giro e circuito' },
      text: {
        es: 'El sonido también es energía: la bola golpea la campana, la campana vibra y esa vibración viaja por el aire hasta las orejas de Rulo. Rulo gira la rueda, la correa mueve la cinta y la vagoneta cae sobre el interruptor: el circuito se cierra y la corriente de la pila llega a la lámpara y al cañón de confeti.',
        en: 'Sound is energy too: the ball hits the bell, the bell vibrates and that vibration travels through the air to Rulo’s ears. Rulo turns the wheel, the belt moves the conveyor and the cart drops onto the switch: the circuit closes and the battery’s current reaches the lamp and the confetti cannon.',
        pt: 'O som também é energia: a bola bate no sino, o sino vibra e essa vibração viaja pelo ar até as orelhas do Rulo. O Rulo gira a roda, a correia move a esteira e o vagonete cai em cima do interruptor: o circuito se fecha e a corrente da pilha chega à lâmpada e ao canhão de confete.',
        fr: 'Le son aussi, c’est de l’énergie : la bille frappe la cloche, la cloche vibre et cette vibration voyage dans l’air jusqu’aux oreilles de Rulo. Rulo fait tourner la roue, la courroie fait avancer le tapis et le wagonnet tombe sur l’interrupteur : le circuit se ferme et le courant de la pile arrive à la lampe et au canon à confettis.',
        it: 'Anche il suono è energia: la biglia colpisce la campana, la campana vibra e quella vibrazione viaggia nell’aria fino alle orecchie di Rulo. Rulo fa girare la ruota, la cinghia muove il nastro e il carrello cade sull’interruttore: il circuito si chiude e la corrente della pila arriva alla lampada e al cannone di coriandoli.',
      },
      home: {
        es: 'Golpeá suavemente una olla con una cuchara de madera y apoyá enseguida la mano encima. ¿Sentís cómo vibra? ¿Qué pasa con el sonido cuando la frenás?',
        en: 'Tap a pot gently with a wooden spoon and then rest your hand on it. Can you feel it vibrating? What happens to the sound when you stop it?',
        pt: 'Bata de leve numa panela com uma colher de pau e logo depois apoie a mão em cima. Dá para sentir ela vibrando? O que acontece com o som quando você segura a panela?',
        fr: 'Tape doucement sur une casserole avec une cuillère en bois et pose tout de suite ta main dessus. Tu sens comme elle vibre ? Que devient le son quand tu l’arrêtes ?',
        it: 'Colpisci piano una pentola con un cucchiaio di legno e appoggiaci subito sopra la mano. Senti come vibra? Cosa succede al suono quando la fermi?',
      },
    },
    solution: [
      { t: 'pendulum', x: 200, y: 60, w: 100, a: 45 },
      { t: 'bell', x: 510, y: 520 },
      { t: 'belt', x: 870, y: 560, x2: 833, y2: 260 },
    ],
  },
];

export const PLUS_W8_BRIEFS: Record<string, Brief> = {
  'w8-6': {
    idea: { es: 'Un generador convierte giro en electricidad, pero solo mientras gira. Alguien tiene que moverlo.', en: 'A generator turns spin into electricity, but only while it spins. Something has to move it.', pt: 'Um gerador transforma giro em eletricidade, mas só enquanto gira. Alguém tem que fazer ele se mexer.', fr: 'Un générateur transforme la rotation en électricité, mais seulement pendant qu’il tourne. Quelqu’un doit le faire bouger.', it: 'Un generatore trasforma il giro in elettricità, ma solo mentre gira. Qualcuno deve muoverlo.' },
    ask: { es: 'Si Rulo se despierta pero nadie conecta su rueda al generador, ¿se prende la lámpara?', en: 'If Rulo wakes up but nobody connects his wheel to the generator, will the lamp light up?', pt: 'Se o Rulo acordar, mas ninguém ligar a roda dele ao gerador, a lâmpada acende?', fr: 'Si Rulo se réveille mais que personne ne relie sa roue au générateur, la lampe s’allume-t-elle ?', it: 'Se Rulo si sveglia ma nessuno collega la sua ruota al generatore, la lampada si accende?' },
    fact: { es: 'Hay gimnasios donde las bicicletas fijas tienen generadores: ¡la gente que pedalea ayuda a prender las luces del lugar!', en: 'Some gyms have exercise bikes with generators: the people pedaling help power the lights!', pt: 'Tem academias em que as bicicletas ergométricas têm geradores: quem pedala ajuda a acender as luzes do lugar!', fr: 'Il existe des salles de sport où les vélos d’appartement ont des générateurs : les gens qui pédalent aident à allumer les lumières de la salle !', it: 'Ci sono palestre dove le cyclette hanno dei generatori: la gente che pedala aiuta ad accendere le luci della palestra!' },
    diff: 5,
  },
  'w8-7': {
    idea: { es: 'La energía puede pasar por muchas formas: movimiento, electricidad, viento, giro… y al final el agua cae por la gravedad.', en: 'Energy can go through many forms: motion, electricity, wind, spinning… and in the end water falls because of gravity.', pt: 'A energia pode passar por muitas formas: movimento, eletricidade, vento, giro… e no final a água cai por causa da gravidade.', fr: 'L’énergie peut passer par beaucoup de formes : mouvement, électricité, vent, rotation… et à la fin, l’eau tombe à cause de la gravité.', it: 'L’energia può passare per tante forme: movimento, elettricità, vento, giro… e alla fine l’acqua cade per la gravità.' },
    ask: { es: 'El agua sale de la canilla y cae derecho. ¿Cómo podés hacer que llegue a un lugar que no está justo abajo?', en: 'The water leaves the tap and falls straight down. How can you make it reach a place that isn’t right below?', pt: 'A água sai da torneira e cai reto. Como você pode fazer a água chegar a um lugar que não fica bem embaixo?', fr: 'L’eau sort du robinet et tombe tout droit. Comment peux-tu la faire arriver à un endroit qui n’est pas juste en dessous ?', it: 'L’acqua esce dal rubinetto e cade dritta. Come puoi farla arrivare in un posto che non è proprio sotto?' },
    fact: { es: 'Los antiguos romanos llevaban agua a sus ciudades por acueductos de decenas de kilómetros, con una pendiente tan suave que bajaban apenas unos centímetros por cada 100 metros.', en: 'The ancient Romans carried water to their cities along aqueducts tens of kilometers long, sloping so gently they dropped just a few centimeters every 100 meters.', pt: 'Os antigos romanos levavam água para as cidades por aquedutos de dezenas de quilômetros, com uma inclinação tão suave que desciam só uns poucos centímetros a cada 100 metros.', fr: 'Les anciens Romains amenaient l’eau dans leurs villes par des aqueducs de plusieurs dizaines de kilomètres, avec une pente si douce qu’ils ne descendaient que de quelques centimètres tous les 100 mètres.', it: 'Gli antichi Romani portavano l’acqua nelle loro città con acquedotti lunghi decine di chilometri, con una pendenza così leggera che scendevano appena qualche centimetro ogni 100 metri.' },
    diff: 5,
  },
  'w8-8': {
    idea: { es: 'Para arreglar una máquina, seguí la energía paso a paso y buscá dónde se corta la cadena.', en: 'To fix a machine, follow the energy step by step and look for where the chain breaks.', pt: 'Para consertar uma máquina, siga a energia passo a passo e procure onde a corrente se rompe.', fr: 'Pour réparer une machine, suis l’énergie pas à pas et cherche où la chaîne est coupée.', it: 'Per riparare una macchina, segui l’energia passo dopo passo e cerca dove si spezza la catena.' },
    ask: { es: 'Rulo se despierta con los ruidos fuertes. ¿Qué cosa del invento podría hacer un ruido fuerte cerca de él?', en: 'Rulo wakes up with loud noises. What in the invention could make a loud noise near him?', pt: 'O Rulo acorda com barulhos fortes. O que na invenção poderia fazer um barulho forte perto dele?', fr: 'Rulo se réveille avec les grands bruits. Quelle chose de l’invention pourrait faire un grand bruit près de lui ?', it: 'Rulo si sveglia con i rumori forti. Quale cosa dell’invenzione potrebbe fare un rumore forte vicino a lui?' },
    fact: { es: 'En las minas de antes se usaban campanas para avisar a los mineros: un toque para subir, dos para bajar. ¡Era el “teléfono” de la mina!', en: 'Old mines used bells to signal the miners: one ring to go up, two to go down. It was the mine’s “telephone”!', pt: 'Nas minas antigas, usavam sinos para avisar os mineiros: um toque para subir, dois para descer. Era o “telefone” da mina!', fr: 'Dans les mines d’autrefois, on utilisait des cloches pour prévenir les mineurs : un coup pour monter, deux pour descendre. C’était le « téléphone » de la mine !', it: 'Nelle miniere di una volta si usavano campane per avvisare i minatori: un rintocco per salire, due per scendere. Era il “telefono” della miniera!' },
    diff: 4,
  },
};

export const PLUS_W8_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w8-6': [
    { es: 'Rulo está dormido y la pelota quedó en el fondo del pozo. ¿Qué le pasa a una pelota de goma cuando la rodea el agua?', en: 'Rulo is asleep and the ball is stuck at the bottom of the pit. What happens to a rubber ball when water surrounds it?', pt: 'O Rulo está dormindo e a bola ficou no fundo do poço. O que acontece com uma bola de borracha quando a água fica em volta dela?', fr: 'Rulo est endormi et la balle est restée au fond du puits. Que se passe-t-il pour une balle en caoutchouc quand l’eau l’entoure ?', it: 'Rulo dorme e la palla è rimasta in fondo al pozzo. Cosa succede a una palla di gomma quando l’acqua la circonda?' },
    { es: 'Seguí el camino de la energía: rueda → ¿qué? → electricidad → luz → cinta. ¿Qué pieza falta entre cada paso?', en: 'Follow the energy’s path: wheel → what? → electricity → light → conveyor. Which part is missing between each step?', pt: 'Siga o caminho da energia: roda → o quê? → eletricidade → luz → esteira. Que peça falta entre cada passo?', fr: 'Suis le chemin de l’énergie : roue → quoi ? → électricité → lumière → tapis. Quelle pièce manque entre chaque étape ?', it: 'Segui il percorso dell’energia: ruota → cosa? → elettricità → luce → nastro. Quale pezzo manca tra un passo e l’altro?' },
    { es: 'Las lámparas dejan pasar la corriente al siguiente cable. Una sola cadena de cables puede prender dos cosas.', en: 'Lamps let the current through to the next cable. A single chain of cables can switch on two things.', pt: 'As lâmpadas deixam a corrente passar para o próximo fio. Uma única corrente de fios pode ligar duas coisas.', fr: 'Les lampes laissent passer le courant jusqu’au câble suivant. Une seule chaîne de câbles peut allumer deux choses.', it: 'Le lampade lasciano passare la corrente al cavo successivo. Una sola catena di cavi può accendere due cose.' },
  ],
  'w8-7': [
    { es: 'Mirá adónde cae el agua de cada canilla. ¿Está el balde o la planta justo debajo?', en: 'Look where each tap’s water falls. Is the bucket or the plant right underneath?', pt: 'Veja onde cai a água de cada torneira. O balde ou a planta estão bem embaixo?', fr: 'Regarde où tombe l’eau de chaque robinet. Le seau ou la plante sont-ils juste en dessous ?', it: 'Guarda dove cade l’acqua di ogni rubinetto. Il secchio o la piantina sono proprio sotto?' },
    { es: 'Las canillas son eléctricas. ¿De dónde puede salir la corriente si en la mina solo sopla el viento?', en: 'The taps are electric. Where could the current come from if all the mine has is wind?', pt: 'As torneiras são elétricas. De onde pode sair a corrente se na mina só tem vento?', fr: 'Les robinets sont électriques. D’où peut venir le courant, si dans la mine il n’y a que le vent qui souffle ?', it: 'I rubinetti sono elettrici. Da dove può arrivare la corrente se nella miniera soffia solo il vento?' },
    { es: 'El agua entra por el embudo de la punta alta del caño y sale por la punta baja… y sigue un poquito hacia adelante.', en: 'Water goes in through the funnel at the pipe’s high end and comes out at the low end… and keeps going forward a little.', pt: 'A água entra pelo funil da ponta alta do cano e sai pela ponta baixa… e continua um pouquinho para a frente.', fr: 'L’eau entre par l’entonnoir du bout le plus haut du tuyau et sort par le bout le plus bas… puis elle continue encore un petit peu vers l’avant.', it: 'L’acqua entra dall’imbuto nell’estremità alta del tubo ed esce da quella bassa… e continua ancora un pochino in avanti.' },
  ],
  'w8-8': [
    { es: 'Mirá el invento andar sin tocar nada. ¿En qué paso se queda trabado?', en: 'Watch the invention run without touching anything. At which step does it get stuck?', pt: 'Veja a invenção funcionando sem mexer em nada. Em que passo ela trava?', fr: 'Regarde l’invention marcher sans rien toucher. À quelle étape reste-t-elle bloquée ?', it: 'Guarda l’invenzione in funzione senza toccare niente. A quale passo si blocca?' },
    { es: 'La bola de acero cae por el aire sin chocar con nada. ¿Qué pieza podría estar en su camino para hacer ruido?', en: 'The steel ball falls through the air without hitting anything. Which part could be in its path to make some noise?', pt: 'A bola de aço cai pelo ar sem bater em nada. Que peça poderia estar no caminho dela para fazer barulho?', fr: 'La bille d’acier tombe dans l’air sans rien toucher. Quelle pièce pourrait être sur son chemin pour faire du bruit ?', it: 'La biglia d’acciaio cade nell’aria senza urtare niente. Quale pezzo potrebbe stare sulla sua strada per fare rumore?' },
    { es: 'Aunque Rulo corra, la cinta no se mueve. ¿Cómo llega el giro de una rueda a otra cosa que gira?', en: 'Even if Rulo runs, the conveyor doesn’t move. How does one wheel’s spin reach something else that turns?', pt: 'Mesmo que o Rulo corra, a esteira não se mexe. Como o giro de uma roda chega a outra coisa que gira?', fr: 'Même si Rulo court, le tapis roulant ne bouge pas. Comment le mouvement d’une roue arrive-t-il à une autre chose qui tourne ?', it: 'Anche se Rulo corre, il nastro non si muove. Come arriva il giro di una ruota a un’altra cosa che gira?' },
  ],
};

/** Play order of world 8 (all its level ids, first to last). Reordering or remodelling existing levels is a big change: bump CONTENT_VERSION in src/storage.ts. */
export const ORDER_W8: string[] = ['w8-1', 'w8-3', 'w8-4', 'w8-2', 'w8-8', 'w8-5', 'w8-7', 'w8-6'];
