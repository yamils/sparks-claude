import type { Achievement } from '../achievements';
import { audio } from '../audio';
import { L, T } from '../i18n';
import { chispaLook } from '../render/mascot';
import { partSkins, renderPrefs } from '../render/prefs';
import { COLORS, TIER_REWARD } from '../shop';
import { store } from '../storage';
import { toast } from './dom';
import { applyBattery } from './battery';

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
  renderPrefs.colorblind = a.colorblind;
  applyBattery();
}

export function applyLook() {
  applyA11y();
  const s = store();
  chispaLook.color = COLORS[s.look.color] ?? COLORS.orange;
  chispaLook.hat = s.look.hat;
  for (const k of Object.keys(partSkins)) delete partSkins[k];
  Object.assign(partSkins, s.skins);
}

/** Celebratory popup used anywhere a badge unlocks. */
export function celebrate(list: Achievement[]) {
  for (const a of list) {
    audio.fx({ kind: 'spark', x: 0, y: 0 });
    toast(`🏆 ${T('badgeUnlocked')} ${a.icon} ${L(a.name)} · +${TIER_REWARD[a.tier]} ⭐`, 3500);
  }
}
