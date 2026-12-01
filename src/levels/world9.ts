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
    title: { es: 'Escalera de luz', en: 'Light staircase', pt: 'Escada de luz' },
    intro: {
      es: 'Para seguir buscando la Lente Estelar hay que despertar la cúpula, {n}: la luz tiene que llegar al panel solar… ¡que está arriba de la columna!',
      en: 'To keep looking for the Star Lens we have to wake up the dome, {n}: the light has to reach the solar panel… and it’s on top of the pillar!',
      pt: 'Para continuar procurando a Lente Estelar, precisamos acordar a cúpula, {n}: a luz tem que chegar ao painel solar… que está em cima da coluna!',
    },
    goals: [{ type: 'lampOn' }, { type: 'inBasket', target: 'steelball' }],
    parts: [
      { t: 'flashlight', x: 100, y: 700, lock: true },
      { t: 'wall', x: 640, y: 552, w: 440, a: 90, lock: true },
      { t: 'solar', x: 640, y: 320, lock: true },
      { t: 'plank', x: 1100, y: 560, w: 160, lock: true }, { t: 'steelball', x: 1100, y: 531 },
      { t: 'magnet', x: 870, y: 744, off: true, lock: true }, { ...B, x: 980, y: 740 },
      { t: 'lamp', x: 1220, y: 732, lock: true },
      S(1060, 545), S(958, 660),
    ],
    inventory: { mirror: 3 },
    hint: {
      es: 'Usá los tres espejos como una escalera: uno sube el rayo, otro lo lleva por encima de la columna y el último lo baja hasta el panel. El panel prende el imán eléctrico, que atrae la bola de acero.',
      en: 'Use the three mirrors like a staircase: one sends the beam up, another carries it over the pillar and the last one drops it onto the panel. The panel switches on the electric magnet, which pulls the steel ball.',
      pt: 'Use os três espelhos como uma escada: um sobe o raio, outro leva o raio por cima da coluna e o último desce até o painel. O painel liga o ímã elétrico, que atrai a bola de aço.',
    },
    concept: {
      title: { es: 'La luz se vuelve fuerza', en: 'Light becomes a force', pt: 'A luz vira força' },
      text: {
        es: 'La luz rebotó en cada espejo con el mismo ángulo con que llegó. El panel solar la convirtió en electricidad y la electricidad prendió un electroimán: un imán que funciona solo cuando le pasa corriente. ¡La luz terminó moviendo una bola de acero!',
        en: 'The light bounced off each mirror at the same angle it arrived. The solar panel turned it into electricity, and the electricity switched on an electromagnet: a magnet that only works while current flows through it. Light ended up moving a steel ball!',
        pt: 'A luz bateu em cada espelho e voltou com o mesmo ângulo com que chegou. O painel solar a transformou em eletricidade, e a eletricidade ligou um eletroímã: um ímã que só funciona quando passa corrente por ele. A luz acabou movendo uma bola de aço!',
      },
      home: {
        es: 'De noche, con una linterna y un espejo de mano, intentá que la luz llegue al techo y después a la puerta. ¿Cómo tenés que inclinar el espejo cada vez?',
        en: 'At night, with a flashlight and a hand mirror, try to make the light reach the ceiling and then the door. How do you have to tilt the mirror each time?',
        pt: 'À noite, com uma lanterna e um espelho de mão, tente fazer a luz chegar ao teto e depois à porta. Como você tem que inclinar o espelho a cada vez?',
      },
    },
    solution: [{ t: 'mirror', x: 400, y: 700, a: 315 }, { t: 'mirror', x: 400, y: 150, a: 315 }, { t: 'mirror', x: 640, y: 150, a: 45 }],
  },
  {
    id: 'w9-2', world: 9, air: 0,
    title: { es: 'La cámara de vacío', en: 'The vacuum chamber', pt: 'A câmara de vácuo' },
    intro: {
      es: '¡Llegamos al Observatorio, {n}! Hace mucho, acá la gente miraba las estrellas para saber la hora, y en algún lugar está escondida la Lente Estelar. En esta primera cámara sacaron todo el aire. La pluma espera sobre una cinta apagada y hay un ventilador listo para soplarla… ¿la va a desviar? Llevá la luz al panel solar y descubrilo.',
      en: 'We made it to the Observatory, {n}! Long ago, people here watched the stars to tell the time, and somewhere the Star Lens is hidden. In this first chamber all the air has been pumped out. The feather waits on a switched-off belt and there’s a fan ready to blow it… will it push it off course? Get the light to the solar panel and find out.',
      pt: 'Chegamos ao Observatório, {n}! Há muito tempo, as pessoas olhavam as estrelas daqui para saber a hora, e em algum lugar está escondida a Lente Estelar. Nesta primeira câmara tiraram todo o ar. A pena espera numa esteira desligada e tem um ventilador pronto para soprar… será que ele vai desviar a pena? Leve a luz até o painel solar e descubra.',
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
    },
    concept: {
      title: { es: 'Sin aire no hay viento', en: 'No air, no wind', pt: 'Sem ar não tem vento' },
      text: {
        es: 'El ventilador empuja el aire, y el aire empuja las cosas. En el vacío no hay aire que mover, así que el ventilador gira sin empujar nada y la pluma cae igual que una piedra. La luz, en cambio, no necesita aire: viaja por el vacío, como la luz del Sol que cruza el espacio.',
        en: 'A fan pushes air, and air pushes things. In a vacuum there’s no air to move, so the fan spins without pushing anything and the feather falls just like a stone. Light, on the other hand, doesn’t need air: it travels through a vacuum, like sunlight crossing space.',
        pt: 'O ventilador empurra o ar, e o ar empurra as coisas. No vácuo não tem ar para mover, então o ventilador gira sem empurrar nada e a pena cai igualzinho a uma pedra. Já a luz não precisa de ar: ela viaja pelo vácuo, como a luz do Sol que atravessa o espaço.',
      },
      home: {
        es: 'Soltá un papelito delante de un ventilador y después lejos de él. ¿Cómo cae cada vez? Ahora imaginá cómo caería si no hubiera nada de aire.',
        en: 'Drop a scrap of paper in front of a fan and then far from it. How does it fall each time? Now imagine how it would fall with no air at all.',
        pt: 'Solte um papelzinho na frente de um ventilador e depois longe dele. Como ele cai cada vez? Agora imagine como ele cairia se não houvesse nada de ar.',
      },
    },
    solution: [{ t: 'mirror', x: 1100, y: 120, a: 315 }, { t: 'mirror', x: 1100, y: 640, a: 315 }],
  },
  {
    id: 'w9-3', world: 9,
    title: { es: 'Polos en la cúpula', en: 'Poles in the dome', pt: 'Polos na cúpula' },
    intro: {
      es: 'El panel solar de la cúpula ya tiene su cable a la lámpara, pero el imán eléctrico quedó desenchufado. Poné el imán de barra en el estante para que, cuando el imán se prenda, la barra salga disparada contra la campana. ¡Fijate bien qué polo queda de cada lado!',
      en: 'The dome’s solar panel is already wired to the lamp, but the electric magnet got unplugged. Put the bar magnet on the shelf so that, when the magnet switches on, the bar shoots off into the bell. Pay attention to which pole ends up on each side!',
      pt: 'O painel solar da cúpula já tem seu fio ligado à lâmpada, mas o ímã elétrico ficou desconectado. Coloque o ímã de barra na prateleira para que, quando o ímã ligar, a barra saia disparada contra o sino. Preste atenção em qual polo fica de cada lado!',
    },
    goals: [{ type: 'ringBell' }, { type: 'lampOn' }],
    parts: [
      { t: 'flashlight', x: 100, y: 100, lock: true },
      r3.mag,
      { t: 'plank', x: 600, y: 530, w: 320, lock: true },
      { t: 'bell', x: 990, y: 640, lock: true }, { t: 'wall', x: 1040, y: 620, w: 240, a: 90, lock: true },
      r3.solar, r3.lamp, wire(r3.solar, r3.lamp),
      S(700, 509), S(900, 570),
    ],
    inventory: { barmagnet: 1, mirror: 2, cable: 1, steelball: 1 },
    hint: {
      es: 'Poné la barra en el estante, cerca del imán eléctrico, con el polo igual mirando hacia él (si se pega, dala vuelta). Un espejo arriba a la derecha baja la luz y otro la manda hacia la izquierda, al panel. Y un cable del panel solar al imán eléctrico.',
      en: 'Put the bar on the shelf, close to the electric magnet, with the matching pole facing it (if it sticks, flip it). One mirror at the top right sends the light down and another sends it left, to the panel. And a cable from the solar panel to the electric magnet.',
      pt: 'Coloque a barra na prateleira, perto do ímã elétrico, com o polo igual virado para ele (se grudar, vire a barra). Um espelho lá em cima à direita desce a luz e outro manda a luz para a esquerda, até o painel. E um fio do painel solar até o ímã elétrico.',
    },
    concept: {
      title: { es: 'Electroimanes y polos', en: 'Electromagnets and poles', pt: 'Eletroímãs e polos' },
      text: {
        es: 'Un electroimán se prende y se apaga con electricidad, pero tiene polos como cualquier imán. Si enfrenta a la barra con el polo igual, la empuja y la barra vuela hasta la campana; si la enfrenta con el polo distinto, la atrae. Las grúas de los desarmaderos usan electroimanes gigantes para levantar autos y soltarlos.',
        en: 'An electromagnet switches on and off with electricity, but it has poles like any magnet. If it faces the bar with the same pole, it pushes it and the bar flies into the bell; with the opposite pole, it pulls it. Scrapyard cranes use giant electromagnets to lift cars and drop them.',
        pt: 'Um eletroímã liga e desliga com eletricidade, mas tem polos como qualquer ímã. Se ele fica de frente para a barra com o polo igual, empurra a barra e ela voa até o sino; se fica com o polo diferente, atrai a barra. Os guindastes dos ferros-velhos usam eletroímãs gigantes para levantar carros e soltá-los.',
      },
      home: {
        es: 'Con dos imanes, dejá uno sobre la mesa y tratá de empujarlo con el otro sin tocarlo. ¿De qué lado tenés que acercarlo para que se escape?',
        en: 'With two magnets, leave one on the table and try to push it with the other without touching it. Which side do you have to bring close to make it run away?',
        pt: 'Com dois ímãs, deixe um em cima da mesa e tente empurrá-lo com o outro sem encostar. De que lado você tem que aproximar o ímã para o outro fugir?',
      },
    },
    solution: [{ t: 'barmagnet', x: 480, y: 509, f: true }, { t: 'mirror', x: 1150, y: 100, a: 45 }, { t: 'mirror', x: 1150, y: 300, a: 315 }, wire(r3.solar, r3.mag, false)],
  },
  {
    id: 'w9-4', world: 9, gravity: 0, air: 0,
    title: { es: 'El meteorito flotante', en: 'The floating meteorite', pt: 'O meteorito flutuante' },
    intro: {
      es: '¡Subimos a la estación espacial{n,}! Acá no hay gravedad ni aire: las cosas flotan quietas. Un meteorito de hierro tapa la luz de la linterna… ¿cómo lo mandás a la canasta?',
      en: 'We’re up on the space station{n,}! There’s no gravity and no air here: things just float in place. An iron meteorite is blocking the flashlight’s beam… how will you send it into the basket?',
      pt: 'Subimos para a estação espacial{n,}! Aqui não tem gravidade nem ar: as coisas flutuam paradas. Um meteorito de ferro está tapando a luz da lanterna… como você vai mandá-lo para a cesta?',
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
    },
    concept: {
      title: { es: 'Acción, reacción e inercia', en: 'Action, reaction and inertia', pt: 'Ação, reação e inércia' },
      text: {
        es: 'El cohete tira gas para atrás y el gas lo empuja para adelante: por eso funciona en el espacio, donde no hay aire. Y como allá nada frena, lo que empujás sigue moviéndose derecho hasta chocar con algo. Eso es la inercia.',
        en: 'A rocket throws gas backward and the gas pushes it forward: that’s why it works in space, where there’s no air. And since nothing slows things down up there, whatever you push keeps moving straight until it hits something. That’s inertia.',
        pt: 'O foguete joga gás para trás e o gás empurra o foguete para a frente: por isso ele funciona no espaço, onde não tem ar. E como lá nada freia, o que você empurra continua se movendo reto até bater em alguma coisa. Isso é a inércia.',
      },
      home: {
        es: 'Inflá un globo, no lo ates y soltalo en un lugar abierto: el aire sale para un lado y el globo sale disparado para el otro. ¡Es un cohete casero!',
        en: 'Blow up a balloon, don’t tie it, and let it go somewhere open: the air rushes out one way and the balloon zooms off the other way. It’s a homemade rocket!',
        pt: 'Encha um balão, não amarre e solte num lugar aberto: o ar sai para um lado e o balão sai disparado para o outro. É um foguete caseiro!',
      },
    },
    solution: [{ t: 'rocket', x: 640, y: 230, a: 180 }, { t: 'mirror', x: 1150, y: 300, a: 315 }, { t: 'mirror', x: 1150, y: 80, a: 45 }],
  },
  {
    id: 'w9-5', world: 9, gravity: 0.17, air: 0,
    title: { es: 'La Lente Estelar', en: 'The Star Lens', pt: 'A Lente Estelar' },
    intro: {
      es: '¡Encontramos la Lente Estelar, {n}! Está en la Luna, en la punta del estante. Viaja guardada en la pelota: hay que llevarla al telescopio (la canasta) y encender la cúpula. Acordate: en la Luna no hay aire y todo pesa muy poquito.',
      en: 'We found the Star Lens, {n}! It’s on the Moon, at the end of the shelf. It travels inside the ball: we have to get it into the telescope (the basket) and light up the dome. Remember: the Moon has no air and everything weighs very little.',
      pt: 'Encontramos a Lente Estelar, {n}! Ela está na Lua, na ponta da prateleira. Ela viaja guardada dentro da bola: precisamos levá-la até o telescópio (a cesta) e acender a cúpula. Lembre: na Lua não tem ar e tudo pesa bem pouquinho.',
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
    },
    concept: {
      title: { es: 'Un invento de luz, imanes y Luna', en: 'An invention of light, magnets and Moon', pt: 'Uma invenção de luz, ímãs e Lua' },
      text: {
        es: 'La luz se volvió electricidad, la electricidad prendió el electroimán, el imán empujó la barra y la barra le pasó su movimiento a la lente. Como la gravedad de la Luna es débil, la lente vuela casi en línea recta y hubo que desviarla con un rebote. ¡Con espejos y estrellas, el Observatorio vuelve a funcionar!',
        en: 'Light became electricity, electricity switched on the electromagnet, the magnet pushed the bar and the bar passed its motion on to the lens. Since the Moon’s gravity is weak, the lens flies almost in a straight line, so you had to redirect it with a bounce. With mirrors and stars, the Observatory works again!',
        pt: 'A luz virou eletricidade, a eletricidade ligou o eletroímã, o ímã empurrou a barra e a barra passou seu movimento para a lente. Como a gravidade da Lua é fraca, a lente voa quase em linha reta e foi preciso desviá-la com um quique. Com espelhos e estrelas, o Observatório volta a funcionar!',
      },
      home: {
        es: 'Poné una moneda quieta sobre la mesa y hacé deslizar otra para que la choque de frente. ¿Qué pasa con cada una? Así pasa el movimiento de una cosa a otra.',
        en: 'Leave a coin on the table and slide another one so it hits it head-on. What happens to each one? That’s how motion passes from one thing to another.',
        pt: 'Deixe uma moeda parada em cima da mesa e faça outra deslizar para bater nela de frente. O que acontece com cada uma? É assim que o movimento passa de uma coisa para outra.',
      },
    },
    solution: [{ t: 'barmagnet', x: 300, y: 609, f: true }, { t: 'mirror', x: 900, y: 120, a: 45 }, { t: 'mirror', x: 900, y: 400, a: 45 }, { t: 'plank', x: 990, y: 560, a: 45, w: 160 }],
  },
];

