import { getLang } from './i18n';
import type { Lang } from './core/types';

/**
 * Names for the levels players make, built only from fixed words (no free text): a thing and a
 * flourish, e.g. "Cohete del trueno" / "Thunder Rocket". A level shared with another family
 * carries just the code "n:<thing>-<flourish>", so nothing a child typed ever travels, and the
 * name shows in the language of whoever plays it. A shared name that is not such a code is
 * replaced (src/share.ts).
 */
type Words = Record<Lang, string>;
const w = (es: string, en: string, pt: string, fr: string, it: string): Words => ({ es, en, pt, fr, it });

export const NAME_THINGS: { icon: string; w: Words }[] = [
  { icon: '🚀', w: w('Cohete', 'Rocket', 'Foguete', 'Fusée', 'Razzo') },
  { icon: '🏰', w: w('Torre', 'Tower', 'Torre', 'Tour', 'Torre') },
  { icon: '🌋', w: w('Volcán', 'Volcano', 'Vulcão', 'Volcan', 'Vulcano') },
  { icon: '🎢', w: w('Montaña rusa', 'Roller Coaster', 'Montanha-russa', 'Montagnes russes', 'Montagne russe') },
  { icon: '🌀', w: w('Laberinto', 'Maze', 'Labirinto', 'Labyrinthe', 'Labirinto') },
  { icon: '🎪', w: w('Circo', 'Circus', 'Circo', 'Cirque', 'Circo') },
  { icon: '⚙️', w: w('Máquina', 'Machine', 'Máquina', 'Machine', 'Macchina') },
  { icon: '🏝️', w: w('Isla', 'Island', 'Ilha', 'Île', 'Isola') },
  { icon: '🏭', w: w('Fábrica', 'Factory', 'Fábrica', 'Usine', 'Fabbrica') },
  { icon: '🏯', w: w('Castillo', 'Castle', 'Castelo', 'Château', 'Castello') },
  { icon: '🚂', w: w('Tren', 'Train', 'Trem', 'Train', 'Treno') },
  { icon: '🎯', w: w('Desafío', 'Challenge', 'Desafio', 'Défi', 'Sfida') },
];

/** words that never change with the thing's gender (in English they go first: "Thunder Rocket") */
export const NAME_FLOURISHES: Words[] = [
  w('de los saltos', 'Jump', 'dos pulos', 'des sauts', 'dei salti'),
  w('del viento', 'Wind', 'do vento', 'du vent', 'del vento'),
  w('de medianoche', 'Midnight', 'da meia-noite', 'de minuit', 'di mezzanotte'),
  w('turbo', 'Turbo', 'turbo', 'turbo', 'turbo'),
  w('del misterio', 'Mystery', 'do mistério', 'du mystère', 'del mistero'),
  w('arcoíris', 'Rainbow', 'arco-íris', 'arc-en-ciel', 'arcobaleno'),
  w('de las estrellas', 'Star', 'das estrelas', 'des étoiles', 'delle stelle'),
  w('del trueno', 'Thunder', 'do trovão', 'du tonnerre', 'del tuono'),
  w('de burbujas', 'Bubble', 'de bolhas', 'à bulles', 'di bolle'),
  w('pirata', 'Pirate', 'pirata', 'pirate', 'pirata'),
  w('robot', 'Robot', 'robô', 'robot', 'robot'),
  w('dino', 'Dino', 'dino', 'dino', 'dino'),
];

const CODE = /^n:(\d{1,2})-(\d{1,2})$/;
export const nameCode = (thing: number, flourish: number) => `n:${thing}-${flourish}`;
/** a valid name code (both words exist) */
export const isNameCode = (s: unknown): s is string => {
  const m = typeof s === 'string' ? CODE.exec(s) : null;
  return !!m && +m[1] < NAME_THINGS.length && +m[2] < NAME_FLOURISHES.length;
};
export const parseNameCode = (s: string): [number, number] => {
  const m = CODE.exec(s)!;
  return [+m[1], +m[2]];
};
/** a random name, for a new level */
export const randomNameCode = () => nameCode(Math.floor(Math.random() * NAME_THINGS.length), Math.floor(Math.random() * NAME_FLOURISHES.length));

/** the name to show: a code in the player's language (a name from before codes is shown as it was, on this device only) */
export function levelName(name: string, lang = getLang()): string {
  if (!isNameCode(name)) return name;
  const [a, b] = parseNameCode(name);
  const thing = NAME_THINGS[a].w[lang], fl = NAME_FLOURISHES[b][lang];
  return `${NAME_THINGS[a].icon} ${lang === 'en' ? `${fl} ${thing}` : `${thing} ${fl}`}`;
}
