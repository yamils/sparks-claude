import { audio } from '../audio';
import { CATALOG, TOOLBOX_ORDER } from '../core/catalog';
import type { CustomLevel, Goal, LevelData, PartType } from '../core/types';
import { GameView, goalText, partIcon } from '../game';
import { L, NOUN, T, getLang, setLang } from '../i18n';
import { LEVELS, WORLDS, levelsOfWorld } from '../levels';
import { chispaSVG } from '../render/art';
import { resetProgress, save, setStars, store } from '../storage';
import { decodeLevel, encodeLevel } from '../share';
import { confirmBox, h, icon, modal, toast } from './dom';

const app = () => document.getElementById('app')!;
let current: GameView | null = null;

function mount(el: HTMLElement) {
  current?.destroy();
  current = null;
  const root = app();
  root.innerHTML = '';
  root.append(el);
}

const starsRow = (n: number, of = 3) =>
  h('span', { class: 'stars', 'aria-label': `${n}/${of}` }, ...Array.from({ length: of }, (_, i) => h('span', { class: `st ${i < n ? 'on' : ''}`, html: icon('star') })));

export function worldStars(w: number) {
  return levelsOfWorld(w).reduce((a, l) => a + (store().stars[l.id] ?? 0), 0);
}
function worldUnlocked(w: number) {
  if (w === 1) return true;
  return levelsOfWorld(w - 1).every((l) => (store().stars[l.id] ?? 0) > 0);
}
function levelUnlocked(lv: LevelData) {
  const list = levelsOfWorld(lv.world);
  const i = list.indexOf(lv);
  return worldUnlocked(lv.world) && (i === 0 || (store().stars[list[i - 1].id] ?? 0) > 0);
}

// ------------------------------------------------------------------ title
export function titleScreen() {
  const el = h('main', { class: 'screen title' },
    h('div', { class: 'title-hero' },
      h('div', { class: 'mascot big', html: chispaSVG(150) }),
      h('h1', {}, T('appName')),
      h('p', { class: 'tagline' }, T('tagline'))),
    h('nav', { class: 'menu' },
      h('button', { class: 'btn big primary', onclick: () => worldsScreen() }, `▶  ${T('play')}`),
      h('button', { class: 'btn big', onclick: () => sandboxScreen() }, `🛠️  ${T('sandbox')}`),
      h('button', { class: 'btn big', onclick: () => myLevelsScreen() }, `✏️  ${T('editor')}`)),
    h('div', { class: 'title-foot' },
      h('button', { class: 'btn ghost', onclick: () => settingsModal() }, `⚙️ ${T('settings')}`),
      h('button', { class: 'btn ghost', onclick: () => familiesModal() }, `👪 ${T('families')}`)),
  );
  mount(el);
}

// ------------------------------------------------------------------ worlds
export function worldsScreen() {
  const total = LEVELS.length * 3;
  const got = LEVELS.reduce((a, l) => a + (store().stars[l.id] ?? 0), 0);
  const grid = h('div', { class: 'worlds' });
  for (const w of WORLDS) {
    const open = worldUnlocked(w.n);
    const card = h('button', { class: `world ${open ? '' : 'locked'}`, style: { '--wc': w.color }, onclick: () => (open ? levelsScreen(w.n) : toast(T('locked'))) },
      h('div', { class: 'wemoji' }, open ? w.emoji : '🔒'),
      h('div', { class: 'wnum' }, `${T('world')} ${w.n}`),
      h('div', { class: 'wname' }, L(w.name)),
      h('div', { class: 'wtopic' }, L(w.topic)),
      h('div', { class: 'wstars' }, h('span', { html: icon('star') }), ` ${worldStars(w.n)} / ${levelsOfWorld(w.n).length * 3}`));
    grid.append(card);
  }
  mount(h('main', { class: 'screen' },
    topbar(T('play'), () => titleScreen(), h('div', { class: 'pill' }, h('span', { html: icon('star') }), ` ${got} / ${total}`)),
    grid));
}

