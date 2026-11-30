import type { PartInstance } from '../core/simulation';
import type { Placement } from '../core/types';
import { INK, circle, fillStroke, rr, shine } from './art';

/**
 * The game's characters: Chispa (the mascot, drawn as SVG for the UI) and the animal
 * friends Tornillo, Rulo and Pipa (drawn on the board canvas). Original designs.
 *
 * Style (docs/ESTILO.md): thick ink outline, soft round shapes, light from the top-left
 * with ONE soft highlight and ONE solid shadow (bottom-right) per shape, big heads.
 */
type C = CanvasRenderingContext2D;

// ------------------------------------------------------------------ Chispa (SVG)

/** Chispa's current look (body color + accessory), set from the player's saved choice. */
export const chispaLook = { color: '#ff8c42', hat: 'none' };

/** Chispa's face. 'happy' and 'wow' are the classics; the others add a bit of acting. */
export type ChispaMood = 'happy' | 'wow' | 'wink' | 'think' | 'oops';

/** a hex colour multiplied toward black (k < 1) or mixed toward white (k > 1) */
function tone(hex: string, k: number) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(k <= 1 ? v * k : v + (255 - v) * (k - 1)));
  return `#${ch.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('')}`;
}

const S = '#2d2347'; // ink, for the SVG strings
const BOLT = 'M57 0 H69 L62.5 8 H70 L52 24 L57 12 H50 Z';
const BODY = 'M60 80 C80 80 89 92 88 104 C87 114 77 119 60 119 C43 119 33 114 32 104 C31 92 40 80 60 80 Z';
const HEAD = 'x="24" y="28" width="72" height="56" rx="26"';
const star5 = (x: number, y: number, r: number) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr2 = i % 2 ? r * 0.45 : r;
    d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * rr2).toFixed(1)} ${(y + Math.sin(a) * rr2).toFixed(1)} `;
  }
  return `${d}Z`;
};
const glint = (x: number, y: number, rx: number, ry: number, a = -30, o = 0.7) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${a} ${x} ${y})"/>`;

