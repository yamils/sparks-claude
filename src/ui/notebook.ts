import { ACHIEVEMENTS, COLORS, COSMETICS, RANKS, checkAchievements, cosmeticUnlocked, rank, xp, type Achievement } from '../achievements';
import { audio } from '../audio';
import { L, T } from '../i18n';
import { LEVELS, WORLDS, levelsOfWorld } from '../levels';
import { BRIEFS } from '../levels/briefs';
import { chispaLook, chispaSVG } from '../render/art';
import { renderPrefs } from '../render/renderer';
import { save, store } from '../storage';
import { h, modal, toast } from './dom';
import { fitPanel, pager } from './fit';
import { SCENES, STORY_ORDER } from '../story';
import { showScene } from './story';
import { speak } from '../voice';

export type NotebookTab = 'experiments' | 'badges' | 'chispa' | 'story';

/**
 * The inventor's notebook: a collection album. Each won level reveals its
 * experiment card; badges show progress; Chispa can be dressed up with rewards.
 */
export function notebookScreen(mount: (el: HTMLElement) => void, back: () => void, tab: NotebookTab = 'experiments') {
  checkAchievements(true);
  const r = rank();
  const header = h('header', { class: 'topbar' },
    h('button', { class: 'btn icon round', 'aria-label': T('back'), html: '‹', onclick: back }),
    h('h2', {}, `📒 ${T('notebook')}`),
    h('div', { class: 'rankchip', title: T('inventorRank') }, `${r.icon} ${L(r.name)}`));
  const tabs = h('nav', { class: 'tabs', role: 'tablist' },
    ...([['experiments', `🧪 ${T('experiments')}`], ['story', `📖 ${T('story')}`], ['badges', `🏆 ${T('badges')}`], ['chispa', `🤖 Chispa`]] as const).map(([id, label]) =>
      h('button', { class: `tab ${tab === id ? 'on' : ''}`, role: 'tab', 'aria-selected': String(tab === id), onclick: () => notebookScreen(mount, back, id) }, label)));
  const body = tab === 'experiments' ? experimentsTab(() => notebookScreen(mount, back, 'experiments')) : tab === 'story' ? storyTab() : tab === 'badges' ? badgesTab() : chispaTab(() => notebookScreen(mount, back, 'chispa'));
  mount(h('main', { class: 'screen notebook' }, header, tabs, body));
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
        ? h('button', { class: `xcard ${isNew ? 'new' : ''} ${s.tried[lv.id] ? 'tried' : ''}`, style: { '--wc': w.color }, onclick: () => openExperiment(lv.id, refresh) },
            isNew ? h('span', { class: 'ribbon' }, T('newBadge')) : null,
            h('span', { class: 'xnum' }, label),
            h('span', { class: 'xicon' }, s.tried[lv.id] ? '✅' : '🧪'),
            h('span', { class: 'xtitle' }, L(lv.concept.title)))
        : h('div', { class: 'xcard locked', title: T('winToReveal', { l: label }) },
            h('span', { class: 'xnum' }, label), h('span', { class: 'xicon' }, '❓'), h('span', { class: 'xtitle' }, T('winToReveal', { l: label }))));
    });
    sections.push(h('section', { class: 'album-sec' }, h('h3', { class: 'album-world' }, `${w.emoji} ${L(w.name)}`), row));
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
    b ? h('div', { class: 'fact' }, h('strong', {}, `🤯 ${T('didYouKnow')} `), L(b.fact)) : null,
    h('div', { class: 'home big' }, h('strong', {}, `🏠 ${T('tryAtHome')}: `), L(lv.concept.home)),
    h('div', { class: 'row end' }, h('button', { class: 'btn ghost', onclick: () => close() }, T('close')), tried));
  close = modal(box, { onClose: refresh });
  speak(`${L(lv.concept.title)}. ${L(lv.concept.text)}`);
}

