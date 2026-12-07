import type { LStr, PartType, Placement } from './types';

export type Category = 'object' | 'structure' | 'machine' | 'goal' | 'animal';

export interface PartMeta {
  type: PartType;
  category: Category;
  name: LStr;
  /** label under the toolbox icon */
  short: LStr;
  /** one-line physics fact shown in the part card */
  fact: LStr;
  dynamic: boolean;
  rotStep: number; // degrees, 0 = not rotatable
  flippable: boolean;
  resizable?: { min: number; max: number; step: number; def: number };
  switchable?: boolean;
  /** local bounding box (centered on x,y before rotation) */
  size(p: Placement): { w: number; h: number; ox?: number; oy?: number };
  /** whether it may overlap other parts in build mode */
  ghost?: boolean;
  /** player-made connection between two parts (see core/links.ts) */
  link?: 'belt' | 'cord' | 'cable';
}

const M = (m: PartMeta) => m;

/**
 * The curved half-pipe: an arc of radius r (centre (0, cy) in the part's frame) from -span to
 * +span degrees off straight down, `t` thick. Shared by the physics and the drawing.
 */
export const HALFPIPE = (() => {
  const r = 160, span = 70, t = 14, h = 120;
  const cy = h / 2 - t - r;
  const s = Math.sin((span * Math.PI) / 180);
  return { r, span, t, h, cy, outerX: Math.ceil((r + t) * s) + 2 };
})();
/** a point on the half-pipe's inner surface, `deg` degrees off straight down */
export const halfpipePoint = (deg: number, r = HALFPIPE.r) => {
  const a = (deg * Math.PI) / 180;
  return { x: r * Math.sin(a), y: HALFPIPE.cy + r * Math.cos(a) };
};
/** The funnel: two sloping walls from the wide mouth (±topX at the top) to the hole (±holeX), `t` thick, then a straight spout. */
export const FUNNEL = { topX: 80, holeX: 37, h: 104, t: 10, spout: 22 };
/** The pendulum: a steel weight of radius r hanging from its nail on a rod (the placement's w). */
export const PENDULUM = { r: 22 };

