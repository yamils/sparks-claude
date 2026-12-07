import { ACHIEVEMENTS, checkAchievements } from '../achievements';
import { audio } from '../audio';
import { CATALOG } from '../core/catalog';
import type { PartType, Placement } from '../core/types';
import { L, T } from '../i18n';
import { chispaSVG, drawPart, partSkins } from '../render/art';
import { COLORS, SHOP, SKIN_PARTS, badgeStars, buy, equip, isAvailable, isEquipped, isOwned, levelStars, wallet, type ShopItem } from '../shop';
import { save, store } from '../storage';
import { confirmBox, h, icon, toast } from './dom';
import { pager } from './fit';
import { applyLook } from './look';
import { uic } from './uiIcons';

// The star shop: its own screen and its own download, apart from the notebook (which is only for
// what the player achieved). Reached from the title's Tienda tile and from the "+N" on the win screen.

/** The star shop, a screen of its own: Chispa's colours and accessories and the part skins. */
export function shopScreen(mount: (el: HTMLElement) => void, back: () => void) {
  checkAchievements(true);
  const header = h('header', { class: 'topbar' },
    h('button', { class: 'btn icon round', 'aria-label': T('back'), html: '‹', onclick: back }),
    h('h1', { class: 'with-uic' }, uic('shop'), T('shop')),
    h('div', { class: 'chips-right' },
      h('div', { class: 'rankchip walletchip', title: T('wallet'), html: `${icon('star')} ${wallet()}` })));
  mount(h('main', { class: 'screen shop-screen' }, header, shopTab(() => shopScreen(mount, back))));
}

// ------------------------------------------------------------------ star shop
type ShopCat = 'color' | 'hat' | 'skin';
let shopCat: ShopCat = 'color';

/** A small picture of a part wearing a given variant ('' = classic look). */
function partThumb(t: PartType, skinId: string, size = 64) {
  const cv = document.createElement('canvas');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = cv.height = size * dpr;
  cv.style.width = cv.style.height = `${size}px`;
  const c = cv.getContext('2d')!;
  const span: Partial<Record<PartType, number>> = { plank: 140, trampoline: 110, domino: 80, balloon: 100, crate: 70 };
  const k = (size / (span[t] ?? 56)) * dpr;
  c.setTransform(k, 0, 0, k, (size * dpr) / 2, (size * dpr) / 2);
  const prev = partSkins[t];
  if (skinId) partSkins[t] = skinId; else delete partSkins[t];
  const pl = { t, x: 0, y: t === 'balloon' ? -14 : t === 'trampoline' ? 4 : 0, a: 0, w: t === 'plank' ? 130 : undefined } as Placement;
  if (t === 'domino') {
    // a little row of three
    for (const dx of [-20, 0, 20]) drawPart(c, { ...pl, x: dx }, { x: dx, y: 0, angle: 0 }, 0);
  } else drawPart(c, pl, { x: pl.x, y: pl.y, angle: t === 'plank' ? -0.35 : 0 }, 0);
  if (prev) partSkins[t] = prev; else delete partSkins[t];
  return cv;
}

/** Chispa shows off a new hat or colour: a puff of smoke, a spin and sparkles (tap to close). */
function tryOn() {
  if (document.querySelector('.tryon')) document.querySelector('.tryon')!.remove();
  const calm = store().a11y.calm;
  const el = h('div', { class: `tryon${calm ? ' calm' : ''}`, 'aria-hidden': 'true' },
    h('div', { class: 'tryon-puff' }, ...Array.from({ length: 7 }, (_, i) => h('i', { style: { '--a': `${i * 51}deg` } }))),
    h('div', { class: 'tryon-chispa', html: chispaSVG(170, 'wow') }),
    ...Array.from({ length: 8 }, (_, i) => h('b', { class: 'tryon-spark', style: { '--a': `${i * 45 + 20}deg` } })));
  const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 300); };
  el.addEventListener('pointerdown', close);
  document.body.append(el);
  audio.react('try');
  setTimeout(close, 1900);
}

