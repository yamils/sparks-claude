import { CATALOG } from './catalog';
import { hitDistance } from './geometry';
import { toLocal, toWorld } from './simulation';
import type { PartType, Placement } from './types';

/**
 * Player-made connections ("links"): a belt between two rotating parts, or a cord
 * tied between two parts (optionally over a wheel). A link is plain data: the
 * coordinates of its ends. Each end is resolved to the part under it.
 */
type V = { x: number; y: number };

export type LinkKind = 'belt' | 'cord' | 'cable';
export const linkKind = (t: PartType): LinkKind | undefined => CATALOG[t].link;
export const isLink = (p: Placement | PartType) => !!CATALOG[typeof p === 'string' ? p : p.t].link;

/** parts a belt can wrap around */
export const BELT_PARTS: ReadonlySet<PartType> = new Set<PartType>(['motor', 'gear', 'wheel', 'conveyor', 'fan', 'generator', 'windmill', 'hamster']);

/**
 * Electricity ("cables"). A cable joins two electric parts; together the cables form a
 * network (graph) and current flows along it from every working source:
 *  - sources: battery (always), generator (only while its rotor turns), solar panel (only
 *    while a light beam hits it);
 *  - devices: lamp, fan, conveyor, magnet, motor, flashlight, tap (an electric valve) and
 *    confetti cannon (it goes off when the current arrives) — they let the current through
 *    to the next cable too, so devices can be chained;
 *  - switch: passes the current only once it is closed (a moving object pushes its lever).
 * One cable stands for the pair of wires of a real circuit, so a single cable "closes" it.
 * Backward compatibility: only parts with a cable hooked to them follow these rules. A
 * device with no cable behaves exactly as before (its own on/off, buttons, solar panels).
 */
export const POWER_SOURCES: ReadonlySet<PartType> = new Set<PartType>(['battery', 'generator', 'solar']);
export const POWERED_DEVICES: ReadonlySet<PartType> = new Set<PartType>(['lamp', 'fan', 'conveyor', 'magnet', 'motor', 'flashlight', 'tap', 'cannon']);
export const isElectric = (t: PartType) => POWER_SOURCES.has(t) || POWERED_DEVICES.has(t) || t === 'switch';
/** where a cable plugs into each electric part (local coordinates, inside its outline) */
const PLUGS: Partial<Record<PartType, V>> = {
  battery: { x: 28, y: 0 }, generator: { x: 22, y: 40 }, solar: { x: 0, y: 4 }, switch: { x: 0, y: 6 },
  lamp: { x: 0, y: 36 }, fan: { x: 0, y: 32 }, conveyor: { x: 0, y: 4 }, magnet: { x: 0, y: 18 }, motor: { x: 0, y: 28 }, flashlight: { x: -20, y: 0 },
  tap: { x: -24, y: 0 }, cannon: { x: 0, y: 30 },
};
export const plugPoint = (q: Placement): V => { const l = PLUGS[q.t] ?? { x: 0, y: 0 }; return toWorld(q, l.x, l.y); };
/** fixed parts a cord can be tied to (moving objects are always fine) */
const CORD_NO: ReadonlySet<PartType> = new Set<PartType>(['seesaw', 'water', 'spark', 'rope', 'pulley', 'scissors', 'belt', 'cord', 'zone', 'spring']);

export function linkEligible(kind: LinkKind, q: Placement) {
  if (isLink(q)) return false;
  if (kind === 'belt') return BELT_PARTS.has(q.t);
  if (kind === 'cable') return isElectric(q.t);
  // the pendulum's weight swings on its own rod: a cord would only tangle it
  if (q.t === 'pendulum') return false;
  return CATALOG[q.t].dynamic || !CORD_NO.has(q.t);
}

/** the link's ends in order: first, (wheel it runs over), second */
export function linkPoints(p: Placement): V[] {
  const pts: V[] = [{ x: p.x, y: p.y }];
  if (p.px !== undefined && p.py !== undefined) pts.push({ x: p.px, y: p.py });
  pts.push({ x: p.x2 ?? p.x, y: p.y2 ?? p.y });
  return pts;
}

/** The eligible part under a point (closest outline, then closest centre). */
export function partAt(x: number, y: number, all: Placement[], ok: (q: Placement) => boolean, tol = 4): Placement | null {
  let best: Placement | null = null, bd = Infinity;
  for (const q of all) {
    if (!ok(q)) continue;
    const d = hitDistance(q, x, y);
    if (d > tol) continue;
    const score = d * 1000 + Math.hypot(q.x - x, q.y - y);
    if (score < bd) { bd = score; best = q; }
  }
  return best;
}

/** Where a belt wraps around a part: pulley centre and radius. */
export function beltWheel(q: Placement, near: V): { x: number; y: number; r: number } {
  switch (q.t) {
    case 'motor': return { x: q.x, y: q.y, r: 40 };
    case 'gear': return { x: q.x, y: q.y, r: q.w ?? 50 };
    case 'wheel': return { x: q.x, y: q.y, r: q.w ?? 40 };
    case 'generator': return { x: q.x, y: q.y, r: 26 };
    case 'windmill': return { x: q.x, y: q.y, r: 16 };
    case 'hamster': return { x: q.x, y: q.y, r: 42 };
    case 'fan': { const c = toWorld(q, -10, 2); return { ...c, r: 12 }; }
    case 'conveyor': {
      // the belt goes around the end roller closest to where it was hooked
      const off = (q.w ?? 240) / 2 - 13;
      const a = toWorld(q, -off, 0), b = toWorld(q, off, 0);
      const c = Math.hypot(a.x - near.x, a.y - near.y) <= Math.hypot(b.x - near.x, b.y - near.y) ? a : b;
      return { ...c, r: 13 };
    }
    default: return { x: q.x, y: q.y, r: 10 };
  }
}

