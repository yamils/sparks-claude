import { sceneArt } from '../storyArt';
import { ACHIEVEMENTS, RANKS, checkAchievements, rank, xp } from '../achievements';
import { uic } from './uiIcons';
import { inkOn } from './contrast';
import { COLORS, SHOP, TIER_REWARD, SKIN_PARTS, badgeStars, buy, equip, isAvailable, isEquipped, isOwned, levelStars, wallet, type ShopItem } from '../shop';
import { CATALOG } from '../core/catalog';
import type { PartType, Placement } from '../core/types';
import { audio } from '../audio';
import { L, T } from '../i18n';
import { LEVELS, WORLDS, levelsOfWorld } from '../levels';
import { BRIEFS } from '../levels/briefs';
import { FORMULAS } from '../levels/formulas';
import { chispaSVG, drawPart, partSkins } from '../render/art';
import { applyLook } from './look';
import { isAdult, save, store } from '../storage';
import { confirmBox, h, icon, modal, toast } from './dom';
import { pager } from './fit';
import { SCENES, STORY_ORDER } from '../story';
import { showScene } from './story';
import { speak } from '../voice';

export type NotebookTab = 'experiments' | 'badges';

/**
 * The inventor's notebook: a collection album, only of what the player has achieved. Each won
 * level reveals its experiment card; badges show progress. The shop and the story have their own
 * screens (shopScreen, storyScreen below), reached from the title and the worlds screen.
 */
export function notebookScreen(mount: (el: HTMLElement) => void, back: () => void, tab: NotebookTab = 'experiments') {
  checkAchievements(true);
  const r = rank();
  const header = h('header', { class: 'topbar' },
    h('button', { class: 'btn icon round', 'aria-label': T('back'), html: '‹', onclick: back }),
    h('h1', { class: 'with-uic' }, uic('notebook'), T('notebook')),
    h('div', { class: 'chips-right' },
      h('div', { class: 'rankchip', title: T('inventorRank') }, `${r.icon} ${L(r.name)}`)));
  const tabs = h('nav', { class: 'tabs', role: 'tablist' },
    ...([['experiments', 'book', T('experiments')], ['badges', 'trophy', T('badges')]] as const).map(([id, ic, label]) =>
      h('button', { class: `tab ${tab === id ? 'on' : ''}`, role: 'tab', 'aria-selected': String(tab === id), onclick: () => notebookScreen(mount, back, id) }, uic(ic), label)));
  const body = tab === 'experiments' ? experimentsTab(() => notebookScreen(mount, back, 'experiments')) : badgesTab();
  mount(h('main', { class: 'screen notebook' }, header, tabs, body));
}

/** The star shop, a screen of its own: Chispa's colours and accessories and the part skins. */
export function shopScreen(mount: (el: HTMLElement) => void, back: () => void) {
  checkAchievements(true);
  const header = h('header', { class: 'topbar' },
    h('button', { class: 'btn icon round', 'aria-label': T('back'), html: '‹', onclick: back }),
    h('h1', { class: 'with-uic' }, uic('shop'), T('shop')),
    h('div', { class: 'chips-right' },
      h('div', { class: 'rankchip walletchip', title: T('wallet'), html: `${icon('star')} ${wallet()}` })));
  mount(h('main', { class: 'screen notebook shop-screen' }, header, shopTab(() => shopScreen(mount, back))));
}

/** Chispa's story, a screen of its own: every scene seen so far, to watch again. */
export function storyScreen(mount: (el: HTMLElement) => void, back: () => void) {
  const header = h('header', { class: 'topbar' },
    h('button', { class: 'btn icon round', 'aria-label': T('back'), html: '‹', onclick: back }),
    h('h1', { class: 'with-uic' }, uic('scroll'), T('story')),
    h('span', {}));
  mount(h('main', { class: 'screen notebook story-screen' }, header, storyTab()));
}

