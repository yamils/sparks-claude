import './family.css';
import type { LevelData, LStr } from '../core/types';
import { L, getLang } from '../i18n';
import { chispaSVG } from '../render/mascot';
import { COLORS } from '../shop';
import { listPlayers, readPlayer } from '../storage';
import { familyReport, fmtTime, ofConcept } from '../familyReport';
import { h } from './dom';
import { pager } from './fit';

/**
 * Families panel "Lo que aprendió" / "What they learned": a summary of one player's progress
 * for the grown-ups, computed on this device from the save (nothing is sent anywhere).
 */

const S = {
  tab: { es: 'Lo que aprendió', en: 'What they learned' },
  who: { es: '¿De quién?', en: 'Whose?' },
  noName: { es: 'Sin nombre', en: 'No name' },
  local: { es: '🔒 Calculado en este dispositivo. Nada se envía.', en: '🔒 Worked out on this device. Nothing is sent.' },
  time: { es: 'Tiempo jugando', en: 'Time playing' },
  week: { es: 'Esta semana', en: 'This week' },
  total: { es: 'En total', en: 'In total' },
  timeNote: { es: 'Solo cuenta el tiempo con un nivel o el taller en pantalla.', en: 'Only counts time with a level or the workshop on screen.' },
  progress: { es: 'Logros', en: 'Achievements' },
  stars: { es: 'estrellas', en: 'stars' },
  levels: { es: 'niveles resueltos', en: 'levels solved' },
  level1: { es: 'nivel resuelto', en: 'level solved' },
  elegant: { es: 'con pocas piezas', en: 'with few parts' },
  otherWay: { es: 'resueltos a su manera', en: 'solved their own way' },
  badges: { es: 'insignias', en: 'badges' },
  ideaTitle: { es: 'Para hacer juntos', en: 'To do together' },
  idea: { es: 'Pueden probar juntos el experimento {c}.', en: 'You could try {c} together.' },
  ideaNone: { es: 'Jueguen juntos el primer nivel y, antes de arrancar, pregunten: ¿qué creés que va a pasar?', en: 'Play the first level together and, before pressing Go, ask: what do you think will happen?' },
  ideas: { es: 'Ideas de física', en: 'Physics ideas' },
  noIdeas: { es: 'Todavía ninguna: ¡cada nivel ganado suma una idea nueva!', en: 'None yet: every level won adds a new idea!' },
  home: { es: 'Experimentos en casa', en: 'Experiments at home' },
  homeCount: { es: '{n} de {m} probados', en: '{n} of {m} tried' },
  homeNone: { es: 'Marquen en el Cuaderno los experimentos que prueben en casa.', en: 'Mark the experiments you try at home in the Notebook.' },
  stuck: { es: 'Le costaron (¡y siguió intentando!)', en: 'Tough ones (and they kept trying!)' },
  stuckNone: { es: 'Ningún nivel le costó demasiado por ahora.', en: 'No level was too hard so far.' },
  tries: { es: '{n} intentos', en: '{n} tries' },
  ghost: { es: 'usó la pieza fantasma', en: 'used the ghost part' },
  solved: { es: 'resuelto', en: 'solved' },
  pending: { es: 'sin resolver todavía', en: 'not solved yet' },
  stuckTip: { es: 'Una pregunta que ayuda: ¿qué probaste y qué pasó?', en: 'A question that helps: what did you try and what happened?' },
  more: { es: '+{n} más', en: '+{n} more' },
} satisfies Record<string, LStr>;
const t = (k: keyof typeof S, vars: Record<string, string | number> = {}) => L(S[k]).replace(/\{(\w+)\}/g, (_, v) => String(vars[v] ?? ''));
export const LEARNED_TAB = S.tab;

const DAYS: LStr = { es: 'DLMMJVS', en: 'SMTWTFS' };

const card = (cls: string, icon: string, title: string, ...body: (HTMLElement | null)[]) =>
  h('section', { class: `fam-card ${cls}` }, h('h4', {}, h('span', { 'aria-hidden': 'true' }, icon), ` ${title}`), ...body);

/** a list that shows at most `max` items and "+n more" */
const shortList = (items: string[], max: number, cls = 'fam-chips') =>
  h('ul', { class: cls }, ...items.slice(0, max).map((x) => h('li', {}, x)), items.length > max ? h('li', { class: 'more' }, t('more', { n: items.length - max })) : null);

