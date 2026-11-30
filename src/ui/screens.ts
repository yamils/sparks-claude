import { audio } from '../audio';
import { CATALOG, TOOLBOX_ORDER } from '../core/catalog';
import { Simulation } from '../core/simulation';
import type { CustomLevel, Goal, LevelData, PartType } from '../core/types';
import { GameView, goalText, partIcon } from '../game';
import { L, NOUN, T, getLang, setLang } from '../i18n';
import { LEVELS, WORLDS, levelsOfWorld } from '../levels';
import { BRIEFS } from '../levels/briefs';
import { TUTORIAL, TUTORIAL_STEPS } from '../levels/tutorial';
import { chispaSVG } from '../render/art';
import { canFullscreen, canInstall, install, isFullscreen, toggleFullscreen } from './device';
import { adultGate, openExternal } from './gate';
import type { ChispaMood } from '../render/characters';
import { Renderer } from '../render/renderer';
import { chispa, personalize } from '../chispa';
import { createPlayer, deletePlayer, freshStart, isExpert, keepProgress, listPlayers, needsFreshStartOffer, playerName, resetProgress, save, setStars, store, switchPlayer } from '../storage';
import { decodeLevel, encodeLevel } from '../share';
import { TitleDemo } from './titleDemo';
import { showScene, showScenes } from './story';
import { CLOCK_PIECES, PIECES, SCENES } from '../story';
import { speak, stopSpeaking, voiceAvailable } from '../voice';
import { buzz, canVibrate } from '../haptics';
import { checkAchievements, rank, track, unseenCount, type Achievement } from '../achievements';
import { applyLook, notebookScreen, type NotebookTab } from './notebook';
import { COLORS, SHOP, earned, isAvailable, isOwned, wallet } from '../shop';
import { confirmBox, h, icon, modal, toast } from './dom';
import { fitPanel, pager } from './fit';

const app = () => document.getElementById('app')!;
let current: GameView | null = null;
let demo: TitleDemo | null = null;

function mount(el: HTMLElement) {
  stopSpeaking();
  current?.destroy();
  current = null;
  demo?.destroy();
  demo = null;
  const root = app();
  root.innerHTML = '';
  root.append(el);
}

const starsRow = (n: number, of = 3) =>
  h('span', { class: 'stars', 'aria-label': `${n}/${of}` }, ...Array.from({ length: of }, (_, i) => h('span', { class: `st ${i < n ? 'on' : ''}`, html: icon('star') })));

const gearsRow = (n: number) =>
  h('span', { class: 'gears', title: T('difficulty'), 'aria-label': `${T('difficulty')}: ${n}/5` }, ...Array.from({ length: 5 }, (_, i) => h('span', { class: i < n ? 'on' : '' }, '⚙')));

export function worldStars(w: number) {
  return levelsOfWorld(w).reduce((a, l) => a + (store().stars[l.id] ?? 0), 0);
}
const done = (lv: LevelData) => (store().stars[lv.id] ?? 0) > 0;
function worldUnlocked(w: number) {
  if (!store().tutorialDone) return false;
  if (w === 1 || isExpert()) return true;
  // a world stays open once the player has been there (new extra levels never lock progress)
  if (levelsOfWorld(w).some(done) || store().scenes[`w${w}-in`]) return true;
  return levelsOfWorld(w - 1).every(done);
}
function levelUnlocked(lv: LevelData) {
  if (isExpert()) return true;
  const list = levelsOfWorld(lv.world);
  const i = list.indexOf(lv);
  return worldUnlocked(lv.world) && (i === 0 || done(list[i - 1]));
}
export const levelLabel = (lv: LevelData) => `${lv.world}-${levelsOfWorld(lv.world).indexOf(lv) + 1}`;
/** the first unfinished level, for the "Continue" button */
function nextToPlay(): LevelData | null {
  if (!store().tutorialDone) return TUTORIAL;
  return LEVELS.find((l) => !done(l) && levelUnlocked(l)) ?? null;
}

export function playTutorial() {
  playLevel(TUTORIAL, { tutorial: true });
}

/** Tapping a level already won: replay from scratch or keep the saved machine. */
function openLevel(lv: LevelData) {
  const hasDraft = ((store().drafts[lv.id] as unknown[] | undefined) ?? []).length > 0;
  if (!done(lv) || !hasDraft) return playLevel(lv);
  let close = () => {};
  const box = h('div', { class: 'panel replay' },
    h('h3', {}, `${levelLabel(lv)} · ${L(lv.title)}`),
    h('p', {}, `🏆 ${T('replayTitle')}`, ' ', starsRow(store().stars[lv.id] ?? 0)),
    h('div', { class: 'row end' },
      h('button', { class: 'btn', onclick: () => { close(); playLevel(lv); } }, `🛠️ ${T('replayKeep')}`),
      h('button', { class: 'btn primary', onclick: () => { close(); store().drafts[lv.id] = []; save(); playLevel(lv); } }, `🔁 ${T('replayFresh')}`)));
  close = modal(box);
}

// ------------------------------------------------------------------ thumbnails
const thumbCache = new Map<string, string>();
/** Renders a small picture of a level (what the kid will see) for menus. */
export function levelThumb(lv: LevelData, w = 240): HTMLImageElement {
  const key = `${lv.id}:${w}`;
  const img = h('img', { class: 'thumb', alt: '', width: w, height: Math.round(w / 1.6) }) as HTMLImageElement;
  const cached = thumbCache.get(key);
  if (cached) { img.src = cached; return img; }
  requestAnimationFrame(() => {
    const cv = document.createElement('canvas');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = w * dpr; cv.height = Math.round((w / 1.6) * dpr);
    const r = new Renderer(cv, WORLDS.find((x) => x.n === lv.world)?.theme ?? 0);
    r.dpr = dpr; r.scale = w / 1280; r.ox = 0; r.oy = 0;
    const sim = new Simulation({ parts: lv.parts, goals: lv.goals, gravity: lv.gravity, air: lv.air });
    r.draw(sim, 0, { thumb: true }, false);
    const url = cv.toDataURL('image/png');
    thumbCache.set(key, url);
    img.src = url;
  });
  return img;
}

