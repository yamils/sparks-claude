import { CATALOG, TOOLBOX_ORDER } from '../core/catalog';
import type { CustomLevel, Goal, LevelData, PartType } from '../core/types';
import { GameView, goalText, partIcon } from '../game';
import { L, T } from '../i18n';
import { chispaSVG } from '../render/mascot';
import { save, store } from '../storage';
import { decodeLevel, encodeLevel, levelLink } from '../share';
import { tx } from './extraText';
import { uic } from './uiIcons';
import { shareOut } from './shareOut';
import { track } from '../achievements';
import { confirmBox, h, icon, modal, toast } from './dom';
import { pager } from './fit';
import { mount, playLevel, setCurrent, topbar, worldsScreen } from './screens';

// The level editor and "my levels" (opened from the last cards of the worlds screen; loaded only when opened).

// ------------------------------------------------------------------ editor
export function myLevelsScreen() {
  const list = h('div', { class: 'mylevels' });
  const levels = store().custom;
  if (!levels.length) list.append(h('div', { class: 'emptybox' }, h('div', { class: 'mascot', html: chispaSVG(90) }), h('p', {}, T('noLevels'))));
  for (const c of [...levels].sort((a, b) => b.updated - a.updated)) {
    list.append(h('div', { class: 'mylevel' },
      h('div', { class: 'mlname' }, c.name),
      h('div', { class: 'mlgoals' }, c.goals.map(goalText).join(' · ') || '—'),
      h('div', { class: 'row' },
        h('button', { class: 'btn small primary', onclick: () => playLevel(customToLevel(c), { custom: c }) }, `▶ ${T('play')}`),
        h('button', { class: 'btn small', onclick: () => editorScreen(c) }, `✏️ ${T('edit')}`),
        h('button', { class: 'btn small', onclick: () => shareLevel(c) }, uic('share'), T('share')),
        h('button', { class: 'btn small danger', 'aria-label': T('delete'), title: T('delete'), onclick: async () => {
          if (await confirmBox(T('confirmDelete'), T('delete'), T('back'))) {
            store().custom = store().custom.filter((x) => x.id !== c.id);
            save();
            myLevelsScreen();
          }
        } }, uic('trash')))));
  }
  mount(h('main', { class: 'screen' },
    topbar(T('myLevels'), () => worldsScreen(), h('div', { class: 'row' },
      h('button', { class: 'btn', onclick: () => importLevel() }, `📋 ${T('importCode')}`),
      h('button', { class: 'btn primary', onclick: () => editorScreen() }, `✨ ${T('newLevel')}`))),
    levels.length ? pager([...list.children] as HTMLElement[], 'mylevels') : list));
}

export function customToLevel(c: CustomLevel): LevelData {
  return {
    id: c.id, world: 0, title: { es: c.name, en: c.name }, intro: { es: '', en: '' }, goals: c.goals,
    parts: c.parts.filter((p) => p.lock !== false), inventory: c.inventory, gravity: c.gravity, air: c.air,
    hint: { es: '', en: '' },
    concept: { title: { es: '', en: '' }, text: { es: '', en: '' }, home: { es: '', en: '' } },
  };
}

/** Sharing a level: a link that opens it straight in the game (through the share sheet, after the
 *  adult gate) or the plain code to paste anywhere. */
function shareLevel(c: CustomLevel) {
  let close = () => {};
  const copy = () => {
    close();
    const code = encodeLevel(c);
    track('shared', 1);
    navigator.clipboard?.writeText(code).then(() => toast(T('copied'), 3500), () => showCode(code));
    if (!navigator.clipboard) showCode(code);
  };
  const link = async () => {
    close();
    if (await shareOut({ title: T('appName'), text: tx('shareLevelText', { name: c.name }), url: levelLink(c) })) track('shared', 1);
  };
  close = modal(h('div', { class: 'confirm' },
    h('p', {}, `🔗 ${c.name}`),
    h('div', { class: 'row end' },
      h('button', { class: 'btn', onclick: copy }, `📋 ${tx('copyCode')}`),
      h('button', { class: 'btn primary', onclick: () => void link() }, uic('share'), tx('shareLink')))));
}

/** A level that arrived in a link (see main.ts): save it and play it, or leave it. */
export function receiveSharedLevel(c: CustomLevel | null) {
  if (!c) { toast(tx('sharedBad'), 4000); return; }
  let close = () => {};
  close = modal(h('div', { class: 'confirm shared-level' },
    h('div', { class: 'mascot', html: chispaSVG(80, 'wow') }),
    h('h3', {}, uic('letter'), tx('sharedTitle')),
    h('p', {}, tx('sharedAsk', { name: c.name })),
    h('div', { class: 'row end' },
      h('button', { class: 'btn ghost', onclick: () => close() }, T('back')),
      h('button', { class: 'btn primary', onclick: () => {
        close();
        store().custom.push(c);
        save();
        track('imported', 1);
        playLevel(customToLevel(c), { custom: c });
      } }, `▶ ${tx('sharedPlay')}`))));
}
function showCode(code: string) {
  const ta = h('textarea', { class: 'code', readonly: true, rows: 5 }, code) as HTMLTextAreaElement;
  modal(h('div', { class: 'confirm' }, h('p', {}, T('copyFallback')), ta));
  setTimeout(() => ta.select(), 50);
}
function importLevel() {
  let close = () => {};
  const ta = h('textarea', { class: 'code', rows: 5, placeholder: 'CHISPA1:…' }) as HTMLTextAreaElement;
  const box = h('div', { class: 'confirm' }, h('p', {}, T('importPrompt')), ta,
    h('div', { class: 'row' },
      h('button', { class: 'btn ghost', onclick: () => close() }, T('back')),
      h('button', { class: 'btn primary', onclick: () => {
        const lv = decodeLevel(ta.value);
        if (!lv) { toast(T('badCode')); return; }
        store().custom.push(lv);
        save();
        close();
        myLevelsScreen();
      } }, T('save'))));
  close = modal(box);
  setTimeout(() => ta.focus(), 50);
}