/** Accessories, drawn over Chispa's head (viewBox 0 0 120 130, head top at y≈28). */
const HATS: Record<string, string> = {
  none: '',
  cap: `<path d="M30 39 C30 21 44 15 60 15 C76 15 90 21 90 39 Z" fill="#ef476f"/>
<path d="M76 18 C86 23 90 30 90 39 L80 39 C80 31 79 24 76 18 Z" fill="#c9365a"/>
<path d="M30 39 C30 21 44 15 60 15 C76 15 90 21 90 39 Z" fill="none" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
<path d="M60 16 Q57 27 59 38" stroke="${S}" stroke-width="2" fill="none" opacity=".45"/>
<path d="M80 37 Q104 33 114 41 Q104 48 82 45 Z" fill="#d63a60" stroke="${S}" stroke-width="3.5" stroke-linejoin="round"/>
<circle cx="60" cy="15" r="4" fill="#ffd166" stroke="${S}" stroke-width="2.5"/>${glint(42, 25, 6, 2.6, -35)}`,
  goggles: `<path d="M24 45 Q60 21 96 45" stroke="${S}" stroke-width="10" fill="none" stroke-linecap="round"/>
<path d="M24 45 Q60 21 96 45" stroke="#5b5f97" stroke-width="5" fill="none" stroke-linecap="round"/>
<circle cx="44" cy="32" r="11" fill="#c9cfe6" stroke="${S}" stroke-width="3.5"/><circle cx="76" cy="32" r="11" fill="#c9cfe6" stroke="${S}" stroke-width="3.5"/>
<circle cx="44" cy="32" r="6.8" fill="#4cc9f0" stroke="${S}" stroke-width="2.2"/><circle cx="76" cy="32" r="6.8" fill="#4cc9f0" stroke="${S}" stroke-width="2.2"/>
<path d="M47 35.5 A5 5 0 0 0 49.5 31 M79 35.5 A5 5 0 0 0 81.5 31" stroke="#2a8fb8" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<circle cx="41.5" cy="29.5" r="2.4" fill="#fff"/><circle cx="73.5" cy="29.5" r="2.4" fill="#fff"/>
<rect x="55" y="29" width="10" height="5" rx="2.5" fill="#5b5f97" stroke="${S}" stroke-width="2"/>`,
  bow: `<path d="M84 27 C76 15 66 18 68 28 C66 39 76 40 84 27 Z" fill="#ff6fae" stroke="${S}" stroke-width="3.2" stroke-linejoin="round"/>
<path d="M84 27 C92 15 102 18 100 28 C102 39 92 40 84 27 Z" fill="#ff6fae" stroke="${S}" stroke-width="3.2" stroke-linejoin="round"/>
<path d="M72 29 Q76 33 80 30 M96 29 Q92 33 88 30" stroke="#d9488a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<circle cx="84" cy="27.5" r="5" fill="#e0558f" stroke="${S}" stroke-width="2.8"/>${glint(71, 23, 3, 1.6, -40, 0.75)}`,
  helmet: `<rect x="31" y="83" width="58" height="10" rx="5" fill="#c9cfe6" stroke="${S}" stroke-width="3.5"/>
<rect x="36" y="85" width="22" height="3" rx="1.5" fill="#fff" opacity=".7"/>
<circle cx="60" cy="52" r="44" fill="#bde0fe" fill-opacity=".14" stroke="${S}" stroke-width="4"/>
<path d="M27 40 Q35 20 55 13" stroke="#fff" stroke-width="5.5" fill="none" stroke-linecap="round" opacity=".85"/>
<circle cx="25" cy="50" r="2.6" fill="#fff" opacity=".85"/>
<path d="M88 78 Q99 66 101 52" stroke="#7fb2d9" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".55"/>`,
  propeller: `<path d="M57.5 5 h5 v13 h-5 z" fill="#8d99ae" stroke="${S}" stroke-width="2"/>
<path d="M31 40 C31 22 45 17 60 17 C75 17 89 22 89 40 Z" fill="#2ec4b6"/>
<path d="M45 19.5 Q40.5 29 41.5 40 M75 19.5 Q79.5 29 78.5 40" stroke="#ffd166" stroke-width="5" fill="none"/>
<path d="M77 20 C85 25 89 31 89 40 L83 40 C83 32 81 26 77 20 Z" fill="#1f9e92" opacity=".8"/>
<path d="M31 40 C31 22 45 17 60 17 C75 17 89 22 89 40 Z" fill="none" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
<ellipse cx="46.5" cy="6" rx="13" ry="4.2" fill="#ffd166" stroke="${S}" stroke-width="2.6"/>
<ellipse cx="73.5" cy="6" rx="13" ry="4.2" fill="#ef476f" stroke="${S}" stroke-width="2.6"/>
<circle cx="60" cy="6" r="3.6" fill="#fff" stroke="${S}" stroke-width="2.2"/>${glint(41, 27, 5, 2.4, -40)}`,
  wizard: `<path d="M29 39 L55 3 Q60 -2 64 4 L91 39 Z" fill="#8e7dff"/>
<path d="M64 4 L91 39 L78 39 L60 9 Z" fill="#6c5ce0"/>
<path d="M29 39 L55 3 Q60 -2 64 4 L91 39 Z" fill="none" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
<path d="${star5(51, 25, 6.5)}" fill="#ffd166" stroke="${S}" stroke-width="1.8" stroke-linejoin="round"/>
<circle cx="68" cy="29" r="2.4" fill="#ffd166"/><circle cx="61" cy="14" r="1.9" fill="#ffd166"/>
<ellipse cx="60" cy="39" rx="37" ry="5.5" fill="#6c5ce0" stroke="${S}" stroke-width="3.5"/>`,
  headphones: `<path d="M18 58 C18 12 102 12 102 58" stroke="${S}" stroke-width="10" fill="none" stroke-linecap="round"/>
<path d="M18 58 C18 12 102 12 102 58" stroke="#ef476f" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M30 30 Q42 20 56 19" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>
<rect x="9" y="44" width="17" height="27" rx="8" fill="#ef476f" stroke="${S}" stroke-width="3.5"/>
<rect x="94" y="44" width="17" height="27" rx="8" fill="#ef476f" stroke="${S}" stroke-width="3.5"/>
<rect x="19" y="48" width="8" height="19" rx="4" fill="#5b5f97" stroke="${S}" stroke-width="2.5"/>
<rect x="93" y="48" width="8" height="19" rx="4" fill="#5b5f97" stroke="${S}" stroke-width="2.5"/>
<rect x="12.5" y="48" width="3" height="10" rx="1.5" fill="#fff" opacity=".7"/>`,
  crown: `<path d="M36 38 L33 15 L47 26 L60 9 L73 26 L87 15 L84 38 Z" fill="#ffd166"/>
<path d="M73 26 L87 15 L84 38 L76 38 Z" fill="#f0a92e"/>
<path d="M36 38 L33 15 L47 26 L60 9 L73 26 L87 15 L84 38 Z" fill="none" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
<rect x="33" y="31" width="54" height="9" rx="4" fill="#f4b93a" stroke="${S}" stroke-width="3"/>
<circle cx="33" cy="15" r="3.2" fill="#ffd166" stroke="${S}" stroke-width="2.2"/><circle cx="60" cy="9" r="3.4" fill="#ffd166" stroke="${S}" stroke-width="2.2"/><circle cx="87" cy="15" r="3.2" fill="#ffd166" stroke="${S}" stroke-width="2.2"/>
<circle cx="60" cy="35.5" r="3.6" fill="#ef476f" stroke="${S}" stroke-width="1.8"/><circle cx="46" cy="35.5" r="2.6" fill="#2ec4b6" stroke="${S}" stroke-width="1.6"/><circle cx="74" cy="35.5" r="2.6" fill="#2ec4b6" stroke="${S}" stroke-width="1.6"/>
${glint(43, 26, 2.2, 4, 20, 0.8)}`,
  miner: `<path d="M53 20 L36 0 L84 0 L67 20 Z" fill="#fff8b0" opacity=".5"/>
<path d="M28 40 C28 20 43 14 60 14 C77 14 92 20 92 40 Z" fill="#ffd166"/>
<path d="M76 17 C86 22 92 29 92 40 L83 40 C83 31 81 23 76 17 Z" fill="#f0a92e"/>
<path d="M28 40 C28 20 43 14 60 14 C77 14 92 20 92 40 Z" fill="none" stroke="${S}" stroke-width="4" stroke-linejoin="round"/>
<rect x="21" y="36" width="78" height="8.5" rx="4.2" fill="#f4a261" stroke="${S}" stroke-width="3.5"/>
<rect x="49" y="17" width="22" height="15" rx="5" fill="#8d99ae" stroke="${S}" stroke-width="3"/>
<circle cx="60" cy="24.5" r="5.5" fill="#fff8b0" stroke="${S}" stroke-width="2.5"/><circle cx="58.3" cy="22.8" r="1.6" fill="#fff"/>
${glint(37, 27, 5, 2.4, -45)}`,
};

