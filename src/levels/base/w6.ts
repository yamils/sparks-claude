import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// The original levels of world 6 (ids w6-1 … w6-5).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
void B; void S;

export const BASE_W6_LEVELS: LevelData[] = [
  // ======================================================== WORLD 6: the lighthouse (water, gears, magnetic poles, light)
  {
    id: 'w6-1', world: 6,
    title: { es: '¿Flota o se hunde?', en: 'Float or sink?', pt: 'Flutua ou afunda?' },
    intro: { es: 'El botón del faro está en el fondo del agua. ¿Qué cosa podés tirar para que llegue hasta abajo?', en: 'The lighthouse button is at the bottom of the water. What could you drop so it reaches the bottom?', pt: 'O botão do farol está no fundo da água. O que você pode jogar para chegar até lá embaixo?' },
    goals: [{ type: 'lampOn' }],
    parts: [{ t: 'water', x: 700, y: 702, w: 320, lock: true }, { t: 'button', x: 700, y: 760, lock: true }, { t: 'lamp', x: 1100, y: 732, lock: true }, S(700, 300), S(700, 560)],
    inventory: { ball: 1, crate: 1, steelball: 1 },
    hint: { es: 'Solo se hunde lo que es más denso que el agua. ¿Cuál de las tres cosas es la más densa?', en: 'Only what’s denser than water sinks. Which of the three is the densest?', pt: 'Só afunda o que é mais denso que a água. Qual das três coisas é a mais densa?' },
    concept: {
      title: { es: 'Flotar o hundirse', en: 'Floating or sinking', pt: 'Flutuar ou afundar' },
      text: { es: 'El agua empuja hacia arriba a todo lo que se mete en ella. Si el objeto es menos denso que el agua (como la madera o la goma), ese empuje gana y flota. El acero es mucho más denso, así que se hunde.', en: 'Water pushes up on everything that goes into it. If an object is less dense than water (like wood or rubber), that push wins and it floats. Steel is much denser, so it sinks.', pt: 'A água empurra para cima tudo o que entra nela. Se o objeto é menos denso que a água (como a madeira ou a borracha), esse empurrão ganha e ele flutua. O aço é muito mais denso, então afunda.' },
      home: { es: 'Llená un balde y probá: una manzana, una moneda, una llave, un corcho. Antes de soltar cada cosa, adivinen si flota.', en: 'Fill a bucket and test: an apple, a coin, a key, a cork. Before dropping each one, guess if it floats.', pt: 'Encha um balde e teste: uma maçã, uma moeda, uma chave, uma rolha. Antes de soltar cada coisa, tentem adivinhar se ela flutua.' },
    },
    solution: [{ t: 'steelball', x: 700, y: 300 }],
  },
  {
    id: 'w6-2', world: 6,
    title: { es: 'La campana del faro', en: 'The lighthouse bell', pt: 'O sino do farol' },
    intro: { es: 'La pelota tiene que caer sobre la campana del faro. El motor gira, pero no llega a la paleta: ¡falta un engranaje en el medio!', en: 'The ball has to drop onto the lighthouse bell. The motor spins, but it doesn’t reach the paddle: a gear is missing in the middle!', pt: 'A bola tem que cair em cima do sino do farol. O motor gira, mas não chega até a pá: falta uma engrenagem no meio!' },
    goals: [{ type: 'ringBell' }],
    parts: [
      { t: 'motor', x: 300, y: 500, lock: true }, { t: 'gear', x: 510, y: 500, w: 50, a: 90, lock: true },
      { t: 'plank', x: 695, y: 509, w: 180, lock: true }, { t: 'ball', x: 610, y: 478 },
      { t: 'bell', x: 900, y: 700, lock: true }, { t: 'wall', x: 990, y: 620, w: 240, a: 90, lock: true }, S(740, 470), S(880, 580),
    ],
    inventory: { gear: 1 },
    hint: { es: 'El engranaje nuevo tiene que tocar al motor y a la paleta al mismo tiempo. Probá distintos tamaños.', en: 'The new gear has to touch both the motor and the paddle gear. Try different sizes.', pt: 'A engrenagem nova tem que encostar no motor e na pá ao mesmo tempo. Teste tamanhos diferentes.' },
    concept: {
      title: { es: 'Engranajes', en: 'Gears', pt: 'Engrenagens' },
      text: { es: 'Los dientes de un engranaje empujan a los del otro, así que giran en sentidos contrarios. Si el engranaje es más grande, gira más despacio pero con más fuerza. Las bicicletas usan esta idea con sus cambios, y los relojes de los campanarios también.', en: 'One gear’s teeth push the other’s, so they turn in opposite directions. A bigger gear turns slower but with more force. Bicycles use this idea with their gears, and so do bell-tower clocks.', pt: 'Os dentes de uma engrenagem empurram os da outra, então elas giram em sentidos contrários. Se a engrenagem é maior, ela gira mais devagar, mas com mais força. As bicicletas usam essa ideia nas marchas, e os relógios das torres também.' },
      home: { es: 'Mirá los cambios de una bicicleta: ¿qué pasa con los pedales cuando ponés el plato grande o el chico?', en: 'Look at a bike’s gears: what happens to the pedals with the big or the small gear?', pt: 'Olhe as marchas de uma bicicleta: o que acontece com os pedais quando você usa a coroa grande ou a pequena?' },
    },
    solution: [{ t: 'gear', x: 400, y: 500, w: 60 }],
  },
  {
    id: 'w6-3', world: 6,
    title: { es: 'Polos opuestos', en: 'Opposite poles', pt: 'Polos opostos' },
    intro: { es: 'Este imán de barra tiene un lado norte (rojo) y un lado sur (azul). ¿Lo empujamos sin tocarlo?', en: 'This bar magnet has a north side (red) and a south side (blue). Shall we push it without touching it?', pt: 'Este ímã de barra tem um lado norte (vermelho) e um lado sul (azul). Vamos empurrar o ímã sem encostar nele?' },
    goals: [{ type: 'inBasket', target: 'barmagnet' }],
    parts: [
      { t: 'plank', x: 620, y: 420, w: 280, lock: true }, { t: 'barmagnet', x: 620, y: 398 },
      { ...B, x: 900, y: 740 }, { t: 'wall', x: 980, y: 620, w: 240, a: 90, lock: true }, S(800, 470), S(900, 620),
    ],
    inventory: { magnet: 1 },
    hint: { es: 'Poné el imán a la izquierda de la barra. Si la atrae en vez de empujarla, tocá "Dar vuelta" para cambiarle el polo.', en: 'Put the magnet to the left of the bar. If it pulls instead of pushing, tap “Flip” to change its pole.', pt: 'Coloque o ímã à esquerda da barra. Se ele atrair em vez de empurrar, toque em “Virar” para trocar o polo.' },
    concept: {
      title: { es: 'Los polos de un imán', en: 'Magnetic poles', pt: 'Os polos de um ímã' },
      text: { es: 'Todo imán tiene dos polos: norte y sur. Dos polos iguales se empujan y dos polos distintos se atraen, aunque no se toquen. Por eso los imanes a veces "se escapan" cuando los acercás.', en: 'Every magnet has two poles: north and south. Like poles push each other away and opposite poles attract, even without touching. That’s why magnets sometimes “run away” when you bring them close.', pt: 'Todo ímã tem dois polos: norte e sul. Dois polos iguais se empurram e dois polos diferentes se atraem, mesmo sem se tocar. É por isso que os ímãs às vezes “fogem” quando você aproxima um do outro.' },
      home: { es: 'Con dos imanes de heladera, probá acercarlos por distintos lados. ¿Cuándo se pegan y cuándo se empujan?', en: 'With two fridge magnets, bring them together from different sides. When do they stick, and when do they push?', pt: 'Com dois ímãs de geladeira, tente aproximar um do outro por lados diferentes. Quando eles grudam e quando se empurram?' },
    },
    solution: [{ t: 'magnet', x: 480, y: 300, a: 180, f: true }],
  },
  {
    id: 'w6-4', world: 6,
    title: { es: 'Rayo de luz', en: 'Light beam', pt: 'Raio de luz' },
    intro: { es: 'Pipa quiere posarse en la lámpara del faro, pero la lámpara necesita la electricidad del panel solar… y la luz de la linterna no llega: ¡hay una pared en el medio!', en: 'Pipa wants to perch on the lighthouse lamp, but the lamp needs electricity from the solar panel… and the flashlight’s light can’t get there: there’s a wall in the way!', pt: 'A Pipa quer pousar na lâmpada do farol, mas a lâmpada precisa da eletricidade do painel solar… e a luz da lanterna não chega: tem uma parede no meio!' },
    goals: [{ type: 'happy', who: 'bird' }],
    parts: [{ t: 'flashlight', x: 110, y: 300, lock: true }, { t: 'wall', x: 640, y: 450, w: 640, a: 90, lock: true }, { t: 'solar', x: 1100, y: 80, a: 90, lock: true }, { t: 'lamp', x: 1180, y: 732, lock: true }, { t: 'bird', x: 860, y: 740 }, S(968, 685), S(1085, 623)],
    inventory: { mirror: 2 },
    hint: { es: 'Como un periscopio: un espejo manda la luz para arriba y otro, arriba de todo, la manda por encima de la pared hasta el panel. Cuando la lámpara se prenda, Pipa vuela sola.', en: 'Like a periscope: one mirror sends the light up and another, at the top, sends it over the wall to the panel. Once the lamp lights up, Pipa flies there on her own.', pt: 'Como um periscópio: um espelho manda a luz para cima e outro, lá no alto, manda a luz por cima da parede até o painel. Quando a lâmpada acender, a Pipa voa até lá sozinha.' },
    concept: {
      title: { es: 'La reflexión de la luz', en: 'Reflection of light', pt: 'A reflexão da luz' },
      text: { es: 'La luz viaja en línea recta. Cuando choca con un espejo rebota, y sale con el mismo ángulo con que llegó. Los periscopios de los submarinos usan dos espejos para ver por arriba del agua.', en: 'Light travels in straight lines. When it hits a mirror it bounces off at the same angle it arrived. Submarine periscopes use two mirrors to see above the water.', pt: 'A luz viaja em linha reta. Quando bate num espelho, ela rebate e sai com o mesmo ângulo com que chegou. Os periscópios dos submarinos usam dois espelhos para ver acima da água.' },
      home: { es: 'De noche, con una linterna y un espejo de mano, intentá iluminar un juguete que está a la vuelta de un mueble.', en: 'At night, with a flashlight and a hand mirror, try to light up a toy hidden around a piece of furniture.', pt: 'À noite, com uma lanterna e um espelho de mão, tente iluminar um brinquedo escondido atrás de um móvel.' },
    },
    solution: [{ t: 'mirror', x: 400, y: 300, a: 315 }, { t: 'mirror', x: 400, y: 80, a: 315 }],
  },
  {
    id: 'w6-5', world: 6,
    title: { es: 'El faro se enciende', en: 'The lighthouse lights up', pt: 'O farol se acende' },
    intro: { es: 'La gran prueba del faro: luz, electricidad y engranajes, todo junto. ¡El pueblo te está mirando, {n}!', en: 'The lighthouse’s great test: light, electricity and gears, all together. The town is watching, {n}!', pt: 'A grande prova do farol: luz, eletricidade e engrenagens, tudo junto. A cidade toda está olhando, {n}!' },
    goals: [{ type: 'inBasket', target: 'ball' }, { type: 'lampOn' }],
    parts: [
      { t: 'flashlight', x: 110, y: 160, lock: true }, { t: 'solar', x: 1100, y: 70, a: 90, lock: true },
      { t: 'motor', x: 300, y: 500, off: true, lock: true }, { t: 'gear', x: 510, y: 500, w: 50, a: 90, lock: true },
      { t: 'plank', x: 695, y: 509, w: 180, lock: true }, { t: 'ball', x: 610, y: 478 },
      { ...B, x: 890, y: 740 }, { t: 'wall', x: 970, y: 620, w: 240, a: 90, lock: true }, { t: 'lamp', x: 1200, y: 732, lock: true },
      { t: 'wall', x: 640, y: 150, w: 120, a: 90, lock: true },
      S(740, 470), S(892, 640),
    ],
    inventory: { mirror: 2, gear: 1, plank: 1 },
    hint: { es: 'La luz tiene que esquivar el bloque y llegar al panel solar, que prende el motor. ¿Y el motor cómo llega a la paleta?', en: 'The light has to get around the block and reach the solar panel, which starts the motor. And how does the motor reach the paddle?', pt: 'A luz tem que desviar do bloco e chegar ao painel solar, que liga o motor. E como o motor chega até a pá?' },
    concept: {
      title: { es: 'Energía de la luz', en: 'Energy from light', pt: 'Energia da luz' },
      text: { es: 'El panel solar convirtió la luz en electricidad, la electricidad hizo girar el motor y los engranajes llevaron ese giro hasta la paleta. ¡La luz terminó moviendo una pelota!', en: 'The solar panel turned light into electricity, electricity spun the motor and the gears carried that spin to the paddle. Light ended up moving a ball!', pt: 'O painel solar transformou a luz em eletricidade, a eletricidade fez o motor girar e as engrenagens levaram esse giro até a pá. A luz acabou movendo uma bola!' },
      home: { es: 'Buscá una calculadora o una lucecita de jardín con panel solar y tapá el panel con la mano. ¿Qué pasa?', en: 'Find a calculator or a garden light with a solar panel and cover the panel with your hand. What happens?', pt: 'Procure uma calculadora ou uma luzinha de jardim com painel solar e tape o painel com a mão. O que acontece?' },
    },
    solution: [{ t: 'mirror', x: 410, y: 170, a: 315 }, { t: 'mirror', x: 400, y: 70, a: 315 }, { t: 'gear', x: 400, y: 500, w: 60 }],
  },
];

