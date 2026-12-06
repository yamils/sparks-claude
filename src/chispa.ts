import { getLang } from './i18n';
import { playerName, isExpert, store } from './storage';

/**
 * Chispa's voice. Lines have several variants so the mascot doesn't repeat
 * itself (repetition makes kids tune out), and use the player's name when known.
 * {n} = name (or a friendly fallback), {n,} = ", name" or nothing.
 */
type Lines = { es: string[]; en: string[]; pt?: string[] };

export const LINES = {
  hello: {
    es: ['¡Hola, {inv} {n}! ¿Armamos algún invento loco hoy?', '¡Volviste, {n}! El taller te estaba esperando.', '¡{n}! Tengo un montón de inventos para probar.'],
    en: ['Hi, {n}! Shall we build a wacky invention today?', 'You’re back, {n}! The workshop missed you.', '{n}! I’ve got loads of inventions to try.'],
    pt: ['Oi, {inv} {n}! Vamos montar uma invenção maluca hoje?', 'Você voltou, {n}! A oficina estava esperando por você.', '{n}! Tenho um montão de invenções para testar.'],
  },
  briefGo: {
    es: ['¡A inventar!', '¡Vamos!', '¡Manos a la obra!'],
    en: ['Let’s invent!', 'Let’s go!', 'Let’s build!'],
    pt: ['Bora inventar!', 'Vamos lá!', 'Mãos à obra!'],
  },
  notYet: {
    es: ['Casi{n,}. Mirá qué pasó y cambiá una sola cosa.', 'Los inventores se equivocan un montón. ¿Qué probamos ahora{n,}?', 'Interesante… no salió, pero aprendimos algo. ¿Movemos una pieza?', 'Probá con la cámara lenta para ver bien qué pasa{n,}.'],
    en: ['Close{n,}. Look at what happened and change just one thing.', 'Inventors get things wrong all the time. What shall we try next{n,}?', 'Interesting… it didn’t work, but we learned something. Shall we move a part?', 'Try slow motion to see exactly what happens{n,}.'],
    pt: ['Quase{n,}. Veja o que aconteceu e mude uma coisa só.', 'Os inventores erram um montão. O que vamos tentar agora{n,}?', 'Interessante… não deu certo, mas aprendemos alguma coisa. Vamos mexer uma peça?', 'Experimente a câmera lenta para ver direitinho o que acontece{n,}.'],
  },
  // the run failed but something got really close to a goal (see core/learn.ts): where it passed, not the answer
  nearMiss: {
    es: ['¡Uy, estuvo cerquita! Pasó por acá 👀', '¡Casi, casi{n,}! Mirá por dónde pasó 👀', '¡Faltó un poquito nomás! Fijate por dónde pasó 👀', '¡Cerquísima{n,}! Un cambio chiquito y capaz que sale 👀'],
    en: ['Ooh, so close! It went right here 👀', 'Almost, almost{n,}! Look where it went 👀', 'Just a tiny bit short! See where it went 👀', 'So close{n,}! A small change and it might work 👀'],
    pt: ['Opa, foi por pouquinho! Passou por aqui 👀', 'Quase, quase{n,}! Veja por onde passou 👀', 'Faltou só um tiquinho! Repare por onde passou 👀', 'Pertinho demais{n,}! Uma mudancinha e pode dar certo 👀'],
  },
  nearMissCount: {
    es: ['¡Casi{n,}! Salieron {a} de {b}. Mirá dónde se frenó 👀', '¡Uy, faltó poquito! {a} de {b}. Fijate acá 👀'],
    en: ['Almost{n,}! {a} out of {b}. Look where it stopped 👀', 'Ooh, so close! {a} out of {b}. Check here 👀'],
    pt: ['Quase{n,}! Foram {a} de {b}. Veja onde parou 👀', 'Opa, faltou pouquinho! {a} de {b}. Repare aqui 👀'],
  },
  // "¿Va a funcionar?": the player guessed right
  predictRight: {
    es: ['¡Lo predijiste! Así piensan los científicos 🔬', '¡Buen ojo{n,}! Adivinaste lo que iba a pasar.', '¡Predicción correcta! Pensar antes de probar es de {inv} 🧠'],
    en: ['You predicted it! That’s how scientists think 🔬', 'Good eye{n,}! You guessed what would happen.', 'Right prediction! Thinking before trying is what inventors do 🧠'],
    pt: ['Você previu! É assim que os cientistas pensam 🔬', 'Olho bom{n,}! Você adivinhou o que ia acontecer.', 'Previsão certa! Pensar antes de testar é coisa de {inv} 🧠'],
  },
  predictWrong: {
    es: ['¡Uh, no era lo que pensabas! Eso también enseña: ¿qué te sorprendió?', 'La máquina te sorprendió{n,}. ¡Las sorpresas son pistas!'],
    en: ['Huh, not what you expected! That teaches us too: what surprised you?', 'The machine surprised you{n,}. Surprises are clues!'],
    pt: ['Ué, não era o que você pensava! Isso também ensina: o que surpreendeu você?', 'A máquina surpreendeu você{n,}. Surpresas são dicas!'],
  },
  win: {
    es: ['¡Lo lograste, {n}!', '¡Genial, {n}!', '¡Qué invento, {n}!', '¡Funcionó, {n}!'],
    en: ['You did it, {n}!', 'Brilliant, {n}!', 'What an invention, {n}!', 'It worked, {n}!'],
    pt: ['Você conseguiu, {n}!', 'Genial, {n}!', 'Que invenção, {n}!', 'Funcionou, {n}!'],
  },
  winFast: {
    es: ['¡Al primer intento! ¡Qué {inv}!', '¡De una! Eso es pensar como {inv}.'],
    en: ['First try! You’re a genius.', 'Nailed it! That’s inventor thinking.'],
    pt: ['Na primeira tentativa! Que {inv}!', 'De primeira! Isso é pensar como {inv}.'],
  },
  winPersist: {
    es: ['¡No te rendiste y salió! Eso hacen los buenos inventores.', '¡Tantos intentos y lo lograste! La paciencia es un superpoder.'],
    en: ['You didn’t give up and it worked! That’s what scientists do.', 'So many tries and you made it! Patience is a superpower.'],
    pt: ['Você não desistiu e deu certo! É isso que os bons inventores fazem.', 'Tantas tentativas e você conseguiu! A paciência é um superpoder.'],
  },
  offerHint: {
    es: ['¿Querés que te dé una pista{n,}? Tocá la lamparita 💡', 'Si te trabaste{n,}, pedime una pista con la lamparita 💡. No te digo la respuesta, ¡pero te ayudo a pensar!'],
    en: ['Want me to give you a clue{n,}? Tap the light bulb 💡', 'If you’re stuck{n,}, ask me for a clue with the light bulb 💡. I won’t tell you the answer, but I’ll help you think!'],
    pt: ['Quer que eu dê uma dica{n,}? Toque na lâmpada 💡', 'Se você empacou{n,}, peça uma dica na lâmpada 💡. Eu não conto a resposta, mas ajudo você a pensar!'],
  },
  ghostHint: {
    es: ['Mirá: una pieza podría ir más o menos ahí 👻', 'Te muestro una pista: ¡fijate la pieza fantasma!'],
    en: ['Look: a part could go roughly there 👻', 'Here’s a clue: check out the ghost part!'],
    pt: ['Olha: uma peça poderia ficar mais ou menos ali 👻', 'Vou mostrar uma dica: repare na peça fantasma!'],
  },
  worldDone: {
    es: ['¡Terminaste el mundo, {n}! Se abrió uno nuevo.'],
    en: ['You finished the world, {n}! A new one has opened.'],
    pt: ['Você terminou o mundo, {n}! Um novo mundo se abriu.'],
  },
  // the title screen host: a line chosen from where the player is ({k}, {piece}, {item}, {home}, {world})
  hostTutorial: {
    es: ['¡Hola{n,}! Soy Chispa. ¿Arrancamos con el tutorial? Es cortito.', 'Te enseño a inventar en un ratito{n,}. ¡Tocá el botón grande!'],
    en: ['Hi{n,}! I’m Spark. Shall we start with the tutorial? It’s short.', 'I’ll teach you to invent in no time{n,}. Tap the big button!'],
    pt: ['Oi{n,}! Eu sou a Faísca. Vamos começar pelo tutorial? É rapidinho.', 'Eu ensino você a inventar num instante{n,}. Toque no botão grande!'],
  },
  hostPieceOne: {
    es: ['¡Te falta 1 nivel para {piece}!', '¡Un nivel más y encontramos {piece}{n,}!'],
    en: ['Just 1 level left to find {piece}!', 'One more level and we find {piece}{n,}!'],
    pt: ['Falta 1 fase para {piece}!', 'Mais uma fase e a gente encontra {piece}{n,}!'],
  },
  hostPieceMany: {
    es: ['¡Te faltan {k} niveles para {piece}!', '{k} niveles más y encontramos {piece}{n,}.'],
    en: ['{k} levels left to find {piece}!', '{k} more levels and we find {piece}{n,}.'],
    pt: ['Faltam {k} fases para {piece}!', 'Mais {k} fases e a gente encontra {piece}{n,}.'],
  },
  hostWorldOne: {
    es: ['¡Te falta 1 nivel para terminar {world}!'],
    en: ['Just 1 level left to finish {world}!'],
    pt: ['Falta 1 fase para terminar {world}!'],
  },
  hostWorldMany: {
    es: ['¡Te faltan {k} niveles para terminar {world}!'],
    en: ['{k} levels left to finish {world}!'],
    pt: ['Faltam {k} fases para terminar {world}!'],
  },
  hostNotebookOne: {
    es: ['¡Hay algo nuevo en tu Cuaderno{n,}! ¿Lo miramos?'],
    en: ['There’s something new in your Notebook{n,}! Shall we look?'],
    pt: ['Tem uma novidade no seu Caderno{n,}! Vamos ver?'],
  },
  hostNotebookMany: {
    es: ['¡Hay {k} cosas nuevas en tu Cuaderno{n,}! ¿Las miramos?'],
    en: ['There are {k} new things in your Notebook{n,}! Shall we look?'],
    pt: ['Tem {k} novidades no seu Caderno{n,}! Vamos ver?'],
  },
  hostShop: {
    es: ['¡Ya te alcanzan las estrellas para «{item}»! Está en la Tienda.', '¡Juntaste estrellas para «{item}»{n,}! Pasá por la Tienda.'],
    en: ['You have enough stars for “{item}”! It’s in the Shop.', 'You saved up stars for “{item}”{n,}! Visit the Shop.'],
    pt: ['Você já tem estrelas para “{item}”! Está na Loja.', 'Você juntou estrelas para “{item}”{n,}! Passe na Loja.'],
  },
  hostHome: {
    es: ['¿Probamos algo en casa? {home}', 'Experimento para casa: {home}'],
    en: ['Shall we try something at home? {home}', 'Home experiment: {home}'],
    pt: ['Vamos testar algo em casa? {home}', 'Experimento para fazer em casa: {home}'],
  },
  hostHomeShort: {
    es: ['Tengo un experimento de «{home}» para hacer en casa. ¡Está en el Cuaderno!'],
    en: ['I have a “{home}” experiment to try at home. It’s in the Notebook!'],
    pt: ['Tenho um experimento de “{home}” para fazer em casa. Está no Caderno!'],
  },
  hostAllDone: {
    es: ['¡Terminaste todos los niveles, {inv} {n}! Ahora inventá lo que quieras en el Taller libre.', '¡Sos {inv} de verdad{n,}! ¿Buscamos más estrellas en los mundos?'],
    en: ['You finished every level, {n}! Now invent anything you like in the Free workshop.', 'You’re a real inventor{n,}! Shall we hunt for more stars?'],
    pt: ['Você terminou todas as fases, {inv} {n}! Agora invente o que quiser na Oficina livre.', 'Você é {inv} de verdade{n,}! Vamos buscar mais estrelas nos mundos?'],
  },
  hostDizzy: {
    es: ['¡Uyuyuy, me mareo! Todo da vueltas...', '¡Bip... bup... bip! ¡Demasiadas cosquillas!'],
    en: ['Whoa, I’m dizzy! Everything’s spinning...', 'Beep... boop... beep! Too many tickles!'],
    pt: ['Uiuiui, fiquei tonta! Tudo está girando...', 'Bip... bup... bip! Cócegas demais!'],
  },
  hostSleep: {
    es: ['Zzz... soñando con inventos... zzz'],
    en: ['Zzz... dreaming of inventions... zzz'],
    pt: ['Zzz... sonhando com invenções... zzz'],
  },
  hostWake: {
    es: ['¡Ah! ¡Me quedé dormida! Soñé con una máquina gigante. ¿La armamos{n,}?', '¡Uy, me dormí! ¿Seguimos inventando{n,}?'],
    en: ['Oh! I fell asleep! I dreamt of a giant machine. Shall we build it{n,}?', 'Oops, I dozed off! Shall we keep inventing{n,}?'],
    pt: ['Ah! Eu peguei no sono! Sonhei com uma máquina gigante. Vamos montar{n,}?', 'Opa, cochilei! Vamos continuar inventando{n,}?'],
  },
  hostTap: {
    es: ['¡Ji ji, me hacés cosquillas!', '¡Bip bup! Listo para inventar.', '¿Viste la máquina de atrás? ¡Tocala y arranca!', '¡Chispas! ¿Qué inventamos hoy{n,}?'],
    en: ['Hee hee, that tickles!', 'Beep boop! Ready to invent.', 'See the machine behind me? Tap it and it starts!', 'Sparks! What shall we invent today{n,}?'],
    pt: ['Hi hi, que cócegas!', 'Bip bup! Pronta para inventar.', 'Viu a máquina aqui atrás? Toque nela e ela começa!', 'Faíscas! O que vamos inventar hoje{n,}?'],
  },
} satisfies Record<string, Lines>;

