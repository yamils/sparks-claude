import type { PartInstance } from '../core/simulation';
import type { Placement } from '../core/types';
import { INK, circle, fillStroke, rr, shine } from './art';

/**
 * The game's characters: Chispa (the mascot, drawn as SVG for the UI) and the animal
 * friends Tornillo, Rulo and Pipa (drawn on the board canvas). Original designs.
 */
type C = CanvasRenderingContext2D;

/** The friendly inventor mascot, Chispa (original character). */
/** Chispa's current look (body color + accessory), set from the player's saved choice. */
export const chispaLook = { color: '#ff8c42', hat: 'none' };

const HATS: Record<string, string> = {
  none: '',
  cap: `<path d="M30 48 Q60 22 90 48 Z" fill="#ef476f" stroke="#2d2347" stroke-width="3.5" stroke-linejoin="round"/><path d="M84 46 Q104 44 108 52 Q96 54 86 51 Z" fill="#ef476f" stroke="#2d2347" stroke-width="3"/><circle cx="60" cy="31" r="3.5" fill="#ffd60a" stroke="#2d2347" stroke-width="2"/>`,
  goggles: `<rect x="24" y="44" width="72" height="8" rx="4" fill="#5b5f97" stroke="#2d2347" stroke-width="2.5"/><circle cx="44" cy="45" r="9" fill="#bde0fe" stroke="#2d2347" stroke-width="3"/><circle cx="76" cy="45" r="9" fill="#bde0fe" stroke="#2d2347" stroke-width="3"/><circle cx="41" cy="42" r="2.5" fill="#fff"/><circle cx="73" cy="42" r="2.5" fill="#fff"/>`,
  bow: `<path d="M84 46 L72 38 L72 54 Z M84 46 L96 38 L96 54 Z" fill="#ff6fae" stroke="#2d2347" stroke-width="3" stroke-linejoin="round"/><circle cx="84" cy="46" r="4.5" fill="#ffd60a" stroke="#2d2347" stroke-width="2.5"/>`,
  helmet: `<circle cx="60" cy="74" r="50" fill="rgba(189,224,254,.28)" stroke="#2d2347" stroke-width="3.5"/><path d="M28 50 Q40 32 60 30" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`,
  propeller: `<path d="M34 46 Q60 26 86 46 Z" fill="#06d6a0" stroke="#2d2347" stroke-width="3.5" stroke-linejoin="round"/><rect x="58" y="22" width="4" height="12" fill="#8d99ae" stroke="#2d2347" stroke-width="1.5"/><ellipse cx="48" cy="22" rx="12" ry="4" fill="#ffd166" stroke="#2d2347" stroke-width="2.5"/><ellipse cx="72" cy="22" rx="12" ry="4" fill="#ef476f" stroke="#2d2347" stroke-width="2.5"/>`,
  wizard: `<path d="M34 48 L58 6 L86 48 Z" fill="#5b5f97" stroke="#2d2347" stroke-width="3.5" stroke-linejoin="round"/><path d="M28 48 Q60 56 92 48" stroke="#2d2347" stroke-width="4" fill="none"/><path d="M52 30 l2 5 5 1 -4 3 1 5 -4 -3 -4 3 1 -5 -4 -3 5 -1z" fill="#ffd60a"/><circle cx="70" cy="38" r="2.5" fill="#ffd60a"/><circle cx="60" cy="18" r="2" fill="#ffd60a"/>`,
  headphones: `<path d="M24 66 Q24 30 60 30 Q96 30 96 66" stroke="#2d2347" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M24 66 Q24 30 60 30 Q96 30 96 66" stroke="#ef476f" stroke-width="3.5" fill="none" stroke-linecap="round"/><rect x="12" y="56" width="16" height="24" rx="7" fill="#ef476f" stroke="#2d2347" stroke-width="3"/><rect x="92" y="56" width="16" height="24" rx="7" fill="#ef476f" stroke="#2d2347" stroke-width="3"/>`,
  miner: `<path d="M28 50 Q28 22 60 22 Q92 22 92 50 Z" fill="#ffd60a" stroke="#2d2347" stroke-width="3.5" stroke-linejoin="round"/><rect x="22" y="46" width="76" height="8" rx="4" fill="#f4a261" stroke="#2d2347" stroke-width="3"/><circle cx="60" cy="34" r="8" fill="#fff8b0" stroke="#2d2347" stroke-width="3"/><path d="M60 26 L44 4 L76 4 Z" fill="rgba(255,248,176,.45)"/>`,
  crown: `<path d="M36 46 L38 26 L50 38 L60 22 L70 38 L82 26 L84 46 Z" fill="#ffd60a" stroke="#2d2347" stroke-width="3.5" stroke-linejoin="round"/><circle cx="60" cy="36" r="3.5" fill="#ef476f"/><circle cx="46" cy="40" r="2.5" fill="#2ec4b6"/><circle cx="74" cy="40" r="2.5" fill="#2ec4b6"/>`,
};