export const BASE_W6_BRIEFS: Record<string, Brief> = {
  'w6-1': {
    idea: { es: 'En el agua, lo menos denso que el agua flota y lo más denso se hunde.', en: 'In water, things less dense than water float and denser things sink.', pt: 'Na água, o que é menos denso que a água flutua e o que é mais denso afunda.' },
    ask: { es: '¿Cuál de las tres cosas va a llegar al fondo?', en: 'Which of the three things will reach the bottom?', pt: 'Qual das três coisas vai chegar ao fundo?' },
    fact: { es: 'Los barcos gigantes de acero flotan porque por dentro están llenos de aire: en total son menos densos que el agua.', en: 'Huge steel ships float because they\u2019re full of air inside: overall they\u2019re less dense than water.', pt: 'Os navios gigantes de aço flutuam porque por dentro estão cheios de ar: no total, são menos densos que a água.' },
    diff: 1,
  },
  'w6-2': {
    idea: { es: 'Los engranajes que se tocan giran al revés. Cada uno empuja al siguiente con sus dientes.', en: 'Touching gears turn in opposite directions. Each one pushes the next with its teeth.', pt: 'Engrenagens que se tocam giram ao contrário. Cada uma empurra a seguinte com os dentes.' },
    ask: { es: 'Si el motor gira para un lado, ¿para dónde gira la paleta?', en: 'If the motor turns one way, which way does the paddle turn?', pt: 'Se o motor gira para um lado, para onde gira a pá?' },
    fact: { es: 'Un reloj de agujas tiene engranajes adentro: uno hace que la aguja de los minutos gire 12 veces más rápido que la de las horas.', en: 'A clock with hands has gears inside: one makes the minute hand turn 12 times faster than the hour hand.', pt: 'Um relógio de ponteiros tem engrenagens por dentro: uma delas faz o ponteiro dos minutos girar 12 vezes mais rápido que o das horas.' },
    diff: 2,
  },
  'w6-3': {
    idea: { es: 'Polos iguales se empujan; polos distintos se atraen.', en: 'Like poles push apart; opposite poles attract.', pt: 'Polos iguais se empurram; polos diferentes se atraem.' },
    ask: { es: '¿Qué polo tiene que mirar hacia la barra para empujarla?', en: 'Which pole has to face the bar to push it?', pt: 'Qual polo tem que ficar virado para a barra para empurrá-la?' },
    fact: { es: 'Algunos trenes súper rápidos flotan sobre las vías gracias a imanes que se empujan. ¡No tocan los rieles!', en: 'Some super-fast trains float above the track thanks to magnets pushing apart. They never touch the rails!', pt: 'Alguns trens superrápidos flutuam sobre a via graças a ímãs que se empurram. Eles nem encostam nos trilhos!' },
    diff: 1,
  },
  'w6-4': {
    idea: { es: 'La luz va en línea recta y rebota en los espejos con el mismo ángulo con que llega.', en: 'Light goes in straight lines and bounces off mirrors at the same angle it arrives.', pt: 'A luz anda em linha reta e rebate nos espelhos com o mesmo ângulo com que chega.' },
    ask: { es: 'Si el espejo está inclinado a 45°, ¿hacia dónde sale la luz?', en: 'If the mirror is tilted at 45°, which way does the light go?', pt: 'Se o espelho estiver inclinado a 45°, para onde a luz vai?' },
    fact: { es: 'La luz del Sol tarda unos 8 minutos en llegar a la Tierra, ¡viajando a 300.000 kilómetros por segundo!', en: 'Sunlight takes about 8 minutes to reach Earth, traveling at 300,000 kilometers per second!', pt: 'A luz do Sol leva uns 8 minutos para chegar à Terra, viajando a 300.000 quilômetros por segundo!' },
    diff: 3,
  },
  'w6-5': {
    idea: { es: 'La luz puede volverse electricidad, y la electricidad, movimiento.', en: 'Light can become electricity, and electricity can become motion.', pt: 'A luz pode virar eletricidade, e a eletricidade pode virar movimento.' },
    ask: { es: '¿Cuál es el primer paso de esta cadena: la luz, el motor o la pelota?', en: 'What\u2019s the first step of this chain: the light, the motor or the ball?', pt: 'Qual é o primeiro passo desta cadeia: a luz, o motor ou a bola?' },
    fact: { es: 'Los faros de verdad usan lentes enormes para que su luz se vea a más de 30 kilómetros en el mar.', en: 'Real lighthouses use huge lenses so their light can be seen more than 30 kilometers out at sea.', pt: 'Os faróis de verdade usam lentes enormes para que a luz deles seja vista a mais de 30 quilômetros no mar.' },
    diff: 4,
  },
};

