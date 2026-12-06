import { h } from './dom';

/**
 * Screen-fitting helpers. The rule for every screen: everything fits on the
 * screen with no page scrolling. Panels shrink to fit; long lists are split
 * into pages navigated with big buttons (easy for kids, no scroll gestures).
 */

const fitted = new Set<HTMLElement>();
let fitQueued = false;

/** Shrinks `el` (with CSS zoom) just enough to fit inside its available box. */
export function fitPanel(el: HTMLElement, opts: { min?: number; margin?: number; reserve?: number } = {}) {
  (el as any)._fit = opts;
  fitted.add(el);
  sweepSoon();
  requestAnimationFrame(() => applyFit(el));
}

function applyFit(el: HTMLElement) {
  if (!el.isConnected) { fitted.delete(el); return; }
  const { min = 0.5, margin = 12, reserve = 0 } = (el as any)._fit ?? {};
  el.style.zoom = '1';
  const host = el.parentElement ?? document.body;
  const hs = getComputedStyle(host);
  const innerH = (host.clientHeight || window.innerHeight) - parseFloat(hs.paddingTop) - parseFloat(hs.paddingBottom);
  const innerW = (host.clientWidth || window.innerWidth) - parseFloat(hs.paddingLeft) - parseFloat(hs.paddingRight);
  const availH = Math.min(window.innerHeight, innerH) - margin * 2 - reserve;
  const availW = Math.min(window.innerWidth, innerW) - margin * 2;
  // layout size (offset*) ignores transforms such as the pop-in animation
  const s = Math.max(min, Math.min(1, availH / el.offsetHeight, availW / el.offsetWidth));
  el.style.zoom = s < 0.995 ? String(Math.floor(s * 100) / 100) : '';
}

export function refitAll() {
  if (fitQueued) return;
  fitQueued = true;
  requestAnimationFrame(() => {
    fitQueued = false;
    for (const el of [...fitted]) applyFit(el);
    for (const p of [...pagers]) p.layout();
  });
}
window.addEventListener('resize', refitAll);
window.addEventListener('orientationchange', () => setTimeout(refitAll, 250));

// ------------------------------------------------------------------ pager
const pagers = new Set<{ layout: () => void; el: HTMLElement }>();

// Panels and pagers of screens that are gone must be forgotten, or each one keeps a whole old
// screen (canvases included) alive. A second after something new is fitted, drop the ones that
// left the page (not at once: a panel can be fitted a moment before it is mounted).
let sweepTimer = 0;
function sweepSoon() {
  if (sweepTimer) return;
  sweepTimer = window.setTimeout(() => {
    sweepTimer = 0;
    for (const el of fitted) if (!el.isConnected) fitted.delete(el);
    for (const p of pagers) if (!p.el.isConnected) pagers.delete(p);
  }, 1000);
}

/**
 * Lays `items` out in `trackClass` (a CSS grid) and shows only as many as fit,
 * with ◀ ▶ buttons and dots to move between pages. `startAt` = item to show first.
 */
