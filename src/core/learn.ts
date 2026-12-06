import { CATALOG } from './catalog';
import { DEG, WATER_DROPS, inZone, type Simulation } from './simulation';
import type { Goal, PartType, Placement } from './types';

/**
 * "Failing is learning" helpers. Read-only observers of a running Simulation (they never touch
 * the physics):
 *  - ApproachTracker: for every goal, how close the run got (ball to basket, object to zone,
 *    something to the bell, balloon to a cactus / hot spot, dominoes toppled, water caught,
 *    puppy to bone, bird to a lit lamp, something to the button). Used for the "¡Casi!" moment.
 *  - PathRecorder: the paths of the parts that moved, for the "ghost of the previous attempt".
 * Both work on plain probes, so they are easy to unit-test.
 */

export interface Pt { x: number; y: number }

/** what the trackers need to know about a part this step */
export interface Probe {
  id: number;
  type: PartType;
  p: Placement;
  x: number;
  y: number;
  angle: number;
  alive: boolean;
  dynamic: boolean;
  on: boolean;
  s: Record<string, number>;
}

export interface World {
  parts: Probe[];
  /** magnifier hot spots this step */
  hot?: Pt[];
}

export function probesOf(sim: Simulation): World {
  return {
    parts: sim.parts.map((i) => ({
      id: i.id, type: i.type, p: i.p, x: i.main.position.x, y: i.main.position.y, angle: i.main.angle,
      alive: i.alive, dynamic: !!CATALOG[i.type].dynamic, on: i.on, s: i.s,
    })),
    hot: sim.hot.map((h) => ({ x: h.x, y: h.y })),
  };
}

/** a part has to really move (board px from where it started) before its approach counts */
export const MOVED = 30;

/**
 * How close counts as "¡casi!" (board px, the board is always 1280×800 and the renderer scales it).
 * Distances are measured from the moving thing to the edge of the target, so 0 = it touched/reached it.
 */
export const NEAR = {
  inBasket: 90,
  reachZone: 80,
  ringBell: 70,
  popBalloons: 70,
  puppy: 110,
  bird: 100,
  button: 70,
  /** counted goals: share of the job done */
  frac: 0.5,
} as const;

export type Approach =
  | { kind: 'dist'; d: number; at: Pt; target: Pt; near: number }
  | { kind: 'count'; n: number; of: number; at: Pt };

export interface NearMiss {
  goal: number;
  a: Approach;
  /** 0 = touched it / almost all done, 1 = right at the edge of "near" */
  closeness: number;
}

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const tilt = (angle: number) => Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)));
const clamp0 = (v: number) => Math.max(0, v);

export class ApproachTracker {
  private start = new Map<number, Pt>();
  private moved = new Set<number>();
  private best: (Approach | null)[];
  private cur: (Approach | null)[];

  constructor(private goals: Goal[]) {
    this.best = goals.map(() => null);
    this.cur = goals.map(() => null);
  }

  /** how close the run is to goal i right now (last sample) */
  currentOf(i: number) { return this.cur[i]; }

  /** the closest approach recorded so far for goal i (null: nothing moved towards it) */
  bestOf(i: number) { return this.best[i]; }

  sample(w: World) {
    for (const q of w.parts) {
      const s0 = this.start.get(q.id);
      if (!s0) this.start.set(q.id, { x: q.x, y: q.y });
      else if (!this.moved.has(q.id) && dist(s0, q) > MOVED) this.moved.add(q.id);
    }
    this.goals.forEach((g, i) => {
      const a = this.measure(g, w);
      this.cur[i] = a;
      if (!a) return;
      const b = this.best[i];
      if (!b) { this.best[i] = a; return; }
      if (a.kind === 'dist' && b.kind === 'dist' && a.d < b.d) this.best[i] = a;
      if (a.kind === 'count' && b.kind === 'count' && a.n > b.n) this.best[i] = a;
    });
  }

  /** The unmet goals whose closest approach was "near", closest first. */
  nearMisses(met: boolean[]): NearMiss[] {
    const out: NearMiss[] = [];
    this.best.forEach((a, i) => {
      if (!a || met[i]) return;
      if (a.kind === 'dist' && a.d < a.near) out.push({ goal: i, a, closeness: a.d / a.near });
      if (a.kind === 'count' && a.of > 0 && a.n < a.of && a.n / a.of >= NEAR.frac) out.push({ goal: i, a, closeness: 1 - a.n / a.of });
    });
    return out.sort((x, y) => x.closeness - y.closeness);
  }

  private movers(w: World, ok: (q: Probe) => boolean) {
    return w.parts.filter((q) => q.alive && q.dynamic && this.moved.has(q.id) && ok(q));
  }

  /** the closest (mover, target) pair right now */
  private closest(movers: Probe[], targets: { at: Pt; r: number }[], near: number): Approach | null {
    let best: Approach | null = null;
    for (const m of movers) for (const t of targets) {
      const d = clamp0(dist(m, t.at) - t.r);
      if (!best || (best.kind === 'dist' && d < best.d)) best = { kind: 'dist', d, at: { x: m.x, y: m.y }, target: { ...t.at }, near };
    }
    return best;
  }