export const CATALOG: Record<PartType, PartMeta> = {
  ball: M({
    type: 'ball', short: { es: 'Pelota', en: 'Ball', pt: 'Bola', fr: 'Balle', it: 'Palla' }, category: 'object', dynamic: true, rotStep: 0, flippable: false,
    name: { es: 'Pelota de goma', en: 'Rubber ball', pt: 'Bola de borracha', fr: 'Balle en caoutchouc', it: 'Palla di gomma' },
    fact: {
      es: 'La goma es elástica: al chocar se aplasta un poquito y vuelve a su forma, por eso rebota.',
      en: 'Rubber is elastic: it squashes a little when it hits and springs back, so it bounces.',
      pt: 'A borracha é elástica: quando bate, ela se amassa um pouquinho e volta ao formato, por isso quica.',
      fr: 'Le caoutchouc est élastique : quand la balle cogne, elle s’écrase un tout petit peu puis reprend sa forme, c’est pour ça qu’elle rebondit.',
      it: 'La gomma è elastica: quando urta si schiaccia un pochino e torna com’era, per questo rimbalza.',
    },
    size: () => ({ w: 44, h: 44 }),
  }),
  steelball: M({
    type: 'steelball', short: { es: 'Acero', en: 'Steel', pt: 'Aço', fr: 'Acier', it: 'Acciaio' }, category: 'object', dynamic: true, rotStep: 0, flippable: false,
    name: { es: 'Bola de acero', en: 'Steel ball', pt: 'Bola de aço', fr: 'Bille d’acier', it: 'Biglia d’acciaio' },
    fact: {
      es: 'Es pesada (mucha masa): cuesta moverla, pero cuando va rápido empuja fuerte. ¡Y los imanes la atraen!',
      en: 'It’s heavy (lots of mass): hard to move, but it pushes hard once it gets going. Magnets attract it!',
      pt: 'É pesada (tem muita massa): é difícil fazer ela andar, mas quando vai rápido empurra forte. E os ímãs atraem a bola de aço!',
      fr: 'Elle est lourde (beaucoup de masse) : difficile à faire bouger, mais quand elle va vite, elle pousse fort. Et les aimants l’attirent !',
      it: 'È pesante (tanta massa): è difficile metterla in moto, ma quando va veloce spinge forte. E le calamite la attirano!',
    },
    size: () => ({ w: 40, h: 40 }),
  }),
  balloon: M({
    type: 'balloon', short: { es: 'Globo', en: 'Balloon', pt: 'Balão', fr: 'Ballon', it: 'Palloncino' }, category: 'object', dynamic: true, rotStep: 0, flippable: false,
    name: { es: 'Globo de helio', en: 'Helium balloon', pt: 'Balão de hélio', fr: 'Ballon à l’hélium', it: 'Palloncino a elio' },
    fact: {
      es: 'El helio es más liviano que el aire, así que el aire lo empuja hacia arriba: ¡flota!',
      en: 'Helium is lighter than air, so the air pushes it upward: it floats!',
      pt: 'O hélio é mais leve que o ar, então o ar empurra o balão para cima: ele flutua!',
      fr: 'L’hélium est plus léger que l’air, alors l’air pousse le ballon vers le haut : il flotte !',
      it: 'L’elio è più leggero dell’aria, così l’aria spinge il palloncino verso l’alto: vola!',
    },
    size: () => ({ w: 52, h: 60 }),
  }),
  crate: M({
    type: 'crate', short: { es: 'Caja', en: 'Crate', pt: 'Caixa', fr: 'Caisse', it: 'Cassa' }, category: 'object', dynamic: true, rotStep: 0, flippable: false,
    name: { es: 'Caja de madera', en: 'Wooden crate', pt: 'Caixa de madeira', fr: 'Caisse en bois', it: 'Cassa di legno' },
    fact: {
      es: 'Las cajas no ruedan: se deslizan. El rozamiento con el piso las va frenando.',
      en: 'Crates don’t roll, they slide. Friction with the floor slows them down.',
      pt: 'As caixas não rolam: elas deslizam. O atrito com o chão vai freando a caixa.',
      fr: 'Les caisses ne roulent pas : elles glissent. Le frottement avec le sol les freine peu à peu.',
      it: 'Le casse non rotolano: scivolano. L’attrito con il pavimento le frena piano piano.',
    },
    size: () => ({ w: 56, h: 56 }),
  }),
  domino: M({
    type: 'domino', short: { es: 'Dominó', en: 'Domino', pt: 'Dominó', fr: 'Domino', it: 'Domino' }, category: 'object', dynamic: true, rotStep: 0, flippable: false,
    name: { es: 'Dominó', en: 'Domino', pt: 'Dominó', fr: 'Domino', it: 'Domino (tessera)' },
    fact: {
      es: 'Un dominó parado guarda energía. Al caer la libera y empuja al siguiente: ¡reacción en cadena!',
      en: 'A standing domino stores energy. When it falls it releases it and pushes the next one: chain reaction!',
      pt: 'Um dominó em pé guarda energia. Quando cai, ele solta essa energia e empurra o próximo: reação em cadeia!',
      fr: 'Un domino debout garde de l’énergie. En tombant, il la libère et pousse le suivant : réaction en chaîne !',
      it: 'Un domino in piedi conserva energia. Quando cade la libera e spinge quello dopo: reazione a catena!',
    },
    size: () => ({ w: 14, h: 70 }),
  }),
  plank: M({
    type: 'plank', short: { es: 'Tabla', en: 'Plank', pt: 'Tábua', fr: 'Planche', it: 'Asse' }, category: 'structure', dynamic: false, rotStep: 15, flippable: false,
    resizable: { min: 60, max: 480, step: 40, def: 200 },
    name: { es: 'Tabla / rampa', en: 'Plank / ramp', pt: 'Tábua / rampa', fr: 'Planche / rampe', it: 'Asse / rampa' },
    fact: {
      es: 'Una rampa es un plano inclinado: cuanto más empinada, más rápido baja lo que pongas encima.',
      en: 'A ramp is an inclined plane: the steeper it is, the faster things slide down.',
      pt: 'Uma rampa é um plano inclinado: quanto mais íngreme, mais rápido desce o que você colocar em cima.',
      fr: 'Une rampe est un plan incliné : plus elle est raide, plus ce que tu poses dessus descend vite.',
      it: 'Una rampa è un piano inclinato: più è ripida, più scende veloce quello che ci metti sopra.',
    },
    size: (p) => ({ w: p.w ?? 200, h: 18 }),
  }),
  wall: M({
    type: 'wall', short: { es: 'Pared', en: 'Wall', pt: 'Parede', fr: 'Mur', it: 'Muro' }, category: 'structure', dynamic: false, rotStep: 15, flippable: false,
    resizable: { min: 40, max: 480, step: 40, def: 120 },
    name: { es: 'Pared de ladrillos', en: 'Brick wall', pt: 'Parede de tijolos', fr: 'Mur de briques', it: 'Muro di mattoni' },
    fact: {
      es: 'Una pared no se mueve: cuando algo choca, la pared lo empuja de vuelta con la misma fuerza.',
      en: 'A wall doesn’t move: when something hits it, the wall pushes back just as hard.',
      pt: 'Uma parede não se mexe: quando algo bate nela, a parede empurra de volta com a mesma força.',
      fr: 'Un mur ne bouge pas : quand quelque chose le cogne, le mur le repousse avec la même force.',
      it: 'Un muro non si muove: quando qualcosa lo urta, il muro lo spinge indietro con la stessa forza.',
    },
    size: (p) => ({ w: p.w ?? 120, h: 40 }),
  }),
  seesaw: M({
    type: 'seesaw', short: { es: 'Balancín', en: 'Seesaw', pt: 'Gangorra', fr: 'Bascule', it: 'Altalena' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false,
    name: { es: 'Balancín (palanca)', en: 'Seesaw (lever)', pt: 'Gangorra (alavanca)', fr: 'Bascule (levier)', it: 'Altalena a bilico (leva)' },
    fact: {
      es: 'Una palanca gira sobre un punto de apoyo: si algo pesado cae de un lado, el otro lado sube con fuerza.',
      en: 'A lever turns around a pivot: drop something heavy on one side and the other side shoots up.',
      pt: 'Uma alavanca gira em volta de um ponto de apoio: se algo pesado cai de um lado, o outro lado sobe com força.',
      fr: 'Un levier tourne autour d’un point d’appui : si quelque chose de lourd tombe d’un côté, l’autre côté monte d’un coup.',
      it: 'Una leva gira attorno a un fulcro: se qualcosa di pesante cade da una parte, l’altra parte sale con forza.',
    },
    size: () => ({ w: 240, h: 66, oy: 21 }),
  }),
  trampoline: M({
    type: 'trampoline', short: { es: 'Trampolín', en: 'Trampoline', pt: 'Cama elástica', fr: 'Trampoline', it: 'Trampolino' }, category: 'machine', dynamic: false, rotStep: 15, flippable: false,
    name: { es: 'Trampolín', en: 'Trampoline', pt: 'Cama elástica', fr: 'Trampoline', it: 'Trampolino' },
    fact: {
      es: 'El resorte guarda la energía del golpe y la devuelve: lo que cae, sale disparado para arriba.',
      en: 'The spring stores the energy of the hit and gives it back: whatever lands gets launched up.',
      pt: 'A mola guarda a energia da batida e devolve: o que cai sai disparado para cima.',
      fr: 'Le ressort garde l’énergie du choc et la rend : ce qui tombe dessus est projeté vers le haut.',
      it: 'La molla conserva l’energia del colpo e la restituisce: quello che ci cade sopra schizza verso l’alto.',
    },
    size: () => ({ w: 100, h: 36 }),
  }),
  cactus: M({
    type: 'cactus', short: { es: 'Cactus', en: 'Cactus', pt: 'Cacto', fr: 'Cactus', it: 'Cactus' }, category: 'machine', dynamic: false, rotStep: 90, flippable: false,
    name: { es: 'Cactus pinchudo', en: 'Prickly cactus', pt: 'Cacto espinhento', fr: 'Cactus piquant', it: 'Cactus spinoso' },
    fact: {
      es: 'La espina es muy finita: toda la fuerza se junta en un puntito y la goma del globo no aguanta.',
      en: 'A spine is very thin: all the force gathers on a tiny point and the balloon can’t take it.',
      pt: 'O espinho é bem fininho: toda a força se junta num pontinho e a borracha do balão não aguenta.',
      fr: 'L’épine est toute fine : toute la force se concentre sur un minuscule point et le caoutchouc du ballon ne tient pas.',
      it: 'La spina è sottilissima: tutta la forza si concentra in un puntino e la gomma del palloncino non resiste.',
    },
    size: () => ({ w: 40, h: 62 }),
  }),
  fan: M({
    type: 'fan', short: { es: 'Ventilador', en: 'Fan', pt: 'Ventilador', fr: 'Ventilateur', it: 'Ventilatore' }, category: 'machine', dynamic: false, rotStep: 45, flippable: true, switchable: true,
    name: { es: 'Ventilador', en: 'Fan', pt: 'Ventilador', fr: 'Ventilateur', it: 'Ventilatore' },
    fact: {
      es: 'El ventilador empuja el aire. A las cosas livianas el viento las mueve mucho; a las pesadas, casi nada.',
      en: 'A fan pushes air. Wind moves light things a lot and heavy things barely at all.',
      pt: 'O ventilador empurra o ar. O vento mexe muito as coisas leves; as pesadas, quase nada.',
      fr: 'Le ventilateur pousse l’air. Le vent bouge beaucoup les choses légères, et presque pas les lourdes.',
      it: 'Il ventilatore spinge l’aria. Il vento sposta tanto le cose leggere e quasi per niente quelle pesanti.',
    },
    size: () => ({ w: 70, h: 76 }),
  }),
  conveyor: M({
    type: 'conveyor', short: { es: 'Cinta', en: 'Conveyor', pt: 'Esteira', fr: 'Tapis', it: 'Nastro' }, category: 'machine', dynamic: false, rotStep: 0, flippable: true, switchable: true,
    resizable: { min: 120, max: 480, step: 40, def: 240 },
    name: { es: 'Cinta transportadora', en: 'Conveyor belt', pt: 'Esteira rolante', fr: 'Tapis roulant', it: 'Nastro trasportatore' },
    fact: {
      es: 'La cinta usa el rozamiento para arrastrar lo que tiene encima, como en la caja del súper.',
      en: 'The belt uses friction to drag whatever sits on it, like at the supermarket checkout.',
      pt: 'A esteira usa o atrito para arrastar o que está em cima dela, como no caixa do supermercado.',
      fr: 'Le tapis utilise le frottement pour entraîner ce qui est posé dessus, comme à la caisse du supermarché.',
      it: 'Il nastro usa l’attrito per trascinare quello che ha sopra, come alla cassa del supermercato.',
    },
    size: (p) => ({ w: p.w ?? 240, h: 26 }),
  }),
  magnet: M({
    type: 'magnet', short: { es: 'Imán', en: 'Magnet', pt: 'Ímã', fr: 'Aimant', it: 'Calamita' }, category: 'machine', dynamic: false, rotStep: 90, flippable: true, switchable: true,
    name: { es: 'Imán', en: 'Magnet', pt: 'Ímã', fr: 'Aimant', it: 'Calamita' },
    fact: {
      es: 'El imán atrae al acero sin tocarlo. Cuanto más cerca, más fuerte tira.',
      en: 'A magnet pulls steel without touching it. The closer it is, the harder it pulls.',
      pt: 'O ímã atrai o aço sem encostar nele. Quanto mais perto, mais forte ele puxa.',
      fr: 'L’aimant attire l’acier sans le toucher. Plus il est près, plus il tire fort.',
      it: 'La calamita attira l’acciaio senza toccarlo. Più è vicina, più tira forte.',
    },
    size: () => ({ w: 56, h: 56 }),
  }),
  button: M({
    type: 'button', short: { es: 'Botón', en: 'Button', pt: 'Botão', fr: 'Bouton', it: 'Pulsante' }, category: 'machine', dynamic: false, rotStep: 90, flippable: false,
    name: { es: 'Botón', en: 'Button', pt: 'Botão', fr: 'Bouton', it: 'Pulsante' },
    fact: {
      es: 'Cuando algo lo aprieta, cierra un circuito y la electricidad enciende los aparatos apagados.',
      en: 'When something presses it, it closes a circuit and electricity switches on the devices that are off.',
      pt: 'Quando algo aperta o botão, ele fecha um circuito e a eletricidade liga os aparelhos desligados.',
      fr: 'Quand quelque chose appuie dessus, il ferme un circuit et l’électricité allume les appareils éteints.',
      it: 'Quando qualcosa lo preme, chiude un circuito e l’elettricità accende gli apparecchi spenti.',
    },
    size: () => ({ w: 72, h: 26 }),
  }),
  lamp: M({
    type: 'lamp', short: { es: 'Lámpara', en: 'Lamp', pt: 'Lâmpada', fr: 'Lampe', it: 'Lampada' }, category: 'goal', dynamic: false, rotStep: 0, flippable: false,
    name: { es: 'Lámpara', en: 'Lamp', pt: 'Lâmpada', fr: 'Lampe', it: 'Lampada' },
    fact: {
      es: 'La lamparita se prende cuando le llega electricidad: desde un botón, o por un cable desde una pila o un generador.',
      en: 'The bulb lights up when electricity reaches it: from a button, or through a cable from a battery or a generator.',
      pt: 'A lâmpada acende quando chega eletricidade nela: de um botão, ou por um fio vindo de uma pilha ou de um gerador.',
      fr: 'L’ampoule s’allume quand l’électricité arrive jusqu’à elle : par un bouton, ou par un câble depuis une pile ou un générateur.',
      it: 'La lampadina si accende quando le arriva l’elettricità: da un pulsante, o con un cavo da una pila o da un generatore.',
    },
    size: () => ({ w: 46, h: 80 }),
  }),
  basket: M({
    type: 'basket', short: { es: 'Canasta', en: 'Basket', pt: 'Cesta', fr: 'Panier', it: 'Cesto' }, category: 'goal', dynamic: false, rotStep: 0, flippable: false,
    name: { es: 'Canasta', en: 'Basket', pt: 'Cesta', fr: 'Panier', it: 'Cesto' },
    fact: {
      es: '¡La meta! Hacé que el objeto indicado termine adentro.',
      en: 'The goal! Get the right object to land inside it.',
      pt: 'A meta! Faça o objeto indicado terminar dentro dela.',
      fr: 'L’objectif ! Fais en sorte que le bon objet finisse dedans.',
      it: 'Il traguardo! Fai finire dentro l’oggetto giusto.',
    },
    size: () => ({ w: 110, h: 64 }),
  }),
  spark: M({
    type: 'spark', short: { es: 'Chispa', en: 'Spark', pt: 'Faísca', fr: 'Étincelle', it: 'Scintilla' }, category: 'goal', dynamic: false, rotStep: 0, flippable: false, ghost: true,
    name: { es: 'Chispa', en: 'Spark', pt: 'Faísca', fr: 'Étincelle', it: 'Scintilla' },
    fact: {
      es: 'Tocá las chispas con cualquier objeto en movimiento para ganar estrellas extra.',
      en: 'Touch sparks with any moving object to earn bonus stars.',
      pt: 'Toque nas faíscas com qualquer objeto em movimento para ganhar estrelas extras.',
      fr: 'Touche les étincelles avec n’importe quel objet en mouvement pour gagner des étoiles en plus.',
      it: 'Tocca le scintille con qualsiasi oggetto in movimento per vincere stelle extra.',
    },
    size: () => ({ w: 34, h: 34 }),
  }),
  rope: M({
    type: 'rope', short: { es: 'Cuerda', en: 'Rope', pt: 'Corda', fr: 'Corde', it: 'Corda' }, category: 'machine', dynamic: false, rotStep: 15, flippable: false, ghost: true,
    resizable: { min: 60, max: 400, step: 20, def: 160 },
    name: { es: 'Cuerda con clavo', en: 'Rope and nail', pt: 'Corda com prego', fr: 'Corde et clou', it: 'Corda con chiodo' },
    fact: {
      es: 'Colgá algo de la punta: la cuerda tira (tensión) pero no empuja. Si lo soltás de costado, ¡se vuelve un péndulo!',
      en: 'Hang something from the end: a rope pulls (tension) but never pushes. Swing it sideways and it becomes a pendulum!',
      pt: 'Pendure algo na ponta: a corda puxa (tensão), mas não empurra. Se você soltar de lado, ela vira um pêndulo!',
      fr: 'Accroche quelque chose au bout : la corde tire (c’est la tension) mais ne pousse pas. Si tu le lâches de côté, ça devient un pendule !',
      it: 'Appendi qualcosa alla punta: la corda tira (tensione) ma non spinge. Se lo lasci andare di lato, diventa un pendolo!',
    },
    size: (p) => ({ w: 18, h: p.w ?? 160, oy: (p.w ?? 160) / 2 }),
  }),
  pulley: M({
    type: 'pulley', short: { es: 'Polea', en: 'Pulley', pt: 'Polia', fr: 'Poulie', it: 'Carrucola' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false, ghost: true,
    resizable: { min: 80, max: 400, step: 20, def: 180 },
    name: { es: 'Polea', en: 'Pulley', pt: 'Polia', fr: 'Poulie', it: 'Carrucola' },
    fact: {
      es: 'Una cuerda pasa por una rueda: si un lado baja, el otro sube. El lado más pesado gana.',
      en: 'A rope runs over a wheel: when one side goes down, the other goes up. The heavier side wins.',
      pt: 'Uma corda passa por uma roda: se um lado desce, o outro sobe. O lado mais pesado ganha.',
      fr: 'Une corde passe sur une roue : si un côté descend, l’autre monte. Le côté le plus lourd gagne.',
      it: 'Una corda passa su una ruota: se un lato scende, l’altro sale. Vince il lato più pesante.',
    },
    size: (p) => ({ w: 84, h: (p.w ?? 180) + 40, oy: (p.w ?? 180) / 2 }),
  }),
  scissors: M({
    type: 'scissors', short: { es: 'Tijera', en: 'Scissors', pt: 'Tesoura', fr: 'Ciseaux', it: 'Forbici' }, category: 'machine', dynamic: false, rotStep: 45, flippable: true,
    name: { es: 'Tijera', en: 'Scissors', pt: 'Tesoura', fr: 'Ciseaux', it: 'Forbici' },
    fact: {
      es: 'Corta cualquier cuerda que la toque. Sin la cuerda, lo que colgaba sigue con la velocidad que traía.',
      en: 'Cuts any rope that touches it. Without the rope, whatever was hanging keeps the speed it had.',
      pt: 'Corta qualquer corda que encostar nela. Sem a corda, o que estava pendurado segue com a velocidade que tinha.',
      fr: 'Ils coupent toutes les cordes qui les touchent. Sans la corde, ce qui pendait continue avec la vitesse qu’il avait.',
      it: 'Tagliano qualsiasi corda che le tocchi. Senza la corda, quello che era appeso continua con la velocità che aveva.',
    },
    size: () => ({ w: 44, h: 36 }),
  }),
  rocket: M({
    type: 'rocket', short: { es: 'Cohete', en: 'Rocket', pt: 'Foguete', fr: 'Fusée', it: 'Razzo' }, category: 'object', dynamic: true, rotStep: 15, flippable: false, switchable: true,
    name: { es: 'Cohete', en: 'Rocket', pt: 'Foguete', fr: 'Fusée', it: 'Razzo' },
    fact: {
      es: 'Tira gas hacia atrás y el gas lo empuja hacia adelante: acción y reacción. Si está apagado, lo prende un botón.',
      en: 'It pushes gas backward and the gas pushes it forward: action and reaction. If it’s off, a button can light it.',
      pt: 'Ele solta gás para trás e o gás empurra o foguete para a frente: ação e reação. Se estiver desligado, um botão acende o foguete.',
      fr: 'Elle crache du gaz vers l’arrière et le gaz la pousse vers l’avant : action et réaction. Si elle est éteinte, un bouton peut l’allumer.',
      it: 'Spara gas all’indietro e il gas lo spinge in avanti: azione e reazione. Se è spento, lo può accendere un pulsante.',
    },
    size: () => ({ w: 24, h: 62 }),
  }),
  feather: M({
    type: 'feather', short: { es: 'Pluma', en: 'Feather', pt: 'Pena', fr: 'Plume', it: 'Piuma' }, category: 'object', dynamic: true, rotStep: 0, flippable: false,
    name: { es: 'Pluma', en: 'Feather', pt: 'Pena', fr: 'Plume', it: 'Piuma' },
    fact: {
      es: 'El aire la frena muchísimo, por eso cae flotando. ¡Sin aire caería igual de rápido que una bola de acero!',
      en: 'Air slows it down a lot, so it drifts down. Without air it would fall as fast as a steel ball!',
      pt: 'O ar freia muito a pena, por isso ela cai flutuando. Sem ar, ela cairia tão rápido quanto uma bola de aço!',
      fr: 'L’air la freine énormément, c’est pour ça qu’elle descend en flottant. Sans air, elle tomberait aussi vite qu’une bille d’acier !',
      it: 'L’aria la frena tantissimo, per questo scende fluttuando. Senz’aria cadrebbe veloce come una biglia d’acciaio!',
    },
    size: () => ({ w: 46, h: 16 }),
  }),
  water: M({
    type: 'water', short: { es: 'Agua', en: 'Water', pt: 'Água', fr: 'Eau', it: 'Acqua' }, category: 'structure', dynamic: false, rotStep: 0, flippable: false, ghost: true,
    resizable: { min: 120, max: 480, step: 40, def: 240 },
    name: { es: 'Pileta de agua', en: 'Water tank', pt: 'Tanque de água', fr: 'Bassin d’eau', it: 'Vasca d’acqua' },
    fact: {
      es: 'Lo que es menos denso que el agua flota; lo que es más denso, se hunde. ¡No depende de si es grande o chico!',
      en: 'Things less dense than water float; denser things sink. It doesn\u2019t depend on being big or small!',
      pt: 'O que é menos denso que a água flutua; o que é mais denso afunda. Não depende de ser grande ou pequeno!',
      fr: 'Ce qui est moins dense que l’eau flotte ; ce qui est plus dense coule. Ça ne dépend pas de la taille !',
      it: 'Quello che è meno denso dell’acqua galleggia; quello che è più denso affonda. Non dipende da quanto è grande o piccolo!',
    },
    size: (p) => ({ w: p.w ?? 240, h: 140 }),
  }),
  gear: M({
    type: 'gear', short: { es: 'Engranaje', en: 'Gear', pt: 'Engrenagem', fr: 'Engrenage', it: 'Ingranaggio' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false, ghost: true,
    resizable: { min: 30, max: 90, step: 10, def: 50 },
    name: { es: 'Engranaje con paleta', en: 'Gear with paddle', pt: 'Engrenagem com pá', fr: 'Engrenage à palette', it: 'Ingranaggio con paletta' },
    fact: {
      es: 'Si se tocan, los engranajes giran al revés uno del otro. El grande gira más despacio que el chico.',
      en: 'Touching gears turn in opposite directions. The big one turns slower than the small one.',
      pt: 'Quando se tocam, as engrenagens giram ao contrário uma da outra. A grande gira mais devagar que a pequena.',
      fr: 'Quand ils se touchent, les engrenages tournent dans des sens opposés. Le grand tourne plus lentement que le petit.',
      it: 'Se si toccano, gli ingranaggi girano in senso opposto. Quello grande gira più piano di quello piccolo.',
    },
    size: (p) => ({ w: (p.w ?? 50) * 2 + 8, h: (p.w ?? 50) * 2 + 8 }),
  }),
  motor: M({
    type: 'motor', short: { es: 'Motor', en: 'Motor', pt: 'Motor', fr: 'Moteur', it: 'Motore' }, category: 'machine', dynamic: false, rotStep: 0, flippable: true, switchable: true, ghost: true,
    name: { es: 'Motor con engranaje', en: 'Motor gear', pt: 'Motor com engrenagem', fr: 'Moteur à engrenage', it: 'Motore con ingranaggio' },
    fact: {
      es: 'El motor convierte electricidad en giro. Sus dientes empujan a los engranajes que toca.',
      en: 'A motor turns electricity into spinning. Its teeth push the gears it touches.',
      pt: 'O motor transforma eletricidade em giro. Os dentes dele empurram as engrenagens que ele toca.',
      fr: 'Le moteur transforme l’électricité en rotation. Ses dents poussent les engrenages qu’il touche.',
      it: 'Il motore trasforma l’elettricità in rotazione. I suoi denti spingono gli ingranaggi che tocca.',
    },
    size: () => ({ w: 92, h: 92 }),
  }),
  barmagnet: M({
    type: 'barmagnet', short: { es: 'Imán barra', en: 'Bar magnet', pt: 'Ímã barra', fr: 'Aimant droit', it: 'Magnete' }, category: 'object', dynamic: true, rotStep: 0, flippable: true,
    name: { es: 'Imán de barra', en: 'Bar magnet', pt: 'Ímã de barra', fr: 'Aimant droit', it: 'Magnete a barra' },
    fact: {
      es: 'Tiene polo norte (rojo) y polo sur (azul). Los polos iguales se empujan y los distintos se atraen.',
      en: 'It has a north pole (red) and a south pole (blue). Like poles push apart, opposite poles attract.',
      pt: 'Ele tem polo norte (vermelho) e polo sul (azul). Polos iguais se empurram e polos diferentes se atraem.',
      fr: 'Il a un pôle nord (rouge) et un pôle sud (bleu). Deux pôles pareils se repoussent, deux pôles différents s’attirent.',
      it: 'Ha un polo nord (rosso) e un polo sud (blu). I poli uguali si respingono e quelli diversi si attirano.',
    },
    size: () => ({ w: 64, h: 24 }),
  }),
  flashlight: M({
    type: 'flashlight', short: { es: 'Linterna', en: 'Flashlight', pt: 'Lanterna', fr: 'Torche', it: 'Torcia' }, category: 'machine', dynamic: false, rotStep: 15, flippable: false, switchable: true,
    name: { es: 'Linterna', en: 'Flashlight', pt: 'Lanterna', fr: 'Lampe de poche', it: 'Torcia' },
    fact: {
      es: 'La luz viaja en línea recta, rapidísimo. Si encuentra un espejo, rebota.',
      en: 'Light travels in straight lines, super fast. When it meets a mirror, it bounces.',
      pt: 'A luz viaja em linha reta, rapidíssimo. Se encontra um espelho, ela reflete.',
      fr: 'La lumière voyage en ligne droite, super vite. Si elle rencontre un miroir, elle rebondit.',
      it: 'La luce viaggia in linea retta, velocissima. Se incontra uno specchio, rimbalza.',
    },
    size: () => ({ w: 60, h: 34 }),
  }),
  mirror: M({
    type: 'mirror', short: { es: 'Espejo', en: 'Mirror', pt: 'Espelho', fr: 'Miroir', it: 'Specchio' }, category: 'structure', dynamic: false, rotStep: 15, flippable: false,
    name: { es: 'Espejo', en: 'Mirror', pt: 'Espelho', fr: 'Miroir', it: 'Specchio' },
    fact: {
      es: 'La luz rebota en el espejo con el mismo ángulo con que llega, como una pelota contra la pared.',
      en: 'Light bounces off a mirror at the same angle it arrives, like a ball against a wall.',
      pt: 'A luz bate no espelho e volta com o mesmo ângulo com que chegou, como uma bola contra a parede.',
      fr: 'La lumière rebondit sur le miroir avec le même angle que celui d’arrivée, comme une balle contre un mur.',
      it: 'La luce rimbalza sullo specchio con lo stesso angolo con cui arriva, come una palla contro il muro.',
    },
    size: () => ({ w: 100, h: 10 }),
  }),
  solar: M({
    type: 'solar', short: { es: 'Panel solar', en: 'Solar panel', pt: 'Painel solar', fr: 'Panneau solaire', it: 'Pannello solare' }, category: 'machine', dynamic: false, rotStep: 90, flippable: false,
    name: { es: 'Panel solar', en: 'Solar panel', pt: 'Painel solar', fr: 'Panneau solaire', it: 'Pannello solare' },
    fact: {
      es: 'Convierte la luz en electricidad: cuando lo ilumina un rayo, enciende los aparatos apagados. Con un cable, alimenta solo lo que tenga enchufado, y mientras le dé la luz.',
      en: 'It turns light into electricity: when a beam hits it, it switches on the devices that are off. With a cable, it powers only what is plugged into it, while the light is on it.',
      pt: 'Transforma luz em eletricidade: quando um raio de luz bate nele, ele liga os aparelhos desligados. Com um fio, ele alimenta só o que estiver ligado nele, e só enquanto recebe luz.',
      fr: 'Il transforme la lumière en électricité : quand un rayon l’éclaire, il allume les appareils éteints. Avec un câble, il alimente seulement ce qui est branché dessus, et tant que la lumière l’éclaire.',
      it: 'Trasforma la luce in elettricità: quando lo colpisce un raggio, accende gli apparecchi spenti. Con un cavo alimenta solo quello che ci è collegato, e solo finché riceve luce.',
    },
    size: () => ({ w: 72, h: 22 }),
  }),
  wheel: M({
    type: 'wheel', short: { es: 'Rueda', en: 'Wheel', pt: 'Roda', fr: 'Roue', it: 'Ruota' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false, ghost: true,
    resizable: { min: 20, max: 80, step: 10, def: 40 },
    name: { es: 'Rueda de correa (polea)', en: 'Belt wheel (pulley)', pt: 'Roda de correia (polia)', fr: 'Roue à courroie (poulie)', it: 'Ruota a cinghia (puleggia)' },
    fact: {
      es: 'Gira libre sobre su eje. Con una correa le pasa el giro a otra rueda; si toca un engranaje, lo hace girar al revés. ¡Y una soga puede pasar por arriba como en una polea!',
      en: 'It spins freely on its axle. A belt passes its spin to another wheel; a gear touching it spins the other way. A cord can also run over it, like a pulley!',
      pt: 'Gira solta no seu eixo. Com uma correia, passa o giro para outra roda; se encostar numa engrenagem, faz ela girar ao contrário. E uma cordinha pode passar por cima, como numa polia!',
      fr: 'Elle tourne librement sur son axe. Avec une courroie, elle passe sa rotation à une autre roue ; si elle touche un engrenage, elle le fait tourner dans l’autre sens. Et une ficelle peut passer dessus, comme sur une poulie !',
      it: 'Gira libera sul suo asse. Con una cinghia passa la rotazione a un’altra ruota; se tocca un ingranaggio, lo fa girare al contrario. E un cordino ci può passare sopra, come in una carrucola!',
    },
    size: (p) => ({ w: (p.w ?? 40) * 2 + 8, h: (p.w ?? 40) * 2 + 8 }),
  }),
  belt: M({
    type: 'belt', short: { es: 'Correa', en: 'Belt', pt: 'Correia', fr: 'Courroie', it: 'Cinghia' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false, ghost: true, link: 'belt',
    name: { es: 'Correa', en: 'Drive belt', pt: 'Correia', fr: 'Courroie', it: 'Cinghia' },
    fact: {
      es: 'La correa lleva el giro de una rueda a otra para el MISMO lado (los engranajes lo dan vuelta). Si la rueda chica mueve a la grande, la grande gira más despacio pero con más fuerza.',
      en: 'A belt carries spin from one wheel to another in the SAME direction (gears flip it). When a small wheel drives a big one, the big one turns slower but with more force.',
      pt: 'A correia leva o giro de uma roda para outra para o MESMO lado (as engrenagens invertem o giro). Se a roda pequena move a grande, a grande gira mais devagar, mas com mais força.',
      fr: 'La courroie transmet la rotation d’une roue à l’autre dans le MÊME sens (les engrenages, eux, l’inversent). Si la petite roue entraîne la grande, la grande tourne plus lentement mais avec plus de force.',
      it: 'La cinghia porta la rotazione da una ruota all’altra nello STESSO verso (gli ingranaggi invece la invertono). Se la ruota piccola muove quella grande, la grande gira più piano ma con più forza.',
    },
    size: (p: Placement) => ({ w: Math.hypot((p.x2 ?? p.x) - p.x, (p.y2 ?? p.y) - p.y), h: 20 }),
  }),
  cord: M({
    type: 'cord', short: { es: 'Soga', en: 'Cord', pt: 'Cordinha', fr: 'Ficelle', it: 'Cordino' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false, ghost: true, link: 'cord',
    name: { es: 'Soga para atar', en: 'Tie cord', pt: 'Cordinha para amarrar', fr: 'Ficelle', it: 'Cordino' },
    fact: {
      es: 'Atá dos cosas: la soga tira (tensión) pero nunca empuja. Si la pasás por una rueda, funciona como una polea: el lado más pesado baja y el otro sube.',
      en: 'Tie two things together: a cord pulls (tension) but never pushes. Run it over a wheel and it works like a pulley: the heavier side goes down, the other goes up.',
      pt: 'Amarre duas coisas: a cordinha puxa (tensão), mas nunca empurra. Se você passar ela por uma roda, funciona como uma polia: o lado mais pesado desce e o outro sobe.',
      fr: 'Attache deux choses : la ficelle tire (c’est la tension) mais ne pousse jamais. Si tu la fais passer sur une roue, ça marche comme une poulie : le côté le plus lourd descend et l’autre monte.',
      it: 'Lega due cose: il cordino tira (tensione) ma non spinge mai. Se lo fai passare su una ruota, funziona come una carrucola: il lato più pesante scende e l’altro sale.',
    },
    size: (p: Placement) => ({ w: Math.hypot((p.x2 ?? p.x) - p.x, (p.y2 ?? p.y) - p.y), h: 20 }),
  }),
  generator: M({
    type: 'generator', short: { es: 'Generador', en: 'Generator', pt: 'Gerador', fr: 'Générateur', it: 'Generatore' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false, ghost: true,
    name: { es: 'Generador (dínamo)', en: 'Generator (dynamo)', pt: 'Gerador (dínamo)', fr: 'Générateur (dynamo)', it: 'Generatore (dinamo)' },
    fact: {
      es: 'Convierte movimiento en electricidad: solo da corriente mientras su rueda gira. Hacelo girar con una correa, un engranaje o algo que lo empuje, y llevá la corriente con un cable.',
      en: 'It turns motion into electricity: it only makes current while its wheel is turning. Turn it with a belt, a gear or something that pushes it, and carry the current with a cable.',
      pt: 'Transforma movimento em eletricidade: só dá corrente enquanto a roda dele gira. Faça ele girar com uma correia, uma engrenagem ou algo que o empurre, e leve a corrente com um fio.',
      fr: 'Il transforme le mouvement en électricité : il ne donne du courant que pendant que sa roue tourne. Fais-le tourner avec une courroie, un engrenage ou quelque chose qui le pousse, et emmène le courant avec un câble.',
      it: 'Trasforma il movimento in elettricità: dà corrente solo mentre la sua ruota gira. Fallo girare con una cinghia, un ingranaggio o qualcosa che lo spinga, e porta la corrente con un cavo.',
    },
    // the rotor (r 26) sits on top of a box: from 30 above the center to 52 below
    size: () => ({ w: 76, h: 82, oy: 11 }),
  }),
  windmill: M({
    type: 'windmill', short: { es: 'Molino', en: 'Windmill', pt: 'Cata-vento', fr: 'Moulin', it: 'Mulino' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false, ghost: true,
    name: { es: 'Molino de viento', en: 'Windmill', pt: 'Cata-vento', fr: 'Moulin à vent', it: 'Mulino a vento' },
    fact: {
      es: 'El viento empuja las aspas y el molino gira. Con una correa le pasa ese giro a un generador: ¡viento convertido en electricidad!',
      en: 'Wind pushes the blades and the windmill turns. A belt passes that spin on to a generator: wind turned into electricity!',
      pt: 'O vento empurra as pás e o cata-vento gira. Com uma correia, ele passa esse giro para um gerador: vento virando eletricidade!',
      fr: 'Le vent pousse les ailes et le moulin tourne. Avec une courroie, il passe cette rotation à un générateur : le vent devient de l’électricité !',
      it: 'Il vento spinge le pale e il mulino gira. Con una cinghia passa la rotazione a un generatore: il vento diventa elettricità!',
    },
    // blades around the hub (x, y), mast down to the ground
    size: () => ({ w: 116, h: 176, oy: 30 }),
  }),
  switch: M({
    type: 'switch', short: { es: 'Interruptor', en: 'Switch', pt: 'Interruptor', fr: 'Interrupteur', it: 'Interruttore' }, category: 'machine', dynamic: false, rotStep: 90, flippable: true,
    name: { es: 'Interruptor', en: 'Switch', pt: 'Interruptor', fr: 'Interrupteur', it: 'Interruttore' },
    fact: {
      es: 'Ponelo en el camino del cable. Empieza abierto: la corriente no pasa. Cuando algo empuja la palanca, se cierra el circuito y la electricidad sigue viaje.',
      en: 'Put it along a cable’s path. It starts open: no current flows. When something pushes its lever, the circuit closes and electricity flows through.',
      pt: 'Coloque no caminho do fio. Ele começa aberto: a corrente não passa. Quando algo empurra a alavanca, o circuito se fecha e a eletricidade segue viagem.',
      fr: 'Place-le sur le chemin du câble. Au début, il est ouvert : le courant ne passe pas. Quand quelque chose pousse son levier, le circuit se ferme et l’électricité continue son chemin.',
      it: 'Mettilo sul percorso del cavo. All’inizio è aperto: la corrente non passa. Quando qualcosa spinge la sua levetta, il circuito si chiude e l’elettricità prosegue il viaggio.',
    },
    size: () => ({ w: 64, h: 56, oy: -14 }),
  }),
  battery: M({
    type: 'battery', short: { es: 'Pila', en: 'Battery', pt: 'Pilha', fr: 'Pile', it: 'Pila' }, category: 'machine', dynamic: false, rotStep: 90, flippable: false,
    name: { es: 'Pila', en: 'Battery', pt: 'Pilha', fr: 'Pile', it: 'Pila' },
    fact: {
      es: 'Guarda energía química y la entrega como electricidad todo el tiempo. Conectala con un cable a lo que quieras encender.',
      en: 'It stores chemical energy and gives it out as electricity all the time. Connect it with a cable to whatever you want to switch on.',
      pt: 'Guarda energia química e entrega como eletricidade o tempo todo. Ligue com um fio ao que você quiser acender.',
      fr: 'Elle garde de l’énergie chimique et la donne sous forme d’électricité tout le temps. Relie-la avec un câble à ce que tu veux allumer.',
      it: 'Conserva energia chimica e la dà come elettricità tutto il tempo. Collegala con un cavo a quello che vuoi accendere.',
    },
    size: () => ({ w: 64, h: 34 }),
  }),
  cable: M({
    type: 'cable', short: { es: 'Cable', en: 'Cable', pt: 'Fio', fr: 'Câble', it: 'Cavo' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false, ghost: true, link: 'cable',
    name: { es: 'Cable eléctrico', en: 'Electric cable', pt: 'Fio elétrico', fr: 'Câble électrique', it: 'Cavo elettrico' },
    fact: {
      es: 'El cable lleva la corriente de una pila, un generador o un panel solar hasta los aparatos. Si el camino se corta (o un interruptor está abierto), la corriente no llega: ¡el circuito tiene que estar cerrado!',
      en: 'A cable carries current from a battery, a generator or a solar panel to devices. If the path is broken (or a switch is open), the current can’t get there: the circuit must be closed!',
      pt: 'O fio leva a corrente de uma pilha, de um gerador ou de um painel solar até os aparelhos. Se o caminho for cortado (ou um interruptor estiver aberto), a corrente não chega: o circuito precisa estar fechado!',
      fr: 'Le câble apporte le courant d’une pile, d’un générateur ou d’un panneau solaire jusqu’aux appareils. Si le chemin est coupé (ou si un interrupteur est ouvert), le courant n’arrive pas : le circuit doit être fermé !',
      it: 'Il cavo porta la corrente da una pila, da un generatore o da un pannello solare fino agli apparecchi. Se il percorso è interrotto (o un interruttore è aperto), la corrente non arriva: il circuito deve essere chiuso!',
    },
    size: (p: Placement) => ({ w: Math.hypot((p.x2 ?? p.x) - p.x, (p.y2 ?? p.y) - p.y), h: 20 }),
  }),
  puppy: M({
    type: 'puppy', short: { es: 'Perrito', en: 'Puppy', pt: 'Cachorrinho', fr: 'Chiot', it: 'Cagnolino' }, category: 'animal', dynamic: true, rotStep: 0, flippable: true,
    name: { es: 'Tornillo, el perrito', en: 'Tornillo the puppy', pt: 'Tornillo, o cachorrinho', fr: 'Tornillo, le chiot', it: 'Tornillo, il cagnolino' },
    fact: {
      es: 'Cuando ve su hueso, camina hacia él. Los perros convierten la energía de la comida en movimiento: ¡sus patas empujan el piso hacia atrás y el piso lo empuja a él hacia adelante!',
      en: 'When he sees his bone, he walks to it. Dogs turn the energy in their food into motion: their paws push the floor backward and the floor pushes them forward!',
      pt: 'Quando vê o osso, ele anda até ele. Os cachorros transformam a energia da comida em movimento: as patas empurram o chão para trás e o chão empurra o cachorro para a frente!',
      fr: 'Quand il voit son os, il marche vers lui. Les chiens transforment l’énergie de la nourriture en mouvement : leurs pattes poussent le sol vers l’arrière et le sol les pousse vers l’avant !',
      it: 'Quando vede il suo osso, ci va dritto. I cani trasformano l’energia del cibo in movimento: le zampe spingono il pavimento all’indietro e il pavimento spinge il cane in avanti!',
    },
    size: () => ({ w: 64, h: 54, oy: -6 }),
  }),
  bone: M({
    type: 'bone', short: { es: 'Hueso', en: 'Bone', pt: 'Osso', fr: 'Os', it: 'Osso' }, category: 'animal', dynamic: true, rotStep: 0, flippable: false,
    name: { es: 'Hueso de Tornillo', en: 'Tornillo’s bone', pt: 'Osso do Tornillo', fr: 'Os de Tornillo', it: 'Osso di Tornillo' },
    fact: {
      es: 'Tornillo camina hacia el hueso si lo puede ver: una pared o una tabla en el medio le tapan la vista. La vista también funciona en línea recta, ¡como la luz!',
      en: 'Tornillo walks to the bone if he can see it: a wall or a plank in the way blocks his view. Sight works in straight lines too, just like light!',
      pt: 'Tornillo anda até o osso se conseguir ver: uma parede ou uma tábua no meio tapam a visão dele. A visão também funciona em linha reta, como a luz!',
      fr: 'Tornillo marche vers l’os s’il peut le voir : un mur ou une planche au milieu lui cachent la vue. La vue aussi marche en ligne droite, comme la lumière !',
      it: 'Tornillo va verso l’osso se riesce a vederlo: un muro o un’asse in mezzo gli coprono la vista. Anche la vista funziona in linea retta, come la luce!',
    },
    size: () => ({ w: 46, h: 18 }),
  }),
  hamster: M({
    type: 'hamster', short: { es: 'Hámster', en: 'Hamster', pt: 'Hamster', fr: 'Hamster', it: 'Criceto' }, category: 'animal', dynamic: false, rotStep: 0, flippable: true, ghost: true,
    name: { es: 'Rulo, el hámster en su rueda', en: 'Rulo the hamster in his wheel', pt: 'Rulo, o hamster na rodinha', fr: 'Rulo, le hamster dans sa roue', it: 'Rulo, il criceto nella ruota' },
    fact: {
      es: 'Rulo duerme hasta que lo despierta un ruido fuerte (un globo que revienta, un ladrido, algo que cae sobre su rueda) o la luz de una linterna. Entonces corre y su rueda gira: ¡con una correa puede mover un generador! Un hámster puede correr varios kilómetros en una noche.',
      en: 'Rulo sleeps until a loud noise (a balloon popping, a bark, something landing on his wheel) or a flashlight beam wakes him. Then he runs and his wheel turns: with a belt it can drive a generator! A hamster can run several kilometers in one night.',
      pt: 'Rulo dorme até que um barulho forte o acorde (um balão estourando, um latido, algo caindo na rodinha dele) ou a luz de uma lanterna. Aí ele corre e a rodinha gira: com uma correia, ele pode mover um gerador! Um hamster consegue correr vários quilômetros numa noite.',
      fr: 'Rulo dort jusqu’à ce qu’un grand bruit le réveille (un ballon qui éclate, un aboiement, quelque chose qui tombe sur sa roue) ou la lumière d’une lampe de poche. Alors il court et sa roue tourne : avec une courroie, elle peut faire marcher un générateur ! Un hamster peut courir plusieurs kilomètres en une nuit.',
      it: 'Rulo dorme finché non lo sveglia un rumore forte (un palloncino che scoppia, un abbaio, qualcosa che cade sulla sua ruota) o la luce di una torcia. Allora corre e la ruota gira: con una cinghia può muovere un generatore! Un criceto può correre diversi chilometri in una notte.',
    },
    // the wheel (r 42) on its axle, legs down to a base
    size: () => ({ w: 100, h: 116, oy: 11 }),
  }),
  bird: M({
    type: 'bird', short: { es: 'Pajarita', en: 'Bird', pt: 'Passarinha', fr: 'Oiselle', it: 'Uccellina' }, category: 'animal', dynamic: true, rotStep: 0, flippable: true,
    name: { es: 'Pipa, la pajarita', en: 'Pipa the bird', pt: 'Pipa, a passarinha', fr: 'Pipa, l’oiselle', it: 'Pipa, l’uccellina' },
    fact: {
      es: 'A Pipa le encanta la luz: cuando una lámpara se prende, vuela derechito hasta ella y se posa arriba. Si le sopla un ventilador, se asusta y el viento la arrastra. Para volar, sus alas empujan el aire hacia abajo y el aire la empuja hacia arriba.',
      en: 'Pipa loves light: when a lamp turns on, she flies straight to it and perches on top. If a fan blows on her, she gets scared and the wind carries her off. To fly, her wings push air down and the air pushes her up.',
      pt: 'A Pipa adora luz: quando uma lâmpada acende, ela voa direto até lá e pousa em cima. Se um ventilador sopra nela, ela se assusta e o vento a arrasta. Para voar, as asas dela empurram o ar para baixo e o ar empurra a Pipa para cima.',
      fr: 'Pipa adore la lumière : quand une lampe s’allume, elle vole tout droit jusqu’à elle et se pose dessus. Si un ventilateur souffle sur elle, elle a peur et le vent l’emporte. Pour voler, ses ailes poussent l’air vers le bas et l’air la pousse vers le haut.',
      it: 'Pipa adora la luce: quando una lampada si accende, vola dritta fin lì e ci si posa sopra. Se un ventilatore le soffia addosso, si spaventa e il vento la trascina via. Per volare, le sue ali spingono l’aria verso il basso e l’aria spinge lei verso l’alto.',
    },
    size: () => ({ w: 46, h: 40 }),
  }),
  bell: M({
    type: 'bell', short: { es: 'Campana', en: 'Bell', pt: 'Sino', fr: 'Cloche', it: 'Campana' }, category: 'goal', dynamic: false, rotStep: 0, flippable: false,
    name: { es: 'Campana', en: 'Bell', pt: 'Sino', fr: 'Cloche', it: 'Campana' },
    fact: {
      es: 'Cuando algo la golpea fuerte, el metal vibra muy rápido y esa vibración viaja por el aire hasta tus oídos: ¡eso es el sonido! Un golpe suavecito no alcanza.',
      en: 'When something hits it hard, the metal vibrates very fast and that vibration travels through the air to your ears: that’s sound! A gentle tap isn’t enough.',
      pt: 'Quando algo bate forte nele, o metal vibra muito rápido e essa vibração viaja pelo ar até os seus ouvidos: isso é o som! Uma batidinha de leve não basta.',
      fr: 'Quand quelque chose la frappe fort, le métal vibre très vite et cette vibration voyage dans l’air jusqu’à tes oreilles : c’est ça, le son ! Un petit coup tout doux ne suffit pas.',
      it: 'Quando qualcosa la colpisce forte, il metallo vibra velocissimo e quella vibrazione viaggia nell’aria fino alle tue orecchie: ecco il suono! Un colpetto leggero non basta.',
    },
    // the bell hangs from a little bracket (the hook is at the top)
    size: () => ({ w: 62, h: 84, oy: 2 }),
  }),
  bucket: M({
    type: 'bucket', short: { es: 'Balde', en: 'Bucket', pt: 'Balde', fr: 'Seau', it: 'Secchio' }, category: 'goal', dynamic: false, rotStep: 0, flippable: false,
    name: { es: 'Balde', en: 'Bucket', pt: 'Balde', fr: 'Seau', it: 'Secchio' },
    fact: {
      es: 'El agua siempre cae hacia abajo y toma la forma de lo que la contiene. Poné el balde justo debajo del chorro… ¡o guiá las gotas con caños y tablas!',
      en: 'Water always falls downward and takes the shape of whatever holds it. Put the bucket right under the stream… or guide the drops with pipes and planks!',
      pt: 'A água sempre cai para baixo e toma a forma do que a contém. Coloque o balde bem embaixo do jato… ou guie as gotas com canos e tábuas!',
      fr: 'L’eau tombe toujours vers le bas et prend la forme de ce qui la contient. Mets le seau juste sous le jet… ou guide les gouttes avec des tuyaux et des planches !',
      it: 'L’acqua cade sempre verso il basso e prende la forma di quello che la contiene. Metti il secchio proprio sotto il getto… o guida le gocce con tubi e assi!',
    },
    size: () => ({ w: 76, h: 66 }),
  }),
  tap: M({
    type: 'tap', short: { es: 'Canilla', en: 'Tap', pt: 'Torneira', fr: 'Robinet', it: 'Rubinetto' }, category: 'machine', dynamic: false, rotStep: 0, flippable: true, switchable: true,
    name: { es: 'Canilla', en: 'Water tap', pt: 'Torneira', fr: 'Robinet', it: 'Rubinetto' },
    fact: {
      es: 'Larga gotitas de agua. Si empieza cerrada, la abre un botón o la corriente de un cable. Las gotas caen por la gravedad y resbalan por las rampas.',
      en: 'It lets out drops of water. If it starts closed, a button or the current in a cable opens it. The drops fall because of gravity and slide down ramps.',
      pt: 'Solta gotinhas de água. Se começar fechada, um botão ou a corrente de um fio abre a torneira. As gotas caem por causa da gravidade e escorregam pelas rampas.',
      fr: 'Il laisse couler des gouttes d’eau. S’il est fermé au début, un bouton ou le courant d’un câble l’ouvre. Les gouttes tombent à cause de la gravité et glissent sur les rampes.',
      it: 'Fa uscire gocce d’acqua. Se all’inizio è chiuso, lo apre un pulsante o la corrente di un cavo. Le gocce cadono per la gravità e scivolano lungo le rampe.',
    },
    size: () => ({ w: 66, h: 50, oy: -2 }),
  }),
  pipe: M({
    type: 'pipe', short: { es: 'Caño', en: 'Pipe', pt: 'Cano', fr: 'Tuyau', it: 'Tubo' }, category: 'structure', dynamic: false, rotStep: 15, flippable: false,
    resizable: { min: 80, max: 400, step: 40, def: 160 },
    name: { es: 'Caño con embudo', en: 'Pipe with funnel', pt: 'Cano com funil', fr: 'Tuyau à entonnoir', it: 'Tubo con imbuto' },
    fact: {
      es: 'El agua que cae en el embudo viaja por adentro del caño y sale por la otra punta. ¡Así llevan el agua las cañerías de las casas!',
      en: 'Water that falls into the funnel travels inside the pipe and comes out the other end. That’s how the pipes in houses carry water!',
      pt: 'A água que cai no funil viaja por dentro do cano e sai na outra ponta. É assim que os encanamentos levam água para as casas!',
      fr: 'L’eau qui tombe dans l’entonnoir voyage à l’intérieur du tuyau et ressort à l’autre bout. C’est comme ça que les tuyaux des maisons transportent l’eau !',
      it: 'L’acqua che cade nell’imbuto viaggia dentro il tubo ed esce dall’altra parte. È così che le tubature delle case portano l’acqua!',
    },
    size: (p) => ({ w: (p.w ?? 160) + 20, h: 26 }),
  }),
  plant: M({
    type: 'plant', short: { es: 'Planta', en: 'Plant', pt: 'Planta', fr: 'Plante', it: 'Piantina' }, category: 'goal', dynamic: false, rotStep: 0, flippable: true,
    name: { es: 'Plantita en maceta', en: 'Potted plant', pt: 'Plantinha no vaso', fr: 'Plante en pot', it: 'Piantina in vaso' },
    fact: {
      es: 'Las plantas toman el agua por las raíces y con la luz del sol fabrican su propio alimento. ¡Dale agua y mirá cómo crece y florece!',
      en: 'Plants drink water through their roots and use sunlight to make their own food. Water it and watch it grow and bloom!',
      pt: 'As plantas pegam a água pelas raízes e, com a luz do sol, fabricam o próprio alimento. Dê água e veja como ela cresce e floresce!',
      fr: 'Les plantes boivent l’eau par leurs racines et, avec la lumière du soleil, fabriquent leur propre nourriture. Arrose-la et regarde-la pousser et fleurir !',
      it: 'Le piante bevono l’acqua con le radici e con la luce del sole producono il proprio nutrimento. Annaffiala e guardala crescere e fiorire!',
    },
    size: () => ({ w: 60, h: 92, oy: -2 }),
  }),
  cannon: M({
    type: 'cannon', short: { es: 'Confeti', en: 'Confetti', pt: 'Confete', fr: 'Confettis', it: 'Coriandoli' }, category: 'machine', dynamic: false, rotStep: 15, flippable: true,
    name: { es: 'Cañón de confeti', en: 'Confetti cannon', pt: 'Canhão de confete', fr: 'Canon à confettis', it: 'Cannone di coriandoli' },
    fact: {
      es: '¡Es de fiesta! Lo dispara un botón, un cable con corriente o algo que empuje su palanca. Tira confeti y una pelotita liviana: el aire comprimido empuja hacia adelante y el cañón hacia atrás.',
      en: 'Party time! A button, a live cable or something pushing its lever sets it off. Out shoot confetti and a light little ball: the squeezed air pushes them forward and the cannon back.',
      pt: 'É festa! Ele dispara com um botão, com um fio com corrente ou com algo que empurre a alavanca dele. Solta confete e uma bolinha leve: o ar comprimido empurra para a frente e o canhão vai para trás.',
      fr: 'C’est la fête ! Un bouton, un câble avec du courant ou quelque chose qui pousse son levier le déclenche. Il lance des confettis et une petite balle légère : l’air comprimé les pousse vers l’avant, et le canon recule.',
      it: 'È festa! Lo fa sparare un pulsante, un cavo con corrente o qualcosa che spinga la sua leva. Lancia coriandoli e una pallina leggera: l’aria compressa li spinge in avanti e il cannone indietro.',
    },
    size: () => ({ w: 84, h: 76, oy: 4 }),
  }),
  pin: M({
    type: 'pin', short: { es: 'Bolo', en: 'Pin', pt: 'Pino', fr: 'Quille', it: 'Birillo' }, category: 'object', dynamic: true, rotStep: 0, flippable: false,
    name: { es: 'Bolo', en: 'Bowling pin', pt: 'Pino de boliche', fr: 'Quille', it: 'Birillo' },
    fact: {
      es: 'Es alto y con la base angosta: si lo empujás arriba, se inclina hasta que su centro de gravedad sale de la base… ¡y se cae!',
      en: 'It’s tall with a narrow base: push it near the top and it tips until its center of gravity leaves the base… and over it goes!',
      pt: 'É alto e tem a base estreita: se você empurrar lá em cima, ele inclina até o centro de gravidade sair da base… e cai!',
      fr: 'Elle est haute avec une base étroite : si tu la pousses en haut, elle penche jusqu’à ce que son centre de gravité sorte de la base… et elle tombe !',
      it: 'È alto e con la base stretta: se lo spingi in alto, si inclina finché il suo baricentro esce dalla base… e cade!',
    },
    size: () => ({ w: 22, h: 64 }),
  }),
  zone: M({
    type: 'zone', short: { es: 'Zona ⭐', en: 'Star zone', pt: 'Zona ⭐', fr: 'Zone ⭐', it: 'Zona ⭐' }, category: 'goal', dynamic: false, rotStep: 0, flippable: false, ghost: true,
    resizable: { min: 80, max: 320, step: 40, def: 160 },
    name: { es: 'Zona de llegada', en: 'Target zone', pt: 'Zona de chegada', fr: 'Zone d’arrivée', it: 'Zona d’arrivo' },
    fact: {
      es: '¡La meta! Hacé que el objeto indicado llegue y se quede quieto adentro de la zona de estrellas.',
      en: 'The goal! Get the right object to arrive and stay still inside the star zone.',
      pt: 'A meta! Faça o objeto indicado chegar e ficar parado dentro da zona de estrelas.',
      fr: 'L’objectif ! Fais arriver le bon objet dans la zone étoilée, et qu’il y reste sans bouger.',
      it: 'Il traguardo! Fai arrivare l’oggetto giusto dentro la zona delle stelle e fallo restare fermo lì.',
    },
    size: (p) => ({ w: p.w ?? 160, h: Math.round((p.w ?? 160) * 0.7) }),
  }),
  spring: M({
    type: 'spring', short: { es: 'Resorte', en: 'Spring', pt: 'Mola', fr: 'Ressort', it: 'Molla' }, category: 'machine', dynamic: false, rotStep: 90, flippable: false,
    name: { es: 'Resorte', en: 'Spring pad', pt: 'Mola', fr: 'Ressort', it: 'Molla' },
    fact: {
      es: 'Cuanto más peso le ponés, más se aplasta (eso es la ley de Hooke). Mientras está aplastado guarda energía, y cuando se suelta la devuelve empujando para arriba.',
      en: 'The more weight you put on it, the more it squashes (that’s Hooke’s law). While squashed it stores energy, and when it lets go it gives it back with a push.',
      pt: 'Quanto mais peso você coloca nela, mais ela se amassa (essa é a lei de Hooke). Enquanto está amassada, guarda energia, e quando se solta devolve empurrando para cima.',
      fr: 'Plus tu mets de poids dessus, plus il s’écrase (c’est la loi de Hooke). Écrasé, il garde de l’énergie, et quand il se relâche, il la rend en poussant vers le haut.',
      it: 'Più peso ci metti sopra, più si schiaccia (è la legge di Hooke). Mentre è schiacciata conserva energia, e quando si rilascia la restituisce spingendo verso l’alto.',
    },
    size: () => ({ w: 96, h: 56 }),
  }),
  lens: M({
    type: 'lens', short: { es: 'Lupa', en: 'Magnifier', pt: 'Lupa', fr: 'Loupe', it: 'Lente' }, category: 'machine', dynamic: false, rotStep: 15, flippable: false,
    name: { es: 'Lupa', en: 'Magnifying glass', pt: 'Lupa', fr: 'Loupe', it: 'Lente d’ingrandimento' },
    fact: {
      es: 'El vidrio curvo dobla la luz y la junta toda en un puntito: el foco. Ahí la luz calienta mucho, ¡tanto que un globo se pincha! (Con el sol de verdad, nunca lo hagas sin un adulto).',
      en: 'The curved glass bends light and gathers it into one tiny spot: the focus. There it gets very hot, hot enough to pop a balloon! (Never try it with real sunlight without an adult.)',
      pt: 'O vidro curvo desvia a luz e junta tudo num pontinho: o foco. Ali a luz esquenta muito, tanto que um balão estoura! (Com o sol de verdade, nunca faça isso sem um adulto.)',
      fr: 'Le verre bombé dévie la lumière et la rassemble en un tout petit point : le foyer. Là, la lumière chauffe beaucoup, tellement qu’un ballon éclate ! (Avec le vrai soleil, ne le fais jamais sans un adulte.)',
      it: 'Il vetro curvo piega la luce e la raccoglie tutta in un puntino: il fuoco. Lì la luce scalda tantissimo, tanto che un palloncino scoppia! (Con il sole vero, non farlo mai senza un adulto.)',
    },
    size: () => ({ w: 26, h: 96, oy: 8 }),
  }),
  ice: M({
    type: 'ice', short: { es: 'Hielo', en: 'Ice', pt: 'Gelo', fr: 'Glace', it: 'Ghiaccio' }, category: 'structure', dynamic: false, rotStep: 15, flippable: false,
    resizable: { min: 80, max: 480, step: 40, def: 200 },
    name: { es: 'Rampa de hielo', en: 'Ice ramp', pt: 'Rampa de gelo', fr: 'Rampe de glace', it: 'Rampa di ghiaccio' },
    fact: {
      es: 'El hielo casi no tiene rozamiento: lo que apoyás encima se desliza y no frena. ¡Por eso es tan difícil caminar en una pista de patinaje!',
      en: 'Ice has almost no friction: whatever you put on it slides and doesn’t slow down. That’s why walking on an ice rink is so hard!',
      pt: 'O gelo quase não tem atrito: o que você coloca em cima desliza e não freia. Por isso é tão difícil andar numa pista de patinação!',
      fr: 'La glace n’a presque pas de frottement : ce que tu poses dessus glisse sans freiner. C’est pour ça qu’il est si difficile de marcher sur une patinoire !',
      it: 'Il ghiaccio non ha quasi attrito: quello che ci appoggi sopra scivola e non frena. Per questo è così difficile camminare su una pista di pattinaggio!',
    },
    size: (p) => ({ w: p.w ?? 200, h: 18 }),
  }),
  mat: M({
    type: 'mat', short: { es: 'Alfombra', en: 'Rug', pt: 'Tapete', fr: 'Moquette', it: 'Tappeto' }, category: 'structure', dynamic: false, rotStep: 15, flippable: false,
    resizable: { min: 80, max: 400, step: 40, def: 160 },
    name: { es: 'Alfombra rugosa', en: 'Rough rug', pt: 'Tapete áspero', fr: 'Moquette rugueuse', it: 'Tappeto ruvido' },
    fact: {
      es: 'La alfombra es rugosa: roza mucho con lo que pasa por encima y le saca velocidad. El rozamiento frena las cosas (y las calienta un poquito).',
      en: 'The rug is rough: it rubs hard against whatever crosses it and takes its speed away. Friction slows things down (and warms them up a tiny bit).',
      pt: 'O tapete é áspero: ele raspa muito no que passa por cima e tira a velocidade. O atrito freia as coisas (e as esquenta um pouquinho).',
      fr: 'La moquette est rugueuse : elle frotte fort contre ce qui passe dessus et lui enlève sa vitesse. Le frottement freine les choses (et les réchauffe un tout petit peu).',
      it: 'Il tappeto è ruvido: sfrega forte contro quello che ci passa sopra e gli toglie velocità. L’attrito frena le cose (e le scalda un pochino).',
    },
    size: (p) => ({ w: p.w ?? 160, h: 18 }),
  }),
  halfpipe: M({
    type: 'halfpipe', short: { es: 'Curva', en: 'Half-pipe', pt: 'Curva', fr: 'Courbe', it: 'Curva' }, category: 'structure', dynamic: false, rotStep: 0, flippable: false,
    name: { es: 'Rampa curva (en U)', en: 'Curved half-pipe', pt: 'Rampa curva (em U)', fr: 'Rampe courbe (en U)', it: 'Rampa curva (a U)' },
    fact: {
      es: 'Al bajar, la altura se convierte en velocidad; al subir del otro lado, la velocidad vuelve a ser altura. Por eso la pelota sube casi hasta donde la soltaste.',
      en: 'Going down, height turns into speed; climbing the other side, speed turns back into height. That’s why the ball rises almost as high as where you let it go.',
      pt: 'Descendo, a altura vira velocidade; subindo do outro lado, a velocidade volta a ser altura. Por isso a bola sobe quase até onde você soltou.',
      fr: 'En descendant, la hauteur devient de la vitesse ; en remontant de l’autre côté, la vitesse redevient de la hauteur. C’est pour ça que la balle remonte presque aussi haut que là où tu l’as lâchée.',
      it: 'Scendendo, l’altezza diventa velocità; risalendo dall’altra parte, la velocità torna altezza. Per questo la palla risale quasi fin dove l’hai lasciata.',
    },
    size: () => ({ w: 2 * HALFPIPE.outerX, h: HALFPIPE.h }),
  }),
  funnel: M({
    type: 'funnel', short: { es: 'Embudo', en: 'Funnel', pt: 'Funil', fr: 'Entonnoir', it: 'Imbuto' }, category: 'structure', dynamic: false, rotStep: 0, flippable: false,
    name: { es: 'Embudo', en: 'Funnel', pt: 'Funil', fr: 'Entonnoir', it: 'Imbuto' },
    fact: {
      es: 'Las paredes inclinadas guían todo lo que cae hacia el agujero del medio: no importa dónde caiga, sale siempre por el mismo lugar.',
      en: 'The sloping sides guide everything that falls toward the hole in the middle: wherever it lands, it always comes out at the same spot.',
      pt: 'As paredes inclinadas guiam tudo o que cai para o buraco do meio: não importa onde caia, sempre sai no mesmo lugar.',
      fr: 'Les parois en pente guident tout ce qui tombe vers le trou du milieu : peu importe où ça tombe, ça sort toujours au même endroit.',
      it: 'Le pareti inclinate guidano tutto quello che cade verso il buco in mezzo: non importa dove cada, esce sempre nello stesso punto.',
    },
    size: () => ({ w: 2 * FUNNEL.topX + 12, h: FUNNEL.h }),
  }),
  pendulum: M({
    type: 'pendulum', short: { es: 'Péndulo', en: 'Pendulum', pt: 'Pêndulo', fr: 'Pendule', it: 'Pendolo' }, category: 'machine', dynamic: true, rotStep: 15, flippable: false,
    resizable: { min: 100, max: 300, step: 40, def: 180 },
    name: { es: 'Péndulo de acero', en: 'Steel pendulum', pt: 'Pêndulo de aço', fr: 'Pendule en acier', it: 'Pendolo d’acciaio' },
    fact: {
      es: 'Un péndulo va y viene siempre al mismo ritmo, aunque lo sueltes más alto o más bajo: por eso se usaba en los relojes. Abajo de todo va más rápido y golpea más fuerte.',
      en: 'A pendulum swings back and forth at the same pace, whether you let it go high or low: that’s why clocks used them. At the very bottom it moves fastest and hits hardest.',
      pt: 'Um pêndulo vai e volta sempre no mesmo ritmo, mesmo que você solte mais alto ou mais baixo: por isso era usado nos relógios. Lá embaixo ele vai mais rápido e bate mais forte.',
      fr: 'Un pendule va et vient toujours au même rythme, que tu le lâches haut ou bas : c’est pour ça qu’on l’utilisait dans les horloges. Tout en bas, il va le plus vite et frappe le plus fort.',
      it: 'Un pendolo va avanti e indietro sempre allo stesso ritmo, che lo lasci in alto o in basso: per questo si usava negli orologi. In fondo va più veloce e colpisce più forte.',
    },
    // the box hangs from the nail (x, y) down to the weight; turning it sets where the weight starts
    size: (p) => ({ w: 2 * PENDULUM.r + 8, h: (p.w ?? 180) + PENDULUM.r + 18, oy: ((p.w ?? 180) + PENDULUM.r - 18) / 2 }),
  }),
};

/**
 * Ball lab: the steps of weight and bounciness the player can pick for a ball, a steel
 * ball or a balloon in the free workshop (levels may fix them too). One variable at a time!
 */
export const BALL_LAB = {
  parts: new Set<PartType>(['ball', 'steelball', 'balloon']),
  /** density multiplier per weight step */
  weight: [
    { v: -1, k: 0.3, icon: '🍃', label: { es: 'Liviana', en: 'Light', pt: 'Leve', fr: 'Légère', it: 'Leggera' } },
    { v: 0, k: 1, icon: '⚖️', label: { es: 'Normal', en: 'Normal', pt: 'Normal', fr: 'Normale', it: 'Normale' } },
    { v: 1, k: 3, icon: '🧱', label: { es: 'Pesada', en: 'Heavy', pt: 'Pesada', fr: 'Lourde', it: 'Pesante' } },
    { v: 2, k: 7, icon: '⚓', label: { es: 'Muy pesada', en: 'Very heavy', pt: 'Muito pesada', fr: 'Très lourde', it: 'Molto pesante' } },
  ],
  /** restitution per bounce step (normal = the part's own) */
  bounce: [
    { v: -1, e: 0, icon: '🧱', label: { es: 'No rebota', en: 'No bounce', pt: 'Não quica', fr: 'Ne rebondit pas', it: 'Non rimbalza' } },
    { v: 0, e: -1, icon: '⚪', label: { es: 'Normal', en: 'Normal', pt: 'Normal', fr: 'Normal', it: 'Normale' } },
    { v: 1, e: 0.75, icon: '🏀', label: { es: 'Rebota más', en: 'Bouncier', pt: 'Quica mais', fr: 'Rebondit plus', it: 'Rimbalza di più' } },
    { v: 2, e: 0.93, icon: '🦘', label: { es: 'Superrebote', en: 'Super bounce', pt: 'Superquique', fr: 'Super rebond', it: 'Super rimbalzo' } },
  ],
};
/** density multiplier of a placement's weight step */
export const labWeight = (p: Placement) => BALL_LAB.weight.find((s) => s.v === (p.wt ?? 0))?.k ?? 1;
/** restitution of a placement's bounce step (or the default) */
export const labBounce = (p: Placement, def: number) => { const e = BALL_LAB.bounce.find((s) => s.v === (p.bo ?? 0))?.e ?? -1; return e < 0 ? def : e; };

export const TOOLBOX_ORDER: PartType[] = [
  'ball', 'steelball', 'balloon', 'crate', 'domino', 'pin', 'feather', 'rocket', 'barmagnet',
  'plank', 'ice', 'mat', 'halfpipe', 'funnel', 'wall', 'trampoline', 'spring', 'seesaw', 'pendulum', 'rope', 'pulley', 'cord', 'scissors', 'conveyor', 'fan', 'magnet',
  'water', 'tap', 'pipe', 'gear', 'motor', 'wheel', 'belt', 'flashlight', 'mirror', 'lens', 'solar',
  'battery', 'generator', 'windmill', 'cable', 'switch', 'cannon',
  'puppy', 'bone', 'hamster', 'bird',
  'cactus', 'button', 'lamp', 'bell', 'bucket', 'plant', 'basket', 'zone', 'spark',
];
