import { sceneArt } from '../storyArt';
import { ACHIEVEMENTS, RANKS, checkAchievements, rank, xp } from '../achievements';
import { uic } from './uiIcons';
import { inkOn } from './contrast';
import { TIER_REWARD } from '../shop';
import { audio } from '../audio';
import { L, T } from '../i18n';
import { LEVELS, WORLDS, levelsOfWorld } from '../levels';
import { BRIEFS } from '../levels/briefs';
import { FORMULAS } from '../levels/formulas';
import { chispaSVG } from '../render/art';
import { isAdult, save, store } from '../storage';
import { h, modal, toast } from './dom';
import { pager } from './fit';
import { SCENES, STORY_ORDER } from '../story';
import { showScene } from './story';
import { speak } from '../voice';

export type NotebookTab = 'experiments' | 'badges';

/**
 * The inventor's notebook: a collection album, only of what the player has achieved. Each won
 * level reveals its experiment card; badges show progress. The story has its own screen
 * (storyScreen below), reached from the worlds screen; the shop lives apart, in shopScreen.ts.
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

export { applyA11y, applyLook, celebrate } from './look';
