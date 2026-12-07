import type { LStr, LevelData, Placement } from '../core/types';
import type { Brief } from './briefs';
import { plugPoint } from '../core/links';

// World 9 levels. Designed and verified with the headless simulation (see tests/levels.test.ts).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
/** a cable from one part's plug to another's (the way the editor stores it) */
const wire = (a: Placement, b: Placement, lock = true): Placement => {
  const p = plugPoint(a), q = plugPoint(b);
  return { t: 'cable', x: Math.round(p.x), y: Math.round(p.y), x2: Math.round(q.x), y2: Math.round(q.y), ...(lock ? { lock: true } : {}) };
};
// w9-3: the dome's solar panel is already wired to the lamp; the electric magnet still needs its cable
const r3 = {
  mag: { t: 'magnet', x: 380, y: 497, off: true, lock: true } as Placement,
  solar: { t: 'solar', x: 1000, y: 300, a: 90, lock: true } as Placement,
  lamp: { t: 'lamp', x: 1200, y: 732, lock: true } as Placement,
};

export const WORLD9_LEVELS: LevelData[] = [
  // ======================================================== WORLD 9: the observatory (light, magnets and space)
  {
    id: 'w9-1', world: 9,
    title: { es: 'Escalera de luz', en: 'Light staircase', pt: 'Escada de luz', fr: 'Escalier de lumière', it: 'Scala di luce' },
    intro: {
      es: 'Para seguir buscando la Lente Estelar hay que despertar la cúpula, {n}: la luz tiene que llegar al panel solar… ¡que está arriba de la columna! Pero un globo quedó trabado bajo un estante y le tapa el paso a la luz.',
      en: 'To keep looking for the Star Lens we have to wake up the dome, {n}: the light has to reach the solar panel… and it’s on top of the pillar! But a balloon got stuck under a shelf and is blocking the light.',
      pt: 'Para continuar procurando a Lente Estelar, precisamos acordar a cúpula, {n}: a luz tem que chegar ao painel solar… que está em cima da coluna! Mas um balão ficou preso embaixo de uma prateleira e está bloqueando a luz.',
      fr: 'Pour continuer à chercher la Lentille Stellaire, il faut réveiller la coupole, {n} : la lumière doit atteindre le panneau solaire… qui est tout en haut de la colonne ! Mais un ballon est resté coincé sous une étagère et bloque la lumière.',
      it: 'Per continuare a cercare la Lente Stellare bisogna svegliare la cupola, {n}: la luce deve arrivare al pannello solare… che sta in cima alla colonna! Ma un palloncino è rimasto incastrato sotto una mensola e blocca la luce.',
    },
    goals: [{ type: 'lampOn' }, { type: 'inBasket', target: 'steelball' }, { type: 'popBalloons' }],
    parts: [
      { t: 'flashlight', x: 100, y: 700, lock: true },
      { t: 'wall', x: 640, y: 552, w: 440, a: 90, lock: true },
      { t: 'solar', x: 640, y: 320, lock: true },
      { t: 'plank', x: 1100, y: 560, w: 160, lock: true }, { t: 'steelball', x: 1100, y: 531 },
      { t: 'magnet', x: 870, y: 744, off: true, lock: true }, { ...B, x: 980, y: 740 },
      { t: 'lamp', x: 1220, y: 732, lock: true },
      { t: 'plank', x: 560, y: 103, w: 120, lock: true }, { t: 'balloon', x: 560, y: 150 },
      S(1060, 545), S(958, 660),
    ],
    inventory: { mirror: 3, lens: 1 },
    hint: {
      es: 'Usá los tres espejos como una escalera: uno sube el rayo, otro lo lleva por encima de la columna y el último lo baja hasta el panel. El panel prende el imán eléctrico, que atrae la bola de acero. El globo tapa el rayo de arriba: poné la lupa en el camino de la luz, un poco antes del globo, para que el puntito caliente lo pinche.',
      en: 'Use the three mirrors like a staircase: one sends the beam up, another carries it over the pillar and the last one drops it onto the panel. The panel switches on the electric magnet, which pulls the steel ball. The balloon blocks the top beam: put the magnifier in the light’s path, a bit before the balloon, so the hot spot pops it.',
      pt: 'Use os três espelhos como uma escada: um sobe o raio, outro leva o raio por cima da coluna e o último desce até o painel. O painel liga o ímã elétrico, que atrai a bola de aço. O balão bloqueia o raio de cima: coloque a lupa no caminho da luz, um pouco antes do balão, para que o pontinho quente o estoure.',
      fr: 'Utilise les trois miroirs comme un escalier : l’un fait monter le rayon, un autre le fait passer au-dessus de la colonne et le dernier le fait descendre jusqu’au panneau. Le panneau allume l’aimant électrique, qui attire la bille d’acier. Le ballon bloque le rayon du haut : place la loupe sur le chemin de la lumière, un peu avant le ballon, pour que le petit point chaud le fasse éclater.',
      it: 'Usa i tre specchi come una scala: uno fa salire il raggio, un altro lo porta sopra la colonna e l’ultimo lo fa scendere fino al pannello. Il pannello accende la calamita elettrica, che attira la biglia d’acciaio. Il palloncino blocca il raggio in alto: metti la lente sul percorso della luce, un po’ prima del palloncino, così il puntino caldo lo fa scoppiare.',
    },
    concept: {
      title: { es: 'La luz se vuelve fuerza', en: 'Light becomes a force', pt: 'A luz vira força', fr: 'La lumière devient une force', it: 'La luce diventa forza' },
      text: {
        es: 'La luz rebotó en cada espejo con el mismo ángulo con que llegó. El panel solar la convirtió en electricidad y la electricidad prendió un electroimán: un imán que funciona solo cuando le pasa corriente. ¡La luz terminó moviendo una bola de acero!',
        en: 'The light bounced off each mirror at the same angle it arrived. The solar panel turned it into electricity, and the electricity switched on an electromagnet: a magnet that only works while current flows through it. Light ended up moving a steel ball!',
        pt: 'A luz bateu em cada espelho e voltou com o mesmo ângulo com que chegou. O painel solar a transformou em eletricidade, e a eletricidade ligou um eletroímã: um ímã que só funciona quando passa corrente por ele. A luz acabou movendo uma bola de aço!',
        fr: 'La lumière a rebondi sur chaque miroir avec le même angle que celui avec lequel elle est arrivée. Le panneau solaire l’a transformée en électricité, et l’électricité a allumé un électroaimant : un aimant qui ne marche que quand du courant le traverse. La lumière a fini par faire bouger une bille d’acier !',
        it: 'La luce è rimbalzata su ogni specchio con lo stesso angolo con cui era arrivata. Il pannello solare l’ha trasformata in elettricità, e l’elettricità ha acceso un elettromagnete: una calamita che funziona solo quando ci passa corrente. La luce ha finito per muovere una biglia d’acciaio!',
      },
      home: {
        es: 'De noche, con una linterna y un espejo de mano, intentá que la luz llegue al techo y después a la puerta. ¿Cómo tenés que inclinar el espejo cada vez?',
        en: 'At night, with a flashlight and a hand mirror, try to make the light reach the ceiling and then the door. How do you have to tilt the mirror each time?',
        pt: 'À noite, com uma lanterna e um espelho de mão, tente fazer a luz chegar ao teto e depois à porta. Como você tem que inclinar o espelho a cada vez?',
        fr: 'Le soir, avec une lampe de poche et un miroir de poche, essaie d’envoyer la lumière au plafond, puis sur la porte. Comment dois-tu incliner le miroir à chaque fois ?',
        it: 'Di sera, con una torcia e uno specchietto, prova a far arrivare la luce al soffitto e poi alla porta. Come devi inclinare lo specchio ogni volta?',
      },
    },
    solution: [{ t: 'mirror', x: 280, y: 700, a: 315 }, { t: 'mirror', x: 280, y: 150, a: 315 }, { t: 'mirror', x: 640, y: 150, a: 45 }, { t: 'lens', x: 410, y: 155 }],
  },
  {
    id: 'w9-2', world: 9, air: 0,
    title: { es: 'La cámara de vacío', en: 'The vacuum chamber', pt: 'A câmara de vácuo', fr: 'La chambre à vide', it: 'La camera a vuoto' },
    intro: {
      es: '¡Llegamos al Observatorio, {n}! Hace mucho, acá la gente miraba las estrellas para saber la hora, y en algún lugar está escondida la Lente Estelar. En esta primera cámara sacaron todo el aire. La pluma espera sobre una cinta apagada y hay un ventilador listo para soplarla… ¿la va a desviar? Llevá la luz al panel solar y descubrilo.',
      en: 'We made it to the Observatory, {n}! Long ago, people here watched the stars to tell the time, and somewhere the Star Lens is hidden. In this first chamber all the air has been pumped out. The feather waits on a switched-off belt and there’s a fan ready to blow it… will it push it off course? Get the light to the solar panel and find out.',
      pt: 'Chegamos ao Observatório, {n}! Há muito tempo, as pessoas olhavam as estrelas daqui para saber a hora, e em algum lugar está escondida a Lente Estelar. Nesta primeira câmara tiraram todo o ar. A pena espera numa esteira desligada e tem um ventilador pronto para soprar… será que ele vai desviar a pena? Leve a luz até o painel solar e descubra.',
      fr: 'Nous voilà à l’Observatoire, {n} ! Il y a très longtemps, d’ici, les gens regardaient les étoiles pour savoir l’heure, et la Lentille Stellaire est cachée quelque part. Dans cette première chambre, on a retiré tout l’air. La plume attend sur un tapis éteint et un ventilateur est prêt à souffler dessus… va-t-il la dévier ? Envoie la lumière sur le panneau solaire et tu verras.',
      it: 'Siamo arrivati all’Osservatorio, {n}! Tanto tempo fa, da qui la gente guardava le stelle per sapere l’ora, e da qualche parte è nascosta la Lente Stellare. In questa prima camera hanno tolto tutta l’aria. La piuma aspetta su un nastro spento e c’è un ventilatore pronto a soffiarla… la farà deviare? Porta la luce al pannello solare e scoprilo.',
    },
    goals: [{ type: 'inBasket', target: 'feather' }, { type: 'lampOn' }],
    parts: [
      { t: 'feather', x: 200, y: 260 },
      { t: 'conveyor', x: 240, y: 300, w: 320, off: true, lock: true },
      { t: 'fan', x: 900, y: 520, f: true, off: true, lock: true },
      { ...B, x: 580, y: 740 },
      { t: 'flashlight', x: 1200, y: 120, a: 180, lock: true },
      { t: 'wall', x: 1000, y: 200, w: 200, a: 90, lock: true },
      { t: 'solar', x: 40, y: 640, a: 90, lock: true },
      { t: 'lamp', x: 1200, y: 732, lock: true },
      S(480, 420), S(530, 640),
    ],
    inventory: { mirror: 2, fan: 1 },
    hint: {
      es: 'Un espejo antes de la pared baja el rayo y otro, más abajo, lo manda hacia la izquierda hasta el panel. Sin aire el ventilador no empuja nada: la pluma cae como una piedra en la canasta.',
      en: 'One mirror before the wall sends the beam down and another, lower down, sends it left to the panel. Without air the fan pushes nothing: the feather drops into the basket like a stone.',
      pt: 'Um espelho antes da parede desce o raio e outro, mais embaixo, manda o raio para a esquerda até o painel. Sem ar, o ventilador não empurra nada: a pena cai como uma pedra na cesta.',
      fr: 'Un miroir avant le mur fait descendre le rayon et un autre, plus bas, l’envoie vers la gauche jusqu’au panneau. Sans air, le ventilateur ne pousse rien : la plume tombe dans le panier comme une pierre.',
      it: 'Uno specchio prima del muro manda giù il raggio e un altro, più in basso, lo manda verso sinistra fino al pannello. Senz’aria il ventilatore non spinge niente: la piuma cade nel cesto come un sasso.',
    },
    concept: {
      title: { es: 'Sin aire no hay viento', en: 'No air, no wind', pt: 'Sem ar não tem vento', fr: 'Sans air, pas de vent', it: 'Senz’aria niente vento' },
      text: {
        es: 'El ventilador empuja el aire, y el aire empuja las cosas. En el vacío no hay aire que mover, así que el ventilador gira sin empujar nada y la pluma cae igual que una piedra. La luz, en cambio, no necesita aire: viaja por el vacío, como la luz del Sol que cruza el espacio.',
        en: 'A fan pushes air, and air pushes things. In a vacuum there’s no air to move, so the fan spins without pushing anything and the feather falls just like a stone. Light, on the other hand, doesn’t need air: it travels through a vacuum, like sunlight crossing space.',
        pt: 'O ventilador empurra o ar, e o ar empurra as coisas. No vácuo não tem ar para mover, então o ventilador gira sem empurrar nada e a pena cai igualzinho a uma pedra. Já a luz não precisa de ar: ela viaja pelo vácuo, como a luz do Sol que atravessa o espaço.',
        fr: 'Le ventilateur pousse l’air, et l’air pousse les objets. Dans le vide, il n’y a pas d’air à déplacer : le ventilateur tourne sans rien pousser et la plume tombe exactement comme une pierre. La lumière, elle, n’a pas besoin d’air : elle voyage dans le vide, comme la lumière du Soleil qui traverse l’espace.',
        it: 'Il ventilatore spinge l’aria, e l’aria spinge le cose. Nel vuoto non c’è aria da muovere, quindi il ventilatore gira senza spingere niente e la piuma cade proprio come un sasso. La luce invece non ha bisogno dell’aria: viaggia nel vuoto, come la luce del Sole che attraversa lo spazio.',
      },
      home: {
        es: 'Soltá un papelito delante de un ventilador y después lejos de él. ¿Cómo cae cada vez? Ahora imaginá cómo caería si no hubiera nada de aire.',
        en: 'Drop a scrap of paper in front of a fan and then far from it. How does it fall each time? Now imagine how it would fall with no air at all.',
        pt: 'Solte um papelzinho na frente de um ventilador e depois longe dele. Como ele cai cada vez? Agora imagine como ele cairia se não houvesse nada de ar.',
        fr: 'Lâche un petit bout de papier devant un ventilateur, puis loin de lui. Comment tombe-t-il à chaque fois ? Maintenant, imagine comment il tomberait s’il n’y avait pas d’air du tout.',
        it: 'Lascia cadere un pezzetto di carta davanti a un ventilatore e poi lontano. Come cade ogni volta? Ora immagina come cadrebbe se non ci fosse per niente aria.',
      },
    },
    solution: [{ t: 'mirror', x: 1100, y: 120, a: 315 }, { t: 'mirror', x: 1100, y: 640, a: 315 }],
  },
  {
    id: 'w9-3', world: 9,
    title: { es: 'Polos en la cúpula', en: 'Poles in the dome', pt: 'Polos na cúpula', fr: 'Des pôles sous la coupole', it: 'Poli nella cupola' },
    intro: {
      es: 'El panel solar de la cúpula ya tiene su cable a la lámpara, pero el imán eléctrico quedó desenchufado. Poné el imán de barra en el estante para que, cuando el imán se prenda, la barra salga disparada contra la campana. ¡Fijate bien qué polo queda de cada lado! Y en el piso de la cúpula hay tres bolos esperando un péndulo, como los que usan los museos para mostrar que la Tierra gira.',
      en: 'The dome’s solar panel is already wired to the lamp, but the electric magnet got unplugged. Put the bar magnet on the shelf so that, when the magnet switches on, the bar shoots off into the bell. Pay attention to which pole ends up on each side! And on the dome’s floor three bowling pins are waiting for a pendulum, like the ones museums use to show that the Earth turns.',
      pt: 'O painel solar da cúpula já tem seu fio ligado à lâmpada, mas o ímã elétrico ficou desconectado. Coloque o ímã de barra na prateleira para que, quando o ímã ligar, a barra saia disparada contra o sino. Preste atenção em qual polo fica de cada lado! E no chão da cúpula há três pinos de boliche esperando um pêndulo, como os que os museus usam para mostrar que a Terra gira.',
      fr: 'Le panneau solaire de la coupole est déjà relié à la lampe par son câble, mais l’aimant électrique a été débranché. Pose l’aimant droit sur l’étagère pour que, quand l’aimant électrique s’allumera, la barre fonce sur la cloche. Fais bien attention au pôle qui se trouve de chaque côté ! Et par terre, sous la coupole, trois quilles attendent un pendule, comme ceux qu’utilisent les musées pour montrer que la Terre tourne.',
      it: 'Il pannello solare della cupola ha già il suo cavo collegato alla lampada, ma la calamita elettrica è rimasta scollegata. Metti il magnete a barra sulla mensola così, quando la calamita si accende, la barra schizza via contro la campana. Guarda bene quale polo sta da ogni lato! E sul pavimento della cupola tre birilli aspettano un pendolo, come quelli che i musei usano per mostrare che la Terra gira.',
    },
    goals: [{ type: 'ringBell' }, { type: 'lampOn' }, { type: 'knockPins' }],
    parts: [
      { t: 'flashlight', x: 100, y: 100, lock: true },
      r3.mag,
      { t: 'plank', x: 600, y: 530, w: 320, lock: true },
      { t: 'bell', x: 990, y: 640, lock: true }, { t: 'wall', x: 1040, y: 620, w: 240, a: 90, lock: true },
      r3.solar, r3.lamp, wire(r3.solar, r3.lamp),
      ...[180, 220, 260].map((x) => ({ t: 'pin' as const, x, y: 740, lock: true })),
      S(700, 509), S(900, 570),
    ],
    inventory: { barmagnet: 1, mirror: 2, cable: 1, pendulum: 1, steelball: 1 },
    hint: {
      es: 'Poné la barra en el estante, cerca del imán eléctrico, con el polo igual mirando hacia él (si se pega, dala vuelta). Un espejo arriba a la derecha baja la luz y otro la manda hacia la izquierda, al panel. Y un cable del panel solar al imán eléctrico. Para los bolos, clavá el péndulo arriba de ellos y soltalo desde un costado.',
      en: 'Put the bar on the shelf, close to the electric magnet, with the matching pole facing it (if it sticks, flip it). One mirror at the top right sends the light down and another sends it left, to the panel. And a cable from the solar panel to the electric magnet. For the pins, nail the pendulum above them and let it go from one side.',
      pt: 'Coloque a barra na prateleira, perto do ímã elétrico, com o polo igual virado para ele (se grudar, vire a barra). Um espelho lá em cima à direita desce a luz e outro manda a luz para a esquerda, até o painel. E um fio do painel solar até o ímã elétrico. Para os pinos, prenda o pêndulo em cima deles e solte-o de um lado.',
      fr: 'Pose la barre sur l’étagère, près de l’aimant électrique, avec le même pôle tourné vers lui (si elle se colle, retourne-la). Un miroir en haut à droite fait descendre la lumière et un autre l’envoie vers la gauche, sur le panneau. Et un câble du panneau solaire à l’aimant électrique. Pour les quilles, plante le pendule au-dessus d’elles et lâche-le depuis un côté.',
      it: 'Metti la barra sulla mensola, vicino alla calamita elettrica, con il polo uguale rivolto verso di lei (se si attacca, girala). Uno specchio in alto a destra manda giù la luce e un altro la manda a sinistra, al pannello. E un cavo dal pannello solare alla calamita elettrica. Per i birilli, pianta il pendolo sopra di loro e lascialo andare da un lato.',
    },
    concept: {
      title: { es: 'Electroimanes y polos', en: 'Electromagnets and poles', pt: 'Eletroímãs e polos', fr: 'Électroaimants et pôles', it: 'Elettromagneti e poli' },
      text: {
        es: 'Un electroimán se prende y se apaga con electricidad, pero tiene polos como cualquier imán. Si enfrenta a la barra con el polo igual, la empuja y la barra vuela hasta la campana; si la enfrenta con el polo distinto, la atrae. Las grúas de los desarmaderos usan electroimanes gigantes para levantar autos y soltarlos.',
        en: 'An electromagnet switches on and off with electricity, but it has poles like any magnet. If it faces the bar with the same pole, it pushes it and the bar flies into the bell; with the opposite pole, it pulls it. Scrapyard cranes use giant electromagnets to lift cars and drop them.',
        pt: 'Um eletroímã liga e desliga com eletricidade, mas tem polos como qualquer ímã. Se ele fica de frente para a barra com o polo igual, empurra a barra e ela voa até o sino; se fica com o polo diferente, atrai a barra. Os guindastes dos ferros-velhos usam eletroímãs gigantes para levantar carros e soltá-los.',
        fr: 'Un électroaimant s’allume et s’éteint avec l’électricité, mais il a des pôles comme n’importe quel aimant. S’il présente à la barre le même pôle, il la repousse et la barre file jusqu’à la cloche ; s’il lui présente le pôle opposé, il l’attire. Les grues des casses auto utilisent des électroaimants géants pour soulever des voitures et les lâcher.',
        it: 'Un elettromagnete si accende e si spegne con l’elettricità, ma ha i poli come qualsiasi calamita. Se è rivolto verso la barra con il polo uguale, la respinge e la barra vola fino alla campana; con il polo opposto, la attira. Le gru degli sfasciacarrozze usano elettromagneti giganti per sollevare le auto e lasciarle cadere.',
      },
      home: {
        es: 'Con dos imanes, dejá uno sobre la mesa y tratá de empujarlo con el otro sin tocarlo. ¿De qué lado tenés que acercarlo para que se escape?',
        en: 'With two magnets, leave one on the table and try to push it with the other without touching it. Which side do you have to bring close to make it run away?',
        pt: 'Com dois ímãs, deixe um em cima da mesa e tente empurrá-lo com o outro sem encostar. De que lado você tem que aproximar o ímã para o outro fugir?',
        fr: 'Avec deux aimants, laisse-en un sur la table et essaie de le pousser avec l’autre sans le toucher. De quel côté dois-tu l’approcher pour qu’il s’enfuie ?',
        it: 'Con due calamite, lasciane una sul tavolo e prova a spingerla con l’altra senza toccarla. Da che parte devi avvicinarla perché scappi?',
      },
    },
    solution: [{ t: 'barmagnet', x: 480, y: 509, f: true }, { t: 'mirror', x: 1150, y: 100, a: 45 }, { t: 'mirror', x: 1150, y: 300, a: 315 }, wire(r3.solar, r3.mag, false), { t: 'pendulum', x: 190, y: 505, w: 220, a: 300 }],
  },
  {
    id: 'w9-4', world: 9, gravity: 0, air: 0,
    title: { es: 'El meteorito flotante', en: 'The floating meteorite', pt: 'O meteorito flutuante', fr: 'La météorite flottante', it: 'Il meteorite fluttuante' },
    intro: {
      es: '¡Subimos a la estación espacial{n,}! Acá no hay gravedad ni aire: las cosas flotan quietas. Un meteorito de hierro tapa la luz de la linterna… ¿cómo lo mandás a la canasta?',
      en: 'We’re up on the space station{n,}! There’s no gravity and no air here: things just float in place. An iron meteorite is blocking the flashlight’s beam… how will you send it into the basket?',
      pt: 'Subimos para a estação espacial{n,}! Aqui não tem gravidade nem ar: as coisas flutuam paradas. Um meteorito de ferro está tapando a luz da lanterna… como você vai mandá-lo para a cesta?',
      fr: 'Nous voilà dans la station spatiale{n,} ! Ici, il n’y a ni gravité ni air : les objets flottent sans bouger. Une météorite en fer bloque la lumière de la lampe de poche… comment vas-tu l’envoyer dans le panier ?',
      it: 'Siamo saliti sulla stazione spaziale{n,}! Qui non c’è né gravità né aria: le cose fluttuano ferme. Un meteorite di ferro copre la luce della torcia… come lo mandi nel cesto?',
    },
    goals: [{ type: 'inBasket', target: 'steelball' }, { type: 'lampOn' }],
    parts: [
      { t: 'flashlight', x: 100, y: 300, lock: true },
      { t: 'steelball', x: 640, y: 300 },
      { ...B, x: 640, y: 740 },
      { t: 'solar', x: 240, y: 80, a: 90, lock: true },
      { t: 'lamp', x: 1200, y: 732, lock: true },
      S(640, 450), S(640, 620),
    ],
    inventory: { rocket: 1, mirror: 2, fan: 1 },
    hint: {
      es: 'Poné el cohete justo arriba del meteorito, con la punta para abajo: lo va a empujar hasta la canasta y la luz va a quedar libre. Después, dos espejos a la derecha suben el rayo y lo mandan de vuelta hasta el panel.',
      en: 'Put the rocket right above the meteorite, nose pointing down: it will push it into the basket and free the beam. Then two mirrors on the right send the light up and back across to the panel.',
      pt: 'Coloque o foguete bem em cima do meteorito, com a ponta para baixo: ele vai empurrar o meteorito até a cesta e a luz vai ficar livre. Depois, dois espelhos à direita sobem o raio e mandam de volta até o painel.',
      fr: 'Place la fusée juste au-dessus de la météorite, la pointe vers le bas : elle va la pousser jusqu’au panier et libérer la lumière. Ensuite, deux miroirs à droite font monter le rayon et le renvoient jusqu’au panneau.',
      it: 'Metti il razzo proprio sopra il meteorite, con la punta verso il basso: lo spingerà fino al cesto e la luce resterà libera. Poi due specchi a destra fanno salire il raggio e lo rimandano fino al pannello.',
    },
    concept: {
      title: { es: 'Acción, reacción e inercia', en: 'Action, reaction and inertia', pt: 'Ação, reação e inércia', fr: 'Action, réaction et inertie', it: 'Azione, reazione e inerzia' },
      text: {
        es: 'El cohete tira gas para atrás y el gas lo empuja para adelante: por eso funciona en el espacio, donde no hay aire. Y como allá nada frena, lo que empujás sigue moviéndose derecho hasta chocar con algo. Eso es la inercia.',
        en: 'A rocket throws gas backward and the gas pushes it forward: that’s why it works in space, where there’s no air. And since nothing slows things down up there, whatever you push keeps moving straight until it hits something. That’s inertia.',
        pt: 'O foguete joga gás para trás e o gás empurra o foguete para a frente: por isso ele funciona no espaço, onde não tem ar. E como lá nada freia, o que você empurra continua se movendo reto até bater em alguma coisa. Isso é a inércia.',
        fr: 'La fusée projette des gaz vers l’arrière et les gaz la poussent vers l’avant : c’est pour ça qu’elle marche dans l’espace, où il n’y a pas d’air. Et comme là-haut rien ne freine, ce que tu pousses continue tout droit jusqu’à heurter quelque chose. C’est l’inertie.',
        it: 'Il razzo spinge il gas all’indietro e il gas spinge il razzo in avanti: per questo funziona nello spazio, dove non c’è aria. E siccome lassù niente frena, quello che spingi continua ad andare dritto finché non sbatte contro qualcosa. Questa è l’inerzia.',
      },
      home: {
        es: 'Inflá un globo, no lo ates y soltalo en un lugar abierto: el aire sale para un lado y el globo sale disparado para el otro. ¡Es un cohete casero!',
        en: 'Blow up a balloon, don’t tie it, and let it go somewhere open: the air rushes out one way and the balloon zooms off the other way. It’s a homemade rocket!',
        pt: 'Encha um balão, não amarre e solte num lugar aberto: o ar sai para um lado e o balão sai disparado para o outro. É um foguete caseiro!',
        fr: 'Gonfle un ballon, ne le noue pas et lâche-le dans un endroit dégagé : l’air sort d’un côté et le ballon file de l’autre. C’est une fusée maison !',
        it: 'Gonfia un palloncino, non annodarlo e lascialo andare in uno spazio aperto: l’aria esce da una parte e il palloncino schizza dall’altra. È un razzo fatto in casa!',
      },
    },
    solution: [{ t: 'rocket', x: 640, y: 230, a: 180 }, { t: 'mirror', x: 1150, y: 300, a: 315 }, { t: 'mirror', x: 1150, y: 80, a: 45 }],
  },
  {
    id: 'w9-5', world: 9, gravity: 0.17, air: 0,
    title: { es: 'La Lente Estelar', en: 'The Star Lens', pt: 'A Lente Estelar', fr: 'La Lentille Stellaire', it: 'La Lente Stellare' },
    intro: {
      es: '¡Encontramos la Lente Estelar, {n}! Está en la Luna, en la punta del estante. Viaja guardada en la pelota: hay que llevarla al telescopio (la canasta) y encender la cúpula. Acordate: en la Luna no hay aire y todo pesa muy poquito.',
      en: 'We found the Star Lens, {n}! It’s on the Moon, at the end of the shelf. It travels inside the ball: we have to get it into the telescope (the basket) and light up the dome. Remember: the Moon has no air and everything weighs very little.',
      pt: 'Encontramos a Lente Estelar, {n}! Ela está na Lua, na ponta da prateleira. Ela viaja guardada dentro da bola: precisamos levá-la até o telescópio (a cesta) e acender a cúpula. Lembre: na Lua não tem ar e tudo pesa bem pouquinho.',
      fr: 'On a trouvé la Lentille Stellaire, {n} ! Elle est sur la Lune, au bout de l’étagère. Elle voyage rangée dans la balle : il faut l’amener jusqu’au télescope (le panier) et allumer la coupole. N’oublie pas : sur la Lune, il n’y a pas d’air et tout pèse très peu.',
      it: 'Abbiamo trovato la Lente Stellare, {n}! È sulla Luna, in fondo alla mensola. Viaggia custodita dentro la palla: bisogna portarla fino al telescopio (il cesto) e accendere la cupola. Ricorda: sulla Luna non c’è aria e tutto pesa pochissimo.',
    },
    goals: [{ type: 'inBasket', target: 'ball' }, { type: 'lampOn' }],
    parts: [
      { t: 'flashlight', x: 80, y: 120, lock: true },
      { t: 'magnet', x: 200, y: 597, off: true, lock: true },
      { t: 'plank', x: 440, y: 630, w: 400, lock: true },
      { t: 'ball', x: 600, y: 599 },
      { ...B, x: 1000, y: 740 }, { t: 'wall', x: 1080, y: 620, w: 240, a: 90, lock: true },
      { t: 'solar', x: 1240, y: 400, a: 90, lock: true },
      { t: 'lamp', x: 1200, y: 732, lock: true },
      S(780, 560), S(975, 680),
    ],
    inventory: { barmagnet: 1, mirror: 2, plank: 1, fan: 1 },
    hint: {
      es: 'Barra en el estante, cerca del imán eléctrico y con el polo igual enfrentado; dos espejos que bajen la luz y la lleven a la derecha hasta el panel; y una tabla inclinada justo arriba de la canasta para que la lente rebote hacia abajo.',
      en: 'Bar on the shelf, close to the electric magnet with matching poles facing; two mirrors that bring the light down and then right to the panel; and a tilted plank just above the basket so the lens bounces down.',
      pt: 'Barra na prateleira, perto do ímã elétrico e com o polo igual de frente; dois espelhos que desçam a luz e a levem para a direita até o painel; e uma tábua inclinada bem em cima da cesta para a lente quicar para baixo.',
      fr: 'La barre sur l’étagère, près de l’aimant électrique, avec le même pôle en face ; deux miroirs qui font descendre la lumière puis l’emmènent à droite jusqu’au panneau ; et une planche inclinée juste au-dessus du panier pour que la lentille rebondisse vers le bas.',
      it: 'Barra sulla mensola, vicino alla calamita elettrica e con il polo uguale di fronte; due specchi che portano la luce in basso e poi a destra fino al pannello; e un’asse inclinata proprio sopra il cesto perché la lente rimbalzi verso il basso.',
    },
    concept: {
      title: { es: 'Un invento de luz, imanes y Luna', en: 'An invention of light, magnets and Moon', pt: 'Uma invenção de luz, ímãs e Lua', fr: 'Une invention de lumière, d’aimants et de Lune', it: 'Un’invenzione di luce, calamite e Luna' },
      text: {
        es: 'La luz se volvió electricidad, la electricidad prendió el electroimán, el imán empujó la barra y la barra le pasó su movimiento a la lente. Como la gravedad de la Luna es débil, la lente vuela casi en línea recta y hubo que desviarla con un rebote. ¡Con espejos y estrellas, el Observatorio vuelve a funcionar!',
        en: 'Light became electricity, electricity switched on the electromagnet, the magnet pushed the bar and the bar passed its motion on to the lens. Since the Moon’s gravity is weak, the lens flies almost in a straight line, so you had to redirect it with a bounce. With mirrors and stars, the Observatory works again!',
        pt: 'A luz virou eletricidade, a eletricidade ligou o eletroímã, o ímã empurrou a barra e a barra passou seu movimento para a lente. Como a gravidade da Lua é fraca, a lente voa quase em linha reta e foi preciso desviá-la com um quique. Com espelhos e estrelas, o Observatório volta a funcionar!',
        fr: 'La lumière est devenue électricité, l’électricité a allumé l’électroaimant, l’aimant a repoussé la barre et la barre a transmis son mouvement à la lentille. Comme la gravité de la Lune est faible, la lentille vole presque en ligne droite, et il a fallu la dévier avec un rebond. Avec des miroirs et des étoiles, l’Observatoire fonctionne de nouveau !',
        it: 'La luce è diventata elettricità, l’elettricità ha acceso l’elettromagnete, la calamita ha spinto la barra e la barra ha passato il suo movimento alla lente. Siccome la gravità della Luna è debole, la lente vola quasi in linea retta e bisognava deviarla con un rimbalzo. Con specchi e stelle, l’Osservatorio torna a funzionare!',
      },
      home: {
        es: 'Poné una moneda quieta sobre la mesa y hacé deslizar otra para que la choque de frente. ¿Qué pasa con cada una? Así pasa el movimiento de una cosa a otra.',
        en: 'Leave a coin on the table and slide another one so it hits it head-on. What happens to each one? That’s how motion passes from one thing to another.',
        pt: 'Deixe uma moeda parada em cima da mesa e faça outra deslizar para bater nela de frente. O que acontece com cada uma? É assim que o movimento passa de uma coisa para outra.',
        fr: 'Pose une pièce de monnaie immobile sur la table et fais glisser une autre pièce pour qu’elle la cogne de face. Que fait chacune ? C’est comme ça que le mouvement passe d’un objet à l’autre.',
        it: 'Metti una moneta ferma sul tavolo e fanne scivolare un’altra in modo che la colpisca di fronte. Cosa succede a ognuna? È così che il movimento passa da una cosa all’altra.',
      },
    },
    solution: [{ t: 'barmagnet', x: 300, y: 609, f: true }, { t: 'mirror', x: 900, y: 120, a: 45 }, { t: 'mirror', x: 900, y: 400, a: 45 }, { t: 'plank', x: 990, y: 560, a: 45, w: 160 }],
  },
];