// ------------------------------------------------------------------ experiments album
function experimentsTab(refresh: () => void) {
  const s = store();
  const got = LEVELS.filter((l) => (s.stars[l.id] ?? 0) > 0).length;
  const wrap = h('div', { class: 'album' },
    h('p', { class: 'album-count' }, T('albumCount', { a: String(got), b: String(LEVELS.length) }),
      h('span', { class: 'bar wide' }, h('i', { style: { width: `${(got / LEVELS.length) * 100}%` } }))));
  const sections: HTMLElement[] = [];
  for (const w of WORLDS) {
    const row = h('div', { class: 'album-row' });
    levelsOfWorld(w.n).forEach((lv, i) => {
      const open = (s.stars[lv.id] ?? 0) > 0;
      const isNew = open && !s.seen[`x:${lv.id}`];
      const label = `${w.n}-${i + 1}`;
      row.append(open
        ? h('button', { class: `xcard ${isNew ? 'new' : ''} ${s.tried[lv.id] ? 'tried' : ''} ${inkOn(w.color) ? 'ink' : ''}`, style: { '--wc': w.color }, onclick: () => openExperiment(lv.id, refresh) },
            isNew ? h('span', { class: 'ribbon' }, T('newBadge')) : null,
            h('span', { class: 'xnum' }, label),
            h('span', { class: 'xicon' }, s.tried[lv.id] ? '✅' : '🧪'),
            h('span', { class: 'xtitle' }, L(lv.concept.title)))
        : h('div', { class: 'xcard locked', title: T('winToReveal', { l: label }) },
            h('span', { class: 'xnum' }, label), h('span', { class: 'xicon' }, '❓'), h('span', { class: 'xtitle' }, T('winToReveal', { l: label }))));
    });
    sections.push(h('section', { class: 'album-sec' }, h('h2', { class: 'album-world' }, `${w.emoji} ${L(w.name)}`), row));
  }
  const firstNew = Math.max(0, WORLDS.findIndex((w) => levelsOfWorld(w.n).some((l) => (s.stars[l.id] ?? 0) > 0 && !s.seen[`x:${l.id}`])));
  wrap.append(pager(sections, 'album-pages', { startAt: firstNew }));
  return wrap;
}

export function openExperiment(id: string, refresh?: () => void) {
  const s = store();
  const lv = LEVELS.find((l) => l.id === id)!;
  const b = BRIEFS[id];
  s.seen[`x:${id}`] = true;
  save();
  let close = () => {};
  const tried = h('button', { class: `btn ${s.tried[id] ? 'primary' : ''}`, onclick: () => {
    s.tried[id] = !s.tried[id];
    save();
    if (s.tried[id]) { audio.fx({ kind: 'spark', x: 0, y: 0 }); const fresh = checkAchievements(); if (!fresh.length) toast(`🏠 ${T('triedThanks')}`); }
    close(); openExperiment(id, refresh);
  } }, s.tried[id] ? `✅ ${T('triedDone')}` : `🏠 ${T('triedAsk')}`);
  const box = h('div', { class: 'experiment' },
    h('div', { class: 'exp-head' }, h('div', { class: 'mascot', html: chispaSVG(70) }), h('div', {}, h('div', { class: 'tag' }, `${T('experiment')} · ${L(lv.title)}`), h('h2', {}, L(lv.concept.title)))),
    h('p', { class: 'exp-text' }, L(lv.concept.text)),
    formulaBox(id),
    b ? h('div', { class: 'fact' }, h('strong', {}, `🤯 ${T('didYouKnow')} `), L(b.fact)) : null,
    h('div', { class: 'home big' }, h('strong', {}, `🏠 ${T('tryAtHome')}: `), L(lv.concept.home)),
    h('div', { class: 'row end' }, h('button', { class: 'btn ghost', onclick: () => close() }, T('close')), tried));
  close = modal(box, { onClose: refresh });
  speak(`${L(lv.concept.title)}. ${L(lv.concept.text)}`);
}

/** the physics formula of a level, for adult profiles only (src/levels/formulas.ts) */
export function formulaBox(id: string) {
  const f = isAdult() ? FORMULAS[id] : undefined;
  return f ? h('div', { class: 'formula' }, h('small', {}, `🧮 ${T('formula')}`), h('code', {}, f.f), h('p', {}, L(f.say))) : null;
}