function topbar(title: string, back: () => void, right?: HTMLElement) {
  return h('header', { class: 'topbar' },
    h('button', { class: 'btn icon round', 'aria-label': T('back'), html: icon('back'), onclick: back }),
    h('h2', {}, title),
    right ?? h('span', {}));
}

export function levelsScreen(w: number) {
  const world = WORLDS[w - 1];
  const grid = h('div', { class: 'levels' });
  levelsOfWorld(w).forEach((lv, i) => {
    const open = levelUnlocked(lv);
    grid.append(h('button', { class: `lvl ${open ? '' : 'locked'}`, style: { '--wc': world.color }, onclick: () => (open ? playLevel(lv) : toast(T('locked'))) },
      h('div', { class: 'lnum' }, open ? String(i + 1) : '🔒'),
      h('div', { class: 'lname' }, L(lv.title)),
      starsRow(store().stars[lv.id] ?? 0)));
  });
  mount(h('main', { class: 'screen', style: { '--wc': world.color } },
    topbar(`${world.emoji} ${L(world.name)}`, () => worldsScreen()),
    h('p', { class: 'wsub' }, L(world.topic)),
    grid));
}

// ------------------------------------------------------------------ play
export function playLevel(lv: LevelData, opts: { custom?: CustomLevel; onBack?: () => void; testing?: boolean } = {}) {
  const draftKey = opts.custom ? `c:${opts.custom.id}` : lv.id;
  const draft = opts.testing ? [] : (store().drafts[draftKey] as any[] | undefined);
  const back = opts.onBack ?? (() => (opts.custom ? myLevelsScreen() : levelsScreen(lv.world)));
  const g = new GameView({
    mode: 'puzzle', level: lv, theme: opts.custom ? 4 : lv.world - 1, draft,
    title: opts.custom ? opts.custom.name : `${lv.world}-${levelsOfWorld(lv.world).indexOf(lv) + 1} · ${L(lv.title)}`,
    onExit: back,
    onChange: (mine) => { if (!opts.testing) { store().drafts[draftKey] = mine; save(); } },
    onWin: (stars) => {
      if (!opts.custom) setStars(lv.id, stars);
      winModal(lv, stars, g, opts.custom ? null : nextLevel(lv), back, !!opts.testing);
    },
  });
  mount(g.el);
  current = g;
  if (import.meta.env.DEV) (window as any).__game = g;
}

function nextLevel(lv: LevelData): LevelData | null {
  const i = LEVELS.indexOf(lv);
  return LEVELS[i + 1] ?? null;
}

function winModal(lv: LevelData, stars: number, g: GameView, next: LevelData | null, back: () => void, testing: boolean) {
  let close = () => {};
  const box = h('div', { class: 'win' },
    h('div', { class: 'win-head' },
      h('div', { class: 'mascot', html: chispaSVG(90, 'wow') }),
      h('div', {},
        h('h2', {}, testing ? T('testPassed') : T('winTitle')),
        starsRow(stars))),
    lv.concept && L(lv.concept.title) ? h('section', { class: 'concept' },
      h('h3', {}, `💡 ${T('whatHappened')} ${L(lv.concept.title)}`),
      h('p', {}, L(lv.concept.text)),
      h('div', { class: 'home' }, h('strong', {}, `🏠 ${T('tryAtHome')}: `), L(lv.concept.home))) : null,
    h('div', { class: 'row' },
      h('button', { class: 'btn ghost', onclick: () => { close(); back(); } }, testing ? T('back') : T('levels')),
      h('button', { class: 'btn', onclick: () => { close(); g.replay(); } }, `🔁 ${T('watchAgain')}`),
      next && !testing ? h('button', { class: 'btn primary', onclick: () => { close(); levelUnlockedOrWorlds(next); } }, `${T('next')} ▶`) : null),
  );
  close = modal(box, { dismissable: false });
}

function levelUnlockedOrWorlds(lv: LevelData) {
  if (levelUnlocked(lv)) playLevel(lv); else worldsScreen();
}

