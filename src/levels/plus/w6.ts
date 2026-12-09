import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// Extra levels for world 6 (ids w6-6 .. w6-8), using the newer mechanics.
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });

export const PLUS_W6_LEVELS: LevelData[] = [
  {
    id: 'w6-6', world: 6,
    title: { es: 'El caño del faro', en: 'The lighthouse pipe', pt: 'O cano do farol', fr: 'Le tuyau du phare', it: 'Il tubo del faro' },
    intro: {
      es: 'El cuidador del faro necesita agua, {n}. La canilla se abre cuando la caja de la polea sube hasta el botón del techo: ¿qué colgás del otro lado? La canilla larga gotitas cuando se abre, el caño lleva el agua que cae en su embudo hasta la otra punta, y el balde se llena si le cae adentro. ¡Llevá el agua hasta el balde!',
      en: 'The lighthouse keeper needs water, {n}. The tap opens when the pulley’s crate rises to the button on the ceiling: what will you hang on the other side? The tap lets out drops once it opens, the pipe carries the water that falls into its funnel to the other end, and the bucket fills if the water lands inside. Get the water to the bucket!',
      pt: 'O faroleiro precisa de água, {n}. A torneira abre quando a caixa da polia sobe até o botão do teto: o que você pendura do outro lado? A torneira solta gotinhas quando abre, o cano leva a água que cai no funil dele até a outra ponta, e o balde enche se a água cair dentro dele. Leve a água até o balde!',
      fr: 'Le gardien du phare a besoin d’eau, {n}. Le robinet s’ouvre quand la caisse de la poulie monte jusqu’au bouton du plafond : qu’accroches-tu de l’autre côté ? Le robinet lâche des gouttes quand il s’ouvre, le tuyau emmène l’eau qui tombe dans son entonnoir jusqu’à l’autre bout, et le seau se remplit si l’eau tombe dedans. Amène l’eau jusqu’au seau !',
      it: 'Il guardiano del faro ha bisogno d’acqua, {n}. Il rubinetto si apre quando la cassa della carrucola sale fino al pulsante sul soffitto: cosa appendi dall’altra parte? Il rubinetto lascia cadere goccioline quando si apre, il tubo porta l’acqua che cade nel suo imbuto fino all’altra estremità, e il secchio si riempie se l’acqua ci cade dentro. Porta l’acqua fino al secchio!',
    },
    goals: [{ type: 'fillBucket' }],
    parts: [
      { t: 'tap', x: 200, y: 200, off: true, lock: true },
      { t: 'pulley', x: 1100, y: 130, w: 320, lock: true }, { t: 'crate', x: 1074, y: 450 },
      { t: 'plank', x: 1074, y: 228, w: 120, lock: true }, { t: 'button', x: 1074, y: 250, a: 180, lock: true },
      { t: 'bucket', x: 680, y: 738, lock: true },
      S(1074, 330), S(1136, 560),
    ],
    inventory: { pipe: 1, steelball: 1, feather: 1, magnet: 1 },
    hint: {
      es: 'Colgá la bola de acero en la soga libre de la polea: pesa más que la caja. Poné el embudo del caño justo debajo de la canilla y inclinalo un poco para que baje hacia el balde: la otra punta tiene que quedar arriba del balde.',
      en: 'Hang the steel ball on the pulley’s free rope: it weighs more than the crate. Put the pipe’s funnel right under the tap and tilt it a little so it slopes down toward the bucket: the other end has to sit above the bucket.',
      pt: 'Pendure a bola de aço na corda livre da polia: ela pesa mais que a caixa. Coloque o funil do cano bem embaixo da torneira e incline um pouco para ele descer na direção do balde: a outra ponta tem que ficar em cima do balde.',
      fr: 'Accroche la bille d’acier à la corde libre de la poulie : elle pèse plus lourd que la caisse. Pose l’entonnoir du tuyau juste sous le robinet et penche-le un peu pour qu’il descende vers le seau : l’autre bout doit être au-dessus du seau.',
      it: 'Appendi la biglia d’acciaio alla corda libera della carrucola: pesa più della cassa. Metti l’imbuto del tubo proprio sotto il rubinetto e inclinalo un po’ perché scenda verso il secchio: l’altra estremità deve stare sopra il secchio.',
    },
    concept: {
      title: { es: 'El agua siempre baja', en: 'Water always flows downhill', pt: 'A água sempre desce', fr: 'L’eau descend toujours', it: 'L’acqua scende sempre' },
      text: {
        es: 'La gravedad tira del agua hacia abajo, así que adentro de un caño inclinado el agua corre hacia la punta más baja. Las cañerías de las casas y los acueductos de hace miles de años funcionan con esa misma idea.',
        en: 'Gravity pulls water down, so inside a tilted pipe the water runs toward the lower end. House plumbing and the aqueducts built thousands of years ago work on that very idea.',
        pt: 'A gravidade puxa a água para baixo, então dentro de um cano inclinado a água corre para a ponta mais baixa. Os encanamentos das casas e os aquedutos de milhares de anos atrás funcionam com essa mesma ideia.',
        fr: 'La gravité tire l’eau vers le bas, alors dans un tuyau penché l’eau coule vers le bout le plus bas. Les tuyaux des maisons et les aqueducs d’il y a des milliers d’années marchent avec cette même idée.',
        it: 'La gravità tira l’acqua verso il basso, così dentro un tubo inclinato l’acqua scorre verso l’estremità più bassa. Le tubature delle case e gli acquedotti di migliaia di anni fa funzionano con questa stessa idea.',
      },
      home: {
        es: 'Cortá una botella de plástico a lo largo (con un adulto) y usala de canaleta: echá agua en una punta y probá distintas inclinaciones sobre la pileta.',
        en: 'Cut a plastic bottle lengthwise (with an adult) and use it as a gutter: pour water in one end and try different slopes over the sink.',
        pt: 'Corte uma garrafa de plástico no sentido do comprimento (com um adulto) e use como calha: jogue água numa ponta e teste inclinações diferentes em cima da pia.',
        fr: 'Coupe une bouteille en plastique dans la longueur (avec un adulte) et utilise-la comme gouttière : verse de l’eau à un bout et essaie différentes pentes au-dessus de l’évier.',
        it: 'Taglia una bottiglia di plastica per il lungo (con un adulto) e usala come grondaia: versa acqua da una parte e prova diverse inclinazioni sopra il lavandino.',
      },
    },
    solution: [{ t: 'pipe', x: 417, y: 360, a: 15, w: 400 }, { t: 'steelball', x: 1136, y: 440 }],
  },
  {
    id: 'w6-7', world: 6,
    title: { es: 'La lupa del faro', en: 'The lighthouse magnifier', pt: 'A lupa do farol', fr: 'La loupe du phare', it: 'La lente del faro' },
    intro: {
      es: 'Un globo tapa la luz que tiene que llegar al panel solar, y Pipa, la pajarita, espera que se prenda la lámpara para volar hasta ella. La lupa junta toda la luz en un puntito caliente: ¡usala!',
      en: 'A balloon is blocking the light that should reach the solar panel, and Pipa the bird is waiting for the lamp to turn on so she can fly to it. The magnifier gathers all the light into one hot spot: use it!',
      pt: 'Um balão está tapando a luz que tem que chegar ao painel solar, e a Pipa, a passarinha, está esperando a lâmpada acender para voar até ela. A lupa junta toda a luz num pontinho quente: use a lupa!',
      fr: 'Un ballon cache la lumière qui doit arriver au panneau solaire, et Pipa, l’oiselle, attend que la lampe s’allume pour voler jusqu’à elle. La loupe rassemble toute la lumière en un petit point chaud : utilise-la !',
      it: 'Un palloncino copre la luce che deve arrivare al pannello solare, e Pipa, l’uccellina, aspetta che la lampada si accenda per volare fino a lei. La lente d’ingrandimento raccoglie tutta la luce in un puntino caldo: usala!',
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
      fr: 'Avec le miroir, envoie la lumière de la lampe de poche vers la droite, à la hauteur du ballon. Ensuite, pose la loupe dans ce rayon, à environ un pas et demi (150 de distance) avant le ballon : le petit point chaud doit tomber pile sur le ballon.',
      it: 'Con lo specchio manda la luce della torcia verso destra, all’altezza del palloncino. Poi metti la lente d’ingrandimento in quel raggio, più o meno a un passo e mezzo (150 di distanza) prima del palloncino: il puntino caldo deve cadere proprio sul palloncino.',
    },
    concept: {
      title: { es: 'Una lente junta la luz', en: 'A lens gathers light', pt: 'Uma lente junta a luz', fr: 'Une lentille rassemble la lumière', it: 'Una lente raccoglie la luce' },
      text: {
        es: 'El vidrio curvo de la lupa desvía cada rayo un poquito, y todos se juntan en un mismo punto: el foco. Ahí la energía de la luz está concentrada y calienta mucho. Los faros de verdad usan lentes enormes para hacer lo contrario: juntar la luz de una lamparita en un haz que se ve desde lejísimos.',
        en: 'The magnifier’s curved glass bends each ray a little, and they all meet at one point: the focus. There the light’s energy is concentrated and gets very hot. Real lighthouses use huge lenses for the opposite job: gathering a small lamp’s light into a beam you can see from very far away.',
        pt: 'O vidro curvo da lupa desvia cada raio um pouquinho, e todos se encontram num mesmo ponto: o foco. Ali a energia da luz fica concentrada e esquenta muito. Os faróis de verdade usam lentes enormes para fazer o contrário: juntar a luz de uma lampadinha num feixe que dá para ver de muito, muito longe.',
        fr: 'Le verre bombé de la loupe dévie chaque rayon un tout petit peu, et ils se rejoignent tous au même point : le foyer. Là, l’énergie de la lumière est concentrée et chauffe beaucoup. Les vrais phares utilisent des lentilles énormes pour faire l’inverse : rassembler la lumière d’une ampoule en un faisceau qu’on voit de très, très loin.',
        it: 'Il vetro curvo della lente devia ogni raggio di un pochino, e tutti si incontrano nello stesso punto: il fuoco. Lì l’energia della luce è concentrata e scalda molto. I fari veri usano lenti enormi per fare il contrario: raccogliere la luce di una lampadina in un fascio che si vede da lontanissimo.',
      },
      home: {
        es: 'En un cuarto oscuro, alumbrá una pared con una linterna y poné una lupa en el medio. Acercala y alejala hasta que la luz forme un puntito chiquito y brillante. (Nunca la uses con el sol sin un adulto).',
        en: 'In a dark room, shine a flashlight at a wall and hold a magnifier in between. Move it closer and farther until the light makes a tiny bright dot. (Never use one in sunlight without an adult.)',
        pt: 'Num quarto escuro, ilumine uma parede com uma lanterna e coloque uma lupa no meio. Aproxime e afaste a lupa até a luz formar um pontinho pequeno e brilhante. (Nunca use a lupa no sol sem um adulto.)',
        fr: 'Dans une pièce sombre, éclaire un mur avec une lampe de poche et mets une loupe entre les deux. Approche-la et éloigne-la jusqu’à ce que la lumière forme un tout petit point brillant. (Ne l’utilise jamais au soleil sans un adulte.)',
        it: 'In una stanza buia, illumina un muro con una torcia e metti una lente d’ingrandimento in mezzo. Avvicinala e allontanala finché la luce forma un puntino piccolo e brillante. (Non usarla mai al sole senza un adulto.)',
      },
    },
    solution: [{ t: 'mirror', x: 110, y: 270, a: 315 }, { t: 'lens', x: 760, y: 260 }],
  },
  {
    id: 'w6-8', world: 6,
    title: { es: '¡Arreglá el faro!', en: 'Fix the lighthouse!', pt: 'Conserte o farol!', fr: 'Répare le phare !', it: 'Ripara il faro!' },
    intro: {
      es: '¡Arreglá el invento, {n}! La bola cierra el interruptor, la corriente de la pila abre la canilla y sigue por el cable hasta la lámpara del faro… pero falta un pedazo de cable, y el agua no llega a la planta. La planta florece cuando le cae suficiente agua en la maceta.',
      en: 'Fix the invention, {n}! The ball closes the switch, the battery’s current opens the tap and runs on through the cable to the lighthouse lamp… but a piece of cable is missing, and the water doesn’t reach the plant. The plant blooms once enough water falls into its pot.',
      pt: 'Conserte a invenção, {n}! A bola fecha o interruptor, a corrente da pilha abre a torneira e segue pelo fio até a lâmpada do farol… mas falta um pedaço de fio, e a água não chega na planta. A planta floresce quando cai água suficiente no vaso dela.',
      fr: 'Répare l’invention, {n} ! La bille ferme l’interrupteur, le courant de la pile ouvre le robinet et continue dans le câble jusqu’à la lampe du phare… mais il manque un bout de câble, et l’eau n’arrive pas à la plante. La plante fleurit quand assez d’eau tombe dans son pot.',
      it: 'Ripara l’invenzione, {n}! La biglia chiude l’interruttore, la corrente della pila apre il rubinetto e continua nel cavo fino alla lampada del faro… ma manca un pezzo di cavo, e l’acqua non arriva alla piantina. La piantina fiorisce quando nel vaso le cade abbastanza acqua.',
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
      fr: 'Il manque le câble entre l’interrupteur et le robinet : touche l’interrupteur, puis le robinet. Et pour la plante, pose l’entonnoir d’un tuyau sous le robinet, en descendant vers la droite jusqu’au-dessus du pot.',
      it: 'Manca il cavo tra l’interruttore e il rubinetto: tocca l’interruttore e poi il rubinetto. E per la piantina, metti l’imbuto di un tubo sotto il rubinetto, in discesa verso destra fino a stare sopra il vaso.',
    },
    concept: {
      title: { es: 'Un circuito cerrado', en: 'A closed circuit', pt: 'Um circuito fechado', fr: 'Un circuit fermé', it: 'Un circuito chiuso' },
      text: {
        es: 'La corriente eléctrica solo viaja si tiene un camino completo, sin cortes, desde la pila hasta cada aparato. El interruptor es un corte que se puede cerrar, y un cable que falta es un corte que nadie puede cerrar. Por eso cuando algo no anda, los electricistas siguen el camino de la corriente buscando dónde se corta.',
        en: 'Electric current only travels if it has a complete path, with no gaps, from the battery to every device. A switch is a gap that can be closed, and a missing cable is a gap nobody can close. That’s why, when something doesn’t work, electricians follow the current’s path looking for the break.',
        pt: 'A corrente elétrica só viaja se tiver um caminho completo, sem interrupções, da pilha até cada aparelho. O interruptor é uma interrupção que dá para fechar, e um fio que falta é uma interrupção que ninguém consegue fechar. Por isso, quando alguma coisa não funciona, os eletricistas seguem o caminho da corrente procurando onde ele se interrompe.',
        fr: 'Le courant électrique ne voyage que s’il a un chemin complet, sans coupure, de la pile jusqu’à chaque appareil. L’interrupteur est une coupure qu’on peut fermer, et un câble qui manque est une coupure que personne ne peut fermer. C’est pour ça que, quand quelque chose ne marche pas, les électriciens suivent le chemin du courant pour trouver où il est coupé.',
        it: 'La corrente elettrica viaggia solo se ha un percorso completo, senza interruzioni, dalla pila fino a ogni apparecchio. L’interruttore è un’interruzione che si può chiudere, e un cavo che manca è un’interruzione che nessuno può chiudere. Per questo, quando qualcosa non va, gli elettricisti seguono il percorso della corrente per cercare dove si interrompe.',
      },
      home: {
        es: 'Mirá una linterna por dentro con un adulto: buscá la pila, el interruptor y la lamparita, y seguí con el dedo el camino de metal que los une.',
        en: 'Look inside a flashlight with an adult: find the battery, the switch and the bulb, and follow with your finger the metal path that joins them.',
        pt: 'Olhe uma lanterna por dentro com um adulto: procure a pilha, o interruptor e a lampadinha, e siga com o dedo o caminho de metal que liga tudo.',
        fr: 'Regarde l’intérieur d’une lampe de poche avec un adulte : cherche la pile, l’interrupteur et l’ampoule, et suis du doigt le chemin de métal qui les relie.',
        it: 'Guarda dentro una torcia con un adulto: cerca la pila, l’interruttore e la lampadina, e segui con il dito il percorso di metallo che li collega.',
      },
    },
    solution: [{ t: 'cable', x: 480, y: 764, x2: 396, y2: 180 }, { t: 'pipe', x: 637, y: 330, a: 15, w: 400 }],
  },
];