// ------------------------------------------------------------------ story
function storyTab() {
  const s = store();
  const items = STORY_ORDER.map((id, i) => {
    const sc = SCENES[id];
    const seen = !!s.scenes[id];
    return seen
      ? h('button', { class: 'xcard story-card-btn', style: { '--wc': '#f4a261' }, onclick: () => showScene(id, () => {}, { replay: true }) },
          h('span', { class: 'xnum' }, `${i + 1}`), h('span', { class: 'xicon' }, sc.piece?.icon ?? '📖'), h('span', { class: 'xtitle' }, L(sc.title)))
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
      h('h3', {}, L(r.name)),
      h('div', { class: 'bar wide' }, h('i', { style: { width: `${Math.round(r.frac * 100)}%` } })),
      h('small', {}, r.next ? T('xpToNext', { x: String(x), n: String(r.next.xp), r: L(r.next.name) }) : T('xpMax', { x: String(x) }))),
    h('div', { class: 'rank-steps' }, ...RANKS.map((rk, i) => h('span', { class: i <= r.i ? 'on' : '', title: L(rk.name) }, rk.icon)))));
  const unlocked = ACHIEVEMENTS.filter((a) => s.achievements[a.id]).length;
  wrap.append(h('p', { class: 'album-count' }, T('badgeCount', { a: String(unlocked), b: String(ACHIEVEMENTS.length) })));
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
      !done && !hidden && goal > 1 ? h('div', { class: 'bprog' }, h('span', { class: 'bar' }, h('i', { style: { width: `${(cur / goal) * 100}%` } })), h('small', {}, `${cur}/${goal}`)) : null));
  }
  save();
  wrap.append(pager([...grid.children] as HTMLElement[], 'badge-grid'), h('p', { class: 'fair-note' }, T('fairPlay')));
  return wrap;
}

// ------------------------------------------------------------------ chispa wardrobe
function chispaTab(refresh: () => void) {
  const s = store();
  const preview = h('div', { class: 'wardrobe-preview', html: chispaSVG(170) });
  const section = (kind: 'color' | 'hat', title: string) => {
    const row = h('div', { class: 'wardrobe-row' });
    for (const c of COSMETICS.filter((x) => x.kind === kind)) {
      const ok = cosmeticUnlocked(c);
      const active = kind === 'color' ? s.look.color === c.id : s.look.hat === c.id;
      const need = c.need.rank !== undefined ? `${RANKS[c.need.rank].icon} ${L(RANKS[c.need.rank].name)}` : c.need.ach ? (ACHIEVEMENTS.find((a) => a.id === c.need.ach)!.secret && !s.achievements[c.need.ach] ? T('secretBadge') : L(ACHIEVEMENTS.find((a) => a.id === c.need.ach)!.name)) : '';
      row.append(h('button', {
        class: `wardrobe-item ${active ? 'on' : ''} ${ok ? '' : 'locked'}`,
        title: ok ? L(c.label) : `🔒 ${need}`,
        onclick: () => {
          if (!ok) { toast(`🔒 ${T('unlockWith')} ${need}`); return; }
          if (kind === 'color') s.look.color = c.id; else s.look.hat = c.id;
          applyLook();
          save();
          audio.ui('pick');
          refresh();
        },
      },
        kind === 'color' ? h('span', { class: 'swatch', style: { background: COLORS[c.id] } }) : h('span', { class: 'mini', html: chispaSVG(54, 'happy', { color: COLORS[s.look.color] ?? COLORS.orange, hat: c.id }) }),
        h('span', { class: 'wlabel' }, ok ? L(c.label) : '🔒')));
    }
    return h('section', { class: 'wardrobe-sec' }, h('h3', {}, title), row);
  };
  const w = h('div', { class: 'wardrobe' }, preview, h('div', {}, section('color', T('colors')), section('hat', T('accessories')), h('p', { class: 'fair-note' }, T('wardrobeNote'))));
  fitPanel(w, { margin: 4 });
  return h('div', { class: 'fit-host' }, w);
}

/** applies the player's accessibility preferences to the whole app */
export function applyA11y() {
  const a = store().a11y;
  document.body.classList.toggle('a11y-big', a.big);
  document.body.classList.toggle('a11y-calm', a.calm);
  document.body.classList.toggle('a11y-cb', a.colorblind);
  renderPrefs.calm = a.calm || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  renderPrefs.colorblind = a.colorblind;
}

export function applyLook() {
  applyA11y();
  const s = store();
  chispaLook.color = COLORS[s.look.color] ?? COLORS.orange;
  chispaLook.hat = s.look.hat;
}

/** Celebratory popup used anywhere a badge unlocks. */
export function celebrate(list: Achievement[]) {
  for (const a of list) {
    audio.fx({ kind: 'spark', x: 0, y: 0 });
    toast(`🏆 ${T('badgeUnlocked')}: ${a.icon} ${L(a.name)}`, 3500);
  }
}