export function chispaSVG(size = 120, mood: 'happy' | 'wow' = 'happy', look = chispaLook) {
  const mouth = mood === 'wow'
    ? '<ellipse cx="60" cy="80" rx="7" ry="8" fill="#2d2347"/>'
    : '<path d="M48 76 Q60 90 72 76" stroke="#2d2347" stroke-width="4" fill="none" stroke-linecap="round"/>';
  return `<svg class="chispa" width="${size}" height="${size}" viewBox="0 0 120 130" aria-hidden="true">
  <path class="ch-bolt" d="M60 4 L52 22 L62 22 L56 36" stroke="#ffb703" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <circle cx="60" cy="4" r="0" />
  <rect x="56" y="34" width="8" height="10" rx="3" fill="#8d99ae" stroke="#2d2347" stroke-width="3"/>
  <ellipse cx="60" cy="118" rx="30" ry="6" fill="rgba(45,35,71,.15)"/>
  <rect x="22" y="42" width="76" height="66" rx="30" fill="${look.color}" stroke="#2d2347" stroke-width="4"/>
  <rect x="30" y="52" width="60" height="38" rx="18" fill="#fff8ec" stroke="#2d2347" stroke-width="3"/>
  <g class="ch-eyes">
  <circle cx="47" cy="68" r="10" fill="#fff" stroke="#2d2347" stroke-width="3"/>
  <circle cx="73" cy="68" r="10" fill="#fff" stroke="#2d2347" stroke-width="3"/>
  <circle cx="49" cy="69" r="4.5" fill="#2d2347"/><circle cx="75" cy="69" r="4.5" fill="#2d2347"/>
  <circle cx="50.5" cy="67" r="1.5" fill="#fff"/><circle cx="76.5" cy="67" r="1.5" fill="#fff"/>
  </g>
  <path d="M36 52 Q47 44 58 52" stroke="#2d2347" stroke-width="3" fill="none"/>
  <path d="M38 64 L56 62 M64 62 L84 64" stroke="#6b4f2a" stroke-width="0"/>
  <rect x="38" y="57" width="20" height="3" rx="1.5" fill="#2d2347" opacity=".0"/>
  ${mouth}
  <circle cx="36" cy="82" r="4" fill="#ff7ab8" opacity=".6"/><circle cx="84" cy="82" r="4" fill="#ff7ab8" opacity=".6"/>
  <rect x="10" y="66" width="14" height="22" rx="7" fill="${look.color}" stroke="#2d2347" stroke-width="3"/>
  <rect class="ch-arm" x="96" y="58" width="14" height="22" rx="7" fill="${look.color}" stroke="#2d2347" stroke-width="3" transform="rotate(-25 103 69)"/>
  <rect x="40" y="96" width="40" height="8" rx="4" fill="#2ec4b6" stroke="#2d2347" stroke-width="2.5"/>
  <circle cx="60" cy="100" r="2" fill="#ffd60a"/>
  ${HATS[look.hat] ?? ''}
</svg>`;
}


// ------------------------------------------------------------------ animal friends
/**
 * Tornillo (puppy), Rulo (hamster) and Pipa (bird). Big heads, bold outlines and
 * simple poses so they read at phone size. Their state comes from core/creatures.ts
 * (s.mode: 0 idle, 1 walk, 2 happy, 3 scared, 4 fly, 5 perch).
 */
const FUR = '#f2a65a', FUR_D = '#b86b34', CREAM = '#fff1d6', PINK = '#ff8fab';

