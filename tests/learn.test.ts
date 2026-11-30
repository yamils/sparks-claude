import { describe, expect, it } from 'vitest';
import { ApproachTracker, NEAR, PATH, PathRecorder, probesOf, type Probe, type World } from '../src/core/learn';
import { Simulation } from '../src/core/simulation';
import { LEVELS } from '../src/levels';
import type { Goal } from '../src/core/types';

let nextId = 1;
const probe = (type: Probe['type'], x: number, y: number, extra: Partial<Probe> = {}): Probe =>
  ({ id: nextId++, type, p: { t: type, x, y }, x, y, angle: 0, alive: true, dynamic: ['ball', 'crate', 'balloon', 'domino', 'pin', 'puppy', 'bone', 'bird'].includes(type), on: false, s: {}, ...extra });
const world = (...parts: Probe[]): World => ({ parts });
const at = (q: Probe, x: number, y: number) => ({ ...q, x, y });

describe('closest approach ("¡casi!")', () => {
  it('tracks how close the ball came to the basket opening, only once it moved', () => {
    const goals: Goal[] = [{ type: 'inBasket' }];
    const t = new ApproachTracker(goals);
    const ball = probe('ball', 100, 100), basket = probe('basket', 600, 700);
    t.sample(world(ball, basket));
    expect(t.bestOf(0)).toBeNull(); // hasn't moved yet
    t.sample(world(at(ball, 400, 500), basket));
    t.sample(world(at(ball, 560, 640), basket)); // closest pass
    t.sample(world(at(ball, 800, 760), basket)); // rolled away
    const b = t.bestOf(0)!;
    expect(b.kind).toBe('dist');
    if (b.kind !== 'dist') return;
    expect(b.at).toEqual({ x: 560, y: 640 });
    expect(b.target).toEqual({ x: 600, y: 694 });
    expect(b.d).toBeLessThan(NEAR.inBasket);
    const nm = t.nearMisses([false]);
    expect(nm).toHaveLength(1);
    expect(nm[0].goal).toBe(0);
    // a met goal is never a near miss
    expect(t.nearMisses([true])).toEqual([]);
  });

  it('a far pass is not a near miss', () => {
    const t = new ApproachTracker([{ type: 'inBasket' }]);
    const ball = probe('ball', 100, 100), basket = probe('basket', 1000, 700);
    t.sample(world(ball, basket));
    t.sample(world(at(ball, 300, 740), basket));
    expect(t.nearMisses([false])).toEqual([]);
  });

  it('respects the target type of a basket goal', () => {
    const t = new ApproachTracker([{ type: 'inBasket', target: 'crate' }]);
    const ball = probe('ball', 100, 100), basket = probe('basket', 600, 700);
    t.sample(world(ball, basket));
    t.sample(world(at(ball, 600, 690), basket));
    expect(t.bestOf(0)).toBeNull();
  });

  it('measures to the edge of a zone and of a bell', () => {
    const t = new ApproachTracker([{ type: 'reachZone' }, { type: 'ringBell' }]);
    const zone = probe('zone', 800, 400, { p: { t: 'zone', x: 800, y: 400, w: 160 } });
    const bell = probe('bell', 300, 300);
    const ball = probe('ball', 100, 700);
    t.sample(world(ball, zone, bell));
    t.sample(world(at(ball, 300, 360), zone, bell)); // 60 from the bell centre
    t.sample(world(at(ball, 680, 400), zone, bell)); // 40 left of the zone's edge
    const z = t.bestOf(0)!, b = t.bestOf(1)!;
    expect(z.kind === 'dist' && z.d).toBeCloseTo(40);
    expect(b.kind === 'dist' && b.d).toBeCloseTo(26);
    expect(t.nearMisses([false, false]).map((n) => n.goal)).toEqual([1, 0]); // closest first
  });

  it('counts toppled dominoes and marks the first one still standing', () => {
    const t = new ApproachTracker([{ type: 'dominoes' }]);
    const ds = [0, 1, 2, 3].map((i) => probe('domino', 100 + i * 50, 737));
    t.sample(world(...ds));
    const fallen = ds.map((d, i) => (i < 3 ? { ...d, angle: Math.PI / 2 } : d));
    t.sample(world(...fallen));
    const b = t.bestOf(0)!;
    expect(b).toMatchObject({ kind: 'count', n: 3, of: 4, at: { x: 250, y: 737 } });
    expect(t.nearMisses([false])).toHaveLength(1);
    // only 1 of 4: not close enough
    const t2 = new ApproachTracker([{ type: 'dominoes' }]);
    t2.sample(world(...ds.map((d, i) => (i < 1 ? { ...d, angle: Math.PI / 2 } : d))));
    expect(t2.nearMisses([false])).toEqual([]);
  });

  it('water caught vs needed, puppy to bone and bird to a lit lamp', () => {
    const t = new ApproachTracker([{ type: 'fillBucket' }, { type: 'happy', who: 'puppy' }, { type: 'happy', who: 'bird' }]);
    const bucket = probe('bucket', 500, 700, { s: { water: 0 } });
    const pup = probe('puppy', 100, 740), bone = probe('bone', 600, 740);
    const bird = probe('bird', 900, 600), lamp = probe('lamp', 1100, 700, { on: true });
    t.sample(world(bucket, pup, bone, bird, lamp));
    t.sample(world({ ...bucket, s: { water: 12 } }, at(pup, 450, 740), bone, at(bird, 1060, 660), lamp));
    expect(t.bestOf(0)).toMatchObject({ kind: "count", n: 12, of: 20 });
    const p = t.bestOf(1)!, b = t.bestOf(2)!;
    expect(p.kind === 'dist' && p.d).toBeCloseTo(110);
    expect(b.kind === 'dist' && b.d).toBeLessThan(NEAR.bird);
    expect(t.nearMisses([false, false, false]).map((n) => n.goal)).toEqual(expect.arrayContaining([0, 2]));
  });

  it('works on a real simulation: a missing ramp on 1-4 never gets near the bell', () => {
    const lv = LEVELS.find((l) => l.id === 'w1-4')!;
    const run = (parts: typeof lv.parts) => {
      const sim = new Simulation({ parts, goals: lv.goals });
      const t = new ApproachTracker(lv.goals);
      for (let i = 0; i < 1200 && !sim.won; i++) { sim.step(); t.sample(probesOf(sim)); }
      return { sim, t };
    };
    const empty = run(lv.parts);
    expect(empty.t.nearMisses(empty.sim.goalStatus())).toEqual([]);
    const solved = run([...lv.parts, ...lv.solution!]);
    expect(solved.sim.won).toBe(true);
    expect(solved.t.nearMisses(solved.sim.goalStatus())).toEqual([]); // won: nothing to point at
    const b = solved.t.bestOf(0);
    expect(b && b.kind === 'dist' && b.d).toBeLessThan(10);
  });
});

describe('ghost paths of the previous attempt', () => {
  it('samples every few steps, keeps only the parts that travelled, and caps points', () => {
    const r = new PathRecorder();
    const ball = probe('ball', 0, 0), crate = probe('crate', 500, 500), wall = probe('wall', 10, 10, { dynamic: false });
    for (let i = 0; i < 2000; i++) r.sample(world(at(ball, i, i * 0.5), crate, wall));
    const res = r.result();
    expect(res).toHaveLength(1);
    expect(res[0].type).toBe('ball');
    expect(res[0].pts.length).toBe(PATH.maxPts);
    expect(res[0].pts[1].x - res[0].pts[0].x).toBe(PATH.every);
  });
});