// ------------------------------------------------------------------ onboarding
/** First run: Chispa introduces itself, asks the name and how the player wants to play. */
export function onboardingScreen(step = 1) {
  const s = store();
  if (step === 1) {
    const input = h('input', { class: 'nameinput', maxlength: 18, value: s.profile.name, placeholder: T('namePlaceholder'), 'aria-label': T('yourName'), autocomplete: 'off', autocapitalize: 'words', enterkeyhint: 'next' }) as HTMLInputElement;
    const go = () => { s.profile.name = input.value.trim().slice(0, 18); save(); finishOnboarding(); };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    const el = h('main', { class: 'screen onboard' },
      h('div', { class: 'lang-switch' },
        ...(['es', 'en'] as const).map((l) => h('button', { class: `btn small ${getLang() === l ? 'primary' : 'ghost'}`, onclick: () => { s.lang = l; setLang(l); save(); onboardingScreen(1); } }, l === 'es' ? 'Español' : 'English'))),
      h('div', { class: 'ob-card' },
        h('div', { class: 'mascot big', html: chispaSVG(140) }),
        h('div', { class: 'speech' }, h('p', {}, T('obHello')), h('p', { class: 'big' }, T('obAskName'))),
        input,
        getLang() === 'es' ? h('div', { class: 'seg gender', role: 'radiogroup', 'aria-label': T('howCallYou') },
          ...(['o', 'a'] as const).map((g) => h('button', { class: `btn small ${s.profile.g === g ? 'primary' : ''}`, role: 'radio', 'aria-checked': String(s.profile.g === g), onclick: () => { s.profile.name = input.value.trim().slice(0, 18); s.profile.g = g; save(); onboardingScreen(1); } }, g === 'o' ? `🔧 ${T('iAmO')}` : `🔧 ${T('iAmA')}`))) : null,
        h('p', { class: 'privacy' }, `🔒 ${T('namePrivacy')}`),
        h('div', { class: 'row center' },
          h('button', { class: 'btn ghost', onclick: () => { s.profile.name = ''; save(); finishOnboarding(); } }, T('skipName')),
          h('button', { class: 'btn big primary', onclick: go }, `${T('next')} ▶`))));
    mount(el);
    fitPanel(el.querySelector('.ob-card') as HTMLElement);
    setTimeout(() => input.focus(), 100);
    return;
  }
  const pick = (mode: 'explorer' | 'expert') => {
    s.profile.mode = mode;
    s.profile.onboarded = true;
    save();
    audio.ui('pick');
    if (mode === 'explorer') playLevel(LEVELS[0]); else worldsScreen();
  };
  const el = h('main', { class: 'screen onboard' },
    h('div', { class: 'ob-card wide' },
      h('div', { class: 'speech-row' },
        h('div', { class: 'mascot', html: chispaSVG(100) }),
        h('div', { class: 'speech' }, h('p', { class: 'big' }, personalize(T('obNice'))), h('p', {}, T('obHowPlay')))),
      h('div', { class: 'modes' },
        h('button', { class: 'mode-card', onclick: () => pick('explorer') },
          h('div', { class: 'mode-emoji' }, '🧭'),
          h('h3', {}, T('modeExplorer')),
          h('p', {}, T('modeExplorerDesc')),
          h('span', { class: 'mode-tag' }, T('modeExplorerFor'))),
        h('button', { class: 'mode-card expert', onclick: () => pick('expert') },
          h('div', { class: 'mode-emoji' }, '🚀'),
          h('h3', {}, T('modeExpert')),
          h('p', {}, T('modeExpertDesc')),
          h('span', { class: 'mode-tag' }, T('modeExpertFor')))),
      h('p', { class: 'privacy' }, T('modeChangeLater')),
      h('button', { class: 'btn ghost', onclick: () => onboardingScreen(1) }, `◀ ${T('back')}`)));
  mount(el);
  fitPanel(el.querySelector('.ob-card') as HTMLElement);
}

// ------------------------------------------------------------------ title
/** After the name: straight to the guided tutorial (the fast track is paused for now). */
function finishOnboarding() {
  const s = store();
  s.profile.mode = 'explorer';
  s.profile.onboarded = true;
  save();
  playTutorial();
}

/** Re-applies the current player's preferences after switching profiles. */
function enterPlayer() {
  const s = store();
  setLang(s.lang);
  audio.soundOn = s.sound;
  audio.setMusic(s.music);
  applyLook();
  titleScreen();
}

export function playersModal() {
  let close = () => {};
  const list = h('div', { class: 'players' });
  for (const pl of listPlayers()) {
    list.append(h('div', { class: `player ${pl.current ? 'on' : ''}` },
      h('button', { class: 'player-pick', onclick: () => { close(); switchPlayer(pl.id); enterPlayer(); } },
        h('span', { class: 'pmascot', html: chispaSVG(52, 'happy', { color: COLORS[pl.look.color] ?? COLORS.orange, hat: pl.look.hat }) }),
        h('span', { class: 'pname' }, pl.name || T('noName')),
        h('span', { class: 'pstars' }, `⭐ ${pl.stars}`),
        pl.current ? h('span', { class: 'pnow' }, T('playingNow')) : null),
      listPlayers().length > 1 ? h('button', { class: 'btn icon tiny danger', 'aria-label': T('delete'), title: T('delete'), html: icon('trash'), onclick: async () => {
        close();
        if (await confirmBox(T('confirmDeletePlayer', { n: pl.name || T('noName') }), T('delete'), T('back'))) { deletePlayer(pl.id); enterPlayer(); }
        else playersModal();
      } }) : null));
  }
  const box = h('div', { class: 'panel' },
    h('h3', {}, `👥 ${T('whoPlays')}`),
    list,
    h('div', { class: 'row end' }, h('button', { class: 'btn primary', onclick: () => { close(); createPlayer(); onboardingScreen(1); } }, `➕ ${T('newPlayer')}`)));
  close = modal(box);
}