/** blinking: a short, regular blink, offset per animal so they don't blink together */
const blinking = (t: number, seed: number) => ((t + seed * 0.73) % 3.4) < 0.13;

/** a big cartoon eye: white, pupil looking (lx, ly), shine; closed = a line; happy = an arch */
function eye(c: C, x: number, y: number, r: number, o: { look?: [number, number]; closed?: boolean; happy?: boolean; wide?: boolean } = {}) {
  if (o.happy) {
    c.beginPath(); c.arc(x, y + r * 0.35, r * 0.75, Math.PI * 1.1, Math.PI * 1.9);
    c.lineWidth = Math.max(2.5, r * 0.45); c.strokeStyle = INK; c.stroke();
    return;
  }
  if (o.closed) {
    c.beginPath(); c.moveTo(x - r * 0.8, y + r * 0.1); c.quadraticCurveTo(x, y + r * 0.55, x + r * 0.8, y + r * 0.1);
    c.lineWidth = Math.max(2.5, r * 0.4); c.strokeStyle = INK; c.stroke();
    return;
  }
  circle(c, x, y, r); fillStroke(c, '#fff', Math.max(2, r * 0.32));
  const [lx, ly] = o.look ?? [0.25, 0];
  const pr = o.wide ? r * 0.36 : r * 0.58;
  circle(c, x + lx * r * 0.4, y + ly * r * 0.4, pr); c.fillStyle = INK; c.fill();
  circle(c, x + lx * r * 0.4 - pr * 0.35, y + ly * r * 0.4 - pr * 0.4, pr * 0.38); c.fillStyle = '#fff'; c.fill();
}

