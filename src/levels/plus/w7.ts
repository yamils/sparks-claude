import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// Extra levels for world 7 (ids w7-6 .. w7-8), using the newer mechanics.
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });

export const PLUS_W7_LEVELS: LevelData[] = [
  {
    id: 'w7-6', world: 7, gravity: 0.38,
    title: { es: 'Rebotes en Marte', en: 'Bounces on Mars', pt: 'Quiques em Marte', fr: 'Rebonds sur Mars', it: 'Rimbalzi su Marte' },
    intro: {
      es: '¡Llegamos a Marte, {n}! Acá la gravedad tira menos de la mitad que en la Tierra. En este laboratorio las pelotas vienen ajustadas: la de goma es superrebotadora y la de acero no rebota nada. Hacé sonar la campana y dejá la bola de acero quieta en la zona de estrellas. Ojo: la zona no tiene pared, y la bola de acero llega rodando rápido. ¡Vas a tener que frenarla!',
      en: 'We made it to Mars, {n}! Here gravity pulls less than half as hard as on Earth. In this lab the balls come pre-set: the rubber one is super bouncy and the steel one doesn’t bounce at all. Ring the bell and leave the steel ball resting in the star zone. Careful: the zone has no wall, and the steel ball arrives rolling fast. You’ll have to slow it down!',
      pt: 'Chegamos a Marte, {n}! Aqui a gravidade puxa menos da metade do que na Terra. Neste laboratório as bolas já vêm ajustadas: a de borracha é superquicante e a de aço não quica nada. Faça o sino tocar e deixe a bola de aço parada na zona das estrelas. Cuidado: a zona não tem parede, e a bola de aço chega rolando rápido. Você vai ter que frear a bola!',
      fr: 'On est arrivés sur Mars, {n} ! Ici, la gravité tire moins de la moitié de ce qu’elle tire sur la Terre. Dans ce laboratoire, les balles sont réglées : celle en caoutchouc est super-rebondissante et celle en acier ne rebondit pas du tout. Fais sonner la cloche et laisse la bille d’acier immobile dans la zone des étoiles. Attention : la zone n’a pas de mur, et la bille d’acier arrive en roulant vite. Tu vas devoir la freiner !',
      it: 'Siamo arrivati su Marte, {n}! Qui la gravità tira meno della metà che sulla Terra. In questo laboratorio le palle sono regolate: quella di gomma è super-rimbalzante e quella d’acciaio non rimbalza per niente. Fai suonare la campana e lascia la biglia d’acciaio ferma nella zona delle stelle. Attenzione: la zona non ha un muro e la biglia d’acciaio arriva rotolando veloce. Dovrai frenarla!',
    },
    goals: [{ type: 'ringBell' }, { type: 'reachZone', target: 'steelball' }],
    parts: [
      { t: 'ball', x: 250, y: 80, bo: 2, lock: true },
      { t: 'bell', x: 400, y: 330, lock: true },
      { t: 'steelball', x: 860, y: 80, bo: -1, lock: true },
      { t: 'zone', x: 1140, y: 716, w: 160, lock: true },
      S(250, 300), S(1000, 640),
    ],
    inventory: { plank: 2, mat: 1, fan: 1 },
    hint: {
      es: 'Debajo de la pelota de goma poné una tabla inclinada hacia la campana: el superrebote la manda para ese lado. Debajo de la bola de acero, una rampa baja que la deje rodando por el piso, y en la zona la alfombra: sus pelitos la frenan justo ahí.',
      en: 'Under the rubber ball put a plank tilted toward the bell: the super bounce sends it that way. Under the steel ball, a low ramp that leaves it rolling along the floor, and the rug in the zone: its little hairs stop it right there.',
      pt: 'Embaixo da bola de borracha, coloque uma tábua inclinada na direção do sino: o superquique manda a bola para lá. Embaixo da bola de aço, uma rampa baixa que deixe a bola rolando pelo chão, e na zona o tapete: os pelinhos dele freiam a bola bem ali.',
      fr: 'Sous la balle en caoutchouc, pose une planche penchée vers la cloche : le super-rebond l’envoie de ce côté. Sous la bille d’acier, une rampe basse qui la laisse rouler sur le sol, et dans la zone la moquette : ses petits poils la freinent juste là.',
      it: 'Sotto la palla di gomma metti un’asse inclinata verso la campana: il super-rimbalzo la manda da quella parte. Sotto la biglia d’acciaio, una rampa bassa che la lasci rotolare sul pavimento, e nella zona il tappeto: i suoi peletti la frenano proprio lì.',
    },
    concept: {
      title: { es: 'Rebotar depende del material, no del planeta', en: 'Bounce depends on the material, not the planet', pt: 'Quicar depende do material, não do planeta', fr: 'Le rebond dépend de la matière, pas de la planète', it: 'Il rimbalzo dipende dal materiale, non dal pianeta' },
      text: {
        es: 'Cuánto rebota algo depende de qué tan elástico es: la goma se aplasta y devuelve casi toda la energía, y una bola sin rebote la pierde toda en el golpe. Eso es igual en Marte y en la Tierra. Lo que cambia la gravedad es la velocidad: en Marte todo cae más despacio y los vuelos duran más.',
        en: 'How much something bounces depends on how elastic it is: rubber squashes and gives back almost all its energy, and a no-bounce ball loses it all in the hit. That’s the same on Mars and on Earth. What gravity changes is speed: on Mars everything falls slower and flights last longer.',
        pt: 'Quanto uma coisa quica depende de quão elástica ela é: a borracha se achata e devolve quase toda a energia, e uma bola que não quica perde tudo na batida. Isso é igual em Marte e na Terra. O que a gravidade muda é a velocidade: em Marte tudo cai mais devagar e os voos duram mais.',
        fr: 'Combien une chose rebondit dépend de son élasticité : le caoutchouc s’écrase et rend presque toute l’énergie, et une bille sans rebond la perd toute dans le choc. C’est pareil sur Mars et sur la Terre. Ce que la gravité change, c’est la vitesse : sur Mars, tout tombe plus lentement et les vols durent plus longtemps.',
        it: 'Quanto rimbalza una cosa dipende da quanto è elastica: la gomma si schiaccia e restituisce quasi tutta l’energia, e una biglia senza rimbalzo la perde tutta nell’urto. Questo è uguale su Marte e sulla Terra. Quello che cambia con la gravità è la velocità: su Marte tutto cade più lentamente e i voli durano di più.',
      },
      home: {
        es: 'Soltá desde la misma altura una pelota de goma, una de tenis y un bollo de plastilina. ¿Cuál sube más? Marcá en la pared hasta dónde llega cada una.',
        en: 'Drop a rubber ball, a tennis ball and a lump of play dough from the same height. Which goes highest? Mark on the wall how high each one gets.',
        pt: 'Solte da mesma altura uma bola de borracha, uma de tênis e uma bolota de massinha. Qual sobe mais? Marque na parede até onde cada uma chega.',
        fr: 'Lâche de la même hauteur une balle en caoutchouc, une balle de tennis et une boule de pâte à modeler. Laquelle remonte le plus ? Marque sur le mur jusqu’où arrive chacune.',
        it: 'Lascia cadere dalla stessa altezza una palla di gomma, una da tennis e una pallina di plastilina. Quale risale di più? Segna sul muro fin dove arriva ognuna.',
      },
    },
    solution: [{ t: 'plank', x: 250, y: 560, a: 15, w: 160 }, { t: 'plank', x: 900, y: 600, a: 30, w: 360 }, { t: 'mat', x: 1140, y: 763, w: 200 }],
  },
  {
    id: 'w7-7', world: 7,
    title: { es: 'El despertador de Rulo', en: 'Rulo’s alarm clock', pt: 'O despertador do Rulo', fr: 'Le réveil de Rulo', it: 'La sveglia di Rulo' },
    intro: {
      es: 'Rulo, el hámster, duerme en su rueda: un ruido fuerte lo despierta y sale corriendo. ¿Podés hacer que su carrera prenda la lámpara y dispare el confeti?',
      en: 'Rulo the hamster is asleep in his wheel: a loud noise wakes him and off he runs. Can you make his run light the lamp and fire the confetti?',
      pt: 'O Rulo, o hamster, está dormindo na rodinha: um barulho forte acorda ele e ele sai correndo. Você consegue fazer a corrida dele acender a lâmpada e disparar o confete?',
      fr: 'Rulo, le hamster, dort dans sa roue : un grand bruit le réveille et il part en courant. Peux-tu faire en sorte que sa course allume la lampe et lance les confettis ?',
      it: 'Rulo, il criceto, dorme nella sua ruota: un rumore forte lo sveglia e lui parte di corsa. Riesci a fare in modo che la sua corsa accenda la lampada e spari i coriandoli?',
    },
    goals: [{ type: 'lampOn' }, { type: 'fireConfetti' }],
    parts: [
      { t: 'ball', x: 130, y: 110 }, { t: 'plank', x: 250, y: 200, a: 20, w: 300, lock: true },
      { t: 'bell', x: 540, y: 360, lock: true },
      { t: 'wall', x: 790, y: 640, w: 260, a: 90, lock: true },
      { t: 'hamster', x: 340, y: 690, lock: true },
      { t: 'generator', x: 620, y: 690, lock: true },
      { t: 'lamp', x: 900, y: 732, lock: true },
      { t: 'cannon', x: 1150, y: 730, lock: true },
      { t: 'cable', x: 900, y: 768, x2: 1150, y2: 760, lock: true },
      S(330, 198), S(450, 250),
    ],
    inventory: { belt: 1, cable: 1, spring: 1, magnet: 1 },
    hint: {
      es: 'Poné la correa desde la rueda de Rulo hasta el generador, y un cable desde el generador hasta la lámpara. La pelota toca la campana y el ruido despierta a Rulo.',
      en: 'Run the belt from Rulo’s wheel to the generator, and a cable from the generator to the lamp. The ball hits the bell and the noise wakes Rulo up.',
      pt: 'Coloque a correia da roda do Rulo até o gerador, e um fio do gerador até a lâmpada. A bola bate no sino e o barulho acorda o Rulo.',
      fr: 'Mets la courroie de la roue de Rulo jusqu’au générateur, et un câble du générateur jusqu’à la lampe. La balle touche la cloche et le bruit réveille Rulo.',
      it: 'Metti la cinghia dalla ruota di Rulo fino al generatore, e un cavo dal generatore fino alla lampada. La palla tocca la campana e il rumore sveglia Rulo.',
    },
    concept: {
      title: { es: 'De sonido a movimiento a electricidad', en: 'From sound to motion to electricity', pt: 'Do som ao movimento à eletricidade', fr: 'Du son au mouvement à l’électricité', it: 'Dal suono al movimento all’elettricità' },
      text: {
        es: 'El golpe hizo vibrar la campana (sonido), el sonido asustó a Rulo, que corrió e hizo girar su rueda (movimiento). La correa llevó ese giro al generador, que adentro tiene imanes y alambre: al girar, empuja la corriente por el cable. ¡Las centrales eléctricas hacen lo mismo, pero girando con agua, vapor o viento!',
        en: 'The hit made the bell vibrate (sound), the sound startled Rulo, who ran and turned his wheel (motion). The belt carried that spin to the generator, which has magnets and wire inside: as it spins, it pushes current through the cable. Power stations do the same, only turned by water, steam or wind!',
        pt: 'A batida fez o sino vibrar (som), o som assustou o Rulo, que correu e fez a rodinha girar (movimento). A correia levou esse giro até o gerador, que por dentro tem ímãs e fio: quando gira, empurra a corrente pelo fio. As usinas elétricas fazem a mesma coisa, só que girando com água, vapor ou vento!',
        fr: 'Le coup a fait vibrer la cloche (le son), le son a fait peur à Rulo, qui a couru et fait tourner sa roue (le mouvement). La courroie a emmené ce mouvement au générateur, qui a des aimants et du fil à l’intérieur : en tournant, il pousse le courant dans le câble. Les centrales électriques font la même chose, mais elles tournent avec de l’eau, de la vapeur ou du vent !',
        it: 'Il colpo ha fatto vibrare la campana (suono), il suono ha spaventato Rulo, che ha corso e ha fatto girare la sua ruota (movimento). La cinghia ha portato quel giro al generatore, che dentro ha calamite e filo di metallo: girando, spinge la corrente nel cavo. Le centrali elettriche fanno lo stesso, ma girano con l’acqua, il vapore o il vento!',
      },
      home: {
        es: 'Si tenés una bici con dínamo (la lucecita que se prende al pedalear), girá la rueda despacio y rápido: ¿cambia el brillo?',
        en: 'If you have a bike with a dynamo (the little light that turns on when you pedal), turn the wheel slowly and quickly: does the brightness change?',
        pt: 'Se você tem uma bicicleta com dínamo (a luzinha que acende quando você pedala), gire a roda devagar e rápido: o brilho muda?',
        fr: 'Si tu as un vélo avec une dynamo (la petite lumière qui s’allume quand tu pédales), fais tourner la roue doucement puis vite : la lumière change-t-elle ?',
        it: 'Se hai una bici con la dinamo (la lucina che si accende quando pedali), gira la ruota piano e poi veloce: cambia la luce?',
      },
    },
    solution: [{ t: 'belt', x: 340, y: 690, x2: 620, y2: 690 }, { t: 'cable', x: 642, y: 730, x2: 900, y2: 768 }],
  },
  {
    id: 'w7-8', world: 7, gravity: 0.17,
    title: { es: '¡Arreglá la bolera lunar!', en: 'Fix the Moon bowling alley!', pt: 'Conserte o boliche lunar!', fr: 'Répare le bowling lunaire !', it: 'Ripara il bowling lunare!' },
    intro: {
      es: '¡Arreglá el invento, {n}! En la base lunar, la bola de acero baja por la rampa, tiene que subir hasta la campana y después caer en la rampa de los bolos… pero falta la pieza que la hace subir.',
      en: 'Fix the invention, {n}! At the Moon base, the steel ball rolls down the ramp, has to fly up to the bell and then land on the ramp to the pins… but the part that sends it up is missing.',
      pt: 'Conserte a invenção, {n}! Na base lunar, a bola de aço desce pela rampa, tem que subir até o sino e depois cair na rampa dos pinos… mas falta a peça que faz ela subir.',
      fr: 'Répare l’invention, {n} ! Dans la base lunaire, la bille d’acier descend la rampe, elle doit monter jusqu’à la cloche puis retomber sur la rampe des quilles… mais il manque la pièce qui la fait monter.',
      it: 'Ripara l’invenzione, {n}! Nella base lunare, la biglia d’acciaio scende dalla rampa, deve salire fino alla campana e poi cadere sulla rampa dei birilli… ma manca il pezzo che la fa salire.',
    },
    goals: [{ type: 'ringBell' }, { type: 'knockPins' }],
    parts: [
      { t: 'steelball', x: 110, y: 205 }, { t: 'plank', x: 220, y: 300, a: 20, w: 300, lock: true },
      { t: 'bell', x: 705, y: 515, lock: true },
      { t: 'plank', x: 870, y: 722, a: 12, w: 360, lock: true },
      { t: 'pin', x: 1100, y: 740, lock: true }, { t: 'pin', x: 1135, y: 740, lock: true }, { t: 'pin', x: 1170, y: 740, lock: true },
      S(260, 280), S(775, 630),
    ],
    inventory: { spring: 1, trampoline: 1, magnet: 1 },
    hint: {
      es: 'Poné el resorte en el piso, justo donde cae la bola cuando sale de la rampa. En la Luna sube muchísimo: si no llega a la campana, corrélo un poquito.',
      en: 'Put the spring on the floor, right where the ball lands after leaving the ramp. On the Moon it flies very high: if it misses the bell, nudge it a little.',
      pt: 'Coloque a mola no chão, bem onde a bola cai quando sai da rampa. Na Lua ela sobe muitíssimo: se não chegar ao sino, mude a mola um pouquinho de lugar.',
      fr: 'Pose le ressort par terre, juste là où tombe la bille quand elle sort de la rampe. Sur la Lune, elle monte énormément : si elle n’arrive pas à la cloche, déplace-le un tout petit peu.',
      it: 'Metti la molla sul pavimento, proprio dove cade la biglia quando esce dalla rampa. Sulla Luna sale tantissimo: se non arriva alla campana, spostala di pochissimo.',
    },
    concept: {
      title: { es: 'Energía guardada en un resorte', en: 'Energy stored in a spring', pt: 'Energia guardada numa mola', fr: 'L’énergie gardée dans un ressort', it: 'Energia conservata in una molla' },
      text: {
        es: 'Al caer, la bola aplasta el resorte y le pasa su energía de movimiento; el resorte la guarda un instante y la devuelve empujando para arriba. En la Luna la gravedad es seis veces más débil, así que con el mismo empujón la bola sube mucho más alto y tarda más en bajar.',
        en: 'As it lands, the ball squashes the spring and hands over its energy of motion; the spring stores it for a moment and gives it back pushing upward. On the Moon gravity is six times weaker, so the same push sends the ball much higher and it takes longer to come down.',
        pt: 'Ao cair, a bola achata a mola e passa para ela sua energia de movimento; a mola guarda essa energia por um instante e devolve empurrando para cima. Na Lua a gravidade é seis vezes mais fraca, então, com o mesmo empurrão, a bola sobe muito mais alto e demora mais para descer.',
        fr: 'En tombant, la bille écrase le ressort et lui passe son énergie de mouvement ; le ressort la garde un instant et la rend en poussant vers le haut. Sur la Lune, la gravité est six fois plus faible, alors avec la même poussée la bille monte beaucoup plus haut et met plus longtemps à redescendre.',
        it: 'Cadendo, la biglia schiaccia la molla e le passa la sua energia di movimento; la molla la conserva per un istante e la restituisce spingendo verso l’alto. Sulla Luna la gravità è sei volte più debole, così con la stessa spinta la biglia sale molto più in alto e ci mette di più a scendere.',
      },
      home: {
        es: 'Apretá un resorte de birome con el dedo sobre la mesa y soltalo. ¿Hasta dónde salta? Probá apretarlo poquito y mucho.',
        en: 'Press a ballpoint pen spring against the table with your finger and let go. How far does it jump? Try pressing it a little and a lot.',
        pt: 'Aperte com o dedo uma mola de caneta contra a mesa e solte. Até onde ela pula? Teste apertar pouquinho e muito.',
        fr: 'Appuie du doigt sur un ressort de stylo posé sur la table, puis lâche-le. Jusqu’où saute-t-il ? Essaie de l’écraser un peu, puis beaucoup.',
        it: 'Schiaccia con il dito una molla di penna sul tavolo e lasciala andare. Fin dove salta? Prova a schiacciarla poco e tanto.',
      },
    },
    solution: [{ t: 'spring', x: 630, y: 744 }],
  },
];

