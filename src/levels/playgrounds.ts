import type { LStr, PartType, Placement } from '../core/types';
import { plugPoint } from '../core/links';

/**
 * "🧪 Probá la pieza nueva": before the first level (in campaign order) that brings in one of the
 * newer mechanics, the briefing offers a tiny free workshop with a few parts already set up so the
 * new one does its thing as soon as the kid taps ¡Arrancar!. No goal, no stars: just play with it,
 * then "¡Listo, al desafío!" goes on to the level.
 *
 * Each entry is plain data. tests/playgrounds.test.ts checks that every setup is valid, that its
 * level really is the first one with that part, and that the mechanic visibly does something.
 */
export interface Playground {
  /** the level that introduces the part (the playground is offered before it) */
  level: string;
  /** the new part this playground shows off */
  part: PartType;
  icon: string;
  /** Chispa's one-line explanation */
  say: LStr;
  /** parts in the toolbox (unlimited), the new one first */
  tools: PartType[];
  /** what is already on the board */
  setup: Placement[];
}

/** a cable from a's plug to b's plug (stored like the game stores it) */
const cable = (a: Placement, b: Placement): Placement => {
  const p = plugPoint(a), q = plugPoint(b);
  return { t: 'cable', x: Math.round(p.x), y: Math.round(p.y), x2: Math.round(q.x), y2: Math.round(q.y) };
};

const bat = (x: number, y = 755): Placement => ({ t: 'battery', x, y });
const lamp = (x: number): Placement => ({ t: 'lamp', x, y: 732 });