export const WORLD9_BRIEFS: Record<string, Brief> = {
  'w9-1': {
    idea: { es: 'La luz rebota en cada espejo con el mismo ángulo con que llega. Con varios espejos la podés llevar por cualquier camino.', en: 'Light bounces off each mirror at the same angle it arrives. With several mirrors you can send it along any path.', pt: 'A luz bate em cada espelho e volta com o mesmo ângulo com que chega. Com vários espelhos, você pode levá-la por qualquer caminho.', fr: 'La lumière rebondit sur chaque miroir avec le même angle que celui avec lequel elle arrive. Avec plusieurs miroirs, tu peux l’emmener par n’importe quel chemin.', it: 'La luce rimbalza su ogni specchio con lo stesso angolo con cui arriva. Con più specchi puoi portarla lungo qualsiasi percorso.' },
    ask: { es: 'Si un espejo manda la luz para arriba, ¿cómo tiene que estar inclinado el siguiente para mandarla hacia un costado?', en: 'If one mirror sends the light upward, how should the next one be tilted to send it sideways?', pt: 'Se um espelho manda a luz para cima, como o próximo tem que estar inclinado para mandá-la para o lado?', fr: 'Si un miroir envoie la lumière vers le haut, comment faut-il incliner le suivant pour l’envoyer sur le côté ?', it: 'Se uno specchio manda la luce verso l’alto, come deve essere inclinato il successivo per mandarla di lato?' },
    fact: { es: 'Los telescopios más grandes usan espejos en vez de lentes. El del telescopio espacial James Webb mide más de 6 metros y está hecho de 18 piezas cubiertas de oro.', en: 'The biggest telescopes use mirrors instead of lenses. The James Webb Space Telescope’s mirror is over 6 meters wide and made of 18 gold-coated pieces.', pt: 'Os maiores telescópios usam espelhos em vez de lentes. O do telescópio espacial James Webb mede mais de 6 metros e é feito de 18 peças cobertas de ouro.', fr: 'Les plus grands télescopes utilisent des miroirs plutôt que des lentilles. Celui du télescope spatial James Webb mesure plus de 6 mètres et il est fait de 18 morceaux recouverts d’or.', it: 'I telescopi più grandi usano specchi invece di lenti. Quello del telescopio spaziale James Webb misura più di 6 metri ed è fatto di 18 pezzi ricoperti d’oro.' },
    diff: 4,
  },
  'w9-2': {
    idea: { es: 'La luz cruza el vacío sin problema, pero sin aire no hay viento: la pluma cae como una piedra.', en: 'Light crosses a vacuum just fine, but without air there’s no wind: the feather falls like a stone.', pt: 'A luz atravessa o vácuo sem problema, mas sem ar não tem vento: a pena cai como uma pedra.', fr: 'La lumière traverse le vide sans problème, mais sans air, pas de vent : la plume tombe comme une pierre.', it: 'La luce attraversa il vuoto senza problemi, ma senz’aria non c’è vento: la piuma cade come un sasso.' },
    ask: { es: 'Cuando se prenda el ventilador, ¿va a desviar a la pluma? ¿Por qué?', en: 'When the fan switches on, will it blow the feather off course? Why?', pt: 'Quando o ventilador ligar, ele vai desviar a pena? Por quê?', fr: 'Quand le ventilateur s’allumera, va-t-il dévier la plume ? Pourquoi ?', it: 'Quando il ventilatore si accenderà, farà deviare la piuma? Perché?' },
    fact: { es: 'La luz del Sol tarda unos 8 minutos en cruzar el espacio vacío hasta la Tierra. Y en el espacio no se escucha nada: ¡el sonido sí necesita aire para viajar!', en: 'Sunlight takes about 8 minutes to cross empty space to Earth. And in space you can’t hear anything: sound does need air to travel!', pt: 'A luz do Sol leva uns 8 minutos para atravessar o espaço vazio até a Terra. E no espaço não se ouve nada: o som precisa de ar para viajar!', fr: 'La lumière du Soleil met environ 8 minutes à traverser l’espace vide jusqu’à la Terre. Et dans l’espace, on n’entend rien : le son, lui, a besoin d’air pour voyager !', it: 'La luce del Sole impiega circa 8 minuti ad attraversare lo spazio vuoto fino alla Terra. E nello spazio non si sente niente: il suono sì che ha bisogno dell’aria per viaggiare!' },
    diff: 4,
  },
  'w9-3': {
    idea: { es: 'Polos iguales se empujan y polos distintos se atraen. Lo que importa es qué polo mira hacia el otro imán.', en: 'Like poles push apart and opposite poles attract. What matters is which pole faces the other magnet.', pt: 'Polos iguais se empurram e polos diferentes se atraem. O que importa é qual polo está virado para o outro ímã.', fr: 'Les pôles identiques se repoussent et les pôles différents s’attirent. Ce qui compte, c’est quel pôle est tourné vers l’autre aimant.', it: 'Poli uguali si respingono e poli diversi si attraggono. Quello che conta è quale polo è rivolto verso l’altra calamita.' },
    ask: { es: 'Si el imán eléctrico atrae a la barra en vez de empujarla, ¿qué tendrías que cambiar?', en: 'If the electric magnet pulls the bar instead of pushing it, what would you need to change?', pt: 'Se o ímã elétrico atrair a barra em vez de empurrá-la, o que você teria que mudar?', fr: 'Si l’aimant électrique attire la barre au lieu de la repousser, que faudrait-il changer ?', it: 'Se la calamita elettrica attira la barra invece di respingerla, cosa dovresti cambiare?' },
    fact: { es: 'En muchos museos hay un péndulo de Foucault que, a lo largo del día, va tirando unas fichas puestas en círculo: ¡es la Tierra la que gira debajo de él!', en: 'Many museums have a Foucault pendulum that knocks over little pegs set in a circle during the day: it’s the Earth turning underneath it!', pt: 'Em muitos museus há um pêndulo de Foucault que, ao longo do dia, vai derrubando pinos colocados em círculo: é a Terra que gira embaixo dele!', fr: 'Dans beaucoup de musées, un pendule de Foucault renverse au fil de la journée de petites quilles posées en cercle : c’est la Terre qui tourne sous lui !', it: 'In molti musei c’è un pendolo di Foucault che, durante il giorno, fa cadere dei birilli messi in cerchio: è la Terra che gira sotto di lui!' },
    diff: 5,
  },
  'w9-4': {
    idea: { es: 'En el espacio nada se cae: lo que está quieto sigue quieto hasta que algo lo empuja, y lo que se mueve sigue de largo.', en: 'In space nothing falls: what is still stays still until something pushes it, and what moves keeps on going.', pt: 'No espaço nada cai: o que está parado continua parado até alguma coisa empurrar, e o que se move continua indo em frente.', fr: 'Dans l’espace, rien ne tombe : ce qui est immobile reste immobile jusqu’à ce que quelque chose le pousse, et ce qui bouge continue sur sa lancée.', it: 'Nello spazio niente cade: quello che è fermo resta fermo finché qualcosa non lo spinge, e quello che si muove continua ad andare.' },
    ask: { es: 'Si soltás un meteorito en el espacio, ¿se cae, sube o se queda quieto? ¿Y un ventilador lo podría soplar?', en: 'If you let go of a meteorite in space, does it fall, rise or stay put? And could a fan blow it?', pt: 'Se você soltar um meteorito no espaço, ele cai, sobe ou fica parado? E um ventilador conseguiria soprá-lo?', fr: 'Si tu lâches une météorite dans l’espace, est-ce qu’elle tombe, monte ou reste immobile ? Et un ventilateur pourrait-il la souffler ?', it: 'Se lasci andare un meteorite nello spazio, cade, sale o resta fermo? E un ventilatore potrebbe soffiarlo via?' },
    fact: { es: 'Las sondas Voyager salieron de la Tierra en 1977 y siguen viajando casi sin usar sus motores, porque en el espacio nada las frena. ¡Ya están mucho más lejos que todos los planetas!', en: 'The Voyager probes left Earth in 1977 and keep traveling almost without using their engines, because nothing slows them down in space. They’re already far beyond all the planets!', pt: 'As sondas Voyager saíram da Terra em 1977 e continuam viajando quase sem usar os motores, porque no espaço nada as freia. Elas já estão muito mais longe que todos os planetas!', fr: 'Les sondes Voyager ont quitté la Terre en 1977 et voyagent toujours presque sans utiliser leurs moteurs, parce que dans l’espace rien ne les freine. Elles sont déjà bien plus loin que toutes les planètes !', it: 'Le sonde Voyager sono partite dalla Terra nel 1977 e viaggiano ancora quasi senza usare i motori, perché nello spazio niente le frena. Sono già molto più lontane di tutti i pianeti!' },
    diff: 4,
  },
  'w9-5': {
    idea: { es: 'En la Luna todo pesa seis veces menos: lo que sale volando tarda muchísimo en bajar.', en: 'On the Moon everything weighs about six times less: whatever flies off takes ages to come down.', pt: 'Na Lua tudo pesa seis vezes menos: o que sai voando demora muitíssimo para descer.', fr: 'Sur la Lune, tout pèse six fois moins : ce qui s’envole met très longtemps à redescendre.', it: 'Sulla Luna tutto pesa sei volte meno: quello che vola via ci mette tantissimo a scendere.' },
    ask: { es: 'Si la lente sale disparada del estante, ¿va a caer en la canasta como en la Tierra o va a seguir de largo?', en: 'If the lens shoots off the shelf, will it drop into the basket like on Earth, or keep flying past it?', pt: 'Se a lente sair disparada da prateleira, ela vai cair na cesta como na Terra ou vai passar direto?', fr: 'Si la lentille est projetée hors de l’étagère, va-t-elle tomber dans le panier comme sur Terre ou passer au-dessus ?', it: 'Se la lente schizza via dalla mensola, cadrà nel cesto come sulla Terra o tirerà dritto?' },
    fact: { es: 'Los astronautas del Apolo dejaron espejos en la Luna. Desde la Tierra les mandan rayos láser que rebotan y vuelven: así se sabe que la Luna está a unos 384.000 km… ¡y que se aleja casi 4 cm por año!', en: 'Apollo astronauts left mirrors on the Moon. Lasers fired from Earth bounce off them and come back: that’s how we know the Moon is about 384,000 km away… and drifting away almost 4 cm a year!', pt: 'Os astronautas da Apollo deixaram espelhos na Lua. Da Terra, mandam raios laser que batem neles e voltam: é assim que sabemos que a Lua está a uns 384.000 km… e que se afasta quase 4 cm por ano!', fr: 'Les astronautes d’Apollo ont laissé des miroirs sur la Lune. Depuis la Terre, on leur envoie des rayons laser qui rebondissent et reviennent : c’est comme ça qu’on sait que la Lune est à environ 384 000 km… et qu’elle s’éloigne de presque 4 cm par an !', it: 'Gli astronauti dell’Apollo hanno lasciato degli specchi sulla Luna. Dalla Terra si mandano raggi laser che rimbalzano e tornano indietro: così sappiamo che la Luna è a circa 384.000 km… e che si allontana di quasi 4 cm all’anno!' },
    diff: 5,
  },
};