export function pager(items: HTMLElement[], trackClass: string, opts: { startAt?: number; label?: (page: number, pages: number) => string } = {}) {
  const track = h('div', { class: `pager-track ${trackClass}` }, ...items);
  const view = h('div', { class: 'pager-view' }, track);
  const prev = h('button', { class: 'btn icon round pager-btn', 'aria-label': '◀', html: '◀' }) as HTMLButtonElement;
  const next = h('button', { class: 'btn icon round pager-btn', 'aria-label': '▶', html: '▶' }) as HTMLButtonElement;
  const dots = h('div', { class: 'pager-dots' });
  const nav = h('div', { class: 'pager-nav' }, prev, dots, next);
  const el = h('div', { class: 'pager' }, view, nav);
  let page = -1, per = items.length, pages = 1, cols = 1, colW = 0;

  const show = () => {
    items.forEach((it, i) => { it.style.display = i >= page * per && i < (page + 1) * per ? '' : 'none'; });
    prev.disabled = page <= 0;
    next.disabled = page >= pages - 1;
    nav.style.visibility = pages > 1 ? 'visible' : 'hidden';
    // a page with fewer cards than columns (the last one, or a short world) sits centred, not in a corner
    const shown = Math.min(per, items.length - page * per);
    const short = shown < cols && colW > 0;
    track.style.gridTemplateColumns = short ? `repeat(${shown}, ${colW}px)` : '';
    track.style.justifyContent = short ? 'center' : '';
    dots.innerHTML = '';
    if (pages > 7) dots.append(h('span', { class: 'pcount' }, `${page + 1} / ${pages}`));
    else for (let i = 0; i < pages; i++) {
      dots.append(h('button', { class: `pdot ${i === page ? 'on' : ''}`, 'aria-label': `${i + 1}/${pages}`, onclick: () => { page = i; show(); } }));
    }
  };
  const layout = () => {
    if (!el.isConnected) { pagers.delete(ctl); return; }
    // measure with everything visible in one column-flow, then count how many fit
    items.forEach((it) => (it.style.display = ''));
    track.style.zoom = '';
    track.style.gridTemplateColumns = '';
    track.style.justifyContent = '';
    const vb = view.getBoundingClientRect();
    const cs = getComputedStyle(track);
    const colCount = () => Math.max(1, getComputedStyle(track).gridTemplateColumns.split(' ').filter(Boolean).length);
    cols = colCount();
    const gap = parseFloat(cs.rowGap) || 0;
    // the tallest card of ANY page (a special card can be taller than the first page's ones)
    const ih = Math.max(...items.map((it) => it.getBoundingClientRect().height), 1);
    // (+ a little air, so a card that only just fits doesn't touch the arrows under it)
    const vpad = parseFloat(getComputedStyle(view).paddingTop) + parseFloat(getComputedStyle(view).paddingBottom) + 6;
    const rows = Math.max(1, Math.floor((vb.height - vpad + gap) / (ih + gap)));
    // if not even one row fits, shrink the cards instead of cutting them; smaller cards leave room
    // for more columns, so count them again (or a whole column stays empty)
    if (ih > vb.height - vpad) {
      track.style.zoom = String(Math.max(0.55, Math.floor(((vb.height - vpad) / ih) * 100) / 100));
      cols = colCount();
      // more, narrower columns make every card shorter: grow them back as far as the height allows
      const nh = Math.max(...items.map((it) => it.getBoundingClientRect().height), 1);
      const z = parseFloat(track.style.zoom);
      const grow = Math.min(1 / z, (vb.height - vpad) / nh);
      if (grow > 1.02) {
        track.style.zoom = String(Math.floor(z * grow * 100) / 100);
        // growing must not drop a column again
        if (colCount() < cols) track.style.zoom = String(z);
      }
      // the text wraps again at the new size (longer words in some languages): measure once more
      for (let k = 0; k < 3; k++) {
        const h2 = Math.max(...items.map((it) => it.getBoundingClientRect().height), 1);
        if (h2 <= vb.height - vpad + 0.5) break;
        track.style.zoom = String(Math.max(0.55, Math.floor(parseFloat(track.style.zoom) * ((vb.height - vpad) / h2) * 100) / 100));
      }
    }
    colW = items[0] ? items[0].getBoundingClientRect().width / (parseFloat(track.style.zoom) || 1) : 0;
    const firstVisible = page < 0 ? (opts.startAt ?? 0) : page * per;
    per = Math.max(1, cols * rows);
    pages = Math.max(1, Math.ceil(items.length / per));
    page = Math.min(pages - 1, Math.floor(firstVisible / per));
    show();
  };
  prev.addEventListener('click', () => { if (page > 0) { page--; show(); } });
  next.addEventListener('click', () => { if (page < pages - 1) { page++; show(); } });
  // swipe between pages too
  let sx = 0;
  view.addEventListener('pointerdown', (e) => (sx = e.clientX));
  view.addEventListener('pointerup', (e) => {
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 60) { if (dx < 0 && page < pages - 1) page++; else if (dx > 0 && page > 0) page--; show(); }
  });
  const ctl = { layout, el };
  pagers.add(ctl);
  sweepSoon();
  requestAnimationFrame(layout);
  return el;
}
