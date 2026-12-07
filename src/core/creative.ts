import type { Placement } from './types';

/**
 * "¡Otra forma!": did the player solve a level in a way clearly different from the reference
 * solution (level.solution)? Real inventors find their own ways, and the game celebrates it.
 *
 * Different when the player used a different SET of part types (e.g. a trampoline where the
 * reference has a plank), or the same types but at least half of the reference parts have no
 * player part of that type nearby: farther than OTHER_DIST board px or turned more than
 * OTHER_ANGLE degrees. Using an extra part of the same kind, or nudging the reference layout a
 * little, doesn't count.
 */
export const OTHER_DIST = 120;
export const OTHER_ANGLE = 40;

/** parts that look and work the same turned half a turn (a plank at 10° is a plank at 190°) */
const HALF_TURN = new Set(['plank', 'wall', 'trampoline', 'seesaw', 'mirror', 'lens', 'ice', 'mat']);

/** where a placement is: links (belt, cord, cable) by the middle of their two ends */
const where = (p: Placement) => (p.x2 !== undefined && p.y2 !== undefined ? { x: (p.x + p.x2) / 2, y: (p.y + p.y2) / 2 } : { x: p.x, y: p.y });

export function angleGap(t: string, a = 0, b = 0) {
  const period = HALF_TURN.has(t) ? 180 : 360;
  const d = (((a - b) % period) + period) % period;
  return Math.min(d, period - d);
}

const near = (mine: Placement, ref: Placement) => {
  const a = where(mine), b = where(ref);
  return Math.hypot(a.x - b.x, a.y - b.y) <= OTHER_DIST && angleGap(ref.t, mine.a, ref.a) <= OTHER_ANGLE;
};

export function isOtherWay(mine: Placement[], ref: Placement[] | undefined): boolean {
  if (!ref?.length || !mine.length) return false;
  const types = (l: Placement[]) => new Set(l.map((p) => p.t));
  const a = types(mine), b = types(ref);
  if (a.size !== b.size || [...a].some((t) => !b.has(t))) return true;
  // same kinds of parts: pair each reference part with a close player part of the same type
  const free = [...mine];
  // closest pairs first, so one player part doesn't steal another's match
  const pairs: { r: number; m: Placement; d: number }[] = [];
  ref.forEach((r, i) => mine.forEach((m) => { if (m.t === r.t && near(m, r)) pairs.push({ r: i, m, d: Math.hypot(where(m).x - where(r).x, where(m).y - where(r).y) }); }));
  pairs.sort((x, y) => x.d - y.d);
  const matched = new Set<number>();
  for (const pr of pairs) {
    if (matched.has(pr.r)) continue;
    const k = free.indexOf(pr.m);
    if (k < 0) continue;
    free.splice(k, 1);
    matched.add(pr.r);
  }
  const moved = ref.length - matched.size;
  return moved * 2 >= ref.length;
}