  private measure(g: Goal, w: World): Approach | null {
    const of = (t: PartType) => w.parts.filter((q) => q.type === t);
    switch (g.type) {
      case 'inBasket': {
        // the basket's opening, a bit above its centre
        const targets = of('basket').map((b) => ({ at: { x: b.p.x, y: b.p.y - 6 }, r: 20 }));
        return this.closest(this.movers(w, (q) => !g.target || q.type === g.target), targets, NEAR.inBasket);
      }
      case 'reachZone': {
        let best: Approach | null = null;
        for (const z of of('zone')) {
          const zw = z.p.w ?? 160, zh = zw * 0.7;
          for (const m of this.movers(w, (q) => q.type !== 'zone' && (!g.target || q.type === g.target))) {
            const inside = inZone(z.p, m.x, m.y);
            const dx = clamp0(Math.abs(m.x - z.p.x) - zw / 2), dy = clamp0(Math.abs(m.y - z.p.y) - zh / 2);
            const d = inside ? 0 : Math.hypot(dx, dy);
            if (!best || (best.kind === 'dist' && d < best.d)) best = { kind: 'dist', d, at: { x: m.x, y: m.y }, target: { x: z.p.x, y: z.p.y }, near: NEAR.reachZone };
          }
        }
        return best;
      }
      case 'ringBell': {
        const targets = of('bell').filter((b) => !b.s.rung).map((b) => ({ at: { x: b.p.x, y: b.p.y }, r: 34 }));
        return this.closest(this.movers(w, () => true), targets, NEAR.ringBell);
      }
      case 'popBalloons': {
        const targets = [...of('cactus').map((c) => ({ at: { x: c.x, y: c.y }, r: 40 })), ...(w.hot ?? []).map((h) => ({ at: h, r: 6 }))];
        return this.closest(this.movers(w, (q) => q.type === 'balloon' && !q.s.popped), targets, NEAR.popBalloons);
      }
      case 'happy': {
        if (g.who === 'puppy') {
          let best: Approach | null = null;
          for (const pup of of('puppy').filter((q) => q.alive)) for (const bone of of('bone').filter((q) => q.alive)) {
            if (!this.moved.has(pup.id) && !this.moved.has(bone.id)) continue;
            const d = clamp0(dist(pup, bone) - 40);
            if (!best || (best.kind === 'dist' && d < best.d)) best = { kind: 'dist', d, at: { x: pup.x, y: pup.y }, target: { x: bone.x, y: bone.y }, near: NEAR.puppy };
          }
          return best;
        }
        if (g.who === 'bird') {
          const lit = of('lamp').filter((l) => l.on).map((l) => ({ at: { x: l.p.x, y: l.p.y - 48 }, r: 6 }));
          return this.closest(this.movers(w, (q) => q.type === 'bird'), lit, NEAR.bird);
        }
        return null;
      }
      case 'lampOn':
      case 'fireConfetti': {
        // the usual way in: something lands on the button
        const targets = of('button').filter((b) => !b.s.press).map((b) => ({ at: { x: b.p.x, y: b.p.y - 6 }, r: 26 }));
        return targets.length ? this.closest(this.movers(w, () => true), targets, NEAR.button) : null;
      }
      case 'dominoes':
      case 'knockPins': {
        const t = g.type === 'dominoes' ? 'domino' : 'pin';
        const all = of(t);
        if (!all.length) return null;
        const down = (q: Probe) => (t === 'domino' ? tilt(q.angle) > 30 * DEG && tilt(q.angle) < 150 * DEG : tilt(q.angle) > 35 * DEG);
        const fallen = all.filter(down), standing = all.filter((q) => !down(q));
        // the marker goes on the first one still standing, next to the ones that fell
        let at: Pt = standing[0] ?? all[0];
        if (fallen.length && standing.length) {
          let bd = Infinity;
          for (const s of standing) for (const f of fallen) { const d = dist(s, f); if (d < bd) { bd = d; at = s; } }
        }
        return { kind: 'count', n: fallen.length, of: all.length, at: { x: at.x, y: at.y } };
      }
      case 'fillBucket':
      case 'waterPlant': {
        const all = of(g.type === 'fillBucket' ? 'bucket' : 'plant');
        if (!all.length) return null;
        const need = g.type === 'fillBucket' ? WATER_DROPS.bucketFull : WATER_DROPS.plantNeed;
        let low = all[0];
        for (const q of all) if ((q.s.water ?? 0) < (low.s.water ?? 0)) low = q;
        return { kind: 'count', n: Math.min(need, low.s.water ?? 0), of: need, at: { x: low.p.x, y: low.p.y } };
      }
    }
    return null;
  }
}

// ---------------------------------------------------------------- ghost of the previous attempt
export interface Path { type: PartType; pts: Pt[] }

export const PATH = { every: 4, maxPts: 300, maxPaths: 12, minTravel: 40 };

/** Samples the paths of the moving parts (every few steps, capped). */
export class PathRecorder {
  private paths = new Map<number, Path>();
  private n = 0;

  sample(w: World) {
    if (this.n++ % PATH.every) return;
    for (const q of w.parts) {
      if (!q.dynamic || !q.alive) continue;
      let path = this.paths.get(q.id);
      if (!path) this.paths.set(q.id, (path = { type: q.type, pts: [] }));
      if (path.pts.length < PATH.maxPts) path.pts.push({ x: Math.round(q.x), y: Math.round(q.y) });
    }
  }

  /** the paths worth showing: parts that really travelled, the longest first */
  result(): Path[] {
    const len = (p: Path) => p.pts.reduce((a, q, i) => (i ? a + dist(q, p.pts[i - 1]) : 0), 0);
    return [...this.paths.values()]
      .map((p) => ({ p, l: len(p), span: p.pts.length ? dist(p.pts[0], p.pts[p.pts.length - 1]) : 0 }))
      .filter((x) => x.l >= PATH.minTravel && x.span > 8)
      .sort((a, b) => b.l - a.l)
      .slice(0, PATH.maxPaths)
      .map((x) => x.p);
  }
}