export const WORLD9_BRIEFS: Record<string, Brief> = {
  'w9-1': {
    idea: { es: 'La luz rebota en cada espejo con el mismo ángulo con que llega. Con varios espejos la podés llevar por cualquier camino.', en: 'Light bounces off each mirror at the same angle it arrives. With several mirrors you can send it along any path.', pt: 'A luz bate em cada espelho e volta com o mesmo ângulo com que chega. Com vários espelhos, você pode levá-la por qualquer caminho.' },
    ask: { es: 'Si un espejo manda la luz para arriba, ¿cómo tiene que estar inclinado el siguiente para mandarla hacia un costado?', en: 'If one mirror sends the light upward, how should the next one be tilted to send it sideways?', pt: 'Se um espelho manda a luz para cima, como o próximo tem que estar inclinado para mandá-la para o lado?' },
    fact: { es: 'Los telescopios más grandes usan espejos en vez de lentes. El del telescopio espacial James Webb mide más de 6 metros y está hecho de 18 piezas cubiertas de oro.', en: 'The biggest telescopes use mirrors instead of lenses. The James Webb Space Telescope’s mirror is over 6 meters wide and made of 18 gold-coated pieces.', pt: 'Os maiores telescópios usam espelhos em vez de lentes. O do telescópio espacial James Webb mede mais de 6 metros e é feito de 18 peças cobertas de ouro.' },
    diff: 4,
  },
  'w9-2': {
    idea: { es: 'La luz cruza el vacío sin problema, pero sin aire no hay viento: la pluma cae como una piedra.', en: 'Light crosses a vacuum just fine, but without air there’s no wind: the feather falls like a stone.', pt: 'A luz atravessa o vácuo sem problema, mas sem ar não tem vento: a pena cai como uma pedra.' },
    ask: { es: 'Cuando se prenda el ventilador, ¿va a desviar a la pluma? ¿Por qué?', en: 'When the fan switches on, will it blow the feather off course? Why?', pt: 'Quando o ventilador ligar, ele vai desviar a pena? Por quê?' },
    fact: { es: 'La luz del Sol tarda unos 8 minutos en cruzar el espacio vacío hasta la Tierra. Y en el espacio no se escucha nada: ¡el sonido sí necesita aire para viajar!', en: 'Sunlight takes about 8 minutes to cross empty space to Earth. And in space you can’t hear anything: sound does need air to travel!', pt: 'A luz do Sol leva uns 8 minutos para atravessar o espaço vazio até a Terra. E no espaço não se ouve nada: o som precisa de ar para viajar!' },
    diff: 4,
  },
  'w9-3': {
    idea: { es: 'Polos iguales se empujan y polos distintos se atraen. Lo que importa es qué polo mira hacia el otro imán.', en: 'Like poles push apart and opposite poles attract. What matters is which pole faces the other magnet.', pt: 'Polos iguais se empurram e polos diferentes se atraem. O que importa é qual polo está virado para o outro ímã.' },
    ask: { es: 'Si el imán eléctrico atrae a la barra en vez de empujarla, ¿qué tendrías que cambiar?', en: 'If the electric magnet pulls the bar instead of pushing it, what would you need to change?', pt: 'Se o ímã elétrico atrair a barra em vez de empurrá-la, o que você teria que mudar?' },
    fact: { es: 'La Tierra es un imán gigante: por eso la aguja de una brújula apunta al norte. Hace siglos, los navegantes usaban la brújula y las estrellas para no perderse en el mar.', en: 'Earth is a giant magnet: that’s why a compass needle points north. Centuries ago, sailors used compasses and the stars to find their way at sea.', pt: 'A Terra é um ímã gigante: por isso a agulha da bússola aponta para o norte. Séculos atrás, os navegadores usavam a bússola e as estrelas para não se perder no mar.' },
    diff: 5,
  },
  'w9-4': {
    idea: { es: 'En el espacio nada se cae: lo que está quieto sigue quieto hasta que algo lo empuja, y lo que se mueve sigue de largo.', en: 'In space nothing falls: what is still stays still until something pushes it, and what moves keeps on going.', pt: 'No espaço nada cai: o que está parado continua parado até alguma coisa empurrar, e o que se move continua indo em frente.' },
    ask: { es: 'Si soltás un meteorito en el espacio, ¿se cae, sube o se queda quieto? ¿Y un ventilador lo podría soplar?', en: 'If you let go of a meteorite in space, does it fall, rise or stay put? And could a fan blow it?', pt: 'Se você soltar um meteorito no espaço, ele cai, sobe ou fica parado? E um ventilador conseguiria soprá-lo?' },
    fact: { es: 'Las sondas Voyager salieron de la Tierra en 1977 y siguen viajando casi sin usar sus motores, porque en el espacio nada las frena. ¡Ya están mucho más lejos que todos los planetas!', en: 'The Voyager probes left Earth in 1977 and keep traveling almost without using their engines, because nothing slows them down in space. They’re already far beyond all the planets!', pt: 'As sondas Voyager saíram da Terra em 1977 e continuam viajando quase sem usar os motores, porque no espaço nada as freia. Elas já estão muito mais longe que todos os planetas!' },
    diff: 5,
  },
  'w9-5': {
    idea: { es: 'En la Luna todo pesa seis veces menos: lo que sale volando tarda muchísimo en bajar.', en: 'On the Moon everything weighs about six times less: whatever flies off takes ages to come down.', pt: 'Na Lua tudo pesa seis vezes menos: o que sai voando demora muitíssimo para descer.' },
    ask: { es: 'Si la lente sale disparada del estante, ¿va a caer en la canasta como en la Tierra o va a seguir de largo?', en: 'If the lens shoots off the shelf, will it drop into the basket like on Earth, or keep flying past it?', pt: 'Se a lente sair disparada da prateleira, ela vai cair na cesta como na Terra ou vai passar direto?' },
    fact: { es: 'Los astronautas del Apolo dejaron espejos en la Luna. Desde la Tierra les mandan rayos láser que rebotan y vuelven: así se sabe que la Luna está a unos 384.000 km… ¡y que se aleja casi 4 cm por año!', en: 'Apollo astronauts left mirrors on the Moon. Lasers fired from Earth bounce off them and come back: that’s how we know the Moon is about 384,000 km away… and drifting away almost 4 cm a year!', pt: 'Os astronautas da Apollo deixaram espelhos na Lua. Da Terra, mandam raios laser que batem neles e voltam: é assim que sabemos que a Lua está a uns 384.000 km… e que se afasta quase 4 cm por ano!' },
    diff: 5,
  },
};