/** eyes + brows (inside the blinking group) and mouth for each mood */
function face(mood: ChispaMood) {
  const oval = (x: number, y: number, rx: number, ry: number) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${S}"/><circle cx="${x - rx * 0.32}" cy="${y - ry * 0.36}" r="${rx * 0.42}" fill="#fff"/><circle cx="${x + rx * 0.32}" cy="${y + ry * 0.42}" r="${rx * 0.19}" fill="#fff"/>`;
  const arch = (x: number) => `<path d="M${x - 7} 57 Q${x} 48 ${x + 7} 57" stroke="${S}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const line = (d: string, w = 3.4) => `<path d="${d}" stroke="${S}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const smile = `<path d="M51.5 64.5 Q60 76.5 68.5 64.5 Z" fill="${S}" stroke="${S}" stroke-width="2.6" stroke-linejoin="round"/><path d="M56 70 Q60 67.4 64 70 Q60 72 56 70 Z" fill="#ff7a93"/>`;
  switch (mood) {
    case 'wow':
      return {
        eyes: oval(46.5, 55, 8.6, 10.6) + oval(73.5, 55, 8.6, 10.6),
        brows: line('M38 42 Q45 37.5 52 40.5', 3) + line('M68 40.5 Q75 37.5 82 42', 3),
        mouth: `<ellipse cx="60" cy="69.5" rx="5.2" ry="6.2" fill="${S}"/><ellipse cx="60" cy="72.6" rx="3" ry="1.7" fill="#ff7a93"/>`,
      };
    case 'wink':
      return { eyes: oval(47, 55, 7.5, 9.5) + arch(73), brows: '', mouth: line('M51.5 66 Q60 74 68.5 66') + `<path d="M62 69.5 Q65 74.5 67.5 69" fill="#ff7a93" stroke="${S}" stroke-width="2"/>` };
    case 'think':
      return {
        eyes: oval(49, 53, 7.2, 9.2) + oval(75, 53, 7.2, 9.2),
        brows: line('M40 44 L53 43', 3) + line('M66 41.5 Q73 37.5 81 41', 3),
        mouth: line('M54 69 Q60 66.5 66 68.5', 3.2),
      };
    case 'oops':
      return {
        eyes: oval(47, 56, 7.2, 9) + oval(73, 56, 7.2, 9),
        brows: line('M39 45 L52 41.5', 3) + line('M68 41.5 L81 45', 3),
        mouth: line('M51 69 Q55.5 65.5 60 69 Q64.5 72.5 69 69', 3.2),
      };
    default:
      return { eyes: oval(47, 55, 7.5, 9.5) + oval(73, 55, 7.5, 9.5), brows: '', mouth: smile };
  }
}

let chUid = 0;

/**
 * Chispa as an inline SVG string. viewBox 0 0 120 130: antenna + bolt at the top, a big
 * round head (≈43 % of the height) with a cream screen-face, a round body with the
 * turquoise belt, big mitten hands. Classes animated by CSS: ch-eyes (blink),
 * ch-bolt (glow), ch-arm (wave).
 */
