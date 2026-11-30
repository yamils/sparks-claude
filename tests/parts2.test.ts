import { describe, expect, it } from 'vitest';
import Matter from 'matter-js';
import { BALL_LAB, CATALOG, TOOLBOX_ORDER } from '../src/core/catalog';
import { placementValid } from '../src/core/geometry';
import { plugPoint } from '../src/core/links';
import { LENS, SPRING, Simulation, WATER_DROPS, cannonDir, pipeOutlet, runHeadless } from '../src/core/simulation';
import { decodeLevel, encodeLevel } from '../src/share';
import type { CustomLevel, Goal, PartType, Placement } from '../src/core/types';

const SPS = 120;
const sim = (parts: Placement[], goals: Goal[] = []) => new Simulation({ goals, parts });
const steps = (s: Simulation, n: number) => { for (let i = 0; i < n; i++) s.step(); return s; };
const byType = (s: Simulation, t: string) => s.parts.find((p) => p.type === t)!;
const vel = (b: Matter.Body) => (Matter.Body as any).getVelocity(b) as { x: number; y: number };
const cable = (a: Placement, b: Placement): Placement => { const p = plugPoint(a), q = plugPoint(b); return { t: 'cable', x: Math.round(p.x), y: Math.round(p.y), x2: Math.round(q.x), y2: Math.round(q.y) }; };
/** the highest point (smallest y) a body reaches after it first starts moving up */
function rebound(s: Simulation, t: PartType, sec: number) {
  const b = byType(s, t).main;
  let up = false, top = Infinity;
  for (let i = 0; i < sec * SPS; i++) {
    s.step();
    const vy = vel(b).y;
    if (!up && vy < -0.5) up = true;
    if (up) { top = Math.min(top, b.position.y); if (vy > 0.5) break; }
  }
  return top;
}

const NEW_PARTS: PartType[] = ['bell', 'bucket', 'tap', 'pipe', 'plant', 'cannon', 'pin', 'zone', 'spring', 'lens'];

describe('new parts: catalogue', () => {
  it('every new part has names, a kid-friendly fact in both languages and a toolbox slot', () => {
    for (const t of NEW_PARTS) {
      const m = CATALOG[t];
      for (const s of [m.name, m.short, m.fact]) { expect(s.es.length).toBeGreaterThan(2); expect(s.en.length).toBeGreaterThan(2); }
      expect(TOOLBOX_ORDER).toContain(t);
    }
    expect(new Set(TOOLBOX_ORDER).size).toBe(TOOLBOX_ORDER.length);
  });

  it('can be placed on an empty board, and not on top of a wall (except the ghost zone)', () => {
    for (const t of NEW_PARTS) {
      const p: Placement = { t, x: 640, y: 400, w: CATALOG[t].resizable?.def };
      expect(placementValid(p, [p]), t).toBe(true);
      const wall: Placement = { t: 'wall', x: 640, y: 400, w: 200 };
      expect(placementValid(p, [wall, p]), t).toBe(t === 'zone');
    }
  });
});

describe('goal: ring the bell', () => {
  const bell: Placement = { t: 'bell', x: 400, y: 300 };
  it('rings when a ball falls on it (and the goal is met)', () => {
    const s = runHeadless({ parts: [bell, { t: 'ball', x: 400, y: 150 }], goals: [{ type: 'ringBell' }] }, 4);
    expect(s.won).toBe(true);
    expect(byType(s, 'bell').s.rung).toBe(1);
  });
  it('a gentle touch is not enough, and a ball falling beside it does nothing', () => {
    expect(runHeadless({ parts: [bell, { t: 'ball', x: 400, y: 262 }], goals: [{ type: 'ringBell' }] }, 3).won).toBe(false);
    expect(runHeadless({ parts: [bell, { t: 'ball', x: 600, y: 150 }], goals: [{ type: 'ringBell' }] }, 3).won).toBe(false);
  });
  it('the clang is loud: it wakes a sleeping hamster nearby', () => {
    const s = sim([bell, { t: 'ball', x: 400, y: 150 }, { t: 'hamster', x: 520, y: 650 }]);
    steps(s, 3 * SPS);
    expect(s.fx.some((e) => e.kind === 'ding')).toBe(true);
    expect(byType(s, 'hamster').s.ran).toBeGreaterThan(0);
  });
});

