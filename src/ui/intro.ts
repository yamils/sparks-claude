import { T } from '../i18n';
import { chispaSVG } from '../render/mascot';
import { store } from '../storage';
import { h } from './dom';
import { logoImg, logoUrl } from './brand';
import { introSound } from './introSound';

/**
 * Opening animation, tap anywhere to skip.
 *
 * The very first time on a device it is a little invention (≈4 s): on the inventor's grid paper a
 * ball rolls down a ramp, knocks over a row of dominoes, the last one presses a button and a bulb
 * lights up. Its glow fills the screen and turns into the turquoise burst of the app icon, Chispa
 * jumps in, the logo is stamped and the picture closes in on Chispa (an iris, like the old
 * cartoons) over the title screen. After that, each launch only plays the short ending (≈2 s).
 *
 * Drawn in the game's own style (ink outline, glossy fills) as SVG, so it does not need the game's
 * drawing code (that one comes with the physics engine, loaded later). The machine moves with a
 * small timeline below that follows real motion: the ball speeds up on the ramp, flies off in a
 * parabola, bounces; each domino leans on the next one at the angle where they really touch.
 * Skipped with "less motion" and once per app launch.
 */
export function playIntro(done: () => void) {
  const calm = store().a11y.calm || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let seen = false;
  try { seen = sessionStorage.getItem('chispa.intro') === '1'; sessionStorage.setItem('chispa.intro', '1'); } catch { /* ignore */ }
  if (calm || seen) return done();
  let full = true;
  try { full = localStorage.getItem(FULL_KEY) !== '1'; localStorage.setItem(FULL_KEY, '1'); } catch { /* ignore */ }

  const plan = machinePlan();
  // the burst starts just after the bulb's light has filled the screen
  const t0 = full ? plan.tLamp + 0.45 : 0;
  const title = T('appName');
  const sparks = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2 + 0.2;
    const d = 120 + (i % 3) * 46;
    return h('span', { class: `ispark k${i % 3}`, style: { '--dx': `${Math.cos(a) * d}px`, '--dy': `${Math.sin(a) * d}px`, animationDelay: `calc(var(--t0) + ${0.5 + (i % 4) * 0.025}s)` } });
  });
  const twinkles = Array.from({ length: 14 }, (_, i) => h('span', { class: 'itwinkle', style: { left: `${(i * 41 + 7) % 100}%`, top: `${(i * 67 + 11) % 100}%`, animationDelay: `calc(var(--t0) + ${0.3 + (i % 5) * 0.27}s)` } }));
  const brand = h('div', { class: 'intro-brand' },
    h('h1', { class: 'intro-title' }, logoImg('stack', 'il'), h('span', { class: 'intro-shine', style: { '--logo': `url("${logoUrl('stack')}")` } })),
    h('p', { class: 'intro-tag' }, T('tagline')));
  const chispa = h('div', { class: 'intro-chispa', html: chispaSVG(220, 'happy') });
  const el = h('div', { class: `intro ${full ? 'full' : 'short'}`, role: 'img', 'aria-label': title, style: { '--t0': `${t0}s` } },
    h('div', { class: 'intro-burst' }, h('div', { class: 'intro-rays' }), ...twinkles),
    h('div', { class: 'intro-hero' },
      h('div', { class: 'intro-chispa-wrap' }, h('div', { class: 'intro-halo' }), chispa),
      h('div', { class: 'intro-brand-wrap' }, brand, ...sparks)),
    h('button', { class: 'intro-skip', 'aria-label': T('skip') }, T('skip')));

  // the sounds follow the same timeline (src/ui/introSound.ts)
  const sound = introSound({ t0, machine: full ? plan : undefined });
  let stop = () => {};
  if (full) {
    const paper = h('div', { class: 'intro-paper' }, h('div', { class: 'intro-doodles', html: DOODLES }), h('div', { class: 'intro-machine', html: MACHINE }));
    const glow = h('div', { class: 'intro-glow' });
    el.prepend(paper, glow);
    glow.style.setProperty('--gout', `${t0 - plan.tLamp}s`);
    stop = runMachine(paper.querySelector<SVGSVGElement>('.intro-machine svg')!, glow, plan, t0);
  }

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    stop();
    sound.stop();
    sound.iris();
    // the iris closes on Chispa's face
    const r = chispa.getBoundingClientRect();
    el.style.setProperty('--ix', `${r.width ? r.left + r.width / 2 : innerWidth / 2}px`);
    el.style.setProperty('--iy', `${r.height ? r.top + r.height * 0.36 : innerHeight / 2}px`);
    el.classList.add('out');
    setTimeout(() => { el.remove(); }, 650);
    done();
  };
  el.addEventListener('pointerdown', finish);
  document.body.append(el);
  setTimeout(finish, (t0 + HOLD) * 1000);
}

