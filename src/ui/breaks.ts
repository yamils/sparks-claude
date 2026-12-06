import './family.css';
import type { LevelData, LStr } from '../core/types';
import { L } from '../i18n';
import { ofConcept, suggestedLevel } from '../familyReport';
import { levelsNow, loadLevels } from '../levels/load';
import { chispaSVG } from '../render/mascot';
import { isAdult, playerName, save, store } from '../storage';
import { LIMIT_GRACE_MIN, PlayClock, addPlay, dayKey, limitReached, playToday, type PlayState } from '../wellbeing';
import { h, modal } from './dom';
import { notebookModule } from './lazy';
import { inGame, titleScreen } from './screens';

/**
 * Healthy breaks (see ../wellbeing.ts for the timing rules). Counts active play time per day in
 * the player's save, suggests a break at a natural moment (a win, or a new screen: never in the
 * middle of a run) and, if a grown-up set one, shows a friendly end-of-day screen when today's
 * limit is reached. Nothing is lost and nothing is sent anywhere.
 */

const S = {
  breakTitle: { es: '¡Llevamos un buen rato inventando!', en: 'We’ve been inventing for a good while!', pt: 'Já faz um tempão que estamos inventando!', fr: 'Ça fait un bon moment qu’on invente !', it: 'È da un bel po’ che inventiamo!' },
  breakAsk: { es: '¿Y si probamos en la vida real el experimento {c}?', en: 'How about trying {c} in real life?', pt: 'Que tal testar na vida real a versão caseira {c}?', fr: 'Et si on essayait pour de vrai la version maison {c} ?', it: 'E se provassimo dal vero la versione casalinga {c}?' },
  breakAskPlain: { es: '¿Y si hacemos una pausa, tomamos agua y estiramos las piernas?', en: 'How about a break: a glass of water and a little stretch?', pt: 'Que tal uma pausa para beber água e esticar as pernas?', fr: 'Et si on faisait une pause pour boire un peu d’eau et se dégourdir les jambes ?', it: 'E se facessimo una pausa per bere un po’ d’acqua e sgranchirci le gambe?' },
  snooze: { es: 'Seguir un ratito', en: 'Keep going a bit', pt: 'Mais um pouquinho', fr: 'Encore un peu', it: 'Ancora un po’' },
  pause: { es: '¡Dale, pausa!', en: 'OK, let’s pause!', pt: 'Bora, pausa!', fr: 'OK, pause !', it: 'Ok, pausa!' },
  pauseTitle: { es: '¡Pausa de inventor!', en: 'Inventor’s break!', pt: 'Pausa de inventor!', fr: 'Pause à l’atelier !', it: 'Pausa in bottega!' },
  pauseText: { es: 'Tomá agua, mirá lejos por la ventana y mové el cuerpo. Tu invento te espera acá: todo quedó guardado.', en: 'Have some water, look far out of the window and move around. Your invention waits for you here: everything is saved.', pt: 'Beba água, olhe bem longe pela janela e mexa o corpo. Sua invenção espera você aqui: ficou tudo salvo.', fr: 'Bois de l’eau, regarde loin par la fenêtre et bouge un peu. Ton invention t’attend ici : tout est enregistré.', it: 'Bevi un po’ d’acqua, guarda lontano fuori dalla finestra e muoviti un po’. La tua invenzione ti aspetta qui: è tutto salvato.' },
  ok: { es: '¡Listo!', en: 'Done!', pt: 'Pronto!', fr: 'C’est bon !', it: 'Fatto!' },
  dayTitle: { es: '¡Por hoy terminamos{n}!', en: 'That’s it for today{n}!', pt: 'Por hoje é só{n}!', fr: 'C’est fini pour aujourd’hui{n} !', it: 'Per oggi abbiamo finito{n}!' },
  dayText: { es: 'Inventamos un montón. Todo lo que hiciste quedó guardado, y mañana seguimos desde acá.', en: 'We invented a lot. Everything you made is saved, and tomorrow we’ll carry on from here.', pt: 'Inventamos um montão. Tudo o que você fez ficou salvo, e amanhã continuamos daqui.', fr: 'On a inventé plein de choses. Tout ce que tu as fait est enregistré, et demain on reprend d’ici.', it: 'Abbiamo inventato un sacco. Tutto quello che hai fatto è salvato, e domani continuiamo da qui.' },
  dayIdea: { es: 'Idea para lo que queda del día', en: 'An idea for the rest of the day', pt: 'Uma ideia para o resto do dia', fr: 'Une idée pour le reste de la journée', it: 'Un’idea per il resto della giornata' },
  dayBye: { es: '¡Nos vemos mañana! 👋', en: 'See you tomorrow! 👋', pt: 'Até amanhã! 👋', fr: 'À demain ! 👋', it: 'A domani! 👋' },
  dayAdult: { es: 'Para adultos: seguir hoy', en: 'Grown-ups: keep playing today', pt: 'Para adultos: continuar hoje', fr: 'Adultes : continuer aujourd’hui', it: 'Adulti: continua oggi' },
  dayRest: { es: 'Dibujá en un papel el invento más loco que se te ocurra. ¡Mañana lo armamos!', en: 'Draw the craziest invention you can think of on paper. Tomorrow we’ll build it!', pt: 'Desenhe num papel a invenção mais maluca que você imaginar. Amanhã a gente monta!', fr: 'Dessine sur une feuille l’invention la plus folle que tu peux imaginer. Demain, on la construit !', it: 'Disegna su un foglio l’invenzione più pazza che ti viene in mente. Domani la costruiamo!' },
} satisfies Record<string, LStr>;
const t = (k: keyof typeof S, vars: Record<string, string> = {}) => L(S[k]).replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? '');

