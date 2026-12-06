import type { LStr, LevelData, Placement } from '../../core/types';
import type { Brief } from '../briefs';
import { plugPoint } from '../../core/links';

// Extra levels for world 9 (ids w9-6 .. w9-8), using the newer mechanics.
// The Observatory after the Star Lens was found: magnifiers, light-powered circuits,
// a confetti signal on the Moon and Pipa looking for the lit dome.
const S = (x: number, y: number): Placement => ({ t: 'spark', x, y });
/** a cable from one part's plug to another's (the way the editor stores it) */
const wire = (a: Placement, b: Placement, lock = true): Placement => {
  const p = plugPoint(a), q = plugPoint(b);
  return { t: 'cable', x: Math.round(p.x), y: Math.round(p.y), x2: Math.round(q.x), y2: Math.round(q.y), ...(lock ? { lock: true } : {}) };
};

// ---------------------------------------------------------------- w9-6: the magnifier wakes Rulo
const r6 = {
  ham: { t: 'hamster', x: 500, y: 703, lock: true } as Placement,
  gen: { t: 'generator', x: 820, y: 720, lock: true } as Placement,
  lamp: { t: 'lamp', x: 1150, y: 300, lock: true } as Placement,
};
// ---------------------------------------------------------------- w9-7: a confetti signal from the Moon
const r7 = {
  can: { t: 'cannon', x: 120, y: 300, a: 45, lock: true } as Placement,
  solar: { t: 'solar', x: 150, y: 560, a: 90, lock: true } as Placement,
  lamp: { t: 'lamp', x: 640, y: 732, lock: true } as Placement,
};
// ---------------------------------------------------------------- w9-8: fix the dome
const r8 = {
  solar: { t: 'solar', x: 300, y: 450, a: 90, lock: true } as Placement,
  mag: { t: 'magnet', x: 1020, y: 744, off: true, lock: true } as Placement,
  sw: { t: 'switch', x: 860, y: 712, a: 180, lock: true } as Placement,
  bat: { t: 'battery', x: 1200, y: 755, lock: true } as Placement,
  lamp: { t: 'lamp', x: 1150, y: 400, lock: true } as Placement,
};