const FULL_KEY = 'chispa.introFull';
/** how long the ending stays before the iris closes */
const HOLD = 1.75;

/* ------------------------------------------------------------------------------------------------
 * The machine. One SVG, 1160 × 540 units; the bench top is at y = FLOOR.
 * ---------------------------------------------------------------------------------------------- */
const INK = '#2d2347';
const FLOOR = 450;
const BALL_R = 24;
const DOM = { w: 18, h: 88, x: [690, 752, 814, 876] };
const BTN = { x: 952, base: 16, dome: 14, pressed: 5 };
const LAMP = { x: 1092, k: 2.3 };
const RAMP = { ax: 110, ay: 236, bx: 350, by: 318 };

/** the angle (radians, clockwise) at which a domino pivoting on (px, FLOOR) touches point (x, y) with its right face */
const reach = (px: number, x: number, y: number) => Math.atan2(x - px, FLOOR - y);
/** rotate (x, y) clockwise by a (screen coordinates, y down) */
const rot = (x: number, y: number, a: number) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

/** final angle of each domino: the last one lies on the pressed button, each other one leans on the next */
function restAngles() {
  const n = DOM.x.length;
  const out = new Array<number>(n);
  const piv = (i: number) => DOM.x[i] + DOM.w / 2;
  out[n - 1] = reach(piv(n - 1), BTN.x, FLOOR - BTN.base - BTN.pressed);
  for (let i = n - 2; i >= 0; i--) {
    // where the next domino's left face is: the line through Q with direction dir
    const nb = out[i + 1];
    const [qx, qy] = rot(-DOM.w, 0, nb), [nx, ny] = rot(-1, 0, nb);
    const Q = [piv(i + 1) + qx, FLOOR + qy];
    // the top-right corner of this domino, leaning by a, has to sit on that face
    let lo = 0, hi = Math.PI / 2;
    for (let k = 0; k < 30; k++) {
      const a = (lo + hi) / 2;
      const [cx, cy] = rot(0, -DOM.h, a);
      const d = (piv(i) + cx - Q[0]) * nx + (FLOOR + cy - Q[1]) * ny;
      if (d > 0) lo = a; else hi = a;
    }
    out[i] = lo;
  }
  return out;
}

