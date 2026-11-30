import type { LStr } from '../core/types';
import { WORLD8_CLUES } from './world8';
import { WORLD9_CLUES } from './world9';
import { WORLD10_CLUES } from './world10';
import { PLUS_CLUES } from './plus';

/**
 * Chispa's clues: up to three per level, asked for by the player.
 * They make the child THINK instead of telling the answer:
 *  1. look: what to notice on the board (a question)
 *  2. think: the physics idea that unlocks it (a question or a nudge)
 *  3. try: a more concrete suggestion, still not the exact solution
 */
export const BASE_CLUES: Record<string, [LStr, LStr, LStr]> = {
  // ======================================================== WORLD 1: the backyard (gravity, ramps, friction)
  'w1-1': [
    { es: '¿Para dónde va a caer la pelota cuando arranque el invento? ¿Y dónde está la canasta?', en: 'Which way will the ball fall when the invention starts? And where is the basket?' },
    { es: 'La gravedad solo tira para abajo. ¿Qué cosa podría cambiarle el camino mientras cae?', en: 'Gravity only pulls down. What could change the ball’s path while it falls?' },
    { es: 'Pensá en un tobogán de plaza: ¿qué lado tiene que quedar más alto y cuál más bajo?', en: 'Think of a playground slide: which end should be higher and which lower?' },
  ],
  'w1-2': [
    { es: 'Fijate: ¿qué pasa con la pelota si cae sobre el techo de ladrillos y nadie la ayuda?', en: 'Look: what happens to the ball if it lands on the brick ledge with no help?' },
    { es: 'Una rampa manda la pelota para un solo lado. ¿Cuántas veces tiene que cambiar de dirección para llegar abajo?', en: 'A ramp sends the ball one way only. How many times does it need to change direction to get down there?' },
    { es: 'Probá pensar el camino en dos partes: primero sacarla del techo, después traerla de vuelta.', en: 'Try thinking of the path in two parts: first get it off the ledge, then bring it back.' },
  ],
  'w1-3': [
    { es: 'Mirá dónde arranca cada bola y dónde están las canastas. ¿Cada una tiene su camino?', en: 'Look where each ball starts and where the baskets are. Does each one have its own path?' },
    { es: '¿Te parece que la bola pesada va a caer más rápido que la liviana? Activá la cámara lenta y fijate.', en: 'Do you think the heavy ball will fall faster than the light one? Turn on slow motion and see.' },
    { es: 'Tenés dos tablas y dos bolas… ¿hacia qué lado tendría que bajar cada rampa?', en: 'You have two planks and two balls… which way should each ramp slope?' },
  ],
  'w1-4': [
    { es: 'Si la pelota cae derechito, ¿llega a la torre? ¿Qué le falta para llegar tan lejos?', en: 'If the ball falls straight down, does it reach the tower? What does it need to get that far?' },
    { es: 'Algo que se mueve quiere seguir moviéndose. ¿Qué pasa si la pelota sale de la rampa ya yendo para adelante?', en: 'A moving thing wants to keep moving. What happens if the ball leaves the ramp already going forward?' },
    { es: 'Prendé el rastro y probá varias rampas: ¿la curva cambia si la rampa es más larga o más acostada?', en: 'Turn on trails and try a few ramps: does the curve change if the ramp is longer or flatter?' },
  ],
  'w1-5': [
    { es: 'La caja no tiene ruedas. ¿Qué hace cuando cae sobre una tabla casi plana?', en: 'The crate has no wheels. What does it do when it lands on an almost flat plank?' },
    { es: 'El rozamiento frena lo que se arrastra. ¿Qué podés cambiar en la rampa para que la gravedad le gane al rozamiento?', en: 'Friction slows things that slide. What can you change about the ramp so gravity beats friction?' },
    { es: 'Además de llegar al muro, la caja tiene que pasarlo. ¿La segunda tabla podría ayudarla a seguir viaje?', en: 'Besides reaching the wall, the crate has to get past it. Could the second plank help it keep going?' },
  ],
  // ======================================================== WORLD 2: the toy shop (bounces and energy)
  'w2-1': [
    { es: 'Ese muro es altísimo. ¿Rodando se puede pasar, o hace falta otra cosa?', en: 'That wall is really tall. Can you get past by rolling, or do you need something else?' },
    { es: 'Un resorte aplastado devuelve el empujón. ¿Hacia dónde empuja el trampolín cuando la pelota lo aplasta?', en: 'A squashed spring pushes back. Which way does the trampoline push when the ball squashes it?' },
    { es: 'Si el trampolín está derechito, la pelota sube y baja en el mismo lugar. ¿Qué pasa si lo inclinás un poco?', en: 'If the trampoline is flat, the ball just goes up and down in place. What happens if you tilt it a bit?' },
  ],
  'w2-2': [
    { es: 'Fijate en el techo largo y en la pared que tapa la canasta. ¿Por dónde puede pasar la pelota?', en: 'Look at the long ceiling and the wall hiding the basket. Where can the ball get through?' },
    { es: 'La pelota rebota con el mismo ángulo con que llega. ¿Qué pasa con su camino si inclinás el trampolín?', en: 'The ball bounces off at the same angle it arrives. What happens to its path if you tilt the trampoline?' },
    { es: 'Primero hacé que la pelota pase por encima de todo, aunque se pase de largo. Después mirá con el rastro por dónde se escapa: ahí hay trabajo para la tabla.', en: 'First get the ball over everything, even if it overshoots. Then use trails to see where it escapes: that’s a job for the plank.' },
  ],
  'w2-3': [
    { es: 'Mirá la altura de la pelota y la del estante con la canasta. ¿Cuál está más arriba?', en: 'Compare the ball’s height with the shelf’s height. Which one is higher?' },
    { es: 'Bajando, la altura se vuelve velocidad; subiendo, la velocidad se vuelve altura. ¿Puede subir más alto de donde salió?', en: 'Going down, height turns into speed; going up, speed turns back into height. Can it climb higher than where it started?' },
    { es: 'Pensá en un skatepark: ¿qué necesita la pelota antes de empezar a subir?', en: 'Think of a skatepark: what does the ball need before it starts climbing?' },
  ],
  'w2-4': [
    { es: 'La canasta está muy alta y muy lejos. ¿Un solo salto alcanza para llegar?', en: 'The basket is very high and very far. Is a single jump enough?' },
    { es: 'Cada rebote le devuelve energía a la pelota. ¿Qué pasa si después de un salto cae sobre otro trampolín?', en: 'Each bounce gives the ball energy back. What happens if after one jump it lands on another trampoline?' },
    { es: 'Mirá con el rastro dónde aterriza la pelota después del primer salto. ¡Ese es un buen lugar para pensar!', en: 'Use trails to see where the ball lands after the first jump. That’s a good spot to think about!' },
  ],
  'w2-5': [
    { es: 'Fijate: ¿qué hace la bola de acero cuando cae al piso? ¿Y la pelota de goma?', en: 'Look: what does the steel ball do when it hits the floor? And the rubber ball?' },
    { es: 'El acero casi no se aplasta, así que no devuelve la energía del golpe. ¿Qué cosa sí se aplasta y la devuelve?', en: 'Steel barely squashes, so it doesn’t give back the energy of the hit. What does squash and give it back?' },
    { es: 'Las dos bolas tienen que viajar hasta el mismo estante. ¿Cuántos saltadores necesitás y dónde arranca cada bola?', en: 'Both balls have to travel to the same shelf. How many bouncers do you need, and where does each ball start?' },
  ],
  // ======================================================== WORLD 3: the wind workshop (air, magnets, forces)
  'w3-1': [
    { es: 'Cuando arranque el invento, ¿el globo va a caer o va a subir?', en: 'When the invention starts, will the balloon fall or rise?' },
    { es: 'El aire empuja al globo para arriba. Cuando choque con la tabla inclinada, ¿para qué lado se va a escurrir?', en: 'Air pushes the balloon up. When it bumps the tilted plank, which way will it slide?' },
    { es: 'Seguí con el dedo el viaje del globo hasta donde se queda quieto. ¿Y si el cactus lo espera ahí… con las púas para el lado correcto?', en: 'Trace the balloon’s trip with your finger to where it stops. What if the cactus waited there… with its spikes facing the right way?' },
  ],
  'w3-2': [
    { es: 'El globo sube y queda pegado al techo. ¿Se va a mover solo hacia el cactus?', en: 'The balloon rises and sticks to the ceiling. Will it move to the cactus on its own?' },
    { es: 'Sin una fuerza, nada cambia su movimiento. ¿Qué cosa de tu caja puede empujar sin tocar?', en: 'Without a force, nothing changes how it moves. What in your box can push without touching?' },
    { es: 'El viento empuja para un solo lado. ¿De qué lado del globo tendría que soplar, y a qué altura?', en: 'Wind pushes one way only. Which side of the balloon should it blow from, and at what height?' },
  ],
  'w3-3': [
    { es: '¿Dónde va a caer la caja? ¿Y dónde está la canasta, del otro lado del muro?', en: 'Where will the crate land? And where is the basket, on the other side of the wall?' },
    { es: 'El rozamiento no solo frena: también agarra. ¿Qué pasa con algo apoyado sobre una superficie que se mueve?', en: 'Friction doesn’t only slow things: it also grips. What happens to something resting on a moving surface?' },
    { es: '¿Y si la caja no cae al piso sino sobre algo que se mueve hacia la canasta? Fijate a qué altura la podrías atajar.', en: 'What if the crate didn’t land on the floor but on something moving toward the basket? Think about how high you could catch it.' },
  ],
  'w3-4': [
    { es: 'La bola de acero cae derechito… ¿hacia qué lado tendría que desviarse para llegar a la canasta?', en: 'The steel ball drops straight down… which way does it need to swerve to reach the basket?' },
    { es: 'El imán tira del acero sin tocarlo, y cuanto más cerca, más fuerte. ¿Qué pasa si está muy lejos de la bola?', en: 'The magnet pulls steel without touching, and the closer, the stronger. What happens if it’s very far from the ball?' },
    { es: 'Probá primero acercar la bola hacia el muro con una rampa. Después pensá dónde el imán puede darle el último tirón.', en: 'Try first moving the ball toward the wall with a ramp. Then think where the magnet could give it the last tug.' },
  ],
  'w3-5': [
    { es: 'El ventilador está apagado. ¿Qué tiene que pasar para que se prenda?', en: 'The fan is switched off. What has to happen for it to turn on?' },
    { es: 'El botón cierra un circuito: una cosa chiquita provoca algo grande. ¿Quién podría apretarlo en este invento?', en: 'The button closes a circuit: something small causes something big. Who could press it in this invention?' },
    { es: 'La pelota está lejos del botón. Pensá un camino de rampas para llevarla… ¿te hacen falta todas las piezas de la caja?', en: 'The ball is far from the button. Plan a path of ramps to get it there… do you need every part in the box?' },
  ],
  // ======================================================== WORLD 4: the factory (levers and chain reactions)
  'w4-1': [
    { es: 'Mirá dónde está la pelota y dónde empieza la fila de dominós. ¿Se van a encontrar solos?', en: 'Look where the ball is and where the row of dominoes starts. Will they meet on their own?' },
    { es: 'Una pelota que viene rodando trae energía de movimiento. ¿Cómo hacés para que la pelota se acerque a la fila?', en: 'A rolling ball carries motion energy. How can you get the ball moving toward the row?' },
    { es: 'Si la pelota llega muy despacito, quizás el dominó ni se mueve. ¿Qué cambia si la rampa arranca más arriba?', en: 'If the ball arrives very slowly, the domino might not even budge. What changes if the ramp starts higher?' },
  ],
  'w4-2': [
    { es: 'La pelota está sentada en una punta del balancín. ¿Qué pasa con esa punta si la otra baja de golpe?', en: 'The ball sits on one end of the seesaw. What happens to that end if the other one drops suddenly?' },
    { es: 'En una palanca, si un lado baja, el otro sube. ¿Qué pasaría si algo pesado aterriza de golpe en la punta vacía?', en: 'On a lever, when one side goes down, the other goes up. What would happen if something heavy suddenly landed on the empty end?' },
    { es: 'Fijate para qué lado queda la canasta. Y probá soltar la bola de acero desde distintas alturas: ¿cambia el vuelo?', en: 'Notice which side the basket is on. And try dropping the steel ball from different heights: does the flight change?' },
  ],
  'w4-3': [
    { es: 'Mirá el final del invento: ¿qué toca el último dominó cuando cae?', en: 'Look at the end of the invention: what does the last domino hit when it falls?' },
    { es: 'Pensalo de atrás para adelante: luz ← botón ← dominós ← ¿qué cosa?', en: 'Think backwards: light ← button ← dominoes ← what?' },
    { es: 'Esta vez la pelota también la ponés vos. ¿Desde dónde tendría que arrancar para llegar con fuerza?', en: 'This time you place the ball too. Where should it start so it arrives with some punch?' },
  ],
  'w4-4': [
    { es: '¿Para dónde va a caer la bola de acero? Fijate bien qué hay justo debajo.', en: 'Where will the steel ball fall? Look closely at what’s right below it.' },
    { es: 'La palanca convierte la fuerza de la bola pesada en velocidad del otro lado. ¿Qué necesita haber en ese otro lado?', en: 'The lever turns the heavy ball’s force into speed on the other side. What needs to be on that other side?' },
    { es: 'Probá varias posiciones del balancín y mirá hacia dónde sale disparada la pelota. ¿La tabla fija te puede ayudar?', en: 'Try a few seesaw positions and watch where the ball shoots off. Can the fixed plank help you?' },
  ],
  'w4-5': [
    { es: '¿Qué cosa prende el ventilador y la luz? Seguí los pasos del invento desde el final.', en: 'What turns on the fan and the light? Follow the invention’s steps from the end.' },
    { es: 'Es una reacción en cadena: si se mueve la primera pieza, las demás se encadenan solas. ¿Qué pieza tiene que llegar a los dominós?', en: 'It’s a chain reaction: once the first piece moves, the rest follow on their own. What has to reach the dominoes?' },
    { es: 'Mirá dónde está la pelota y dónde están los dominós. ¿Hace falta un camino largo o alcanza con uno corto?', en: 'Look where the ball is and where the dominoes are. Do you need a long path, or will a short one do?' },
  ],
  // ======================================================== WORLD 5: the fair (ropes, pulleys, pendulums, rockets)
  'w5-1': [
    { es: 'Mirá la pelota hamacándose. ¿En qué parte del viaje va más rápido? ¿Y para qué lado?', en: 'Watch the ball swing. Where in its trip is it fastest? And which way is it going?' },
    { es: 'Si la cuerda se corta, la pelota sigue en la dirección que llevaba en ese instante. ¿Qué dirección te conviene?', en: 'If the rope is cut, the ball keeps going the way it was moving at that instant. Which direction do you want?' },
    { es: 'La tijera corta cuando la cuerda pasa por ella. ¿En qué lugar del recorrido la pondrías?', en: 'The scissors cut when the rope swings through them. Where along the swing would you put them?' },
  ],
  'w5-2': [
    { es: 'La caja cuelga de un lado de la polea. ¿Qué hay del otro lado de la cuerda?', en: 'The crate hangs on one side of the pulley. What’s on the other side of the rope?' },
    { es: 'En una polea gana el lado más pesado: si uno baja, el otro sube. ¿Qué tendría que pesar lo que cuelgues?', en: 'On a pulley, the heavier side wins: when one goes down, the other goes up. How heavy should the thing you hang be?' },
    { es: 'Tenés tres cosas en la caja. Comparalas con la caja de madera: ¿cuál podría ganarle?', en: 'You have three things in the box. Compare them with the wooden crate: which could beat it?' },
  ],
  'w5-3': [
    { es: 'La canasta está en lo más alto, detrás de un muro. ¿Qué pieza puede subir sola, sin rampas ni rebotes?', en: 'The basket is way up high, behind a wall. Which part can go up on its own, without ramps or bounces?' },
    { es: 'El cohete empuja los gases para atrás y los gases lo empujan para adelante. ¿Hacia dónde apunta "adelante"?', en: 'The rocket pushes gas backward and the gas pushes it forward. Which way is “forward”?' },
    { es: 'Si apunta derecho para arriba, sube y sube pero no avanza. ¿Qué pasa si lo inclinás? ¿Te sirven todas las piezas?', en: 'Pointing straight up, it climbs and climbs but doesn’t move sideways. What if you tilt it? Do you need every part?' },
  ],
  'w5-4': [
    { es: 'Acá no hay aire{n,}. En la Tierra la pluma baja flotando despacito… ¿y acá, qué camino va a hacer?', en: 'There’s no air here{n,}. On Earth the feather floats down slowly… what path will it take here?' },
    { es: 'Sin aire nada frena a la pluma ni empuja al globo para arriba. ¿Todo cae igual que una piedra?', en: 'Without air, nothing slows the feather or pushes the balloon up. Does everything fall like a stone?' },
    { es: 'Pensá dónde va a terminar cada cosa si cae derecho. ¿Y el ventilador… tiene algo para soplar?', en: 'Think where each thing ends up if it drops straight down. And the fan… does it have anything to blow?' },
  ],
  'w5-5': [
    { es: 'Mirá todas las piezas fijas: ¿qué prende el cohete y la luz?', en: 'Look at all the fixed parts: what lights the rocket and the lamp?' },
    { es: 'La bola del péndulo gana velocidad al bajar. Si cortás la cuerda, ¿adónde la puede llevar esa velocidad?', en: 'The pendulum ball speeds up as it swings down. If you cut the rope, where could that speed carry it?' },
    { es: 'Fijate para dónde vuela el cohete cuando se prende. ¿Llega solo al estante, o necesita que algo lo desvíe?', en: 'Watch which way the rocket flies when it lights up. Does it reach the shelf on its own, or does something need to steer it?' },
  ],
  // ======================================================== WORLD 6: the lighthouse (water, gears, poles, light)
  'w6-1': [
    { es: 'El botón está en el fondo del agua. ¿Todo lo que cae en el agua llega hasta abajo?', en: 'The button is at the bottom of the water. Does everything that falls in reach the bottom?' },
    { es: 'El agua empuja para arriba a todo lo que entra. ¿Qué cosas le ganan a ese empujón?', en: 'Water pushes up on everything that goes in. Which things beat that push?' },
    { es: 'Pensá en la pileta o la bañadera: ¿qué flota, la madera, la goma o el metal?', en: 'Think of a pool or a bathtub: what floats, wood, rubber or metal?' },
  ],
  'w6-2': [
    { es: 'Mirá el motor y la paleta. ¿Se están tocando? ¿Qué hay en el hueco entre los dos?', en: 'Look at the motor and the paddle. Are they touching? What’s in the gap between them?' },
    { es: 'Los dientes de un engranaje empujan a los del vecino. ¿Qué pasa si hay un engranaje que no toca a nadie?', en: 'A gear’s teeth push its neighbor’s. What happens with a gear that touches nothing?' },
    { es: 'El engranaje nuevo tiene que llenar justo ese hueco. ¿Qué tamaño te parece que entra?', en: 'The new gear has to fill exactly that gap. What size do you think fits?' },
  ],
  'w6-3': [
    { es: 'Fijate en los colores del imán de barra: ¿qué polo mira para cada lado?', en: 'Look at the bar magnet’s colors: which pole faces which way?' },
    { es: 'Polos iguales se empujan y polos distintos se atraen. ¿Querés que la barra se acerque o que se aleje?', en: 'Like poles push apart and opposite poles attract. Do you want the bar to come closer or move away?' },
    { es: 'Para empujar la barra hacia la canasta, ¿de qué lado pondrías tu imán? Si hace lo contrario, ¡no está mal: fijate qué polo le muestra!', en: 'To push the bar toward the basket, which side would you put your magnet on? If it does the opposite, no problem: check which pole it’s showing!' },
  ],
  'w6-4': [
    { es: 'Seguí la luz de la linterna: ¿dónde choca? ¿Dónde está el panel solar?', en: 'Follow the flashlight’s beam: where does it hit? Where is the solar panel?' },
    { es: 'La luz viaja en línea recta y rebota en un espejo con el mismo ángulo con que llega. ¿Cómo podés hacerla doblar?', en: 'Light travels straight and bounces off a mirror at the same angle it arrives. How can you make it turn a corner?' },
    { es: 'Un espejo dobla la luz una vez. Para pasar por encima de la pared, ¿cuántas veces tiene que doblar?', en: 'One mirror turns the light once. To get over the wall, how many times does it need to turn?' },
  ],
  'w6-5': [
    { es: 'Hay dos problemas para resolver. ¿Qué cosa no le llega al panel solar? ¿Y qué no le llega a la paleta?', en: 'There are two problems to solve. What isn’t reaching the solar panel? And what isn’t reaching the paddle?' },
    { es: 'Luz → electricidad → giro → pelota. ¿En qué pasos de esa cadena se corta el camino?', en: 'Light → electricity → spin → ball. At which steps does the chain break?' },
    { es: '¿Te acordás cómo resolviste los niveles del espejo y del engranaje? ¡Acá se juntan los dos!', en: 'Remember how you solved the mirror level and the gear level? Here they come together!' },
  ],
  // ======================================================== WORLD 7: the lab (other planets, combined inventions)
  'w7-1': [
    { es: 'En la Luna todo pesa menos. ¿Cómo te imaginás que va a ser un salto acá?', en: 'On the Moon everything weighs less. What do you think a jump will be like here?' },
    { es: 'Con poca gravedad, la pelota tarda muchísimo en volver a bajar. Mientras está en el aire, ¿cuánto avanza para adelante?', en: 'With little gravity, the ball takes ages to come back down. While it’s in the air, how far does it travel forward?' },
    { es: 'Si el invento se pasa de largo, no le agregues fuerza: probá con algo más suave. ¿Hacen falta todas las piezas?', en: 'If your invention overshoots, don’t add more power: try something gentler. Do you need every part?' },
  ],
  'w7-2': [
    { es: 'Una bola es de acero y la otra de goma. ¿Hacia dónde tiene que ir cada una para llegar a la canasta del medio?', en: 'One ball is steel and the other is rubber. Which way does each need to go to reach the middle basket?' },
    { es: 'No todas las fuerzas sirven para todo. ¿Qué pieza tira del acero pero no de la goma? ¿Y qué le sirve a la goma?', en: 'Not every force works on everything. Which part pulls steel but not rubber? And what works for rubber?' },
    { es: 'Resolvé una bola a la vez. Y pensá: ¿el ventilador puede mover una bola de acero?', en: 'Solve one ball at a time. And think: can a fan move a steel ball?' },
  ],
  'w7-3': [
    { es: 'Mirá cómo cae la caja. ¿Rueda como una pelota o se queda donde aterriza?', en: 'Watch how the crate falls. Does it roll like a ball, or stay where it lands?' },
    { es: 'Altura → movimiento → electricidad → viento. La caja ya tiene altura… ¿cómo convertís eso en un viaje hasta el botón?', en: 'Height → motion → electricity → wind. The crate already has height… how do you turn that into a trip to the button?' },
    { es: 'Lo que se arrastra necesita ayuda para viajar lejos. ¿Qué pieza de tu caja puede llevar algo que no rueda?', en: 'Things that slide need help to travel far. Which part in your box can carry something that doesn’t roll?' },
  ],
  'w7-4': [
    { es: 'En Júpiter todo cae rapidísimo{n,}. ¿Qué tan alto llega un salto acá comparado con la Tierra?', en: 'On Jupiter everything falls super fast{n,}. How high does a jump get here compared with Earth?' },
    { es: 'Con más gravedad, la pelota pierde altura enseguida. ¿Cómo podés darle energía más de una vez en el camino?', en: 'With more gravity, the ball loses height right away. How can you give it energy more than once along the way?' },
    { es: 'Mirá con el rastro dónde cae la pelota después del primer salto. ¿Qué podría estar esperándola ahí?', en: 'Use trails to see where the ball lands after the first jump. What could be waiting for it there?' },
  ],
  'w7-5': [
    { es: 'Fijate en el botón de arriba del muro: ¿cuántas cosas se prenden cuando lo apretan?', en: 'Look at the button on top of the wall: how many things turn on when it’s pressed?' },
    { es: 'Pensalo de atrás para adelante: las tres metas dependen de una sola cosa. ¿Qué tiene que pasar justo antes?', en: 'Think backwards: all three goals depend on one single thing. What has to happen right before it?' },
    { es: 'La pelota está abajo a la izquierda y los dominós arriba del muro. ¿Qué pieza la puede mandar para arriba? ¿Necesitás todo lo de la caja?', en: 'The ball starts low on the left and the dominoes are up on the wall. Which part could send it upward? Do you need everything in the box?' },
  ],
};

export const CLUES: Record<string, [LStr, LStr, LStr]> = { ...BASE_CLUES, ...WORLD8_CLUES, ...WORLD9_CLUES, ...WORLD10_CLUES, ...PLUS_CLUES };