export const PLUS_W9_LEVELS: LevelData[] = [
  {
    id: 'w9-6', world: 9,
    title: { es: 'El punto caliente', en: 'The hot spot', pt: 'O ponto quente', fr: 'Le point chaud', it: 'Il punto caldo' },
    intro: {
      es: 'Los astrónomos nos enseñaron un truco, {n}: una lupa junta la luz en un punto chiquito y caliente. Si el globo explota, el ruido despierta a Rulo… y Pipa está esperando que se prenda la luz de la cúpula.',
      en: 'The astronomers taught us a trick, {n}: a magnifier gathers light into a tiny hot spot. If the balloon pops, the noise wakes Rulo… and Pipa is waiting for the dome light to come on.',
      pt: 'Os astrônomos nos ensinaram um truque, {n}: uma lupa junta a luz num pontinho pequeno e quente. Se o balão estourar, o barulho acorda o Rulo… e a Pipa está esperando a luz da cúpula acender.',
      fr: 'Les astronomes nous ont appris une astuce, {n} : une loupe rassemble la lumière en un tout petit point chaud. Si le ballon éclate, le bruit réveille Rulo… et Pipa attend que la lumière de la coupole s’allume.',
      it: 'Gli astronomi ci hanno insegnato un trucco, {n}: una lente d’ingrandimento raccoglie la luce in un puntino piccolo e caldo. Se il palloncino scoppia, il rumore sveglia Rulo… e Pipa aspetta che si accenda la luce della cupola.',
    },
    goals: [{ type: 'popBalloons' }, { type: 'lampOn' }, { type: 'happy', who: 'bird' }],
    parts: [
      { t: 'flashlight', x: 90, y: 120, a: 90, lock: true },
      { t: 'balloon', x: 562, y: 305 }, { t: 'plank', x: 562, y: 262, w: 120, lock: true },
      r6.ham, r6.gen, r6.lamp, { t: 'wall', x: 1150, y: 360, w: 160, lock: true },
      { t: 'bird', x: 720, y: 750 },
      S(870, 545), S(1045, 290),
    ],
    inventory: { mirror: 1, lens: 1, belt: 1, cable: 1, magnet: 1, plank: 1 },
    hint: {
      es: 'Un espejo bajo la linterna, inclinado, manda la luz hacia la derecha. La lupa va a mitad de camino, unos 150 pasos antes del globo. Después, una correa de Rulo al generador y un cable del generador a la lámpara.',
      en: 'A tilted mirror under the flashlight sends the light to the right. The magnifier goes halfway, about 150 steps before the balloon. Then a belt from Rulo to the generator and a cable from the generator to the lamp.',
      pt: 'Um espelho embaixo da lanterna, inclinado, manda a luz para a direita. A lupa vai no meio do caminho, uns 150 passos antes do balão. Depois, uma correia do Rulo até o gerador e um fio do gerador até a lâmpada.',
      fr: 'Un miroir sous la lampe de poche, penché, envoie la lumière vers la droite. La loupe va à mi-chemin, environ 150 pas avant le ballon. Ensuite, une courroie de Rulo au générateur et un câble du générateur à la lampe.',
      it: 'Uno specchio sotto la torcia, inclinato, manda la luce verso destra. La lente d’ingrandimento va a metà strada, circa 150 passi prima del palloncino. Poi una cinghia da Rulo al generatore e un cavo dal generatore alla lampada.',
    },
    concept: {
      title: { es: 'La lupa concentra la luz', en: 'A magnifier concentrates light', pt: 'A lupa concentra a luz', fr: 'La loupe concentre la lumière', it: 'La lente concentra la luce' },
      text: {
        es: 'Una lupa es una lente convergente: dobla los rayos de luz y los junta en un punto, el foco. Toda la luz que entra por el vidrio termina en ese puntito, que se calienta mucho. El calor del foco reventó el globo, el ruido despertó a Rulo, su rueda movió el generador y la luz guió a Pipa.',
        en: 'A magnifier is a converging lens: it bends light rays and brings them together at one point, the focus. All the light going through the glass ends up in that tiny spot, which gets very hot. The heat at the focus popped the balloon, the noise woke Rulo, his wheel turned the generator and the light guided Pipa.',
        pt: 'Uma lupa é uma lente convergente: ela dobra os raios de luz e junta todos num ponto, o foco. Toda a luz que entra pelo vidro termina nesse pontinho, que esquenta muito. O calor do foco estourou o balão, o barulho acordou o Rulo, a rodinha dele moveu o gerador e a luz guiou a Pipa.',
        fr: 'Une loupe est une lentille convergente : elle plie les rayons de lumière et les rassemble en un point, le foyer. Toute la lumière qui entre par le verre finit dans ce petit point, qui chauffe beaucoup. La chaleur du foyer a fait éclater le ballon, le bruit a réveillé Rulo, sa roue a fait tourner le générateur et la lumière a guidé Pipa.',
        it: 'Una lente d’ingrandimento è una lente convergente: piega i raggi di luce e li raccoglie in un punto, il fuoco. Tutta la luce che entra dal vetro finisce in quel puntino, che si scalda molto. Il calore del fuoco ha fatto scoppiare il palloncino, il rumore ha svegliato Rulo, la sua ruota ha mosso il generatore e la luce ha guidato Pipa.',
      },
      home: {
        es: 'De noche, con una lupa, apuntá a una lámpara del techo y mové una hoja blanca más cerca y más lejos hasta ver la lámpara chiquita y nítida en el papel. ¡Esa distancia es la distancia focal! (Nunca uses la lupa con el Sol.)',
        en: 'At night, point a magnifier at a ceiling lamp and move a white sheet closer and farther until you see a tiny sharp image of the lamp on the paper. That distance is the focal length! (Never use a magnifier with the Sun.)',
        pt: 'À noite, com uma lupa, aponte para uma lâmpada do teto e mova uma folha branca para mais perto e mais longe até ver a lâmpada pequenininha e nítida no papel. Essa distância é a distância focal! (Nunca use a lupa com o Sol.)',
        fr: 'Le soir, avec une loupe, vise une lampe du plafond et approche ou éloigne une feuille blanche jusqu’à voir la lampe toute petite et nette sur le papier. Cette distance, c’est la distance focale ! (N’utilise jamais la loupe avec le Soleil.)',
        it: 'Di sera, con una lente d’ingrandimento, punta una lampada del soffitto e sposta un foglio bianco più vicino e più lontano finché vedi la lampada piccola e nitida sulla carta. Quella distanza è la distanza focale! (Non usare mai la lente con il Sole.)',
      },
    },
    solution: [
      { t: 'mirror', x: 90, y: 300, a: 45 },
      { t: 'lens', x: 400, y: 300 },
      { t: 'belt', x: 500, y: 703, x2: 820, y2: 720 },
      wire(r6.gen, r6.lamp, false),
    ],
  },
  {
    id: 'w9-7', world: 9, gravity: 0.17, air: 0,
    title: { es: 'Señal desde la Luna', en: 'A signal from the Moon', pt: 'Sinal da Lua', fr: 'Signal depuis la Lune', it: 'Segnale dalla Luna' },
    intro: {
      es: '¡Volvimos a la Luna{n,}! El cañón de confeti es nuestra señal para la Tierra, pero acá no hay enchufes: toda la corriente tiene que salir del panel solar. El cañón dispara un pompón: ¡que caiga en la canasta! Y acordate: sin aire, nada sopla.',
      en: 'Back on the Moon{n,}! The confetti cannon is our signal to Earth, but there are no sockets up here: all the current must come from the solar panel. The cannon shoots a pompom: land it in the basket! And remember: with no air, nothing blows.',
      pt: 'Voltamos para a Lua{n,}! O canhão de confete é o nosso sinal para a Terra, mas aqui não tem tomadas: toda a corrente tem que vir do painel solar. O canhão dispara um pompom: faça ele cair na cesta! E lembre: sem ar, nada sopra.',
      fr: 'On est revenus sur la Lune{n,} ! Le canon à confettis est notre signal pour la Terre, mais ici il n’y a pas de prises : tout le courant doit venir du panneau solaire. Le canon lance un pompon : il faut qu’il tombe dans le panier ! Et souviens-toi : sans air, rien ne souffle.',
      it: 'Siamo tornati sulla Luna{n,}! Il cannone di coriandoli è il nostro segnale per la Terra, ma qui non ci sono prese: tutta la corrente deve arrivare dal pannello solare. Il cannone spara un pompon: deve cadere nel cesto! E ricorda: senz’aria, niente soffia.',
    },
    goals: [{ type: 'lampOn' }, { type: 'fireConfetti' }, { type: 'inBasket', target: 'ball' }],
    parts: [
      r7.can, { t: 'wall', x: 60, y: 363, w: 80, lock: true },
      r7.solar, { t: 'wall', x: 120, y: 660, w: 40, a: 90, lock: true }, r7.lamp,
      { t: 'flashlight', x: 1000, y: 700, a: 180, lock: true },
      { t: 'basket', x: 1222, y: 490, lock: true }, { t: 'wall', x: 1222, y: 542, w: 120, lock: true },
      S(600, 322), S(1060, 380),
      // the panel already feeds the lamp: the player wires the lamp on to the cannon
      wire(r7.solar, r7.lamp),
    ],
    inventory: { mirror: 2, cable: 1, fan: 1, plank: 1 },
    hint: {
      es: 'Dos espejos inclinados en la misma columna: el de abajo sube la luz de la linterna y el de arriba la manda a la izquierda, al panel. El panel ya está conectado a la lámpara: falta un cable de la lámpara al cañón.',
      en: 'Two tilted mirrors in the same column: the lower one sends the flashlight’s beam up and the upper one sends it left, to the panel. The panel is already wired to the lamp: you still need a cable from the lamp to the cannon.',
      pt: 'Dois espelhos inclinados na mesma coluna: o de baixo sobe a luz da lanterna e o de cima manda a luz para a esquerda, até o painel. O painel já está ligado à lâmpada: falta um fio da lâmpada até o canhão.',
      fr: 'Deux miroirs penchés dans la même colonne : celui du bas fait monter la lumière de la lampe de poche et celui du haut l’envoie à gauche, vers le panneau. Le panneau est déjà relié à la lampe : il manque un câble de la lampe au canon.',
      it: 'Due specchi inclinati nella stessa colonna: quello in basso fa salire la luce della torcia e quello in alto la manda a sinistra, al pannello. Il pannello è già collegato alla lampada: manca un cavo dalla lampada al cannone.',
    },
    concept: {
      title: { es: 'Caer despacito en la Luna', en: 'Falling slowly on the Moon', pt: 'Cair devagarinho na Lua', fr: 'Tomber tout doucement sur la Lune', it: 'Cadere piano piano sulla Luna' },
      text: {
        es: 'En la Luna la gravedad es seis veces más débil que en la Tierra, y no hay aire que frene. Por eso el pompón del cañón casi no baja mientras cruza todo el cráter: en el mismo tiempo, en la Tierra habría caído seis veces más. La luz, en cambio, viaja igual en el vacío y el panel solar la convierte en electricidad.',
        en: 'On the Moon gravity is six times weaker than on Earth, and there’s no air to slow things down. That’s why the cannon’s pompom barely drops as it crosses the whole crater: in the same time, on Earth it would have fallen six times as far. Light, though, travels just fine in a vacuum, and the solar panel turns it into electricity.',
        pt: 'Na Lua a gravidade é seis vezes mais fraca que na Terra, e não tem ar para frear. Por isso o pompom do canhão quase não desce enquanto atravessa a cratera inteira: no mesmo tempo, na Terra ele teria caído seis vezes mais. Já a luz viaja normalmente no vácuo, e o painel solar a transforma em eletricidade.',
        fr: 'Sur la Lune, la gravité est six fois plus faible que sur la Terre, et il n’y a pas d’air pour freiner. C’est pour ça que le pompon du canon ne descend presque pas pendant qu’il traverse tout le cratère : dans le même temps, sur la Terre, il serait tombé six fois plus bas. La lumière, elle, voyage pareil dans le vide, et le panneau solaire la transforme en électricité.',
        it: 'Sulla Luna la gravità è sei volte più debole che sulla Terra, e non c’è aria che frena. Per questo il pompon del cannone quasi non scende mentre attraversa tutto il cratere: nello stesso tempo, sulla Terra sarebbe sceso sei volte di più. La luce, invece, viaggia lo stesso nel vuoto e il pannello solare la trasforma in elettricità.',
      },
      home: {
        es: 'Tirá una pelotita de papel derecho hacia adelante desde la altura de tu cintura y fijate dónde cae. Imaginá que la gravedad fuera seis veces más débil: ¿llegaría más lejos o más cerca?',
        en: 'Throw a paper ball straight forward from waist height and see where it lands. Imagine gravity were six times weaker: would it go farther or closer?',
        pt: 'Jogue uma bolinha de papel reto para a frente, da altura da sua cintura, e veja onde ela cai. Imagine que a gravidade fosse seis vezes mais fraca: ela chegaria mais longe ou mais perto?',
        fr: 'Lance une petite boule de papier tout droit devant toi depuis la hauteur de ta taille et regarde où elle tombe. Imagine que la gravité soit six fois plus faible : elle arriverait plus loin ou plus près ?',
        it: 'Lancia una pallina di carta dritta in avanti dall’altezza della tua vita e guarda dove cade. Immagina che la gravità fosse sei volte più debole: arriverebbe più lontano o più vicino?',
      },
    },
    solution: [
      { t: 'mirror', x: 400, y: 700, a: 45 },
      { t: 'mirror', x: 400, y: 560, a: 45 },
      wire(r7.lamp, r7.can, false),
    ],
  },
  {
    id: 'w9-8', world: 9,
    title: { es: '¡Arreglá el invento! La cúpula dormida', en: 'Fix the invention! The sleeping dome', pt: 'Conserte a invenção! A cúpula adormecida', fr: 'Répare l’invention ! La coupole endormie', it: 'Ripara l’invenzione! La cupola addormentata' },
    intro: {
      es: 'Los astrónomos dejaron un invento para prender la luz de la cúpula al anochecer, {n}, pero alguien se llevó un espejo y desenchufó la lámpara. Pipa quiere volver a su lámpara: ¡arreglalo!',
      en: 'The astronomers left an invention that turns on the dome light at dusk, {n}, but someone took a mirror away and unplugged the lamp. Pipa wants to get back to her lamp: fix it!',
      pt: 'Os astrônomos deixaram uma invenção para acender a luz da cúpula ao anoitecer, {n}, mas alguém levou um espelho e desconectou a lâmpada. A Pipa quer voltar para a lâmpada dela: conserte tudo!',
      fr: 'Les astronomes ont laissé une invention pour allumer la lumière de la coupole à la tombée de la nuit, {n}, mais quelqu’un a emporté un miroir et débranché la lampe. Pipa veut retourner à sa lampe : répare-la !',
      it: 'Gli astronomi hanno lasciato un’invenzione per accendere la luce della cupola al tramonto, {n}, ma qualcuno ha portato via uno specchio e ha staccato la lampada. Pipa vuole tornare alla sua lampada: riparala!',
    },
    goals: [{ type: 'lampOn' }, { type: 'happy', who: 'bird' }, { type: 'ringBell' }],
    parts: [
      { t: 'flashlight', x: 80, y: 120, lock: true }, { t: 'mirror', x: 700, y: 120, a: 45, lock: true },
      r8.solar, { t: 'wall', x: 300, y: 632, w: 280, a: 90, lock: true },
      r8.mag, r8.sw, { t: 'wall', x: 860, y: 678, w: 80, lock: true }, r8.bat, r8.lamp, { t: 'wall', x: 1150, y: 460, w: 120, lock: true },
      wire(r8.bat, r8.sw), wire(r8.solar, r8.mag),
      { t: 'steelball', x: 760, y: 752 }, { t: 'bell', x: 935, y: 720, lock: true },
      { t: 'bird', x: 450, y: 750 },
      S(810, 750), S(880, 440),
    ],
    inventory: { mirror: 1, cable: 1, lens: 1, barmagnet: 1 },
    hint: {
      es: 'El espejo que falta va justo debajo del espejo de arriba, a la altura del panel solar, inclinado para mandar la luz a la izquierda. Y el cable va del interruptor a la lámpara.',
      en: 'The missing mirror goes right below the top mirror, level with the solar panel, tilted to send the light left. And the cable goes from the switch to the lamp.',
      pt: 'O espelho que falta vai bem embaixo do espelho de cima, na altura do painel solar, inclinado para mandar a luz para a esquerda. E o fio vai do interruptor até a lâmpada.',
      fr: 'Le miroir qui manque va juste sous le miroir du haut, à la hauteur du panneau solaire, penché pour envoyer la lumière à gauche. Et le câble va de l’interrupteur à la lampe.',
      it: 'Lo specchio che manca va proprio sotto lo specchio in alto, all’altezza del pannello solare, inclinato per mandare la luce a sinistra. E il cavo va dall’interruttore alla lampada.',
    },
    concept: {
      title: { es: 'El electroimán', en: 'The electromagnet', pt: 'O eletroímã', fr: 'L’électroaimant', it: 'L’elettrocalamita' },
      text: {
        es: 'El panel solar convierte la luz en electricidad, y la electricidad que pasa por el imán eléctrico lo vuelve un imán de verdad. Atrae la bola de acero, que pasa por el interruptor, cierra el circuito de la pila y choca la campana. Si tapás la luz, el electroimán se apaga: ¡no es un imán para siempre!',
        en: 'The solar panel turns light into electricity, and electricity flowing through the electric magnet turns it into a real magnet. It pulls the steel ball, which passes the switch, closes the battery’s circuit and hits the bell. Block the light and the electromagnet switches off: it isn’t a magnet forever!',
        pt: 'O painel solar transforma a luz em eletricidade, e a eletricidade que passa pelo ímã elétrico o transforma num ímã de verdade. Ele atrai a bola de aço, que passa pelo interruptor, fecha o circuito da pilha e bate no sino. Se você tapar a luz, o eletroímã desliga: ele não é um ímã para sempre!',
        fr: 'Le panneau solaire transforme la lumière en électricité, et l’électricité qui passe dans l’aimant électrique en fait un vrai aimant. Il attire la bille d’acier, qui passe par l’interrupteur, ferme le circuit de la pile et cogne la cloche. Si tu caches la lumière, l’électroaimant s’éteint : ce n’est pas un aimant pour toujours !',
        it: 'Il pannello solare trasforma la luce in elettricità, e l’elettricità che passa nella calamita elettrica la trasforma in una calamita vera. Attira la biglia d’acciaio, che passa sull’interruttore, chiude il circuito della pila e urta la campana. Se copri la luce, l’elettrocalamita si spegne: non è una calamita per sempre!',
      },
      home: {
        es: 'Con ayuda de un adulto, enrollá un cable fino alrededor de un clavo grande y tocá con las puntas una pila común. ¿El clavo levanta clips? ¿Y cuando soltás la pila?',
        en: 'With an adult’s help, wrap a thin wire around a big nail and touch its ends to an ordinary battery. Does the nail pick up paper clips? And when you let go of the battery?',
        pt: 'Com a ajuda de um adulto, enrole um fio fino em volta de um prego grande e encoste as pontas numa pilha comum. O prego levanta clipes? E quando você solta a pilha?',
        fr: 'Avec l’aide d’un adulte, enroule un fil électrique fin autour d’un gros clou et touche avec les bouts une pile ordinaire. Le clou soulève-t-il des trombones ? Et quand tu lâches la pile ?',
        it: 'Con l’aiuto di un adulto, avvolgi un filo elettrico sottile intorno a un chiodo grande e tocca con le estremità una pila normale. Il chiodo solleva le graffette? E quando lasci la pila?',
      },
    },
    solution: [
      { t: 'mirror', x: 700, y: 450, a: 315 },
      wire(r8.sw, r8.lamp, false),
    ],
  },
];