export const PLAYGROUNDS: Playground[] = [
  {
    level: 'w1-8', part: 'ice', icon: '🧊',
    say: { es: 'Dos rampas igual de inclinadas: una de madera y una de hielo. En la madera la caja casi no se mueve; en el hielo, ¡se desliza! Probá también la alfombra, que frena todo.', en: 'Two ramps with the same slope: one wooden, one icy. On the wood the crate barely moves; on the ice, it slides! Try the rug too: it slows everything down.', pt: 'Duas rampas com a mesma inclinação: uma de madeira e uma de gelo. Na madeira a caixa quase não se mexe; no gelo, ela desliza! Teste também o tapete, que freia tudo.', fr: 'Deux rampes aussi penchées l’une que l’autre : une en bois et une en glace. Sur le bois, la caisse bouge à peine ; sur la glace, elle glisse ! Essaie aussi la moquette, qui freine tout.', it: 'Due rampe con la stessa pendenza: una di legno e una di ghiaccio. Sul legno la cassa quasi non si muove; sul ghiaccio, scivola! Prova anche il tappeto, che frena tutto.' },
    tools: ['ice', 'mat', 'plank', 'crate', 'ball'],
    setup: [{ t: 'plank', x: 340, y: 420, a: 15, w: 320 }, { t: 'crate', x: 300, y: 330 }, { t: 'ice', x: 820, y: 420, a: 15, w: 320 }, { t: 'crate', x: 780, y: 330 }],
  },
  {
    level: 'w1-3', part: 'funnel', icon: '🔻',
    say: { es: 'El embudo junta todo lo que cae en un solo chorrito, justo debajo del agujero. ¡Soltá cosas desde cualquier lado de la boca!', en: 'The funnel gathers everything that falls into one narrow stream, right under the hole. Drop things anywhere over its mouth!', pt: 'O funil junta tudo o que cai num fiozinho só, bem embaixo do buraco. Solte coisas de qualquer lado da boca dele!', fr: 'L’entonnoir rassemble tout ce qui tombe en un seul petit filet, juste sous le trou. Lâche des choses n’importe où au-dessus de son ouverture !', it: 'L’imbuto raccoglie tutto quello che cade in un solo filo stretto, proprio sotto il buco. Lascia cadere le cose da qualsiasi punto sopra la sua bocca!' },
    tools: ['funnel', 'ball', 'steelball', 'crate', 'basket'],
    setup: [{ t: 'funnel', x: 640, y: 460 }, { t: 'ball', x: 584, y: 200 }, { t: 'steelball', x: 696, y: 200 }, { t: 'basket', x: 640, y: 740 }],
  },
  {
    level: 'w2-3', part: 'halfpipe', icon: '🛹',
    say: { es: 'En la rampa curva la pelota baja, gana velocidad y sube del otro lado casi hasta la misma altura. ¡Probá soltarla desde más arriba!', en: 'On the curved ramp the ball goes down, speeds up and climbs the other side almost to the same height. Try dropping it from higher up!', pt: 'Na rampa curva a bola desce, ganha velocidade e sobe do outro lado quase até a mesma altura. Teste soltar de mais alto!', fr: 'Sur la rampe courbe, la balle descend, prend de la vitesse et remonte de l’autre côté presque à la même hauteur. Essaie de la lâcher de plus haut !', it: 'Sulla rampa curva la palla scende, prende velocità e risale dall’altra parte quasi alla stessa altezza. Prova a lasciarla cadere da più in alto!' },
    tools: ['halfpipe', 'ball', 'steelball', 'plank'],
    setup: [{ t: 'halfpipe', x: 560, y: 640 }, { t: 'ball', x: 440, y: 300 }],
  },
  {
    level: 'w2-6', part: 'spring', icon: '🌀',
    say: { es: 'El resorte se aplasta y devuelve el golpe: cuanto más pesado lo que cae, más se aplasta. ¡Probá con la caja y con la bola!', en: 'The spring squashes and gives the bump back: the heavier what lands, the more it squashes. Try the crate and the steel ball!', pt: 'A mola se amassa e devolve o empurrão: quanto mais pesado o que cai, mais ela se amassa. Teste com a caixa e com a bola de aço!', fr: 'Le ressort s’écrase et renvoie le choc : plus ce qui tombe est lourd, plus il s’écrase. Essaie avec la caisse et avec la bille d’acier !', it: 'La molla si schiaccia e restituisce il colpo: più è pesante quello che cade, più si schiaccia. Prova con la cassa e con la biglia d’acciaio!' },
    tools: ['spring', 'ball', 'steelball', 'crate', 'plank'],
    setup: [{ t: 'spring', x: 360, y: 744 }, { t: 'ball', x: 360, y: 380 }, { t: 'spring', x: 820, y: 744 }, { t: 'steelball', x: 820, y: 420 }],
  },
  {
    level: 'w3-3', part: 'conveyor', icon: '🛤️',
    say: { es: 'La cinta transportadora lleva lo que tiene encima. Tocala para darla vuelta y cambiar para dónde va.', en: 'The conveyor belt carries whatever sits on it. Flip it to change which way it goes.', pt: 'A esteira leva o que está em cima dela. Toque nela para virar e mudar o lado para onde ela vai.', fr: 'Le tapis roulant emporte ce qui est posé dessus. Touche-le pour le retourner et changer de sens.', it: 'Il nastro trasportatore porta quello che ha sopra. Toccalo per girarlo e cambiare direzione.' },
    tools: ['conveyor', 'crate', 'ball', 'plank', 'basket'],
    setup: [{ t: 'conveyor', x: 420, y: 520, w: 320 }, { t: 'crate', x: 340, y: 479 }, { t: 'basket', x: 760, y: 730 }],
  },
  {
    level: 'w3-5', part: 'cable', icon: '🔋',
    say: { es: 'La batería da corriente y los cables la llevan. El interruptor corta el camino hasta que algo lo golpea y lo cierra.', en: 'The battery gives current and the cables carry it. The switch breaks the path until something hits it and closes it.', pt: 'A pilha dá a corrente e os fios levam. O interruptor corta o caminho até que algo bata nele e o feche.', fr: 'La pile donne le courant et les câbles le transportent. L’interrupteur coupe le chemin jusqu’à ce que quelque chose le frappe et le ferme.', it: 'La pila dà la corrente e i cavi la portano. L’interruttore interrompe il percorso finché qualcosa non lo colpisce e lo chiude.' },
    tools: ['cable', 'battery', 'switch', 'lamp', 'fan', 'ball'],
    setup: (() => {
      const b = bat(220), sw: Placement = { t: 'switch', x: 560, y: 758 }, l = lamp(900);
      return [b, sw, l, cable(b, sw), cable(sw, l), { t: 'ball', x: 560, y: 420 }];
    })(),
  },
  {
    level: 'w3-6', part: 'windmill', icon: '🌬️',
    say: { es: 'El viento hace girar el molino, la correa pasa el giro al generador y el generador da corriente solo mientras gira.', en: 'The wind turns the windmill, the belt passes the spin to the generator, and the generator only gives current while it turns.', pt: 'O vento faz o cata-vento girar, a correia passa o giro para o gerador e o gerador só dá corrente enquanto gira.', fr: 'Le vent fait tourner le moulin, la courroie transmet la rotation au générateur, et le générateur ne donne du courant que pendant qu’il tourne.', it: 'Il vento fa girare il mulino, la cinghia passa il giro al generatore e il generatore dà corrente solo mentre gira.' },
    tools: ['windmill', 'generator', 'belt', 'cable', 'fan', 'lamp'],
    setup: (() => {
      const mill: Placement = { t: 'windmill', x: 480, y: 300 }, gen: Placement = { t: 'generator', x: 480, y: 580 }, l = lamp(900);
      return [{ t: 'fan', x: 170, y: 294 }, mill, gen, { t: 'belt', x: 480, y: 300, x2: 480, y2: 580 }, l, cable(gen, l)];
    })(),
  },
  {
    level: 'w3-7', part: 'bird', icon: '🐦',
    say: { es: 'Pipa vuela hacia una lámpara prendida y se posa arriba. ¡Ojo con el viento de los ventiladores, que la asusta!', en: 'Pipa flies to a lit lamp and perches on it. Careful with fan wind: it scares her!', pt: 'Pipa voa até uma lâmpada acesa e pousa em cima dela. Cuidado com o vento dos ventiladores: ele assusta a Pipa!', fr: 'Pipa vole vers une lampe allumée et se pose dessus. Attention au vent des ventilateurs : il lui fait peur !', it: 'Pipa vola verso una lampada accesa e ci si posa sopra. Attenzione al vento dei ventilatori: la spaventa!' },
    tools: ['bird', 'lamp', 'battery', 'switch', 'cable', 'ball', 'fan'],
    setup: (() => {
      const b = bat(700), sw: Placement = { t: 'switch', x: 500, y: 758 }, l = lamp(950);
      return [{ t: 'bird', x: 200, y: 400 }, b, sw, l, cable(b, sw), cable(sw, l), { t: 'ball', x: 500, y: 400 }];
    })(),
  },
  {
    level: 'w3-8', part: 'cannon', icon: '🎉',
    say: { es: 'El cañón de confeti se dispara con un botón, con su palanca o con corriente. La cuerda ata dos cosas: mirá cómo se hamaca la pelota.', en: 'The confetti cannon goes off with a button, its lever or current. A cord ties two things together: watch the ball swing.', pt: 'O canhão de confete dispara com um botão, com a alavanca dele ou com corrente. A cordinha amarra duas coisas: veja como a bola balança.', fr: 'Le canon à confettis se déclenche avec un bouton, avec son levier ou avec du courant. La ficelle attache deux choses : regarde la balle se balancer.', it: 'Il cannone di coriandoli spara con un pulsante, con la sua leva o con la corrente. Il cordino lega due cose: guarda come dondola la palla.' },
    tools: ['cannon', 'cord', 'button', 'ball', 'plank', 'crate'],
    setup: [
      { t: 'cannon', x: 260, y: 730 }, { t: 'button', x: 560, y: 758 }, { t: 'ball', x: 560, y: 560 },
      { t: 'plank', x: 900, y: 180, w: 200 }, { t: 'ball', x: 1100, y: 300 }, { t: 'cord', x: 900, y: 180, x2: 1100, y2: 300 },
    ],
  },
  {
    level: 'w4-6', part: 'gear', icon: '⚙️',
    say: { es: 'El motor gira solo. Los engranajes que se tocan giran al revés uno del otro, y el más grande gira más lento.', en: 'The motor turns by itself. Gears that touch turn opposite ways, and the bigger one turns slower.', pt: 'O motor gira sozinho. As engrenagens que se tocam giram ao contrário uma da outra, e a maior gira mais devagar.', fr: 'Le moteur tourne tout seul. Les engrenages qui se touchent tournent en sens inverse l’un de l’autre, et le plus grand tourne plus lentement.', it: 'Il motore gira da solo. Gli ingranaggi che si toccano girano al contrario l’uno dell’altro, e il più grande gira più piano.' },
    tools: ['gear', 'motor', 'wheel', 'belt', 'conveyor', 'crate'],
    setup: [{ t: 'motor', x: 360, y: 400 }, { t: 'gear', x: 450, y: 400, w: 50 }, { t: 'gear', x: 560, y: 400, w: 60 }, { t: 'gear', x: 680, y: 400, w: 60 }],
  },
  {
    level: 'w5-1', part: 'scissors', icon: '✂️',
    say: { es: 'La cuerda con clavo hace un péndulo. Las tijeras cortan lo que las toca: cuando corta, ¡la pelota sale volando!', en: 'The rope on a pin makes a pendulum. Scissors cut whatever touches them: when it is cut, the ball flies off!', pt: 'A corda presa num prego vira um pêndulo. A tesoura corta o que encosta nela: quando corta, a bola sai voando!', fr: 'La corde et son clou forment un pendule. Les ciseaux coupent ce qui les touche : quand la corde est coupée, la balle s’envole !', it: 'La corda con il chiodo fa da pendolo. Le forbici tagliano quello che le tocca: quando la corda si taglia, la palla vola via!' },
    tools: ['scissors', 'rope', 'ball', 'basket', 'plank'],
    setup: [{ t: 'rope', x: 500, y: 120, a: 60, w: 260 }, { t: 'ball', x: 275, y: 250 }, { t: 'scissors', x: 500, y: 260, a: 225 }],
  },
  {
    level: 'w5-2', part: 'pulley', icon: '🧶',
    say: { es: 'En la polea, el lado más pesado baja y levanta al otro. Probá cambiar la caja por una pelota o una pluma.', en: 'On a pulley the heavier side goes down and lifts the other one. Try swapping the crate for a ball or a feather.', pt: 'Na polia, o lado mais pesado desce e levanta o outro. Experimente trocar a caixa por uma bola ou por uma pena.', fr: 'Sur la poulie, le côté le plus lourd descend et soulève l’autre. Essaie de remplacer la caisse par une balle ou une plume.', it: 'Sulla carrucola il lato più pesante scende e solleva l’altro. Prova a sostituire la cassa con una palla o una piuma.' },
    tools: ['pulley', 'crate', 'steelball', 'ball', 'feather'],
    setup: [{ t: 'pulley', x: 600, y: 200, w: 200 }, { t: 'crate', x: 574, y: 400 }, { t: 'steelball', x: 626, y: 400 }],
  },
  {
    level: 'w5-3', part: 'rocket', icon: '🚀',
    say: { es: 'El cohete empuja el aire para abajo y el aire lo empuja para arriba. Uno sale solo; el apagado espera un botón.', en: 'The rocket pushes gas down and the gas pushes it up. One goes by itself; the switched-off one waits for a button.', pt: 'O foguete empurra o gás para baixo e o gás empurra o foguete para cima. Um sai sozinho; o desligado espera um botão.', fr: 'La fusée pousse des gaz vers le bas, et les gaz la poussent vers le haut. L’une part toute seule ; celle qui est éteinte attend un bouton.', it: 'Il razzo spinge il gas verso il basso e il gas spinge il razzo verso l’alto. Uno parte da solo; quello spento aspetta un pulsante.' },
    tools: ['rocket', 'button', 'ball', 'plank'],
    setup: [{ t: 'rocket', x: 300, y: 740 }, { t: 'rocket', x: 760, y: 740, off: true }, { t: 'button', x: 920, y: 758 }, { t: 'ball', x: 920, y: 520 }],
  },
  {
    level: 'w5-6', part: 'pendulum', icon: '🕰️',
    say: { es: 'El péndulo se hamaca de un lado al otro, siempre al mismo ritmo. Abajo de todo va más rápido: ¡ahí golpea más fuerte! Probá alargar la varilla.', en: 'The pendulum swings from side to side, always at the same pace. At the very bottom it is fastest: that is where it hits hardest! Try a longer rod.', pt: 'O pêndulo balança de um lado para o outro, sempre no mesmo ritmo. Lá embaixo ele vai mais rápido: é ali que bate mais forte! Teste aumentar a vareta.', fr: 'Le pendule se balance d’un côté à l’autre, toujours au même rythme. Tout en bas, il va le plus vite : c’est là qu’il frappe le plus fort ! Essaie une tige plus longue.', it: 'Il pendolo oscilla da una parte all’altra, sempre allo stesso ritmo. In fondo va più veloce: è lì che colpisce più forte! Prova ad allungare l’asta.' },
    tools: ['pendulum', 'ball', 'plank', 'bell'],
    setup: [{ t: 'pendulum', x: 640, y: 160, w: 220, a: 60 }, { t: 'plank', x: 840, y: 421, w: 240 }, { t: 'ball', x: 724, y: 390 }],
  },
  {
    level: 'w5-8', part: 'hamster', icon: '🐹',
    say: { es: 'Rulo duerme hasta que un ruido, un golpe o una luz lo despierta. Entonces corre en su rueda y mueve lo que esté conectado.', en: 'Rulo sleeps until a noise, a bump or a light wakes him. Then he runs in his wheel and turns whatever is hooked up.', pt: 'Rulo dorme até que um barulho, uma batida ou uma luz o acorde. Aí ele corre na rodinha e move o que estiver ligado nela.', fr: 'Rulo dort jusqu’à ce qu’un bruit, un choc ou une lumière le réveille. Alors il court dans sa roue et fait tourner ce qui y est relié.', it: 'Rulo dorme finché un rumore, un colpo o una luce non lo sveglia. Allora corre nella sua ruota e fa girare quello che c’è collegato.' },
    tools: ['hamster', 'generator', 'belt', 'cable', 'lamp', 'ball', 'flashlight'],
    setup: (() => {
      const ham: Placement = { t: 'hamster', x: 400, y: 600 }, gen: Placement = { t: 'generator', x: 700, y: 600 }, l = lamp(1000);
      return [ham, gen, { t: 'belt', x: 400, y: 600, x2: 700, y2: 600 }, l, cable(gen, l), { t: 'ball', x: 430, y: 300 }];
    })(),
  },
  {
    level: 'w6-4', part: 'solar', icon: '🔦',
    say: { es: 'La luz de la linterna rebota en el espejo. Si llega al panel solar, el panel prende los aparatos.', en: 'The flashlight beam bounces off the mirror. If it reaches the solar panel, the panel switches devices on.', pt: 'A luz da lanterna bate no espelho e reflete. Se chegar ao painel solar, o painel liga os aparelhos.', fr: 'La lumière de la lampe de poche rebondit sur le miroir. Si elle atteint le panneau solaire, le panneau allume les appareils.', it: 'La luce della torcia rimbalza sullo specchio. Se arriva al pannello solare, il pannello accende gli apparecchi.' },
    tools: ['solar', 'flashlight', 'mirror', 'lamp', 'fan'],
    setup: [{ t: 'flashlight', x: 100, y: 300 }, { t: 'mirror', x: 600, y: 300, a: 45 }, { t: 'solar', x: 600, y: 700 }, lamp(1000)],
  },
  {
    level: 'w6-6', part: 'tap', icon: '🚰',
    say: { es: 'La canilla larga agua hacia abajo. El caño la lleva de su embudo a la otra punta, ¡y el balde se va llenando!', en: 'The tap pours water down. The pipe carries it from its funnel to the other end, and the bucket fills up!', pt: 'A torneira solta água para baixo. O cano leva a água do funil até a outra ponta, e o balde vai enchendo!', fr: 'Le robinet verse de l’eau vers le bas. Le tuyau l’emmène de son entonnoir jusqu’à l’autre bout, et le seau se remplit !', it: 'Il rubinetto versa l’acqua verso il basso. Il tubo la porta dal suo imbuto all’altra estremità, e il secchio si riempie!' },
    tools: ['tap', 'pipe', 'bucket', 'plank', 'plant'],
    setup: [{ t: 'tap', x: 300, y: 300 }, { t: 'bucket', x: 324, y: 738 }, { t: 'tap', x: 656, y: 300 }, { t: 'pipe', x: 800, y: 400, w: 240 }, { t: 'bucket', x: 984, y: 738 }],
  },
  {
    level: 'w6-7', part: 'lens', icon: '🔍',
    say: { es: 'La lupa junta la luz en un puntito caliente. Un globo justo en ese punto se calienta… ¡y explota!', en: 'The magnifier gathers light into a tiny hot spot. A balloon right at that spot heats up… and pops!', pt: 'A lupa junta a luz num pontinho quente. Um balão bem nesse ponto esquenta… e estoura!', fr: 'La loupe rassemble la lumière en un petit point chaud. Un ballon placé juste à cet endroit chauffe… et éclate !', it: 'La lente d’ingrandimento raccoglie la luce in un puntino caldo. Un palloncino proprio in quel punto si scalda… e scoppia!' },
    tools: ['lens', 'flashlight', 'balloon', 'plank', 'mirror'],
    // the balloon sits at the focus (LENS.focal = 150 px past the lens), held down by a plank
    setup: [{ t: 'flashlight', x: 200, y: 400 }, { t: 'lens', x: 450, y: 400 }, { t: 'balloon', x: 612, y: 400 }, { t: 'plank', x: 612, y: 350, w: 120 }],
  },
];

/** the playground offered before this level, if any */
export const playgroundFor = (level: string) => PLAYGROUNDS.find((p) => p.level === level);
