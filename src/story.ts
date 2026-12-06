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
 *
 * Languages, in order: es, en, pt, fr, it (names in fr / it: docs/GLOSARIO_FR_IT.md).
 */

export interface Scene { id: string; title: LStr; lines: LStr[]; piece?: Piece; mood?: 'happy' | 'wow' }

const L = (es: string, en: string, pt: string, fr: string, it: string): LStr => ({ es, en, pt, fr, it });

export const SCENES: Record<string, Scene> = {
  prologue: {
    id: 'prologue', title: L('Una carta en el taller', 'A letter in the workshop', 'Uma carta na oficina', 'Une lettre dans l’atelier', 'Una lettera nella bottega'), mood: 'wow',
    lines: [
      L('¡{Inv} {n}, mirá lo que encontré debajo de la mesa! Es una carta del Abuelo Yamil, el inventor que me construyó.', '{Inv} {n}, look what I found under the table! It’s a letter from Grandpa Yamil, the inventor who built me.', '{Inv} {n}, olha o que eu achei embaixo da mesa! É uma carta do Vovô Yamil, o inventor que me construiu.', '{Inv} {n}, regarde ce que j’ai trouvé sous la table ! C’est une lettre de Papi Yamil, l’inventeur qui m’a construite.', '{Inv} {n}, guarda cosa ho trovato sotto il tavolo! È una lettera di Nonno Yamil, l’inventore che mi ha costruita.'),
      L('Dice: "Chispa, me fui a recorrer el mundo. El Gran Invento del pueblo quedó a medio terminar."', 'It says: “Spark, I’ve gone to travel the world. The town’s Great Invention is still unfinished.”', 'Diz assim: “Faísca, fui conhecer o mundo. A Grande Invenção da cidade ficou pela metade.”', 'Elle dit : « Étincelle, je pars faire le tour du monde. La Grande Invention du village est restée à moitié finie. »', 'Dice: “Scintilla, sono partito per girare il mondo. La Grande Invenzione del paese è rimasta a metà.”'),
      L('"Sin él no se van a prender las luces de la Fiesta de las Chispas. Cada rincón del pueblo guarda una pieza."', '“Without it, the lights of the Spark Festival won’t turn on. Every corner of town hides one piece.”', '“Sem ela, as luzes da Festa das Faíscas não vão acender. Cada cantinho da cidade guarda uma peça.”', '« Sans elle, les lumières de la Fête des Étincelles ne s’allumeront pas. Chaque coin du village cache une pièce. »', '“Senza di lei, le luci della Festa delle Scintille non si accenderanno. Ogni angolo del paese nasconde un pezzo.”'),
      L('"Buscá un aprendiz valiente y armenlo juntos." ¡Ese aprendiz sos vos! ¿Me ayudás?', '“Find a brave apprentice and build it together.” That apprentice is you! Will you help me?', '“Encontre um aprendiz corajoso e montem juntos.” Esse aprendiz é você! Você me ajuda?', '« Trouve quelqu’un de courageux et construisez-la ensemble. » Ce quelqu’un, c’est toi ! Tu m’aides ?', '“Trova una persona coraggiosa e costruitela insieme.” Quella persona sei tu! Mi aiuti?'),
      L('Primera parada: el patio. El Abuelo siempre decía que todo empieza por algo que cae.', 'First stop: the backyard. Grandpa always said everything starts with something falling.', 'Primeira parada: o quintal. O Vovô sempre dizia que tudo começa com algo que cai.', 'Premier arrêt : le jardin. Papi disait toujours que tout commence par quelque chose qui tombe.', 'Prima tappa: il cortile. Il Nonno diceva sempre che tutto comincia da qualcosa che cade.'),
    ],
  },
  'w1-in': {
    id: 'w1-in', title: L('El Patio', 'The Backyard', 'O Quintal', 'Le Jardin', 'Il Cortile'),
    lines: [
      L('En el patio del Abuelo hay rampas, pelotas y una canasta vieja. ¡Y escondida por ahí, la Rueda que Rueda!', 'Grandpa’s backyard has ramps, balls and an old basket. And hidden somewhere, the Rolling Wheel!', 'No quintal do Vovô tem rampas, bolas e uma cesta velha. E escondida por aí, a Roda que Rola!', 'Dans le jardin de Papi, il y a des rampes, des balles et un vieux panier. Et cachée quelque part, la Roue qui Roule !', 'Nel cortile del Nonno ci sono rampe, palle e un vecchio cesto. E nascosta da qualche parte, la Ruota che Rotola!'),
      L('Acá vamos a descubrir la fuerza más famosa de todas: la gravedad. Tira de todo hacia abajo, siempre.', 'Here we’ll discover the most famous force of all: gravity. It pulls everything down, always.', 'Aqui vamos descobrir a força mais famosa de todas: a gravidade. Ela puxa tudo para baixo, sempre.', 'Ici, on va découvrir la force la plus célèbre de toutes : la gravité. Elle tire tout vers le bas, toujours.', 'Qui scopriremo la forza più famosa di tutte: la gravità. Tira tutto verso il basso, sempre.'),
    ],
  },
  'w1-out': {
    id: 'w1-out', title: L('¡La Rueda que Rueda!', 'The Rolling Wheel!', 'A Roda que Rola!', 'La Roue qui Roule !', 'La Ruota che Rotola!'), mood: 'wow', piece: PIECES[1],
    lines: [
      L('¡Ahí está, adentro de la canasta! La Rueda que Rueda baja sola por cualquier rampa.', 'There it is, inside the basket! The Rolling Wheel rolls down any ramp all by itself.', 'Olha ela ali, dentro da cesta! A Roda que Rola desce sozinha por qualquer rampa.', 'La voilà, dans le panier ! La Roue qui Roule descend toute seule n’importe quelle rampe.', 'Eccola, dentro il cesto! La Ruota che Rotola scende da sola giù per qualsiasi rampa.'),
      L('La gravedad la empuja y la rampa le dice para dónde ir. ¡Vos ya sabés usar las dos cosas, {inv}!', 'Gravity pulls it and the ramp tells it where to go. You already know how to use both, {inv}!', 'A gravidade puxa a roda e a rampa diz para onde ela vai. Você já sabe usar as duas coisas, {inv}!', 'La gravité la tire, et la rampe lui montre où aller. Tu sais déjà utiliser les deux, {inv} !', 'La gravità la tira e la rampa le dice dove andare. Tu sai già usare tutte e due, {inv}!'),
      L('El Abuelo anotó la próxima pista: "El Resorte vive donde todo rebota." ¡A la juguetería!', 'Grandpa’s next clue: “The Spring lives where everything bounces.” To the toy shop!', 'O Vovô anotou a próxima dica: “A Mola mora onde tudo quica.” Para a loja de brinquedos!', 'Papi a noté le prochain indice : « Le Ressort vit là où tout rebondit. » En route pour le magasin de jouets !', 'Il Nonno ha scritto il prossimo indizio: “La Molla vive dove tutto rimbalza.” Al negozio di giocattoli!'),
    ],
  },
  'w2-in': {
    id: 'w2-in', title: L('La Juguetería', 'The Toy Shop', 'A Loja de Brinquedos', 'Le Magasin de Jouets', 'Il Negozio di Giocattoli'),
    lines: [
      L('¡Cuántos juguetes! El dueño dice que el Resorte Saltarín se le escapó de un salto… y nadie lo pudo atrapar.', 'So many toys! The owner says the Bouncy Spring escaped with one jump… and nobody could catch it.', 'Quanto brinquedo! O dono diz que a Mola Saltitante fugiu com um pulo… e ninguém conseguiu pegar.', 'Tous ces jouets ! Le marchand dit que le Ressort Sauteur s’est échappé d’un bond… et que personne n’a pu l’attraper.', 'Quanti giocattoli! Il proprietario dice che la Molla Saltellante gli è scappata con un salto… e nessuno è riuscito a prenderla.'),
      L('Para atraparlo vamos a entender los rebotes: cómo se guarda la energía y cómo se devuelve.', 'To catch it, we’ll learn about bounces: how energy is stored and how it comes back.', 'Para pegar a mola, vamos entender os quiques: como a energia é guardada e como ela volta.', 'Pour l’attraper, on va comprendre les rebonds : comment l’énergie se garde et comment elle revient.', 'Per prenderla, capiremo i rimbalzi: come si conserva l’energia e come torna indietro.'),
    ],
  },
  'w2-out': {
    id: 'w2-out', title: L('¡El Resorte Saltarín!', 'The Bouncy Spring!', 'A Mola Saltitante!', 'Le Ressort Sauteur !', 'La Molla Saltellante!'), mood: 'wow', piece: PIECES[2],
    lines: [
      L('¡Lo atrapamos! El Resorte guarda la energía de cada golpe y la devuelve con un ¡boing!', 'We caught it! The Spring stores the energy of every hit and gives it back with a boing!', 'Pegamos! A Mola guarda a energia de cada batida e devolve com um boing!', 'On l’a attrapé ! Le Ressort garde l’énergie de chaque choc et la rend avec un boïng !', 'L’abbiamo presa! La Molla conserva l’energia di ogni colpo e la restituisce con un boing!'),
      L('Con él, el Gran Invento va a poder dar saltos. Ya tenemos dos piezas, {n}.', 'With it, the Great Invention will be able to jump. That’s two pieces, {n}.', 'Com ela, a Grande Invenção vai poder dar pulos. Já temos duas peças, {n}.', 'Grâce à lui, la Grande Invention pourra faire des bonds. On a déjà deux pièces, {n}.', 'Con lei, la Grande Invenzione potrà fare salti. Abbiamo già due pezzi, {n}.'),
      L('La carta sigue: "Para la Hélice, seguí al viento." Se escucha un zumbido en el taller de al lado…', 'The letter goes on: “For the Propeller, follow the wind.” There’s a humming sound next door…', 'A carta continua: “Para achar a Hélice, siga o vento.” Dá para ouvir um zumbido na oficina ao lado…', 'La lettre continue : « Pour l’Hélice, suis le vent. » On entend un bourdonnement dans l’atelier d’à côté…', 'La lettera continua: “Per l’Elica, segui il vento.” Si sente un ronzio nella bottega accanto…'),
    ],
  },
  'w3-in': {
    id: 'w3-in', title: L('El Taller del Viento', 'The Wind Workshop', 'A Oficina do Vento', 'L’Atelier du Vent', 'La Bottega del Vento'),
    lines: [
      L('Este taller está lleno de ventiladores, globos e imanes. ¡Hasta mis tornillos tiemblan!', 'This workshop is full of fans, balloons and magnets. Even my screws are shaking!', 'Esta oficina está cheia de ventiladores, balões e ímãs. Até os meus parafusos estão tremendo!', 'Cet atelier est plein de ventilateurs, de ballons et d’aimants. Même mes vis tremblent !', 'Questa bottega è piena di ventilatori, palloncini e calamite. Tremano perfino le mie viti!'),
      L('Acá vamos a aprender que una fuerza puede empujar, tirar… y hasta actuar sin tocar.', 'Here we’ll learn that a force can push, pull… and even act without touching.', 'Aqui vamos aprender que uma força pode empurrar, puxar… e até agir sem encostar.', 'Ici, on va apprendre qu’une force peut pousser, tirer… et même agir sans toucher.', 'Qui impareremo che una forza può spingere, tirare… e perfino agire senza toccare.'),
    ],
  },
  'w3-out': {
    id: 'w3-out', title: L('¡La Hélice del Viento!', 'The Wind Propeller!', 'A Hélice do Vento!', 'L’Hélice du Vent !', 'L’Elica del Vento!'), mood: 'wow', piece: PIECES[3],
    lines: [
      L('¡La Hélice del Viento! Cuando gira, empuja el aire, y el aire empuja todo lo demás.', 'The Wind Propeller! When it spins it pushes the air, and the air pushes everything else.', 'A Hélice do Vento! Quando gira, ela empurra o ar, e o ar empurra todo o resto.', 'L’Hélice du Vent ! Quand elle tourne, elle pousse l’air, et l’air pousse tout le reste.', 'L’Elica del Vento! Quando gira spinge l’aria, e l’aria spinge tutto il resto.'),
      L('Ya vimos globos que flotan, imanes que atraen y botones que encienden. ¡Sos {inv} de verdad!', 'We saw balloons float, magnets attract and buttons switch things on. You’re a real {inv}!', 'Já vimos balões que flutuam, ímãs que atraem e botões que ligam coisas. Você é {inv} de verdade!', 'On a vu des ballons qui flottent, des aimants qui attirent et des boutons qui allument. Tu es {inv} pour de vrai !', 'Abbiamo visto palloncini che galleggiano, calamite che attirano e pulsanti che accendono. Sei {inv} davvero!'),
      L('Próxima pista: "El Engranaje Maestro está donde una cosa provoca otra." Eso suena a… ¡la fábrica!', 'Next clue: “The Master Gear is where one thing causes another.” That sounds like… the factory!', 'Próxima dica: “A Engrenagem Mestra está onde uma coisa provoca outra.” Isso parece… a fábrica!', 'Prochain indice : « L’Engrenage Maître est là où une chose en provoque une autre. » Ça ressemble à… l’usine !', 'Prossimo indizio: “L’Ingranaggio Maestro è dove una cosa ne provoca un’altra.” Sembra proprio… la fabbrica!'),
    ],
  },
  'w4-in': {
    id: 'w4-in', title: L('La Fábrica', 'The Factory', 'A Fábrica', 'L’Usine', 'La Fabbrica'),
    lines: [
      L('En la fábrica nada se mueve solo: cada pieza empuja a la siguiente, como una fila de dominós.', 'In the factory nothing moves alone: each part pushes the next, like a row of dominoes.', 'Na fábrica nada se mexe sozinho: cada peça empurra a seguinte, como uma fila de dominós.', 'À l’usine, rien ne bouge tout seul : chaque pièce pousse la suivante, comme une rangée de dominos.', 'In fabbrica niente si muove da solo: ogni pezzo spinge il successivo, come una fila di tessere del domino.'),
      L('Vamos a usar palancas y reacciones en cadena. El truco es pensar paso a paso, de atrás para adelante.', 'We’ll use levers and chain reactions. The trick is to think step by step, backwards from the goal.', 'Vamos usar alavancas e reações em cadeia. O truque é pensar passo a passo, de trás para a frente.', 'On va utiliser des leviers et des réactions en chaîne. L’astuce, c’est de réfléchir étape par étape, en partant de la fin.', 'Useremo leve e reazioni a catena. Il trucco è pensare passo dopo passo, partendo dalla fine.'),
    ],
  },
  'w4-out': {
    id: 'w4-out', title: L('¡El Engranaje Maestro!', 'The Master Gear!', 'A Engrenagem Mestra!', 'L’Engrenage Maître !', 'L’Ingranaggio Maestro!'), mood: 'wow', piece: PIECES[4],
    lines: [
      L('¡El Engranaje Maestro! Conecta todas las piezas del Gran Invento, como tu cadena de dominós.', 'The Master Gear! It connects every part of the Great Invention, like your chain of dominoes.', 'A Engrenagem Mestra! Ela conecta todas as peças da Grande Invenção, como a sua fila de dominós.', 'L’Engrenage Maître ! Il relie toutes les pièces de la Grande Invention, comme ta chaîne de dominos.', 'L’Ingranaggio Maestro! Collega tutti i pezzi della Grande Invenzione, come la tua catena di domino.'),
      L('Ya tenemos cuatro piezas. El Abuelo escribió: "La Cuerda Dorada te espera en la feria. ¡Divertite!"', 'We have four pieces. Grandpa wrote: “The Golden Rope is waiting at the fair. Have fun!”', 'Já temos quatro peças. O Vovô escreveu: “A Corda Dourada espera por você no parque de diversões. Divirta-se!”', 'On a déjà quatre pièces. Papi a écrit : « La Corde Dorée t’attend à la fête foraine. Amuse-toi bien ! »', 'Abbiamo già quattro pezzi. Il Nonno ha scritto: “La Corda Dorata ti aspetta al luna park. Divertiti!”'),
    ],
  },
  'w5-in': {
    id: 'w5-in', title: L('La Feria', 'The Fair', 'O Parque de Diversões', 'La Fête Foraine', 'Il Luna Park'),
    lines: [
      L('¡La feria! Hamacas que van y vienen, poleas que suben cosas y hasta cohetes.', 'The fair! Swings going back and forth, pulleys lifting things, even rockets.', 'O parque de diversões! Balanços que vão e voltam, polias que levantam coisas e até foguetes.', 'La fête foraine ! Des balançoires qui vont et viennent, des poulies qui soulèvent des choses, et même des fusées.', 'Il luna park! Altalene che vanno avanti e indietro, carrucole che sollevano cose e perfino razzi.'),
      L('La Cuerda Dorada está colgada arriba de todo. Para bajarla vamos a necesitar péndulos, poleas y… ¡acción y reacción!', 'The Golden Rope hangs at the very top. To get it down we’ll need pendulums, pulleys and… action and reaction!', 'A Corda Dourada está pendurada lá no alto. Para descer com ela, vamos precisar de pêndulos, polias e… ação e reação!', 'La Corde Dorée est accrochée tout en haut. Pour la faire descendre, il nous faudra des pendules, des poulies et… action et réaction !', 'La Corda Dorata è appesa lassù in cima. Per tirarla giù ci serviranno pendoli, carrucole e… azione e reazione!'),
    ],
  },
  'w5-out': {
    id: 'w5-out', title: L('¡La Cuerda Dorada!', 'The Golden Rope!', 'A Corda Dourada!', 'La Corde Dorée !', 'La Corda Dorata!'), mood: 'wow', piece: PIECES[5],
    lines: [
      L('¡La Cuerda Dorada! Con ella el Gran Invento puede levantar cosas pesadas, como una polea gigante.', 'The Golden Rope! With it the Great Invention can lift heavy things, like a giant pulley.', 'A Corda Dourada! Com ela, a Grande Invenção consegue levantar coisas pesadas, como uma polia gigante.', 'La Corde Dorée ! Avec elle, la Grande Invention peut soulever des choses lourdes, comme une poulie géante.', 'La Corda Dorata! Con lei la Grande Invenzione può sollevare cose pesanti, come una carrucola gigante.'),
      L('Armé todo lo que tenemos y… funciona, pero no se prende. Le falta el corazón.', 'I put together everything we have and… it works, but it won’t light up. It’s missing its heart.', 'Montei tudo o que temos e… funciona, mas não acende. Está faltando o coração.', 'J’ai assemblé tout ce qu’on a et… ça marche, mais ça ne s’allume pas. Il lui manque son cœur.', 'Ho montato tutto quello che abbiamo e… funziona, ma non si accende. Le manca il cuore.'),
      L('La última pista del Abuelo: "El Corazón de Luz duerme en el faro, junto al agua."', 'Grandpa’s last clue: “The Heart of Light sleeps in the lighthouse, by the water.”', 'A última dica do Vovô: “O Coração de Luz dorme no farol, perto da água.”', 'Le dernier indice de Papi : « Le Cœur de Lumière dort dans le phare, au bord de l’eau. »', 'L’ultimo indizio del Nonno: “Il Cuore di Luce dorme nel faro, vicino all’acqua.”'),
    ],
  },
  'w6-in': {
    id: 'w6-in', title: L('El Faro', 'The Lighthouse', 'O Farol', 'Le Phare', 'Il Faro'),
    lines: [
      L('El viejo faro está apagado. Adentro hay agua, engranajes, imanes raros y espejos por todas partes.', 'The old lighthouse is dark. Inside there’s water, gears, strange magnets and mirrors everywhere.', 'O velho farol está apagado. Lá dentro tem água, engrenagens, ímãs esquisitos e espelhos por todo lado.', 'Le vieux phare est éteint. Dedans, il y a de l’eau, des engrenages, de drôles d’aimants et des miroirs partout.', 'Il vecchio faro è spento. Dentro ci sono acqua, ingranaggi, calamite strane e specchi dappertutto.'),
      L('Para despertar el Corazón de Luz vamos a aprender cómo flotan las cosas, cómo giran los engranajes y cómo rebota la luz.', 'To wake the Heart of Light we’ll learn how things float, how gears turn and how light bounces.', 'Para acordar o Coração de Luz, vamos aprender como as coisas flutuam, como as engrenagens giram e como a luz reflete.', 'Pour réveiller le Cœur de Lumière, on va apprendre comment les choses flottent, comment tournent les engrenages et comment la lumière rebondit.', 'Per risvegliare il Cuore di Luce impareremo come galleggiano le cose, come girano gli ingranaggi e come rimbalza la luce.'),
    ],
  },
  'w6-out': {
    id: 'w6-out', title: L('¡La Fiesta de las Chispas!', 'The Spark Festival!', 'A Festa das Faíscas!', 'La Fête des Étincelles !', 'La Festa delle Scintille!'), mood: 'wow', piece: PIECES[6],
    lines: [
      L('¡El Corazón de Luz! Lo pongo en el centro del Gran Invento y… ¡mirá!', 'The Heart of Light! I put it in the middle of the Great Invention and… look!', 'O Coração de Luz! Eu coloco ele no centro da Grande Invenção e… olha!', 'Le Cœur de Lumière ! Je le pose au centre de la Grande Invention et… regarde !', 'Il Cuore di Luce! Lo metto al centro della Grande Invenzione e… guarda!'),
      L('Las luces se prenden una por una por todo el pueblo. ¡La Fiesta de las Chispas empezó!', 'The lights come on one by one all over town. The Spark Festival has begun!', 'As luzes vão acendendo uma por uma pela cidade inteira. A Festa das Faíscas começou!', 'Les lumières s’allument une à une dans tout le village. La Fête des Étincelles a commencé !', 'Le luci si accendono una dopo l’altra in tutto il paese. La Festa delle Scintille è cominciata!'),
      L('Y llegó una postal del Abuelo Yamil: "Sabía que lo ibas a lograr. Desde hoy sos {inv} del pueblo."', 'And a postcard from Grandpa Yamil just arrived: “I knew you could do it. From today on, you’re the town’s {inv}.”', 'E chegou um cartão-postal do Vovô Yamil: “Eu sabia que você ia conseguir. A partir de hoje, você é {inv} da cidade.”', 'Et une carte postale de Papi Yamil vient d’arriver : « Je savais que tu y arriverais. À partir d’aujourd’hui, tu es l’{inv} du village. »', 'Ed è arrivata una cartolina di Nonno Yamil: “Sapevo che ce l’avresti fatta. Da oggi sei l’{inv} del paese.”'),
      L('Ah, y dice algo más: "Te dejé la llave de mi laboratorio secreto. Ahí están mis desafíos más difíciles."', 'Oh, and there’s more: “I left you the key to my secret lab. My hardest challenges are in there.”', 'Ah, e diz mais uma coisa: “Deixei para você a chave do meu laboratório secreto. Lá estão os meus desafios mais difíceis.”', 'Ah, et il dit autre chose : « Je t’ai laissé la clé de mon laboratoire secret. Mes défis les plus difficiles t’y attendent. »', 'Ah, e dice anche un’altra cosa: “Ti ho lasciato la chiave del mio laboratorio segreto. Lì ci sono le mie sfide più difficili.”'),
    ],
  },
  'w7-in': {
    id: 'w7-in', title: L('El Laboratorio secreto', 'The Secret Lab', 'O Laboratório secreto', 'Le Laboratoire secret', 'Il Laboratorio segreto'),
    lines: [
      L('¡El laboratorio secreto del Abuelo! Acá la gravedad cambia, hay piezas que no sirven y metas dobles.', 'Grandpa’s secret lab! Here gravity changes, some parts won’t help and goals come in pairs.', 'O laboratório secreto do Vovô! Aqui a gravidade muda, tem peças que não servem e metas em dobro.', 'Le laboratoire secret de Papi ! Ici, la gravité change, certaines pièces ne servent à rien et les objectifs vont par deux.', 'Il laboratorio segreto del Nonno! Qui la gravità cambia, certi pezzi non servono e gli obiettivi sono doppi.'),
      L('Son desafíos para inventores con experiencia. Tomate tu tiempo: ¡pensar también es inventar!', 'These are challenges for experienced inventors. Take your time: thinking is inventing too!', 'São desafios para inventores com experiência. Vá com calma: pensar também é inventar!', 'Ce sont des défis pour inventeurs expérimentés. Prends ton temps : réfléchir, c’est aussi inventer !', 'Sono sfide per inventori esperti. Prenditi il tuo tempo: anche pensare è inventare!'),
    ],
  },
  'w7-out': {
    id: 'w7-out', title: L('El plano secreto', 'The secret blueprint', 'O plano secreto', 'Le plan secret', 'Il progetto segreto'), mood: 'wow',
    lines: [
      L('¡Superaste el laboratorio, {n}! Y mirá lo que había en el último cajón: un plano enorme, lleno de engranajes.', 'You beat the lab, {n}! And look what was in the last drawer: a huge blueprint, full of gears.', 'Você venceu o laboratório, {n}! E olha o que tinha na última gaveta: um projeto enorme, cheio de engrenagens.', 'Tu as relevé tous les défis du laboratoire, {n} ! Et regarde ce qu’il y avait dans le dernier tiroir : un plan immense, plein d’engrenages.', 'Hai superato il laboratorio, {n}! E guarda cosa c’era nell’ultimo cassetto: un progetto enorme, pieno di ingranaggi.'),
      L('Es el Gran Reloj de la torre del pueblo. Hace años que está parado… ¡por eso siempre marca las tres!', 'It’s the Great Clock in the town tower. It stopped years ago… that’s why it always says three o’clock!', 'É o Grande Relógio da torre da cidade. Faz anos que ele está parado… por isso sempre marca três horas!', 'C’est la Grande Horloge de la tour du village. Elle est arrêtée depuis des années… c’est pour ça qu’elle indique toujours trois heures !', 'È il Grande Orologio della torre del paese. È fermo da anni… per questo segna sempre le tre!'),
      L('El Abuelo anotó al costado: "Para que vuelva a andar hacen falta tres cosas: un cristal que cante, una lente que mire las estrellas y una campana."', 'Grandpa wrote in the margin: “To make it tick again you need three things: a crystal that sings, a lens that watches the stars, and a bell.”', 'O Vovô anotou do lado: “Para ele voltar a funcionar, faltam três coisas: um cristal que canta, uma lente que olha as estrelas e um sino.”', 'Papi a écrit dans la marge : « Pour la remettre en marche, il faut trois choses : un cristal qui chante, une lentille qui regarde les étoiles et une cloche. »', 'Il Nonno ha scritto a margine: “Per farlo ripartire servono tre cose: un cristallo che canta, una lente che guarda le stelle e una campana.”'),
      L('Y abajo, con letra chiquita: "Cuando el reloj vuelva a sonar, vuelvo a casa." ¿Vamos, {inv}?', 'And underneath, in tiny letters: “When the clock rings again, I’ll come home.” Shall we, {inv}?', 'E embaixo, com letrinha miúda: “Quando o relógio voltar a tocar, eu volto para casa.” Vamos, {inv}?', 'Et en dessous, en tout petit : « Quand l’horloge sonnera de nouveau, je rentrerai à la maison. » On y va, {inv} ?', 'E sotto, in piccolissimo: “Quando l’orologio tornerà a suonare, tornerò a casa.” Andiamo, {inv}?'),
    ],
  },
  'w8-in': {
    id: 'w8-in', title: L('La Mina de Cristal', 'The Crystal Mine', 'A Mina de Cristal', 'La Mine de Cristal', 'La Miniera di Cristallo'),
    lines: [
      L('Bajamos a la mina. Está oscura, pero las paredes brillan con cristales de colores.', 'We’re down in the mine. It’s dark, but the walls glow with colorful crystals.', 'Descemos até a mina. Está escuro, mas as paredes brilham com cristais coloridos.', 'Nous voilà au fond de la mine. Il fait noir, mais les murs brillent de cristaux de toutes les couleurs.', 'Siamo scesi nella miniera. È buio, ma le pareti brillano di cristalli colorati.'),
      L('Acá los inventos son largos: la energía pasa de una pieza a otra, como una posta. Nunca aparece de la nada: siempre viene de algún lado.', 'Inventions here are long: energy passes from one part to the next, like a relay race. It never appears out of nowhere: it always comes from somewhere.', 'Aqui as invenções são longas: a energia passa de uma peça para outra, como numa corrida de revezamento. Ela nunca aparece do nada: sempre vem de algum lugar.', 'Ici, les inventions sont longues : l’énergie passe d’une pièce à l’autre, comme dans une course de relais. Elle ne sort jamais de nulle part : elle vient toujours de quelque part.', 'Qui le invenzioni sono lunghe: l’energia passa da un pezzo all’altro, come in una staffetta. Non spunta mai dal nulla: arriva sempre da qualche parte.'),
    ],
  },
  'w8-out': {
    id: 'w8-out', title: L('¡El Cristal Cantor!', 'The Singing Crystal!', 'O Cristal Cantor!', 'Le Cristal Chanteur !', 'Il Cristallo Cantore!'), mood: 'wow', piece: CLOCK_PIECES[8],
    lines: [
      L('¡El Cristal Cantor! Si lo golpeás suavecito, vibra siempre al mismo ritmo.', 'The Singing Crystal! Tap it gently and it always vibrates at the same rhythm.', 'O Cristal Cantor! Se você der uma batidinha nele, ele vibra sempre no mesmo ritmo.', 'Le Cristal Chanteur ! Si tu le tapotes doucement, il vibre toujours au même rythme.', 'Il Cristallo Cantore! Se gli dai un colpetto, vibra sempre allo stesso ritmo.'),
      L('Los relojes de pulsera tienen un cristalito así, de cuarzo: vibra 32.768 veces por segundo y así cuentan el tiempo.', 'Wristwatches have a tiny crystal like this, made of quartz: it vibrates 32,768 times a second, and that’s how they count time.', 'Os relógios de pulso têm um cristalzinho assim, de quartzo: ele vibra 32.768 vezes por segundo, e é assim que eles contam o tempo.', 'Les montres ont un petit cristal comme ça, en quartz : il vibre 32 768 fois par seconde, et c’est comme ça qu’elles comptent le temps.', 'Gli orologi da polso hanno un cristallino così, di quarzo: vibra 32.768 volte al secondo, ed è così che contano il tempo.'),
      L('Ya tenemos el ritmo. Ahora el reloj necesita saber qué hora es… ¡y eso lo dicen las estrellas! Al observatorio.', 'Now we have the rhythm. Next the clock needs to know what time it is… and the stars can tell us! To the observatory.', 'Já temos o ritmo. Agora o relógio precisa saber que horas são… e quem conta isso são as estrelas! Para o observatório.', 'On a le rythme. Maintenant, l’horloge doit savoir quelle heure il est… et ce sont les étoiles qui le disent ! Direction l’observatoire.', 'Il ritmo ce l’abbiamo. Ora l’orologio deve sapere che ore sono… e lo dicono le stelle! All’osservatorio.'),
    ],
  },
  'w9-in': {
    id: 'w9-in', title: L('El Observatorio', 'The Observatory', 'O Observatório', 'L’Observatoire', 'L’Osservatorio'),
    lines: [
      L('Desde el observatorio se ve todo el cielo. Hay telescopios, espejos y hasta una sala sin aire.', 'From the observatory you can see the whole sky. There are telescopes, mirrors and even a room with no air.', 'Do observatório dá para ver o céu inteiro. Tem telescópios, espelhos e até uma sala sem ar.', 'Depuis l’observatoire, on voit tout le ciel. Il y a des télescopes, des miroirs et même une salle sans air.', 'Dall’osservatorio si vede tutto il cielo. Ci sono telescopi, specchi e perfino una stanza senz’aria.'),
      L('La luz viaja en línea recta y rebota en los espejos. Sin aire, una pluma cae igual que una piedra. ¡Acá todo es un experimento!', 'Light travels in straight lines and bounces off mirrors. Without air, a feather falls just like a stone. Everything here is an experiment!', 'A luz viaja em linha reta e reflete nos espelhos. Sem ar, uma pena cai igual a uma pedra. Aqui tudo é um experimento!', 'La lumière voyage en ligne droite et rebondit sur les miroirs. Sans air, une plume tombe comme une pierre. Ici, tout est une expérience !', 'La luce viaggia in linea retta e rimbalza sugli specchi. Senz’aria, una piuma cade come un sasso. Qui tutto è un esperimento!'),
    ],
  },
  'w9-out': {
    id: 'w9-out', title: L('¡La Lente Estelar!', 'The Star Lens!', 'A Lente Estelar!', 'La Lentille Stellaire !', 'La Lente Stellare!'), mood: 'wow', piece: CLOCK_PIECES[9],
    lines: [
      L('¡La Lente Estelar! Con ella el reloj puede mirar el cielo y ponerse en hora solo.', 'The Star Lens! With it the clock can look at the sky and set itself to the right time.', 'A Lente Estelar! Com ela, o relógio pode olhar o céu e acertar a hora sozinho.', 'La Lentille Stellaire ! Avec elle, l’horloge peut regarder le ciel et se mettre à l’heure toute seule.', 'La Lente Stellare! Con lei l’orologio può guardare il cielo e regolare l’ora da solo.'),
      L('Hace miles de años no había relojes: la gente sabía la hora mirando la sombra del Sol y el lugar de las estrellas.', 'Thousands of years ago there were no clocks: people told the time from the Sun’s shadow and the position of the stars.', 'Milhares de anos atrás não existiam relógios: as pessoas sabiam a hora olhando a sombra do Sol e o lugar das estrelas.', 'Il y a des milliers d’années, il n’y avait pas d’horloges : les gens savaient l’heure en regardant l’ombre du Soleil et la place des étoiles.', 'Migliaia di anni fa non c’erano orologi: la gente capiva l’ora guardando l’ombra del Sole e la posizione delle stelle.'),
      L('Solo falta la Campana del Tiempo, arriba de todo en la torre. ¡Es el último tramo, {n}!', 'Only the Bell of Time is left, at the very top of the tower. This is the final stretch, {n}!', 'Só falta o Sino do Tempo, lá no alto da torre. É a reta final, {n}!', 'Il ne manque plus que la Cloche du Temps, tout en haut de la tour. C’est la dernière ligne droite, {n} !', 'Manca solo la Campana del Tempo, in cima alla torre. È il rettilineo finale, {n}!'),
    ],
  },
  'w10-in': {
    id: 'w10-in', title: L('La Torre del Reloj', 'The Clock Tower', 'A Torre do Relógio', 'La Tour de l’Horloge', 'La Torre dell’Orologio'),
    lines: [
      L('Adentro de la torre hay engranajes gigantes, un péndulo que no se mueve y cuerdas que suben hasta el techo.', 'Inside the tower there are giant gears, a pendulum that won’t move and ropes going all the way up.', 'Dentro da torre tem engrenagens gigantes, um pêndulo que não se mexe e cordas que sobem até o teto.', 'Dans la tour, il y a des engrenages géants, un pendule qui ne bouge pas et des cordes qui montent jusqu’au plafond.', 'Dentro la torre ci sono ingranaggi giganti, un pendolo che non si muove e corde che salgono fino al soffitto.'),
      L('Galileo descubrió que un péndulo tarda siempre lo mismo en ir y volver. Por eso los relojes antiguos usaban uno. Para llegar a la campana vamos a necesitar TODO lo que aprendiste.', 'Galileo found that a pendulum always takes the same time to swing back and forth. That’s why old clocks used one. To reach the bell we’ll need EVERYTHING you’ve learned.', 'Galileu descobriu que um pêndulo sempre leva o mesmo tempo para ir e voltar. Por isso os relógios antigos usavam um. Para chegar ao sino, vamos precisar de TUDO o que você aprendeu.', 'Galilée a découvert qu’un pendule met toujours le même temps pour aller et revenir. C’est pour ça que les vieilles horloges en avaient un. Pour atteindre la cloche, il nous faudra TOUT ce que tu as appris.', 'Galileo scoprì che un pendolo ci mette sempre lo stesso tempo ad andare e tornare. Per questo gli orologi antichi ne usavano uno. Per arrivare alla campana ci servirà TUTTO quello che hai imparato.'),
    ],
  },
  'w10-out': {
    id: 'w10-out', title: L('¡El Gran Reloj vuelve a sonar!', 'The Great Clock rings again!', 'O Grande Relógio volta a tocar!', 'La Grande Horloge sonne de nouveau !', 'Il Grande Orologio torna a suonare!'), mood: 'wow', piece: CLOCK_PIECES[10],
    lines: [
      L('¡Dong! ¡Dong! ¡Dong! El Gran Reloj vuelve a andar y todo el pueblo sale a la calle a mirar.', 'Dong! Dong! Dong! The Great Clock is ticking again and the whole town comes outside to look.', 'Dong! Dong! Dong! O Grande Relógio volta a funcionar e a cidade inteira sai na rua para ver.', 'Dong ! Dong ! Dong ! La Grande Horloge repart, et tout le village sort dans la rue pour regarder.', 'Dong! Dong! Dong! Il Grande Orologio riparte e tutto il paese esce in strada a guardare.'),
      L('Y entre la gente aparece alguien de rulos y anteojos, con una valija llena de tornillos… ¡es el Abuelo Yamil! ¡Volvió!', 'And through the crowd comes someone with curly hair and glasses, carrying a suitcase full of screws… it’s Grandpa Yamil! He’s back!', 'E no meio do povo aparece alguém de cabelo cacheado e óculos, com uma mala cheia de parafusos… é o Vovô Yamil! Ele voltou!', 'Et dans la foule apparaît quelqu’un aux cheveux bouclés, avec des lunettes et une valise pleine de vis… c’est Papi Yamil ! Il est revenu !', 'E tra la gente spunta qualcuno con i capelli ricci e gli occhiali, e una valigia piena di viti… è Nonno Yamil! È tornato!'),
      L('"Escuché el reloj desde lejos y supe que lo habían logrado", dice. "{Inv} {n}: ahora este taller también es tuyo."', '“I heard the clock from far away and knew you’d done it,” he says. “{Inv} {n}: from now on this workshop is yours too.”', '“Ouvi o relógio de longe e soube que vocês tinham conseguido”, ele diz. “{Inv} {n}: agora esta oficina também é sua.”', '« J’ai entendu l’horloge de loin et j’ai su que vous aviez réussi », dit-il. « {Inv} {n} : maintenant, cet atelier est aussi le tien. »', '“Ho sentito l’orologio da lontano e ho capito che ce l’avevate fatta”, dice. “{Inv} {n}: adesso questa bottega è anche tua.”'),
      L('Gracias por ayudarme, de verdad. Y ahora… ¿qué vas a inventar vos? El Taller libre te espera.', 'Thank you so much for helping me. And now… what will YOU invent? The Free workshop is waiting.', 'Obrigada por me ajudar, de verdade. E agora… o que você vai inventar? A Oficina livre está esperando por você.', 'Merci de m’avoir aidée, vraiment. Et maintenant… qu’est-ce que tu vas inventer, toi ? L’Atelier libre t’attend.', 'Grazie di avermi aiutata, davvero. E adesso… che cosa inventerai tu? La Bottega libera ti aspetta.'),
    ],
  },
};