describe('water: tap, bucket, plant and pipe', () => {
  const tap: Placement = { t: 'tap', x: 300, y: 300 };
  it('an open tap fills the bucket right under its spout', () => {
    const s = runHeadless({ parts: [tap, { t: 'bucket', x: 324, y: 738 }], goals: [{ type: 'fillBucket' }] }, 6);
    expect(s.won).toBe(true);
    expect(byType(s, 'bucket').s.water).toBeGreaterThanOrEqual(WATER_DROPS.bucketFull);
  });
  it('no water: a closed tap, or a bucket away from the stream', () => {
    expect(runHeadless({ parts: [{ ...tap, off: true }, { t: 'bucket', x: 324, y: 738 }], goals: [{ type: 'fillBucket' }] }, 6).won).toBe(false);
    expect(runHeadless({ parts: [tap, { t: 'bucket', x: 520, y: 738 }], goals: [{ type: 'fillBucket' }] }, 6).won).toBe(false);
  });
  it('a closed tap opens with a button', () => {
    const parts: Placement[] = [{ ...tap, off: true }, { t: 'bucket', x: 324, y: 738 }, { t: 'button', x: 800, y: 758 }, { t: 'ball', x: 800, y: 600 }];
    const s = runHeadless({ parts, goals: [{ type: 'fillBucket' }] }, 8);
    expect(s.won).toBe(true);
  });
  it('a wired tap pours only while current reaches it', () => {
    const t: Placement = { ...tap, off: true }, bat: Placement = { t: 'battery', x: 120, y: 500 };
    const parts = [t, bat, cable(bat, t), { t: 'bucket', x: 324, y: 738 } as Placement];
    expect(runHeadless({ parts, goals: [{ type: 'fillBucket' }] }, 6).won).toBe(true);
    // a switch nobody closes keeps it shut
    const sw: Placement = { t: 'switch', x: 160, y: 758 };
    const parts2 = [t, bat, sw, cable(bat, sw), cable(sw, t), { t: 'bucket', x: 324, y: 738 } as Placement];
    expect(runHeadless({ parts: parts2, goals: [{ type: 'fillBucket' }] }, 6).won).toBe(false);
  });
  it('the plant grows and blooms when it gets enough water', () => {
    const s = runHeadless({ parts: [tap, { t: 'plant', x: 324, y: 726 }], goals: [{ type: 'waterPlant' }] }, 6);
    expect(s.won).toBe(true);
    expect(s.fx.some((e) => e.kind === 'bloom') || byType(s, 'plant').s.water >= WATER_DROPS.plantNeed).toBe(true);
    expect(runHeadless({ parts: [tap, { t: 'plant', x: 600, y: 726 }], goals: [{ type: 'waterPlant' }] }, 6).won).toBe(false);
  });
  it('a pipe takes the water from its funnel to the other end', () => {
    const pipe: Placement = { t: 'pipe', x: 500, y: 400, w: 240 };
    const out = pipeOutlet(pipe);
    const bucket: Placement = { t: 'bucket', x: Math.round(out.x + 56), y: 738 };
    const goals: Goal[] = [{ type: 'fillBucket' }];
    const tapAbove: Placement = { t: 'tap', x: 356, y: 300 };
    expect(runHeadless({ parts: [tapAbove, pipe, bucket], goals }, 8).won).toBe(true);
    // without the pipe the water just falls under the tap
    expect(runHeadless({ parts: [tapAbove, bucket], goals }, 8).won).toBe(false);
  });
  it('water stays cheap: drops are capped and never press buttons', () => {
    const s = sim([tap, { t: 'button', x: 324, y: 758 }, { t: 'lamp', x: 900, y: 732 }], [{ type: 'lampOn' }]);
    let most = 0;
    for (let i = 0; i < 8 * SPS; i++) { s.step(); most = Math.max(most, s.drops.length); }
    expect(most).toBeLessThanOrEqual(WATER_DROPS.cap);
    expect(s.won).toBe(false);
  });
  it('pours the same way every time (deterministic)', () => {
    const a = sim([tap, { t: 'plank', x: 380, y: 520, a: 15, w: 240 }, { t: 'bucket', x: 520, y: 738 }]);
    const b = sim([tap, { t: 'plank', x: 380, y: 520, a: 15, w: 240 }, { t: 'bucket', x: 520, y: 738 }]);
    steps(a, 5 * SPS); steps(b, 5 * SPS);
    expect(a.drops.map((d) => d.b.position)).toEqual(b.drops.map((d) => d.b.position));
    expect(byType(a, 'bucket').s.water).toBe(byType(b, 'bucket').s.water);
  });
});

