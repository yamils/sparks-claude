import type { LStr } from './core/types';

/**
 * The story told by Chispa (original script).
 *
 * Grandma Bolt ("la Abuela Tuerca"), the inventor who built Chispa, left on a
 * trip around the world. She left the town's Great Invention unfinished: the
 * machine that lights up the Spark Festival. Each world hides one piece and
 * teaches the idea that makes that piece work. The player is the apprentice
 * (inventor / inventora) who helps Chispa finish it.
 *
 * Writing rules: max ~2 short sentences per line, warm humour, one physics idea
 * per scene, the child is always the hero, never scolded. {inv} = inventor /
 * inventora, {n} = name (both optional).
 */

export interface Piece { icon: string; name: LStr }
export interface Scene { id: string; title: LStr; lines: LStr[]; piece?: Piece; mood?: 'happy' | 'wow' }

export const PIECES: Record<number, Piece> = {
  1: { icon: '🛞', name: { es: 'la Rueda que Rueda', en: 'the Rolling Wheel' } },
  2: { icon: '🌀', name: { es: 'el Resorte Saltarín', en: 'the Bouncy Spring' } },
  3: { icon: '🪁', name: { es: 'la Hélice del Viento', en: 'the Wind Propeller' } },
  4: { icon: '⚙️', name: { es: 'el Engranaje Maestro', en: 'the Master Gear' } },
  5: { icon: '🪢', name: { es: 'la Cuerda Dorada', en: 'the Golden Rope' } },
  6: { icon: '💡', name: { es: 'el Corazón de Luz', en: 'the Heart of Light' } },
};

/** Second arc (worlds 8–10): the three parts that make the town clock tick again. */
export const CLOCK_PIECES: Record<number, Piece> = {
  8: { icon: '💎', name: { es: 'el Cristal Cantor', en: 'the Singing Crystal' } },
  9: { icon: '🔍', name: { es: 'la Lente Estelar', en: 'the Star Lens' } },
  10: { icon: '🔔', name: { es: 'la Campana del Tiempo', en: 'the Bell of Time' } },
};

const L = (es: string, en: string): LStr => ({ es, en });

