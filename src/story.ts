import type { LStr } from './core/types';
import { CLOCK_PIECES, PIECES, type Piece } from './storyMeta';

export { CLOCK_PIECES, PIECES, STORY_ORDER, type Piece } from './storyMeta';

/**
 * The story told by Chispa (original script).
 *
 * Grandpa Yamil ("el Abuelo Yamil"), the inventor who built Chispa (curly hair,
 * glasses, a suitcase full of screws), left on a trip around the world. He left the town's Great Invention unfinished: the
 * machine that lights up the Spark Festival. Each world hides one piece and
 * teaches the idea that makes that piece work. The player is the apprentice
 * (inventor / inventora) who helps Chispa finish it.
 *
 * Writing rules: max ~2 short sentences per line, warm humour, one physics idea
 * per scene, the child is always the hero, never scolded. {inv} = inventor /
 * inventora, {n} = name (both optional).
 */

export interface Scene { id: string; title: LStr; lines: LStr[]; piece?: Piece; mood?: 'happy' | 'wow' }

const L = (es: string, en: string, pt: string): LStr => ({ es, en, pt });

export const SCENES: Record<string, Scene> = {
  prologue: {
    id: 'prologue', title: L('Una carta en el taller', 'A letter in the workshop', 'Uma carta na oficina'), mood: 'wow',
    lines: [
      L('¡{Inv} {n}, mirá lo que encontré debajo de la mesa! Es una carta del Abuelo Yamil, el inventor que me construyó.', '{Inv} {n}, look what I found under the table! It’s a letter from Grandpa Yamil, the inventor who built me.', '{Inv} {n}, olha o que eu achei embaixo da mesa! É uma carta do Vovô Yamil, o inventor que me construiu.'),
      L('Dice: "Chispa, me fui a recorrer el mundo. El Gran Invento del pueblo quedó a medio terminar."', 'It says: “Spark, I’ve gone to travel the world. The town’s Great Invention is still unfinished.”', 'Diz assim: “Faísca, fui conhecer o mundo. A Grande Invenção da cidade ficou pela metade.”'),
      L('"Sin él no se van a prender las luces de la Fiesta de las Chispas. Cada rincón del pueblo guarda una pieza."', '“Without it, the lights of the Spark Festival won’t turn on. Every corner of town hides one piece.”', '“Sem ela, as luzes da Festa das Faíscas não vão acender. Cada cantinho da cidade guarda uma peça.”'),
      L('"Buscá un aprendiz valiente y armenlo juntos." ¡Ese aprendiz sos vos! ¿Me ayudás?', '“Find a brave apprentice and build it together.” That apprentice is you! Will you help me?', '“Encontre um aprendiz corajoso e montem juntos.” Esse aprendiz é você! Você me ajuda?'),
      L('Primera parada: el patio. El Abuelo siempre decía que todo empieza por algo que cae.', 'First stop: the backyard. Grandpa always said everything starts with something falling.', 'Primeira parada: o quintal. O Vovô sempre dizia que tudo começa com algo que cai.'),
    ],
  },
  'w1-in': {
    id: 'w1-in', title: L('El Patio', 'The Backyard', 'O Quintal'),
    lines: [
      L('En el patio del Abuelo hay rampas, pelotas y una canasta vieja. ¡Y escondida por ahí, la Rueda que Rueda!', 'Grandpa’s backyard has ramps, balls and an old basket. And hidden somewhere, the Rolling Wheel!', 'No quintal do Vovô tem rampas, bolas e uma cesta velha. E escondida por aí, a Roda que Rola!'),
      L('Acá vamos a descubrir la fuerza más famosa de todas: la gravedad. Tira de todo hacia abajo, siempre.', 'Here we’ll discover the most famous force of all: gravity. It pulls everything down, always.', 'Aqui vamos descobrir a força mais famosa de todas: a gravidade. Ela puxa tudo para baixo, sempre.'),
    ],
  },
  'w1-out': {
    id: 'w1-out', title: L('¡La Rueda que Rueda!', 'The Rolling Wheel!', 'A Roda que Rola!'), mood: 'wow', piece: PIECES[1],
    lines: [
      L('¡Ahí está, adentro de la canasta! La Rueda que Rueda baja sola por cualquier rampa.', 'There it is, inside the basket! The Rolling Wheel rolls down any ramp all by itself.', 'Olha ela ali, dentro da cesta! A Roda que Rola desce sozinha por qualquer rampa.'),
      L('La gravedad la empuja y la rampa le dice para dónde ir. ¡Vos ya sabés usar las dos cosas, {inv}!', 'Gravity pulls it and the ramp tells it where to go. You already know how to use both, {inv}!', 'A gravidade puxa a roda e a rampa diz para onde ela vai. Você já sabe usar as duas coisas, {inv}!'),
      L('El Abuelo anotó la próxima pista: "El Resorte vive donde todo rebota." ¡A la juguetería!', 'Grandpa’s next clue: “The Spring lives where everything bounces.” To the toy shop!', 'O Vovô anotou a próxima dica: “A Mola mora onde tudo quica.” Para a loja de brinquedos!'),
    ],
  },
  'w2-in': {
    id: 'w2-in', title: L('La Juguetería', 'The Toy Shop', 'A Loja de Brinquedos'),
    lines: [
      L('¡Cuántos juguetes! El dueño dice que el Resorte Saltarín se le escapó de un salto… y nadie lo pudo atrapar.', 'So many toys! The owner says the Bouncy Spring escaped with one jump… and nobody could catch it.', 'Quanto brinquedo! O dono diz que a Mola Saltitante fugiu com um pulo… e ninguém conseguiu pegar.'),
      L('Para atraparlo vamos a entender los rebotes: cómo se guarda la energía y cómo se devuelve.', 'To catch it, we’ll learn about bounces: how energy is stored and how it comes back.', 'Para pegar a mola, vamos entender os quiques: como a energia é guardada e como ela volta.'),
    ],
  },
  'w2-out': {
    id: 'w2-out', title: L('¡El Resorte Saltarín!', 'The Bouncy Spring!', 'A Mola Saltitante!'), mood: 'wow', piece: PIECES[2],
    lines: [
      L('¡Lo atrapamos! El Resorte guarda la energía de cada golpe y la devuelve con un ¡boing!', 'We caught it! The Spring stores the energy of every hit and gives it back with a boing!', 'Pegamos! A Mola guarda a energia de cada batida e devolve com um boing!'),
      L('Con él, el Gran Invento va a poder dar saltos. Ya tenemos dos piezas, {n}.', 'With it, the Great Invention will be able to jump. That’s two pieces, {n}.', 'Com ela, a Grande Invenção vai poder dar pulos. Já temos duas peças, {n}.'),
      L('La carta sigue: "Para la Hélice, seguí al viento." Se escucha un zumbido en el taller de al lado…', 'The letter goes on: “For the Propeller, follow the wind.” There’s a humming sound next door…', 'A carta continua: “Para achar a Hélice, siga o vento.” Dá para ouvir um zumbido na oficina ao lado…'),
    ],
  },
  'w3-in': {
    id: 'w3-in', title: L('El Taller del Viento', 'The Wind Workshop', 'A Oficina do Vento'),
    lines: [
      L('Este taller está lleno de ventiladores, globos e imanes. ¡Hasta mis tornillos tiemblan!', 'This workshop is full of fans, balloons and magnets. Even my screws are shaking!', 'Esta oficina está cheia de ventiladores, balões e ímãs. Até os meus parafusos estão tremendo!'),
      L('Acá vamos a aprender que una fuerza puede empujar, tirar… y hasta actuar sin tocar.', 'Here we’ll learn that a force can push, pull… and even act without touching.', 'Aqui vamos aprender que uma força pode empurrar, puxar… e até agir sem encostar.'),
    ],
  },
  'w3-out': {
    id: 'w3-out', title: L('¡La Hélice del Viento!', 'The Wind Propeller!', 'A Hélice do Vento!'), mood: 'wow', piece: PIECES[3],
    lines: [
      L('¡La Hélice del Viento! Cuando gira, empuja el aire, y el aire empuja todo lo demás.', 'The Wind Propeller! When it spins it pushes the air, and the air pushes everything else.', 'A Hélice do Vento! Quando gira, ela empurra o ar, e o ar empurra todo o resto.'),
      L('Ya vimos globos que flotan, imanes que atraen y botones que encienden. ¡Sos {inv} de verdad!', 'We saw balloons float, magnets attract and buttons switch things on. You’re a real {inv}!', 'Já vimos balões que flutuam, ímãs que atraem e botões que ligam coisas. Você é {inv} de verdade!'),
      L('Próxima pista: "El Engranaje Maestro está donde una cosa provoca otra." Eso suena a… ¡la fábrica!', 'Next clue: “The Master Gear is where one thing causes another.” That sounds like… the factory!', 'Próxima dica: “A Engrenagem Mestra está onde uma coisa provoca outra.” Isso parece… a fábrica!'),
    ],
  },
  'w4-in': {
    id: 'w4-in', title: L('La Fábrica', 'The Factory', 'A Fábrica'),
    lines: [
      L('En la fábrica nada se mueve solo: cada pieza empuja a la siguiente, como una fila de dominós.', 'In the factory nothing moves alone: each part pushes the next, like a row of dominoes.', 'Na fábrica nada se mexe sozinho: cada peça empurra a seguinte, como uma fila de dominós.'),
      L('Vamos a usar palancas y reacciones en cadena. El truco es pensar paso a paso, de atrás para adelante.', 'We’ll use levers and chain reactions. The trick is to think step by step, backwards from the goal.', 'Vamos usar alavancas e reações em cadeia. O truque é pensar passo a passo, de trás para a frente.'),
    ],
  },
  'w4-out': {
    id: 'w4-out', title: L('¡El Engranaje Maestro!', 'The Master Gear!', 'A Engrenagem Mestra!'), mood: 'wow', piece: PIECES[4],
    lines: [
      L('¡El Engranaje Maestro! Conecta todas las piezas del Gran Invento, como tu cadena de dominós.', 'The Master Gear! It connects every part of the Great Invention, like your chain of dominoes.', 'A Engrenagem Mestra! Ela conecta todas as peças da Grande Invenção, como a sua fila de dominós.'),
      L('Ya tenemos cuatro piezas. El Abuelo escribió: "La Cuerda Dorada te espera en la feria. ¡Divertite!"', 'We have four pieces. Grandpa wrote: “The Golden Rope is waiting at the fair. Have fun!”', 'Já temos quatro peças. O Vovô escreveu: “A Corda Dourada espera por você no parque de diversões. Divirta-se!”'),
    ],
  },
  'w5-in': {
    id: 'w5-in', title: L('La Feria', 'The Fair', 'O Parque de Diversões'),
    lines: [
      L('¡La feria! Hamacas que van y vienen, poleas que suben cosas y hasta cohetes.', 'The fair! Swings going back and forth, pulleys lifting things, even rockets.', 'O parque de diversões! Balanços que vão e voltam, polias que levantam coisas e até foguetes.'),
      L('La Cuerda Dorada está colgada arriba de todo. Para bajarla vamos a necesitar péndulos, poleas y… ¡acción y reacción!', 'The Golden Rope hangs at the very top. To get it down we’ll need pendulums, pulleys and… action and reaction!', 'A Corda Dourada está pendurada lá no alto. Para descer com ela, vamos precisar de pêndulos, polias e… ação e reação!'),
    ],
  },
  'w5-out': {
    id: 'w5-out', title: L('¡La Cuerda Dorada!', 'The Golden Rope!', 'A Corda Dourada!'), mood: 'wow', piece: PIECES[5],
    lines: [
      L('¡La Cuerda Dorada! Con ella el Gran Invento puede levantar cosas pesadas, como una polea gigante.', 'The Golden Rope! With it the Great Invention can lift heavy things, like a giant pulley.', 'A Corda Dourada! Com ela, a Grande Invenção consegue levantar coisas pesadas, como uma polia gigante.'),
      L('Armé todo lo que tenemos y… funciona, pero no se prende. Le falta el corazón.', 'I put together everything we have and… it works, but it won’t light up. It’s missing its heart.', 'Montei tudo o que temos e… funciona, mas não acende. Está faltando o coração.'),
      L('La última pista del Abuelo: "El Corazón de Luz duerme en el faro, junto al agua."', 'Grandpa’s last clue: “The Heart of Light sleeps in the lighthouse, by the water.”', 'A última dica do Vovô: “O Coração de Luz dorme no farol, perto da água.”'),
    ],
  },
  'w6-in': {
    id: 'w6-in', title: L('El Faro', 'The Lighthouse', 'O Farol'),
    lines: [
      L('El viejo faro está apagado. Adentro hay agua, engranajes, imanes raros y espejos por todas partes.', 'The old lighthouse is dark. Inside there’s water, gears, strange magnets and mirrors everywhere.', 'O velho farol está apagado. Lá dentro tem água, engrenagens, ímãs esquisitos e espelhos por todo lado.'),
      L('Para despertar el Corazón de Luz vamos a aprender cómo flotan las cosas, cómo giran los engranajes y cómo rebota la luz.', 'To wake the Heart of Light we’ll learn how things float, how gears turn and how light bounces.', 'Para acordar o Coração de Luz, vamos aprender como as coisas flutuam, como as engrenagens giram e como a luz reflete.'),
    ],
  },
  'w6-out': {
    id: 'w6-out', title: L('¡La Fiesta de las Chispas!', 'The Spark Festival!', 'A Festa das Faíscas!'), mood: 'wow', piece: PIECES[6],
    lines: [
      L('¡El Corazón de Luz! Lo pongo en el centro del Gran Invento y… ¡mirá!', 'The Heart of Light! I put it in the middle of the Great Invention and… look!', 'O Coração de Luz! Eu coloco ele no centro da Grande Invenção e… olha!'),
      L('Las luces se prenden una por una por todo el pueblo. ¡La Fiesta de las Chispas empezó!', 'The lights come on one by one all over town. The Spark Festival has begun!', 'As luzes vão acendendo uma por uma pela cidade inteira. A Festa das Faíscas começou!'),
      L('Y llegó una postal del Abuelo Yamil: "Sabía que lo ibas a lograr. Desde hoy sos {inv} del pueblo."', 'And a postcard from Grandpa Yamil just arrived: “I knew you could do it. From today on, you’re the town’s {inv}.”', 'E chegou um cartão-postal do Vovô Yamil: “Eu sabia que você ia conseguir. A partir de hoje, você é {inv} da cidade.”'),
      L('Ah, y dice algo más: "Te dejé la llave de mi laboratorio secreto. Ahí están mis desafíos más difíciles."', 'Oh, and there’s more: “I left you the key to my secret lab. My hardest challenges are in there.”', 'Ah, e diz mais uma coisa: “Deixei para você a chave do meu laboratório secreto. Lá estão os meus desafios mais difíceis.”'),
    ],
  },
  'w7-in': {
    id: 'w7-in', title: L('El Laboratorio secreto', 'The Secret Lab', 'O Laboratório secreto'),
    lines: [
      L('¡El laboratorio secreto del Abuelo! Acá la gravedad cambia, hay piezas que no sirven y metas dobles.', 'Grandpa’s secret lab! Here gravity changes, some parts won’t help and goals come in pairs.', 'O laboratório secreto do Vovô! Aqui a gravidade muda, tem peças que não servem e metas em dobro.'),
      L('Son desafíos para inventores con experiencia. Tomate tu tiempo: ¡pensar también es inventar!', 'These are challenges for experienced inventors. Take your time: thinking is inventing too!', 'São desafios para inventores com experiência. Vá com calma: pensar também é inventar!'),
    ],
  },
  'w7-out': {
    id: 'w7-out', title: L('El plano secreto', 'The secret blueprint', 'O plano secreto'), mood: 'wow',
    lines: [
      L('¡Superaste el laboratorio, {n}! Y mirá lo que había en el último cajón: un plano enorme, lleno de engranajes.', 'You beat the lab, {n}! And look what was in the last drawer: a huge blueprint, full of gears.', 'Você venceu o laboratório, {n}! E olha o que tinha na última gaveta: um projeto enorme, cheio de engrenagens.'),
      L('Es el Gran Reloj de la torre del pueblo. Hace años que está parado… ¡por eso siempre marca las tres!', 'It’s the Great Clock in the town tower. It stopped years ago… that’s why it always says three o’clock!', 'É o Grande Relógio da torre da cidade. Faz anos que ele está parado… por isso sempre marca três horas!'),
      L('El Abuelo anotó al costado: "Para que vuelva a andar hacen falta tres cosas: un cristal que cante, una lente que mire las estrellas y una campana."', 'Grandpa wrote in the margin: “To make it tick again you need three things: a crystal that sings, a lens that watches the stars, and a bell.”', 'O Vovô anotou do lado: “Para ele voltar a funcionar, faltam três coisas: um cristal que canta, uma lente que olha as estrelas e um sino.”'),
      L('Y abajo, con letra chiquita: "Cuando el reloj vuelva a sonar, vuelvo a casa." ¿Vamos, {inv}?', 'And underneath, in tiny letters: “When the clock rings again, I’ll come home.” Shall we, {inv}?', 'E embaixo, com letrinha miúda: “Quando o relógio voltar a tocar, eu volto para casa.” Vamos, {inv}?'),
    ],
  },
  'w8-in': {
    id: 'w8-in', title: L('La Mina de Cristal', 'The Crystal Mine', 'A Mina de Cristal'),
    lines: [
      L('Bajamos a la mina. Está oscura, pero las paredes brillan con cristales de colores.', 'We’re down in the mine. It’s dark, but the walls glow with colorful crystals.', 'Descemos até a mina. Está escuro, mas as paredes brilham com cristais coloridos.'),
      L('Acá los inventos son largos: la energía pasa de una pieza a otra, como una posta. Nunca aparece de la nada: siempre viene de algún lado.', 'Inventions here are long: energy passes from one part to the next, like a relay race. It never appears out of nowhere: it always comes from somewhere.', 'Aqui as invenções são longas: a energia passa de uma peça para outra, como numa corrida de revezamento. Ela nunca aparece do nada: sempre vem de algum lugar.'),
    ],
  },
  'w8-out': {
    id: 'w8-out', title: L('¡El Cristal Cantor!', 'The Singing Crystal!', 'O Cristal Cantor!'), mood: 'wow', piece: CLOCK_PIECES[8],
    lines: [
      L('¡El Cristal Cantor! Si lo golpeás suavecito, vibra siempre al mismo ritmo.', 'The Singing Crystal! Tap it gently and it always vibrates at the same rhythm.', 'O Cristal Cantor! Se você der uma batidinha nele, ele vibra sempre no mesmo ritmo.'),
      L('Los relojes de pulsera tienen un cristalito así, de cuarzo: vibra 32.768 veces por segundo y así cuentan el tiempo.', 'Wristwatches have a tiny crystal like this, made of quartz: it vibrates 32,768 times a second, and that’s how they count time.', 'Os relógios de pulso têm um cristalzinho assim, de quartzo: ele vibra 32.768 vezes por segundo, e é assim que eles contam o tempo.'),
      L('Ya tenemos el ritmo. Ahora el reloj necesita saber qué hora es… ¡y eso lo dicen las estrellas! Al observatorio.', 'Now we have the rhythm. Next the clock needs to know what time it is… and the stars can tell us! To the observatory.', 'Já temos o ritmo. Agora o relógio precisa saber que horas são… e quem conta isso são as estrelas! Para o observatório.'),
    ],
  },
  'w9-in': {
    id: 'w9-in', title: L('El Observatorio', 'The Observatory', 'O Observatório'),
    lines: [
      L('Desde el observatorio se ve todo el cielo. Hay telescopios, espejos y hasta una sala sin aire.', 'From the observatory you can see the whole sky. There are telescopes, mirrors and even a room with no air.', 'Do observatório dá para ver o céu inteiro. Tem telescópios, espelhos e até uma sala sem ar.'),
      L('La luz viaja en línea recta y rebota en los espejos. Sin aire, una pluma cae igual que una piedra. ¡Acá todo es un experimento!', 'Light travels in straight lines and bounces off mirrors. Without air, a feather falls just like a stone. Everything here is an experiment!', 'A luz viaja em linha reta e reflete nos espelhos. Sem ar, uma pena cai igual a uma pedra. Aqui tudo é um experimento!'),
    ],
  },
  'w9-out': {
    id: 'w9-out', title: L('¡La Lente Estelar!', 'The Star Lens!', 'A Lente Estelar!'), mood: 'wow', piece: CLOCK_PIECES[9],
    lines: [
      L('¡La Lente Estelar! Con ella el reloj puede mirar el cielo y ponerse en hora solo.', 'The Star Lens! With it the clock can look at the sky and set itself to the right time.', 'A Lente Estelar! Com ela, o relógio pode olhar o céu e acertar a hora sozinho.'),
      L('Hace miles de años no había relojes: la gente sabía la hora mirando la sombra del Sol y el lugar de las estrellas.', 'Thousands of years ago there were no clocks: people told the time from the Sun’s shadow and the position of the stars.', 'Milhares de anos atrás não existiam relógios: as pessoas sabiam a hora olhando a sombra do Sol e o lugar das estrelas.'),
      L('Solo falta la Campana del Tiempo, arriba de todo en la torre. ¡Es el último tramo, {n}!', 'Only the Bell of Time is left, at the very top of the tower. This is the final stretch, {n}!', 'Só falta o Sino do Tempo, lá no alto da torre. É a reta final, {n}!'),
    ],
  },
  'w10-in': {
    id: 'w10-in', title: L('La Torre del Reloj', 'The Clock Tower', 'A Torre do Relógio'),
    lines: [
      L('Adentro de la torre hay engranajes gigantes, un péndulo que no se mueve y cuerdas que suben hasta el techo.', 'Inside the tower there are giant gears, a pendulum that won’t move and ropes going all the way up.', 'Dentro da torre tem engrenagens gigantes, um pêndulo que não se mexe e cordas que sobem até o teto.'),
      L('Galileo descubrió que un péndulo tarda siempre lo mismo en ir y volver. Por eso los relojes antiguos usaban uno. Para llegar a la campana vamos a necesitar TODO lo que aprendiste.', 'Galileo found that a pendulum always takes the same time to swing back and forth. That’s why old clocks used one. To reach the bell we’ll need EVERYTHING you’ve learned.', 'Galileu descobriu que um pêndulo sempre leva o mesmo tempo para ir e voltar. Por isso os relógios antigos usavam um. Para chegar ao sino, vamos precisar de TUDO o que você aprendeu.'),
    ],
  },
  'w10-out': {
    id: 'w10-out', title: L('¡El Gran Reloj vuelve a sonar!', 'The Great Clock rings again!', 'O Grande Relógio volta a tocar!'), mood: 'wow', piece: CLOCK_PIECES[10],
    lines: [
      L('¡Dong! ¡Dong! ¡Dong! El Gran Reloj vuelve a andar y todo el pueblo sale a la calle a mirar.', 'Dong! Dong! Dong! The Great Clock is ticking again and the whole town comes outside to look.', 'Dong! Dong! Dong! O Grande Relógio volta a funcionar e a cidade inteira sai na rua para ver.'),
      L('Y entre la gente aparece alguien de rulos y anteojos, con una valija llena de tornillos… ¡es el Abuelo Yamil! ¡Volvió!', 'And through the crowd comes someone with curly hair and glasses, carrying a suitcase full of screws… it’s Grandpa Yamil! He’s back!', 'E no meio do povo aparece alguém de cabelo cacheado e óculos, com uma mala cheia de parafusos… é o Vovô Yamil! Ele voltou!'),
      L('"Escuché el reloj desde lejos y supe que lo habían logrado", dice. "{Inv} {n}: ahora este taller también es tuyo."', '“I heard the clock from far away and knew you’d done it,” he says. “{Inv} {n}: from now on this workshop is yours too.”', '“Ouvi o relógio de longe e soube que vocês tinham conseguido”, ele diz. “{Inv} {n}: agora esta oficina também é sua.”'),
      L('Gracias por ayudarme, de verdad. Y ahora… ¿qué vas a inventar vos? El Taller libre te espera.', 'Thank you so much for helping me. And now… what will YOU invent? The Free workshop is waiting.', 'Obrigada por me ajudar, de verdade. E agora… o que você vai inventar? A Oficina livre está esperando por você.'),
    ],
  },
};
