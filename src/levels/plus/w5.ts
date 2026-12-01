import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// Extra levels for world 5 (ids w5-6 .. w5-8), using the newer mechanics.
// The fair: a pendulum on a tied cord, a cord over a wheel (pulley) and Rulo driving the lights.

const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });

export const PLUS_W5_LEVELS: LevelData[] = [
  {
    id: 'w5-6', world: 5,
    title: { es: 'La campana del péndulo', en: 'The pendulum bell', pt: 'O sino do pêndulo' },
    intro: {
      es: '¡Que suene la campana de la feria, {n}! Si soltás la pelota sola, cae derecho. Con una soga podés atar dos cosas: arrastrá la soga hasta la pelota y después tocá la viga de arriba.',
      en: 'Let’s ring the fair’s bell, {n}! If you let the ball go on its own, it falls straight down. A cord ties two things together: drag the cord onto the ball, then tap the beam above.',
      pt: 'Vamos fazer o sino do parque tocar, {n}! Se você soltar a bola sozinha, ela cai reto. Com uma corda você pode amarrar duas coisas: arraste a corda até a bola e depois toque na viga lá de cima.',
    },
    goals: [{ type: 'ringBell' }],
    parts: [
      { t: 'plank', x: 500, y: 140, w: 480, lock: true },
      { t: 'plank', x: 610, y: 331, w: 80, lock: true },
      { t: 'bell', x: 610, y: 380, lock: true },
      S(230, 380), S(420, 440),
    ],
    inventory: { ball: 1, cord: 1, balloon: 1, scissors: 1 },
    hint: {
      es: 'Poné la pelota a la izquierda, lejos de la viga y a su misma altura. Atala con la soga a la viga: al caer va a hamacarse hasta la campana.',
      en: 'Put the ball on the left, away from the beam and at the same height. Tie it to the beam with the cord: as it falls it will swing over to the bell.',
      pt: 'Coloque a bola à esquerda, longe da viga e na mesma altura dela. Amarre a bola na viga com a corda: quando cair, ela vai balançar até o sino.',
    },
    concept: {
      title: { es: 'El péndulo', en: 'The pendulum', pt: 'O pêndulo' },
      text: {
        es: 'La soga no deja que la pelota caiga derecho: la obliga a moverse en un arco. Al bajar, la altura se convierte en velocidad, y abajo de todo va más rápido que nunca. ¡Por eso golpea fuerte la campana!',
        en: 'The cord won’t let the ball fall straight down: it makes it move along an arc. As it drops, height turns into speed, and at the very bottom it is at its fastest. That’s why it hits the bell hard!',
        pt: 'A corda não deixa a bola cair reto: obriga a bola a se mover num arco. Descendo, a altura vira velocidade, e lá embaixo ela está mais rápida do que nunca. Por isso bate forte no sino!',
      },
      home: {
        es: 'Atá una goma de borrar a un hilo, sostené la punta y soltá la goma desde un costado. ¿Dónde va más rápido? Probá con un hilo más corto.',
        en: 'Tie an eraser to a string, hold the end and let the eraser go from one side. Where is it fastest? Try a shorter string.',
        pt: 'Amarre uma borracha num barbante, segure a ponta e solte a borracha de um lado. Onde ela vai mais rápido? Teste com um barbante mais curto.',
      },
    },
    solution: [{ t: 'ball', x: 140, y: 170 }, { t: 'cord', x: 140, y: 170, x2: 420, y2: 147 }],
  },
  {
    id: 'w5-7', world: 5,
    title: { es: 'El montacargas de la feria', en: 'The fair’s cargo elevator', pt: 'O elevador de carga do parque' },
    intro: {
      es: 'La caja tiene que subir hasta la zona de estrellas, pero es pesada. Una soga puede pasar por arriba de una rueda, como una polea: arrastrá la soga hasta la caja, tocá la rueda y después tocá lo que va a colgar del otro lado.',
      en: 'The crate has to go up to the star zone, but it’s heavy. A cord can run over a wheel, like a pulley: drag the cord onto the crate, tap the wheel, then tap whatever will hang on the other side.',
      pt: 'A caixa tem que subir até a zona das estrelas, mas é pesada. Uma corda pode passar por cima de uma roda, como uma polia: arraste a corda até a caixa, toque na roda e depois toque no que vai ficar pendurado do outro lado.',
    },
    goals: [{ type: 'reachZone', target: 'crate' }, { type: 'fireConfetti' }],
    parts: [
      { t: 'wheel', x: 640, y: 180, w: 40, lock: true },
      { t: 'crate', x: 600, y: 744, lock: true },
      { t: 'zone', x: 600, y: 372, w: 160, lock: true },
      { t: 'button', x: 680, y: 758, lock: true },
      { t: 'cannon', x: 1000, y: 730, lock: true },
      S(600, 560), S(680, 600),
    ],
    inventory: { steelball: 1, cord: 1, ball: 1, balloon: 1 },
    hint: {
      es: 'Poné la bola de acero a la derecha de la rueda, encima del botón. Atá la soga a la caja, pasala por la rueda y atala a la bola: la bola pesa más, baja, aprieta el botón y sube la caja.',
      en: 'Put the steel ball to the right of the wheel, above the button. Tie the cord to the crate, run it over the wheel and tie it to the ball: the ball is heavier, so it goes down, presses the button and lifts the crate.',
      pt: 'Coloque a bola de aço à direita da roda, em cima do botão. Amarre a corda na caixa, passe pela roda e amarre na bola: a bola pesa mais, desce, aperta o botão e faz a caixa subir.',
    },
    concept: {
      title: { es: 'La polea y el contrapeso', en: 'The pulley and the counterweight', pt: 'A polia e o contrapeso' },
      text: {
        es: 'La soga une los dos lados: lo que baja de un lado sube del otro. Gana el lado más pesado. La bola de acero pesa más que la caja, así que baja y la caja sube. ¡Los ascensores usan un contrapeso así para subir con menos esfuerzo!',
        en: 'The cord joins both sides: whatever goes down on one side goes up on the other. The heavier side wins. The steel ball weighs more than the crate, so it goes down and the crate goes up. Elevators use a counterweight like this to lift with less effort!',
        pt: 'A corda liga os dois lados: o que desce de um lado sobe do outro. Ganha o lado mais pesado. A bola de aço pesa mais que a caixa, então desce e a caixa sobe. Os elevadores usam um contrapeso assim para subir com menos esforço!',
      },
      home: {
        es: 'Pasá un cordón por el picaporte de una puerta, atá un llavero de un lado y una cuchara del otro. ¿Cuál sube? Cambiá la cuchara por algo más pesado.',
        en: 'Run a string over a door handle, tie a keyring on one side and a spoon on the other. Which one goes up? Swap the spoon for something heavier.',
        pt: 'Passe um barbante por cima da maçaneta de uma porta, amarre um chaveiro de um lado e uma colher do outro. Qual sobe? Troque a colher por algo mais pesado.',
      },
    },
    solution: [{ t: 'steelball', x: 680, y: 380 }, { t: 'cord', x: 600, y: 744, px: 640, py: 180, x2: 680, y2: 380 }],
  },
  {
    id: 'w5-8', world: 5,
    title: { es: '¡Arreglá el invento! Las luces de Rulo', en: 'Fix the invention! Rulo’s lights', pt: 'Conserte a invenção! As luzes do Rulo' },
    intro: {
      es: 'Este es Rulo, el hámster: duerme en su rueda hasta que un ruido fuerte lo despierta, y entonces corre. La pelota prende el ventilador y el ventilador suelta el globo… pero al invento le faltan dos piezas para que Rulo encienda las luces de la feria.',
      en: 'This is Rulo the hamster: he sleeps in his wheel until a loud noise wakes him, and then he runs. The ball starts the fan and the fan sets the balloon free… but the invention is missing two parts for Rulo to light up the fair.',
      pt: 'Este é o Rulo, o hamster: ele dorme na rodinha até um barulho forte acordar ele, e aí sai correndo. A bola liga o ventilador e o ventilador solta o balão… mas faltam duas peças na invenção para o Rulo acender as luzes do parque.',
    },
    goals: [{ type: 'happy', who: 'hamster' }, { type: 'lampOn' }],
    parts: [
      { t: 'ball', x: 120, y: 80, lock: true }, { t: 'plank', x: 120, y: 330, w: 200, lock: true }, { t: 'button', x: 120, y: 308, lock: true },
      { t: 'fan', x: 200, y: 600, off: true, lock: true },
      { t: 'plank', x: 420, y: 560, w: 240, lock: true },
      { t: 'balloon', x: 330, y: 610, lock: true },
      { t: 'hamster', x: 820, y: 650, lock: true },
      { t: 'generator', x: 1060, y: 680, lock: true },
      { t: 'lamp', x: 1200, y: 732, lock: true },
      { t: 'cable', x: 1082, y: 720, x2: 1200, y2: 768, lock: true },
      S(576, 592), S(718, 527),
    ],
    inventory: { cactus: 1, belt: 1, wheel: 1, cord: 1 },
    hint: {
      es: 'Poné el cactus en el camino del globo, arriba y a la izquierda de Rulo: ¡el estallido lo despierta! Después uní la rueda de Rulo con el generador usando la correa.',
      en: 'Put the cactus in the balloon’s path, above and to the left of Rulo: the pop wakes him up! Then join Rulo’s wheel to the generator with the belt.',
      pt: 'Coloque o cacto no caminho do balão, acima e à esquerda do Rulo: o estouro acorda ele! Depois ligue a roda do Rulo ao gerador com a correia.',
    },
    concept: {
      title: { es: 'Energía de un ser vivo', en: 'Energy from a living thing', pt: 'Energia de um ser vivo' },
      text: {
        es: 'Rulo saca energía de su comida y la convierte en movimiento. La correa lleva ese giro al generador, que es más chico, así que gira más rápido que la rueda de Rulo. El generador convierte el giro en electricidad, y el cable la lleva a la lámpara.',
        en: 'Rulo gets energy from his food and turns it into motion. The belt carries that spin to the generator, which is smaller, so it spins faster than Rulo’s wheel. The generator turns that spin into electricity, and the cable takes it to the lamp.',
        pt: 'O Rulo tira energia da comida e transforma em movimento. A correia leva esse giro até o gerador, que é menor, então gira mais rápido que a roda do Rulo. O gerador transforma o giro em eletricidade, e o fio leva essa eletricidade até a lâmpada.',
      },
      home: {
        es: 'Pedalear una bici con luz de dínamo es como ser Rulo: vos ponés la energía con las piernas. ¿La luz brilla más cuando pedaleás más rápido?',
        en: 'Riding a bike with a dynamo light is like being Rulo: you supply the energy with your legs. Does the light shine brighter when you pedal faster?',
        pt: 'Pedalar uma bicicleta com farol de dínamo é como ser o Rulo: você dá a energia com as pernas. A luz brilha mais quando você pedala mais rápido?',
      },
    },
    solution: [{ t: 'cactus', x: 770, y: 400, a: 180 }, { t: 'belt', x: 820, y: 650, x2: 1060, y2: 680 }],
  },
];