export const SCENES: Record<string, Scene> = {
  prologue: {
    id: 'prologue', title: L('Una carta en el taller', 'A letter in the workshop'), mood: 'wow',
    lines: [
      L('¡{Inv} {n}, mirá lo que encontré debajo de la mesa! Es una carta de la Abuela Tuerca, la inventora que me construyó.', '{Inv} {n}, look what I found under the table! It’s a letter from Grandma Bolt, the inventor who built me.'),
      L('Dice: "Chispa, me fui a recorrer el mundo. El Gran Invento del pueblo quedó a medio terminar."', 'It says: "Chispa, I’ve gone to travel the world. The town’s Great Invention is still unfinished."'),
      L('"Sin él no se van a prender las luces de la Fiesta de las Chispas. Cada rincón del pueblo guarda una pieza."', '"Without it, the lights of the Spark Festival won’t turn on. Every corner of town hides one piece."'),
      L('"Buscá un aprendiz valiente y armenlo juntos." ¡Ese aprendiz sos vos! ¿Me ayudás?', '"Find a brave apprentice and build it together." That apprentice is you! Will you help me?'),
      L('Primera parada: el patio. La Abuela siempre decía que todo empieza por algo que cae.', 'First stop: the backyard. Grandma always said everything starts with something falling.'),
    ],
  },
  'w1-in': {
    id: 'w1-in', title: L('El Patio', 'The Backyard'),
    lines: [
      L('En el patio de la Abuela hay rampas, pelotas y una canasta vieja. ¡Y escondida por ahí, la Rueda que Rueda!', 'Grandma’s backyard has ramps, balls and an old basket. And hidden somewhere, the Rolling Wheel!'),
      L('Acá vamos a descubrir la fuerza más famosa de todas: la gravedad. Tira de todo hacia abajo, siempre.', 'Here we’ll discover the most famous force of all: gravity. It pulls everything down, always.'),
    ],
  },
  'w1-out': {
    id: 'w1-out', title: L('¡La Rueda que Rueda!', 'The Rolling Wheel!'), mood: 'wow', piece: PIECES[1],
    lines: [
      L('¡Ahí está, adentro de la canasta! La Rueda que Rueda baja sola por cualquier rampa.', 'There it is, inside the basket! The Rolling Wheel rolls down any ramp all by itself.'),
      L('La gravedad la empuja y la rampa le dice para dónde ir. ¡Vos ya sabés usar las dos cosas, {inv}!', 'Gravity pulls it and the ramp tells it where to go. You already know how to use both, {inv}!'),
      L('La Abuela anotó la próxima pista: "El Resorte vive donde todo rebota." ¡A la juguetería!', 'Grandma’s next clue: "The Spring lives where everything bounces." To the toy shop!'),
    ],
  },
  'w2-in': {
    id: 'w2-in', title: L('La Juguetería', 'The Toy Shop'),
    lines: [
      L('¡Cuántos juguetes! El dueño dice que el Resorte Saltarín se le escapó de un salto… y nadie lo pudo atrapar.', 'So many toys! The owner says the Bouncy Spring escaped with one jump… and nobody could catch it.'),
      L('Para atraparlo vamos a entender los rebotes: cómo se guarda la energía y cómo se devuelve.', 'To catch it, we’ll learn about bounces: how energy is stored and how it comes back.'),
    ],
  },
  'w2-out': {
    id: 'w2-out', title: L('¡El Resorte Saltarín!', 'The Bouncy Spring!'), mood: 'wow', piece: PIECES[2],
    lines: [
      L('¡Lo atrapamos! El Resorte guarda la energía de cada golpe y la devuelve con un ¡boing!', 'We caught it! The Spring stores the energy of every hit and gives it back with a boing!'),
      L('Con él, el Gran Invento va a poder dar saltos. Ya tenemos dos piezas, {n}.', 'With it, the Great Invention will be able to jump. That’s two pieces, {n}.'),
      L('La carta sigue: "Para la Hélice, seguí al viento." Se escucha un zumbido en el taller de al lado…', 'The letter goes on: "For the Propeller, follow the wind." There’s a humming sound next door…'),
    ],
  },
  'w3-in': {
    id: 'w3-in', title: L('El Taller del Viento', 'The Wind Workshop'),
    lines: [
      L('Este taller está lleno de ventiladores, globos e imanes. ¡Hasta mis tornillos tiemblan!', 'This workshop is full of fans, balloons and magnets. Even my screws are shaking!'),
      L('Acá vamos a aprender que una fuerza puede empujar, tirar… y hasta actuar sin tocar.', 'Here we’ll learn that a force can push, pull… and even act without touching.'),
    ],
  },
  'w3-out': {
    id: 'w3-out', title: L('¡La Hélice del Viento!', 'The Wind Propeller!'), mood: 'wow', piece: PIECES[3],
    lines: [
      L('¡La Hélice del Viento! Cuando gira, empuja el aire, y el aire empuja todo lo demás.', 'The Wind Propeller! When it spins it pushes the air, and the air pushes everything else.'),
      L('Ya vimos globos que flotan, imanes que atraen y botones que encienden. ¡Sos {inv} de verdad!', 'We saw floating balloons, attracting magnets and buttons that switch things on. You’re a real {inv}!'),
      L('Próxima pista: "El Engranaje Maestro está donde una cosa provoca otra." Eso suena a… ¡la fábrica!', 'Next clue: "The Master Gear is where one thing causes another." That sounds like… the factory!'),
    ],
  },
  'w4-in': {
    id: 'w4-in', title: L('La Fábrica', 'The Factory'),
    lines: [
      L('En la fábrica nada se mueve solo: cada pieza empuja a la siguiente, como una fila de dominós.', 'In the factory nothing moves alone: each part pushes the next, like a row of dominoes.'),
      L('Vamos a usar palancas y reacciones en cadena. El truco es pensar paso a paso, de atrás para adelante.', 'We’ll use levers and chain reactions. The trick is to think step by step, backwards from the goal.'),
    ],
  },
  'w4-out': {
    id: 'w4-out', title: L('¡El Engranaje Maestro!', 'The Master Gear!'), mood: 'wow', piece: PIECES[4],
    lines: [
      L('¡El Engranaje Maestro! Conecta todas las piezas del Gran Invento, como tu cadena de dominós.', 'The Master Gear! It connects every part of the Great Invention, like your chain of dominoes.'),
      L('Ya tenemos cuatro piezas. La Abuela escribió: "La Cuerda Dorada te espera en la feria. ¡Divertite!"', 'We have four pieces. Grandma wrote: "The Golden Rope is waiting at the fair. Have fun!"'),
    ],
  },
  'w5-in': {
    id: 'w5-in', title: L('La Feria', 'The Fair'),
    lines: [
      L('¡La feria! Hamacas que van y vienen, poleas que suben cosas y hasta cohetes.', 'The fair! Swings going back and forth, pulleys lifting things, even rockets.'),
      L('La Cuerda Dorada está colgada arriba de todo. Para bajarla vamos a necesitar péndulos, poleas y… ¡acción y reacción!', 'The Golden Rope hangs at the very top. To get it down we’ll need pendulums, pulleys and… action and reaction!'),
    ],
  },
  'w5-out': {
    id: 'w5-out', title: L('¡La Cuerda Dorada!', 'The Golden Rope!'), mood: 'wow', piece: PIECES[5],
    lines: [
      L('¡La Cuerda Dorada! Con ella el Gran Invento puede levantar cosas pesadas, como una polea gigante.', 'The Golden Rope! With it the Great Invention can lift heavy things, like a giant pulley.'),
      L('Armé todo lo que tenemos y… funciona, pero no se prende. Le falta el corazón.', 'I put together everything we have and… it works, but it won’t light up. It’s missing its heart.'),
      L('La última pista de la Abuela: "El Corazón de Luz duerme en el faro, junto al agua."', 'Grandma’s last clue: "The Heart of Light sleeps in the lighthouse, by the water."'),
    ],
  },
  'w6-in': {
    id: 'w6-in', title: L('El Faro', 'The Lighthouse'),
    lines: [
      L('El viejo faro está apagado. Adentro hay agua, engranajes, imanes raros y espejos por todas partes.', 'The old lighthouse is dark. Inside there’s water, gears, strange magnets and mirrors everywhere.'),
      L('Para despertar el Corazón de Luz vamos a aprender cómo flotan las cosas, cómo giran los engranajes y cómo rebota la luz.', 'To wake the Heart of Light we’ll learn how things float, how gears turn and how light bounces.'),
    ],
  },
  'w6-out': {
    id: 'w6-out', title: L('¡La Fiesta de las Chispas!', 'The Spark Festival!'), mood: 'wow', piece: PIECES[6],
    lines: [
      L('¡El Corazón de Luz! Lo pongo en el centro del Gran Invento y… ¡mirá!', 'The Heart of Light! I put it in the middle of the Great Invention and… look!'),
      L('Las luces se prenden una por una por todo el pueblo. ¡La Fiesta de las Chispas empezó!', 'The lights come on one by one all over town. The Spark Festival has begun!'),
      L('Y llegó una postal de la Abuela Tuerca: "Sabía que lo ibas a lograr. Desde hoy sos {inv} del pueblo."', 'And a postcard from Grandma Bolt just arrived: "I knew you could do it. From today you’re the town’s {inv}."'),
      L('Ah, y dice algo más: "Te dejé la llave de mi laboratorio secreto. Ahí están mis desafíos más difíciles."', 'Oh, and there’s more: "I left you the key to my secret lab. My hardest challenges are in there."'),
    ],
  },
  'w7-in': {
    id: 'w7-in', title: L('El Laboratorio secreto', 'The Secret Lab'),
    lines: [
      L('¡El laboratorio secreto de la Abuela! Acá la gravedad cambia, hay piezas que no sirven y metas dobles.', 'Grandma’s secret lab! Here gravity changes, some parts are useless and goals come in pairs.'),
      L('Son desafíos para inventores con experiencia. Tomate tu tiempo: ¡pensar también es inventar!', 'These are challenges for experienced inventors. Take your time: thinking is inventing too!'),
    ],
  },
  'w7-out': {
    id: 'w7-out', title: L('El plano secreto', 'The secret blueprint'), mood: 'wow',
    lines: [
      L('¡Superaste el laboratorio, {n}! Y mirá lo que había en el último cajón: un plano enorme, lleno de engranajes.', 'You beat the lab, {n}! And look what was in the last drawer: a huge blueprint, full of gears.'),
      L('Es el Gran Reloj de la torre del pueblo. Hace años que está parado… ¡por eso siempre marca las tres!', 'It’s the Great Clock in the town tower. It stopped years ago… that’s why it always says three o’clock!'),
      L('La Abuela anotó al costado: "Para que vuelva a andar hacen falta tres cosas: un cristal que cante, una lente que mire las estrellas y una campana."', 'Grandma wrote in the margin: "To make it tick again you need three things: a crystal that sings, a lens that watches the stars, and a bell."'),
      L('Y abajo, con letra chiquita: "Cuando el reloj vuelva a sonar, vuelvo a casa." ¿Vamos, {inv}?', 'And underneath, in tiny letters: "When the clock rings again, I’ll come home." Shall we, {inv}?'),
    ],
  },
  'w8-in': {
    id: 'w8-in', title: L('La Mina de Cristal', 'The Crystal Mine'),
    lines: [
      L('Bajamos a la mina. Está oscura, pero las paredes brillan con cristales de colores.', 'We’re down in the mine. It’s dark, but the walls glow with colourful crystals.'),
      L('Acá los inventos son largos: la energía pasa de una pieza a otra, como una posta. Nunca aparece de la nada: siempre viene de algún lado.', 'Inventions here are long: energy passes from one part to the next, like a relay race. It never comes from nowhere: it always comes from somewhere.'),
    ],
  },
  'w8-out': {
    id: 'w8-out', title: L('¡El Cristal Cantor!', 'The Singing Crystal!'), mood: 'wow', piece: CLOCK_PIECES[8],
    lines: [
      L('¡El Cristal Cantor! Si lo golpeás suavecito, vibra siempre al mismo ritmo.', 'The Singing Crystal! Tap it gently and it always vibrates at the same rhythm.'),
      L('Los relojes de pulsera tienen un cristalito así, de cuarzo: vibra 32.768 veces por segundo y así cuentan el tiempo.', 'Wristwatches have a tiny crystal like this, made of quartz: it vibrates 32,768 times a second, and that’s how they count time.'),
      L('Ya tenemos el ritmo. Ahora el reloj necesita saber qué hora es… ¡y eso lo dicen las estrellas! Al observatorio.', 'Now we have the rhythm. Next the clock needs to know what time it is… and the stars can tell us! To the observatory.'),
    ],
  },
  'w9-in': {
    id: 'w9-in', title: L('El Observatorio', 'The Observatory'),
    lines: [
      L('Desde el observatorio se ve todo el cielo. Hay telescopios, espejos y hasta una sala sin aire.', 'From the observatory you can see the whole sky. There are telescopes, mirrors and even a room with no air.'),
      L('La luz viaja en línea recta y rebota en los espejos. Sin aire, una pluma cae igual que una piedra. ¡Acá todo es un experimento!', 'Light travels in straight lines and bounces off mirrors. Without air, a feather falls just like a stone. Everything here is an experiment!'),
    ],
  },
  'w9-out': {
    id: 'w9-out', title: L('¡La Lente Estelar!', 'The Star Lens!'), mood: 'wow', piece: CLOCK_PIECES[9],
    lines: [
      L('¡La Lente Estelar! Con ella el reloj puede mirar el cielo y ponerse en hora solo.', 'The Star Lens! With it the clock can look at the sky and set itself to the right time.'),
      L('Hace miles de años no había relojes: la gente sabía la hora mirando la sombra del Sol y el lugar de las estrellas.', 'Thousands of years ago there were no clocks: people told the time from the Sun’s shadow and the position of the stars.'),
      L('Solo falta la Campana del Tiempo, arriba de todo en la torre. ¡Es el último tramo, {n}!', 'Only the Bell of Time is left, at the very top of the tower. This is the final stretch, {n}!'),
    ],
  },
  'w10-in': {
    id: 'w10-in', title: L('La Torre del Reloj', 'The Clock Tower'),
    lines: [
      L('Adentro de la torre hay engranajes gigantes, un péndulo que no se mueve y cuerdas que suben hasta el techo.', 'Inside the tower there are giant gears, a pendulum that won’t move and ropes going all the way up.'),
      L('Galileo descubrió que un péndulo tarda siempre lo mismo en ir y volver. Por eso los relojes antiguos usaban uno. Para llegar a la campana vamos a necesitar TODO lo que aprendiste.', 'Galileo found that a pendulum always takes the same time to swing back and forth. That’s why old clocks used one. To reach the bell we’ll need EVERYTHING you’ve learned.'),
    ],
  },
  'w10-out': {
    id: 'w10-out', title: L('¡El Gran Reloj vuelve a sonar!', 'The Great Clock rings again!'), mood: 'wow', piece: CLOCK_PIECES[10],
    lines: [
      L('¡Dong! ¡Dong! ¡Dong! El Gran Reloj vuelve a andar y todo el pueblo sale a la calle a mirar.', 'Dong! Dong! Dong! The Great Clock is ticking again and the whole town comes outside to look.'),
      L('Y entre la gente aparece alguien con una valija llena de tornillos… ¡es la Abuela Tuerca! ¡Volvió!', 'And through the crowd comes someone with a suitcase full of screws… it’s Grandma Bolt! She’s back!'),
      L('"Escuché el reloj desde lejos y supe que lo habían logrado", dice. "{Inv} {n}: ahora este taller también es tuyo."', '"I heard the clock from far away and knew you’d done it," she says. "{Inv} {n}: from now on this workshop is yours too."'),
      L('Gracias por ayudarme, de verdad. Y ahora… ¿qué vas a inventar vos? El Taller libre te espera.', 'Thank you for helping me, really. And now… what will YOU invent? The Free workshop is waiting.'),
    ],
  },
};

/** Scenes in reading order, for the notebook's story tab. */
export const STORY_ORDER = ['prologue', 'w1-in', 'w1-out', 'w2-in', 'w2-out', 'w3-in', 'w3-out', 'w4-in', 'w4-out', 'w5-in', 'w5-out', 'w6-in', 'w6-out', 'w7-in', 'w7-out', 'w8-in', 'w8-out', 'w9-in', 'w9-out', 'w10-in', 'w10-out'];