const clock = new PlayClock();
let focused = true;
let pendingMs = 0;
let showing: 'break' | 'limit' | null = null;
let overSince: number | null = null;
let started = false;

const blocked = () => !!document.querySelector('.intro, .story, #app > .screen.onboard');
const state = (): PlayState => (document.hidden || !focused ? 'away' : inGame() ? 'play' : 'menu');
const todaySec = (now: number) => playToday(store().play, now) + pendingMs / 1000;
// adult profiles: no break suggestions and no daily limit
const limitNow = (now: number) => { if (isAdult()) return false; const w = store().wellbeing; return limitReached(todaySec(now), w.dailyMin, w.unlockedDay, now); };

function flush(now = Date.now()) {
  if (pendingMs <= 0) return;
  store().play ??= {};
  addPlay(store().play, now, pendingMs / 1000);
  store().playAll = (store().playAll || 0) + pendingMs / 1000;
  pendingMs = 0;
  save();
}

function tick() {
  const now = Date.now();
  pendingMs += clock.tick(now, state());
  if (pendingMs >= 15_000) flush(now);
  // the daily limit waits for a natural moment, but not forever
  if (!showing && inGame() && limitNow(now)) {
    overSince ??= now;
    if (now - overSince >= LIMIT_GRACE_MIN * 60_000 && !blocked()) showLimit();
  } else if (!inGame()) overSince = null;
}

/** A natural moment (after a win, a new screen): time for a break or for the end of the day? */
export function moment() {
  if (showing || blocked()) return;
  const now = Date.now();
  flush(now);
  if (limitNow(now)) { showLimit(); return; }
  // in class the teacher keeps the time: no break reminders
  if (!isAdult() && !store().classroom && clock.breakDue(store().wellbeing.breakMin)) void showBreak();
}

const closeAllModals = () => document.querySelectorAll('.modal-back').forEach((m) => m.remove());

async function showBreak() {
  showing = 'break';
  let lv: LevelData | null = null;
  try { const m = levelsNow() ?? await loadLevels(); lv = suggestedLevel(m.LEVELS, store().stars, store().tried); } catch { /* offline chunk missing: plain break */ }
  let close = () => {};
  const done = () => { showing = null; };
  const box = h('div', { class: 'wb-break', role: 'group', 'aria-label': t('breakTitle') },
    h('div', { class: 'wb-chispa', html: chispaSVG(96, 'wow') }),
    h('div', { class: 'wb-talk' },
      h('h2', {}, t('breakTitle')),
      h('p', {}, lv ? t('breakAsk', { c: ofConcept(L(lv.concept.title)) }) : t('breakAskPlain')),
      h('div', { class: 'row wb-actions' },
        h('button', { class: 'btn', onclick: () => { clock.snooze(); close(); } }, `⏳ ${t('snooze')}`),
        h('button', { class: 'btn primary', onclick: () => {
          clock.tookBreak();
          close();
          closeAllModals();
          titleScreen();
          void pauseCard(lv);
        } }, `🏠 ${t('pause')}`))));
  // tapping outside counts as "keep going a bit"
  close = modal(box, { onClose: () => { if (clock.breakDue(store().wellbeing.breakMin)) clock.snooze(); done(); } });
}