export function editorScreen(existing?: CustomLevel) {
  const c: CustomLevel = existing
    ? JSON.parse(JSON.stringify(existing))
    : { id: `c${Date.now().toString(36)}`, name: T('untitled'), goals: [{ type: 'inBasket', target: 'ball' }], parts: [], inventory: { plank: 2 }, updated: Date.now() };
  const persist = () => {
    c.updated = Date.now();
    const list = store().custom;
    const i = list.findIndex((x) => x.id === c.id);
    if (i >= 0) list[i] = JSON.parse(JSON.stringify(c)); else list.push(JSON.parse(JSON.stringify(c)));
    save();
  };

  const name = h('input', { class: 'lvname', value: c.name, 'aria-label': T('levelName'), maxlength: 40 }) as HTMLInputElement;
  name.addEventListener('input', () => { c.name = name.value || T('untitled'); });
  const extra = h('div', { class: 'row editor-actions' },
    name,
    h('button', { class: 'btn icon', title: T('goals'), 'aria-label': T('goals'), html: '🎯', onclick: () => goalsPanel() }),
    h('button', { class: 'btn icon', title: T('inventory'), 'aria-label': T('inventory'), html: '🧰', onclick: () => inventoryPanel() }),
    h('button', { class: 'btn', onclick: () => { persist(); toast(T('saved'), 1200); track('created', 1); } }, h('span', { html: icon('save') }), ` ${T('save')}`),
    h('button', { class: 'btn primary', onclick: () => {
      if (!c.goals.length) { toast(T('needGoal')); return; }
      persist();
      const back = () => editorScreen(c);
      playLevel(customToLevel(c), { custom: c, onBack: back, testing: true });
    } }, `▶ ${T('test')}`),
  );

  const lv: LevelData = { ...customToLevel(c), parts: c.parts };
  const g = new GameView({
    mode: 'editor', level: lv, theme: 4, title: '✏️', headerExtra: extra,
    onExit: () => { persist(); myLevelsScreen(); },
    onChange: (parts) => { c.parts = parts; c.gravity = g.gravity; c.air = g.air; },
  });
  mount(g.el);
  setCurrent(g);
  if (!existing) g.say(T('editorHelp'), 9000);

  function goalsPanel() {
    const opts: Goal[] = [
      { type: 'inBasket', target: 'ball' }, { type: 'inBasket', target: 'steelball' }, { type: 'inBasket', target: 'crate' },
      { type: 'inBasket', target: 'balloon' }, { type: 'inBasket' }, { type: 'popBalloons' }, { type: 'lampOn' }, { type: 'dominoes' },
      { type: 'happy', who: 'puppy' }, { type: 'happy', who: 'hamster' }, { type: 'happy', who: 'bird' },
      { type: 'ringBell' }, { type: 'fillBucket' }, { type: 'waterPlant' }, { type: 'fireConfetti' }, { type: 'knockPins' },
      { type: 'reachZone', target: 'ball' }, { type: 'reachZone', target: 'crate' }, { type: 'reachZone', target: 'puppy' }, { type: 'reachZone' },
    ];
    const key = (g: Goal) => JSON.stringify(g);
    const list = h('div', { class: 'goalgrid' });
    const box = h('div', { class: 'panel' }, h('h3', {}, `🎯 ${T('goals')}`), list);
    for (const o of opts) {
      const id = `g-${key(o)}`;
      const cb = h('input', { type: 'checkbox', id, checked: c.goals.some((x) => key(x) === key(o)) }) as HTMLInputElement;
      cb.addEventListener('change', () => {
        c.goals = c.goals.filter((x) => key(x) !== key(o));
        if (cb.checked) c.goals.push(o);
        g.el.querySelector('.goals')!.innerHTML = c.goals.map((x) => `<span class="goal">🎯 ${goalText(x)}</span>`).join('');
      });
      list.append(h('label', { class: 'check', for: id }, cb, ' ', goalText(o)));
    }
    modal(box);
  }

  function inventoryPanel() {
    const box = h('div', { class: 'panel' }, h('h3', {}, uic('toolbox'), T('inventory')));
    const grid = h('div', { class: 'invgrid' });
    for (const t of TOOLBOX_ORDER.filter((t) => t !== 'spark') as PartType[]) {
      const val = h('span', { class: 'inv-n' }, String(c.inventory[t] ?? 0));
      const set = (d: number) => {
        const n = Math.max(0, Math.min(9, (c.inventory[t] ?? 0) + d));
        if (n) c.inventory[t] = n; else delete c.inventory[t];
        val.textContent = String(n);
      };
      grid.append(h('div', { class: 'inv' }, partIcon(t, 44), h('span', { class: 'inv-name' }, L(CATALOG[t].name)),
        h('button', { class: 'btn icon tiny', 'aria-label': '−', html: icon('minus'), onclick: () => set(-1) }), val,
        h('button', { class: 'btn icon tiny', 'aria-label': '+', html: icon('plus'), onclick: () => set(1) })));
    }
    box.append(grid);
    modal(box);
  }
}