/** a little floating symbol over a head ("?" when puzzled, "z" when asleep) */
function bubbleMark(c: C, x: number, y: number, txt: string, size: number, col = '#fff') {
  c.save();
  c.font = `900 ${size}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = size * 0.22; c.strokeStyle = INK; c.lineJoin = 'round';
  c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y);
  c.restore();
}

/** which way an animal looks: its live direction, or the placement's flip */
function faceFlip(c: C, p: Placement, inst?: PartInstance) {
  const face = inst?.s.dir ?? (p.f ? -1 : 1);
  const k = face * (p.f ? -1 : 1);
  if (k < 0) c.scale(-1, 1);
}

export function drawPuppy(c: C, p: Placement, t: number, inst?: PartInstance) {
  const s = inst?.s ?? {};
  const mode = s.mode ?? 0;
  const air = !!s.air && mode !== 3;
  const seed = inst?.id ?? Math.round(p.x);
  faceFlip(c, p, inst);
  // drawn a little bigger than his body so he reads on a phone (feet stay on the ground)
  c.translate(0, 20); c.scale(1.14, 1.14); c.translate(0, -20);
  const walking = mode === 1 && !air && !(s.stuck > 20);
  const ph = (s.walkT ?? 0) * 1.0;
  const happy = mode === 2, scared = mode === 3;
  // body bob: walking bounce, happy little hops, idle breathing, scared shiver
  const bob = walking ? -Math.abs(Math.sin(ph)) * 3 : happy ? -Math.abs(Math.sin(t * 9)) * 4 : scared ? Math.sin(t * 60) * 1 : Math.sin(t * 2.2) * 0.8;
  c.translate(scared ? Math.sin(t * 55) * 1.2 : 0, bob);

  // tail: wags fast when happy, up and swinging while walking, low when scared
  const wag = happy ? Math.sin(t * 22) * 0.7 : walking ? Math.sin(ph * 0.5) * 0.35 : scared ? 0.9 : Math.sin(t * 2) * 0.2;
  c.save(); c.translate(-26, -2); c.rotate(-0.9 + wag + (scared ? 1.4 : 0));
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-4, -12, 2, -20);
  c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 5; c.strokeStyle = FUR; c.stroke();
  circle(c, 2, -21, 4); fillStroke(c, CREAM, 2.5);
  c.restore();

  // legs (back pair darker, behind the body)
  const leg = (x: number, swing: number, col: string) => {
    c.save(); c.translate(x, 8); c.rotate(swing);
    rr(c, -4.5, 0, 9, air ? 13 : 12, 4); fillStroke(c, col, 2.5);
    c.beginPath(); c.ellipse(1, air ? 13 : 12, 6, 3.6, 0, 0, Math.PI * 2); fillStroke(c, CREAM, 2.5);
    c.restore();
  };
  const sw = walking ? Math.sin(ph) * 0.6 : air ? 0.5 : 0;
  leg(-16, -sw, FUR_D); leg(10, sw, FUR_D);
  // body: a chunky bean
  c.beginPath(); c.ellipse(-4, 2, 26, 15, 0, 0, Math.PI * 2); fillStroke(c, FUR);
  c.beginPath(); c.ellipse(-2, 8, 15, 6, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
  // a brown patch on the back
  c.beginPath(); c.ellipse(-12, -6, 9, 6, -0.3, 0, Math.PI * 2); c.fillStyle = FUR_D; c.fill();
  leg(-10, sw, FUR); leg(16, -sw, FUR);

  // collar with a little nut tag (he's the workshop dog: "Tornillo" means "screw")
  c.save(); c.translate(8, -2);
  c.beginPath(); c.moveTo(-2, -9); c.quadraticCurveTo(6, -2, 3, 8); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 4.5; c.strokeStyle = '#3a86ff'; c.stroke();
  c.beginPath();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; c.lineTo(5 + Math.cos(a) * 5, 9 + Math.sin(a) * 5); }
  c.closePath(); fillStroke(c, '#ffd166', 2);
  circle(c, 5, 9, 1.8); c.fillStyle = INK; c.fill();
  c.restore();

  // head (big!) — tilts down sniffing when idle, up when the bone is out of reach
  const tilt = scared ? -0.12 : s.lookUp ? -0.35 : mode === 0 && !air ? Math.max(0, Math.sin(t * 0.9 + seed)) * 0.18 : happy ? -0.1 : 0;
  c.save(); c.translate(18, -14); c.rotate(tilt);
  // back ear
  const earLift = air ? -0.9 : scared ? -1.3 : walking ? Math.sin(ph * 1) * 0.15 : 0;
  c.save(); c.translate(-4, -15); c.rotate(0.9 + earLift * 0.6);
  c.beginPath(); c.ellipse(0, 10, 6, 12, 0.15, 0, Math.PI * 2); fillStroke(c, FUR_D);
  c.restore();
  circle(c, 0, 0, 19); fillStroke(c, FUR);
  // snout
  c.beginPath(); c.ellipse(13, 6, 11, 8, 0, 0, Math.PI * 2); fillStroke(c, CREAM, 2.5);
  c.beginPath(); c.ellipse(22, 2, 5, 4, 0, 0, Math.PI * 2); fillStroke(c, INK, 2);
  shine(c, 21, 0.5, 1.8, 1.1, 0.8);
  // mouth: open with tongue when happy, wobbly when scared, small smile otherwise
  c.lineWidth = 2.5; c.strokeStyle = INK;
  if (happy || walking) {
    c.beginPath(); c.moveTo(9, 10); c.quadraticCurveTo(15, 19, 21, 9); c.closePath(); fillStroke(c, '#7a2e3c', 2.5);
    c.beginPath(); c.ellipse(15, 15, 3.6, 3.2 + (happy ? Math.abs(Math.sin(t * 9)) * 1.5 : 0), 0, 0, Math.PI * 2); fillStroke(c, PINK, 2);
  } else if (scared) {
    c.beginPath(); c.moveTo(8, 12); for (let i = 1; i <= 4; i++) c.lineTo(8 + i * 3, 12 + (i % 2 ? -2 : 1)); c.stroke();
  } else { c.beginPath(); c.moveTo(10, 11); c.quadraticCurveTo(15, 14, 19, 9); c.stroke(); }
  // eye patch + eye
  c.beginPath(); c.ellipse(5, -6, 9.5, 10, 0, 0, Math.PI * 2); c.fillStyle = FUR_D; c.fill();
  const look: [number, number] = s.lookUp ? [0.4, -0.8] : mode === 0 && !air ? [0.5, 0.5] : [0.6, 0];
  eye(c, 6, -5, 7.5, { happy, wide: scared || air, closed: !happy && !scared && blinking(t, seed), look });
  // brow when stuck or puzzled
  if (s.stuck > 20 || s.lookUp) { c.beginPath(); c.moveTo(0, -15); c.lineTo(10, -13); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
  // front ear (floppy)
  c.save(); c.translate(-9, -11); c.rotate(0.15 + earLift);
  c.beginPath(); c.ellipse(-3, 11, 7, 13, 0.3, 0, Math.PI * 2); fillStroke(c, FUR_D);
  c.restore();
  // blush
  c.globalAlpha = 0.45; c.fillStyle = '#ff6b6b'; c.beginPath(); c.ellipse(2, 7, 4, 2.6, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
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

export function drawBone(c: C) {
  const end = (x: number) => { circle(c, x, -5, 6.5); c.fill(); circle(c, x, 5, 6.5); c.fill(); };
  c.save();
  // outline pass, then fill pass: one clean silhouette
  c.fillStyle = INK;
  c.translate(0, 0);
  for (const pass of [0, 1]) {
    c.fillStyle = pass ? '#fffaf0' : INK;
    const g = pass ? 0 : 3;
    rr(c, -17 - g, -5 - g, 34 + g * 2, 10 + g * 2, 4); c.fill();
    for (const x of [-18, 18]) { circle(c, x, -5, 6.5 + g); c.fill(); circle(c, x, 5, 6.5 + g); c.fill(); }
  }
  void end;
  c.fillStyle = 'rgba(214,190,150,.7)';
  rr(c, -12, 1, 24, 3, 1.5); c.fill();
  shine(c, -18, -7, 2.5, 1.5, 0.9);
  c.restore();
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
  c.beginPath(); c.moveTo(-6, 0); c.lineTo(-30, 58); c.moveTo(6, 0); c.lineTo(30, 58);
  c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5.5; c.strokeStyle = '#8d99ae'; c.stroke();
  rr(c, -42, 55, 84, 14, 5); fillStroke(c, '#5b5f97');
  rr(c, -34, 58, 18, 5, 2); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill();
  circle(c, 0, 0, R); c.fillStyle = 'rgba(190,230,255,.35)'; c.fill();
  c.restore();
  // --- the wheel turns: rungs between two rims
  c.save();
  c.lineWidth = 3; c.strokeStyle = '#c0c4d8';
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * (R - 2), Math.sin(a) * (R - 2)); c.stroke(); }
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    circle(c, Math.cos(a) * (R - 3), Math.sin(a) * (R - 3), 2.3); c.fillStyle = '#ff9f1c'; c.fill();
  }
  circle(c, 0, 0, 7); fillStroke(c, '#5b5f97', 2.5);
  c.restore();
  // --- Rulo, in the still frame at the bottom of the wheel
  c.save(); c.rotate(-angle);
  if (p.f) c.scale(-1, 1);
  const legPh = angle * 6;
  if (running) {
    c.translate(0, 19 + Math.abs(Math.sin(legPh)) * -2.5); c.scale(1.35, 1.35);
    // speed lines behind him
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3;
    for (const y of [-6, 2]) { c.beginPath(); c.moveTo(-24, y); c.lineTo(-34, y); c.stroke(); }
    // legs blur
    for (const [x, k] of [[-8, 0], [8, Math.PI]] as const) {
      c.save(); c.translate(x, 8); c.rotate(Math.sin(legPh + k) * 0.9);
      rr(c, -2.5, 0, 5, 9, 2.5); fillStroke(c, PINK, 2);
      c.restore();
    }
    c.save(); c.rotate(0.12);
    c.beginPath(); c.ellipse(0, 0, 19, 12, 0, 0, Math.PI * 2); fillStroke(c, '#f6bd60');
    c.beginPath(); c.ellipse(3, 4, 11, 6, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
    c.restore();
    hamsterHead(c, 16, -6, t, { look: [1, 0], ears: -0.5, mouth: 'open' }, seed);
  } else if (waking) {
    // a startled jump: eyes wide, paws up, "!"
    c.translate(0, 8); c.scale(1.35, 1.35);
    c.beginPath(); c.ellipse(0, 2, 15, 16, 0, 0, Math.PI * 2); fillStroke(c, '#f6bd60');
    c.beginPath(); c.ellipse(0, 6, 9, 10, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
    for (const x of [-10, 10]) { rr(c, x - 3, -12, 6, 10, 3); fillStroke(c, PINK, 2); }
    hamsterHead(c, 0, -12, t, { wide: true, ears: 0.3, mouth: 'o' }, seed);
  } else if (tired) {
    c.translate(0, 19); c.scale(1.35, 1.35);
    c.beginPath(); c.ellipse(0, 2, 18, 13, 0, 0, Math.PI * 2); fillStroke(c, '#f6bd60');
    c.beginPath(); c.ellipse(2, 5, 10, 6, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
    hamsterHead(c, 12, -6, t, { closed: true, ears: 0, mouth: 'pant' }, seed);
  } else {
    // asleep: curled up in a ball, breathing slowly
    const br = 1 + Math.sin(t * 2) * 0.04;
    c.translate(0, 22); c.scale(1.35 * br, 1.35 / br);
    c.beginPath(); c.ellipse(0, 0, 20, 13, 0, 0, Math.PI * 2); fillStroke(c, '#f6bd60');
    c.beginPath(); c.ellipse(4, 3, 10, 6, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
    hamsterHead(c, 12, -3, t, { closed: true, ears: 0.1, mouth: 'none', sleepy: true }, seed);
  }
  c.restore();
  // --- front rim over him (he is inside the wheel)
  circle(c, 0, 0, R); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 4; c.strokeStyle = running ? '#06d6a0' : '#4cc9f0'; c.stroke();
  circle(c, 0, 0, R - 6); c.lineWidth = 2.5; c.strokeStyle = 'rgba(45,35,71,.55)'; c.stroke();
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
    circle(c, 0, -2, 5.5); fillStroke(c, '#f6bd60', 2.5);
    circle(c, 0, -2, 2.8); c.fillStyle = PINK; c.fill();
    c.restore();
  }
  circle(c, 0, 0, 12.5); fillStroke(c, '#f6bd60');
  // the curl on top ("Rulo" means "curl")
  c.beginPath(); c.arc(-1, -12, 4.5, Math.PI * 0.9, Math.PI * 2.4); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 3; c.strokeStyle = '#e09f3e'; c.stroke();
  // chubby cheeks
  c.beginPath(); c.ellipse(5, 5, 7, 5.5, 0, 0, Math.PI * 2); c.fillStyle = CREAM; c.fill();
  c.globalAlpha = 0.5; c.fillStyle = '#ff6b6b'; c.beginPath(); c.ellipse(2, 5, 3.4, 2.2, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  // nose + whiskers
  circle(c, 12, 1, 2.6); fillStroke(c, PINK, 2);
  c.strokeStyle = INK; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(11, 3); c.lineTo(19, 1); c.moveTo(11, 4); c.lineTo(19, 6); c.stroke();
  // eye
  eye(c, 4, -3, 4.6, { closed: o.closed || (!o.wide && blinking(t, seed)), wide: o.wide, look: o.look ?? [0.6, 0] });
  // mouth
  c.lineWidth = 2; c.strokeStyle = INK;
  if (o.mouth === 'open' || o.mouth === 'pant') {
    c.beginPath(); c.ellipse(9, 8, 2.6, o.mouth === 'pant' ? 2.4 + Math.abs(Math.sin(t * 10)) * 1.2 : 2, 0, 0, Math.PI * 2); fillStroke(c, '#7a2e3c', 2);
  } else if (o.mouth === 'o') { circle(c, 9, 8, 2.4); fillStroke(c, '#7a2e3c', 2); }
  // teeth peeking
  if (o.mouth !== 'none') { c.fillStyle = '#fff'; c.fillRect(10, 4.5, 2.4, 2.6); }
  c.restore();
}

export function drawBird(c: C, p: Placement, t: number, inst?: PartInstance) {
  const s = inst?.s ?? {};
  const mode = s.mode ?? 0;
  const seed = inst?.id ?? Math.round(p.x);
  faceFlip(c, p, inst);
  c.translate(0, 16); c.scale(1.18, 1.18); c.translate(0, -16);
  const flying = mode === 4, scared = mode === 3, perched = mode === 5;
  const flap = Math.sin((s.flap ?? t * 0.4) * (scared ? 1.6 : 1));
  // idle: little hops in place and a peck now and then
  const idleBob = mode === 0 ? -Math.max(0, Math.sin(t * 3 + seed)) * 2.5 : 0;
  const peck = mode === 0 ? Math.max(0, Math.sin(t * 1.3 + seed * 0.5) - 0.7) * 2.2 : 0;
  c.translate(0, idleBob + (perched ? Math.sin(t * 3) * 0.6 : 0));
  // legs (tucked while flying)
  if (!flying && !scared) {
    c.strokeStyle = INK; c.lineWidth = 3;
    for (const x of [-4, 4]) { c.beginPath(); c.moveTo(x, 12); c.lineTo(x, 18); c.lineTo(x + 4, 19); c.stroke(); }
    c.strokeStyle = '#ff9f1c'; c.lineWidth = 1.4;
    for (const x of [-4, 4]) { c.beginPath(); c.moveTo(x, 13); c.lineTo(x, 18); c.stroke(); }
  }
  // tail feathers
  c.save(); c.translate(-14, 2); c.rotate(-0.3 + (mode === 0 ? Math.sin(t * 5) * 0.12 : 0));
  c.beginPath(); c.moveTo(0, -4); c.lineTo(-13, -10); c.lineTo(-11, -2); c.lineTo(-14, 4); c.lineTo(0, 4); c.closePath(); fillStroke(c, '#d64550', 2.5);
  c.restore();
  // round body
  c.save(); if (scared) c.rotate(Math.sin(t * 50) * 0.06);
  circle(c, 0, 0, 16); fillStroke(c, '#ff6b6b');
  c.beginPath(); c.ellipse(3, 6, 10, 8.5, 0, 0, Math.PI * 2); c.fillStyle = '#ffd166'; c.fill();
  // ruffled feathers when scared
  if (scared) {
    c.strokeStyle = INK; c.lineWidth = 2.5;
    for (const a of [-2.6, -2.0, 2.3, 2.8]) { c.beginPath(); c.moveTo(Math.cos(a) * 15, Math.sin(a) * 15); c.lineTo(Math.cos(a) * 21, Math.sin(a) * 21); c.stroke(); }
  }
  // crest (three little feathers)
  for (const [x, a] of [[-2, -0.5], [2, 0], [6, 0.5]] as const) {
    c.save(); c.translate(x, -14); c.rotate(a + (scared ? 0 : Math.sin(t * 4 + x) * 0.08));
    c.beginPath(); c.ellipse(0, -5, 2.6, 6, 0, 0, Math.PI * 2); fillStroke(c, '#d64550', 2);
    c.restore();
  }
  // beak (opens to sing when perched)
  const sing = perched && Math.sin(t * 8) > 0.3;
  c.save(); c.translate(14, -2 + peck * 3); c.rotate(peck * 0.5);
  c.beginPath(); c.moveTo(-1, -5); c.lineTo(10, sing ? -3 : -0.5); c.lineTo(-1, 1); c.closePath(); fillStroke(c, '#ff9f1c', 2.5);
  if (sing) { c.beginPath(); c.moveTo(-1, 1); c.lineTo(8, 4); c.lineTo(-1, 4); c.closePath(); fillStroke(c, '#ff9f1c', 2.5); }
  c.restore();
  // eye + blush
  eye(c, 6, -5, 6, { happy: perched, wide: scared || flying, closed: mode === 0 && blinking(t, seed), look: flying ? [0.8, 0] : [0.4, 0.2] });
  c.globalAlpha = 0.45; c.fillStyle = '#c9184a'; c.beginPath(); c.ellipse(7, 4, 3.6, 2.2, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
  // wing: folded at rest, big flaps in the air
  c.save(); c.translate(-4, -1);
  const wa = flying || scared ? -0.4 - flap * 0.9 : perched ? -0.15 + Math.sin(t * 2) * 0.05 : 0.15;
  c.rotate(wa);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-6, flying || scared ? -20 : -4, -16, flying || scared ? -14 : 4); c.quadraticCurveTo(-6, 10, 0, 0); c.closePath();
  fillStroke(c, '#e5383b', 2.5);
  c.restore();
  c.restore();
  if (inst && scared) {
    const k = (inst.s.dir ?? 1) * (p.f ? -1 : 1);
    c.save(); if (k < 0) c.scale(-1, 1); bubbleMark(c, 0, -36, '!', 20, '#ffd166'); c.restore();
  }
}

