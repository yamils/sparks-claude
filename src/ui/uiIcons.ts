// Illustrated menu icons (made in the author's Canva project, cut out into src/assets/ui). They
// replace the system emojis on the menus, which look different (and cheaper) on every phone.
import { h } from './dom';

const files = import.meta.glob('../assets/ui/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const UI_ICON_NAMES = ['map', 'notebook', 'shop', 'gear', 'bulb', 'book', 'share', 'levels', 'clapper', 'family', 'trophy', 'scroll', 'players', 'backup', 'fullscreen', 'install', 'lock', 'key', 'star', 'toolbox', 'trash', 'letter', 'restore', 'rocket'] as const;
export type UiIcon = (typeof UI_ICON_NAMES)[number];
export const uiIconUrl = (name: UiIcon) => files[`../assets/ui/${name}.webp`];
/** the full-workshop art (src/ui/paywall.ts) */
export const TALLER_URL = files['../assets/ui/taller.webp'];
export const WOOD_URL = files['../assets/ui/wood.webp'];

/** An illustrated icon, decorative (the button or heading next to it carries the words). */
export const uic = (name: UiIcon, cls = '') =>
  h('img', { class: `uic ${cls}`.trim(), src: uiIconUrl(name), alt: '', 'aria-hidden': 'true', draggable: 'false', decoding: 'async' });