describe('goal: fire the confetti cannon', () => {
  const cannon: Placement = { t: 'cannon', x: 300, y: 730 };
  const goals: Goal[] = [{ type: 'fireConfetti' }];
  it('a button sets it off: confetti and a light ball fly out of the barrel', () => {
    const s = sim([cannon, { t: 'button', x: 800, y: 758 }, { t: 'ball', x: 800, y: 600 }], goals);
    steps(s, 4 * SPS);
    expect(s.won).toBe(true);
    expect(s.fx.some((e) => e.kind === 'confetti')).toBe(true);
    const shot = s.parts.find((p) => p.s.fromCannon)!;
    expect(shot.type).toBe('ball');
    expect(shot.p.wt).toBe(-1);
  });
  it('pushing its lever sets it off too, and the shot flies up and forward', () => {
    const s = sim([cannon, { t: 'ball', x: 270, y: 600 }], goals);
    let shot: Simulation['parts'][number] | undefined, minY = Infinity, maxX = 0;
    for (let i = 0; i < 3 * SPS; i++) { s.step(); shot ??= s.parts.find((p) => p.s.fromCannon); if (shot) { minY = Math.min(minY, shot.main.position.y); maxX = Math.max(maxX, shot.main.position.x); } }
    expect(s.won).toBe(true);
    expect(cannonDir(cannon).x).toBeGreaterThan(0);
    expect(minY).toBeLessThan(560);
    expect(maxX).toBeGreaterThan(500);
  });
  it('a live cable fires it; with nothing to trigger it, it stays quiet', () => {
    const bat: Placement = { t: 'battery', x: 120, y: 600 };
    expect(runHeadless({ parts: [cannon, bat, cable(bat, cannon)], goals }, 2).won).toBe(true);
    expect(runHeadless({ parts: [cannon], goals }, 3).won).toBe(false);
  });
});

describe('goal: reach the star zone', () => {
  const zone: Placement = { t: 'zone', x: 800, y: 716, w: 160 };
  it('a crate that lands and stays inside counts', () => {
    expect(runHeadless({ parts: [zone, { t: 'crate', x: 800, y: 400 }], goals: [{ type: 'reachZone', target: 'crate' }] }, 4).won).toBe(true);
  });
  it('outside the zone, or the wrong object, does not', () => {
    expect(runHeadless({ parts: [zone, { t: 'crate', x: 500, y: 400 }], goals: [{ type: 'reachZone', target: 'crate' }] }, 4).won).toBe(false);
    expect(runHeadless({ parts: [zone, { t: 'crate', x: 800, y: 400 }], goals: [{ type: 'reachZone', target: 'ball' }] }, 4).won).toBe(false);
  });
  it('just flying through is not enough: it has to stay', () => {
    const s = sim([zone, { t: 'ball', x: 800, y: 620 }, { t: 'trampoline', x: 800, y: 754 }], [{ type: 'reachZone', target: 'ball' }]);
    steps(s, 3 * SPS);
    expect(s.won).toBe(false);
  });
});