/** the machine's timeline (seconds) and the ball's path */
function machinePlan() {
  const rest = restAngles();

  // 1 · down the ramp (speeds up), 2 · off the end in a parabola, 3 · a small bounce, 4 · rolls to the first domino
  const len = Math.hypot(RAMP.bx - RAMP.ax, RAMP.by - RAMP.ay);
  const dx = (RAMP.bx - RAMP.ax) / len, dy = (RAMP.by - RAMP.ay) / len;
  const off = 9 + BALL_R; // half the plank + the ball
  const nx = dy * off, ny = -dx * off;
  const s0 = 20, tRoll = 0.5, tStart = 0.18;
  const v = (2 * (len - s0)) / tRoll, vx = v * dx, vy = v * dy, g = 2600;
  const ex = RAMP.bx + nx, ey = RAMP.by + ny, ground = FLOOR - BALL_R;
  const tFly = (-vy + Math.sqrt(vy * vy + 2 * g * (ground - ey))) / g;
  const landX = ex + vx * tFly;
  const tHop = 0.15, hopX = landX + vx * 0.45 * tHop;
  const hitX = DOM.x[0] - DOM.w / 2 - BALL_R;
  const tRun = Math.max(0.08, ((hitX - hopX) * 2) / (vx * 0.45));
  const T1 = tStart + tRoll, T2 = T1 + tFly, T3 = T2 + tHop, THIT = T3 + tRun;

  // dominoes: each one falls faster and faster; the next starts when this one reaches it
  const fall = 0.15;
  const touch = Math.asin(Math.min(1, (DOM.x[1] - DOM.x[0] - DOM.w) / DOM.h));
  const starts = DOM.x.map((_, i) => THIT + i * fall * Math.sqrt(touch / rest[0]));
  const tPress = starts[starts.length - 1] + fall;
  const tLamp = tPress + 0.2;

  const ballAt = (t: number): [number, number, number] => {
    if (t < tStart) return [RAMP.ax + dx * s0 + nx, RAMP.ay + dy * s0 + ny, s0];
    if (t < T1) { const u = (t - tStart) / tRoll, s = s0 + (len - s0) * u * u; return [RAMP.ax + dx * s + nx, RAMP.ay + dy * s + ny, s]; }
    if (t < T2) { const u = t - T1; return [ex + vx * u, ey + vy * u + 0.5 * g * u * u, len + v * u]; }
    if (t < T3) { const u = (t - T2) / tHop; const x = landX + (hopX - landX) * u; return [x, ground - 4 * 20 * u * (1 - u), len + v * tFly + (x - landX)]; }
    const u = Math.min(1, (t - T3) / tRun), x = hopX + (hitX - hopX) * (1 - (1 - u) * (1 - u));
    return [x, ground, len + v * tFly + (x - landX)];
  };

  return { rest, starts, fall, tPress, tLamp, ballAt, tStart, T1, T2, T3, THIT };
}
type Plan = ReturnType<typeof machinePlan>;