async function pauseCard(lv: LevelData | null) {
  if (lv) {
    try { (await notebookModule()).openExperiment(lv.id); return; } catch { /* fall back to the plain card */ }
  }
  let close = () => {};
  const box = h('div', { class: 'wb-break' },
    h('div', { class: 'wb-chispa', html: chispaSVG(90, 'happy') }),
    h('div', { class: 'wb-talk' }, h('h2', {}, t('pauseTitle')), h('p', {}, t('pauseText')),
      h('div', { class: 'row wb-actions' }, h('button', { class: 'btn primary', onclick: () => close() }, t('ok')))));
  close = modal(box);
}

function showLimit() {
  showing = 'limit';
  closeAllModals();
  if (inGame() || !document.querySelector('#app > .screen.home')) titleScreen();
  const lv = levelsNow() ? suggestedLevel(levelsNow()!.LEVELS, store().stars, store().tried) : null;
  const name = playerName();
  const el = h('div', { class: 'wb-day', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('dayTitle', { n: '' }) },
    h('div', { class: 'wb-day-card' },
      h('div', { class: 'wb-day-chispa', html: chispaSVG(150, 'wink') }),
      h('div', { class: 'wb-day-body' },
        h('h2', {}, t('dayTitle', { n: name ? `, ${name}` : '' })),
        h('p', {}, t('dayText')),
        h('div', { class: 'home wb-day-idea' }, h('strong', {}, `🏠 ${t('dayIdea')}: `), lv ? L(lv.concept.home) : t('dayRest')),
        h('p', { class: 'wb-bye' }, t('dayBye')),
        h('div', { class: 'row end' },
          h('button', { class: 'btn small ghost wb-adult', onclick: () => {
            store().wellbeing.unlockedDay = dayKey(Date.now());
            save();
            el.remove();
            showing = null;
          } }, t('dayAdult'))))));
  document.body.append(el);
  void import('./fit').then((f) => f.fitPanel(el.querySelector('.wb-day-card') as HTMLElement, { min: 0.5, margin: 10 }));
}

/** Starts counting play time and watching for natural moments (once, at start-up). */
export function startWellbeing() {
  if (started) return;
  started = true;
  window.addEventListener('focus', () => (focused = true));
  window.addEventListener('blur', () => (focused = false));
  // any touch means the app is in front
  document.addEventListener('pointerdown', () => (focused = true), true);
  document.addEventListener('visibilitychange', () => { tick(); if (document.hidden) flush(); });
  window.addEventListener('pagehide', () => flush());
  setInterval(tick, 1000);

  // natural moments: a new screen in #app, or the win dialog of a level
  const app = document.getElementById('app');
  let screen: Element | null = app?.firstElementChild ?? null;
  if (app) new MutationObserver(() => {
    const now = app.firstElementChild;
    if (now && now !== screen) { screen = now; setTimeout(moment, 450); }
  }).observe(app, { childList: true });
  new MutationObserver((recs) => {
    for (const r of recs) for (const n of r.addedNodes) {
      if (n instanceof HTMLElement && n.classList.contains('modal-back') && n.querySelector('.win')) {
        const win = n;
        setTimeout(() => { if (win.isConnected) moment(); }, 1500);
      }
    }
    // after a story scene or the opening animation, check again
    for (const r of recs) for (const n of r.removedNodes) if (n instanceof HTMLElement && (n.classList.contains('story') || n.classList.contains('intro'))) setTimeout(moment, 450);
  }).observe(document.body, { childList: true });

  if (import.meta.env.DEV) {
    (window as any).__wellbeing = {
      clock,
      moment,
      /** pretend `min` more minutes of continuous play */
      play: (min: number) => { clock.cont += min * 60_000; },
      flush,
    };
  }
}
