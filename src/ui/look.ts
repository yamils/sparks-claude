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

/** applies the player's accessibility preferences to the whole app */
export function applyA11y() {
  const a = store().a11y;
  document.body.classList.toggle('a11y-big', a.big);
  document.body.classList.toggle('a11y-calm', a.calm);
  document.body.classList.toggle('a11y-cb', a.colorblind);
  // adult profiles: a denser, calmer interface (big text, if chosen, wins)
  document.body.classList.toggle('adult', store().profile.age === 'adult' && !a.big);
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