export function chispaSVG(size = 120, mood: ChispaMood = 'happy', look = chispaLook) {
  const col = look.color;
  const dark = tone(col, 0.78), boot = tone(col, 0.62);
  const u = ++chUid;
  const f = face(mood);
  const hand = (x: number, y: number) =>
    `<circle cx="${x}" cy="${y}" r="9" fill="${dark}"/><circle cx="${x - 1.6}" cy="${y - 1.6}" r="7.4" fill="${col}"/><circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${S}" stroke-width="3.5"/>`;
  const arm = (d: string) => `<path d="${d}" stroke="${S}" stroke-width="11.5" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;
  return `<svg class="chispa" width="${size}" height="${size}" viewBox="0 0 120 130" aria-hidden="true">
<defs><clipPath id="chb${u}"><path d="${BODY}"/></clipPath><clipPath id="chh${u}"><rect ${HEAD}/></clipPath></defs>
<ellipse cx="60" cy="123.5" rx="31" ry="5" fill="${S}" opacity=".16"/>
<g class="ch-arm" transform="rotate(-25 90.5 94)">${arm('M82 95 L106 87')}${hand(107, 86)}</g>
${arm('M38 96 L25 107')}${hand(23, 108)}
<ellipse cx="47" cy="119" rx="10" ry="6" fill="${boot}" stroke="${S}" stroke-width="3.5"/><ellipse cx="73" cy="119" rx="10" ry="6" fill="${boot}" stroke="${S}" stroke-width="3.5"/>
<path d="${BODY}" fill="${dark}"/>
<g clip-path="url(#chb${u})"><path d="${BODY}" fill="${col}" transform="translate(-4.5 -4)"/>
<rect x="20" y="96" width="80" height="9.5" fill="#2ec4b6"/><rect x="20" y="102.5" width="80" height="3" fill="#1f9e92"/>
<path d="M20 96 H100 M20 105.5 H100" stroke="${S}" stroke-width="2.6"/></g>
<path d="${BODY}" fill="none" stroke="${S}" stroke-width="4.5"/>
<rect x="54" y="94.5" width="12" height="12.5" rx="3.6" fill="#ffd166" stroke="${S}" stroke-width="2.6"/><rect x="57.5" y="98" width="5" height="5.5" rx="1.6" fill="#f0a92e"/>
${glint(43, 88, 4, 2, -35, 0.55)}
<rect x="56.5" y="14" width="7" height="17" rx="3.5" fill="#c9cfe6" stroke="${S}" stroke-width="3"/>
<path d="${BOLT}" fill="${S}" stroke="${S}" stroke-width="5.5" stroke-linejoin="round"/>
<path class="ch-bolt" d="${BOLT}" fill="#ffd166" stroke="#ffb703" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M59.5 2.5 H64" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>
<rect x="15.5" y="46" width="12" height="23" rx="5.5" fill="#2ec4b6" stroke="${S}" stroke-width="3.5"/><rect x="92.5" y="46" width="12" height="23" rx="5.5" fill="#2ec4b6" stroke="${S}" stroke-width="3.5"/>
<rect ${HEAD} fill="${dark}"/>
<g clip-path="url(#chh${u})"><rect ${HEAD} fill="${col}" transform="translate(-4.5 -4)"/></g>
<rect ${HEAD} fill="none" stroke="${S}" stroke-width="4.5"/>
${glint(36.5, 34.5, 6.5, 2.8, -38, 0.7)}
<rect x="32" y="38" width="56" height="40" rx="17" fill="#fff7e8" stroke="${S}" stroke-width="3.5"/>
<path d="M36.5 70 Q38 75 45 75.5" stroke="#efdcc0" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<g class="ch-eyes">${f.eyes}</g>${f.brows}
<ellipse cx="38.5" cy="67.5" rx="4.6" ry="2.8" fill="#ff7ab8" opacity=".55"/><ellipse cx="81.5" cy="67.5" rx="4.6" ry="2.8" fill="#ff7ab8" opacity=".55"/>
${f.mouth}
${HATS[look.hat] ?? ''}
</svg>`;
}

// ------------------------------------------------------------------ animal friends
/**
 * Tornillo (puppy), Rulo (hamster) and Pipa (bird). Big heads, bold outlines and
 * simple poses so they read at phone size. Their state comes from core/creatures.ts
 * (s.mode: 0 idle, 1 walk, 2 happy, 3 scared, 4 fly, 5 perch).
 */
const FUR = '#f5ab5e', FUR_D = '#a35f34', CREAM = '#fff1d6', PINK = '#ff8fab';
const HAM = '#f6bd60', HAM_D = '#e09f3e';
/** warm shadow tints laid over a shape's bottom-right (one tone darker, whatever is under it) */
const SH_WARM = 'rgba(160,62,20,.26)', SH_COOL = 'rgba(45,35,71,.22)', SH_RED = 'rgba(120,10,40,.25)';

/** horizontal sign of the current transform, so the light stays top-left on flipped animals */
let lightX = 1;
const setLight = (c: C) => { lightX = c.getTransform().a < 0 ? -1 : 1; };

/**
 * Fills a shape (added to the path by `shape`, no beginPath inside), lays its solid
 * shadow on the side away from the light, optionally paints `inner` details clipped to
 * it, and outlines it.
 */
function solid(c: C, shape: () => void, fill: string, shadow: string, lw = 3, k = 3.2, inner?: () => void) {
  c.beginPath(); shape(); c.fillStyle = fill; c.fill();
  c.save(); c.clip();
  if (inner) inner();
  const dx = k * lightX, dy = k;
  c.beginPath(); c.rect(-400, -400, 800, 800);
  c.translate(-dx, -dy); shape(); c.translate(dx, dy);
  c.fillStyle = shadow; c.fill('evenodd');
  c.restore();
  c.beginPath(); shape(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
}
const ell = (c: C, x: number, y: number, rx: number, ry: number, a = 0) => () => {
  c.moveTo(x + rx * Math.cos(a), y + rx * Math.sin(a)); c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2);
};

/** blinking: a short, regular blink, offset per animal so they don't blink together */
const blinking = (t: number, seed: number) => ((t + seed * 0.73) % 3.4) < 0.13;

/** a big cartoon eye: white, pupil looking (lx, ly), shine; closed = a line; happy = an arch */
function eye(c: C, x: number, y: number, r: number, o: { look?: [number, number]; closed?: boolean; happy?: boolean; wide?: boolean } = {}) {
  if (o.happy) {
    c.beginPath(); c.arc(x, y + r * 0.45, r * 0.78, Math.PI * 1.12, Math.PI * 1.88);
    c.lineWidth = Math.max(2.5, r * 0.46); c.strokeStyle = INK; c.stroke();
    return;
  }
  if (o.closed) {
    c.beginPath(); c.moveTo(x - r * 0.8, y + r * 0.1); c.quadraticCurveTo(x, y + r * 0.6, x + r * 0.8, y + r * 0.1);
    c.lineWidth = Math.max(2.5, r * 0.42); c.strokeStyle = INK; c.stroke();
    return;
  }
  c.beginPath(); c.ellipse(x, y, r * 0.92, r * 1.06, 0, 0, Math.PI * 2); fillStroke(c, '#fff', Math.max(2, r * 0.32));
  const [lx, ly] = o.look ?? [0.25, 0];
  const pr = o.wide ? r * 0.4 : r * 0.64;
  const px = x + lx * r * 0.34, py = y + ly * r * 0.36;
  c.beginPath(); c.ellipse(px, py, pr * 0.9, pr, 0, 0, Math.PI * 2); c.fillStyle = INK; c.fill();
  circle(c, px - pr * 0.34, py - pr * 0.4, pr * 0.4); c.fillStyle = '#fff'; c.fill();
  if (!o.wide) { circle(c, px + pr * 0.36, py + pr * 0.42, pr * 0.17); c.fill(); }
}

/** a little floating symbol over a head ("?" when puzzled, "z" when asleep) */
function bubbleMark(c: C, x: number, y: number, txt: string, size: number, col = '#fff') {
  c.save();
  c.font = `900 ${size}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = size * 0.24; c.strokeStyle = INK; c.lineJoin = 'round';
  c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y);
  c.restore();
}

/** which way an animal looks: its live direction, or the placement's flip */
function faceFlip(c: C, p: Placement, inst?: PartInstance) {
  const face = inst?.s.dir ?? (p.f ? -1 : 1);
  const k = face * (p.f ? -1 : 1);
  if (k < 0) c.scale(-1, 1);
}

/** a blush spot */
function blush(c: C, x: number, y: number, rx: number, ry: number, col = '#ff6b6b', a = 0.45) {
  c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
}