function shopTab(refresh: () => void) {
  const s = store();
  const money = wallet();
  const top = h('div', { class: 'shop-top' },
    h('div', { class: 'shop-preview', html: chispaSVG(96) }),
    h('div', { class: 'shop-wallet' },
      h('div', { class: 'wallet-big' }, h('span', { html: icon('star') }), String(money)),
      h('small', {}, T('walletHow', { l: String(levelStars()), b: String(badgeStars()) }))),
    h('nav', { class: 'shop-cats' }, ...([['color', `🎨 ${T('colors')}`], ['hat', `🎩 ${T('accessories')}`], ['skin', `🧩 ${T('partSkins')}`]] as const).map(([id, label]) =>
      h('button', { class: `chip ${shopCat === id ? 'on' : ''}`, onclick: () => { shopCat = id; refresh(); } }, label))));

  const tiles: HTMLElement[] = [];
  const tile = (opts: { pic: Node; label: string; on: boolean; state: string; cls: string; click: () => void; title?: string }) =>
    h('button', { class: `shop-item ${opts.cls} ${opts.on ? 'on' : ''}`, title: opts.title ?? opts.label, onclick: opts.click },
      h('span', { class: 'shop-pic' }, opts.pic),
      h('span', { class: 'wlabel' }, opts.label),
      h('span', { class: 'shop-state' }, opts.state));

  const itemTile = (it: ShopItem) => {
    const owned = isOwned(it), avail = isAvailable(it), on = isEquipped(it);
    const ach = it.needs ? ACHIEVEMENTS.find((a) => a.id === it.needs) ?? null : null;
    const needName = ach ? (ach.secret && !s.achievements[ach.id] ? T('secretBadge') : `${ach.icon} ${L(ach.name)}`) : '';
    const pic = it.kind === 'color' ? h('span', { class: 'swatch', style: { background: COLORS[it.id] } })
      : it.kind === 'hat' ? h('span', { class: 'mini', html: chispaSVG(54, 'happy', { color: COLORS[s.look.color] ?? COLORS.orange, hat: it.id }) })
      : partThumb(it.part!, it.id);
    const state = on ? `✓ ${T('wearing')}` : owned ? T('use') : !avail ? '🔒' : `⭐ ${it.price}`;
    const cls = owned ? 'owned' : !avail ? 'locked' : money < it.price ? 'poor' : 'buyable';
    return tile({ pic, label: L(it.label), on, state, cls, title: !avail ? `🔒 ${T('unlockWith')} ${needName}` : L(it.label), click: async () => {
      if (owned) { equip(it); applyLook(); audio.ui('pick'); refresh(); if (it.kind !== 'skin') tryOn(); return; }
      if (!avail) { toast(`🔒 ${T('unlockWith')} ${needName}`); return; }
      if (money < it.price) { toast(`⭐ ${T('needStars', { n: String(it.price - money) })}`); return; }
      if (!(await confirmBox(T('buyAsk', { n: String(it.price), x: L(it.label) }), T('buyYes'), T('notNow'), 'primary'))) return;
      buy(it);
      applyLook();
      toast(`🎉 ${T('bought', { x: L(it.label) })}`);
      refresh();
      // Chispa tries it on: a puff, a spin, sparkles (a part skin just sparkles)
      if (it.kind !== 'skin') tryOn(); else audio.fx({ kind: 'spark', x: 0, y: 0 });
    } });
  };

  if (shopCat === 'skin') {
    for (const part of SKIN_PARTS) {
      const classicOn = !s.skins[part];
      tiles.push(tile({ pic: partThumb(part, ''), label: T('classicOf', { x: L(CATALOG[part].short) }), on: classicOn, state: classicOn ? `✓ ${T('wearing')}` : T('use'), cls: 'owned classic', click: () => {
        delete s.skins[part]; save(); applyLook(); audio.ui('pick'); refresh();
      } }));
      for (const it of SHOP.filter((x) => x.part === part)) tiles.push(itemTile(it));
    }
  // seasonal items (the holiday hat) only show while their season lasts
  } else for (const it of SHOP.filter((x) => x.kind === shopCat && (x.needs !== 'season' || isAvailable(x)))) tiles.push(itemTile(it));

  return h('div', { class: 'shop' }, top, pager(tiles, 'shop-grid'), h('p', { class: 'fair-note' }, T('shopNote')));
}
