import type { LStr, LevelData } from '../../core/types';
import type { Brief } from '../briefs';

// The original levels of world 2 (ids w2-1 … w2-5).
const B = { t: 'basket' as const };
const S = (x: number, y: number) => ({ t: 'spark' as const, x, y });
void B; void S;

export const BASE_W2_LEVELS: LevelData[] = [
  // ======================================================== WORLD 2
  {
    id: 'w2-1', world: 2,
    title: { es: '¡Boing!', en: 'Boing!', pt: 'Boing!' },
    intro: { es: '¡Un muro gigante! Por ahí no se pasa caminando… pero saltando, quizás sí.', en: 'A giant wall! You can’t walk past it… but maybe you can jump.', pt: 'Um muro gigante! Andando não dá para passar… mas pulando, quem sabe.' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'ball', x: 260, y: 90 }, { t: 'wall', x: 620, y: 650, w: 240, a: 90, lock: true }, { ...B, x: 1214, y: 740 }, S(260, 500), S(740, 224)],
    inventory: { trampoline: 1 },
    hint: { es: 'Poné el trampolín debajo de la pelota y giralo un poquito hacia el muro.', en: 'Put the trampoline under the ball and tilt it a little toward the wall.', pt: 'Coloque a cama elástica embaixo da bola e gire um pouquinho para o lado do muro.' },
    concept: {
      title: { es: 'Energía elástica', en: 'Elastic energy', pt: 'Energia elástica' },
      text: { es: 'Al caer, la pelota aplasta los resortes. Los resortes guardan esa energía y la devuelven empujando la pelota hacia arriba. ¡Por eso se puede saltar tan alto en una cama elástica!', en: 'When the ball lands, it squashes the springs. The springs store that energy and give it back by pushing the ball up. That’s why you can jump so high on a trampoline!', pt: 'Ao cair, a bola amassa as molas. As molas guardam essa energia e devolvem, empurrando a bola para cima. É por isso que dá para pular tão alto numa cama elástica!' },
      home: { es: 'Apretá un resorte de birome o una esponja y soltalo. ¿Sentís cómo empuja?', en: 'Squeeze a pen spring or a sponge and let go. Can you feel it push?', pt: 'Aperte a mola de uma caneta ou uma esponja e solte. Sente como ela empurra?' },
    },
    solution: [{ t: 'trampoline', x: 240, y: 590, a: 15 }],
  },
  {
    id: 'w2-2', world: 2,
    title: { es: 'Carambola', en: 'Bank shot', pt: 'Tabela' },
    intro: { es: 'La canasta está escondida detrás de una pared. ¿Y si rebotamos?', en: 'The basket is hidden behind a wall. What if we bounce?', pt: 'A cesta está escondida atrás de uma parede. E se a gente quicar?' },
    goals: [{ type: 'inBasket', target: 'ball' }],
    parts: [
      { t: 'ball', x: 160, y: 80 }, { t: 'plank', x: 640, y: 300, w: 560, lock: true },
      { ...B, x: 1080, y: 738 }, { t: 'wall', x: 860, y: 640, w: 240, a: 90, lock: true }, S(340, 270), S(1024, 430),
    ],
    inventory: { plank: 1, trampoline: 1 },
    hint: { es: 'Con el trampolín inclinado podés lanzar la pelota por encima de todo. Si se escapa, una tabla la puede frenar.', en: 'A tilted trampoline can launch the ball over everything. If it gets away, a plank can stop it.', pt: 'Com a cama elástica inclinada, você pode lançar a bola por cima de tudo. Se ela escapar, uma tábua pode segurar.' },
    concept: {
      title: { es: 'El ángulo del rebote', en: 'The bounce angle', pt: 'O ângulo do quique' },
      text: { es: 'Una pelota rebota con el mismo ángulo con el que llega, como la luz en un espejo. Si inclinás la superficie, cambiás hacia dónde sale.', en: 'A ball bounces off at the same angle it arrives, like light on a mirror. Tilt the surface and you change where it goes.', pt: 'Uma bola quica com o mesmo ângulo com que chega, como a luz num espelho. Se você inclinar a superfície, muda para onde ela sai.' },
      home: { es: 'Hacé rebotar una pelota contra la pared desde distintos ángulos. ¿Podés predecir dónde va a caer?', en: 'Bounce a ball off a wall from different angles. Can you predict where it will land?', pt: 'Jogue uma bola contra a parede de ângulos diferentes. Você consegue prever onde ela vai cair?' },
    },
    solution: [{ t: 'trampoline', x: 200, y: 700, a: 15 }, { t: 'plank', x: 960, y: 620, a: 150, w: 120 }],
  },
  {
    id: 'w2-3', world: 2,
    title: { es: 'Sube y baja', en: 'Up and down', pt: 'Sobe e desce' },
    intro: { es: 'La pelota tiene que bajar… ¡y después subir hasta el estante y quedarse quieta en la zona ⭐!', en: 'The ball has to go down… and then climb up to the shelf and stop in the ⭐ zone!', pt: 'A bola tem que descer… e depois subir até a prateleira e ficar parada na zona ⭐!' },
    goals: [{ type: 'reachZone', target: 'ball' }],
    parts: [{ t: 'ball', x: 100, y: 120 }, { t: 'wall', x: 1080, y: 742, w: 280, lock: true }, { t: 'zone', x: 1070, y: 680, w: 200, lock: true }, { t: 'wall', x: 1190, y: 600, w: 200, a: 90, lock: true }, S(420, 655), S(900, 640)],
    inventory: { plank: 2 },
    hint: { es: 'Hacé una bajada larga y empinada y después una subida suave que termine justo arriba del estante, como un skatepark. La subida no puede ser más alta que el punto de partida.', en: 'Make a long, steep slope down and then a gentle one up that ends right above the shelf, like a skatepark. The climb can’t be higher than where it started.', pt: 'Faça uma descida longa e inclinada e depois uma subida suave que termine bem em cima da prateleira, como numa pista de skate. A subida não pode ser mais alta que o ponto de partida.' },
    concept: {
      title: { es: 'La energía se transforma', en: 'Energy changes form', pt: 'A energia se transforma' },
      text: { es: 'Arriba, la pelota tiene energía de altura. Al bajar, se convierte en energía de movimiento (velocidad). Al subir, vuelve a ser energía de altura. ¡Nunca puede subir más alto de donde salió!', en: 'Up high, the ball has height energy. Going down, it turns into motion energy (speed). Going up, it turns back into height energy. It can never climb higher than where it started!', pt: 'Lá em cima, a bola tem energia de altura. Ao descer, ela vira energia de movimento (velocidade). Ao subir, volta a ser energia de altura. Ela nunca consegue subir mais alto do que o lugar de onde saiu!' },
      home: { es: 'En una hamaca, ¿podés llegar más alto sin impulsarte con las piernas? ¿Qué hacés para subir más?', en: 'On a swing, can you go higher without pumping your legs? What do you do to go higher?', pt: 'No balanço, você consegue ir mais alto sem dar impulso com as pernas? O que você faz para subir mais?' },
    },
    solution: [{ t: 'plank', x: 210, y: 500, a: 45, w: 440 }, { t: 'plank', x: 840, y: 690, a: 345, w: 440 }],
  },
  {
    id: 'w2-4', world: 2,
    title: { es: 'Escalera de saltos', en: 'Bounce staircase', pt: 'Escada de pulos' },
    intro: { es: 'Allá arriba, en el estante, hay una campana. ¡Dos trampolines para llegar bien alto y hacerla sonar! Este nivel es para expertos en saltos.', en: 'Up there on the shelf there’s a bell. Two trampolines to get really high and ring it! This level is for jumping experts.', pt: 'Lá em cima, na prateleira, tem um sino. Duas camas elásticas para chegar bem alto e fazer ele tocar! Esta fase é para especialistas em pulos.' },
    goals: [{ type: 'ringBell' }],
    parts: [{ t: 'ball', x: 120, y: 100 }, { t: 'wall', x: 1140, y: 440, w: 280, lock: true }, { t: 'wall', x: 1040, y: 610, w: 300, a: 90, lock: true }, { t: 'bell', x: 1190, y: 374, lock: true }, S(500, 200), S(950, 338)],
    inventory: { trampoline: 2, plank: 1 },
    hint: { es: 'El primer trampolín, debajo de la pelota y apenas inclinado, la manda hacia adelante; el segundo, en el piso donde aterriza, la lanza bien alto hacia la campana.', en: 'The first trampoline, under the ball and slightly tilted, sends it forward; the second one, on the floor where it lands, launches it high toward the bell.', pt: 'A primeira cama elástica, embaixo da bola e só um pouquinho inclinada, manda a bola para a frente; a segunda, no chão onde ela aterrissa, lança a bola bem alto até o sino.' },
    concept: {
      title: { es: 'Cadena de energía', en: 'Energy chain', pt: 'Corrente de energia' },
      text: { es: 'Un trampolín guarda en sus resortes la energía del golpe y se la devuelve a la pelota, casi toda: un poquito siempre se pierde en ruido y calor. Por eso, solo, nunca la hace subir más alto de donde cayó. Los del taller tienen un empujoncito extra, como cuando vos te impulsás con las piernas en una cama elástica. Y encadenando rebotes inclinados, la pelota cambia de dirección y llega a lugares a los que nunca llegaría sola.', en: 'A trampoline stores the energy of the hit in its springs and gives it back to the ball — almost all of it: a little is always lost as sound and heat. That’s why, on its own, it never sends the ball higher than where it fell from. The workshop’s trampolines add a little push, like when you push off with your legs on a real trampoline. And by chaining tilted bounces, the ball changes direction and reaches places it never could alone.', pt: 'Uma cama elástica guarda nas molas a energia da batida e devolve para a bola, quase toda: um pouquinho sempre se perde em barulho e calor. Por isso, sozinha, ela nunca faz a bola subir mais alto do que o lugar de onde caiu. As da oficina têm um empurrãozinho extra, como quando você dá impulso com as pernas numa cama elástica. E encadeando quiques inclinados, a bola muda de direção e chega a lugares aonde nunca chegaria sozinha.' },
      home: { es: 'Soltá una pelota de goma desde la altura de tu cintura. ¿Rebota hasta tu cintura otra vez? ¿Por qué no?', en: 'Drop a rubber ball from waist height. Does it bounce back to your waist? Why not?', pt: 'Solte uma bola de borracha da altura da sua cintura. Ela quica de volta até a sua cintura? Por que não?' },
    },
    solution: [{ t: 'trampoline', x: 110, y: 470, a: 15 }, { t: 'trampoline', x: 670, y: 550, a: 15 }],
  },
  {
    id: 'w2-5', world: 2,
    title: { es: 'El acero no rebota', en: 'Steel doesn’t bounce', pt: 'O aço não quica' },
    intro: { es: 'Si soltás la pelota de goma, rebota. Si soltás la bola de acero… ¡clonc! Se queda ahí. ¿Podés meter las dos en la canasta?', en: 'Drop the rubber ball and it bounces. Drop the steel ball… clonk! It just stops. Can you get both into the basket?', pt: 'Se você soltar a bola de borracha, ela quica. Se soltar a bola de aço… plonc! Ela fica ali parada. Você consegue colocar as duas na cesta?' },
    goals: [{ type: 'inBasket', target: 'steelball' }, { type: 'inBasket', target: 'ball' }],
    parts: [{ t: 'steelball', x: 160, y: 100 }, { t: 'ball', x: 440, y: 100 }, { t: 'wall', x: 1140, y: 620, w: 280, lock: true }, { ...B, x: 1214, y: 568 }, S(440, 420), S(830, 220)],
    inventory: { trampoline: 2 },
    hint: { es: 'Un trampolín debajo de cada bola. ¡Sus resortes hacen saltar hasta al acero!', en: 'One trampoline under each ball. Its springs make even steel jump!', pt: 'Uma cama elástica embaixo de cada bola. As molas dela fazem até o aço pular!' },
    concept: {
      title: { es: 'Choques elásticos e inelásticos', en: 'Elastic and inelastic collisions', pt: 'Choques elásticos e inelásticos' },
      text: { es: 'La goma se deforma y vuelve a su forma: devuelve la energía y rebota. El acero casi no se deforma y la energía del golpe se va en ruido y calor. ¡Pero los resortes de un trampolín pueden devolvérsela!', en: 'Rubber squashes and springs back: it returns the energy and bounces. Steel barely squashes, so the energy turns into sound and heat. But a trampoline’s springs can give it back!', pt: 'A borracha se deforma e volta ao formato: devolve a energia e quica. O aço quase não se deforma, e a energia da batida vai embora em barulho e calor. Mas as molas de uma cama elástica podem devolver essa energia!' },
      home: { es: 'Soltá una pelota de goma y una bolita de plastilina desde la misma altura. Escuchá el ruido que hace cada una.', en: 'Drop a rubber ball and a ball of play dough from the same height. Listen to the sound each one makes.', pt: 'Solte uma bola de borracha e uma bolinha de massinha da mesma altura. Escute o barulho que cada uma faz.' },
    },
    solution: [{ t: 'trampoline', x: 100, y: 640, a: 15 }, { t: 'trampoline', x: 400, y: 610, a: 30 }],
  },
];

