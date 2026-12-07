import { T } from '../i18n';
import { chispaSVG } from '../render/mascot';
import { deviceSettings, listPlayers, setDeviceSetting } from '../storage';
import { isNative } from '../native';
import { adultGate } from './gate';
import { tx } from './extraText';
import { h, modal, toast } from './dom';

/**
 * "Para los grandes: ¿guardamos una copia?": once there's real progress on this device and no copy
 * was saved in a month, a grown-up is reminded (at most every two weeks) that a copy brings it all
 * back on a new phone. Nothing leaves the device unless they choose so (the backup asks the adult
 * question first). Not when Google Play Games already keeps a copy.
 */
const DAY = 864e5;
/** stars on this device (all players) before a copy is worth suggesting */
export const NUDGE_STARS = 20;

export function backupDue(now = Date.now()) {
  // Google Play Games keeps a copy already (see src/cloud.ts, which owns this key)
  try { if (isNative() && localStorage.getItem('taller.cloud.v1') === '1') return false; } catch { /* ignore */ }
  if (listPlayers().reduce((a, p) => a + p.stars, 0) < NUDGE_STARS) return false;
  const d = deviceSettings();
  if (d.backupAt && now - d.backupAt < 30 * DAY) return false;
  if (d.backupAskAt && now - d.backupAskAt < 14 * DAY) return false;
  return true;
}

export function backupNudge() {
  setDeviceSetting('backupAskAt', Date.now());
  let close = () => {};
  const box = h('div', { class: 'panel nudge' },
    h('div', { class: 'exp-head' }, h('div', { class: 'mascot', html: chispaSVG(64, 'think') }),
      h('div', {}, h('div', { class: 'tag' }, tx('nudgeTag')), h('h3', {}, tx('nudgeTitle')))),
    h('p', {}, tx('nudgeText')),
    h('div', { class: 'row end' },
      h('button', { class: 'btn ghost', onclick: () => close() }, tx('nudgeLater')),
      h('button', { class: 'btn primary', onclick: async () => {
        close();
        if (!(await adultGate('backup'))) return;
        try { (await import('./backup')).openBackup(); } catch { toast(T('backupSoon')); }
      } }, tx('nudgeSave'))));
  close = modal(box);
}
