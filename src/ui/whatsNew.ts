import NEWS from '../news.json';
import { L } from '../i18n';
import type { LStr } from '../core/types';
import { chispaSVG } from '../render/mascot';
import { speak } from '../voice';
import { isAdult, save, store } from '../storage';
import { tx } from './extraText';
import { h, modal } from './dom';

/**
 * "¡Novedades en el taller!": after an update, Chispa tells returning players what's new, once
 * (src/news.json, newest release first). Never on the first visit (everything is new then), never
 * in the middle of a level, at most 3 things, each with a "Try it" that goes straight there.
 * Settings › Game shows it again.
 */
export type NewsTry = 'story' | 'space' | 'sandbox' | 'engineer';
export interface NewsItem { id: string; icon: string; who?: 'kid' | 'adult'; try?: NewsTry; title: LStr; text: LStr }

const RELEASE = NEWS.releases[0] as { id: string; items: NewsItem[] };
export const LATEST_NEWS = RELEASE.id;

/** what this profile gets told: kids and grown-ups each their own, 3 at most */
export function newsItems(adult = isAdult()): NewsItem[] {
  return RELEASE.items.filter((it) => !it.who || it.who === (adult ? 'adult' : 'kid')).slice(0, 3);
}

/** someone who already played, and hasn't seen this release's news yet */
export const newsDue = () => { const s = store(); return s.profile.onboarded && s.newsSeen !== LATEST_NEWS && newsItems().length > 0; };

/** a new player starts with everything new: no news for them until the next update */
export function markNewsSeen() { store().newsSeen = LATEST_NEWS; save(); }

export function newsModal(onTry: (t: NewsTry) => void) {
  markNewsSeen();
  let close = () => {};
  const items = newsItems();
  const box = h('div', { class: 'panel news' },
    h('div', { class: 'news-head' },
      h('div', { class: 'mascot', html: chispaSVG(64, 'wow') }),
      h('div', {}, h('h3', {}, tx('newsTitle')), h('p', { class: 'news-hello' }, tx('newsHello')))),
    h('div', { class: 'news-list' }, ...items.map((it) => h('div', { class: 'news-item', 'data-news': it.id },
      h('span', { class: 'news-ic', 'aria-hidden': 'true' }, it.icon),
      h('span', { class: 'news-txt' }, h('strong', {}, L(it.title)), h('small', {}, L(it.text))),
      it.try ? h('button', { class: 'btn small news-try', onclick: () => { close(); onTry(it.try!); } }, `${tx('newsTry')} ▶`) : null))),
    h('div', { class: 'row end' }, h('button', { class: 'btn primary', onclick: () => close() }, tx('newsOk'))));
  close = modal(box);
  speak(`${tx('newsTitle')} ${items.map((it) => L(it.title)).join('. ')}`);
}