export const PLUS_W5_BRIEFS: Record<string, Brief> = {
  'w5-6': {
    idea: { es: 'Una soga atada no deja caer derecho: convierte la caída en un vaivén.', en: 'A tied cord won’t let things fall straight: it turns the fall into a swing.', pt: 'Uma corda amarrada não deixa a coisa cair reto: transforma a queda num vaivém.' },
    ask: { es: 'Si soltás la pelota atada desde un costado, ¿dónde va a ir más rápido: arriba o abajo del arco?', en: 'If you let the tied ball go from one side, where will it be fastest: high up or at the bottom of the arc?', pt: 'Se você soltar a bola amarrada de um lado, onde ela vai mais rápido: no alto ou lá embaixo do arco?' },
    fact: { es: 'Las campanas grandes de las iglesias tienen adentro un badajo: un péndulo pesado que golpea el metal cuando la campana se hamaca.', en: 'Big church bells have a clapper inside: a heavy pendulum that strikes the metal when the bell swings.', pt: 'Os sinos grandes das igrejas têm um badalo por dentro: um pêndulo pesado que bate no metal quando o sino balança.' },
    diff: 3,
  },
  'w5-7': {
    idea: { es: 'En una polea, lo que baja de un lado sube del otro, y gana el lado más pesado.', en: 'On a pulley, what goes down on one side goes up on the other, and the heavier side wins.', pt: 'Numa polia, o que desce de um lado sobe do outro, e ganha o lado mais pesado.' },
    ask: { es: 'Si atás la pelota de goma del otro lado de la rueda, ¿va a subir la caja o la pelota?', en: 'If you tie the rubber ball on the other side of the wheel, will the crate go up, or the ball?', pt: 'Se você amarrar a bola de borracha do outro lado da roda, quem vai subir: a caixa ou a bola?' },
    fact: { es: 'Los ascensores de los edificios cuelgan de cables que pasan por una polea, con un contrapeso del otro lado que pesa casi lo mismo que la cabina.', en: 'Building elevators hang from cables that run over a pulley, with a counterweight on the other side that weighs almost as much as the car.', pt: 'Os elevadores dos prédios ficam pendurados em cabos que passam por uma polia, com um contrapeso do outro lado que pesa quase o mesmo que a cabine.' },
    diff: 3,
  },
  'w5-8': {
    idea: { es: 'Un ruido fuerte despierta a Rulo; su carrera mueve el generador y el generador hace la luz.', en: 'A loud noise wakes Rulo; his running turns the generator and the generator makes light.', pt: 'Um barulho forte acorda o Rulo; a corrida dele faz o gerador girar e o gerador faz a luz.' },
    ask: { es: 'Si el globo sube y nadie lo revienta, ¿se va a despertar Rulo?', en: 'If the balloon floats up and nobody pops it, will Rulo wake up?', pt: 'Se o balão subir e ninguém estourar, o Rulo vai acordar?' },
    fact: { es: 'Un hámster puede correr varios kilómetros en una sola noche dentro de su rueda… ¡sin moverse de su jaula!', en: 'A hamster can run several kilometers in a single night inside its wheel… without leaving its cage!', pt: 'Um hamster pode correr vários quilômetros numa única noite dentro da rodinha… sem sair da gaiola!' },
    diff: 3,
  },
};