/** the Great Invention piece (or Great Clock piece) a world hides */
const pieceOf = (w: number) => PIECES[w] ?? CLOCK_PIECES[w];
const worldComplete = (w: number) => levelsOfWorld(w).every(done) || !!store().scenes[`w${w}-out`];
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Shop items that became affordable since the shop was last opened from the title (red dot). */
const affordable = () => SHOP.filter((it) => !isOwned(it) && isAvailable(it) && it.price <= wallet());
const newAffordable = () => affordable().filter((it) => !store().seen[`shop:${it.key}`]);
function openShop() {
  for (const it of affordable()) store().seen[`shop:${it.key}`] = true;
  save();
  notebookScreen(mount, () => titleScreen(), 'chispa');
}

/** What Chispa says on the title screen, most useful first: tapping Chispa goes to the next one. */
function hostLines(next: LevelData | null): string[] {
  const s = store();
  if (!s.tutorialDone) return [chispa('hostTutorial'), chispa('hostTap')];
  const out: string[] = [];
  let later = '';
  if (!next) out.push(chispa('hostAllDone'));
  else {
    const left = levelsOfWorld(next.world).filter((l) => !done(l)).length;
    const pc = pieceOf(next.world);
    const world = WORLDS.find((x) => x.n === next.world);
    const line = pc
      ? chispa(left === 1 ? 'hostPieceOne' : 'hostPieceMany', { k: left, piece: L(pc.name) })
      : chispa(left === 1 ? 'hostWorldOne' : 'hostWorldMany', { k: left, world: lowerFirst(L(world?.name)) });
    if (left <= 3) out.push(line); else later = line;
  }
  const un = unseenCount();
  if (un) out.push(chispa(un === 1 ? 'hostNotebookOne' : 'hostNotebookMany', { k: un }));
  const buy = newAffordable().sort((a, b) => b.price - a.price)[0];
  if (buy) out.push(chispa('hostShop', { item: L(buy.label) }));
  if (later) out.push(later);
  const homeLv = LEVELS.filter((l) => done(l) && !s.tried[l.id]);
  if (homeLv.length) {
    const lv = homeLv[Math.floor(Math.random() * homeLv.length)];
    const txt = L(lv.concept.home);
    out.push(txt.length <= 120 ? chispa('hostHome', { home: txt }) : chispa('hostHomeShort', { home: lowerFirst(L(lv.concept.title)) }));
  }
  out.push(chispa('hello'));
  return out;
}
let hostTurn = 0;

/** The big "Continue" card: the next level's picture, where it is and its stars. */
function heroCard(next: LevelData | null) {
  const art = (lv: LevelData) => h('span', { class: 'hero-art' }, levelThumb(lv, 260), h('span', { class: 'hero-play', html: icon('play') }));
  if (next === TUTORIAL) {
    return h('button', { class: 'hero tutorial', onclick: () => playTutorial(), 'aria-label': `${T('play')}: ${T('tutorial')}` },
      art(TUTORIAL),
      h('span', { class: 'hero-body' },
        h('span', { class: 'hero-kicker' }, `🎓 ${T('tutorial')}`),
        h('span', { class: 'hero-title' }, T('play')),
        h('span', { class: 'hero-level' }, T('heroTutorial'))));
  }
  if (!next) {
    return h('button', { class: 'hero', onclick: () => worldsScreen(), 'aria-label': T('worlds') },
      art(LEVELS[LEVELS.length - 1]),
      h('span', { class: 'hero-body' },
        h('span', { class: 'hero-kicker' }, `🏆 ${T('allDone')}`),
        h('span', { class: 'hero-title' }, T('worlds')),
        h('span', { class: 'hero-level' }, T('allDoneSub'))));
  }
  const w = WORLDS.find((x) => x.n === next.world);
  return h('button', { class: 'hero', style: { '--wc': w?.color ?? '#7bc96f' }, onclick: () => playLevel(next), 'aria-label': `${T('continue')}: ${levelLabel(next)} ${L(next.title)}` },
    art(next),
    h('span', { class: 'hero-body' },
      h('span', { class: 'hero-kicker' }, `${w?.emoji ?? ''} ${L(w?.name)}`),
      h('span', { class: 'hero-title' }, T('continue')),
      h('span', { class: 'hero-level' }, `${levelLabel(next)} · ${L(next.title)}`),
      starsRow(store().stars[next.id] ?? 0)));
}

/** Great Invention pieces (and the Great Clock's once the lab is done) plus the star wallet. */
function progressStrip() {
  const r = rank();
  const piece = (w: string, pc: { icon: string; name: { es: string; en: string } }) => {
    const on = worldComplete(+w);
    return h('span', { class: `gi ${on ? 'on' : ''}`, title: L(pc.name), role: 'img', 'aria-label': `${L(pc.name)}${on ? ' ✓' : ''}` }, pc.icon);
  };
  const clock = worldComplete(7);
  const inventionDone = Object.keys(PIECES).every((w) => worldComplete(+w));
  return h('div', { class: 'home-progress', role: 'group', 'aria-label': T('yourProgress') },
    // once the second arc starts, the finished Great Invention folds into one badge to make room
    clock && inventionDone
      ? h('span', { class: 'hp-set', title: T('greatInvention') }, h('span', { class: 'gi on all', role: 'img', 'aria-label': `${T('greatInvention')} ✓` }, '🔧', h('b', { 'aria-hidden': 'true' }, '✓')))
      : h('span', { class: 'hp-set', title: T('greatInvention') }, ...Object.entries(PIECES).map(([w, pc]) => piece(w, pc))),
    clock ? h('span', { class: 'hp-set clock', title: T('greatClock') }, h('span', { class: 'hp-sep', 'aria-hidden': 'true' }, '🕰️'), ...Object.entries(CLOCK_PIECES).map(([w, pc]) => piece(w, pc))) : null,
    h('span', { class: 'hp-wallet', title: T('starsToSpend'), 'aria-label': `${T('starsToSpend')}: ${wallet()}` }, h('span', { html: icon('star') }), ` ${wallet()}`),
    h('span', { class: 'hp-rank', title: L(r.name), 'aria-label': L(r.name) }, r.icon));
}

