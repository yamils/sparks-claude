import { T } from '../i18n';
import { chispaSVG } from '../render/mascot';
import { store } from '../storage';
import { h } from './dom';

/**
 * Opening animation (≈3 s, tap to skip): a bolt of lightning strikes, a gear spins up,
 * Chispa pops out and waves, the title bounces in while the sky turns from night to dawn.
 * Shown once per app launch. Skipped when "less motion" is on.
 */
export function playIntro(done: () => void) {
  const calm = store().a11y.calm || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  try { seen = sessionStorage.getItem('chispa.intro') === '1'; sessionStorage.setItem('chispa.intro', '1'); } catch { /* ignore */ }
  if (calm || seen) return done();
  const title = T('appName');
  const letters = [...title].map((ch, i) => h('span', { class: 'il', style: { animationDelay: `${1.75 + i * 0.045}s` } }, ch === ' ' ? ' ' : ch));
  const sparks = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    const d = 140 + (i % 3) * 50;
    return h('span', { class: 'ispark', style: { '--dx': `${Math.cos(a) * d}px`, '--dy': `${Math.sin(a) * d}px`, animationDelay: `${2.35 + (i % 5) * 0.03}s` } });
  });
  const stars = Array.from({ length: 40 }, (_, i) => h('span', { class: 'istar', style: { left: `${(i * 37) % 100}%`, top: `${(i * 53) % 70}%`, animationDelay: `${(i % 7) * 0.2}s` } }));
  const el = h('div', { class: 'intro', role: 'img', 'aria-label': title },
    h('div', { class: 'intro-sky' }), ...stars,
    h('div', { class: 'intro-bolt', html: '<svg viewBox="0 0 120 400" width="100%" height="100%" preserveAspectRatio="none"><path d="M70 0 L40 170 L78 170 L46 400" /></svg>' }),
    h('div', { class: 'intro-flash' }),
    h('div', { class: 'intro-stage' },
      h('div', { class: 'intro-gear', html: gearSVG() }),
      h('div', { class: 'intro-chispa', html: chispaSVG(180, 'happy') }),
      ...sparks),
    h('h1', { class: 'intro-title' }, ...letters),
    h('p', { class: 'intro-tag' }, T('tagline')),
    h('button', { class: 'intro-skip', 'aria-label': T('skip') }, T('skip')));
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    el.classList.add('out');
    setTimeout(() => { el.remove(); }, 450);
    done();
  };
  el.addEventListener('pointerdown', finish);
  document.body.append(el);
  setTimeout(finish, 3500);
}

function gearSVG() {
  const teeth = 12, r = 70, R = 86;
  let d = '';
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2, a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2;
    const rad = i % 2 ? r : R;
    d += `${i ? 'L' : 'M'}${100 + Math.cos(a0) * rad} ${100 + Math.sin(a0) * rad} L${100 + Math.cos(a1) * rad} ${100 + Math.sin(a1) * rad} `;
  }
  return `<svg viewBox="0 0 200 200" width="230" height="230"><path d="${d}Z" fill="#ffd166" stroke="#2d2347" stroke-width="6" stroke-linejoin="round"/><circle cx="100" cy="100" r="34" fill="#f4a261" stroke="#2d2347" stroke-width="6"/><circle cx="100" cy="100" r="10" fill="#2d2347"/></svg>`;
}