export function drawPuppy(c: C, p: Placement, t: number, inst?: PartInstance) {
  const s = inst?.s ?? {};
  const mode = s.mode ?? 0;
  const air = !!s.air && mode !== 3;
  const seed = inst?.id ?? Math.round(p.x);
  faceFlip(c, p, inst);
  setLight(c);
  // drawn a little bigger than his body so he reads on a phone (feet stay on the ground)
  c.translate(0, 20); c.scale(1.14, 1.14); c.translate(0, -20);
  const walking = mode === 1 && !air && !(s.stuck > 20);
  const ph = (s.walkT ?? 0) * 1.0;
  const happy = mode === 2, scared = mode === 3;
  // body bob: walking bounce, happy little hops, idle breathing, scared shiver
  const bob = walking ? -Math.abs(Math.sin(ph)) * 3 : happy ? -Math.abs(Math.sin(t * 9)) * 4 : scared ? Math.sin(t * 60) * 1 : Math.sin(t * 2.2) * 0.8;
  c.translate(scared ? Math.sin(t * 55) * 1.2 : 0, bob);
  // squash & stretch: a little stretch in the air, a squash at the bottom of each hop
  const sq = air ? 1.05 : happy ? 1 - Math.max(0, Math.cos(t * 18)) * 0.05 : 1;
  c.translate(0, 18); c.scale(2 - sq, sq); c.translate(0, -18);

  // tail: wags fast when happy, up and swinging while walking, low when scared
  const wag = happy ? Math.sin(t * 22) * 0.7 : walking ? Math.sin(ph * 0.5) * 0.35 : scared ? 0.9 : Math.sin(t * 2) * 0.2;
  c.save(); c.translate(-27, -2); c.rotate(-0.9 + wag + (scared ? 1.4 : 0));
  c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(-5, -12, 2, -20);
  c.lineWidth = 10; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 5.5; c.strokeStyle = FUR; c.stroke();
  c.beginPath(); c.ellipse(2.5, -21, 4.2, 5, 0.3, 0, Math.PI * 2); fillStroke(c, CREAM, 2.6);
  c.restore();

  // legs (back pair darker, behind the body)
  const leg = (x: number, swing: number, col: string) => {
    c.save(); c.translate(x, 8); c.rotate(swing);
    const h = air ? 13 : 12;
    rr(c, -5, -2, 10, h + 2, 4.5); fillStroke(c, col, 2.8);
    c.beginPath(); c.ellipse(1.2, h, 6.5, 3.9, 0, 0, Math.PI * 2); fillStroke(c, CREAM, 2.6);
    c.beginPath(); c.moveTo(1.5, h - 2.2); c.lineTo(1.5, h + 0.6); c.lineWidth = 1.4; c.stroke();
    c.restore();
  };
  const sw = walking ? Math.sin(ph) * 0.6 : air ? 0.5 : 0;
  leg(-16, -sw, '#d98b45'); leg(10, sw, '#d98b45');
  // body: a chunky bean with a cream belly and a brown saddle
  solid(c, ell(c, -4, 2, 26.5, 15.5), FUR, SH_WARM, 3.2, 3.4, () => {
    c.beginPath(); c.ellipse(-1, 13, 17, 8, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
    c.beginPath(); c.ellipse(-13, -11, 13, 9, -0.25, 0, Math.PI * 2); c.fillStyle = FUR_D; c.fill();
  });
  shine(c, -17, -7, 5, 2.2, 0.5);
  leg(-10, sw, FUR); leg(16, -sw, FUR);

  // collar with a little nut tag (he's the workshop dog: "Tornillo" means "screw")
  c.save(); c.translate(8, -2);
  c.beginPath(); c.moveTo(-2, -9); c.quadraticCurveTo(6, -2, 3, 8); c.lineWidth = 8.5; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 4.5; c.strokeStyle = '#3a86ff'; c.stroke();
  c.beginPath();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; c.lineTo(5 + Math.cos(a) * 5.4, 9.5 + Math.sin(a) * 5.4); }
  c.closePath(); fillStroke(c, '#ffd166', 2.2);
  circle(c, 5, 9.5, 1.9); c.fillStyle = INK; c.fill();
  c.restore();

  // head (big!) — tilts down sniffing when idle, up when the bone is out of reach
  const tilt = scared ? -0.12 : s.lookUp ? -0.35 : mode === 0 && !air ? Math.max(0, Math.sin(t * 0.9 + seed)) * 0.18 : happy ? -0.1 : 0;
  c.save(); c.translate(18, -14); c.rotate(tilt);
  // back ear
  const earLift = air ? -0.9 : scared ? -1.3 : walking ? Math.sin(ph * 1) * 0.15 : 0;
  c.save(); c.translate(-3, -15); c.rotate(0.9 + earLift * 0.6);
  c.beginPath(); c.ellipse(0, 10, 6.5, 12.5, 0.15, 0, Math.PI * 2); fillStroke(c, '#7d4426', 3);
  c.restore();
  // skull, with the brown patch around the eye
  solid(c, ell(c, 0, 0, 20, 19.5), FUR, SH_WARM, 3.2, 3.2, () => {
    c.beginPath(); c.ellipse(5.5, -7, 10, 10.5, 0.2, 0, Math.PI * 2); c.fillStyle = FUR_D; c.fill();
  });
  shine(c, -7, -12, 5.5, 2.6, 0.55);
  // snout
  solid(c, ell(c, 13.5, 6, 11.5, 8.2), CREAM, 'rgba(190,120,60,.22)', 2.8, 2.2);
  c.beginPath(); c.ellipse(22.5, 1.8, 5.6, 4.3, 0, 0, Math.PI * 2); fillStroke(c, INK, 2);
  shine(c, 21.2, 0.4, 2, 1.2, 0.85);
  // mouth: open with tongue when happy, wobbly when scared, small smile otherwise
  c.lineWidth = 2.5; c.strokeStyle = INK;
  if (happy || walking) {
    c.beginPath(); c.moveTo(9, 10); c.quadraticCurveTo(15, 19.5, 21.5, 8.5); c.closePath(); fillStroke(c, '#7a2e3c', 2.5);
    c.beginPath(); c.ellipse(15.5, 15, 3.8, 3.3 + (happy ? Math.abs(Math.sin(t * 9)) * 1.6 : 0), 0, 0, Math.PI * 2); fillStroke(c, PINK, 2);
    c.beginPath(); c.moveTo(15.5, 13.5); c.lineTo(15.5, 16.5); c.lineWidth = 1.2; c.stroke();
  } else if (scared) {
    c.beginPath(); c.moveTo(8, 12); for (let i = 1; i <= 4; i++) c.lineTo(8 + i * 3, 12 + (i % 2 ? -2 : 1)); c.stroke();
  } else { c.beginPath(); c.moveTo(10, 11); c.quadraticCurveTo(15, 14.5, 19.5, 9); c.stroke(); }
  // eye
  const look: [number, number] = s.lookUp ? [0.4, -0.8] : mode === 0 && !air ? [0.5, 0.5] : [0.6, 0];
  eye(c, 6.5, -5, 7.6, { happy, wide: scared || air, closed: !happy && !scared && blinking(t, seed), look });
  // brow: worried when stuck or puzzled, raised when scared
  if (s.stuck > 20 || s.lookUp) { c.beginPath(); c.moveTo(0, -15); c.lineTo(11, -13); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
  else if (scared) { c.beginPath(); c.moveTo(1, -16); c.quadraticCurveTo(7, -19, 12, -15); c.lineWidth = 2.8; c.strokeStyle = INK; c.stroke(); }
  // front ear (floppy)
  c.save(); c.translate(-9, -11); c.rotate(0.15 + earLift);
  solid(c, ell(c, -3, 11, 7.5, 13.5, 0.3), FUR_D, 'rgba(60,20,10,.28)', 3, 2.4);
  c.restore();
  blush(c, 3, 7.5, 4.2, 2.6);
  c.restore();
  // floating marks (drawn upright: undo the flip so text reads)
  if (inst) {
    const k = (inst.s.dir ?? 1) * (p.f ? -1 : 1);
    c.save(); if (k < 0) c.scale(-1, 1);
    if (s.stuck > 40 && mode === 1) bubbleMark(c, 0, -48 + Math.sin(t * 4) * 2, '?', 20);
    else if (s.lookUp) bubbleMark(c, 0, -50 + Math.sin(t * 4) * 2, '?', 18);
    else if (scared) bubbleMark(c, 0, -50, '!', 22, '#ffd166');
    c.restore();
  }
}

/** one silhouette for the bone (two knobs at each end), built into the current path */
function bonePath(c: C, g: number) {
  c.roundRect(-17 - g, -5 - g, 34 + g * 2, 10 + g * 2, 4 + g);
  for (const x of [-18, 18]) for (const y of [-5, 5]) { c.moveTo(x + 6.5 + g, y); c.arc(x, y, 6.5 + g, 0, Math.PI * 2); }
}

export function drawBone(c: C) {
  c.save();
  // outline pass, then fill pass: one clean silhouette
  c.beginPath(); bonePath(c, 3); c.fillStyle = INK; c.fill('nonzero');
  c.beginPath(); bonePath(c, 0); c.fillStyle = '#fffaf0'; c.fill('nonzero');
  // solid shadow along the bottom-right, clipped to the bone
  c.clip('nonzero');
  c.fillStyle = '#ead7b4'; c.fillRect(-40, -20, 80, 40);
  c.beginPath(); c.translate(-2.5, -2.5); bonePath(c, 0); c.translate(2.5, 2.5);
  c.fillStyle = '#fffaf0'; c.fill('nonzero');
  c.restore();
  shine(c, -19, -7, 2.8, 1.6, 0.95);
  c.fillStyle = 'rgba(190,150,100,.35)';
  rr(c, -9, -1, 18, 2.4, 1.2); c.fill();
}

export function drawHamster(c: C, p: Placement, angle: number, t: number, inst?: PartInstance) {
  const s = inst?.s ?? {};
  const R = 42;
  const running = (s.run ?? 0) > 0 && !(s.wake > 0);
  const waking = s.wake > 0;
  const tired = !running && !waking && s.tired > 0;
  const seed = inst?.id ?? Math.round(p.x);
  if (p.f) c.scale(-1, 1); // undo drawPart's flip: we flip only the still parts, after un-rotating
  // --- in the still frame: stand, back of the wheel
  c.save(); c.rotate(-angle);
  if (p.f) c.scale(-1, 1); // drawPart flipped us: the stand and Rulo face his running direction
  setLight(c);
  c.beginPath(); c.moveTo(-6, 0); c.lineTo(-30, 58); c.moveTo(6, 0); c.lineTo(30, 58);
  c.lineWidth = 10.5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5.5; c.strokeStyle = '#a9b0c6'; c.stroke();
  c.beginPath(); c.moveTo(-7.5, 4); c.lineTo(-29, 55); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke();
  solid(c, () => c.roundRect(-43, 54, 86, 15, 6), '#6a6fb0', SH_COOL, 3, 3);
  rr(c, -35, 57, 20, 3.5, 1.75); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill();
  for (const x of [-30, 30]) { circle(c, x, 62, 2.2); c.fillStyle = INK; c.fill(); }
  circle(c, 0, 0, R); c.fillStyle = 'rgba(190,230,255,.38)'; c.fill();
  c.restore();
  // --- the wheel turns: spokes, rungs between two rims
  c.save();
  c.lineWidth = 3; c.strokeStyle = '#c3c8dc';
  c.beginPath();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; c.moveTo(0, 0); c.lineTo(Math.cos(a) * (R - 2), Math.sin(a) * (R - 2)); }
  c.stroke();
  c.lineWidth = 1.3; c.strokeStyle = INK;
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    circle(c, Math.cos(a) * (R - 3), Math.sin(a) * (R - 3), 2.5); c.fillStyle = '#ff9f1c'; c.fill(); c.stroke();
  }
  circle(c, 0, 0, 7.5); fillStroke(c, '#6a6fb0', 2.6);
  circle(c, -1.8, -1.8, 2.2); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
  c.restore();
  // --- Rulo, in the still frame at the bottom of the wheel
  c.save(); c.rotate(-angle);
  if (p.f) c.scale(-1, 1);
  const legPh = angle * 6;
  if (running) {
    c.translate(0, 19 + Math.abs(Math.sin(legPh)) * -2.5); c.scale(1.35, 1.35);
    // speed lines behind him
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3;
    c.beginPath();
    for (const y of [-6, 2]) { c.moveTo(-24, y); c.lineTo(-34, y); }
    c.stroke();
    // legs blur
    for (const [x, k] of [[-8, 0], [8, Math.PI]] as const) {
      c.save(); c.translate(x, 8); c.rotate(Math.sin(legPh + k) * 0.9);
      rr(c, -2.8, 0, 5.6, 9.5, 2.8); fillStroke(c, PINK, 2.2);
      c.restore();
    }
    c.save(); c.rotate(0.12);
    solid(c, ell(c, 0, 0, 19, 12.5), HAM, SH_WARM, 3, 2.6, () => {
      c.beginPath(); c.ellipse(3, 8, 12, 6.5, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
    });
    shine(c, -8, -6, 4.5, 2, 0.55);
    c.restore();
    hamsterHead(c, 16, -6, t, { look: [1, 0], ears: -0.5, mouth: 'open' }, seed);
  } else if (waking) {
    // a startled jump: eyes wide, paws up, "!"
    c.translate(0, 8); c.scale(1.35, 1.35);
    solid(c, ell(c, 0, 2, 15, 16), HAM, SH_WARM, 3, 2.6, () => {
      c.beginPath(); c.ellipse(0, 8, 9.5, 10, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
    });
    for (const x of [-10, 10]) { rr(c, x - 3.2, -13, 6.4, 10.5, 3.2); fillStroke(c, PINK, 2.2); }
    hamsterHead(c, 0, -12, t, { wide: true, ears: 0.3, mouth: 'o' }, seed);
  } else if (tired) {
    c.translate(0, 19); c.scale(1.35, 1.35);
    solid(c, ell(c, 0, 2, 18, 13), HAM, SH_WARM, 3, 2.6, () => {
      c.beginPath(); c.ellipse(2, 9, 11, 6.5, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
    });
    shine(c, -7, -4, 4.5, 2, 0.5);
    hamsterHead(c, 12, -6, t, { closed: true, ears: 0, mouth: 'pant' }, seed);
  } else {
    // asleep: curled up in a ball, breathing slowly
    const br = 1 + Math.sin(t * 2) * 0.04;
    c.translate(0, 22); c.scale(1.35 * br, 1.35 / br);
    solid(c, ell(c, 0, 0, 20, 13), HAM, SH_WARM, 3, 2.6, () => {
      c.beginPath(); c.ellipse(4, 7, 11, 6.5, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
    });
    shine(c, -9, -6, 5, 2, 0.5);
    // little tucked paw
    c.beginPath(); c.ellipse(6, 8, 3.4, 2.4, 0, 0, Math.PI * 2); fillStroke(c, PINK, 1.8);
    hamsterHead(c, 12, -3, t, { closed: true, ears: 0.1, mouth: 'none', sleepy: true }, seed);
  }
  c.restore();
  // --- front rim over him (he is inside the wheel)
  circle(c, 0, 0, R); c.lineWidth = 8.5; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 4.2; c.strokeStyle = running ? '#06d6a0' : '#4cc9f0'; c.stroke();
  circle(c, 0, 0, R - 6.5); c.lineWidth = 2.5; c.strokeStyle = 'rgba(45,35,71,.55)'; c.stroke();
  // rim highlight stays top-left while the wheel turns
  c.save(); c.rotate(-angle);
  c.beginPath(); c.arc(0, 0, R, Math.PI * 1.08, Math.PI * 1.42); c.lineWidth = 1.8; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
  c.restore();
  // marks
  {
    c.save(); c.rotate(-angle);
    if (!running && !waking && !tired) {
      const z = (t * 0.6) % 1;
      c.globalAlpha = 1 - z;
      bubbleMark(c, 18 + z * 14, -28 - z * 24, 'z', 13 + z * 6);
      c.globalAlpha = 1;
    } else if (waking) bubbleMark(c, 0, -58, '!', 24, '#ffd166');
    c.restore();
  }
}

function hamsterHead(c: C, x: number, y: number, t: number, o: { look?: [number, number]; wide?: boolean; closed?: boolean; ears: number; mouth: 'open' | 'o' | 'pant' | 'none'; sleepy?: boolean }, seed: number) {
  c.save(); c.translate(x, y);
  // ears
  for (const [ex, k] of [[-7, -1], [5, 1]] as const) {
    c.save(); c.translate(ex, -9); c.rotate(o.ears * k * 0.4 + o.ears);
    circle(c, 0, -2, 5.8); fillStroke(c, HAM, 2.6);
    circle(c, 0.4, -1.6, 3); c.fillStyle = PINK; c.fill();
    c.restore();
  }
  solid(c, ell(c, 0, 0, 13, 12.5), HAM, SH_WARM, 3, 2.4, () => {
    // chubby cheek + muzzle
    c.beginPath(); c.ellipse(6, 6, 8, 6, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
  });
  shine(c, -5, -7, 3.6, 1.8, 0.6);
  // the curl on top ("Rulo" means "curl")
  c.beginPath(); c.arc(-1, -12, 4.5, Math.PI * 0.9, Math.PI * 2.4); c.lineWidth = 6.2; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 3; c.strokeStyle = HAM_D; c.stroke();
  blush(c, 2, 5.5, 3.4, 2.2, '#ff6b6b', 0.5);
  // nose + whiskers
  circle(c, 12.5, 1, 2.7); fillStroke(c, PINK, 2);
  c.strokeStyle = INK; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(11, 3); c.lineTo(19.5, 1); c.moveTo(11, 4.2); c.lineTo(19.5, 6.5); c.stroke();
  // eye
  eye(c, 4, -3, 4.8, { closed: o.closed || (!o.wide && blinking(t, seed)), wide: o.wide, look: o.look ?? [0.6, 0] });
  // mouth
  c.lineWidth = 2; c.strokeStyle = INK;
  if (o.mouth === 'open' || o.mouth === 'pant') {
    c.beginPath(); c.ellipse(9, 8, 2.6, o.mouth === 'pant' ? 2.4 + Math.abs(Math.sin(t * 10)) * 1.2 : 2, 0, 0, Math.PI * 2); fillStroke(c, '#7a2e3c', 2);
  } else if (o.mouth === 'o') { circle(c, 9, 8, 2.4); fillStroke(c, '#7a2e3c', 2); }
  else if (o.sleepy) { c.beginPath(); c.moveTo(7.5, 7.5); c.quadraticCurveTo(9.5, 9.5, 11.5, 7.5); c.stroke(); }
  // teeth peeking
  if (o.mouth !== 'none') { c.fillStyle = '#fff'; c.fillRect(10, 4.5, 2.4, 2.6); c.lineWidth = 0.9; c.strokeRect(10, 4.5, 2.4, 2.6); }
  c.restore();
}

export function drawBird(c: C, p: Placement, t: number, inst?: PartInstance) {
  const s = inst?.s ?? {};
  const mode = s.mode ?? 0;
  const seed = inst?.id ?? Math.round(p.x);
  faceFlip(c, p, inst);
  setLight(c);
  c.translate(0, 16); c.scale(1.18, 1.18); c.translate(0, -16);
  const flying = mode === 4, scared = mode === 3, perched = mode === 5;
  const flap = Math.sin((s.flap ?? t * 0.4) * (scared ? 1.6 : 1));
  // idle: little hops in place and a peck now and then
  const idleBob = mode === 0 ? -Math.max(0, Math.sin(t * 3 + seed)) * 2.5 : 0;
  const peck = mode === 0 ? Math.max(0, Math.sin(t * 1.3 + seed * 0.5) - 0.7) * 2.2 : 0;
  c.translate(0, idleBob + (perched ? Math.sin(t * 3) * 0.6 : 0));
  // legs (tucked while flying)
  if (!flying && !scared) {
    c.strokeStyle = INK; c.lineWidth = 3.4;
    c.beginPath();
    for (const x of [-4, 4]) { c.moveTo(x, 12); c.lineTo(x, 18); c.lineTo(x + 4.5, 19); }
    c.stroke();
    c.strokeStyle = '#ff9f1c'; c.lineWidth = 1.5;
    c.beginPath();
    for (const x of [-4, 4]) { c.moveTo(x, 13); c.lineTo(x, 18); }
    c.stroke();
  }
  // tail feathers
  c.save(); c.translate(-14, 2); c.rotate(-0.3 + (mode === 0 ? Math.sin(t * 5) * 0.12 : 0));
  c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(-8, -10, -14, -10); c.quadraticCurveTo(-10, -5, -11, -2); c.quadraticCurveTo(-16, 1, -15, 5); c.quadraticCurveTo(-7, 5, 0, 4); c.closePath();
  fillStroke(c, '#c73a52', 2.6);
  c.restore();
  // round body
  c.save(); if (scared) c.rotate(Math.sin(t * 50) * 0.06);
  // crest (three little feathers), behind the head
  for (const [x, a, col] of [[-2.5, -0.55, '#c73a52'], [2, 0, '#ef476f'], [6.5, 0.55, '#c73a52']] as const) {
    c.save(); c.translate(x, -14); c.rotate(a + (scared ? 0 : Math.sin(t * 4 + x) * 0.08));
    c.beginPath(); c.ellipse(0, -5, 2.8, 6.3, 0, 0, Math.PI * 2); fillStroke(c, col, 2.2);
    c.restore();
  }
  solid(c, ell(c, 0, 0, 16.5, 16), '#ef5b6f', SH_RED, 3.2, 3, () => {
    c.beginPath(); c.ellipse(4, 8, 11, 9.5, 0, 0, Math.PI * 2); c.fillStyle = '#ffd166'; c.fill();
  });
  shine(c, -6, -9, 4.5, 2.2, 0.6);
  // ruffled feathers when scared
  if (scared) {
    c.strokeStyle = INK; c.lineWidth = 2.6;
    c.beginPath();
    for (const a of [-2.6, -2.0, 2.3, 2.8]) { c.moveTo(Math.cos(a) * 15.5, Math.sin(a) * 15.5); c.lineTo(Math.cos(a) * 21.5, Math.sin(a) * 21.5); }
    c.stroke();
  }
  // beak (opens to sing when perched)
  const sing = perched && Math.sin(t * 8) > 0.3;
  c.save(); c.translate(14.5, -2 + peck * 3); c.rotate(peck * 0.5);
  c.beginPath(); c.moveTo(-1, -5); c.quadraticCurveTo(6, -4.5, 10.5, sing ? -3 : -0.5); c.quadraticCurveTo(5, 1.5, -1, 1.5); c.closePath(); fillStroke(c, '#ff9f1c', 2.6);
  if (sing) { c.beginPath(); c.moveTo(-1, 2); c.lineTo(8, 4.5); c.lineTo(-1, 5); c.closePath(); fillStroke(c, '#f08a00', 2.4); }
  else { c.beginPath(); c.moveTo(0, -1.6); c.lineTo(7, -1.2); c.lineWidth = 1.2; c.strokeStyle = 'rgba(45,35,71,.6)'; c.stroke(); }
  c.restore();
  // eye + blush
  eye(c, 6, -5, 6.2, { happy: perched, wide: scared || flying, closed: mode === 0 && blinking(t, seed), look: flying ? [0.8, 0] : [0.4, 0.2] });
  blush(c, 7.5, 4.5, 3.6, 2.2, '#e0245e', 0.4);
  // wing: folded at rest, big flaps in the air
  c.save(); c.translate(-4, -1);
  const up = flying || scared;
  const wa = up ? -0.4 - flap * 0.9 : perched ? -0.15 + Math.sin(t * 2) * 0.05 : 0.15;
  c.rotate(wa);
  solid(c, () => {
    c.moveTo(0, 0); c.quadraticCurveTo(-6, up ? -21 : -4, -17, up ? -15 : 4); c.quadraticCurveTo(-7, 11, 0, 0); c.closePath();
  }, '#d94155', SH_RED, 2.6, 1.8);
  c.beginPath(); c.moveTo(-5, up ? -7 : 1); c.lineTo(-11, up ? -10 : 4); c.lineWidth = 1.4; c.strokeStyle = 'rgba(45,35,71,.45)'; c.stroke();
  c.restore();
  c.restore();
  if (inst && scared) {
    const k = (inst.s.dir ?? 1) * (p.f ? -1 : 1);
    c.save(); if (k < 0) c.scale(-1, 1); bubbleMark(c, 0, -36, '!', 20, '#ffd166'); c.restore();
  }
}