export const PLUS_W9_BRIEFS: Record<string, Brief> = {
  'w9-6': {
    idea: { es: 'Una lupa junta toda la luz que la atraviesa en un solo punto: el foco. Ahí se pone muy caliente.', en: 'A magnifier gathers all the light passing through it into a single point: the focus. That spot gets very hot.', pt: 'Uma lupa junta toda a luz que passa por ela num só ponto: o foco. Ali fica muito quente.', fr: 'Une loupe rassemble toute la lumière qui la traverse en un seul point : le foyer. Là, ça devient très chaud.', it: 'Una lente d’ingrandimento raccoglie tutta la luce che la attraversa in un solo punto: il fuoco. Lì diventa caldissimo.' },
    ask: { es: 'Si ponés la lupa muy cerca o muy lejos del globo, ¿el punto caliente le cae encima?', en: 'If you put the magnifier very close to the balloon or very far from it, will the hot spot land on it?', pt: 'Se você colocar a lupa muito perto ou muito longe do balão, o ponto quente cai em cima dele?', fr: 'Si tu mets la loupe très près ou très loin du ballon, le point chaud tombe-t-il dessus ?', it: 'Se metti la lente molto vicino o molto lontano dal palloncino, il punto caldo gli cade sopra?' },
    fact: { es: 'Los telescopios más grandes del mundo usan espejos de más de 8 metros para juntar la luz de estrellas lejanísimas, igual que una lupa gigante.', en: 'The world’s biggest telescopes use mirrors over 8 meters wide to gather light from very distant stars, just like a giant magnifier.', pt: 'Os maiores telescópios do mundo usam espelhos de mais de 8 metros para juntar a luz de estrelas muito, muito distantes, igualzinho a uma lupa gigante.', fr: 'Les plus grands télescopes du monde utilisent des miroirs de plus de 8 mètres pour rassembler la lumière d’étoiles très, très lointaines, comme une loupe géante.', it: 'I telescopi più grandi del mondo usano specchi di più di 8 metri per raccogliere la luce di stelle lontanissime, proprio come una lente gigante.' },
    diff: 5,
  },
  'w9-7': {
    idea: { es: 'En la Luna las cosas caen mucho más despacio, y sin aire nada las frena: un tiro vuela lejísimos.', en: 'On the Moon things fall much more slowly, and with no air nothing slows them down: a shot flies very far.', pt: 'Na Lua as coisas caem muito mais devagar, e sem ar nada as freia: um tiro voa para muito longe.', fr: 'Sur la Lune, les choses tombent beaucoup plus lentement, et sans air rien ne les freine : un tir vole très, très loin.', it: 'Sulla Luna le cose cadono molto più lentamente, e senz’aria niente le frena: un tiro vola lontanissimo.' },
    ask: { es: 'En la Luna no hay aire. ¿Te sirve un ventilador? ¿Y la luz de la linterna, llega igual?', en: 'There’s no air on the Moon. Is a fan any use? And does the flashlight’s light still get through?', pt: 'Na Lua não tem ar. Um ventilador serve para alguma coisa? E a luz da lanterna, chega mesmo assim?', fr: 'Sur la Lune, il n’y a pas d’air. Un ventilateur te sert-il à quelque chose ? Et la lumière de la lampe de poche, arrive-t-elle quand même ?', it: 'Sulla Luna non c’è aria. Ti serve un ventilatore? E la luce della torcia arriva lo stesso?' },
    fact: { es: 'En 1971 el astronauta Alan Shepard golpeó dos pelotas de golf en la Luna. ¡Con la gravedad tan débil, una voló unos 36 metros!', en: 'In 1971 astronaut Alan Shepard hit two golf balls on the Moon. With such weak gravity, one flew about 36 meters!', pt: 'Em 1971, o astronauta Alan Shepard bateu em duas bolas de golfe na Lua. Com a gravidade tão fraca, uma delas voou uns 36 metros!', fr: 'En 1971, l’astronaute Alan Shepard a frappé deux balles de golf sur la Lune. Avec une gravité si faible, l’une a volé environ 36 mètres !', it: 'Nel 1971 l’astronauta Alan Shepard ha colpito due palline da golf sulla Luna. Con una gravità così debole, una ha volato per circa 36 metri!' },
    diff: 5,
  },
  'w9-8': {
    idea: { es: 'Un electroimán solo es imán mientras le pasa corriente. Seguí la luz y la corriente para ver dónde se corta.', en: 'An electromagnet is only a magnet while current flows through it. Follow the light and the current to see where they stop.', pt: 'Um eletroímã só é ímã enquanto passa corrente por ele. Siga a luz e a corrente para ver onde elas param.', fr: 'Un électroaimant n’est un aimant que pendant que le courant passe. Suis la lumière et le courant pour voir où ils s’arrêtent.', it: 'Un’elettrocalamita è una calamita solo mentre ci passa la corrente. Segui la luce e la corrente per vedere dove si interrompono.' },
    ask: { es: 'Mirá el rayo de luz cuando arranca el invento. ¿Hasta dónde llega? ¿Llega al panel solar?', en: 'Watch the beam when the invention starts. How far does it get? Does it reach the solar panel?', pt: 'Olhe o raio de luz quando a invenção começa. Até onde ele chega? Ele chega ao painel solar?', fr: 'Regarde le rayon de lumière quand l’invention démarre. Jusqu’où arrive-t-il ? Arrive-t-il au panneau solaire ?', it: 'Guarda il raggio di luce quando parte l’invenzione. Fin dove arriva? Arriva al pannello solare?' },
    fact: { es: 'Los trenes maglev de Japón y China flotan sobre las vías gracias a electroimanes gigantes, ¡y pueden ir a más de 500 km por hora!', en: 'Maglev trains in Japan and China float above their tracks thanks to giant electromagnets, and they can go faster than 500 km per hour!', pt: 'Os trens maglev do Japão e da China flutuam sobre os trilhos graças a eletroímãs gigantes, e podem andar a mais de 500 km por hora!', fr: 'Les trains maglev du Japon et de Chine flottent au-dessus des rails grâce à des électroaimants géants, et ils peuvent rouler à plus de 500 km à l’heure !', it: 'I treni maglev del Giappone e della Cina galleggiano sopra i binari grazie a elettrocalamite giganti, e possono andare a più di 500 km all’ora!' },
    diff: 4,
  },
};