describe('goal: knock down every pin', () => {
  const pins: Placement[] = [700, 740, 780].map((x) => ({ t: 'pin', x, y: 740 }));
  it('pins stand by themselves', () => {
    expect(runHeadless({ parts: pins, goals: [{ type: 'knockPins' }] }, 4).won).toBe(false);
  });
  it('a ball rolling down a ramp knocks them all over', () => {
    const ramp: Placement = { t: 'plank', x: 300, y: 600, a: 30, w: 360 };
    const s = runHeadless({ parts: [...pins, ramp, { t: 'steelball', x: 180, y: 480 }], goals: [{ type: 'knockPins' }] }, 8);
    expect(s.won).toBe(true);
  });
});

describe('spring pad', () => {
  const spring: Placement = { t: 'spring', x: 600, y: 744 };
  it('squashes more under more weight (Hooke’s law)', () => {
    const c = (t: PartType) => steps(sim([spring, { t, x: 600, y: t === 'crate' ? 680 : 690 }]), 3 * SPS).parts[0].s.c;
    const ball = c('ball'), crate = c('crate'), steel = c('steelball');
    expect(ball).toBeGreaterThan(1);
    expect(crate).toBeGreaterThan(ball * 1.5);
    expect(steel).toBeGreaterThan(crate);
    expect(steel).toBeLessThanOrEqual(SPRING.max);
  });
  it('stores the energy of a fall and gives it back: much higher than bouncing on a plank', () => {
    const onSpring = rebound(sim([spring, { t: 'ball', x: 600, y: 400 }]), 'ball', 4);
    const onPlank = rebound(sim([{ t: 'plank', x: 600, y: 744 }, { t: 'ball', x: 600, y: 400 }]), 'ball', 4);
    // smaller y = higher
    expect(onSpring).toBeLessThan(onPlank - 60);
    expect(onSpring).toBeGreaterThan(400); // but it doesn't invent energy
  });
  it('unlike the trampoline, a feather barely makes it move', () => {
    const s = sim([spring, { t: 'feather', x: 600, y: 560 }]);
    steps(s, 4 * SPS);
    expect(s.parts[0].s.maxc).toBeLessThan(3);
  });
});

describe('magnifier (lupa)', () => {
  const fl: Placement = { t: 'flashlight', x: 200, y: 400 };
  const lens: Placement = { t: 'lens', x: 450, y: 400 };
  // a balloon held under a plank, right at the focus
  const balloon: Placement = { t: 'balloon', x: 450 + LENS.focal + 12, y: 400 };
  const lid: Placement = { t: 'plank', x: 450 + LENS.focal + 12, y: 365, w: 120 };
  it('focuses the beam: a balloon at the hot spot warms up and pops', () => {
    const s = runHeadless({ parts: [fl, lens, balloon, lid], goals: [{ type: 'popBalloons' }] }, 4);
    expect(s.won).toBe(true);
    expect(s.fx.some((e) => e.kind === 'sizzle')).toBe(true);
  });
  it('plain flashlight light is not concentrated enough', () => {
    expect(runHeadless({ parts: [fl, balloon, lid], goals: [{ type: 'popBalloons' }] }, 4).won).toBe(false);
  });
  it('far from the focus nothing happens', () => {
    const far: Placement = { ...balloon, x: balloon.x + 200 }, farLid: Placement = { ...lid, x: lid.x + 200 };
    expect(runHeadless({ parts: [fl, lens, far, farLid], goals: [{ type: 'popBalloons' }] }, 4).won).toBe(false);
  });
  it('shows where the hot spot is while building', () => {
    const s = sim([fl, lens]);
    expect(s.hot.length).toBe(1);
    expect(Math.abs(s.hot[0].x - (450 + LENS.focal))).toBeLessThan(2);
  });
});

