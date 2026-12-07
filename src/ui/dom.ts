import { audio } from '../audio';
import { L } from '../i18n';

const CLOSE = { es: 'Cerrar', en: 'Close', pt: 'Fechar', fr: 'Fermer', it: 'Chiudi' };

type Child = Node | string | null | undefined | false;
type Attrs = Record<string, any>;

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') {
      const ev = k.slice(2).toLowerCase();
      el.addEventListener(ev, ev === 'click' ? (e: Event) => { audio.unlock(); audio.ui('click'); v(e); } : v);
    } else if (k === 'style' && typeof v === 'object') {
      // CSS custom properties (--x) need setProperty; Object.assign silently ignores them
      for (const [sk, sv] of Object.entries(v)) {
        if (sk.startsWith('--')) el.style.setProperty(sk, String(sv)); else (el.style as any)[sk] = sv;
      }
    }
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children) if (c !== null && c !== undefined && c !== false) el.append(c);
  return el;
}

export function toast(msg: string, ms = 2600) {
  const root = document.getElementById('toasts')!;
  const el = h('div', { class: 'toast', role: 'status' }, msg);
  root.append(el);
  setTimeout(() => el.classList.add('out'), ms);
  setTimeout(() => el.remove(), ms + 400);
}

export function modal(content: HTMLElement, opts: { onClose?: () => void; dismissable?: boolean } = {}) {
  const back = h('div', { class: 'modal-back' });
  const box = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true' }, content);
  back.append(box);
  // a visible way out: a ✕ in the corner of every dialog that can be dismissed
  // (tapping outside still works; dialogs that bring their own ✕ keep it)
  let close = () => {};
  const own = () => !!content.querySelector('.bk-x, .modal-x');
  if (opts.dismissable !== false && !own()) {
    const x = h('button', { class: 'btn icon tiny modal-x', 'aria-label': L(CLOSE), title: L(CLOSE), html: '✕', onclick: () => close() });
    box.append(x);
    // a dialog that draws its contents (and its own ✕) right after opening keeps only its own
    new MutationObserver((_, mo) => { if (own()) { x.remove(); mo.disconnect(); } }).observe(content, { childList: true, subtree: true });
  }
  // every dialog shrinks to fit small screens instead of scrolling
  queueMicrotask(() => import('./fit').then((f) => f.fitPanel(box, { min: 0.45, margin: 8 })));
  close = () => { back.classList.add('out'); setTimeout(() => back.remove(), 200); opts.onClose?.(); };
  if (opts.dismissable !== false) back.addEventListener('pointerdown', (e) => { if (e.target === back) close(); });
  document.body.append(back);
  return close;
}

export function confirmBox(msg: string, yes: string, no: string, yesClass = 'danger'): Promise<boolean> {
  return new Promise((res) => {
    let close = () => {};
    const box = h('div', { class: 'confirm' },
      h('p', {}, msg),
      h('div', { class: 'row' },
        // answer first: closing the dialog also resolves (as "no") for taps outside it
        h('button', { class: 'btn ghost', onclick: () => { res(false); close(); } }, no),
        h('button', { class: `btn ${yesClass}`, onclick: () => { res(true); close(); } }, yes)));
    close = modal(box, { onClose: () => res(false) });
  });
}

export const icon = (name: string) => `<span class="ic" aria-hidden="true">${ICONS[name] ?? name}</span>`;

/** Inline SVG icons, original, stroke-based */
const sv = (d: string) => `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const ICONS: Record<string, string> = {
  play: `<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
  stop: `<svg viewBox="0 0 24 24" width="1em" height="1em"><rect x="5.5" y="5.5" width="13" height="13" rx="2.5" fill="currentColor"/></svg>`,
  back: sv('<path d="M15 5l-7 7 7 7"/>'),
  rotL: sv('<path d="M4 4v6h6"/><path d="M5 13a8 8 0 1 0 2.5-6.5L4 10"/>'),
  rotR: sv('<path d="M20 4v6h-6"/><path d="M19 13a8 8 0 1 1-2.5-6.5L20 10"/>'),
  flip: sv('<path d="M12 3v18"/><path d="M8 7L3 12l5 5z"/><path d="M16 7l5 5-5 5z"/>'),
  minus: sv('<path d="M5 12h14"/>'),
  plus: sv('<path d="M12 5v14M5 12h14"/>'),
  trash: sv('<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>'),
  power: sv('<path d="M12 3v8"/><path d="M6.3 7.5a8 8 0 1 0 11.4 0"/>'),
  lock: sv('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  bulb: sv('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'),
  slow: sv('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/><path d="M9 2h6"/>'),
  trail: sv('<circle cx="5" cy="18" r="1.5"/><circle cx="10" cy="12" r="1.5"/><circle cx="15" cy="8" r="1.5"/><circle cx="20" cy="6" r="1.5"/>'),
  arrow: sv('<path d="M4 20L20 4"/><path d="M10 4h10v10"/>'),
  reset: sv('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
  gear: sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  save: sv('<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h8V3"/><rect x="8" y="13" width="8" height="6"/>'),
  share: sv('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>'),
  edit: sv('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
  star: `<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="currentColor" stroke="#2d2347" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  sound: sv('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M19 6a8 8 0 0 1 0 12"/>'),
  globe: sv('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  check: sv('<path d="M4 12l5 5L20 6"/>'),
  close: sv('<path d="M6 6l12 12M18 6L6 18"/>'),
  zoomIn: sv('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/><path d="M10.5 7.8v5.4M7.8 10.5h5.4"/>'),
  zoomOut: sv('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/><path d="M7.8 10.5h5.4"/>'),
  undo: sv('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  redo: sv('<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'),
  chev: sv('<path d="M9 5l7 7-7 7"/>'),
  viewFit: sv('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><rect x="8.5" y="8.5" width="7" height="7" rx="1.5"/>'),
};

/** Moves the focus to a dialog's main button for keyboard users only: on touch screens an
 *  automatic focus just draws a ring around the button for no reason. */
export function focusForKeys(el: HTMLElement | null | undefined) {
  if (!el) return;
  try { if (matchMedia('(pointer: coarse)').matches) return; } catch { /* no matchMedia: focus anyway */ }
  el.focus({ preventScroll: true });
}