export const BASE_W2_BRIEFS: Record<string, Brief> = {
  'w2-1': {
    idea: { es: 'Un resorte guarda la energía del golpe y la devuelve.', en: 'A spring stores the energy of a hit and gives it back.', pt: 'Uma mola guarda a energia da batida e devolve.' },
    ask: { es: 'Si inclinás el trampolín, ¿hacia dónde sale disparada la pelota?', en: 'If you tilt the trampoline, which way does the ball shoot off?', pt: 'Se você inclinar a cama elástica, para que lado a bola sai disparada?' },
    fact: { es: 'Las zapatillas para correr tienen una suela que funciona como un resorte chiquito: devuelve parte de la energía de cada paso.', en: 'Running shoes have soles that work like tiny springs: they give back some energy on every step.', pt: 'Os tênis de corrida têm uma sola que funciona como uma molinha: devolve parte da energia de cada passo.' },
    diff: 1,
  },
  'w2-2': {
    idea: { es: 'Rebota con el mismo ángulo con que llega. Inclinando la superficie, elegís hacia dónde sale.', en: 'It bounces off at the angle it arrives. Tilt the surface to choose where it goes.', pt: 'Ela quica com o mesmo ângulo com que chega. Inclinando a superfície, você escolhe para onde ela sai.' },
    ask: { es: '¿Dónde poner una tabla para que la pelota "frene" y caiga en la canasta?', en: 'Where would a plank make the ball “stop” and drop into the basket?', pt: 'Onde colocar uma tábua para a bola “frear” e cair na cesta?' },
    fact: { es: 'Los jugadores de pool calculan rebotes en las bandas igual que vos: ángulo de llegada = ángulo de salida.', en: 'Pool players calculate cushion bounces just like you: angle in = angle out.', pt: 'Os jogadores de sinuca calculam as tabelas igualzinho a você: ângulo de chegada = ângulo de saída.' },
    diff: 3,
  },
  'w2-3': {
    idea: { es: 'Bajando se gana velocidad; subiendo se pierde. Nunca se sube más alto de donde se salió.', en: 'Going down gains speed; going up loses it. Nothing climbs higher than where it started.', pt: 'Descendo, se ganha velocidade; subindo, se perde. Nada sobe mais alto do que o lugar de onde saiu.' },
    ask: { es: 'Si la bajada es más alta, ¿la pelota sube más o menos del otro lado?', en: 'If the drop is higher, will the ball climb more or less on the other side?', pt: 'Se a descida for mais alta, a bola sobe mais ou menos do outro lado?' },
    fact: { es: 'La energía nunca desaparece: solo cambia de forma. Esto es una de las leyes más importantes de toda la física.', en: 'Energy never disappears: it only changes form. It’s one of the most important laws in all of physics.', pt: 'A energia nunca desaparece: só muda de forma. Essa é uma das leis mais importantes de toda a física.' },
    diff: 4,
  },
  'w2-4': {
    idea: { es: 'Encadenando rebotes, cada trampolín le cambia la dirección a la pelota y le da un empujoncito: así llega a donde uno solo no alcanza.', en: 'When you chain bounces, each trampoline changes the ball’s direction and gives it a little push: that’s how it reaches places one alone can’t.', pt: 'Encadeando quiques, cada cama elástica muda a direção da bola e dá um empurrãozinho: assim ela chega aonde uma só não alcança.' },
    ask: { es: '¿Dónde tiene que caer la pelota después del primer salto?', en: 'Where does the ball need to land after the first jump?', pt: 'Onde a bola tem que cair depois do primeiro pulo?' },
    fact: { es: 'Los canguros saltan usando sus tendones como resortes: guardan energía al aterrizar y la usan en el próximo salto.', en: 'Kangaroos hop using their tendons as springs: they store energy on landing and use it for the next jump.', pt: 'Os cangurus pulam usando os tendões como molas: guardam energia ao aterrissar e usam no próximo pulo.' },
    diff: 3,
  },
  'w2-5': {
    idea: { es: 'La goma devuelve la energía del choque; el acero casi no. Pero los resortes de un trampolín se la pueden dar.', en: 'Rubber gives back the energy of a hit; steel barely does. But a trampoline’s springs can do it for steel.', pt: 'A borracha devolve a energia da batida; o aço quase não. Mas as molas de uma cama elástica podem dar essa energia para ele.' },
    ask: { es: '¿Qué va a rebotar más en el trampolín: la goma o el acero?', en: 'Which will bounce more on the trampoline: rubber or steel?', pt: 'O que vai quicar mais na cama elástica: a borracha ou o aço?' },
    fact: { es: 'Las pelotas de tenis se prueban soltándolas desde 2,5 metros: tienen que rebotar entre 1,35 y 1,47 metros.', en: 'Tennis balls are tested by dropping them from 2.5 meters: they must bounce between 1.35 and 1.47 meters.', pt: 'As bolas de tênis são testadas sendo soltas de 2,5 metros: elas têm que quicar entre 1,35 e 1,47 metro.' },
    diff: 4,
  },
};

