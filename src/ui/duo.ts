import { save, store } from '../storage';
import { ft } from './featureText';
import { h } from './dom';

/**
 * Playing in pairs on one device (turned on from the ⚙️ menu): Blue and Orange take turns. One
 * builds the invention; before it starts, the other guesses whether it will work. A working
 * invention scores for the builder, a right guess for the guesser; after every run they swap.
 * Points are just for fun: they never touch the stars or the shop, and they stay on this device.
 */
export const duoName = (i: 0 | 1) => ft(i === 0 ? 'duoBlue' : 'duoOrange');
/** who builds now, and who guesses */
export const duoBuilder = (): 0 | 1 => store().duo?.turn ?? 0;
export const duoGuesser = (): 0 | 1 => (duoBuilder() === 0 ? 1 : 0);

/** a run ended: points, the swap, and what Chispa says (empty when pairs mode is off) */
export function duoAfterRun(won: boolean, guessRight: boolean | null): string {
  const d = store().duo;
  if (!d) return '';
  const b = d.turn, g: 0 | 1 = b === 0 ? 1 : 0;
  const lines: string[] = [];
  if (won) { d.score[b]++; lines.push(ft('duoBuildPoint', { who: duoName(b) })); }
  if (guessRight) { d.score[g]++; lines.push(ft('duoGuessPoint', { who: duoName(g) })); }
  d.turn = g;
  save();
  lines.push(ft('duoSwap', { who: duoName(g) }));
  return lines.join(' ');
}

/** the little scoreboard on the board: both scores, and who builds now */
export function duoBoard(): HTMLElement {
  const el = h('div', { class: 'duo-score', role: 'status', 'aria-live': 'polite' });
  duoRefresh(el);
  return el;
}
export function duoRefresh(el: HTMLElement) {
  const d = store().duo;
  if (!d) { el.remove(); return; }
  el.replaceChildren(
    h('span', { class: `duo-p blue ${d.turn === 0 ? 'on' : ''}` }, `${duoName(0)} ${d.score[0]}`),
    h('span', { class: `duo-p orange ${d.turn === 1 ? 'on' : ''}` }, `${duoName(1)} ${d.score[1]}`),
    h('small', {}, ft('duoBuilds', { who: duoName(d.turn) })));
}
