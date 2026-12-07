import { T } from '../i18n';
import { h, toast } from './dom';

/**
 * Parts of the game that are not in the first download (smaller start on slow phones):
 * each loads the first time it is opened. The service worker precaches them all, so they
 * open offline too. While a part takes a moment, a small "Loading…" badge shows up.
 */
export const gameModule = () => import('../game');
export const notebookModule = () => import('./notebook');
export const shopModule = () => import('./shopScreen');
export const storyModule = () => import('./story');
export const settingsModule = () => import('./settings');
export const editorModule = () => import('./editor');

let busy = 0;
let badge: HTMLElement | null = null;
let timer = 0;

/** Awaits `p`, showing the loading badge if it takes more than a blink; a failure shows a toast. */
export async function loading<R>(p: Promise<R>): Promise<R> {
  if (++busy === 1) {
    timer = window.setTimeout(() => {
      badge = h('div', { class: 'chunk-loading', role: 'status', 'aria-live': 'polite' }, h('span', { class: 'spin', 'aria-hidden': 'true' }), T('loading'));
      document.body.append(badge);
    }, 150);
  }
  try {
    return await p;
  } catch (e) {
    // a game update replaced the files this (older) page was asking for: load the new version
    // once (progress is saved on every change, so nothing is lost)
    let last = 0;
    try { last = Number(sessionStorage.getItem('chispa.reloaded') ?? 0); } catch { /* storage blocked */ }
    if (navigator.onLine && Date.now() - last > 60_000) {
      try { sessionStorage.setItem('chispa.reloaded', String(Date.now())); } catch { /* storage blocked */ }
      location.reload();
    } else toast(T('loadFailed'));
    throw e;
  } finally {
    if (--busy === 0) { clearTimeout(timer); badge?.remove(); badge = null; }
  }
}