export const PLUS_W7_BRIEFS: Record<string, Brief> = {
  'w7-6': {
    idea: { es: 'Cuánto rebota algo depende de su material; la gravedad del planeta solo cambia qué tan rápido pasa todo.', en: 'How much something bounces depends on its material; the planet’s gravity only changes how fast it all happens.', pt: 'Quanto uma coisa quica depende do material dela; a gravidade do planeta só muda a rapidez com que tudo acontece.', fr: 'Combien une chose rebondit dépend de sa matière ; la gravité de la planète change seulement la vitesse à laquelle tout se passe.', it: 'Quanto rimbalza una cosa dipende dal suo materiale; la gravità del pianeta cambia solo quanto velocemente succede tutto.' },
    ask: { es: 'Si las dos bolas caen sobre tablas inclinadas, ¿cuál va a salir disparada y cuál va a seguir rodando?', en: 'If both balls land on tilted planks, which one will shoot off and which one will keep rolling?', pt: 'Se as duas bolas caírem em tábuas inclinadas, qual vai sair disparada e qual vai continuar rolando?', fr: 'Si les deux balles tombent sur des planches penchées, laquelle va partir comme une flèche, et laquelle va continuer de rouler ?', it: 'Se le due palle cadono su assi inclinate, quale schizzerà via e quale continuerà a rotolare?' },
    fact: { es: 'Un año en Marte dura casi dos años de la Tierra, y una persona de 30 kilos pesaría allá como una de 11 kilos acá.', en: 'A year on Mars lasts almost two Earth years, and a 30-kilo person would weigh there what an 11-kilo person weighs here.', pt: 'Um ano em Marte dura quase dois anos da Terra, e uma pessoa de 30 quilos pesaria lá como uma de 11 quilos aqui.', fr: 'Une année sur Mars dure presque deux années terrestres, et une personne de 30 kilos pèserait là-bas comme une de 11 kilos ici.', it: 'Un anno su Marte dura quasi due anni della Terra, e una persona di 30 chili lassù peserebbe come una di 11 chili qui.' },
    diff: 4,
  },
  'w7-7': {
    idea: { es: 'Un generador convierte movimiento en electricidad, pero solo mientras alguien lo hace girar.', en: 'A generator turns motion into electricity, but only while something keeps it turning.', pt: 'Um gerador transforma movimento em eletricidade, mas só enquanto alguém faz ele girar.', fr: 'Un générateur transforme le mouvement en électricité, mais seulement pendant que quelqu’un le fait tourner.', it: 'Un generatore trasforma il movimento in elettricità, ma solo mentre qualcuno lo fa girare.' },
    ask: { es: '¿Qué tiene que girar para que haya electricidad? ¿Y quién puede hacerlo girar en este tablero?', en: 'What has to turn for there to be electricity? And who on this board can make it turn?', pt: 'O que tem que girar para ter eletricidade? E quem pode fazer isso girar neste tabuleiro?', fr: 'Qu’est-ce qui doit tourner pour qu’il y ait de l’électricité ? Et qui peut le faire tourner dans ce niveau ?', it: 'Cosa deve girare perché ci sia elettricità? E chi può farlo girare in questo livello?' },
    fact: { es: 'Hay gimnasios con bicicletas fijas conectadas a generadores: ¡la gente pedalea y ayuda a prender las luces del lugar!', en: 'Some gyms have exercise bikes connected to generators: people pedal and help power the lights!', pt: 'Tem academias com bicicletas ergométricas ligadas a geradores: as pessoas pedalam e ajudam a acender as luzes do lugar!', fr: 'Il existe des salles de sport avec des vélos d’appartement reliés à des générateurs : les gens pédalent et aident à allumer les lumières de la salle !', it: 'Ci sono palestre con cyclette collegate a generatori: la gente pedala e aiuta ad accendere le luci della palestra!' },
    diff: 4,
  },
  'w7-8': {
    idea: { es: 'Un resorte guarda la energía del golpe y la devuelve; con poca gravedad, ese empujón te lleva más lejos.', en: 'A spring stores the energy of a hit and gives it back; with little gravity, that push carries you farther.', pt: 'Uma mola guarda a energia da batida e devolve; com pouca gravidade, esse empurrão leva você mais longe.', fr: 'Un ressort garde l’énergie du choc et la rend ; avec peu de gravité, cette poussée t’emmène plus loin.', it: 'Una molla conserva l’energia dell’urto e la restituisce; con poca gravità, quella spinta ti porta più lontano.' },
    ask: { es: 'En la Luna, ¿la bola va a caer más rápido o más despacio que en la Tierra cuando salga de la rampa?', en: 'On the Moon, will the ball fall faster or slower than on Earth when it leaves the ramp?', pt: 'Na Lua, a bola vai cair mais rápido ou mais devagar do que na Terra quando sair da rampa?', fr: 'Sur la Lune, la bille va-t-elle tomber plus vite ou plus lentement que sur la Terre quand elle sortira de la rampe ?', it: 'Sulla Luna, la biglia cadrà più veloce o più lenta che sulla Terra quando uscirà dalla rampa?' },
    fact: { es: 'En 1971 el astronauta Alan Shepard jugó al golf en la Luna: con un golpe de una sola mano mandó la pelota mucho más lejos de lo que podría en la Tierra.', en: 'In 1971 astronaut Alan Shepard played golf on the Moon: with a one-handed swing he sent the ball much farther than he could on Earth.', pt: 'Em 1971, o astronauta Alan Shepard jogou golfe na Lua: com uma tacada de uma mão só, mandou a bola muito mais longe do que conseguiria na Terra.', fr: 'En 1971, l’astronaute Alan Shepard a joué au golf sur la Lune : d’un coup à une seule main, il a envoyé la balle beaucoup plus loin qu’il n’aurait pu sur la Terre.', it: 'Nel 1971 l’astronauta Alan Shepard ha giocato a golf sulla Luna: con un colpo a una mano sola ha mandato la pallina molto più lontano di quanto avrebbe potuto sulla Terra.' },
    diff: 3,
  },
};
export const PLUS_W7_CLUES: Record<string, [LStr, LStr, LStr]> = {
  'w7-6': [
    { es: 'Fijate en los iconos de cada bola: ¿cuál rebota muchísimo y cuál nada? ¿Dónde está la campana y dónde la zona?', en: 'Look at each ball’s icons: which one bounces a lot and which one not at all? Where is the bell and where is the zone?', pt: 'Repare nos ícones de cada bola: qual quica muitíssimo e qual não quica nada? Onde está o sino e onde está a zona?', fr: 'Regarde les icônes de chaque balle : laquelle rebondit énormément et laquelle pas du tout ? Où est la cloche et où est la zone ?', it: 'Guarda le icone di ogni palla: quale rimbalza tantissimo e quale per niente? Dov’è la campana e dov’è la zona?' },
    { es: 'Una bola que rebota sale para el lado al que mira la tabla. Una que no rebota se queda pegada y rueda. ¿Cómo aprovechás cada cosa?', en: 'A bouncy ball flies off toward the side the plank faces. One that doesn’t bounce sticks and rolls. How can you use each of those?', pt: 'Uma bola que quica sai para o lado para onde a tábua aponta. Uma que não quica fica grudada e rola. Como você aproveita cada coisa?', fr: 'Une balle qui rebondit part du côté vers lequel la planche est tournée. Une qui ne rebondit pas reste collée et roule. Comment profiter de chacune ?', it: 'Una palla che rimbalza va dalla parte verso cui guarda l’asse. Una che non rimbalza resta attaccata e rotola. Come sfrutti ognuna delle due cose?' },
    { es: 'Pensá cada bola por separado: una tabla para la que rebota, otra para la que rueda… y algo en la zona que frene a la de acero.', en: 'Think about each ball on its own: one plank for the bouncy one, another for the rolling one… and something in the zone to slow the steel one down.', pt: 'Pense em cada bola separadamente: uma tábua para a que quica, outra para a que rola… e alguma coisa na zona que freie a de aço.', fr: 'Pense à chaque balle séparément : une planche pour celle qui rebondit, une autre pour celle qui roule… et quelque chose dans la zone pour freiner celle en acier.', it: 'Pensa a ogni palla separatamente: un’asse per quella che rimbalza, un’altra per quella che rotola… e qualcosa nella zona che freni quella d’acciaio.' },
  ],
  'w7-7': [
    { es: 'Mirá la cadena desde el final: ¿qué necesita el cañón de confeti para disparar? ¿De dónde podría salir esa corriente?', en: 'Look at the chain from the end: what does the confetti cannon need to fire? Where could that current come from?', pt: 'Olhe a corrente a partir do final: do que o canhão de confete precisa para disparar? De onde poderia sair essa corrente?', fr: 'Regarde la chaîne en partant de la fin : de quoi a besoin le canon à confettis pour tirer ? D’où pourrait venir ce courant ?', it: 'Guarda la catena partendo dalla fine: di cosa ha bisogno il cannone di coriandoli per sparare? Da dove potrebbe arrivare quella corrente?' },
    { es: 'Rulo corre cuando se asusta con un ruido fuerte. Su rueda gira… pero ¿cómo llega ese giro a otra pieza?', en: 'Rulo runs when a loud noise startles him. His wheel turns… but how does that spin reach another part?', pt: 'O Rulo corre quando se assusta com um barulho forte. A rodinha dele gira… mas como esse giro chega a outra peça?', fr: 'Rulo court quand un grand bruit lui fait peur. Sa roue tourne… mais comment ce mouvement arrive-t-il à une autre pièce ?', it: 'Rulo corre quando si spaventa per un rumore forte. La sua ruota gira… ma come arriva quel giro a un altro pezzo?' },
    { es: 'Hay que unir dos cosas que giran y dos cosas eléctricas. ¿Qué pieza de tu caja une cada pareja?', en: 'You need to join two things that turn and two electric things. Which part in your toolbox joins each pair?', pt: 'É preciso ligar duas coisas que giram e duas coisas elétricas. Que peça da sua caixa liga cada par?', fr: 'Il faut relier deux choses qui tournent et deux choses électriques. Quelle pièce de ta boîte à outils relie chaque paire ?', it: 'Bisogna collegare due cose che girano e due cose elettriche. Quale pezzo della tua cassetta degli attrezzi collega ogni coppia?' },
  ],
  'w7-8': [
    { es: 'Mirá el camino de la bola: ¿en qué parte se corta? ¿Dónde toca el piso cuando sale de la rampa?', en: 'Follow the ball’s path: where does it break off? Where does it touch the floor after leaving the ramp?', pt: 'Olhe o caminho da bola: em que parte ele se interrompe? Onde ela toca o chão quando sai da rampa?', fr: 'Regarde le chemin de la bille : à quel endroit est-il coupé ? Où touche-t-elle le sol quand elle sort de la rampe ?', it: 'Guarda il percorso della biglia: in che punto si interrompe? Dove tocca il pavimento quando esce dalla rampa?' },
    { es: 'Para llegar a la campana, la bola tiene que cambiar su caída por una subida. ¿Qué pieza guarda la energía de un golpe y la devuelve?', en: 'To reach the bell, the ball has to turn its fall into a climb. Which part stores the energy of a hit and gives it back?', pt: 'Para chegar ao sino, a bola tem que trocar a queda por uma subida. Que peça guarda a energia de uma batida e devolve?', fr: 'Pour arriver à la cloche, la bille doit changer sa chute en montée. Quelle pièce garde l’énergie d’un choc et la rend ?', it: 'Per arrivare alla campana, la biglia deve trasformare la sua caduta in una salita. Quale pezzo conserva l’energia di un urto e la restituisce?' },
    { es: 'Probá una vez sin agregar nada y marcá con la vista dónde aterriza la bola. Ahí empieza tu arreglo.', en: 'Try once without adding anything and note where the ball lands. That’s where your fix begins.', pt: 'Teste uma vez sem acrescentar nada e repare onde a bola aterrissa. É ali que começa o seu conserto.', fr: 'Essaie une fois sans rien ajouter et repère des yeux où atterrit la bille. C’est là que commence ta réparation.', it: 'Prova una volta senza aggiungere niente e segna con lo sguardo dove atterra la biglia. Lì comincia la tua riparazione.' },
  ],
};

/** Play order of world 7 (all its level ids, first to last). Reordering or remodelling existing levels is a big change: bump CONTENT_VERSION in src/storage.ts. */
export const ORDER_W7: string[] = ['w7-1', 'w7-8', 'w7-4', 'w7-5', 'w7-6', 'w7-7', 'w7-3', 'w7-2'];