// ------------------------------------------------------------------ story
function storyTab() {
  const s = store();
  const items = STORY_ORDER.map((id, i) => {
    const sc = SCENES[id];
    const seen = !!s.scenes[id];
    return seen
      ? (() => {
          const art = sceneArt(id);
          return h('button', { class: `xcard story-card-btn${art ? ' has-art' : ''}`, style: { '--wc': '#f4a261' }, onclick: () => showScene(id, () => {}, { replay: true }) },
            art ? h('img', { class: 'xart', src: art, alt: '', decoding: 'async', draggable: 'false' }) : h('span', { class: 'xicon' }, sc.piece?.icon ?? '📖'),
            h('span', { class: 'xnum' }, `${i + 1}`), h('span', { class: 'xtitle' }, L(sc.title)));
        })()
      : h('div', { class: 'xcard locked' }, h('span', { class: 'xnum' }, `${i + 1}`), h('span', { class: 'xicon' }, '❓'), h('span', { class: 'xtitle' }, T('storyLocked')));
  });
  return h('div', { class: 'album' }, h('p', { class: 'album-count' }, T('storyIntro')), pager(items, 'album-row'));
}

// ------------------------------------------------------------------ badges
function badgesTab() {
  const s = store();
  const r = rank();
  const x = xp();
  const wrap = h('div', { class: 'badges' });
  wrap.append(h('section', { class: 'rankcard' },
    h('div', { class: 'rank-icon' }, r.icon),
    h('div', { class: 'rank-body' },
      h('div', { class: 'tag' }, T('inventorRank')),
      h('h2', {}, L(r.name)),
      h('div', { class: 'bar wide' }, h('i', { style: { width: `${Math.round(r.frac * 100)}%` } })),
      h('small', {}, r.next ? T('xpToNext', { x: String(x), n: String(r.next.xp), r: L(r.next.name) }) : T('xpMax', { x: String(x) }))),
    h('div', { class: 'rank-steps' }, ...RANKS.map((rk, i) => h('span', { class: i <= r.i ? 'on' : '', title: L(rk.name) }, rk.icon)))));
  const unlocked = ACHIEVEMENTS.filter((a) => s.achievements[a.id]).length;
  const medals = (r: Record<string, boolean> | undefined) => Object.values(r ?? {}).filter(Boolean).length;
  wrap.append(h('p', { class: 'album-count' }, T('badgeCount', { a: String(unlocked), b: String(ACHIEVEMENTS.length) }),
    h('span', { class: 'medal-count', title: `${T('elegantMedal')} · ${T('otherWayMedal')} · ${T('extraCh')}` }, ` · 🏅 ${medals(s.elegant)} · 💡 ${medals(s.otherWay)} · 🎯 ${medals(s.challenges)}`)));
  const grid = h('div', { class: 'badge-grid' });
  for (const a of ACHIEVEMENTS) {
    const done = !!s.achievements[a.id];
    const { cur, goal } = a.progress();
    const hidden = a.secret && !done;
    const isNew = done && !s.seen[`a:${a.id}`];
    if (done) s.seen[`a:${a.id}`] = true;
    grid.append(h('div', { class: `badge ${a.tier} ${done ? 'done' : 'todo'} ${isNew ? 'new' : ''}` },
      isNew ? h('span', { class: 'ribbon' }, T('newBadge')) : null,
      h('div', { class: 'medal-big' }, hidden ? '❔' : a.icon),
      h('div', { class: 'bname' }, hidden ? T('secretBadge') : L(a.name)),
      h('div', { class: 'bdesc' }, hidden ? T('secretHint') : L(a.desc)),
      h('div', { class: `breward ${done ? 'got' : ''}` }, `${done ? '✓ ' : ''}+${TIER_REWARD[a.tier]} ⭐`),
      !done && !hidden && goal > 1 ? h('div', { class: 'bprog' }, h('span', { class: 'bar' }, h('i', { style: { width: `${(cur / goal) * 100}%` } })), h('small', {}, `${cur}/${goal}`)) : null));
  }
  save();
  wrap.append(pager([...grid.children] as HTMLElement[], 'badge-grid'), h('p', { class: 'fair-note' }, T('fairPlay')));
  return wrap;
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

export { applyA11y, applyLook, celebrate } from './look';
