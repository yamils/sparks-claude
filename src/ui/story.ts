import { audio } from '../audio';
import { personalize } from '../chispa';
import { L, T } from '../i18n';
import { chispaSVG } from '../render/mascot';
import { SCENES } from '../story';
import { lineArt } from '../storyArt';
import { save, store } from '../storage';
import { speak, stopSpeaking } from '../voice';
import { h } from './dom';
import { fitPanel } from './fit';

/**
 * Comic-style story scene: Chispa talks, one line at a time. Tap anywhere or ▶
 * to continue; "Skip" is always available (never force reading).
 */
export function showScene(id: string, onDone: () => void, opts: { replay?: boolean } = {}) {
  const sc = SCENES[id];
  if (!sc || (!opts.replay && store().scenes[id])) { onDone(); return; }
  store().scenes[id] = true;
  save();
  let i = 0;
  const bubble = h('p', { class: 'story-line' });
  const dots = h('div', { class: 'story-dots' });
  const mascot = h('div', { class: 'story-mascot' });
  const pieceEl = h('div', { class: 'story-piece hidden' });
  const next = h('button', { class: 'btn primary story-next' }) as HTMLButtonElement;
  const finish = () => { stopSpeaking(); el.classList.add('out'); setTimeout(() => { el.remove(); onDone(); }, 220); };
  const render = () => {
    const last = i === sc.lines.length - 1;
    const text = personalize(L(sc.lines[i]));
    bubble.textContent = text;
    mascot.innerHTML = chispaSVG(150, last && sc.mood === 'wow' ? 'wow' : 'happy');
    dots.innerHTML = '';
    sc.lines.forEach((_, k) => dots.append(h('span', { class: k <= i ? 'on' : '' })));
    next.textContent = last ? `${T('storyGo')} ▶` : '▶';
    if (last && sc.piece) {
      pieceEl.innerHTML = '';
      pieceEl.append(h('span', { class: 'piece-icon' }, sc.piece.icon), h('span', {}, h('small', {}, T('pieceFound')), h('strong', {}, L(sc.piece.name))));
      pieceEl.classList.remove('hidden');
      audio.fx({ kind: 'win', x: 0, y: 0 });
    } else pieceEl.classList.add('hidden');
    // the picture follows the story: a new one fades in when the narration moves on to it
    const src = lineArt(id, i);
    if (pic && src && pic.getAttribute('src') !== src) {
      if (!pic.getAttribute('src')) pic.src = src;
      else {
        pic.classList.add('swap');
        setTimeout(() => { pic.src = src; }, 160);
      }
    }
    speak(text);
    fitPanel(card, { margin: 6 });
  };
  const advance = () => { audio.ui('click'); if (i < sc.lines.length - 1) { i++; render(); } else finish(); };
  next.addEventListener('click', (e) => { e.stopPropagation(); advance(); });
  const arts = sc.lines.map((_, k) => lineArt(id, k));
  const pic = arts[0] ? h('img', { class: 'story-art', alt: '', decoding: 'async', draggable: 'false' }) as HTMLImageElement : null;
  // the card is sized to the screen once the picture knows its height; a new picture fades in
  pic?.addEventListener('load', () => { pic.classList.remove('swap'); fitPanel(card, { margin: 6 }); });
  // the scene's next pictures load ahead, so each change is instant
  for (const a of new Set(arts.slice(1))) if (a && a !== arts[0]) { const pre = new Image(); pre.decoding = 'async'; pre.src = a; }
  const card = h('div', { class: 'story-card' + (pic ? ' has-art' : '') },
    ...(pic ? [pic] : []),
    h('div', { class: 'story-title' }, `📖 ${L(sc.title)}`),
    h('div', { class: 'story-body' }, mascot, h('div', { class: 'story-speech' }, bubble, pieceEl)),
    h('div', { class: 'story-foot' },
      h('button', { class: 'btn ghost story-skip', onclick: (e: Event) => { e.stopPropagation(); finish(); } }, T('skip')),
      dots,
      h('button', { class: 'btn icon round', title: T('listen'), 'aria-label': T('listen'), html: '🔊', onclick: (e: Event) => { e.stopPropagation(); speak(bubble.textContent ?? '', true); } }),
      next));
  const el = h('div', { class: 'story', role: 'dialog', 'aria-modal': 'true', 'aria-label': L(sc.title) }, card);
  el.addEventListener('click', (e) => { if (e.target === el) advance(); });
  document.body.append(el);
  render();
}

/** Shows several scenes one after another. */
export function showScenes(ids: string[], onDone: () => void) {
  const [first, ...rest] = ids;
  if (!first) return onDone();
  showScene(first, () => showScenes(rest, onDone));
}