describe('ball lab: weight and bounciness', () => {
  it('a super-bouncy ball bounces higher; a no-bounce ball barely does', () => {
    const top = (bo?: number) => rebound(sim([{ t: 'ball', x: 600, y: 300, bo }]), 'ball', 4);
    const normal = top(), superb = top(2), none = top(-1);
    expect(superb).toBeLessThan(normal - 100);
    expect(none).toBeGreaterThan(normal + 20);
  });
  it('a heavy ball sinks in water; a normal one floats', () => {
    const water: Placement = { t: 'water', x: 640, y: 702, w: 320 };
    const y = (wt?: number) => steps(sim([water, { t: 'ball', x: 640, y: 560, wt }]), 6 * SPS).parts[1].main.position.y;
    expect(y()).toBeLessThan(680);
    expect(y(1)).toBeGreaterThan(730);
  });
  it('a heavier ball pushes a crate further', () => {
    const push = (wt?: number) => {
      const s = sim([{ t: 'plank', x: 300, y: 620, a: 25, w: 320 }, { t: 'ball', x: 180, y: 520, wt }, { t: 'crate', x: 620, y: 744 }]);
      steps(s, 6 * SPS);
      return byType(s, 'crate').main.position.x - 620;
    };
    expect(push(2)).toBeGreaterThan(push() + 40);
  });
  it('a light balloon rises faster; a heavy one sinks', () => {
    const y = (wt?: number) => steps(sim([{ t: 'balloon', x: 640, y: 500, wt }]), SPS).parts[0].main.position.y;
    expect(y(-1)).toBeLessThan(y());
    expect(y(2)).toBeGreaterThan(500);
  });
  it('steps are well-formed (one normal step each)', () => {
    expect(BALL_LAB.weight.filter((s) => s.v === 0)).toHaveLength(1);
    expect(BALL_LAB.bounce.filter((s) => s.v === 0)).toHaveLength(1);
  });
});

describe('share codes with the new parts, goals and ball lab', () => {
  const lv: CustomLevel = {
    id: 'x', name: 'Fiesta', updated: 0, inventory: { spring: 1, pipe: 2 },
    goals: [{ type: 'ringBell' }, { type: 'fillBucket' }, { type: 'waterPlant' }, { type: 'fireConfetti' }, { type: 'reachZone', target: 'ball' }, { type: 'reachZone' }, { type: 'knockPins' }],
    parts: [
      { t: 'ball', x: 100, y: 100, wt: 2, bo: -1, lock: true }, { t: 'steelball', x: 200, y: 100, bo: 2, lock: true }, { t: 'balloon', x: 300, y: 100, wt: -1, lock: true },
      { t: 'bell', x: 400, y: 200, lock: true }, { t: 'bucket', x: 500, y: 738, lock: true }, { t: 'tap', x: 500, y: 300, f: true, off: true, lock: true },
      { t: 'pipe', x: 700, y: 400, a: 15, w: 200, lock: true }, { t: 'plant', x: 900, y: 726, lock: true }, { t: 'cannon', x: 300, y: 730, a: 15, f: true, lock: true },
      { t: 'pin', x: 1000, y: 740, lock: true }, { t: 'zone', x: 1100, y: 600, w: 200, lock: true }, { t: 'spring', x: 600, y: 744, a: 90, lock: true }, { t: 'lens', x: 640, y: 300, a: 30, lock: true },
    ],
  };
  it('round-trips everything', () => {
    const back = decodeLevel(encodeLevel(lv))!;
    expect(back.goals).toEqual(lv.goals);
    expect(back.parts).toEqual(lv.parts);
  });
  it('drops junk ball-lab values and unknown goal targets', () => {
    const raw = { n: 'x', g: [{ type: 'reachZone', target: '__proto__' }, { type: 'bogus' }], p: [{ t: 'ball', x: 1, y: 1, wt: 99, bo: 'x' }] };
    const back = decodeLevel('CHISPA1:' + btoa(JSON.stringify(raw)))!;
    expect(back.goals).toEqual([{ type: 'reachZone' }]);
    expect(back.parts[0].wt).toBeUndefined();
    expect(back.parts[0].bo).toBeUndefined();
  });
});