export type LineKey = keyof typeof LINES;
const lastPick = new Map<string, number>();

export function chispa(key: LineKey, vars?: Record<string, string | number>): string {
  const set = LINES[key] as Record<string, string[] | undefined>;
  const list = set[getLang()] ?? set.es!;
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && i === lastPick.get(key)) i = (i + 1) % list.length;
  lastPick.set(key, i);
  let s = list[i];
  // fill the values first: personalize() then handles {n} / {inv}
  if (vars) for (const [a, b] of Object.entries(vars)) s = s.split(`{${a}}`).join(String(b));
  return personalize(s);
}

/** "inventor" / "inventora" (English: inventor) */
export function inventorWord(cap = false) {
  const lang = getLang(), a = store().profile.g === 'a';
  const w = lang === 'fr' ? (a ? 'inventrice' : 'inventeur') : lang === 'it' ? (a ? 'inventrice' : 'inventore') : lang !== 'en' && a ? 'inventora' : 'inventor';
  return cap ? w[0].toUpperCase() + w.slice(1) : w;
}

export function personalize(s: string) {
  const name = playerName();
  const fallback = inventorWord();
  return s
    .replace(/\{inv\} \{n\}/g, name ? `${inventorWord()} ${name}` : inventorWord())
    .replace(/\{Inv\} \{n\}/g, name ? `${inventorWord(true)} ${name}` : inventorWord(true))
    .replace(/\{inv\}/g, inventorWord())
    .replace(/\{Inv\}/g, inventorWord(true))
    .replace(/\{n,\}/g, name ? `, ${name}` : '')
    .replace(/\{n\}/g, name || fallback);
}

/** Experts get less chatter: only essential lines. */
export const chatty = () => !isExpert();