export const BASE_W6_CLUES: Record<string, [LStr, LStr, LStr]> = {
  // ======================================================== WORLD 6: the lighthouse (water, gears, poles, light)
  'w6-1': [
    { es: 'El botón está en el fondo del agua. ¿Todo lo que cae en el agua llega hasta abajo?', en: 'The button is at the bottom of the water. Does everything that falls in reach the bottom?', pt: 'O botão está no fundo da água. Tudo o que cai na água chega até lá embaixo?' },
    { es: 'El agua empuja para arriba a todo lo que entra. ¿Qué cosas le ganan a ese empujón?', en: 'Water pushes up on everything that goes in. Which things beat that push?', pt: 'A água empurra para cima tudo o que entra nela. Que coisas ganham desse empurrão?' },
    { es: 'Pensá en la pileta o la bañadera: ¿qué flota, la madera, la goma o el metal?', en: 'Think of a pool or a bathtub: what floats, wood, rubber or metal?', pt: 'Pense na piscina ou na banheira: o que flutua, a madeira, a borracha ou o metal?' },
  ],
  'w6-2': [
    { es: 'Mirá el motor y la paleta. ¿Se están tocando? ¿Qué hay en el hueco entre los dos?', en: 'Look at the motor and the paddle. Are they touching? What’s in the gap between them?', pt: 'Olhe o motor e a pá. Eles estão se tocando? O que tem no espaço entre os dois?' },
    { es: 'Los dientes de un engranaje empujan a los del vecino. ¿Qué pasa si hay un engranaje que no toca a nadie?', en: 'A gear’s teeth push its neighbor’s. What happens with a gear that touches nothing?', pt: 'Os dentes de uma engrenagem empurram os da vizinha. O que acontece com uma engrenagem que não encosta em nenhuma?' },
    { es: 'El engranaje nuevo tiene que llenar justo ese hueco. ¿Qué tamaño te parece que entra?', en: 'The new gear has to fill exactly that gap. What size do you think fits?', pt: 'A engrenagem nova tem que preencher exatamente esse espaço. Que tamanho você acha que cabe?' },
  ],
  'w6-3': [
    { es: 'Fijate en los colores del imán de barra: ¿qué polo mira para cada lado?', en: 'Look at the bar magnet’s colors: which pole faces which way?', pt: 'Repare nas cores do ímã de barra: que polo está virado para cada lado?' },
    { es: 'Polos iguales se empujan y polos distintos se atraen. ¿Querés que la barra se acerque o que se aleje?', en: 'Like poles push apart and opposite poles attract. Do you want the bar to come closer or move away?', pt: 'Polos iguais se empurram e polos diferentes se atraem. Você quer que a barra chegue mais perto ou que se afaste?' },
    { es: 'Para empujar la barra hacia la canasta, ¿de qué lado pondrías tu imán? Si hace lo contrario, ¡no está mal: fijate qué polo le muestra!', en: 'To push the bar toward the basket, which side would you put your magnet on? If it does the opposite, no problem: check which pole it’s showing!', pt: 'Para empurrar a barra até a cesta, de que lado você colocaria o seu ímã? Se ele fizer o contrário, tudo bem: veja que polo ele está mostrando!' },
  ],
  'w6-4': [
    { es: 'Seguí la luz de la linterna: ¿dónde choca? ¿Dónde está el panel solar?', en: 'Follow the flashlight’s beam: where does it hit? Where is the solar panel?', pt: 'Siga a luz da lanterna: onde ela bate? Onde está o painel solar?' },
    { es: 'La luz viaja en línea recta y rebota en un espejo con el mismo ángulo con que llega. ¿Cómo podés hacerla doblar?', en: 'Light travels straight and bounces off a mirror at the same angle it arrives. How can you make it turn a corner?', pt: 'A luz viaja em linha reta e rebate num espelho com o mesmo ângulo com que chega. Como você pode fazer a luz dobrar?' },
    { es: 'Un espejo dobla la luz una vez. Para pasar por encima de la pared, ¿cuántas veces tiene que doblar?', en: 'One mirror turns the light once. To get over the wall, how many times does it need to turn?', pt: 'Um espelho dobra a luz uma vez. Para passar por cima da parede, quantas vezes ela tem que dobrar?' },
  ],
  'w6-5': [
    { es: 'Hay dos problemas para resolver. ¿Qué cosa no le llega al panel solar? ¿Y qué no le llega a la paleta?', en: 'There are two problems to solve. What isn’t reaching the solar panel? And what isn’t reaching the paddle?', pt: 'Tem dois problemas para resolver. O que não está chegando ao painel solar? E o que não está chegando à pá?' },
    { es: 'Luz → electricidad → giro → pelota. ¿En qué pasos de esa cadena se corta el camino?', en: 'Light → electricity → spin → ball. At which steps does the chain break?', pt: 'Luz → eletricidade → giro → bola. Em que passos dessa cadeia o caminho se interrompe?' },
    { es: '¿Te acordás cómo resolviste los niveles del espejo y del engranaje? ¡Acá se juntan los dos!', en: 'Remember how you solved the mirror level and the gear level? Here they come together!', pt: 'Lembra como você resolveu as fases do espelho e da engrenagem? Aqui as duas se juntam!' },
  ],
};