/** three thinking clues per level, from general to specific; never the solution */
export const WORLD9_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w9-1': [
    { es: '¿Dónde termina ahora el rayo de la linterna? ¿Y hacia dónde mira el panel solar?', en: 'Where does the flashlight beam end right now? And which way is the solar panel facing?', pt: 'Onde termina agora o raio da lanterna? E para onde o painel solar está virado?' },
    { es: 'La luz viaja en línea recta y cada espejo le cambia la dirección una vez. ¿Cuántos cambios de dirección necesita para llegar?', en: 'Light travels in straight lines and each mirror changes its direction once. How many turns does it need to get there?', pt: 'A luz viaja em linha reta e cada espelho muda a direção dela uma vez. Quantas mudanças de direção ela precisa para chegar?' },
    { es: 'El panel mira para arriba, así que la luz le tiene que caer desde arriba. Primero hacé que el rayo pase por encima de la columna.', en: 'The panel faces up, so the light has to fall onto it from above. First get the beam over the top of the pillar.', pt: 'O painel está virado para cima, então a luz tem que cair nele de cima. Primeiro faça o raio passar por cima da coluna.' },
  ],
  'w9-2': [
    { es: '¿Qué cosas del tablero se prenden cuando la luz toca el panel solar?', en: 'Which things on the board switch on when the light hits the solar panel?', pt: 'Quais coisas do tabuleiro ligam quando a luz toca o painel solar?' },
    { es: 'En esta cámara no hay aire. ¿Qué necesita un ventilador para empujar algo? ¿Y la luz, necesita aire?', en: 'There’s no air in this chamber. What does a fan need to push something? And does light need air?', pt: 'Nesta câmara não tem ar. Do que um ventilador precisa para empurrar alguma coisa? E a luz, precisa de ar?' },
    { es: 'El rayo sale hacia la izquierda y choca contra la pared. Desvialo antes de la pared y buscá un camino libre hasta el panel.', en: 'The beam heads left and hits the wall. Turn it before the wall and find a clear path to the panel.', pt: 'O raio sai para a esquerda e bate na parede. Desvie o raio antes da parede e procure um caminho livre até o painel.' },
  ],
  'w9-3': [
    { es: 'Cuando el imán eléctrico se prenda, ¿la barra se va a acercar o se va a alejar?', en: 'When the electric magnet switches on, will the bar move closer or farther away?', pt: 'Quando o ímã elétrico ligar, a barra vai se aproximar ou se afastar?' },
    { es: 'La barra tiene un polo rojo y uno azul. ¿Qué pasa cuando se enfrentan dos polos iguales? ¿Y dos distintos?', en: 'The bar has a red pole and a blue pole. What happens when two matching poles face each other? And two different ones?', pt: 'A barra tem um polo vermelho e um azul. O que acontece quando dois polos iguais ficam de frente? E dois diferentes?' },
    { es: 'Son tres problemas: llevar la luz al panel, llevar la corriente del panel al imán y acomodar la barra en el estante. El panel mira a la derecha: la luz le tiene que llegar desde ese lado.', en: 'There are three problems: getting light to the panel, getting the panel’s current to the magnet and setting the bar on the shelf. The panel faces right, so the light has to reach it from that side.', pt: 'São três problemas: levar a luz até o painel, levar a corrente do painel até o ímã e arrumar a barra na prateleira. O painel está virado para a direita: a luz tem que chegar por esse lado.' },
  ],
  'w9-4': [
    { es: '¿Qué está tapando la luz de la linterna? ¿Se va a mover solo?', en: 'What is blocking the flashlight beam? Will it move on its own?', pt: 'O que está tapando a luz da lanterna? Ele vai se mover sozinho?' },
    { es: 'Sin gravedad nada se cae, y sin aire nada sopla. ¿Qué invento puede empujar aunque no haya aire?', en: 'Without gravity nothing falls, and without air nothing blows. Which invention can push even with no air?', pt: 'Sem gravidade nada cai, e sem ar nada sopra. Que invenção consegue empurrar mesmo sem ar?' },
    { es: 'Pensá desde qué lado empujar el meteorito para que viaje hacia la canasta. Cuando la luz quede libre, ¿llega al panel o hay que desviarla?', en: 'Think about which side to push the meteorite from so it travels toward the basket. Once the beam is free, does it reach the panel or does it need turning?', pt: 'Pense de que lado empurrar o meteorito para ele viajar até a cesta. Quando a luz ficar livre, ela chega ao painel ou precisa ser desviada?' },
  ],
  'w9-5': [
    { es: 'Mirá el invento entero: ¿qué tiene que pasar primero, qué después y qué al final?', en: 'Look at the whole invention: what has to happen first, what next, and what last?', pt: 'Olhe a invenção inteira: o que tem que acontecer primeiro, o que depois e o que no final?' },
    { es: 'En la Luna la gravedad es débil: lo que vuela sigue casi derecho. ¿Cómo harías que la lente baje justo sobre la canasta?', en: 'On the Moon gravity is weak: flying things keep going almost straight. How could you make the lens come down right over the basket?', pt: 'Na Lua a gravidade é fraca: o que voa continua quase reto. Como você faria a lente descer bem em cima da cesta?' },
    { es: 'Una tabla inclinada sirve como un espejo para la lente: si rebota en ella, cambia de dirección. Probá cerca de la canasta, en el camino de la lente.', en: 'A tilted plank works like a mirror for the lens: when it bounces off, it changes direction. Try near the basket, in the lens’s path.', pt: 'Uma tábua inclinada funciona como um espelho para a lente: se ela quicar na tábua, muda de direção. Teste perto da cesta, no caminho da lente.' },
  ],
};
