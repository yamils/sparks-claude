import type { Achievement } from '../achievements';
import { audio } from '../audio';
import { L, T } from '../i18n';
import { chispaLook } from '../render/mascot';
import { partSkins, renderPrefs } from '../render/prefs';
import { COLORS, TIER_REWARD } from '../shop';
import { store } from '../storage';
import { h } from './dom';
import { applyBattery } from './battery';
import { holidaySeason } from '../season';

// Applying the player's look and preferences. Light on purpose: it runs at start-up,
// before the notebook (where the shop lives) or the board renderer are loaded.

/**
 * The chosen text size, except on very small screens (an old phone held sideways, under 300 px
 * tall): there "very big" would not fit, so it is "big".
 */
function applyTextSize() {
  // classroom mode (a projector across the room): at least the bigger text size
  const chosen = Math.max(store().a11y.text ?? 1, store().classroom ? 1.15 : 1);
  const ts = innerHeight < 300 ? Math.min(chosen, 1.15) : chosen;
  document.documentElement.style.setProperty('--ts', String(ts));
  document.body.classList.toggle('a11y-text', ts > 1);
}
let watching = false;

/** applies the player's accessibility preferences to the whole app */
export function applyA11y() {
  const a = store().a11y;
  document.body.classList.toggle('a11y-big', a.big || !!store().classroom);
  document.body.classList.toggle('classroom', !!store().classroom);
  document.body.classList.toggle('a11y-calm', a.calm);
  document.body.classList.toggle('a11y-cb', a.colorblind);
  // text size: every font size in the CSS is multiplied by --ts (see vite.config.ts)
  applyTextSize();
  if (!watching) { watching = true; addEventListener('resize', applyTextSize); }
  // adult profiles: a denser, calmer interface (big text, if chosen, wins)
  document.body.classList.toggle('adult', store().profile.age === 'adult' && !a.big && !store().classroom);
  renderPrefs.calm = a.calm || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // the holiday season: snow on the boards (not with less motion)
  renderPrefs.snow = holidaySeason() && !renderPrefs.calm;
  renderPrefs.colorblind = a.colorblind;
  applyBattery();
}

export function applyLook() {
  applyA11y();
  const s = store();
  chispaLook.color = COLORS[s.look.color] ?? COLORS.orange;
  // the holiday season: a Christmas hat, unless the player picked another one
  chispaLook.hat = s.look.hat === 'none' && holidaySeason() ? 'santa' : s.look.hat;
  for (const k of Object.keys(partSkins)) delete partSkins[k];
  Object.assign(partSkins, s.skins);
}

/**
 * A badge was unlocked (anywhere in the game): its medal drops in from the top, spins with a glint
 * next to its name and the stars it gives, then flies into the Cuaderno (on the title screen,
 * which bumps) or up and away. Several at once come one after another. With "less motion" it just
 * fades in and out.
 */
export function celebrate(list: Achievement[]) {
  for (const a of list) medalQueue.push(a);
  if (!medalBusy) nextMedal();
}

const medalQueue: Achievement[] = [];
let medalBusy = false;
const MEDAL_MS = 2600;

function nextMedal() {
  const a = medalQueue.shift();
  if (!a) { medalBusy = false; return; }
  medalBusy = true;
  const calm = renderPrefs.calm;
  const el = h('div', { class: `medal-pop tier-${a.tier}${calm ? ' calm' : ''}`, role: 'status', 'aria-live': 'polite' },
    h('div', { class: 'medal-fly' },
      h('span', { class: 'medal-ribbon', 'aria-hidden': 'true', html: '<svg viewBox="0 0 60 44"><path d="M6 2 H24 L38 40 H20 Z" fill="var(--rb)" stroke="#2d2347" stroke-width="3" stroke-linejoin="round"/><path d="M54 2 H36 L22 40 H40 Z" fill="var(--rb2)" stroke="#2d2347" stroke-width="3" stroke-linejoin="round"/></svg>' }),
      h('span', { class: 'medal-disc' }, h('span', { class: 'medal-ic' }, a.icon), h('span', { class: 'medal-glint', 'aria-hidden': 'true' }))),
    h('div', { class: 'medal-card' },
      h('small', {}, T('badgeUnlocked')),
      h('b', {}, L(a.name)),
      h('span', { class: 'medal-stars' }, `+${TIER_REWARD[a.tier]} ⭐`)));
  document.body.append(el);
  audio.medal();
  setTimeout(() => {
    // into the Cuaderno if it's on screen, else up and away
    const target = [...document.querySelectorAll<HTMLElement>('.tile-notebook')].find((t) => t.offsetParent);
    const fly = el.querySelector<HTMLElement>('.medal-fly')!;
    el.classList.add('out');
    if (target && !calm) {
      const f = fly.getBoundingClientRect(), t = target.getBoundingClientRect();
      fly.style.setProperty('--fx', `${t.left + t.width / 2 - (f.left + f.width / 2)}px`);
      fly.style.setProperty('--fy', `${t.top + t.height / 2 - (f.top + f.height / 2)}px`);
      el.classList.add('to-target');
      setTimeout(() => { target.classList.add('bump'); setTimeout(() => target.classList.remove('bump'), 400); }, 520);
    }
    setTimeout(() => { el.remove(); nextMedal(); }, 650);
  }, MEDAL_MS);
}