export function titleScreen() {
  if (!store().profile.onboarded) return onboardingScreen(1);
  const next = nextToPlay();
  const name = playerName();
  checkAchievements(true);
  const unseen = unseenCount();
  const shopNew = newAffordable().length > 0;
  const canvas = h('canvas', { class: 'title-demo', 'aria-hidden': 'true' }) as HTMLCanvasElement;
  const sparkles = h('div', { class: 'sparkles', 'aria-hidden': 'true' },
    ...Array.from({ length: 10 }, (_, i) => h('span', { style: { left: `${45 + ((i * 71) % 55)}%`, animationDelay: `${(i * 0.7) % 6}s`, animationDuration: `${6 + (i % 4)}s` } })));
  const tile = (emoji: string, label: string, onclick: () => void, dot?: HTMLElement | null) =>
    h('button', { class: 'tile', onclick, 'aria-label': label }, h('span', { class: 'tile-ic', 'aria-hidden': 'true' }, emoji), h('span', { class: 'tile-lb' }, label), dot ?? null);

  // Chispa, the host: a line picked from the player's state; tapping changes mood and line
  const lines = hostLines(next);
  let li = hostTurn++ % lines.length;
  const moods: ChispaMood[] = ['wow', 'wink', 'happy', 'think'];
  let mi = 0;
  const say = h('p', { class: 'host-say', 'aria-live': 'polite' }, lines[li]);
  const body = h('span', { class: 'host-body', html: chispaSVG(150, 'happy') });
  const host = h('button', { class: 'host-chispa', 'aria-label': T('tapChispa'), onclick: () => {
    li = (li + 1) % (lines.length + 1);
    const line = li === lines.length ? chispa('hostTap') : lines[li];
    say.textContent = line;
    body.innerHTML = chispaSVG(150, moods[mi++ % moods.length]);
    body.classList.remove('squash'); void body.offsetWidth; body.classList.add('squash');
    audio.fx({ kind: 'boing', x: 0, y: 0 });
    speak(line);
  } }, body);
  const hint = h('div', { class: 'demo-hint', 'aria-hidden': 'true' }, `👆 ${T('tapToTry')}`);
  canvas.addEventListener('pointerdown', () => { audio.unlock(); demo?.restart(); hint.classList.add('gone'); });

  const el = h('main', { class: 'screen home' },
    canvas, sparkles, hint,
    h('div', { class: 'home-left' },
      h('div', { class: 'home-panel' },
        h('button', { class: 'player-chip', onclick: () => playersModal(), 'aria-label': T('whoPlays') },
          h('span', { html: chispaSVG(30) }), h('span', {}, name || T('noName')), h('span', { class: 'swap' }, '⇄')),
        h('h1', { class: 'home-logo' }, T('appName')),
        heroCard(next),
        h('nav', { class: 'tiles', 'aria-label': T('appName') },
          tile('🗺️', T('worlds'), () => worldsScreen()),
          tile('📒', T('notebookShort'), () => notebookScreen(mount, () => titleScreen()), unseen ? h('span', { class: 'dot', 'aria-label': String(unseen) }, String(unseen)) : null),
          tile('🛠️', T('sandbox'), () => sandboxScreen()),
          // the level editor is paused for now (myLevelsScreen stays in the code); the shop takes its place
          tile('🛍️', T('shop'), () => openShop(), shopNew ? h('span', { class: 'dot', title: T('newInShop'), 'aria-label': T('newInShop') }, '!') : null)),
        progressStrip())),
    h('div', { class: 'host' }, h('div', { class: 'host-bubble' }, say), host),
    h('button', { class: 'btn icon round home-gear', 'aria-label': T('moreOptions'), title: T('moreOptions'), html: icon('gear'), onclick: () => optionsSheet() }),
    h('p', { class: 'dedication' }, T('dedication')),
  );
  mount(el);
  audio.setTheme(-1); // back to the title tune after a level
  fitPanel(el.querySelector('.home-panel') as HTMLElement, { margin: 0, min: 0.6 });
  demo = new TitleDemo(canvas, () => ({
    menu: (el.querySelector('.home-left') as HTMLElement).getBoundingClientRect().right,
    host: body.getBoundingClientRect().right + 30,
  }));
  setTimeout(() => { if (say.isConnected) speak(lines[li]); }, 600);
  if (needsFreshStartOffer()) setTimeout(freshStartOffer, 400);
}

/** The ⚙️ corner menu: settings, fullscreen, install, backup and (behind the parental gate) the families section. */
function optionsSheet() {
  let close = () => {};
  const item = (emoji: string, label: string, fn: () => void, cls = '') =>
    h('button', { class: `btn sheet-item ${cls}`, onclick: () => { close(); fn(); } }, h('span', { class: 'sheet-ic', 'aria-hidden': 'true' }, emoji), h('span', {}, label));
  const items: HTMLElement[] = [item('⚙️', T('settings'), () => settingsModal())];
  if (canFullscreen()) items.push(isFullscreen() ? item('🗗', T('exitFullscreen'), () => toggleFullscreen()) : item('⛶', T('fullscreen'), () => toggleFullscreen()));
  if (canInstall()) items.push(item('📲', T('installApp'), async () => { if (await install()) toast(`📲 ${T('installed')}`); }, 'install-btn'));
  // backup can share files out of the app and overwrite progress: grown-ups only
  items.push(item('💾', T('backup'), async () => {
    if (!(await adultGate())) return;
    try { (await import('./backup')).openBackup(); } catch { toast(T('backupSoon')); }
  }));
  items.push(item('👪', T('families'), async () => { if (await adultGate()) familiesModal(); }, 'gated'));
  const box = h('div', { class: 'panel sheet' }, h('h3', {}, `⚙️ ${T('moreOptions')}`), h('div', { class: 'sheet-list' }, ...items));
  close = modal(box);
}