// ------------------------------------------------------------------ sandbox
export function sandboxScreen() {
  const lv: LevelData = {
    id: 'sandbox', world: 0, title: { es: 'Taller libre', en: 'Free workshop' }, intro: { es: '', en: '' },
    goals: [], parts: (store().drafts['sandbox'] as any[]) ?? [], inventory: {}, hint: { es: '', en: '' },
    concept: { title: { es: '', en: '' }, text: { es: '', en: '' }, home: { es: '', en: '' } },
  };
  const g = new GameView({
    mode: 'sandbox', level: lv, theme: 4, title: `🛠️ ${T('sandbox')}`,
    onExit: () => titleScreen(),
    onChange: (parts) => { store().drafts['sandbox'] = parts; save(); },
  });
  mount(g.el);
  current = g;
  if (!lv.parts.length) g.say(T('tapToPlace'), 4000);
}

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
        h('button', { class: 'btn small', onclick: () => shareLevel(c) }, `🔗 ${T('share')}`),
        h('button', { class: 'btn small danger', onclick: async () => {
          if (await confirmBox(T('confirmDelete'), T('delete'), T('back'))) {
            store().custom = store().custom.filter((x) => x.id !== c.id);
            save();
            myLevelsScreen();
          }
        } }, '🗑'))));
  }
  mount(h('main', { class: 'screen' },
    topbar(T('myLevels'), () => titleScreen(), h('div', { class: 'row' },
      h('button', { class: 'btn', onclick: () => importLevel() }, `📋 ${T('importCode')}`),
      h('button', { class: 'btn primary', onclick: () => editorScreen() }, `✨ ${T('newLevel')}`))),
    list));
}

export function customToLevel(c: CustomLevel): LevelData {
  return {
    id: c.id, world: 0, title: { es: c.name, en: c.name }, intro: { es: '', en: '' }, goals: c.goals,
    parts: c.parts.filter((p) => p.lock !== false), inventory: c.inventory, gravity: c.gravity,
    hint: { es: '', en: '' },
    concept: { title: { es: '', en: '' }, text: { es: '', en: '' }, home: { es: '', en: '' } },
  };
}

