// The game's logo (docs/logo): the Y of "Yamil" is an open-end wrench with a spark leaping out of
// its jaws. Wherever the game's name shows as a title or a signature, it is this picture, never
// plain text. Two shapes: one line (headers) and stacked (big moments), in Spanish, English and
// Portuguese.
import { T, getLang } from '../i18n';
import { h } from './dom';
import lineEs from '../assets/brand/logo-linea-es.svg?url';
import lineEn from '../assets/brand/logo-linea-en.svg?url';
import linePt from '../assets/brand/logo-linea-pt.svg?url';
import stackEs from '../assets/brand/logo-es.svg?url';
import stackEn from '../assets/brand/logo-en.svg?url';
import stackPt from '../assets/brand/logo-pt.svg?url';
import stackFr from '../assets/brand/logo-fr.svg?url';
import stackIt from '../assets/brand/logo-it.svg?url';
import lineFr from '../assets/brand/logo-linea-fr.svg?url';
import lineIt from '../assets/brand/logo-linea-it.svg?url';

export type LogoShape = 'line' | 'stack';

/** the logo's file for the current language */
export function logoUrl(shape: LogoShape = 'line') {
  const lang = getLang();
  if (shape === 'stack') return { es: stackEs, en: stackEn, pt: stackPt, fr: stackFr, it: stackIt }[lang];
  return { es: lineEs, en: lineEn, pt: linePt, fr: lineFr, it: lineIt }[lang];
}

/** the logo as an image; its alt text is the game's name */
export const logoImg = (shape: LogoShape = 'line', cls = '') =>
  h('img', { class: `logo-img ${cls}`.trim(), src: logoUrl(shape), alt: T('appName'), draggable: 'false', decoding: 'async' }) as HTMLImageElement;

/** the logo for drawing on a canvas (postcard): null if it can't load */
export const logoPicture = (shape: LogoShape = 'line') => new Promise<HTMLImageElement | null>((res) => {
  const i = new Image();
  i.onload = () => res(i);
  i.onerror = () => res(null);
  i.src = logoUrl(shape);
});
