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

export const CATALOG: Record<PartType, PartMeta> = {
  ball: M({
    type: 'ball', short: { es: 'Pelota', en: 'Ball', pt: 'Bola' }, category: 'object', dynamic: true, rotStep: 0, flippable: false,
    name: { es: 'Pelota de goma', en: 'Rubber ball', pt: 'Bola de borracha' },
    fact: {
      es: 'La goma es elástica: al chocar se aplasta un poquito y vuelve a su forma, por eso rebota.',
      en: 'Rubber is elastic: it squashes a little when it hits and springs back, so it bounces.',
      pt: 'A borracha é elástica: quando bate, ela se amassa um pouquinho e volta ao formato, por isso quica.',
    },
    size: () => ({ w: 44, h: 44 }),
  }),
  steelball: M({
    type: 'steelball', short: { es: 'Acero', en: 'Steel', pt: 'Aço' }, category: 'object', dynamic: true, rotStep: 0, flippable: false,
    name: { es: 'Bola de acero', en: 'Steel ball', pt: 'Bola de aço' },
    fact: {
      es: 'Es pesada (mucha masa): cuesta moverla, pero cuando va rápido empuja fuerte. ¡Y los imanes la atraen!',
      en: 'It’s heavy (lots of mass): hard to move, but it pushes hard once it gets going. Magnets attract it!',
      pt: 'É pesada (tem muita massa): é difícil fazer ela andar, mas quando vai rápido empurra forte. E os ímãs atraem a bola de aço!',
    },
    size: () => ({ w: 40, h: 40 }),
  }),
  balloon: M({
    type: 'balloon', short: { es: 'Globo', en: 'Balloon', pt: 'Balão' }, category: 'object', dynamic: true, rotStep: 0, flippable: false,
    name: { es: 'Globo de helio', en: 'Helium balloon', pt: 'Balão de hélio' },
    fact: {
      es: 'El helio es más liviano que el aire, así que el aire lo empuja hacia arriba: ¡flota!',
      en: 'Helium is lighter than air, so the air pushes it upward: it floats!',
      pt: 'O hélio é mais leve que o ar, então o ar empurra o balão para cima: ele flutua!',
    },
    size: () => ({ w: 52, h: 60 }),
  }),
  crate: M({
    type: 'crate', short: { es: 'Caja', en: 'Crate', pt: 'Caixa' }, category: 'object', dynamic: true, rotStep: 0, flippable: false,
    name: { es: 'Caja de madera', en: 'Wooden crate', pt: 'Caixa de madeira' },
    fact: {
      es: 'Las cajas no ruedan: se deslizan. El rozamiento con el piso las va frenando.',
      en: 'Crates don’t roll, they slide. Friction with the floor slows them down.',
      pt: 'As caixas não rolam: elas deslizam. O atrito com o chão vai freando a caixa.',
    },
    size: () => ({ w: 56, h: 56 }),
  }),
  domino: M({
    type: 'domino', short: { es: 'Dominó', en: 'Domino', pt: 'Dominó' }, category: 'object', dynamic: true, rotStep: 0, flippable: false,
    name: { es: 'Dominó', en: 'Domino', pt: 'Dominó' },
    fact: {
      es: 'Un dominó parado guarda energía. Al caer la libera y empuja al siguiente: ¡reacción en cadena!',
      en: 'A standing domino stores energy. When it falls it releases it and pushes the next one: chain reaction!',
      pt: 'Um dominó em pé guarda energia. Quando cai, ele solta essa energia e empurra o próximo: reação em cadeia!',
    },
    size: () => ({ w: 14, h: 70 }),
  }),
  plank: M({
    type: 'plank', short: { es: 'Tabla', en: 'Plank', pt: 'Tábua' }, category: 'structure', dynamic: false, rotStep: 15, flippable: false,
    resizable: { min: 60, max: 480, step: 40, def: 200 },
    name: { es: 'Tabla / rampa', en: 'Plank / ramp', pt: 'Tábua / rampa' },
    fact: {
      es: 'Una rampa es un plano inclinado: cuanto más empinada, más rápido baja lo que pongas encima.',
      en: 'A ramp is an inclined plane: the steeper it is, the faster things slide down.',
      pt: 'Uma rampa é um plano inclinado: quanto mais íngreme, mais rápido desce o que você colocar em cima.',
    },
    size: (p) => ({ w: p.w ?? 200, h: 18 }),
  }),
  wall: M({
    type: 'wall', short: { es: 'Pared', en: 'Wall', pt: 'Parede' }, category: 'structure', dynamic: false, rotStep: 15, flippable: false,
    resizable: { min: 40, max: 480, step: 40, def: 120 },
    name: { es: 'Pared de ladrillos', en: 'Brick wall', pt: 'Parede de tijolos' },
    fact: {
      es: 'Una pared no se mueve: cuando algo choca, la pared lo empuja de vuelta con la misma fuerza.',
      en: 'A wall doesn’t move: when something hits it, the wall pushes back just as hard.',
      pt: 'Uma parede não se mexe: quando algo bate nela, a parede empurra de volta com a mesma força.',
    },
    size: (p) => ({ w: p.w ?? 120, h: 40 }),
  }),
  seesaw: M({
    type: 'seesaw', short: { es: 'Balancín', en: 'Seesaw', pt: 'Gangorra' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false,
    name: { es: 'Balancín (palanca)', en: 'Seesaw (lever)', pt: 'Gangorra (alavanca)' },
    fact: {
      es: 'Una palanca gira sobre un punto de apoyo: si algo pesado cae de un lado, el otro lado sube con fuerza.',
      en: 'A lever turns around a pivot: drop something heavy on one side and the other side shoots up.',
      pt: 'Uma alavanca gira em volta de um ponto de apoio: se algo pesado cai de um lado, o outro lado sobe com força.',
    },
    size: () => ({ w: 240, h: 66, oy: 21 }),
  }),
  trampoline: M({
    type: 'trampoline', short: { es: 'Trampolín', en: 'Trampoline', pt: 'Cama elástica' }, category: 'machine', dynamic: false, rotStep: 15, flippable: false,
    name: { es: 'Trampolín', en: 'Trampoline', pt: 'Cama elástica' },
    fact: {
      es: 'El resorte guarda la energía del golpe y la devuelve: lo que cae, sale disparado para arriba.',
      en: 'The spring stores the energy of the hit and gives it back: whatever lands gets launched up.',
      pt: 'A mola guarda a energia da batida e devolve: o que cai sai disparado para cima.',
    },
    size: () => ({ w: 100, h: 36 }),
  }),
  cactus: M({
    type: 'cactus', short: { es: 'Cactus', en: 'Cactus', pt: 'Cacto' }, category: 'machine', dynamic: false, rotStep: 90, flippable: false,
    name: { es: 'Cactus pinchudo', en: 'Prickly cactus', pt: 'Cacto espinhento' },
    fact: {
      es: 'La espina es muy finita: toda la fuerza se junta en un puntito y la goma del globo no aguanta.',
      en: 'A spine is very thin: all the force gathers on a tiny point and the balloon can’t take it.',
      pt: 'O espinho é bem fininho: toda a força se junta num pontinho e a borracha do balão não aguenta.',
    },
    size: () => ({ w: 40, h: 62 }),
  }),
  fan: M({
    type: 'fan', short: { es: 'Ventilador', en: 'Fan', pt: 'Ventilador' }, category: 'machine', dynamic: false, rotStep: 45, flippable: true, switchable: true,
    name: { es: 'Ventilador', en: 'Fan', pt: 'Ventilador' },
    fact: {
      es: 'El ventilador empuja el aire. A las cosas livianas el viento las mueve mucho; a las pesadas, casi nada.',
      en: 'A fan pushes air. Wind moves light things a lot and heavy things barely at all.',
      pt: 'O ventilador empurra o ar. O vento mexe muito as coisas leves; as pesadas, quase nada.',
    },
    size: () => ({ w: 70, h: 76 }),
  }),
  conveyor: M({
    type: 'conveyor', short: { es: 'Cinta', en: 'Conveyor', pt: 'Esteira' }, category: 'machine', dynamic: false, rotStep: 0, flippable: true, switchable: true,
    resizable: { min: 120, max: 480, step: 40, def: 240 },
    name: { es: 'Cinta transportadora', en: 'Conveyor belt', pt: 'Esteira rolante' },
    fact: {
      es: 'La cinta usa el rozamiento para arrastrar lo que tiene encima, como en la caja del súper.',
      en: 'The belt uses friction to drag whatever sits on it, like at the supermarket checkout.',
      pt: 'A esteira usa o atrito para arrastar o que está em cima dela, como no caixa do supermercado.',
    },
    size: (p) => ({ w: p.w ?? 240, h: 26 }),
  }),
  magnet: M({
    type: 'magnet', short: { es: 'Imán', en: 'Magnet', pt: 'Ímã' }, category: 'machine', dynamic: false, rotStep: 90, flippable: true, switchable: true,
    name: { es: 'Imán', en: 'Magnet', pt: 'Ímã' },
    fact: {
      es: 'El imán atrae al acero sin tocarlo. Cuanto más cerca, más fuerte tira.',
      en: 'A magnet pulls steel without touching it. The closer it is, the harder it pulls.',
      pt: 'O ímã atrai o aço sem encostar nele. Quanto mais perto, mais forte ele puxa.',
    },
    size: () => ({ w: 56, h: 56 }),
  }),
  button: M({
    type: 'button', short: { es: 'Botón', en: 'Button', pt: 'Botão' }, category: 'machine', dynamic: false, rotStep: 90, flippable: false,
    name: { es: 'Botón', en: 'Button', pt: 'Botão' },
    fact: {
      es: 'Cuando algo lo aprieta, cierra un circuito y la electricidad enciende los aparatos apagados.',
      en: 'When something presses it, it closes a circuit and electricity switches on the devices that are off.',
      pt: 'Quando algo aperta o botão, ele fecha um circuito e a eletricidade liga os aparelhos desligados.',
    },
    size: () => ({ w: 72, h: 26 }),
  }),
  lamp: M({
    type: 'lamp', short: { es: 'Lámpara', en: 'Lamp', pt: 'Lâmpada' }, category: 'goal', dynamic: false, rotStep: 0, flippable: false,
    name: { es: 'Lámpara', en: 'Lamp', pt: 'Lâmpada' },
    fact: {
      es: 'La lamparita se prende cuando le llega electricidad: desde un botón, o por un cable desde una pila o un generador.',
      en: 'The bulb lights up when electricity reaches it: from a button, or through a cable from a battery or a generator.',
      pt: 'A lâmpada acende quando chega eletricidade nela: de um botão, ou por um fio vindo de uma pilha ou de um gerador.',
    },
    size: () => ({ w: 46, h: 80 }),
  }),
  basket: M({
    type: 'basket', short: { es: 'Canasta', en: 'Basket', pt: 'Cesta' }, category: 'goal', dynamic: false, rotStep: 0, flippable: false,
    name: { es: 'Canasta', en: 'Basket', pt: 'Cesta' },
    fact: {
      es: '¡La meta! Hacé que el objeto indicado termine adentro.',
      en: 'The goal! Get the right object to land inside it.',
      pt: 'A meta! Faça o objeto indicado terminar dentro dela.',
    },
    size: () => ({ w: 110, h: 64 }),
  }),
  spark: M({
    type: 'spark', short: { es: 'Chispa', en: 'Spark', pt: 'Faísca' }, category: 'goal', dynamic: false, rotStep: 0, flippable: false, ghost: true,
    name: { es: 'Chispa', en: 'Spark', pt: 'Faísca' },
    fact: {
      es: 'Tocá las chispas con cualquier objeto en movimiento para ganar estrellas extra.',
      en: 'Touch sparks with any moving object to earn bonus stars.',
      pt: 'Toque nas faíscas com qualquer objeto em movimento para ganhar estrelas extras.',
    },
    size: () => ({ w: 34, h: 34 }),
  }),
  rope: M({
    type: 'rope', short: { es: 'Cuerda', en: 'Rope', pt: 'Corda' }, category: 'machine', dynamic: false, rotStep: 15, flippable: false, ghost: true,
    resizable: { min: 60, max: 400, step: 20, def: 160 },
    name: { es: 'Cuerda con clavo', en: 'Rope and nail', pt: 'Corda com prego' },
    fact: {
      es: 'Colgá algo de la punta: la cuerda tira (tensión) pero no empuja. Si lo soltás de costado, ¡se vuelve un péndulo!',
      en: 'Hang something from the end: a rope pulls (tension) but never pushes. Swing it sideways and it becomes a pendulum!',
      pt: 'Pendure algo na ponta: a corda puxa (tensão), mas não empurra. Se você soltar de lado, ela vira um pêndulo!',
    },
    size: (p) => ({ w: 18, h: p.w ?? 160, oy: (p.w ?? 160) / 2 }),
  }),
  pulley: M({
    type: 'pulley', short: { es: 'Polea', en: 'Pulley', pt: 'Polia' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false, ghost: true,
    resizable: { min: 80, max: 400, step: 20, def: 180 },
    name: { es: 'Polea', en: 'Pulley', pt: 'Polia' },
    fact: {
      es: 'Una cuerda pasa por una rueda: si un lado baja, el otro sube. El lado más pesado gana.',
      en: 'A rope runs over a wheel: when one side goes down, the other goes up. The heavier side wins.',
      pt: 'Uma corda passa por uma roda: se um lado desce, o outro sobe. O lado mais pesado ganha.',
    },
    size: (p) => ({ w: 84, h: (p.w ?? 180) + 40, oy: (p.w ?? 180) / 2 }),
  }),
  scissors: M({
    type: 'scissors', short: { es: 'Tijera', en: 'Scissors', pt: 'Tesoura' }, category: 'machine', dynamic: false, rotStep: 45, flippable: true,
    name: { es: 'Tijera', en: 'Scissors', pt: 'Tesoura' },
    fact: {
      es: 'Corta cualquier cuerda que la toque. Sin la cuerda, lo que colgaba sigue con la velocidad que traía.',
      en: 'Cuts any rope that touches it. Without the rope, whatever was hanging keeps the speed it had.',
      pt: 'Corta qualquer corda que encostar nela. Sem a corda, o que estava pendurado segue com a velocidade que tinha.',
    },
    size: () => ({ w: 44, h: 36 }),
  }),
  rocket: M({
    type: 'rocket', short: { es: 'Cohete', en: 'Rocket', pt: 'Foguete' }, category: 'object', dynamic: true, rotStep: 15, flippable: false, switchable: true,
    name: { es: 'Cohete', en: 'Rocket', pt: 'Foguete' },
    fact: {
      es: 'Tira gas hacia atrás y el gas lo empuja hacia adelante: acción y reacción. Si está apagado, lo prende un botón.',
      en: 'It pushes gas backward and the gas pushes it forward: action and reaction. If it’s off, a button can light it.',
      pt: 'Ele solta gás para trás e o gás empurra o foguete para a frente: ação e reação. Se estiver desligado, um botão acende o foguete.',
    },
    size: () => ({ w: 24, h: 62 }),
  }),
  feather: M({
    type: 'feather', short: { es: 'Pluma', en: 'Feather', pt: 'Pena' }, category: 'object', dynamic: true, rotStep: 0, flippable: false,
    name: { es: 'Pluma', en: 'Feather', pt: 'Pena' },
    fact: {
      es: 'El aire la frena muchísimo, por eso cae flotando. ¡Sin aire caería igual de rápido que una bola de acero!',
      en: 'Air slows it down a lot, so it drifts down. Without air it would fall as fast as a steel ball!',
      pt: 'O ar freia muito a pena, por isso ela cai flutuando. Sem ar, ela cairia tão rápido quanto uma bola de aço!',
    },
    size: () => ({ w: 46, h: 16 }),
  }),
  water: M({
    type: 'water', short: { es: 'Agua', en: 'Water', pt: 'Água' }, category: 'structure', dynamic: false, rotStep: 0, flippable: false, ghost: true,
    resizable: { min: 120, max: 480, step: 40, def: 240 },
    name: { es: 'Pileta de agua', en: 'Water tank', pt: 'Tanque de água' },
    fact: {
      es: 'Lo que es menos denso que el agua flota; lo que es más denso, se hunde. ¡No depende de si es grande o chico!',
      en: 'Things less dense than water float; denser things sink. It doesn\u2019t depend on being big or small!',
      pt: 'O que é menos denso que a água flutua; o que é mais denso afunda. Não depende de ser grande ou pequeno!',
    },
    size: (p) => ({ w: p.w ?? 240, h: 140 }),
  }),
  gear: M({
    type: 'gear', short: { es: 'Engranaje', en: 'Gear', pt: 'Engrenagem' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false, ghost: true,
    resizable: { min: 30, max: 90, step: 10, def: 50 },
    name: { es: 'Engranaje con paleta', en: 'Gear with paddle', pt: 'Engrenagem com pá' },
    fact: {
      es: 'Si se tocan, los engranajes giran al revés uno del otro. El grande gira más despacio que el chico.',
      en: 'Touching gears turn in opposite directions. The big one turns slower than the small one.',
      pt: 'Quando se tocam, as engrenagens giram ao contrário uma da outra. A grande gira mais devagar que a pequena.',
    },
    size: (p) => ({ w: (p.w ?? 50) * 2 + 8, h: (p.w ?? 50) * 2 + 8 }),
  }),
  motor: M({
    type: 'motor', short: { es: 'Motor', en: 'Motor', pt: 'Motor' }, category: 'machine', dynamic: false, rotStep: 0, flippable: true, switchable: true, ghost: true,
    name: { es: 'Motor con engranaje', en: 'Motor gear', pt: 'Motor com engrenagem' },
    fact: {
      es: 'El motor convierte electricidad en giro. Sus dientes empujan a los engranajes que toca.',
      en: 'A motor turns electricity into spinning. Its teeth push the gears it touches.',
      pt: 'O motor transforma eletricidade em giro. Os dentes dele empurram as engrenagens que ele toca.',
    },
    size: () => ({ w: 92, h: 92 }),
  }),
  barmagnet: M({
    type: 'barmagnet', short: { es: 'Imán barra', en: 'Bar magnet', pt: 'Ímã barra' }, category: 'object', dynamic: true, rotStep: 0, flippable: true,
    name: { es: 'Imán de barra', en: 'Bar magnet', pt: 'Ímã de barra' },
    fact: {
      es: 'Tiene polo norte (rojo) y polo sur (azul). Los polos iguales se empujan y los distintos se atraen.',
      en: 'It has a north pole (red) and a south pole (blue). Like poles push apart, opposite poles attract.',
      pt: 'Ele tem polo norte (vermelho) e polo sul (azul). Polos iguais se empurram e polos diferentes se atraem.',
    },
    size: () => ({ w: 64, h: 24 }),
  }),
  flashlight: M({
    type: 'flashlight', short: { es: 'Linterna', en: 'Flashlight', pt: 'Lanterna' }, category: 'machine', dynamic: false, rotStep: 15, flippable: false, switchable: true,
    name: { es: 'Linterna', en: 'Flashlight', pt: 'Lanterna' },
    fact: {
      es: 'La luz viaja en línea recta, rapidísimo. Si encuentra un espejo, rebota.',
      en: 'Light travels in straight lines, super fast. When it meets a mirror, it bounces.',
      pt: 'A luz viaja em linha reta, rapidíssimo. Se encontra um espelho, ela reflete.',
    },
    size: () => ({ w: 60, h: 34 }),
  }),
  mirror: M({
    type: 'mirror', short: { es: 'Espejo', en: 'Mirror', pt: 'Espelho' }, category: 'structure', dynamic: false, rotStep: 15, flippable: false,
    name: { es: 'Espejo', en: 'Mirror', pt: 'Espelho' },
    fact: {
      es: 'La luz rebota en el espejo con el mismo ángulo con que llega, como una pelota contra la pared.',
      en: 'Light bounces off a mirror at the same angle it arrives, like a ball against a wall.',
      pt: 'A luz bate no espelho e volta com o mesmo ângulo com que chegou, como uma bola contra a parede.',
    },
    size: () => ({ w: 100, h: 10 }),
  }),
  solar: M({
    type: 'solar', short: { es: 'Panel solar', en: 'Solar panel', pt: 'Painel solar' }, category: 'machine', dynamic: false, rotStep: 90, flippable: false,
    name: { es: 'Panel solar', en: 'Solar panel', pt: 'Painel solar' },
    fact: {
      es: 'Convierte la luz en electricidad: cuando lo ilumina un rayo, enciende los aparatos apagados. Con un cable, alimenta solo lo que tenga enchufado, y mientras le dé la luz.',
      en: 'It turns light into electricity: when a beam hits it, it switches on the devices that are off. With a cable, it powers only what is plugged into it, while the light is on it.',
      pt: 'Transforma luz em eletricidade: quando um raio de luz bate nele, ele liga os aparelhos desligados. Com um fio, ele alimenta só o que estiver ligado nele, e só enquanto recebe luz.',
    },
    size: () => ({ w: 72, h: 22 }),
  }),
  wheel: M({
    type: 'wheel', short: { es: 'Rueda', en: 'Wheel', pt: 'Roda' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false, ghost: true,
    resizable: { min: 20, max: 80, step: 10, def: 40 },
    name: { es: 'Rueda de correa (polea)', en: 'Belt wheel (pulley)', pt: 'Roda de correia (polia)' },
    fact: {
      es: 'Gira libre sobre su eje. Con una correa le pasa el giro a otra rueda; si toca un engranaje, lo hace girar al revés. ¡Y una soga puede pasar por arriba como en una polea!',
      en: 'It spins freely on its axle. A belt passes its spin to another wheel; a gear touching it spins the other way. A cord can also run over it, like a pulley!',
      pt: 'Gira solta no seu eixo. Com uma correia, passa o giro para outra roda; se encostar numa engrenagem, faz ela girar ao contrário. E uma cordinha pode passar por cima, como numa polia!',
    },
    size: (p) => ({ w: (p.w ?? 40) * 2 + 8, h: (p.w ?? 40) * 2 + 8 }),
  }),
  belt: M({
    type: 'belt', short: { es: 'Correa', en: 'Belt', pt: 'Correia' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false, ghost: true, link: 'belt',
    name: { es: 'Correa', en: 'Drive belt', pt: 'Correia' },
    fact: {
      es: 'La correa lleva el giro de una rueda a otra para el MISMO lado (los engranajes lo dan vuelta). Si la rueda chica mueve a la grande, la grande gira más despacio pero con más fuerza.',
      en: 'A belt carries spin from one wheel to another in the SAME direction (gears flip it). When a small wheel drives a big one, the big one turns slower but with more force.',
      pt: 'A correia leva o giro de uma roda para outra para o MESMO lado (as engrenagens invertem o giro). Se a roda pequena move a grande, a grande gira mais devagar, mas com mais força.',
    },
    size: (p: Placement) => ({ w: Math.hypot((p.x2 ?? p.x) - p.x, (p.y2 ?? p.y) - p.y), h: 20 }),
  }),
  cord: M({
    type: 'cord', short: { es: 'Soga', en: 'Cord', pt: 'Cordinha' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false, ghost: true, link: 'cord',
    name: { es: 'Soga para atar', en: 'Tie cord', pt: 'Cordinha para amarrar' },
    fact: {
      es: 'Atá dos cosas: la soga tira (tensión) pero nunca empuja. Si la pasás por una rueda, funciona como una polea: el lado más pesado baja y el otro sube.',
      en: 'Tie two things together: a cord pulls (tension) but never pushes. Run it over a wheel and it works like a pulley: the heavier side goes down, the other goes up.',
      pt: 'Amarre duas coisas: a cordinha puxa (tensão), mas nunca empurra. Se você passar ela por uma roda, funciona como uma polia: o lado mais pesado desce e o outro sobe.',
    },
    size: (p: Placement) => ({ w: Math.hypot((p.x2 ?? p.x) - p.x, (p.y2 ?? p.y) - p.y), h: 20 }),
  }),
  generator: M({
    type: 'generator', short: { es: 'Generador', en: 'Generator', pt: 'Gerador' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false, ghost: true,
    name: { es: 'Generador (dínamo)', en: 'Generator (dynamo)', pt: 'Gerador (dínamo)' },
    fact: {
      es: 'Convierte movimiento en electricidad: solo da corriente mientras su rueda gira. Hacelo girar con una correa, un engranaje o algo que lo empuje, y llevá la corriente con un cable.',
      en: 'It turns motion into electricity: it only makes current while its wheel is turning. Turn it with a belt, a gear or something that pushes it, and carry the current with a cable.',
      pt: 'Transforma movimento em eletricidade: só dá corrente enquanto a roda dele gira. Faça ele girar com uma correia, uma engrenagem ou algo que o empurre, e leve a corrente com um fio.',
    },
    // the rotor (r 26) sits on top of a box: from 30 above the center to 52 below
    size: () => ({ w: 76, h: 82, oy: 11 }),
  }),
  windmill: M({
    type: 'windmill', short: { es: 'Molino', en: 'Windmill', pt: 'Cata-vento' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false, ghost: true,
    name: { es: 'Molino de viento', en: 'Windmill', pt: 'Cata-vento' },
    fact: {
      es: 'El viento empuja las aspas y el molino gira. Con una correa le pasa ese giro a un generador: ¡viento convertido en electricidad!',
      en: 'Wind pushes the blades and the windmill turns. A belt passes that spin on to a generator: wind turned into electricity!',
      pt: 'O vento empurra as pás e o cata-vento gira. Com uma correia, ele passa esse giro para um gerador: vento virando eletricidade!',
    },
    // blades around the hub (x, y), mast down to the ground
    size: () => ({ w: 116, h: 176, oy: 30 }),
  }),
  switch: M({
    type: 'switch', short: { es: 'Interruptor', en: 'Switch', pt: 'Interruptor' }, category: 'machine', dynamic: false, rotStep: 90, flippable: true,
    name: { es: 'Interruptor', en: 'Switch', pt: 'Interruptor' },
    fact: {
      es: 'Ponelo en el camino del cable. Empieza abierto: la corriente no pasa. Cuando algo empuja la palanca, se cierra el circuito y la electricidad sigue viaje.',
      en: 'Put it along a cable’s path. It starts open: no current flows. When something pushes its lever, the circuit closes and electricity flows through.',
      pt: 'Coloque no caminho do fio. Ele começa aberto: a corrente não passa. Quando algo empurra a alavanca, o circuito se fecha e a eletricidade segue viagem.',
    },
    size: () => ({ w: 64, h: 56, oy: -14 }),
  }),
  battery: M({
    type: 'battery', short: { es: 'Pila', en: 'Battery', pt: 'Pilha' }, category: 'machine', dynamic: false, rotStep: 90, flippable: false,
    name: { es: 'Pila', en: 'Battery', pt: 'Pilha' },
    fact: {
      es: 'Guarda energía química y la entrega como electricidad todo el tiempo. Conectala con un cable a lo que quieras encender.',
      en: 'It stores chemical energy and gives it out as electricity all the time. Connect it with a cable to whatever you want to switch on.',
      pt: 'Guarda energia química e entrega como eletricidade o tempo todo. Ligue com um fio ao que você quiser acender.',
    },
    size: () => ({ w: 64, h: 34 }),
  }),
  cable: M({
    type: 'cable', short: { es: 'Cable', en: 'Cable', pt: 'Fio' }, category: 'machine', dynamic: false, rotStep: 0, flippable: false, ghost: true, link: 'cable',
    name: { es: 'Cable eléctrico', en: 'Electric cable', pt: 'Fio elétrico' },
    fact: {
      es: 'El cable lleva la corriente de una pila, un generador o un panel solar hasta los aparatos. Si el camino se corta (o un interruptor está abierto), la corriente no llega: ¡el circuito tiene que estar cerrado!',
      en: 'A cable carries current from a battery, a generator or a solar panel to devices. If the path is broken (or a switch is open), the current can’t get there: the circuit must be closed!',
      pt: 'O fio leva a corrente de uma pilha, de um gerador ou de um painel solar até os aparelhos. Se o caminho for cortado (ou um interruptor estiver aberto), a corrente não chega: o circuito precisa estar fechado!',
    },
    size: (p: Placement) => ({ w: Math.hypot((p.x2 ?? p.x) - p.x, (p.y2 ?? p.y) - p.y), h: 20 }),
  }),
  puppy: M({
    type: 'puppy', short: { es: 'Perrito', en: 'Puppy', pt: 'Cachorrinho' }, category: 'animal', dynamic: true, rotStep: 0, flippable: true,
    name: { es: 'Tornillo, el perrito', en: 'Tornillo the puppy', pt: 'Tornillo, o cachorrinho' },
    fact: {
      es: 'Cuando ve su hueso, camina hacia él. Los perros convierten la energía de la comida en movimiento: ¡sus patas empujan el piso hacia atrás y el piso lo empuja a él hacia adelante!',
      en: 'When he sees his bone, he walks to it. Dogs turn the energy in their food into motion: their paws push the floor backward and the floor pushes them forward!',
      pt: 'Quando vê o osso, ele anda até ele. Os cachorros transformam a energia da comida em movimento: as patas empurram o chão para trás e o chão empurra o cachorro para a frente!',
    },
    size: () => ({ w: 64, h: 54, oy: -6 }),
  }),
  bone: M({
    type: 'bone', short: { es: 'Hueso', en: 'Bone', pt: 'Osso' }, category: 'animal', dynamic: true, rotStep: 0, flippable: false,
    name: { es: 'Hueso de Tornillo', en: 'Tornillo’s bone', pt: 'Osso do Tornillo' },
    fact: {
      es: 'Tornillo camina hacia el hueso si lo puede ver: una pared o una tabla en el medio le tapan la vista. La vista también funciona en línea recta, ¡como la luz!',
      en: 'Tornillo walks to the bone if he can see it: a wall or a plank in the way blocks his view. Sight works in straight lines too, just like light!',
      pt: 'Tornillo anda até o osso se conseguir ver: uma parede ou uma tábua no meio tapam a visão dele. A visão também funciona em linha reta, como a luz!',
    },
    size: () => ({ w: 46, h: 18 }),
  }),
  hamster: M({
    type: 'hamster', short: { es: 'Hámster', en: 'Hamster', pt: 'Hamster' }, category: 'animal', dynamic: false, rotStep: 0, flippable: true, ghost: true,
    name: { es: 'Rulo, el hámster en su rueda', en: 'Rulo the hamster in his wheel', pt: 'Rulo, o hamster na rodinha' },
    fact: {
      es: 'Rulo duerme hasta que lo despierta un ruido fuerte (un globo que revienta, un ladrido, algo que cae sobre su rueda) o la luz de una linterna. Entonces corre y su rueda gira: ¡con una correa puede mover un generador! Un hámster puede correr varios kilómetros en una noche.',
      en: 'Rulo sleeps until a loud noise (a balloon popping, a bark, something landing on his wheel) or a flashlight beam wakes him. Then he runs and his wheel turns: with a belt it can drive a generator! A hamster can run several kilometers in one night.',
      pt: 'Rulo dorme até que um barulho forte o acorde (um balão estourando, um latido, algo caindo na rodinha dele) ou a luz de uma lanterna. Aí ele corre e a rodinha gira: com uma correia, ele pode mover um gerador! Um hamster consegue correr vários quilômetros numa noite.',
    },
    // the wheel (r 42) on its axle, legs down to a base
    size: () => ({ w: 100, h: 116, oy: 11 }),
  }),
  bird: M({
    type: 'bird', short: { es: 'Pajarita', en: 'Bird', pt: 'Passarinha' }, category: 'animal', dynamic: true, rotStep: 0, flippable: true,
    name: { es: 'Pipa, la pajarita', en: 'Pipa the bird', pt: 'Pipa, a passarinha' },
    fact: {
      es: 'A Pipa le encanta la luz: cuando una lámpara se prende, vuela derechito hasta ella y se posa arriba. Si le sopla un ventilador, se asusta y el viento la arrastra. Para volar, sus alas empujan el aire hacia abajo y el aire la empuja hacia arriba.',
      en: 'Pipa loves light: when a lamp turns on, she flies straight to it and perches on top. If a fan blows on her, she gets scared and the wind carries her off. To fly, her wings push air down and the air pushes her up.',
      pt: 'A Pipa adora luz: quando uma lâmpada acende, ela voa direto até lá e pousa em cima. Se um ventilador sopra nela, ela se assusta e o vento a arrasta. Para voar, as asas dela empurram o ar para baixo e o ar empurra a Pipa para cima.',
    },
    size: () => ({ w: 46, h: 40 }),
  }),
  bell: M({
    type: 'bell', short: { es: 'Campana', en: 'Bell', pt: 'Sino' }, category: 'goal', dynamic: false, rotStep: 0, flippable: false,
    name: { es: 'Campana', en: 'Bell', pt: 'Sino' },
    fact: {
      es: 'Cuando algo la golpea fuerte, el metal vibra muy rápido y esa vibración viaja por el aire hasta tus oídos: ¡eso es el sonido! Un golpe suavecito no alcanza.',
      en: 'When something hits it hard, the metal vibrates very fast and that vibration travels through the air to your ears: that’s sound! A gentle tap isn’t enough.',
      pt: 'Quando algo bate forte nele, o metal vibra muito rápido e essa vibração viaja pelo ar até os seus ouvidos: isso é o som! Uma batidinha de leve não basta.',
    },
    // the bell hangs from a little bracket (the hook is at the top)
    size: () => ({ w: 62, h: 84, oy: 2 }),
  }),
  bucket: M({
    type: 'bucket', short: { es: 'Balde', en: 'Bucket', pt: 'Balde' }, category: 'goal', dynamic: false, rotStep: 0, flippable: false,
    name: { es: 'Balde', en: 'Bucket', pt: 'Balde' },
    fact: {
      es: 'El agua siempre cae hacia abajo y toma la forma de lo que la contiene. Poné el balde justo debajo del chorro… ¡o guiá las gotas con caños y tablas!',
      en: 'Water always falls downward and takes the shape of whatever holds it. Put the bucket right under the stream… or guide the drops with pipes and planks!',
      pt: 'A água sempre cai para baixo e toma a forma do que a contém. Coloque o balde bem embaixo do jato… ou guie as gotas com canos e tábuas!',
    },
    size: () => ({ w: 76, h: 66 }),
  }),
  tap: M({
    type: 'tap', short: { es: 'Canilla', en: 'Tap', pt: 'Torneira' }, category: 'machine', dynamic: false, rotStep: 0, flippable: true, switchable: true,
    name: { es: 'Canilla', en: 'Water tap', pt: 'Torneira' },
    fact: {
      es: 'Larga gotitas de agua. Si empieza cerrada, la abre un botón o la corriente de un cable. Las gotas caen por la gravedad y resbalan por las rampas.',
      en: 'It lets out drops of water. If it starts closed, a button or the current in a cable opens it. The drops fall because of gravity and slide down ramps.',
      pt: 'Solta gotinhas de água. Se começar fechada, um botão ou a corrente de um fio abre a torneira. As gotas caem por causa da gravidade e escorregam pelas rampas.',
    },
    size: () => ({ w: 66, h: 50, oy: -2 }),
  }),
  pipe: M({
    type: 'pipe', short: { es: 'Caño', en: 'Pipe', pt: 'Cano' }, category: 'structure', dynamic: false, rotStep: 15, flippable: false,
    resizable: { min: 80, max: 400, step: 40, def: 160 },
    name: { es: 'Caño con embudo', en: 'Pipe with funnel', pt: 'Cano com funil' },
    fact: {
      es: 'El agua que cae en el embudo viaja por adentro del caño y sale por la otra punta. ¡Así llevan el agua las cañerías de las casas!',
      en: 'Water that falls into the funnel travels inside the pipe and comes out the other end. That’s how the pipes in houses carry water!',
      pt: 'A água que cai no funil viaja por dentro do cano e sai na outra ponta. É assim que os encanamentos levam água para as casas!',
    },
    size: (p) => ({ w: (p.w ?? 160) + 20, h: 26 }),
  }),
  plant: M({
    type: 'plant', short: { es: 'Planta', en: 'Plant', pt: 'Planta' }, category: 'goal', dynamic: false, rotStep: 0, flippable: true,
    name: { es: 'Plantita en maceta', en: 'Potted plant', pt: 'Plantinha no vaso' },
    fact: {
      es: 'Las plantas toman el agua por las raíces y con la luz del sol fabrican su propio alimento. ¡Dale agua y mirá cómo crece y florece!',
      en: 'Plants drink water through their roots and use sunlight to make their own food. Water it and watch it grow and bloom!',
      pt: 'As plantas pegam a água pelas raízes e, com a luz do sol, fabricam o próprio alimento. Dê água e veja como ela cresce e floresce!',
    },
    size: () => ({ w: 60, h: 92, oy: -2 }),
  }),
  cannon: M({
    type: 'cannon', short: { es: 'Confeti', en: 'Confetti', pt: 'Confete' }, category: 'machine', dynamic: false, rotStep: 15, flippable: true,
    name: { es: 'Cañón de confeti', en: 'Confetti cannon', pt: 'Canhão de confete' },
    fact: {
      es: '¡Es de fiesta! Lo dispara un botón, un cable con corriente o algo que empuje su palanca. Tira confeti y una pelotita liviana: el aire comprimido empuja hacia adelante y el cañón hacia atrás.',
      en: 'Party time! A button, a live cable or something pushing its lever sets it off. Out shoot confetti and a light little ball: the squeezed air pushes them forward and the cannon back.',
      pt: 'É festa! Ele dispara com um botão, com um fio com corrente ou com algo que empurre a alavanca dele. Solta confete e uma bolinha leve: o ar comprimido empurra para a frente e o canhão vai para trás.',
    },
    size: () => ({ w: 84, h: 76, oy: 4 }),
  }),
  pin: M({
    type: 'pin', short: { es: 'Bolo', en: 'Pin', pt: 'Pino' }, category: 'object', dynamic: true, rotStep: 0, flippable: false,
    name: { es: 'Bolo', en: 'Bowling pin', pt: 'Pino de boliche' },
    fact: {
      es: 'Es alto y con la base angosta: si lo empujás arriba, se inclina hasta que su centro de gravedad sale de la base… ¡y se cae!',
      en: 'It’s tall with a narrow base: push it near the top and it tips until its center of gravity leaves the base… and over it goes!',
      pt: 'É alto e tem a base estreita: se você empurrar lá em cima, ele inclina até o centro de gravidade sair da base… e cai!',
    },
    size: () => ({ w: 22, h: 64 }),
  }),
  zone: M({
    type: 'zone', short: { es: 'Zona ⭐', en: 'Star zone', pt: 'Zona ⭐' }, category: 'goal', dynamic: false, rotStep: 0, flippable: false, ghost: true,
    resizable: { min: 80, max: 320, step: 40, def: 160 },
    name: { es: 'Zona de llegada', en: 'Target zone', pt: 'Zona de chegada' },
    fact: {
      es: '¡La meta! Hacé que el objeto indicado llegue y se quede quieto adentro de la zona de estrellas.',
      en: 'The goal! Get the right object to arrive and stay still inside the star zone.',
      pt: 'A meta! Faça o objeto indicado chegar e ficar parado dentro da zona de estrelas.',
    },
    size: (p) => ({ w: p.w ?? 160, h: Math.round((p.w ?? 160) * 0.7) }),
  }),
  spring: M({
    type: 'spring', short: { es: 'Resorte', en: 'Spring', pt: 'Mola' }, category: 'machine', dynamic: false, rotStep: 90, flippable: false,
    name: { es: 'Resorte', en: 'Spring pad', pt: 'Mola' },
    fact: {
      es: 'Cuanto más peso le ponés, más se aplasta (eso es la ley de Hooke). Mientras está aplastado guarda energía, y cuando se suelta la devuelve empujando para arriba.',
      en: 'The more weight you put on it, the more it squashes (that’s Hooke’s law). While squashed it stores energy, and when it lets go it gives it back with a push.',
      pt: 'Quanto mais peso você coloca nela, mais ela se amassa (essa é a lei de Hooke). Enquanto está amassada, guarda energia, e quando se solta devolve empurrando para cima.',
    },
    size: () => ({ w: 96, h: 56 }),
  }),
  lens: M({
    type: 'lens', short: { es: 'Lupa', en: 'Magnifier', pt: 'Lupa' }, category: 'machine', dynamic: false, rotStep: 15, flippable: false,
    name: { es: 'Lupa', en: 'Magnifying glass', pt: 'Lupa' },
    fact: {
      es: 'El vidrio curvo dobla la luz y la junta toda en un puntito: el foco. Ahí la luz calienta mucho, ¡tanto que un globo se pincha! (Con el sol de verdad, nunca lo hagas sin un adulto).',
      en: 'The curved glass bends light and gathers it into one tiny spot: the focus. There it gets very hot, hot enough to pop a balloon! (Never try it with real sunlight without an adult.)',
      pt: 'O vidro curvo desvia a luz e junta tudo num pontinho: o foco. Ali a luz esquenta muito, tanto que um balão estoura! (Com o sol de verdade, nunca faça isso sem um adulto.)',
    },
    size: () => ({ w: 26, h: 96, oy: 8 }),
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
    { v: -1, k: 0.3, icon: '🪶', label: { es: 'Liviana', en: 'Light', pt: 'Leve' } },
    { v: 0, k: 1, icon: '⚖️', label: { es: 'Normal', en: 'Normal', pt: 'Normal' } },
    { v: 1, k: 3, icon: '🪨', label: { es: 'Pesada', en: 'Heavy', pt: 'Pesada' } },
    { v: 2, k: 7, icon: '⚓', label: { es: 'Muy pesada', en: 'Very heavy', pt: 'Muito pesada' } },
  ],
  /** restitution per bounce step (normal = the part's own) */
  bounce: [
    { v: -1, e: 0, icon: '🧱', label: { es: 'No rebota', en: 'No bounce', pt: 'Não quica' } },
    { v: 0, e: -1, icon: '⚪', label: { es: 'Normal', en: 'Normal', pt: 'Normal' } },
    { v: 1, e: 0.75, icon: '🏀', label: { es: 'Rebota más', en: 'Bouncier', pt: 'Quica mais' } },
    { v: 2, e: 0.93, icon: '🦘', label: { es: 'Superrebote', en: 'Super bounce', pt: 'Superquique' } },
  ],
};
/** density multiplier of a placement's weight step */
export const labWeight = (p: Placement) => BALL_LAB.weight.find((s) => s.v === (p.wt ?? 0))?.k ?? 1;
/** restitution of a placement's bounce step (or the default) */
export const labBounce = (p: Placement, def: number) => { const e = BALL_LAB.bounce.find((s) => s.v === (p.bo ?? 0))?.e ?? -1; return e < 0 ? def : e; };

export const TOOLBOX_ORDER: PartType[] = [
  'ball', 'steelball', 'balloon', 'crate', 'domino', 'pin', 'feather', 'rocket', 'barmagnet',
  'plank', 'wall', 'trampoline', 'spring', 'seesaw', 'rope', 'pulley', 'cord', 'scissors', 'conveyor', 'fan', 'magnet',
  'water', 'tap', 'pipe', 'gear', 'motor', 'wheel', 'belt', 'flashlight', 'mirror', 'lens', 'solar',
  'battery', 'generator', 'windmill', 'cable', 'switch', 'cannon',
  'puppy', 'bone', 'hamster', 'bird',
  'cactus', 'button', 'lamp', 'bell', 'bucket', 'plant', 'basket', 'zone', 'spark',
];