/** After a big update: lets a player restart the adventure to enjoy everything new (or keep going). */
function freshStartOffer() {
  let close = () => {};
  const box = h('div', { class: 'fresh-start' },
    h('div', { class: 'exp-head' }, h('div', { class: 'mascot', html: chispaSVG(80, 'wow') }),
      h('div', {}, h('div', { class: 'tag' }, T('bigUpdate')), h('h2', {}, personalize(T('freshTitle'))))),
    h('p', {}, T('freshWhatsNew')),
    h('p', { class: 'fresh-keep' }, `💾 ${T('freshKeeps')}`),
    h('div', { class: 'row' },
      h('button', { class: 'btn ghost', onclick: () => { keepProgress(); close(); } }, T('freshKeep')),
      h('button', { class: 'btn primary', onclick: () => { freshStart(); close(); titleScreen(); } }, `✨ ${T('freshGo')}`)));
  close = modal(box, { dismissable: false });
}

// ------------------------------------------------------------------ worlds
export function worldsScreen() {
  const total = LEVELS.length * 3;
  const got = LEVELS.reduce((a, l) => a + (store().stars[l.id] ?? 0), 0);
  const grid = h('div', { class: 'worlds' });
  grid.append(h('button', { class: `world tutorial-card ${store().tutorialDone ? 'done' : 'next'}`, style: { '--wc': '#ffb703' }, onclick: () => playTutorial() },
    h('div', { class: 'wart' }, levelThumb(TUTORIAL, 300)),
    h('div', { class: 'wbody' },
      h('div', { class: 'wnum' }, `🎓 ${T('tutorial')}`),
      h('div', { class: 'wname' }, T('tutorialCard')),
      h('div', { class: 'wprog' }, h('span', { class: 'wstars' }, store().tutorialDone ? '✅' : '▶')))));
  for (const w of WORLDS) {
    const open = worldUnlocked(w.n);
    const levels = levelsOfWorld(w.n);
    const finished = levels.filter(done).length;
    const card = h('button', { class: `world ${open ? '' : 'locked'} ${w.challenge ? 'challenge' : ''}`, style: { '--wc': w.color }, onclick: () => (open ? levelsScreen(w.n) : toast(personalize(store().tutorialDone ? T('locked') : T('tutorialFirst')))) },
      h('div', { class: 'wart' }, levelThumb(levels[levels.length - 1], 300), open ? null : h('div', { class: 'wlock' }, '🔒')),
      h('div', { class: 'wbody' },
        h('div', { class: 'wnum' }, w.challenge ? `${w.emoji} ${T('world')} ${w.n} · ${T('challenges')}` : `${w.emoji} ${T('world')} ${w.n}`),
        h('div', { class: 'wname' }, L(w.name)),
        h('div', { class: 'wtopic' }, L(w.topic)),
        h('div', { class: 'wprog' }, h('div', { class: 'bar' }, h('i', { style: { width: `${(finished / levels.length) * 100}%` } })),
          h('span', { class: 'wstars' }, h('span', { html: icon('star') }), ` ${worldStars(w.n)}/${levels.length * 3}`))));
    grid.append(card);
  }
  const strip = h('div', { class: 'gi-strip', title: T('greatInvention') }, h('span', {}, `🔧 ${T('greatInvention')}:`),
    ...Object.entries(PIECES).map(([w, pc]) => h('span', { class: `gi ${levelsOfWorld(+w).every(done) || store().scenes[`w${w}-out`] ? 'on' : ''}`, title: L(pc.name) }, pc.icon)),
    // the second arc shows up once the lab is done
    ...(levelsOfWorld(7).every(done) || store().scenes['w7-out'] ? [h('span', { class: 'gi-sep' }, `🕰️ ${T('greatClock')}:`),
      ...Object.entries(CLOCK_PIECES).map(([w, pc]) => h('span', { class: `gi ${levelsOfWorld(+w).every(done) || store().scenes[`w${w}-out`] ? 'on' : ''}`, title: L(pc.name) }, pc.icon))] : []));
  mount(h('main', { class: 'screen' },
    topbar(T('worlds'), () => titleScreen(), h('div', { class: 'pill' }, h('span', { html: icon('star') }), ` ${got} / ${total}`)),
    strip,
    pager([...grid.children] as HTMLElement[], 'worlds', { startAt: store().tutorialDone ? 1 + Math.max(0, WORLDS.findIndex((w) => worldUnlocked(w.n) && levelsOfWorld(w.n).some((l) => !done(l)))) : 0 })));
}

function topbar(title: string, back: () => void, right?: HTMLElement) {
  return h('header', { class: 'topbar' },
    h('button', { class: 'btn icon round', 'aria-label': T('back'), html: icon('back'), onclick: back }),
    h('h2', {}, title),
    right ?? h('span', {}));
}

export function levelsScreen(w: number) {
  const world = WORLDS.find((x) => x.n === w)!;
  const grid = h('div', { class: 'levels' });
  levelsOfWorld(w).forEach((lv, i) => {
    const open = levelUnlocked(lv);
    const isNext = open && !done(lv);
    grid.append(h('button', { class: `lvl ${open ? '' : 'locked'} ${isNext ? 'next' : ''}`, style: { '--wc': world.color }, onclick: () => (open ? openLevel(lv) : toast(T('locked'))) },
      h('div', { class: 'lthumb' }, levelThumb(lv, 220), h('div', { class: 'lnum' }, open ? String(i + 1) : '🔒')),
      h('div', { class: 'lname' }, L(lv.title)),
      h('div', { class: 'lmeta' }, starsRow(store().stars[lv.id] ?? 0), store().elegant[lv.id] ? h('span', { class: 'medal', title: '🏅' }, '🏅') : null, BRIEFS[lv.id] ? gearsRow(BRIEFS[lv.id].diff) : null)));
  });
  mount(h('main', { class: 'screen', style: { '--wc': world.color } },
    topbar(`${world.emoji} ${L(world.name)}`, () => worldsScreen()),
    h('p', { class: 'wsub' }, L(world.topic)),
    pager([...grid.children] as HTMLElement[], 'levels', { startAt: Math.max(0, levelsOfWorld(w).findIndex((l) => !done(l))) })));
}