function shareLevel(c: CustomLevel) {
  const code = encodeLevel(c);
  navigator.clipboard?.writeText(code).then(() => toast(T('copied'), 3500), () => showCode(code));
  if (!navigator.clipboard) showCode(code);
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
    h('button', { class: 'btn', onclick: () => { persist(); toast(T('saved'), 1200); } }, h('span', { html: icon('save') }), ` ${T('save')}`),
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
    onChange: (parts) => { c.parts = parts; c.gravity = g.gravity; },
  });
  mount(g.el);
  current = g;
  if (!existing) g.say(T('editorHelp'), 9000);

  function goalsPanel() {
    const opts: Goal[] = [
      { type: 'inBasket', target: 'ball' }, { type: 'inBasket', target: 'steelball' }, { type: 'inBasket', target: 'crate' },
      { type: 'inBasket', target: 'balloon' }, { type: 'inBasket' }, { type: 'popBalloons' }, { type: 'lampOn' }, { type: 'dominoes' },
    ];
    const key = (g: Goal) => JSON.stringify(g);
    const box = h('div', { class: 'panel' }, h('h3', {}, `🎯 ${T('goals')}`));
    for (const o of opts) {
      const id = `g-${key(o)}`;
      const cb = h('input', { type: 'checkbox', id, checked: c.goals.some((x) => key(x) === key(o)) }) as HTMLInputElement;
      cb.addEventListener('change', () => {
        c.goals = c.goals.filter((x) => key(x) !== key(o));
        if (cb.checked) c.goals.push(o);
        g.el.querySelector('.goals')!.innerHTML = c.goals.map((x) => `<span class="goal">🎯 ${goalText(x)}</span>`).join('');
      });
      box.append(h('label', { class: 'check', for: id }, cb, ' ', goalText(o)));
    }
    modal(box);
  }

  function inventoryPanel() {
    const box = h('div', { class: 'panel' }, h('h3', {}, `🧰 ${T('inventory')}`));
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

// ------------------------------------------------------------------ settings
export function settingsModal() {
  const s = store();
  let close = () => {};
  const seg = (label: string, opts: [string, string][], val: string, onPick: (v: string) => void) => {
    const row = h('div', { class: 'seg' });
    for (const [v, txt] of opts) {
      row.append(h('button', { class: `btn small ${v === val ? 'primary' : ''}`, onclick: () => { onPick(v); close(); settingsModal(); } }, txt));
    }
    return h('div', { class: 'setting' }, h('span', {}, label), row);
  };
  const box = h('div', { class: 'panel' },
    h('h3', {}, `⚙️ ${T('settings')}`),
    seg(T('language'), [['es', 'Español'], ['en', 'English']], getLang(), (v) => { s.lang = v as any; setLang(s.lang); save(); rerender(); }),
    seg(T('sound'), [['1', T('on')], ['0', T('off')]], s.sound ? '1' : '0', (v) => { s.sound = v === '1'; audio.soundOn = s.sound; save(); }),
    seg(T('music'), [['1', T('on')], ['0', T('off')]], s.music ? '1' : '0', (v) => { s.music = v === '1'; audio.unlock(); audio.setMusic(s.music); save(); }),
    h('div', { class: 'setting' }, h('span', {}, ''), h('button', { class: 'btn small danger', onclick: async () => {
      close();
      if (await confirmBox(T('confirmReset'), T('resetProgress'), T('back'))) { resetProgress(); rerender(); }
    } }, T('resetProgress'))),
  );
  close = modal(box);
}

function rerender() {
  const scr = app().querySelector('.screen.title');
  if (scr) titleScreen(); else if (!current) worldsScreen();
}

export function familiesModal() {
  const es = getLang() === 'es';
  const box = h('div', { class: 'panel families' },
    h('h3', {}, `👪 ${T('families')}`),
    h('p', {}, es
      ? 'El Taller de Chispa es un juego de inventos: cada nivel es un problema que se resuelve armando una máquina con piezas de la vida diaria. Está pensado para chicos de 7 a 12 años, idealmente jugando junto a un adulto.'
      : 'Spark’s Workshop is an inventing game: each level is a problem solved by building a machine from everyday parts. It’s designed for kids aged 7 to 12, ideally playing alongside an adult.'),
    h('h4', {}, es ? '¿Qué se aprende?' : 'What do kids learn?'),
    h('ul', {}, ...WORLDS.map((w) => h('li', {}, h('strong', {}, `${w.emoji} ${L(w.name)}: `), L(w.topic)))),
    h('p', {}, es
      ? 'Al terminar cada nivel aparece una explicación corta y un experimento para hacer en casa. Herramientas como la cámara lenta y el rastro ayudan a observar el movimiento, como en un laboratorio.'
      : 'After each level there’s a short explanation and an experiment to try at home. Tools like slow motion and trails help kids observe motion, like in a lab.'),
    h('h4', {}, es ? 'Ideas para jugar juntos' : 'Ideas for playing together'),
    h('ul', {},
      h('li', {}, es ? 'Antes de apretar “¡Arrancar!”, pregunten: ¿qué creés que va a pasar? (predecir es la base del método científico).' : 'Before pressing “Go!”, ask: what do you think will happen? (predicting is the heart of the scientific method).'),
      h('li', {}, es ? 'Si no sale, no es un error: es un experimento. ¿Qué cambiamos?' : 'If it fails, it’s not a mistake, it’s an experiment. What should we change?'),
      h('li', {}, es ? 'En el Taller libre prueben cambiar la gravedad a la de la Luna o Júpiter.' : 'In the Free workshop, try switching gravity to the Moon’s or Jupiter’s.')),
    h('h4', {}, es ? 'Privacidad' : 'Privacy'),
    h('p', {}, es
      ? 'Sin publicidad, sin compras dentro del juego, sin cuentas y sin recolección de datos. Todo el progreso se guarda solo en este dispositivo.'
      : 'No ads, no in-app purchases, no accounts and no data collection. All progress is stored only on this device.'),
  );
  modal(box);
}

export { NOUN };