export const PLUS_W6_BRIEFS: Record<string, Brief> = {
  'w6-6': {
    idea: { es: 'El agua cae por la gravedad y adentro de un caño corre hacia la punta más baja.', en: 'Water falls because of gravity, and inside a pipe it runs toward the lower end.', pt: 'A água cai por causa da gravidade, e dentro de um cano corre para a ponta mais baixa.', fr: 'L’eau tombe à cause de la gravité et, dans un tuyau, elle coule vers le bout le plus bas.', it: 'L’acqua cade per la gravità e dentro un tubo scorre verso l’estremità più bassa.' },
    ask: { es: 'Si el caño baja hacia la derecha, ¿por qué punta va a salir el agua?', en: 'If the pipe slopes down to the right, which end will the water come out of?', pt: 'Se o cano desce para a direita, por qual ponta a água vai sair?', fr: 'Si le tuyau descend vers la droite, par quel bout l’eau va-t-elle sortir ?', it: 'Se il tubo scende verso destra, da quale estremità uscirà l’acqua?' },
    fact: { es: 'Los romanos llevaban agua a sus ciudades por acueductos de decenas de kilómetros, ¡sin bombas! Solo con una bajada suavecita todo el camino.', en: 'The Romans carried water to their cities through aqueducts tens of kilometers long, with no pumps! Just a gentle downhill slope all the way.', pt: 'Os romanos levavam água para as cidades por aquedutos de dezenas de quilômetros, sem bombas! Só com uma descida bem suave o caminho todo.', fr: 'Les Romains amenaient l’eau dans leurs villes par des aqueducs de plusieurs dizaines de kilomètres, sans pompes ! Juste avec une toute petite pente sur tout le chemin.', it: 'I Romani portavano l’acqua nelle loro città con acquedotti lunghi decine di chilometri, senza pompe! Solo con una discesa leggerissima per tutto il percorso.' },
    diff: 2,
  },
  'w6-7': {
    idea: { es: 'Una lupa junta la luz en un punto, el foco, donde se concentra su energía y calienta.', en: 'A magnifier gathers light into one point, the focus, where its energy is concentrated and heats things up.', pt: 'Uma lupa junta a luz num ponto, o foco, onde a energia dela se concentra e esquenta.', fr: 'Une loupe rassemble la lumière en un point, le foyer, où son énergie se concentre et chauffe.', it: 'Una lente d’ingrandimento raccoglie la luce in un punto, il fuoco, dove la sua energia si concentra e scalda.' },
    ask: { es: '¿Qué va a pasar con la luz que estaba tapada cuando el globo ya no esté?', en: 'What will happen to the blocked light once the balloon is gone?', pt: 'O que vai acontecer com a luz que estava tapada quando o balão não estiver mais lá?', fr: 'Que va-t-il arriver à la lumière qui était cachée quand le ballon ne sera plus là ?', it: 'Cosa succederà alla luce che era coperta quando il palloncino non ci sarà più?' },
    fact: { es: 'Las lentes de los faros antiguos, llamadas lentes de Fresnel, estaban hechas de anillos de vidrio y mandaban la luz a más de 30 kilómetros mar adentro.', en: 'Old lighthouse lenses, called Fresnel lenses, were made of glass rings and sent light more than 30 kilometers out to sea.', pt: 'As lentes dos faróis antigos, chamadas lentes de Fresnel, eram feitas de anéis de vidro e mandavam a luz a mais de 30 quilômetros mar adentro.', fr: 'Les lentilles des anciens phares, appelées lentilles de Fresnel, étaient faites d’anneaux de verre et envoyaient la lumière à plus de 30 kilomètres en mer.', it: 'Le lenti dei fari antichi, chiamate lenti di Fresnel, erano fatte di anelli di vetro e mandavano la luce a più di 30 chilometri in mare aperto.' },
    diff: 4,
  },
  'w6-8': {
    idea: { es: 'La corriente necesita un camino completo: un solo corte apaga todo lo que viene después.', en: 'Current needs a complete path: a single break switches off everything after it.', pt: 'A corrente precisa de um caminho completo: uma única interrupção apaga tudo o que vem depois.', fr: 'Le courant a besoin d’un chemin complet : une seule coupure éteint tout ce qui vient après.', it: 'La corrente ha bisogno di un percorso completo: una sola interruzione spegne tutto quello che viene dopo.' },
    ask: { es: 'Si la corriente pasa por la canilla antes de llegar a la lámpara, ¿qué pasa con la lámpara si la canilla no recibe corriente?', en: 'If the current goes through the tap before reaching the lamp, what happens to the lamp when the tap gets no current?', pt: 'Se a corrente passa pela torneira antes de chegar à lâmpada, o que acontece com a lâmpada se a torneira não recebe corrente?', fr: 'Si le courant passe par le robinet avant d’arriver à la lampe, que se passe-t-il pour la lampe si le robinet ne reçoit pas de courant ?', it: 'Se la corrente passa per il rubinetto prima di arrivare alla lampada, cosa succede alla lampada se il rubinetto non riceve corrente?' },
    fact: { es: 'Muchas aves migran de noche y usan las luces para orientarse. Por eso hoy muchos faros y edificios cambian sus luces en época de migración, para no confundirlas.', en: 'Many birds migrate at night and use lights to find their way. That’s why today many lighthouses and buildings change their lights during migration season, so the birds don’t get confused.', pt: 'Muitas aves migram à noite e usam as luzes para se orientar. Por isso, hoje muitos faróis e prédios mudam as luzes na época da migração, para não confundir as aves.', fr: 'Beaucoup d’oiseaux migrent la nuit et se servent des lumières pour s’orienter. C’est pour ça qu’aujourd’hui beaucoup de phares et de bâtiments changent leurs lumières pendant les migrations, pour ne pas les perdre.', it: 'Molti uccelli migrano di notte e usano le luci per orientarsi. Per questo oggi molti fari ed edifici cambiano le loro luci nel periodo delle migrazioni, per non confonderli.' },
    diff: 4,
  },
};
export const PLUS_W6_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w6-6': [
    { es: '¿Qué tiene que pasar para que la canilla se abra? ¿Y dónde caen las gotas cuando sale el agua?', en: 'What has to happen for the tap to open? And where do the drops land once the water comes out?', pt: 'O que tem que acontecer para a torneira abrir? E onde as gotas caem quando a água sai?', fr: 'Que faut-il pour que le robinet s’ouvre ? Et où tombent les gouttes quand l’eau sort ?', it: 'Cosa deve succedere perché il rubinetto si apra? E dove cadono le gocce quando esce l’acqua?' },
    { es: 'El agua no sube sola: siempre busca bajar. ¿Cómo podés hacer que viaje de costado mientras baja?', en: 'Water doesn’t climb on its own: it always looks for a way down. How can you make it travel sideways while it goes down?', pt: 'A água não sobe sozinha: ela sempre procura descer. Como você pode fazer a água viajar para o lado enquanto desce?', fr: 'L’eau ne monte pas toute seule : elle cherche toujours à descendre. Comment peux-tu la faire voyager sur le côté pendant qu’elle descend ?', it: 'L’acqua non sale da sola: cerca sempre di scendere. Come puoi farla viaggiare di lato mentre scende?' },
    { es: 'Mirá bien el caño: tiene un embudo en una sola punta. ¿Qué punta va arriba y cuál abajo?', en: 'Look closely at the pipe: it has a funnel at one end only. Which end goes up and which goes down?', pt: 'Olhe bem o cano: ele tem um funil numa ponta só. Qual ponta vai em cima e qual vai embaixo?', fr: 'Regarde bien le tuyau : il a un entonnoir à un seul bout. Quel bout va en haut, et lequel en bas ?', it: 'Guarda bene il tubo: ha un imbuto solo da una parte. Quale estremità va in alto e quale in basso?' },
  ],
  'w6-7': [
    { es: 'Seguí con el dedo la luz de la linterna. ¿Hasta dónde llega ahora? ¿Y hasta dónde tendría que llegar?', en: 'Follow the flashlight’s beam with your finger. Where does it reach now? And where should it reach?', pt: 'Siga com o dedo a luz da lanterna. Até onde ela chega agora? E até onde ela teria que chegar?', fr: 'Suis du doigt la lumière de la lampe de poche. Jusqu’où arrive-t-elle maintenant ? Et jusqu’où devrait-elle arriver ?', it: 'Segui con il dito la luce della torcia. Fin dove arriva adesso? E fin dove dovrebbe arrivare?' },
    { es: 'La luz común no alcanza para pinchar un globo. ¿Qué pasa si toda esa luz se junta en un solo puntito?', en: 'Plain light isn’t enough to pop a balloon. What happens if all that light gathers into one tiny spot?', pt: 'A luz comum não basta para estourar um balão. O que acontece se toda essa luz se juntar num pontinho só?', fr: 'La lumière normale ne suffit pas pour percer un ballon. Que se passe-t-il si toute cette lumière se rassemble en un seul petit point ?', it: 'La luce normale non basta per bucare un palloncino. Cosa succede se tutta quella luce si raccoglie in un solo puntino?' },
    { es: 'Cuando la lupa está en el rayo aparece un puntito caliente. Movela hacia adelante y hacia atrás y mirá dónde cae ese puntito.', en: 'When the magnifier is in the beam a hot spot appears. Move it forward and back and watch where that spot lands.', pt: 'Quando a lupa está no raio, aparece um pontinho quente. Mexa a lupa para a frente e para trás e veja onde esse pontinho cai.', fr: 'Quand la loupe est dans le rayon, un petit point chaud apparaît. Avance-la et recule-la, et regarde où tombe ce petit point.', it: 'Quando la lente è nel raggio compare un puntino caldo. Spostala avanti e indietro e guarda dove cade quel puntino.' },
  ],
  'w6-8': [
    { es: 'Mirá los cables uno por uno, desde la pila. ¿Hasta dónde puede viajar la corriente hoy?', en: 'Look at the cables one by one, starting from the battery. How far can the current travel right now?', pt: 'Olhe os fios um por um, a partir da pilha. Até onde a corrente consegue viajar agora?', fr: 'Regarde les câbles un par un, en partant de la pile. Jusqu’où le courant peut-il voyager aujourd’hui ?', it: 'Guarda i cavi uno per uno, partendo dalla pila. Fin dove può viaggiare la corrente oggi?' },
    { es: 'Una lámpara o una canilla eléctrica funcionan solo si la corriente llega sin cortes. ¿Dónde está el corte?', en: 'An electric lamp or tap only works if the current arrives with no breaks. Where is the break?', pt: 'Uma lâmpada ou uma torneira elétrica só funcionam se a corrente chegar sem interrupções. Onde está a interrupção?', fr: 'Une lampe ou un robinet électrique ne marche que si le courant arrive sans coupure. Où est la coupure ?', it: 'Una lampada o un rubinetto elettrico funzionano solo se la corrente arriva senza interruzioni. Dov’è l’interruzione?' },
    { es: 'Arreglá primero la electricidad y mirá qué hace el agua. Después pensá cómo llevarla hasta la maceta.', en: 'Fix the electricity first and watch what the water does. Then think about how to carry it to the pot.', pt: 'Conserte primeiro a eletricidade e veja o que a água faz. Depois pense em como levar a água até o vaso.', fr: 'Répare d’abord l’électricité et regarde ce que fait l’eau. Ensuite, réfléchis à comment l’amener jusqu’au pot.', it: 'Ripara prima l’elettricità e guarda cosa fa l’acqua. Poi pensa a come portarla fino al vaso.' },
  ],
};

/** Play order of world 6 (all its level ids, first to last). Reordering or remodelling existing levels is a big change: bump CONTENT_VERSION in src/storage.ts. */
export const ORDER_W6: string[] = ['w6-3', 'w6-1', 'w6-2', 'w6-6', 'w6-4', 'w6-8', 'w6-7', 'w6-5'];