// ------------------------------------------------------------------ play
export function playLevel(lv: LevelData, opts: { custom?: CustomLevel; onBack?: () => void; testing?: boolean; tutorial?: boolean } = {}) {
  if (!opts.custom && !opts.tutorial) {
    const pending = [lv.world === 1 ? 'prologue' : '', `w${lv.world}-in`].filter((id) => id && SCENES[id] && !store().scenes[id]);
    if (pending.length) return showScenes(pending, () => startLevel(lv, opts));
  }
  startLevel(lv, opts);
}

function startLevel(lv: LevelData, opts: { custom?: CustomLevel; onBack?: () => void; testing?: boolean; tutorial?: boolean }) {
  const draftKey = opts.custom ? `c:${opts.custom.id}` : lv.id;
  const draft = opts.testing ? [] : (store().drafts[draftKey] as any[] | undefined);
  const back = opts.onBack ?? (() => (opts.tutorial ? titleScreen() : opts.custom ? myLevelsScreen() : levelsScreen(lv.world)));
  let runs = 0;
  const g = new GameView({
    mode: 'puzzle', level: lv, theme: opts.custom ? 4 : WORLDS.find((w) => w.n === lv.world)?.theme ?? 0, draft,
    title: opts.custom ? opts.custom.name : opts.tutorial ? `🎓 ${L(lv.title)}` : `${levelLabel(lv)} · ${L(lv.title)}`,
    levelLabel: opts.custom || opts.tutorial ? '' : levelLabel(lv),
    brief: opts.custom || opts.tutorial ? undefined : BRIEFS[lv.id],
    coach: opts.tutorial ? TUTORIAL_STEPS : undefined,
    // the tutorial can always be skipped (e.g. kids who already know how to play)
    headerExtra: opts.tutorial ? h('button', { class: 'btn small ghost skip-tut', onclick: async () => {
      if (store().tutorialDone || await confirmBox(T('skipTutorialAsk'), T('skipTutorial'), T('keepTutorial'), 'primary')) {
        store().tutorialDone = true; save(); worldsScreen();
      }
    } }, `⏭️ ${T('skipTutorial')}`) : undefined,
    expert: isExpert(),
    onExit: back,
    onRun: () => {
      runs++;
      if (!opts.custom && !done(lv)) { store().tries[lv.id] = (store().tries[lv.id] ?? 0) + 1; save(); return store().tries[lv.id]; }
      return runs;
    },
    onChange: (mine) => { if (!opts.testing) { store().drafts[draftKey] = mine; save(); } },
    onWin: (stars) => {
      if (opts.tutorial) {
        const first = !store().tutorialDone;
        store().tutorialDone = true; save();
        winModal(lv, stars, g, first ? LEVELS[0] : null, () => worldsScreen(), false, runs, false);
        return;
      }
      const tries = opts.custom ? runs : store().tries[lv.id] ?? runs;
      const worldWasDone = !opts.custom && levelsOfWorld(lv.world).every(done);
      const wasDone = done(lv);
      const rBefore = rank().i;
      const walletBefore = earned();
      if (!opts.custom) setStars(lv.id, stars);
      const worldNowDone = !opts.custom && !worldWasDone && levelsOfWorld(lv.world).every(done);
      const par = lv.solution?.length ?? 0;
      const elegant = !opts.custom && par > 0 && g.partsUsed <= par;
      if (elegant) { store().elegant[lv.id] = true; save(); }
      if (opts.custom && !opts.testing) track('imported', 1);
      const firstExperiment = !opts.custom && !wasDone;
      const badges = checkAchievements(true);
      const rAfter = rank();
      const gained = earned() - walletBefore;
      winModal(lv, stars, g, opts.custom ? null : nextLevel(lv), back, !!opts.testing, tries, worldNowDone, elegant ? par : 0, par,
        { experiment: firstExperiment, badges, rankUp: rAfter.i > rBefore ? `${rAfter.icon} ${L(rAfter.name)}` : '', gained },
        worldNowDone && SCENES[`w${lv.world}-out`] ? `w${lv.world}-out` : '');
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

function winModal(lv: LevelData, stars: number, g: GameView, next: LevelData | null, back: () => void, testing: boolean, tries: number, worldDone: boolean, elegantPar = 0, par = 0, unlocks: { experiment: boolean; badges: Achievement[]; rankUp: string; gained?: number } = { experiment: false, badges: [], rankUp: '' }, outro = '') {
  let closeModal = () => {};
  // when a world is completed, its story scene plays before leaving the win screen
  const close = () => { closeModal(); };
  const after = (fn: () => void) => () => { close(); if (outro) showScene(outro, fn); else fn(); };
  const praise = testing ? T('testPassed') : chispa('win');
  const sub = testing ? '' : tries <= 1 ? chispa('winFast') : tries >= 5 ? chispa('winPersist') : '';
  const goNotebook = (tab: NotebookTab) => after(() => notebookScreen(mount, () => (next ? levelsScreen(lv.world) : worldsScreen()), tab))();
  const rewards = h('div', { class: 'rewards' },
    unlocks.experiment ? h('button', { class: 'reward exp', onclick: () => goNotebook('experiments') },
      h('span', { class: 'r-icon' }, '🧪'), h('span', {}, h('small', {}, T('newExperiment')), h('strong', {}, L(lv.concept.title)))) : null,
    ...unlocks.badges.map((a) => h('button', { class: `reward badge-r ${a.tier}`, onclick: () => goNotebook('badges') },
      h('span', { class: 'r-icon' }, a.icon), h('span', {}, h('small', {}, T('badgeUnlocked')), h('strong', {}, L(a.name))))),
    unlocks.rankUp ? h('button', { class: 'reward rank-r', onclick: () => goNotebook('badges') },
      h('span', { class: 'r-icon' }, '⬆️'), h('span', {}, h('small', {}, T('rankUp')), h('strong', {}, unlocks.rankUp))) : null,
    unlocks.gained ? h('button', { class: 'reward stars-r', onclick: () => goNotebook('chispa') },
      h('span', { class: 'r-icon' }, '🛍️'), h('span', {}, h('small', {}, T('starsEarned', { n: String(unlocks.gained) })), h('strong', {}, `⭐ ${wallet()} · ${T('shop')}`))) : null);
  const box = h('div', { class: 'win' },
    h('div', { class: 'win-head' },
      h('div', { class: 'mascot', html: chispaSVG(90, 'wow') }),
      h('div', {},
        h('h2', {}, praise),
        starsRow(stars),
        sub ? h('p', { class: 'win-sub' }, sub) : null)),
    worldDone ? h('div', { class: 'world-done' }, `🎉 ${chispa('worldDone')}`) : null,
    elegantPar ? h('div', { class: 'elegant' }, T('elegant', { n: String(elegantPar) })) : null,
    !testing && L(lv.concept.title) ? h('p', { class: 'learned' }, `💡 ${T('youLearned')}: `, h('strong', {}, L(lv.concept.title))) : null,
    rewards.childElementCount ? rewards : null,
    !testing && stars < 3 ? h('p', { class: 'more-stars' }, `⭐ ${T('moreStars')}`) : (!testing && par && !elegantPar && !store().elegant[lv.id] ? h('p', { class: 'more-stars' }, T('elegantGoal', { n: String(par) })) : null),
    h('div', { class: 'row' },
      h('button', { class: 'btn ghost', onclick: after(back) }, testing ? T('back') : T('levels')),
      h('button', { class: 'btn', onclick: () => { close(); g.replay(); } }, `🔁 ${T('watchAgain')}`),
      !testing && (window as any).MediaRecorder ? h('button', { class: 'btn', onclick: async () => { close(); const blob = await g.record(); if (blob) videoModal(blob, L(lv.title)); } }, `🎬 ${T('recordIt')}`) : null,
      next && !testing ? h('button', { class: 'btn primary', onclick: after(() => levelUnlockedOrWorlds(next)) }, `${T('next')} ▶`) : null),
  );
  closeModal = modal(box, { dismissable: false });
  speak(praise);
  setTimeout(() => (box.querySelector('.btn.primary') as HTMLElement)?.focus(), 80);
}

/** Shows the recorded video with Share (if the device supports it) and Save. */
/**
 * Shows the recorded video. It lives only in memory while this window is open:
 * nothing is written to the device unless the user taps "Save video" (or shares it).
 */
function videoModal(blob: Blob, title: string) {
  const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
  const name = `${T('appName')} - ${title}.${ext}`.replace(/[\\/:*?"<>|]/g, '');
  let url = URL.createObjectURL(blob);
  let file: File | null = new File([blob], name, { type: blob.type });
  const canShare = !!navigator.canShare?.({ files: [file] });
  const video = h('video', { src: url, controls: true, autoplay: true, loop: true, muted: true, playsinline: true, class: 'rec-video' }) as HTMLVideoElement;
  const box = h('div', { class: 'panel video' },
    h('h3', {}, `🎬 ${T('yourInvention')}`),
    video,
    h('p', { class: 'privacy' }, `🔒 ${T('videoPrivacy')}`),
    h('div', { class: 'row end' },
      h('a', { class: 'btn', href: url, download: name }, `💾 ${T('saveVideo')}`),
      canShare ? h('button', { class: 'btn primary', onclick: () => file && navigator.share({ files: [file], title: T('appName'), text: T('shareText') }).catch(() => {}) }, `📤 ${T('shareVideo')}`) : null));
  modal(box, { onClose: () => {
    // free the video right away: it was never stored
    video.pause();
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(url);
    url = '';
    file = null;
  } });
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
  if (import.meta.env.DEV) (window as any).__game = g;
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

function shareLevel(c: CustomLevel) {
  const code = encodeLevel(c);
  track('shared', 1);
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
  current = g;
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
export function settingsModal(tab = 0) {
  const s = store();
  let close = () => {};
  const reopen = () => { close(); settingsModal(tab); };
  const seg = (label: string, opts: [string, string][], val: string, onPick: (v: string) => void) => {
    const row = h('div', { class: 'seg' });
    for (const [v, txt] of opts) {
      row.append(h('button', { class: `btn small ${v === val ? 'primary' : ''}`, onclick: () => { onPick(v); reopen(); } }, txt));
    }
    return h('div', { class: 'setting' }, h('span', {}, label), row);
  };
  const onOff = (label: string, val: boolean, set: (v: boolean) => void) => seg(label, [['1', T('on')], ['0', T('off')]], val ? '1' : '0', (v) => set(v === '1'));
  const pages: [string, () => HTMLElement[]][] = [
    [T('tabGeneral'), () => [
      (() => {
        const inp = h('input', { class: 'nameinput small', maxlength: 18, value: s.profile.name, 'aria-label': T('yourName'), placeholder: T('namePlaceholder') }) as HTMLInputElement;
        inp.addEventListener('change', () => { s.profile.name = inp.value.trim().slice(0, 18); save(); });
        return h('div', { class: 'setting' }, h('span', {}, T('yourName')), inp);
      })(),
      ...(getLang() === 'es' ? [seg(T('howCallYou'), [['o', T('iAmO')], ['a', T('iAmA')]], s.profile.g, (v) => { s.profile.g = v as any; save(); })] : []),
      seg(T('language'), [['es', 'Español'], ['en', 'English']], getLang(), (v) => { s.lang = v as any; setLang(s.lang); save(); rerender(); }),
      onOff(T('sound'), s.sound, (v) => { s.sound = v; audio.soundOn = v; save(); }),
      onOff(T('music'), s.music, (v) => { s.music = v; audio.unlock(); audio.setMusic(v); save(); }),
      ...(voiceAvailable() ? [onOff(T('voice'), s.voice, (v) => { s.voice = v; save(); if (v) speak(T('voiceHello'), true); })] : []),
      ...(canVibrate() ? [onOff(T('vibration'), s.vibrate !== false, (v) => { s.vibrate = v; save(); if (v) buzz('pick', true); })] : []),
    ]],
    [T('tabGame'), () => [
      h('div', { class: 'setting' }, h('span', {}, ''), h('button', { class: 'btn small danger', onclick: async () => {
        close();
        // erasing everything is for grown-ups (parental gate), then one more "are you sure?"
        if (!(await adultGate())) return;
        if (await confirmBox(T('confirmReset'), T('resetProgress'), T('back'))) { resetProgress(); rerender(); }
      } }, T('resetProgress'))),
      h('div', { class: 'setting' }, h('span', {}, T('freshSetting')), h('button', { class: 'btn small', onclick: async () => {
        close();
        if (await confirmBox(`${T('freshWhatsNew')} ${T('freshKeeps')}`, T('freshGo'), T('back'), 'primary')) { freshStart(); titleScreen(); }
      } }, `✨ ${T('freshGo')}`)),
    ]],
    [T('tabA11y'), () => [
      onOff(T('a11yColor'), s.a11y.colorblind, (v) => { s.a11y.colorblind = v; save(); applyLook(); }),
      onOff(T('a11yBig'), s.a11y.big, (v) => { s.a11y.big = v; save(); applyLook(); }),
      onOff(T('a11yCalm'), s.a11y.calm, (v) => { s.a11y.calm = v; save(); applyLook(); }),
    ]],
  ];
  const box = h('div', { class: 'panel settings' },
    h('h3', {}, `⚙️ ${T('settings')}`),
    h('nav', { class: 'tabs small' }, ...pages.map(([label], i) => h('button', { class: `tab ${i === tab ? 'on' : ''}`, onclick: () => { close(); settingsModal(i); } }, label))),
    ...pages[tab][1]());
  close = modal(box);
}

function rerender() {
  const scr = app().querySelector('.screen.home');
  if (scr) titleScreen(); else if (!current) worldsScreen();
}

export function familiesModal(tab = 0) {
  const es = getLang() === 'es';
  const pages: [string, HTMLElement[]][] = [
    [es ? 'El juego' : 'The game', [
      h('p', {}, es
        ? 'El Taller de Chispa es un juego de inventos: cada nivel es un problema que se resuelve armando un invento con piezas de la vida diaria. Está pensado para chicos de 8 a 12 años, idealmente jugando junto a un adulto.'
        : 'Spark\u2019s Workshop is an inventing game: each level is a problem solved by building a invention from everyday parts. It\u2019s designed for kids aged 8 to 12, ideally playing alongside an adult.'),
      h('ul', { class: 'compact' }, ...WORLDS.map((w) => h('li', {}, h('strong', {}, `${w.emoji} ${L(w.name)}: `), L(w.topic)))),
    ]],
    [es ? 'Aprender' : 'Learning', [
      h('p', {}, es
        ? 'Antes de cada nivel, una ficha muestra la idea clave y una pregunta para predecir. Cada nivel ganado desbloquea un experimento en el Cuaderno de inventos, con la explicación y algo para probar en casa.'
        : 'Before each level, a card shows the key idea and a prediction question. Every level won unlocks an experiment in the Inventions notebook, with the explanation and something to try at home.'),
      h('ul', { class: 'compact' },
        h('li', {}, es ? 'Antes de apretar “¡Arrancar!”, pregunten: ¿qué creés que va a pasar?' : 'Before pressing “Go!”, ask: what do you think will happen?'),
        h('li', {}, es ? 'Si no sale, no es un error: es un experimento. ¿Qué cambiamos?' : 'If it fails, it\u2019s not a mistake, it\u2019s an experiment. What should we change?'),
        h('li', {}, es ? 'Marquen en el Cuaderno los experimentos que prueben en casa: ¡suman puntos!' : 'Mark the experiments you try at home in the notebook: they earn points!')),
    ]],
    [es ? 'Privacidad' : 'Privacy', [
      h('p', {}, es
        ? 'Sin publicidad, sin compras dentro del juego, sin cuentas y sin recolección de datos. El nombre y todo el progreso se guardan solo en este dispositivo.'
        : 'No ads, no in-app purchases, no accounts and no data collection. The name and all progress are stored only on this device.'),
      h('p', {}, es ? 'Tampoco hay rachas diarias, temporizadores ni rankings: se juega al ritmo de cada chico.' : 'There are no daily streaks, timers or leaderboards either: kids play at their own pace.'),
      // leaves the app: behind the parental gate (a pass from a moment ago counts)
      h('p', {}, h('a', { href: './privacidad.html', target: '_blank', rel: 'noopener', onclick: (e: Event) => { e.preventDefault(); openExternal('./privacidad.html'); } }, es ? 'Leer la política de privacidad completa' : 'Read the full privacy policy')),
    ]],
  ];
  let close = () => {};
  const box = h('div', { class: 'panel families' },
    h('h3', {}, `👪 ${T('families')}`),
    h('nav', { class: 'tabs small' }, ...pages.map(([label], i) => h('button', { class: `tab ${i === tab ? 'on' : ''}`, onclick: () => { close(); familiesModal(i); } }, label))),
    ...pages[tab][1]);
  close = modal(box);
}

export { NOUN };
