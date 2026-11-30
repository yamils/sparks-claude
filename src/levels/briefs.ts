import type { LStr } from '../core/types';

/**
 * Pedagogy layer, following Predict → Observe → Explain:
 *  - idea: the one thing to keep in mind (shown before playing)
 *  - ask:  a prediction question, to activate thinking before building
 *  - fact: a wow fact that widens the concept after winning
 *  - diff: 1 (gentle) … 5 (expert) shown as gears on the level card
 */
export interface Brief { idea: LStr; ask: LStr; fact: LStr; diff: number }

import { WORLD8_BRIEFS } from './world8';
import { WORLD9_BRIEFS } from './world9';
import { WORLD10_BRIEFS } from './world10';
import { PLUS_BRIEFS } from './plus';

const BASE_BRIEFS: Record<string, Brief> = {
  'w1-1': {
    idea: { es: 'La gravedad tira todo hacia abajo. Una rampa no empuja: solo cambia hacia dónde cae.', en: 'Gravity pulls everything down. A ramp doesn’t push: it only changes where things fall.' },
    ask: { es: '¿Hacia dónde va a rodar la pelota si la rampa baja hacia la derecha?', en: 'Which way will the ball roll if the ramp slopes down to the right?' },
    fact: { es: 'La gravedad también mantiene a la Luna dando vueltas alrededor de la Tierra. ¡Es la misma fuerza que hace caer tu pelota!', en: 'Gravity also keeps the Moon circling the Earth. It’s the same force that makes your ball fall!' },
    diff: 1,
  },
  'w1-2': {
    idea: { es: 'Con varias rampas podés llevar algo de un lado al otro: cada una cambia la dirección.', en: 'With several ramps you can move things back and forth: each one changes direction.' },
    ask: { es: '¿Cuántas veces tiene que cambiar de dirección la pelota para llegar?', en: 'How many times does the ball need to change direction to get there?' },
    fact: { es: 'Las montañas rusas son rampas gigantes: la mayoría no tiene motor después de la primera subida. ¡Funcionan solo con gravedad!', en: 'Roller coasters are giant ramps: most have no motor after the first climb. They run on gravity alone!' },
    diff: 1,
  },
  'w1-3': {
    idea: { es: 'Lo pesado y lo liviano caen igual de rápido (si el aire no molesta).', en: 'Heavy and light things fall equally fast (when air doesn’t get in the way).' },
    ask: { es: 'Si soltás las dos bolas a la vez, ¿cuál llega primero al piso?', en: 'If you drop both balls at once, which hits the floor first?' },
    fact: { es: 'En 1971 un astronauta soltó un martillo y una pluma en la Luna, donde no hay aire. ¡Tocaron el suelo al mismo tiempo!', en: 'In 1971 an astronaut dropped a hammer and a feather on the Moon, where there’s no air. They landed at the same time!' },
    diff: 2,
  },
  'w1-4': {
    idea: { es: 'Lo que se mueve quiere seguir moviéndose. En el aire, avanza y cae a la vez: hace una curva.', en: 'Moving things want to keep moving. In the air they go forward and fall at once: they make a curve.' },
    ask: { es: 'Si la rampa es más empinada, ¿la pelota vuela más lejos o más cerca?', en: 'If the ramp is steeper, will the ball fly farther or closer?' },
    fact: { es: 'Esa curva se llama parábola. Los basquetbolistas la usan sin saberlo en cada tiro al aro.', en: 'That curve is called a parabola. Basketball players use it without knowing on every shot.' },
    diff: 2,
  },
  'w1-5': {
    idea: { es: 'El rozamiento frena lo que se arrastra. Las cajas necesitan rampas más empinadas que las pelotas.', en: 'Friction slows things that slide. Crates need steeper ramps than balls.' },
    ask: { es: '¿Con una rampa casi plana, la caja baja o se queda quieta?', en: 'On an almost flat ramp, will the crate slide down or stay put?' },
    fact: { es: 'Sin rozamiento no podrías caminar: tus pies resbalarían como en hielo. ¡El rozamiento también ayuda!', en: 'Without friction you couldn’t walk: your feet would slip like on ice. Friction helps too!' },
    diff: 2,
  },
  'w2-1': {
    idea: { es: 'Un resorte guarda la energía del golpe y la devuelve.', en: 'A spring stores the energy of a hit and gives it back.' },
    ask: { es: 'Si inclinás el trampolín, ¿hacia dónde sale disparada la pelota?', en: 'If you tilt the trampoline, which way does the ball shoot off?' },
    fact: { es: 'Las zapatillas para correr tienen una suela que funciona como un resorte chiquito: devuelve parte de la energía de cada paso.', en: 'Running shoes have soles that work like tiny springs: they give back some energy on every step.' },
    diff: 1,
  },
  'w2-2': {
    idea: { es: 'Rebota con el mismo ángulo con que llega. Inclinando la superficie, elegís hacia dónde sale.', en: 'It bounces off at the angle it arrives. Tilt the surface to choose where it goes.' },
    ask: { es: '¿Dónde poner una tabla para que la pelota "frene" y caiga en la canasta?', en: 'Where would a plank make the ball “stop” and drop into the basket?' },
    fact: { es: 'Los jugadores de pool calculan rebotes en las bandas igual que vos: ángulo de llegada = ángulo de salida.', en: 'Pool players calculate cushion bounces just like you: angle in = angle out.' },
    diff: 2,
  },
  'w2-3': {
    idea: { es: 'Bajando se gana velocidad; subiendo se pierde. Nunca se sube más alto de donde se salió.', en: 'Going down gains speed; going up loses it. Nothing climbs higher than where it started.' },
    ask: { es: 'Si la bajada es más alta, ¿la pelota sube más o menos del otro lado?', en: 'If the drop is higher, will the ball climb more or less on the other side?' },
    fact: { es: 'La energía nunca desaparece: solo cambia de forma. Esto es una de las leyes más importantes de toda la física.', en: 'Energy never disappears: it only changes form. It’s one of the most important laws in all of physics.' },
    diff: 3,
  },
  'w2-4': {
    idea: { es: 'Encadenar rebotes permite llegar más lejos y más alto que con uno solo.', en: 'Chaining bounces takes you farther and higher than a single one.' },
    ask: { es: '¿Dónde tiene que caer la pelota después del primer salto?', en: 'Where does the ball need to land after the first jump?' },
    fact: { es: 'Los canguros saltan usando sus tendones como resortes: guardan energía al aterrizar y la usan en el próximo salto.', en: 'Kangaroos hop using their tendons as springs: they store energy on landing and use it for the next jump.' },
    diff: 3,
  },
  'w2-5': {
    idea: { es: 'La goma devuelve la energía del choque; el acero casi no. Pero un resorte se la puede dar.', en: 'Rubber gives back the energy of a hit; steel barely does. But a spring can give it some.' },
    ask: { es: '¿Qué va a rebotar más en el trampolín: la goma o el acero?', en: 'Which will bounce more on the trampoline: rubber or steel?' },
    fact: { es: 'Las pelotas de tenis se prueban soltándolas desde 2,5 metros: tienen que rebotar entre 1,35 y 1,47 metros.', en: 'Tennis balls are tested by dropping them from 2.5 meters: they must bounce between 1.35 and 1.47 meters.' },
    diff: 3,
  },
  'w3-1': {
    idea: { es: 'El aire empuja hacia arriba a lo que es más liviano que él. Por eso el globo sube.', en: 'Air pushes up on anything lighter than it. That’s why the balloon rises.' },
    ask: { es: 'Cuando el globo toque la tabla, ¿hacia qué lado se va a ir?', en: 'When the balloon touches the plank, which way will it go?' },
    fact: { es: 'Los globos aerostáticos usan aire caliente en vez de helio: el aire caliente es más liviano que el frío.', en: 'Hot-air balloons use hot air instead of helium: hot air is lighter than cold air.' },
    diff: 1,
  },
  'w3-2': {
    idea: { es: 'Una fuerza es un empujón o un tirón. Sin fuerza, las cosas no cambian su movimiento.', en: 'A force is a push or a pull. Without a force, things don’t change how they move.' },
    ask: { es: '¿Dónde tiene que estar el viento para empujar el globo?', en: 'Where does the wind need to be to push the balloon?' },
    fact: { es: 'Los veleros pueden avanzar contra el viento usando la forma de la vela. ¡El aire empuja de maneras sorprendentes!', en: 'Sailboats can move against the wind thanks to the shape of the sail. Air pushes in surprising ways!' },
    diff: 2,
  },
  'w3-3': {
    idea: { es: 'El rozamiento también agarra: así una cinta puede arrastrar lo que tiene encima.', en: 'Friction also grips: that’s how a belt drags whatever sits on it.' },
    ask: { es: '¿Qué tan larga tiene que ser la cinta para pasar el muro?', en: 'How long does the belt need to be to get past the wall?' },
    fact: { es: 'Los aeropuertos tienen cintas de kilómetros para mover valijas. ¡Algunas valijas viajan más que sus dueños dentro del edificio!', en: 'Airports have kilometers of belts to move suitcases. Some bags travel farther inside the building than their owners!' },
    diff: 2,
  },
  'w3-4': {
    idea: { es: 'El imán atrae al acero desde lejos, sin tocarlo. Cuanto más cerca, más fuerte.', en: 'A magnet pulls steel from afar, without touching. The closer, the stronger.' },
    ask: { es: '¿Qué pasa si ponés el imán muy lejos de la bola?', en: 'What happens if you put the magnet very far from the ball?' },
    fact: { es: 'La Tierra entera es un imán gigante. Por eso las brújulas siempre apuntan al norte.', en: 'The whole Earth is a giant magnet. That’s why compasses always point north.' },
    diff: 3,
  },
  'w3-5': {
    idea: { es: 'Un botón cierra un circuito: deja pasar la electricidad y enciende los aparatos.', en: 'A button closes a circuit: it lets electricity flow and turns devices on.' },
    ask: { es: '¿Qué tiene que pasar primero para que el globo se mueva?', en: 'What has to happen first for the balloon to move?' },
    fact: { es: 'La electricidad viaja por los cables casi a la velocidad de la luz: por eso la lámpara se prende apenas tocás la tecla.', en: 'Electrical signals travel through wires at nearly the speed of light: that’s why the lamp turns on the moment you flip the switch.' },
    diff: 3,
  },
  'w4-1': {
    idea: { es: 'Un empujoncito puede desatar algo enorme: cada dominó libera energía y empuja al siguiente.', en: 'A tiny push can unleash something huge: each domino releases energy and pushes the next.' },
    ask: { es: '¿Alcanza con tirar el primer dominó para que caigan todos?', en: 'Is knocking down the first domino enough to topple them all?' },
    fact: { es: 'Un dominó puede tirar a otro 1,5 veces más grande. Con 29 fichas, cada una más grande, ¡la última sería tan alta como un edificio!', en: 'A domino can topple one 1.5 times bigger. With 29 growing dominoes, the last would be as tall as a skyscraper!' },
    diff: 1,
  },
  'w4-2': {
    idea: { es: 'La palanca gira sobre un punto de apoyo: si un lado baja, el otro sube.', en: 'A lever turns on a pivot: when one side goes down, the other goes up.' },
    ask: { es: 'Si la bola de acero cae de más alto, ¿la pelota vuela más o menos?', en: 'If the steel ball drops from higher, will the ball fly more or less?' },
    fact: { es: 'Arquímedes dijo: "Dadme un punto de apoyo y moveré el mundo". Con una palanca lo bastante larga, ¡tenía razón!', en: 'Archimedes said: “Give me a place to stand and I will move the world.” With a long enough lever, he was right!' },
    diff: 2,
  },
  'w4-3': {
    idea: { es: 'En un invento en cadena, cada paso provoca el siguiente. Pensá de atrás para adelante.', en: 'In a chain invention, each step causes the next. Think backwards from the goal.' },
    ask: { es: '¿Qué tiene que apretar el botón? ¿Y qué tiene que mover a eso?', en: 'What has to press the button? And what has to move that?' },
    fact: { es: 'Los ingenieros usan "diagramas de causa y efecto" para encontrar fallas: preguntan "¿por qué?" paso a paso, igual que vos.', en: 'Engineers use “cause and effect diagrams” to find faults: they ask “why?” step by step, just like you.' },
    diff: 2,
  },
  'w4-4': {
    idea: { es: 'La catapulta lanza hacia el lado donde cae el peso. ¡Ubicala con cuidado!', en: 'A catapult launches toward the side where the weight lands. Place it carefully!' },
    ask: { es: '¿De qué lado del balancín tiene que caer la bola de acero?', en: 'On which side of the seesaw should the steel ball land?' },
    fact: { es: 'Hace casi 2.000 años ya existían catapultas que lanzaban piedras a cientos de metros, usando palancas y cuerdas retorcidas.', en: 'Almost 2,000 years ago, catapults could hurl stones hundreds of meters using levers and twisted ropes.' },
    diff: 3,
  },
  'w4-5': {
    idea: { es: 'Gravedad, dominós, electricidad y viento, todo junto. Seguí el camino de la energía.', en: 'Gravity, dominoes, electricity and wind, all together. Follow the path of the energy.' },
    ask: { es: '¿Cuál es el primer paso de la cadena? ¿Y el último?', en: 'What’s the first step of the chain? And the last?' },
    fact: { es: 'Hay concursos de inventos en cadena donde equipos arman inventos de cientos de pasos solo para hacer algo simple, ¡como regar una planta!', en: 'There are chain-invention contests where teams build inventions with hundreds of steps just to do something simple, like water a plant!' },
    diff: 4,
  },
  'w5-1': {
    idea: { es: 'El péndulo va más rápido abajo de todo. Si se corta la cuerda, la pelota sigue en la dirección que llevaba.', en: 'A pendulum is fastest at the bottom. If the rope is cut, the ball keeps the direction it had.' },
    ask: { es: 'Si cortás la cuerda abajo de todo, ¿la pelota sale hacia arriba, hacia abajo o de costado?', en: 'If you cut the rope at the very bottom, does the ball fly up, down or sideways?' },
    fact: { es: 'Los relojes de péndulo usaron durante 300 años esta idea: cada ida y vuelta tarda siempre lo mismo.', en: 'Pendulum clocks used this idea for 300 years: each swing always takes the same time.' },
    diff: 2,
  },
  'w5-2': {
    idea: { es: 'En una polea, si un lado baja el otro sube. Gana el lado más pesado.', en: 'In a pulley, when one side goes down the other goes up. The heavier side wins.' },
    ask: { es: '¿Qué pasa si colgás algo más liviano que la caja?', en: 'What happens if you hang something lighter than the crate?' },
    fact: { es: 'Las pirámides y los castillos se construyeron con poleas y palancas, sin motores.', en: 'Pyramids and castles were built with pulleys and levers, without motors.' },
    diff: 2,
  },
  'w5-3': {
    idea: { es: 'El cohete empuja gas hacia atrás y el gas lo empuja hacia adelante: acción y reacción.', en: 'The rocket pushes gas backward and the gas pushes it forward: action and reaction.' },
    ask: { es: 'Si lo ponés derechito para arriba, ¿llega a la canasta?', en: 'If you point it straight up, will it reach the basket?' },
    fact: { es: 'Para llegar a la órbita, un cohete tiene que ir a unos 28.000 km/h: ¡daría la vuelta a la Tierra en hora y media!', en: 'To reach orbit, a rocket must go about 28,000 km/h: it would circle the Earth in an hour and a half!' },
    diff: 3,
  },
  'w5-4': {
    idea: { es: 'Sin aire no hay rozamiento del aire, ni viento, ni flotación.', en: 'Without air there’s no air drag, no wind and no floating.' },
    ask: { es: 'Sin aire, ¿el globo sube, baja o se queda quieto?', en: 'Without air, does the balloon go up, down or stay still?' },
    fact: { es: 'En el espacio no hay aire: por eso los astronautas usan trajes con su propio aire, y no se escucha ningún sonido.', en: 'There’s no air in space: that’s why astronauts wear suits with their own air, and no sound can be heard.' },
    diff: 3,
  },
  'w5-5': {
    idea: { es: 'Cortar en el momento justo decide hacia dónde vuela la bola. El resto lo hace la cadena.', en: 'Cutting at the right moment decides where the ball flies. The chain does the rest.' },
    ask: { es: '¿Dónde tiene que estar la bola cuando la soltás para que caiga sobre el botón?', en: 'Where must the ball be when you release it so it lands on the button?' },
    fact: { es: 'Los fuegos artificiales también son cohetes: la pólvora empuja hacia abajo y el cohete sube.', en: 'Fireworks are rockets too: the powder pushes down and the rocket goes up.' },
    diff: 4,
  },
  'w6-1': {
    idea: { es: 'En el agua, lo menos denso que el agua flota y lo más denso se hunde.', en: 'In water, things less dense than water float and denser things sink.' },
    ask: { es: '¿Cuál de las tres cosas va a llegar al fondo?', en: 'Which of the three things will reach the bottom?' },
    fact: { es: 'Los barcos gigantes de acero flotan porque por dentro están llenos de aire: en total son menos densos que el agua.', en: 'Huge steel ships float because they\u2019re full of air inside: overall they\u2019re less dense than water.' },
    diff: 1,
  },
  'w6-2': {
    idea: { es: 'Los engranajes que se tocan giran al revés. Cada uno empuja al siguiente con sus dientes.', en: 'Touching gears turn in opposite directions. Each one pushes the next with its teeth.' },
    ask: { es: 'Si el motor gira para un lado, ¿para dónde gira la paleta?', en: 'If the motor turns one way, which way does the paddle turn?' },
    fact: { es: 'Un reloj de agujas tiene engranajes adentro: uno hace que la aguja de los minutos gire 12 veces más rápido que la de las horas.', en: 'A clock with hands has gears inside: one makes the minute hand turn 12 times faster than the hour hand.' },
    diff: 2,
  },
  'w6-3': {
    idea: { es: 'Polos iguales se empujan; polos distintos se atraen.', en: 'Like poles push apart; opposite poles attract.' },
    ask: { es: '¿Qué polo tiene que mirar hacia la barra para empujarla?', en: 'Which pole has to face the bar to push it?' },
    fact: { es: 'Algunos trenes súper rápidos flotan sobre las vías gracias a imanes que se empujan. ¡No tocan los rieles!', en: 'Some super-fast trains float above the track thanks to magnets pushing apart. They never touch the rails!' },
    diff: 3,
  },
  'w6-4': {
    idea: { es: 'La luz va en línea recta y rebota en los espejos con el mismo ángulo con que llega.', en: 'Light goes in straight lines and bounces off mirrors at the same angle it arrives.' },
    ask: { es: 'Si el espejo está inclinado a 45°, ¿hacia dónde sale la luz?', en: 'If the mirror is tilted at 45°, which way does the light go?' },
    fact: { es: 'La luz del Sol tarda unos 8 minutos en llegar a la Tierra, ¡viajando a 300.000 kilómetros por segundo!', en: 'Sunlight takes about 8 minutes to reach Earth, travelling at 300,000 kilometres per second!' },
    diff: 3,
  },
  'w6-5': {
    idea: { es: 'La luz puede volverse electricidad, y la electricidad, movimiento.', en: 'Light can become electricity, and electricity can become motion.' },
    ask: { es: '¿Cuál es el primer paso de esta cadena: la luz, el motor o la pelota?', en: 'What\u2019s the first step of this chain: the light, the motor or the ball?' },
    fact: { es: 'Los faros de verdad usan lentes enormes para que su luz se vea a más de 30 kilómetros en el mar.', en: 'Real lighthouses use huge lenses so their light can be seen more than 30 kilometres out at sea.' },
    diff: 4,
  },
  'w7-1': {
    idea: { es: 'En la Luna la gravedad es 6 veces más débil: todo cae despacio y vuela lejos.', en: 'On the Moon gravity is 6 times weaker: everything falls slowly and flies far.' },
    ask: { es: '¿Vas a necesitar un salto más fuerte o más suave que en la Tierra?', en: 'Will you need a stronger or a gentler jump than on Earth?' },
    fact: { es: 'En la Luna podrías saltar unos 3 metros de alto. ¡Pero el traje espacial pesa casi lo mismo que vos!', en: 'On the Moon you could jump about 3 meters high. But the spacesuit weighs almost as much as you do!' },
    diff: 3,
  },
  'w7-2': {
    idea: { es: 'Cada material responde a fuerzas distintas. Y no todas las piezas de la caja sirven.', en: 'Each material responds to different forces. And not every part in the box is useful.' },
    ask: { es: '¿Qué pieza vas a dejar sin usar? ¿Por qué?', en: 'Which part will you leave unused? Why?' },
    fact: { es: 'En los centros de reciclaje usan imanes gigantes para separar las latas de acero de las de aluminio.', en: 'Recycling centers use giant magnets to separate steel cans from aluminum ones.' },
    diff: 4,
  },
  'w7-3': {
    idea: { es: 'La energía pasa de una forma a otra: caída, arrastre, electricidad, viento.', en: 'Energy passes from one form to another: falling, dragging, electricity, wind.' },
    ask: { es: '¿Qué tiene que tocar el botón? ¿Puede llegar rodando?', en: 'What has to touch the button? Can it roll there?' },
    fact: { es: 'Una represa hace lo mismo: el agua cae, mueve una turbina y la turbina genera la electricidad de tu casa.', en: 'A dam does the same: water falls, spins a turbine and the turbine makes the electricity for your home.' },
    diff: 4,
  },
  'w7-4': {
    idea: { es: 'Con gravedad fuerte los saltos son cortos: vas a necesitar más impulso o más pasos.', en: 'With strong gravity jumps are short: you’ll need more push or more steps.' },
    ask: { es: '¿Llega la pelota al estante con un solo rebote?', en: 'Can the ball reach the shelf with just one bounce?' },
    fact: { es: 'Júpiter es tan grande que dentro entrarían más de 1.300 planetas Tierra.', en: 'Jupiter is so big that more than 1,300 Earths would fit inside it.' },
    diff: 4,
  },
  'w7-5': {
    idea: { es: 'Buscá la acción que dispara todo lo demás. A veces un solo paso resuelve tres problemas.', en: 'Find the action that triggers everything else. Sometimes one step solves three problems.' },
    ask: { es: '¿Qué tienen en común el ventilador, la cinta y la lámpara?', en: 'What do the fan, the belt and the lamp have in common?' },
    fact: { es: 'Las grandes inventos en cadena de los concursos se planifican al revés: primero el final, después cada paso hacia atrás.', en: 'The big contest chain inventions are planned in reverse: the ending first, then each step backwards.' },
    diff: 5,
  },
};

export const BRIEFS: Record<string, Brief> = { ...BASE_BRIEFS, ...WORLD8_BRIEFS, ...WORLD9_BRIEFS, ...WORLD10_BRIEFS, ...PLUS_BRIEFS };