export const PLUS_W5_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w5-6': [
    { es: 'Mirá la campana: tiene un techito arriba. ¿Desde dónde la podría golpear la pelota?', en: 'Look at the bell: it has a little roof on top. From where could the ball hit it?', pt: 'Olhe o sino: ele tem um telhadinho em cima. De onde a bola poderia bater nele?' },
    { es: 'Algo que cae suelto va derecho para abajo. ¿Qué pasa si algo lo sujeta desde arriba mientras cae?', en: 'Something falling freely goes straight down. What happens if something holds it from above while it falls?', pt: 'Uma coisa que cai solta vai reto para baixo. O que acontece se alguma coisa segurar ela lá de cima enquanto cai?' },
    { es: 'Pensá en una hamaca de plaza: ¿desde dónde la soltás para que llegue lejos del otro lado?', en: 'Think of a playground swing: where do you let it go from so it reaches far on the other side?', pt: 'Pense num balanço de pracinha: de onde você solta para ele chegar longe do outro lado?' },
  ],
  'w5-7': [
    { es: 'La caja está en el piso y la zona está arriba. ¿Qué cosa podría tirar de ella hacia arriba?', en: 'The crate is on the floor and the zone is up high. What could pull it upward?', pt: 'A caixa está no chão e a zona está lá em cima. O que poderia puxar a caixa para cima?' },
    { es: 'Si una soga pasa por una rueda, cuando un lado baja, el otro sube. ¿Qué lado gana?', en: 'If a cord runs over a wheel, when one side goes down, the other goes up. Which side wins?', pt: 'Se uma corda passa por uma roda, quando um lado desce, o outro sobe. Qual lado ganha?' },
    { es: 'Compará tus piezas: ¿cuál pesa más que la caja? ¿Y dónde podría caer al bajar?', en: 'Compare your parts: which one weighs more than the crate? And where could it land on the way down?', pt: 'Compare suas peças: qual pesa mais que a caixa? E onde ela poderia cair quando descer?' },
  ],
  'w5-8': [
    { es: 'Seguí el globo con la mirada: ¿a dónde se va cuando el ventilador lo saca de abajo de la tabla?', en: 'Follow the balloon with your eyes: where does it go when the fan pushes it out from under the plank?', pt: 'Siga o balão com os olhos: para onde ele vai quando o ventilador tira ele de baixo da tábua?' },
    { es: 'Rulo se despierta con un ruido fuerte. ¿Qué hace mucho ruido en una feria de globos?', en: 'Rulo wakes up with a loud noise. What makes a lot of noise at a balloon fair?', pt: 'O Rulo acorda com um barulho forte. O que faz muito barulho num parque cheio de balões?' },
    { es: 'La rueda de Rulo y el generador están cerca pero no se tocan. ¿Qué pieza lleva el giro de una rueda a otra?', en: 'Rulo’s wheel and the generator are close but don’t touch. Which part carries spin from one wheel to another?', pt: 'A roda do Rulo e o gerador estão perto, mas não se tocam. Que peça leva o giro de uma roda para outra?' },
  ],
};

/** Play order of world 5 (all its level ids, first to last). Reordering or remodelling existing levels is a big change: bump CONTENT_VERSION in src/storage.ts. */
export const ORDER_W5: string[] = ['w5-1', 'w5-3', 'w5-2', 'w5-6', 'w5-7', 'w5-8', 'w5-4', 'w5-5'];