/**
 * The point a link end is stored at once it is hooked to a part: the centre of
 * moving objects and wheels, the end roller of a conveyor, or the touched spot
 * on a fixed structure (clamped onto it).
 */
export function snapEnd(kind: LinkKind, q: Placement, at: V): V {
  if (kind === 'cable') { const w = plugPoint(q); return { x: Math.round(w.x), y: Math.round(w.y) }; }
  if (kind === 'belt') {
    if (q.t === 'conveyor') { const w = beltWheel(q, at); return { x: Math.round(w.x), y: Math.round(w.y) }; }
    return { x: q.x, y: q.y };
  }
  if (CATALOG[q.t].dynamic || q.t === 'wheel' || q.t === 'gear' || q.t === 'motor' || q.t === 'generator' || q.t === 'windmill' || q.t === 'hamster') return { x: q.x, y: q.y };
  const s = CATALOG[q.t].size(q);
  const l = toLocal({ ...q, f: false }, at.x, at.y);
  const oy = s.oy ?? 0;
  const lx = Math.max(-s.w / 2 + 2, Math.min(s.w / 2 - 2, l.x));
  const ly = Math.max(oy - s.h / 2 + 2, Math.min(oy + s.h / 2 - 2, l.y));
  const w = toWorld({ ...q, f: false }, lx, ly);
  return { x: Math.round(w.x), y: Math.round(w.y) };
}

export interface ResolvedLink { a: Placement; b: Placement; via?: Placement }
export type LinkProblem = 'ends' | 'same' | 'close' | 'still' | 'short';

/** Resolves both ends (and the optional wheel) of a link to the parts under them. */
export function resolveLink(p: Placement, all: Placement[]): ResolvedLink | null {
  const kind = linkKind(p.t);
  if (!kind) return null;
  const pts = linkPoints(p);
  const ok = (q: Placement) => q !== p && linkEligible(kind, q);
  const a = partAt(pts[0].x, pts[0].y, all, ok);
  const b = partAt(pts[pts.length - 1].x, pts[pts.length - 1].y, all, ok);
  if (!a || !b) return null;
  let via: Placement | undefined;
  if (pts.length === 3) {
    via = partAt(pts[1].x, pts[1].y, all, (q) => q !== p && q.t === 'wheel') ?? undefined;
    if (!via) return null;
  }
  return { a, b, via };
}

/** Why a link can't be placed (null when it's fine). */
export function linkProblem(p: Placement, all: Placement[]): LinkProblem | null {
  const r = resolveLink(p, all);
  if (!r) return 'ends';
  if (r.a === r.b || r.via === r.a || r.via === r.b) return 'same';
  if (p.t === 'belt') {
    const wa = beltWheel(r.a, { x: p.x, y: p.y }), wb = beltWheel(r.b, { x: p.x2 ?? p.x, y: p.y2 ?? p.y });
    if (Math.hypot(wa.x - wb.x, wa.y - wb.y) < wa.r + wb.r + 8) return 'close';
  } else if (p.t === 'cable') {
    // the two plugs must not sit on top of each other
    const pts = linkPoints(p);
    if (Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) < 30) return 'short';
  } else {
    if (!CATALOG[r.a.t].dynamic && !CATALOG[r.b.t].dynamic) return 'still';
    const pts = linkPoints(p);
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (len < 30) return 'short';
  }
  return null;
}

export const linkValid = (p: Placement, all: Placement[]) => linkProblem(p, all) === null;

/** points along a cable that sags a little between its plugs (how it is drawn) */
export function cableCurve(a: V, b: V, n = 24): V[] {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const sag = Math.min(60, 10 + d * 0.14);
  const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + sag };
  const pts: V[] = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, u = 1 - k;
    pts.push({ x: u * u * a.x + 2 * u * k * m.x + k * k * b.x, y: u * u * a.y + 2 * u * k * m.y + k * k * b.y });
  }
  return pts;
}

/** Distance from a point to the drawn link (its straight spans between parts, or a cable's curve). */
export function linkDistance(p: Placement, x: number, y: number) {
  const ends = linkPoints(p);
  const pts = p.t === 'cable' ? cableCurve(ends[0], ends[ends.length - 1], 12) : ends;
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) best = Math.min(best, segDist({ x, y }, pts[i - 1], pts[i]));
  return best;
}

export function segDist(p: V, a: V, b: V) {
  const vx = b.x - a.x, vy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / (vx * vx + vy * vy || 1)));
  return Math.hypot(p.x - (a.x + vx * t), p.y - (a.y + vy * t));
}

/**
 * Open-belt outline around two pulleys: tangent points (both sides) so the belt
 * can be drawn as a band. Angles are measured like canvas arcs.
 */
export function beltPath(a: { x: number; y: number; r: number }, b: { x: number; y: number; r: number }) {
  const d = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
  const th = Math.atan2(b.y - a.y, b.x - a.x);
  const phi = Math.acos(Math.max(-1, Math.min(1, (a.r - b.r) / d)));
  return { th, phi, d };
}