export const BASE_W2_CLUES: Record<string, [LStr, LStr, LStr]> = {
  // ======================================================== WORLD 2: the toy shop (bounces and energy)
  'w2-1': [
    { es: 'Ese muro es altísimo. ¿Rodando se puede pasar, o hace falta otra cosa?', en: 'That wall is really tall. Can you get past by rolling, or do you need something else?', pt: 'Esse muro é altíssimo. Rolando dá para passar, ou precisa de outra coisa?' },
    { es: 'Un resorte aplastado devuelve el empujón. ¿Hacia dónde empuja el trampolín cuando la pelota lo aplasta?', en: 'A squashed spring pushes back. Which way does the trampoline push when the ball squashes it?', pt: 'Uma mola amassada devolve o empurrão. Para que lado a cama elástica empurra quando a bola amassa ela?' },
    { es: 'Si el trampolín está derechito, la pelota sube y baja en el mismo lugar. ¿Qué pasa si lo inclinás un poco?', en: 'If the trampoline is flat, the ball just goes up and down in place. What happens if you tilt it a bit?', pt: 'Se a cama elástica estiver retinha, a bola sobe e desce no mesmo lugar. O que acontece se você inclinar um pouco?' },
  ],
  'w2-2': [
    { es: 'Fijate en el techo largo y en la pared que tapa la canasta. ¿Por dónde puede pasar la pelota?', en: 'Look at the long ceiling and the wall hiding the basket. Where can the ball get through?', pt: 'Repare no teto comprido e na parede que esconde a cesta. Por onde a bola pode passar?' },
    { es: 'La pelota rebota con el mismo ángulo con que llega. ¿Qué pasa con su camino si inclinás el trampolín?', en: 'The ball bounces off at the same angle it arrives. What happens to its path if you tilt the trampoline?', pt: 'A bola quica com o mesmo ângulo com que chega. O que acontece com o caminho dela se você inclinar a cama elástica?' },
    { es: 'Primero hacé que la pelota pase por encima de todo, aunque se pase de largo. Después mirá con el rastro por dónde se escapa: ahí hay trabajo para la tabla.', en: 'First get the ball over everything, even if it overshoots. Then use trails to see where it escapes: that’s a job for the plank.', pt: 'Primeiro faça a bola passar por cima de tudo, mesmo que ela passe do ponto. Depois veja com o rastro por onde ela escapa: aí tem trabalho para a tábua.' },
  ],
  'w2-3': [
    { es: 'Mirá la altura de la pelota y la del estante con la zona ⭐. ¿Cuál está más arriba?', en: 'Compare the ball’s height with the height of the shelf with the ⭐ zone. Which one is higher?', pt: 'Compare a altura da bola com a da prateleira com a zona ⭐. Qual está mais alto?' },
    { es: 'Bajando, la altura se vuelve velocidad; subiendo, la velocidad se vuelve altura. ¿Puede subir más alto de donde salió?', en: 'Going down, height turns into speed; going up, speed turns back into height. Can it climb higher than where it started?', pt: 'Descendo, a altura vira velocidade; subindo, a velocidade vira altura. Ela pode subir mais alto do que o lugar de onde saiu?' },
    { es: 'Pensá en un skatepark: ¿qué necesita la pelota antes de empezar a subir?', en: 'Think of a skatepark: what does the ball need before it starts climbing?', pt: 'Pense numa pista de skate: do que a bola precisa antes de começar a subir?' },
  ],
  'w2-4': [
    { es: 'La campana está muy alta y muy lejos. ¿Un solo salto alcanza para llegar?', en: 'The bell is very high and very far. Is a single jump enough?', pt: 'O sino está muito alto e muito longe. Um pulo só basta para chegar lá?' },
    { es: 'Cada rebote le devuelve energía a la pelota. ¿Qué pasa si después de un salto cae sobre otro trampolín?', en: 'Each bounce gives the ball energy back. What happens if after one jump it lands on another trampoline?', pt: 'Cada quique devolve energia para a bola. O que acontece se, depois de um pulo, ela cair em outra cama elástica?' },
    { es: 'Mirá con el rastro dónde aterriza la pelota después del primer salto. ¡Ese es un buen lugar para pensar!', en: 'Use trails to see where the ball lands after the first jump. That’s a good spot to think about!', pt: 'Veja com o rastro onde a bola aterrissa depois do primeiro pulo. Esse é um bom lugar para pensar!' },
  ],
  'w2-5': [
    { es: 'Fijate: ¿qué hace la bola de acero cuando cae al piso? ¿Y la pelota de goma?', en: 'Look: what does the steel ball do when it hits the floor? And the rubber ball?', pt: 'Repare: o que a bola de aço faz quando cai no chão? E a bola de borracha?' },
    { es: 'El acero casi no se aplasta, así que no devuelve la energía del golpe. ¿Qué cosa sí se aplasta y la devuelve?', en: 'Steel barely squashes, so it doesn’t give back the energy of the hit. What does squash and give it back?', pt: 'O aço quase não se amassa, então não devolve a energia da batida. Que coisa se amassa e devolve essa energia?' },
    { es: 'Las dos bolas tienen que viajar hasta el mismo estante. ¿Cuántos saltadores necesitás y dónde arranca cada bola?', en: 'Both balls have to travel to the same shelf. How many trampolines do you need, and where does each ball start?', pt: 'As duas bolas têm que viajar até a mesma prateleira. Quantas camas elásticas você precisa, e de onde sai cada bola?' },
  ],
};
