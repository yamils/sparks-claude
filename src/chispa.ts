import { getLang } from './i18n';
import { playerName, isExpert, store } from './storage';

/**
 * Chispa's voice. Lines have several variants so the mascot doesn't repeat
 * itself (repetition makes kids tune out), and use the player's name when known.
 * {n} = name (or a friendly fallback), {n,} = ", name" or nothing.
 */
type Lines = { es: string[]; en: string[] };

const LINES = {
  hello: {
    es: ['¡Hola, {inv} {n}! ¿Armamos algún invento loco hoy?', '¡Volviste, {n}! El taller te estaba esperando.', '¡{n}! Tengo un montón de inventos para probar.'],
    en: ['Hi, {n}! Shall we build a wacky invention today?', 'You’re back, {n}! The workshop missed you.', '{n}! I’ve got loads of inventions to try.'],
  },
  briefGo: {
    es: ['¡A inventar!', '¡Vamos!', '¡Manos a la obra!'],
    en: ['Let’s invent!', 'Let’s go!', 'Let’s build!'],
  },
  notYet: {
    es: ['Casi{n,}. Mirá qué pasó y cambiá una sola cosa.', 'Los inventores se equivocan un montón. ¿Qué probamos ahora{n,}?', 'Interesante… no salió, pero aprendimos algo. ¿Movemos una pieza?', 'Probá con la cámara lenta para ver bien qué pasa{n,}.'],
    en: ['Close{n,}. Look at what happened and change just one thing.', 'Inventors get things wrong all the time. What shall we try next{n,}?', 'Interesting… it didn’t work, but we learned something. Move a part?', 'Try slow motion to see exactly what happens{n,}.'],
  },
  win: {
    es: ['¡Lo lograste, {n}!', '¡Genial, {n}!', '¡Qué invento, {n}!', '¡Funcionó, {n}!'],
    en: ['You did it, {n}!', 'Brilliant, {n}!', 'What a invention, {n}!', 'It worked, {n}!'],
  },
  winFast: {
    es: ['¡Al primer intento! ¡Qué {inv}{n,}!', '¡De una! Eso es pensar como {inv}{n,}.'],
    en: ['First try! You’re a genius{n,}.', 'Nailed it! That’s inventor thinking{n,}.'],
  },
  winPersist: {
    es: ['¡No te rendiste y salió! Eso hacen los buenos inventores{n,}.', '¡Tantos intentos y lo lograste! La paciencia es un superpoder{n,}.'],
    en: ['You didn’t give up and it worked! That’s what scientists do{n,}.', 'So many tries and you made it! Patience is a superpower{n,}.'],
  },
  offerHint: {
    es: ['¿Querés que te dé una pista{n,}? Tocá la lamparita 💡', 'Si te trabaste{n,}, pedime una pista con la lamparita 💡. No te digo la respuesta, ¡pero te ayudo a pensar!'],
    en: ['Want me to give you a clue{n,}? Tap the light bulb 💡', 'If you’re stuck{n,}, ask me for a clue with the light bulb 💡. I won’t tell you the answer, but I’ll help you think!'],
  },
  ghostHint: {
    es: ['Mirá: una pieza podría ir más o menos ahí 👻', 'Te muestro una pista: ¡fijate la pieza fantasma!'],
    en: ['Look: a part could go roughly there 👻', 'Here’s a clue: check out the ghost part!'],
  },
  worldDone: {
    es: ['¡Terminaste el mundo, {n}! Se abrió uno nuevo.'],
    en: ['You finished the world, {n}! A new one has opened.'],
  },
} satisfies Record<string, Lines>;

export type LineKey = keyof typeof LINES;
const lastPick = new Map<string, number>();

export function chispa(key: LineKey): string {
  const list = LINES[key][getLang()];
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && i === lastPick.get(key)) i = (i + 1) % list.length;
  lastPick.set(key, i);
  return personalize(list[i]);
}

/** "inventor" / "inventora" (English: inventor) */
export function inventorWord(cap = false) {
  const w = getLang() === 'es' && store().profile.g === 'a' ? 'inventora' : 'inventor';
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