/** The "What they learned" tab: the player picker and the report as cards (paged to fit). */
export function learnedPanel(levels: LevelData[], playerId: string, onPick: (id: string) => void, now = Date.now()): HTMLElement {
  const players = listPlayers();
  const id = players.some((p) => p.id === playerId) ? playerId : (players.find((p) => p.current) ?? players[0]).id;
  const d = readPlayer(id);
  const r = familyReport(d, levels, now);
  const name = d.profile.name.trim() || t('noName');
  const max = Math.max(1, ...r.week.map((x) => x.sec));

  const picker = players.length > 1
    ? h('div', { class: 'fam-who', role: 'group', 'aria-label': t('who') },
      ...players.map((p) => h('button', { class: `btn small fam-kid ${p.id === id ? 'primary' : ''}`, 'aria-pressed': String(p.id === id), onclick: () => onPick(p.id) },
        h('span', { class: 'fam-kid-face', html: chispaSVG(26, 'happy', { color: COLORS[p.look.color] ?? COLORS.orange, hat: p.look.hat }) }), p.name || t('noName'))))
    : h('div', { class: 'fam-who' }, h('span', { class: 'fam-kid-face', html: chispaSVG(26, 'happy', { color: COLORS[d.look.color] ?? COLORS.orange, hat: d.look.hat }) }), h('strong', {}, name));

  const dayLetters = L(DAYS);
  const cards: HTMLElement[] = [
    card('fam-sum', '⭐', t('progress'),
      h('ul', { class: 'fam-facts' },
        h('li', {}, h('b', {}, `${r.stars}`), ` / ${r.starsMax} ${t('stars')}`),
        h('li', {}, h('b', {}, `${r.solved}`), ` ${t(r.solved === 1 ? 'level1' : 'levels')}`),
        h('li', {}, '🏅 ', h('b', {}, `${r.elegant}`), ` ${t('elegant')}`),
        h('li', {}, '💡 ', h('b', {}, `${r.otherWay}`), ` ${t('otherWay')}`),
        h('li', {}, '🎖️ ', h('b', {}, `${r.badges}`), ` ${t('badges')}`))),
    card('fam-time', '⏱️', t('time'),
      h('div', { class: 'fam-time-nums' },
        h('div', {}, h('small', {}, t('week')), h('b', {}, fmtTime(r.weekSec))),
        h('div', {}, h('small', {}, t('total')), h('b', {}, fmtTime(r.totalSec)))),
      h('div', { class: 'fam-bars', 'aria-hidden': 'true' }, ...r.week.map((x) => {
        const wd = new Date(`${x.day}T12:00:00`).getDay();
        return h('div', { class: 'fam-bar', title: `${x.day}: ${fmtTime(x.sec)}` },
          h('i', { style: { height: `${Math.round((x.sec / max) * 100)}%` } }), h('span', {}, dayLetters[wd]));
      })),
      h('p', { class: 'fam-note' }, t('timeNote'))),
    card('fam-idea', '🏠', t('ideaTitle'),
      h('div', { class: 'fam-idea-row' },
        h('span', { class: 'fam-idea-chispa', html: chispaSVG(54, 'wink') }),
        h('p', {}, r.suggestion ? h('strong', {}, t('idea', { c: ofConcept(L(r.suggestion.concept.title)) })) : t('ideaNone'),
          r.suggestion ? h('span', { class: 'fam-home' }, ` ${L(r.suggestion.concept.home)}`) : null))),
    ...(r.ideas.length
      ? r.ideas.map((x) => card('fam-ideas', x.world.emoji, `${L(x.world.name)} · ${L(x.world.topic)}`, shortList(x.titles, 6)))
      : [card('fam-ideas', '💡', t('ideas'), h('p', { class: 'fam-note' }, t('noIdeas')))]),
    card('fam-home-card', '🧪', t('home'),
      h('p', { class: 'fam-count' }, t('homeCount', { n: r.tried.length, m: r.homeAvailable })),
      r.tried.length ? shortList(r.tried.map((x) => `✅ ${x}`), 4, 'fam-list') : h('p', { class: 'fam-note' }, t('homeNone'))),
    card('fam-stuck', '🧗', t('stuck'),
      r.stuck.length
        ? h('ul', { class: 'fam-list' }, ...r.stuck.slice(0, 3).map((s) => h('li', {},
          h('b', {}, `${s.label} ${s.title}`), ` · ${t('tries', { n: s.tries })}${s.ghost ? ` · 👻 ${t('ghost')}` : ''} · ${s.solved ? `✅ ${t('solved')}` : t('pending')}`)),
          r.stuck.length > 3 ? h('li', { class: 'more' }, t('more', { n: r.stuck.length - 3 })) : null)
        : h('p', { class: 'fam-note' }, t('stuckNone')),
      r.stuck.length ? h('p', { class: 'fam-note' }, t('stuckTip')) : null),
  ];
  const date = new Date(now).toLocaleDateString(getLang() === 'es' ? 'es-AR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  return h('div', { class: 'fam-learned' },
    h('div', { class: 'fam-head' }, picker, h('p', { class: 'fam-local' }, `${date} · ${t('local')}`)),
    pager(cards, 'fam-cards'));
}
