import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// Extra levels for world 3 (ids w3-6 .. w3-8), using the newer mechanics.
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });

export const PLUS_W3_LEVELS: LevelData[] = [
  {
    id: 'w3-6', world: 3,
    title: { es: 'El molino de viento', en: 'The windmill' },
    intro: { es: '¡Piezas nuevas, {n}! El molino gira cuando le sopla viento, y el generador hace electricidad mientras gira: el cable ya la lleva a la cinta. Falta la correa: tocá el molino y después el generador para unirlos.', en: 'New parts, {n}! The windmill turns when wind blows on it, and the generator makes electricity while it spins: the cable already carries it to the conveyor. The belt is missing: tap the windmill and then the generator to join them.' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [
      { t: 'windmill', x: 560, y: 654, lock: true }, { t: 'generator', x: 820, y: 720, lock: true },
      { t: 'conveyor', x: 1000, y: 560, w: 240, lock: true }, { t: 'ball', x: 920, y: 525, lock: true },
      { t: 'cable', x: 842, y: 760, x2: 1000, y2: 564, lock: true }, { t: 'basket', x: 1190, y: 738, lock: true },
      S(1050, 525), S(1170, 620),
    ],
    inventory: { fan: 1, belt: 1, magnet: 1 },
    hint: { es: 'Poné el ventilador a la izquierda del molino, a la altura de las aspas, soplando hacia él. Después la correa: tocá el molino y luego el generador.', en: 'Put the fan to the left of the windmill, level with the blades, blowing at it. Then the belt: tap the windmill and then the generator.' },
    concept: {
      title: { es: 'Del viento a la electricidad', en: 'From wind to electricity' },
      text: { es: 'El aire que se mueve también empuja: el viento empuja las aspas y el molino gira. La correa le pasa ese giro al generador, que convierte el movimiento en electricidad. Los molinos gigantes que hay en el campo y en el mar hacen lo mismo para dar luz a ciudades enteras.', en: 'Moving air pushes too: the wind pushes the blades and the windmill turns. The belt passes that turning to the generator, which turns motion into electricity. The giant wind turbines in fields and at sea do the same to light up whole cities.' },
      home: { es: 'Hacé un molinete de papel con un alfiler y un sorbete. Soplalo de frente, de costado y desde lejos: ¿cuándo gira más rápido?', en: 'Make a paper pinwheel with a pin and a straw. Blow at it from the front, from the side and from far away: when does it spin fastest?' },
    },
    solution: [{ t: 'fan', x: 300, y: 640 }, { t: 'belt', x: 560, y: 654, x2: 820, y2: 720 }],
  },
  {
    id: 'w3-7', world: 3,
    title: { es: '¡Arreglá el invento! La luz de Pipa', en: 'Fix the invention! Pipa’s light' },
    intro: { es: 'Te presento a Pipa: esta pajarita vuela hasta una lámpara prendida, pero si le llega el viento de un ventilador se asusta y se la lleva el aire. El globo tendría que apretar el interruptor del techo… y falta una pieza.', en: 'Meet Pipa: this little bird flies to a lit lamp, but if a fan’s wind reaches her she gets scared and the air carries her off. The balloon should press the switch on the ceiling… and a part is missing.' },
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
    hint: { es: 'Poné el ventilador arriba a la izquierda del globo, a la altura del techo, soplando hacia la derecha: empuja el globo hasta el interruptor y no le llega a Pipa.', en: 'Put the fan up to the left of the balloon, level with the ceiling, blowing right: it pushes the balloon to the switch and doesn’t reach Pipa.' },
    concept: {
      title: { es: 'El viento empuja más a lo liviano', en: 'Wind pushes light things more' },
      text: { es: 'El ventilador empuja el aire, y el aire empuja lo que encuentra. Al globo, que es livianito, lo mueve enseguida; a una bola de acero casi no la movería. Con la misma fuerza, lo que tiene menos masa acelera más.', en: 'The fan pushes the air, and the air pushes whatever it meets. The light balloon moves right away; a steel ball would barely budge. With the same force, whatever has less mass speeds up more.' },
      home: { es: 'Poné en la mesa una pelotita de papel y una goma de borrar. Soplá las dos con la misma fuerza: ¿cuál se va más lejos?', en: 'Put a paper ball and an eraser on the table. Blow on both with the same strength: which one goes farther?' },
    },
    solution: [{ t: 'fan', x: 200, y: 250 }],
  },
  {
    id: 'w3-8', world: 3,
    title: { es: 'Fiesta sin tocar', en: 'A party without touching' },
    intro: { es: 'La bola de acero cuelga quieta de una soga. Si empuja la palanca del interruptor, la pila manda corriente… pero falta el cable hasta el cañón de confeti: tocá el interruptor y después el cañón. ¿Y quién mueve la bola sin tocarla?', en: 'The steel ball hangs still from a cord. If it pushes the switch’s lever, the battery sends current… but the cable to the confetti cannon is missing: tap the switch and then the cannon. And who will move the ball without touching it?' },
    goals: [{ type: 'fireConfetti' }, { type: 'ringBell' }],
    parts: [
      { t: 'plank', x: 500, y: 191, w: 240, lock: true }, { t: 'steelball', x: 500, y: 400, lock: true },
      { t: 'cord', x: 500, y: 400, x2: 500, y2: 200, lock: true },
      { t: 'switch', x: 626, y: 400, a: 270, lock: true }, { t: 'battery', x: 760, y: 755, lock: true },
      { t: 'cable', x: 788, y: 755, x2: 632, y2: 400, lock: true },
      { t: 'cannon', x: 980, y: 730, lock: true }, { t: 'bell', x: 1170, y: 545, lock: true },
      S(560, 400), S(1090, 625),
    ],
    inventory: { magnet: 1, cable: 1, fan: 1 },
    hint: { es: 'Poné el imán a la derecha del interruptor, a la altura de la bola: la va a atraer contra la palanca. Después uní con el cable el interruptor y el cañón.', en: 'Put the magnet to the right of the switch, level with the ball: it will pull it against the lever. Then join the switch and the cannon with the cable.' },
    concept: {
      title: { es: 'Fuerzas a distancia', en: 'Forces at a distance' },
      text: { es: 'El imán tira de la bola de acero sin tocarla, aunque haya aire (¡o un interruptor!) en el medio. La bola empuja la palanca, el circuito se cierra y la corriente viaja por los cables hasta el cañón. El viento del ventilador, en cambio, casi no mueve algo tan pesado.', en: 'The magnet pulls the steel ball without touching it, even with air (or a switch!) in between. The ball pushes the lever, the circuit closes and the current travels along the cables to the cannon. A fan’s wind, on the other hand, can barely move something so heavy.' },
      home: { es: 'Colgá un clip de un hilo y acercale un imán despacito, sin tocarlo. ¿Desde qué distancia empieza a moverse?', en: 'Hang a paper clip from a thread and slowly bring a magnet close without touching it. From how far away does it start to move?' },
    },
    solution: [{ t: 'magnet', x: 700, y: 400 }, { t: 'cable', x: 632, y: 400, x2: 980, y2: 760 }],
  },
];

export const PLUS_W3_BRIEFS: Record<string, Brief> = {};
export const PLUS_W3_CLUES: Record<string, [LStr, LStr, LStr]> = {};