/** Moves the machine; returns a function that stops it. */
function runMachine(svg: SVGSVGElement, glow: HTMLElement, plan: Plan, t0: number) {
  const $ = (s: string) => svg.querySelector<SVGGElement>(s)!;
  const ball = $('#iball'), spin = $('#iball-spin'), dome = $('#idome'), pulse = svg.querySelector<SVGPathElement>('#ipulse')!;
  const doms = [...svg.querySelectorAll<SVGGElement>('.idom')];
  const { rest, starts, fall, tPress, tLamp, ballAt } = plan;
  let raf = 0, lit = false, pressed = false;
  const t00 = performance.now();
  const frame = () => {
    const t = (performance.now() - t00) / 1000;
    const [bx, by, dist] = ballAt(t);
    ball.setAttribute('transform', `translate(${bx.toFixed(1)} ${by.toFixed(1)})`);
    spin.setAttribute('transform', `rotate(${((dist / BALL_R) * 180 / Math.PI).toFixed(1)})`);
    doms.forEach((d, i) => {
      const u = Math.max(0, Math.min(1, (t - starts[i]) / fall));
      d.setAttribute('transform', `translate(${DOM.x[i] + DOM.w / 2} ${FLOOR}) rotate(${(rest[i] * u * u * 180 / Math.PI).toFixed(2)})`);
    });
    if (!pressed && t >= tPress) { pressed = true; dome.classList.add('down'); }
    const p = Math.max(0, Math.min(1, (t - tPress) / (tLamp - tPress)));
    pulse.style.strokeDashoffset = String(100 - p * 130);
    pulse.style.opacity = p > 0 && p < 1 ? '1' : '0';
    if (!lit && t >= tLamp) {
      lit = true;
      svg.classList.add('lit');
      const r = svg.querySelector('#iglass')!.getBoundingClientRect();
      glow.style.left = `${r.left + r.width / 2}px`;
      glow.style.top = `${r.top + r.height / 2}px`;
      glow.classList.add('go');
    }
    if (t < t0 + 0.6) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

/* ---------------------------------------------------------------- art (game style: ink + gloss) */
const shine = (d: string, w = 4, o = 0.75) => `<path d="${d}" stroke="#fff" stroke-width="${w}" stroke-linecap="round" fill="none" opacity="${o}"/>`;
const rivet = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#8d99ae" stroke="${INK}" stroke-width="2"/>`;

function plank() {
  const len = Math.hypot(RAMP.bx - RAMP.ax, RAMP.by - RAMP.ay);
  const a = (Math.atan2(RAMP.by - RAMP.ay, RAMP.bx - RAMP.ax) * 180) / Math.PI;
  const cx = (RAMP.ax + RAMP.bx) / 2, cy = (RAMP.ay + RAMP.by) / 2, L = len / 2;
  const grain = [-0.6, -0.2, 0.25].map((k) => `<path d="M${k * L} -3 h${L * 0.3}" stroke="#c98d4f" stroke-width="2" stroke-linecap="round"/>`).join('');
  return `<g transform="translate(${cx} ${cy}) rotate(${a.toFixed(2)})">
    <rect x="${-L}" y="-9" width="${len}" height="18" rx="8" fill="#ecb878" stroke="${INK}" stroke-width="4"/>
    ${grain}${shine(`M${-L + 14} -4 H${L - 40}`, 2.5, 0.6)}${rivet(-L + 11, 0)}${rivet(L - 11, 0)}</g>`;
}

const post = (x: number, top: number, w: number) => `<rect x="${x - w / 2}" y="${top}" width="${w}" height="${FLOOR - top + 4}" rx="4" fill="#c98d4f" stroke="${INK}" stroke-width="4"/>${shine(`M${x - w / 2 + 6} ${top + 10} V${FLOOR - 12}`, 2.5, 0.4)}`;

function domino() {
  const { w, h } = DOM;
  const dots = [-0.27, -0.13, 0.13, 0.27].map((k) => `<circle cx="${-w / 2}" cy="${-h / 2 + k * h}" r="2.9" fill="${INK}"/>`).join('');
  return `<rect x="${-w}" y="${-h}" width="${w}" height="${h}" rx="5" fill="#fff8ea" stroke="${INK}" stroke-width="3.5"/>
    <rect x="${-w + 4}" y="${-h / 2 - 1.2}" width="${w - 8}" height="2.4" fill="${INK}"/>${dots}
    ${shine(`M${-w + 5} ${-h + 10} V${-h + 28}`, 2.5, 0.9)}`;
}

function lamp() {
  // the toolbox's lamp (src/render/art.ts), bigger
  const filament = 'M-5 4 L-5 -9 L-2.5 -15 L0 -10 L2.5 -15 L5 -9 L5 4';
  return `<g transform="translate(${LAMP.x} ${FLOOR - 42 * LAMP.k}) scale(${LAMP.k})">
    <rect x="-18" y="34" width="36" height="8" rx="3" fill="#5b5f97" stroke="${INK}" stroke-width="2.5"/>
    <rect x="-4" y="14" width="8" height="22" rx="2" fill="#8d99ae" stroke="${INK}" stroke-width="2.2"/>
    <rect x="-10" y="5" width="20" height="13" rx="3" fill="#c8cfdb" stroke="${INK}" stroke-width="2.2"/>
    <path d="M-10 9.5 L10 8 M-10 13.5 L10 12" stroke="rgba(45,35,71,.5)" stroke-width="1.4"/>
    <path id="iglass" class="iglass" d="M-8 6 A19 19 0 1 1 8 6 Z" stroke="${INK}" stroke-width="2.6"/>
    <path class="ifil" d="${filament}" fill="none" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="-6" cy="-21" rx="5" ry="3" fill="#fff" opacity=".85" transform="rotate(-35 -6 -21)"/></g>`;
}

function button() {
  const b = BTN, y = FLOOR - b.base;
  return `<rect x="${b.x - 40}" y="${y}" width="80" height="${b.base + 2}" rx="6" fill="#5b5f97" stroke="${INK}" stroke-width="3.5"/>
    ${rivet(b.x - 31, y + 8)}${rivet(b.x + 31, y + 8)}
    <g id="idome"><path class="up" d="M${b.x - 27} ${y} A27 ${b.dome} 0 0 1 ${b.x + 27} ${y} Z" fill="#ef476f" stroke="${INK}" stroke-width="3.5"/>
    ${shine(`M${b.x - 16} ${y - 6} Q${b.x - 10} ${y - 10.5} ${b.x - 3} ${y - 11.5}`, 3, 0.75).replace('<path', '<path class="up"')}
    <path class="dn" d="M${b.x - 27} ${y} A27 ${b.pressed} 0 0 1 ${b.x + 27} ${y} Z" fill="#2ec4b6" stroke="${INK}" stroke-width="3.5"/></g>`;
}

function wire() {
  const d = `M${BTN.x + 40} ${FLOOR - 6} C${BTN.x + 66} ${FLOOR + 62}, ${LAMP.x - 60} ${FLOOR + 62}, ${LAMP.x - 26} ${FLOOR - 4}`;
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#ffd166" stroke-width="4.5" stroke-linecap="round"/>
    <path id="ipulse" d="${d}" pathLength="100" fill="none" stroke="#fffbe6" stroke-width="7" stroke-linecap="round" stroke-dasharray="26 200" stroke-dashoffset="100" style="opacity:0;filter:drop-shadow(0 0 6px #ffe066)"/>`;
}

const ball = () => `<g id="iball"><g id="iball-spin">
  <circle r="${BALL_R}" fill="#f2545b" stroke="${INK}" stroke-width="4"/>
  <path d="M-24 3 Q0 -11 24 -5 L24 4 Q0 -2 -24 12 Z" fill="#ffd166"/>
  <circle r="${BALL_R}" fill="none" stroke="${INK}" stroke-width="4"/></g>
  <ellipse cx="-8" cy="-10" rx="7" ry="4.5" fill="#fff" opacity=".8" transform="rotate(-35 -8 -10)"/></g>`;

const MACHINE = `<svg viewBox="30 150 1110 380" preserveAspectRatio="xMidYMid meet" width="100%" height="100%" aria-hidden="true">
  <defs><radialGradient id="ilampglow"><stop offset="0" stop-color="#fff6b0" stop-opacity=".95"/><stop offset=".55" stop-color="#ffd166" stop-opacity=".45"/><stop offset="1" stop-color="#ffd166" stop-opacity="0"/></radialGradient></defs>
  <rect x="30" y="${FLOOR}" width="1100" height="26" rx="9" fill="#ecb878" stroke="${INK}" stroke-width="4"/>
  <rect x="44" y="${FLOOR + 26}" width="1072" height="44" rx="6" fill="#c98d4f" stroke="${INK}" stroke-width="4"/>
  ${shine(`M50 ${FLOOR + 8} H1110`, 3, 0.5)}
  ${post(RAMP.ax + 22, RAMP.ay + 8, 22)}${post(RAMP.bx - 14, RAMP.by + 6, 20)}
  ${plank()}
  ${wire()}
  <circle class="ilamp-glow" cx="${LAMP.x}" cy="${FLOOR - 56 * LAMP.k}" r="150" fill="url(#ilampglow)"/>
  ${lamp()}
  ${button()}
  ${DOM.x.map(() => `<g class="idom">${domino()}</g>`).join('')}
  ${ball()}
</svg>`;

/** faint pencil sketches on the paper: gears and a few arrows, like an inventor's notebook */
const gear = (x: number, y: number, r: number, cls: string) => {
  const n = 10, R = r * 1.22;
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a0 = (i / (n * 2)) * Math.PI * 2, a1 = ((i + 1) / (n * 2)) * Math.PI * 2, q = i % 2 ? r : R;
    d += `${i ? 'L' : 'M'}${(Math.cos(a0) * q).toFixed(1)} ${(Math.sin(a0) * q).toFixed(1)} L${(Math.cos(a1) * q).toFixed(1)} ${(Math.sin(a1) * q).toFixed(1)} `;
  }
  return `<g transform="translate(${x} ${y})"><g class="${cls}"><path d="${d}Z"/><circle r="${r * 0.35}"/></g></g>`;
};
const DOODLES = `<svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true">
  ${gear(90, 90, 46, 'g1')}${gear(165, 150, 28, 'g2')}${gear(900, 500, 60, 'g2')}${gear(930, 90, 30, 'g1')}
  <path d="M420 70 q40 -30 80 0 t80 0" /><path d="M575 62 l8 8 -11 3" />
  <path d="M60 520 h90 M60 540 h60" /><circle cx="760" cy="80" r="14"/><path d="M760 60 v-10 M780 80 h10 M745 65 l-7 -7"/>
</svg>`;
