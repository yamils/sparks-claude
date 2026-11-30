import { ACHIEVEMENTS, type Tier } from './achievements';
import type { LStr, PartType } from './core/types';
import { LEVEL_META as LEVELS } from './levels/meta';
import { save, store } from './storage';

/**
 * The star shop. Stars from levels and badges pile up in a wallet and can be
 * swapped for looks: Chispa's colours and accessories, and cosmetic variants of
 * the parts. Everything is purely visual — a skin never changes the physics, so
 * nobody buys an advantage — and there is no real money anywhere in the game.
 * The economy is sized so that a player who finishes everything can own it all.
 */

/** stars that each badge adds to the wallet */
export const TIER_REWARD: Record<Tier, number> = { bronze: 3, silver: 6, gold: 10, special: 8 };

const S = () => store();
export const levelStars = () => LEVELS.reduce((a, l) => a + (S().stars[l.id] ?? 0), 0);
export const badgeStars = () => ACHIEVEMENTS.filter((a) => S().achievements[a.id]).reduce((acc, a) => acc + TIER_REWARD[a.tier], 0);
/** stars for guessing right in "¿Va a funcionar?" (at most 3 per level, see game.ts) */
export const predictStars = () => S().stats.predictStars ?? 0;
/** everything ever earned */
export const earned = () => levelStars() + badgeStars() + predictStars();
/** what can be spent right now */
export const wallet = () => Math.max(0, earned() - (S().spent ?? 0));

export type ItemKind = 'color' | 'hat' | 'skin';
export interface ShopItem {
  /** unique key: 'color:teal', 'hat:cap', 'skin:ball:soccer' */
  key: string;
  kind: ItemKind;
  id: string;
  /** for skins: which part it dresses */
  part?: PartType;
  label: LStr;
  price: number;
  /** optional badge that has to be earned before it shows up for sale */
  needs?: string;
}

export const COLORS: Record<string, string> = { orange: '#ff8c42', teal: '#2ec4b6', purple: '#8e7dff', lime: '#7bc96f', pink: '#ff6fae', gold: '#ffc300', sky: '#4cc9f0', red: '#ef476f' };

const color = (id: string, es: string, en: string, price: number, needs?: string): ShopItem => ({ key: `color:${id}`, kind: 'color', id, label: { es, en }, price, needs });
const hat = (id: string, es: string, en: string, price: number, needs?: string): ShopItem => ({ key: `hat:${id}`, kind: 'hat', id, label: { es, en }, price, needs });
const skin = (part: PartType, id: string, es: string, en: string, price: number, needs?: string): ShopItem => ({ key: `skin:${part}:${id}`, kind: 'skin', id, part, label: { es, en }, price, needs });

export const SHOP: ShopItem[] = [
  color('orange', 'Naranja', 'Orange', 0),
  color('teal', 'Turquesa', 'Teal', 5),
  color('sky', 'Celeste', 'Sky blue', 5),
  color('purple', 'Violeta', 'Purple', 8),
  color('lime', 'Lima', 'Lime', 8),
  color('red', 'Frutilla', 'Strawberry', 10),
  color('pink', 'Chicle', 'Bubblegum', 10, 'party'),
  color('gold', 'Dorado', 'Gold', 20),
  hat('none', 'Nada', 'None', 0),
  hat('cap', 'Gorra', 'Cap', 6),
  hat('bow', 'Moño', 'Bow', 6),
  hat('goggles', 'Antiparras', 'Goggles', 10),
  hat('propeller', 'Gorro hélice', 'Propeller hat', 14),
  hat('wizard', 'Sombrero de mago', 'Wizard hat', 13),
  hat('headphones', 'Auriculares', 'Headphones', 12),
  hat('helmet', 'Casco espacial', 'Space helmet', 15, 'astronaut'),
  hat('crown', 'Corona', 'Crown', 25, 'world6'),
  hat('miner', 'Casco de minero', 'Miner’s helmet', 18, 'world8'),
  hat('idea', 'Lamparita de idea', 'Idea bulb', 14, 'otra5'),
  skin('ball', 'soccer', 'Pelota de fútbol', 'Soccer ball', 6),
  skin('ball', 'basket', 'Pelota de básquet', 'Basketball', 6),
  skin('ball', 'tennis', 'Pelota de tenis', 'Tennis ball', 6),
  skin('ball', 'planet', 'Planeta', 'Planet', 12, 'astronaut'),
  skin('steelball', 'gold', 'Bola de oro', 'Golden ball', 12),
  skin('steelball', 'marble', 'Bolita de vidrio', 'Glass marble', 8),
  skin('balloon', 'dots', 'Globo de lunares', 'Polka-dot balloon', 5),
  skin('balloon', 'rainbow', 'Globo arcoíris', 'Rainbow balloon', 10),
  skin('crate', 'chest', 'Cofre del tesoro', 'Treasure chest', 10),
  skin('crate', 'gift', 'Caja de regalo', 'Gift box', 8),
  skin('domino', 'candy', 'Dominós de caramelo', 'Candy dominoes', 6),
  skin('domino', 'night', 'Dominós negros', 'Black dominoes', 6),
  skin('plank', 'metal', 'Tabla de metal', 'Metal plank', 8),
  skin('plank', 'rainbow', 'Tabla arcoíris', 'Rainbow plank', 12),
  skin('trampoline', 'pink', 'Trampolín rosa', 'Pink trampoline', 6),
  skin('trampoline', 'jungle', 'Trampolín selva', 'Jungle trampoline', 6),
];

/** parts that have variants, in the order the shop shows them */
export const SKIN_PARTS: PartType[] = [...new Set(SHOP.filter((i) => i.part).map((i) => i.part!))];

export const isOwned = (it: ShopItem) => it.price === 0 || !!S().owned?.[it.key];
export const isAvailable = (it: ShopItem) => !it.needs || !!S().achievements[it.needs];
export function isEquipped(it: ShopItem) {
  const s = S();
  if (it.kind === 'color') return s.look.color === it.id;
  if (it.kind === 'hat') return s.look.hat === it.id;
  return s.skins[it.part!] === it.id;
}

export type BuyResult = 'ok' | 'owned' | 'locked' | 'poor';
/** Spends stars on an item and puts it on. */
export function buy(it: ShopItem): BuyResult {
  if (isOwned(it)) return 'owned';
  if (!isAvailable(it)) return 'locked';
  if (wallet() < it.price) return 'poor';
  const s = S();
  s.owned[it.key] = true;
  s.spent = (s.spent ?? 0) + it.price;
  equip(it);
  return 'ok';
}

/** Wears an owned item; tapping an equipped part skin again goes back to the classic look. */
export function equip(it: ShopItem) {
  if (!isOwned(it)) return false;
  const s = S();
  if (it.kind === 'color') s.look.color = it.id;
  else if (it.kind === 'hat') s.look.hat = it.id;
  else if (s.skins[it.part!] === it.id) delete s.skins[it.part!];
  else s.skins[it.part!] = it.id;
  save();
  return true;
}