/** three thinking clues per level, from general to specific; never the solution */
export const WORLD9_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w9-1': [
    { es: '¿Dónde termina ahora el rayo de la linterna? ¿Y hacia dónde mira el panel solar?', en: 'Where does the flashlight beam end right now? And which way is the solar panel facing?', pt: 'Onde termina agora o raio da lanterna? E para onde o painel solar está virado?', fr: 'Où s’arrête le rayon de la lampe de poche pour l’instant ? Et vers où est tourné le panneau solaire ?', it: 'Dove finisce adesso il raggio della torcia? E verso dove è rivolto il pannello solare?' },
    { es: 'La luz viaja en línea recta y cada espejo le cambia la dirección una vez. ¿Cuántos cambios de dirección necesita para llegar?', en: 'Light travels in straight lines and each mirror changes its direction once. How many turns does it need to get there?', pt: 'A luz viaja em linha reta e cada espelho muda a direção dela uma vez. Quantas mudanças de direção ela precisa para chegar?', fr: 'La lumière voyage en ligne droite et chaque miroir change sa direction une fois. Combien de changements de direction lui faut-il pour arriver ?', it: 'La luce viaggia in linea retta e ogni specchio le cambia direzione una volta. Quanti cambi di direzione le servono per arrivare?' },
    { es: 'El panel mira para arriba, así que la luz le tiene que caer desde arriba. Primero hacé que el rayo pase por encima de la columna.', en: 'The panel faces up, so the light has to fall onto it from above. First get the beam over the top of the pillar.', pt: 'O painel está virado para cima, então a luz tem que cair nele de cima. Primeiro faça o raio passar por cima da coluna.', fr: 'Le panneau est tourné vers le haut, donc la lumière doit lui tomber dessus d’en haut. Fais d’abord passer le rayon au-dessus de la colonne.', it: 'Il pannello è rivolto verso l’alto, quindi la luce deve cadergli sopra dall’alto. Prima fai passare il raggio sopra la colonna.' },
  ],
  'w9-2': [
    { es: '¿Qué cosas del tablero se prenden cuando la luz toca el panel solar?', en: 'Which things on the board switch on when the light hits the solar panel?', pt: 'Quais coisas do tabuleiro ligam quando a luz toca o painel solar?', fr: 'Qu’est-ce qui s’allume sur le plateau quand la lumière touche le panneau solaire ?', it: 'Quali cose si accendono sul piano di gioco quando la luce tocca il pannello solare?' },
    { es: 'En esta cámara no hay aire. ¿Qué necesita un ventilador para empujar algo? ¿Y la luz, necesita aire?', en: 'There’s no air in this chamber. What does a fan need to push something? And does light need air?', pt: 'Nesta câmara não tem ar. Do que um ventilador precisa para empurrar alguma coisa? E a luz, precisa de ar?', fr: 'Il n’y a pas d’air dans cette chambre. De quoi un ventilateur a-t-il besoin pour pousser quelque chose ? Et la lumière, a-t-elle besoin d’air ?', it: 'In questa camera non c’è aria. Di cosa ha bisogno un ventilatore per spingere qualcosa? E la luce, ha bisogno dell’aria?' },
    { es: 'El rayo sale hacia la izquierda y choca contra la pared. Desvialo antes de la pared y buscá un camino libre hasta el panel.', en: 'The beam heads left and hits the wall. Turn it before the wall and find a clear path to the panel.', pt: 'O raio sai para a esquerda e bate na parede. Desvie o raio antes da parede e procure um caminho livre até o painel.', fr: 'Le rayon part vers la gauche et cogne contre le mur. Dévie-le avant le mur et cherche un chemin libre jusqu’au panneau.', it: 'Il raggio va verso sinistra e sbatte contro il muro. Deviallo prima del muro e cerca un percorso libero fino al pannello.' },
  ],
  'w9-3': [
    { es: 'Cuando el imán eléctrico se prenda, ¿la barra se va a acercar o se va a alejar?', en: 'When the electric magnet switches on, will the bar move closer or farther away?', pt: 'Quando o ímã elétrico ligar, a barra vai se aproximar ou se afastar?', fr: 'Quand l’aimant électrique s’allumera, la barre va-t-elle se rapprocher ou s’éloigner ?', it: 'Quando la calamita elettrica si accenderà, la barra si avvicinerà o si allontanerà?' },
    { es: 'La barra tiene un polo rojo y uno azul. ¿Qué pasa cuando se enfrentan dos polos iguales? ¿Y dos distintos?', en: 'The bar has a red pole and a blue pole. What happens when two matching poles face each other? And two different ones?', pt: 'A barra tem um polo vermelho e um azul. O que acontece quando dois polos iguais ficam de frente? E dois diferentes?', fr: 'La barre a un pôle rouge et un pôle bleu. Que se passe-t-il quand deux pôles identiques se font face ? Et deux pôles différents ?', it: 'La barra ha un polo rosso e uno blu. Cosa succede quando due poli uguali si trovano di fronte? E due diversi?' },
    { es: 'Son tres problemas: llevar la luz al panel, llevar la corriente del panel al imán y acomodar la barra en el estante. El panel mira a la derecha: la luz le tiene que llegar desde ese lado.', en: 'There are three problems: getting light to the panel, getting the panel’s current to the magnet and setting the bar on the shelf. The panel faces right, so the light has to reach it from that side.', pt: 'São três problemas: levar a luz até o painel, levar a corrente do painel até o ímã e arrumar a barra na prateleira. O painel está virado para a direita: a luz tem que chegar por esse lado.', fr: 'Il y a trois problèmes : amener la lumière au panneau, amener le courant du panneau à l’aimant et placer la barre sur l’étagère. Le panneau est tourné vers la droite : la lumière doit arriver de ce côté.', it: 'I problemi sono tre: portare la luce al pannello, portare la corrente dal pannello alla calamita e sistemare la barra sulla mensola. Il pannello è rivolto a destra: la luce deve arrivare da quel lato.' },
  ],
  'w9-4': [
    { es: '¿Qué está tapando la luz de la linterna? ¿Se va a mover solo?', en: 'What is blocking the flashlight beam? Will it move on its own?', pt: 'O que está tapando a luz da lanterna? Ele vai se mover sozinho?', fr: 'Qu’est-ce qui bloque la lumière de la lampe de poche ? Est-ce que ça va bouger tout seul ?', it: 'Cosa copre la luce della torcia? Si muoverà da solo?' },
    { es: 'Sin gravedad nada se cae, y sin aire nada sopla. ¿Qué invento puede empujar aunque no haya aire?', en: 'Without gravity nothing falls, and without air nothing blows. Which invention can push even with no air?', pt: 'Sem gravidade nada cai, e sem ar nada sopra. Que invenção consegue empurrar mesmo sem ar?', fr: 'Sans gravité, rien ne tombe, et sans air, rien ne souffle. Quelle invention peut pousser même sans air ?', it: 'Senza gravità niente cade, e senz’aria niente soffia. Quale invenzione riesce a spingere anche senz’aria?' },
    { es: 'Pensá desde qué lado empujar el meteorito para que viaje hacia la canasta. Cuando la luz quede libre, ¿llega al panel o hay que desviarla?', en: 'Think about which side to push the meteorite from so it travels toward the basket. Once the beam is free, does it reach the panel or does it need turning?', pt: 'Pense de que lado empurrar o meteorito para ele viajar até a cesta. Quando a luz ficar livre, ela chega ao painel ou precisa ser desviada?', fr: 'Réfléchis : de quel côté faut-il pousser la météorite pour qu’elle aille vers le panier ? Une fois la lumière libérée, arrive-t-elle au panneau ou faut-il la dévier ?', it: 'Pensa da che parte spingere il meteorite perché vada verso il cesto. Quando la luce sarà libera, arriverà al pannello o bisognerà deviarla?' },
  ],
  'w9-5': [
    { es: 'Mirá el invento entero: ¿qué tiene que pasar primero, qué después y qué al final?', en: 'Look at the whole invention: what has to happen first, what next, and what last?', pt: 'Olhe a invenção inteira: o que tem que acontecer primeiro, o que depois e o que no final?', fr: 'Regarde toute l’invention : qu’est-ce qui doit se passer d’abord, ensuite et à la fin ?', it: 'Guarda l’invenzione intera: cosa deve succedere prima, cosa dopo e cosa alla fine?' },
    { es: 'En la Luna la gravedad es débil: lo que vuela sigue casi derecho. ¿Cómo harías que la lente baje justo sobre la canasta?', en: 'On the Moon gravity is weak: flying things keep going almost straight. How could you make the lens come down right over the basket?', pt: 'Na Lua a gravidade é fraca: o que voa continua quase reto. Como você faria a lente descer bem em cima da cesta?', fr: 'Sur la Lune, la gravité est faible : ce qui vole continue presque tout droit. Comment ferais-tu descendre la lentille juste au-dessus du panier ?', it: 'Sulla Luna la gravità è debole: quello che vola continua quasi dritto. Come faresti scendere la lente proprio sopra il cesto?' },
    { es: 'Una tabla inclinada sirve como un espejo para la lente: si rebota en ella, cambia de dirección. Probá cerca de la canasta, en el camino de la lente.', en: 'A tilted plank works like a mirror for the lens: when it bounces off, it changes direction. Try near the basket, in the lens’s path.', pt: 'Uma tábua inclinada funciona como um espelho para a lente: se ela quicar na tábua, muda de direção. Teste perto da cesta, no caminho da lente.', fr: 'Une planche inclinée sert de miroir pour la lentille : si elle rebondit dessus, elle change de direction. Essaie près du panier, sur le chemin de la lentille.', it: 'Un’asse inclinata fa da specchio per la lente: se ci rimbalza sopra, cambia direzione. Prova vicino al cesto, sul percorso della lente.' },
  ],
};
