// The logo's letters (docs/logo): the Y of "Yamil" is an open-end wrench with a spark leaping out
// of its jaws, and the name is in the brand gold. Used by the home title and the intro title.
import { h } from './dom';
import wrenchY from '../assets/brand/y-llave.svg?raw';

/**
 * The letters of `txt` as drop-in spans (class "il"), with the brand treatment of "Yamil".
 * `delay(i)` gives each letter its animation delay in seconds.
 */
export function logoLetters(txt: string, delay: (i: number) => number) {
  const at = txt.indexOf('Yamil');
  return [...txt].map((ch, i) => {
    const inName = at >= 0 && i >= at && i < at + 5;
    const style = { animationDelay: `${delay(i)}s` };
    if (inName && i === at) return h('span', { class: 'il yam wrench-y', style, html: wrenchY });
    if (ch === ' ') return h('span', { class: 'il sp', style }, '\u00a0');
    return h('span', { class: `il${inName ? ' yam' : ''}`, style }, ch);
  });
}