export const PLUS_W9_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w9-6': [
    { es: '¿Para dónde apunta la linterna? ¿Y dónde está el globo?', en: 'Which way does the flashlight point? And where is the balloon?', pt: 'Para onde a lanterna aponta? E onde está o balão?', fr: 'Vers où pointe la lampe de poche ? Et où est le ballon ?', it: 'Verso dove punta la torcia? E dov’è il palloncino?' },
    { es: 'La luz común de la linterna no alcanza para reventar nada. ¿Qué pieza la concentra en un puntito?', en: 'Plain flashlight light isn’t enough to pop anything. Which part concentrates it into a tiny spot?', pt: 'A luz comum da lanterna não dá para estourar nada. Qual peça concentra a luz num pontinho?', fr: 'La lumière normale de la lampe de poche ne suffit pas pour faire éclater quoi que ce soit. Quelle pièce la concentre en un petit point ?', it: 'La luce normale della torcia non basta per far scoppiare niente. Quale pezzo la concentra in un puntino?' },
    { es: 'Pipa solo vuela hacia una lámpara prendida, y esta lámpara no tiene pila. ¿Quién puede hacer girar el generador?', en: 'Pipa only flies toward a lit lamp, and this lamp has no battery. Who could turn the generator?', pt: 'A Pipa só voa para uma lâmpada acesa, e esta lâmpada não tem pilha. Quem pode fazer o gerador girar?', fr: 'Pipa ne vole que vers une lampe allumée, et cette lampe n’a pas de pile. Qui peut faire tourner le générateur ?', it: 'Pipa vola solo verso una lampada accesa, e questa lampada non ha la pila. Chi può far girare il generatore?' },
  ],
  'w9-7': [
    { es: 'Seguí el rayo de la linterna: ¿adónde va a parar? ¿Dónde está el panel solar?', en: 'Follow the flashlight’s beam: where does it end up? Where is the solar panel?', pt: 'Siga o raio da lanterna: onde ele vai parar? Onde está o painel solar?', fr: 'Suis le rayon de la lampe de poche : où finit-il ? Où est le panneau solaire ?', it: 'Segui il raggio della torcia: dove va a finire? Dov’è il pannello solare?' },
    { es: 'Un espejo cambia la dirección de la luz. ¿Cuántas veces tiene que doblar el rayo para llegar al panel?', en: 'A mirror changes the light’s direction. How many times must the beam turn to reach the panel?', pt: 'Um espelho muda a direção da luz. Quantas vezes o raio tem que virar para chegar ao painel?', fr: 'Un miroir change la direction de la lumière. Combien de fois faut-il plier le rayon pour arriver au panneau ?', it: 'Uno specchio cambia la direzione della luce. Quante volte deve piegarsi il raggio per arrivare al pannello?' },
    { es: 'La electricidad del panel puede pasar por la lámpara y seguir viaje por otro cable. ¿Qué más necesita corriente acá?', en: 'The panel’s electricity can go through the lamp and keep traveling along another cable. What else needs current here?', pt: 'A eletricidade do painel pode passar pela lâmpada e continuar viagem por outro fio. O que mais precisa de corrente aqui?', fr: 'L’électricité du panneau peut passer par la lampe et continuer son voyage dans un autre câble. Qu’est-ce qui a encore besoin de courant ici ?', it: 'L’elettricità del pannello può passare per la lampada e continuare il viaggio in un altro cavo. Cos’altro ha bisogno di corrente qui?' },
  ],
  'w9-8': [
    { es: 'Mirá el invento andar sin tocar nada. ¿Qué se mueve y qué se queda quieto?', en: 'Watch the invention run without touching anything. What moves and what stays still?', pt: 'Olhe a invenção funcionar sem mexer em nada. O que se move e o que fica parado?', fr: 'Regarde l’invention marcher sans rien toucher. Qu’est-ce qui bouge et qu’est-ce qui reste immobile ?', it: 'Guarda l’invenzione in funzione senza toccare niente. Cosa si muove e cosa resta fermo?' },
    { es: 'El rayo baja y se pierde en el piso. ¿Qué podría doblarlo hacia el panel solar?', en: 'The beam goes down and gets lost on the floor. What could turn it toward the solar panel?', pt: 'O raio desce e se perde no chão. O que poderia virá-lo para o painel solar?', fr: 'Le rayon descend et se perd par terre. Qu’est-ce qui pourrait le plier vers le panneau solaire ?', it: 'Il raggio scende e si perde sul pavimento. Cosa potrebbe piegarlo verso il pannello solare?' },
    { es: 'Aunque el interruptor se cierre, la lámpara no se entera. ¿Qué une a una pieza eléctrica con otra?', en: 'Even when the switch closes, the lamp never finds out. What joins one electric part to another?', pt: 'Mesmo quando o interruptor fecha, a lâmpada nem fica sabendo. O que liga uma peça elétrica a outra?', fr: 'Même si l’interrupteur se ferme, la lampe n’est pas au courant. Qu’est-ce qui relie une pièce électrique à une autre ?', it: 'Anche se l’interruttore si chiude, la lampada non se ne accorge. Cosa collega un pezzo elettrico a un altro?' },
  ],
};

/** Play order of world 9 (all its level ids, first to last). Reordering or remodelling existing levels is a big change: bump CONTENT_VERSION in src/storage.ts. */
export const ORDER_W9: string[] = ['w9-2', 'w9-8', 'w9-1', 'w9-3', 'w9-4', 'w9-6', 'w9-5', 'w9-7'];
