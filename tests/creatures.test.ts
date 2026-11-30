import { describe, expect, it } from 'vitest';
import Matter from 'matter-js';
import { Simulation, runHeadless } from '../src/core/simulation';
import { MODE } from '../src/core/creatures';
import { placementValid } from '../src/core/geometry';
import { linkProblem, plugPoint } from '../src/core/links';
import { decodeLevel, encodeLevel } from '../src/share';
import type { Goal, Placement } from '../src/core/types';

const SPS = 120;
const sim = (parts: Placement[], goals: Goal[] = []) => new Simulation({ goals, parts });
const steps = (s: Simulation, n: number) => { for (let i = 0; i < n; i++) s.step(); return s; };
const byType = (s: Simulation, t: string) => s.parts.find((p) => p.type === t)!;
const pos = (s: Simulation, t: string) => byType(s, t).main.position;
const cable = (a: Placement, b: Placement): Placement => { const p = plugPoint(a), q = plugPoint(b); return { t: 'cable', x: Math.round(p.x), y: Math.round(p.y), x2: Math.round(q.x), y2: Math.round(q.y) }; };
const PUPPY_GOAL: Goal = { type: 'happy', who: 'puppy' };

describe('Tornillo the puppy', () => {
  const puppy: Placement = { t: 'puppy', x: 200, y: 750 };
  const bone: Placement = { t: 'bone', x: 900, y: 760 };

  it('walks to the bone he sees, wags happily and the goal triggers', () => {
    const s = runHeadless({ parts: [puppy, bone], goals: [PUPPY_GOAL] }, 15);
    expect(s.won).toBe(true);
    expect(s.time).toBeLessThan(9);
    expect(byType(s, 'puppy').s.mode).toBe(MODE.happy);
    expect(Math.abs(pos(s, 'puppy').x - 900)).toBeLessThan(70);
    expect(s.fx.some((e) => e.kind === 'woof')).toBe(true);
  });

  it('walks left too (toward wherever the bone is)', () => {
    const s = runHeadless({ parts: [{ t: 'puppy', x: 1000, y: 750 }, { t: 'bone', x: 300, y: 760 }], goals: [PUPPY_GOAL] }, 15);
    expect(s.won).toBe(true);
    expect(byType(s, 'puppy').s.dir).toBe(-1);
  });

  it('a low wall: he sees the bone over it but cannot get past', () => {
    const wall: Placement = { t: 'wall', x: 500, y: 752 }; // 40 tall, lower than his eyes
    const s = runHeadless({ parts: [puppy, bone, wall], goals: [PUPPY_GOAL] }, 12);
    expect(s.won).toBe(false);
    const p = byType(s, 'puppy');
    expect(p.s.seen).toBe(1);
    expect(p.s.mode).toBe(MODE.walk); // still trying (and puzzled)
    expect(p.main.position.x).toBeLessThan(440);
    expect(p.main.position.y).toBeGreaterThan(745); // he doesn't climb the wall
  });

  it('a tall wall hides the bone: he just waits', () => {
    const s = runHeadless({ parts: [puppy, bone, { t: 'wall', x: 500, y: 712, a: 90, w: 120 }], goals: [PUPPY_GOAL] }, 6);
    expect(s.won).toBe(false);
    expect(byType(s, 'puppy').s.seen).toBe(0);
    expect(Math.abs(pos(s, 'puppy').x - 200)).toBeLessThan(2);
  });

  it('falls off a ledge on his way and still reaches the bone below', () => {
    const s = sim([{ t: 'puppy', x: 200, y: 480 }, { t: 'plank', x: 260, y: 520, w: 280 }, bone], [PUPPY_GOAL]);
    let fell = false;
    while (!s.won && s.steps < 15 * SPS) { s.step(); if (byType(s, 'puppy').s.air && pos(s, 'puppy').y > 560) fell = true; }
    expect(fell).toBe(true);
    expect(s.won).toBe(true);
  });

  it('pushes a light ball ahead of him, hops onto a button and turns the lamp on', () => {
    const pushed = steps(sim([puppy, { t: 'ball', x: 400, y: 750 }, { t: 'bone', x: 1200, y: 760 }]), 4 * SPS);
    expect(pos(pushed, 'ball').x).toBeGreaterThan(600);
    const s = sim([{ t: 'puppy', x: 200, y: 740 }, { t: 'button', x: 500, y: 760 }, bone, { t: 'lamp', x: 1100, y: 732 }], [PUPPY_GOAL, { type: 'lampOn' }]);
    while (!s.won && s.steps < 15 * SPS) s.step();
    expect(byType(s, 'button').s.press).toBe(1);
    expect(s.won).toBe(true);
  });

  it('a cactus never hurts him: it scares him and he hops back', () => {
    const s = sim([puppy, { t: 'cactus', x: 500, y: 741 }, bone]);
    let scared = false;
    for (let i = 0; i < 5 * SPS; i++) { s.step(); if (byType(s, 'puppy').s.mode === MODE.scared) scared = true; }
    expect(scared).toBe(true);
    expect(byType(s, 'puppy').alive).toBe(true);
    expect(pos(s, 'puppy').x).toBeLessThan(470);
    expect(s.fx.some((e) => e.kind === 'yelp')).toBe(true);
  });
});

describe('Rulo the hamster in his wheel', () => {
  const ham: Placement = { t: 'hamster', x: 400, y: 600 };
  const gen: Placement = { t: 'generator', x: 700, y: 600 };
  const lamp: Placement = { t: 'lamp', x: 1000, y: 732 };
  const belt: Placement = { t: 'belt', x: 400, y: 600, x2: 700, y2: 600 };
  const machine = [ham, gen, belt, lamp, cable(gen, lamp)];

  it('the belt and cable hook up to his wheel', () => {
    for (const p of machine) expect(placementValid(p, machine), p.t).toBe(true);
    expect(linkProblem(belt, machine)).toBe(null);
  });

  it('asleep, he does nothing: the lamp stays off', () => {
    const s = steps(sim(machine, [{ type: 'lampOn' }]), 4 * SPS);
    expect(byType(s, 'hamster').s.run).toBe(0);
    expect(Math.abs(byType(s, 'hamster').main.angularVelocity)).toBeLessThan(0.001);
    expect(byType(s, 'lamp').on).toBe(false);
  });

  it('a balloon popping wakes him: he runs, the belted generator lights the cabled lamp', () => {
    // the balloon floats up into a cactus and pops about a second in
    const s = sim([...machine, { t: 'balloon', x: 250, y: 600 }, { t: 'cactus', x: 250, y: 300, a: 180 }], [{ type: 'lampOn' }, { type: 'happy', who: 'hamster' }]);
    let popAt = -1, runAt = -1, litAt = -1;
    while (s.steps < 8 * SPS) {
      s.step();
      if (popAt < 0 && byType(s, 'balloon').s.popped) popAt = s.steps;
      if (runAt < 0 && Math.abs(byType(s, 'hamster').main.angularVelocity) > 0.03) runAt = s.steps;
      if (litAt < 0 && byType(s, 'lamp').on) litAt = s.steps;
    }
    expect(popAt).toBeGreaterThan(0);
    expect(runAt).toBeGreaterThan(popAt); // only after the fright
    expect(litAt).toBeGreaterThan(popAt);
    expect(s.won).toBe(true);
    // ...and after a good run he gets tired, the wheel stops and the lamp goes dark
    steps(s, 10 * SPS);
    expect(byType(s, 'hamster').s.run).toBe(0);
    expect(byType(s, 'lamp').on).toBe(false);
  });

  it('a flashlight beam in his eyes wakes him too', () => {
    const s = steps(sim([...machine, { t: 'flashlight', x: 120, y: 600 }]), 2 * SPS);
    expect(byType(s, 'hamster').s.run).toBeGreaterThan(0);
    expect(byType(s, 'lamp').on).toBe(true);
  });

  it('something landing on his wheel wakes him', () => {
    const s = steps(sim([...machine, { t: 'ball', x: 430, y: 300 }]), 2 * SPS);
    expect(byType(s, 'hamster').s.run).toBeGreaterThan(0);
  });

  it('Tornillo’s happy bark wakes him up: a chain reaction of animals', () => {
    const s = sim([{ t: 'puppy', x: 100, y: 750 }, { t: 'bone', x: 380, y: 760 }, ...machine], [PUPPY_GOAL, { type: 'lampOn' }]);
    while (!s.won && s.steps < 15 * SPS) s.step();
    expect(s.won).toBe(true);
  });
});

describe('Pipa the bird', () => {
  const bat: Placement = { t: 'battery', x: 700, y: 755 };
  const sw: Placement = { t: 'switch', x: 500, y: 758 };
  const lamp: Placement = { t: 'lamp', x: 900, y: 732 };
  const circuit = [bat, sw, lamp, cable(bat, sw), cable(sw, lamp)];
  const BIRD_GOAL: Goal = { type: 'happy', who: 'bird' };

  it('with no lamp lit she glides down and waits', () => {
    const s = steps(sim([{ t: 'bird', x: 200, y: 400 }, ...circuit], [BIRD_GOAL]), 5 * SPS);
    expect(byType(s, 'bird').s.mode).toBe(MODE.idle);
    expect(pos(s, 'bird').y).toBeGreaterThan(740);
    expect(Math.abs(pos(s, 'bird').x - 200)).toBeLessThan(5);
    expect(s.won).toBe(false);
  });

  it('when a lamp lights up she flies to it and perches on top', () => {
    const s = sim([{ t: 'bird', x: 200, y: 400 }, ...circuit, { t: 'ball', x: 500, y: 400 }], [BIRD_GOAL]);
    let flew = false;
    while (!s.won && s.steps < 15 * SPS) { s.step(); if (byType(s, 'bird').s.mode === MODE.fly) flew = true; }
    expect(flew).toBe(true);
    expect(s.won).toBe(true);
    expect(Math.abs(pos(s, 'bird').x - 900)).toBeLessThan(8);
    expect(Math.abs(pos(s, 'bird').y - (732 - 48))).toBeLessThan(10);
  });

  it('she flies over things in her way instead of getting stuck', () => {
    // a tall wall stands right on the straight line to the lamp
    const s = sim([{ t: 'bird', x: 200, y: 740 }, { t: 'wall', x: 550, y: 712, a: 90, w: 120 }, { t: 'battery', x: 1100, y: 755 }, lamp, cable({ t: 'battery', x: 1100, y: 755 }, lamp)], [BIRD_GOAL]);
    while (!s.won && s.steps < 15 * SPS) s.step();
    expect(s.won).toBe(true);
  });

  it('wind from a fan scares her and carries her away', () => {
    const s = sim([{ t: 'bird', x: 300, y: 740 }, { t: 'fan', x: 150, y: 734 }]);
    let scared = false;
    for (let i = 0; i < 2 * SPS; i++) { s.step(); if (byType(s, 'bird').s.mode === MODE.scared) scared = true; }
    expect(scared).toBe(true);
    expect(s.fx.some((e) => e.kind === 'yelp')).toBe(true);
    expect(pos(s, 'bird').x).toBeGreaterThan(400); // the wind took her past the fan's reach
  });
});

describe('animal friends stay predictable', () => {
  const scene: Placement[] = [
    { t: 'puppy', x: 150, y: 750 }, { t: 'bone', x: 600, y: 760 },
    { t: 'hamster', x: 800, y: 600 }, { t: 'generator', x: 1050, y: 600 }, { t: 'belt', x: 800, y: 600, x2: 1050, y2: 600 },
    { t: 'lamp', x: 1180, y: 732 }, { t: 'plank', x: 300, y: 420, w: 200 }, { t: 'bird', x: 300, y: 390 }, { t: 'ball', x: 420, y: 300 },
  ];
  scene.push(cable(scene[3], scene[5]));
  const snapshot = (s: Simulation) => s.parts.map((p) => [p.type, p.main.position.x, p.main.position.y, p.main.angle, p.s.mode ?? null, p.s.run ?? null, p.on]);

  it('same board, same result, every time (deterministic)', () => {
    const a = steps(sim(scene), 12 * SPS), b = steps(sim(scene), 12 * SPS);
    expect(snapshot(a)).toEqual(snapshot(b));
    // and the whole chain happened: puppy happy, lamp lit by the hamster, bird on the lamp
    expect(byType(a, 'puppy').s.mode).toBe(MODE.happy);
    expect(byType(a, 'bird').s.mode).toBe(MODE.perch);
  });

  it('flip sets which way they face before they see anything', () => {
    const s = steps(sim([{ t: 'puppy', x: 300, y: 750, f: true }, { t: 'bird', x: 600, y: 750, f: true }]), 10);
    expect(byType(s, 'puppy').s.dir).toBe(-1);
    expect(byType(s, 'bird').s.dir).toBe(-1);
  });

  it('a flipped hamster turns his wheel the other way', () => {
    const turn = (f: boolean) => Matter.Body.getAngularVelocity(byType(steps(sim([{ t: 'hamster', x: 400, y: 600, f }, { t: 'flashlight', x: 120, y: 600 }]), SPS), 'hamster').main);
    expect(turn(false)).toBeGreaterThan(0.03);
    expect(turn(true)).toBeLessThan(-0.03);
  });

  it('share codes keep the new goals', () => {
    const lv = { id: 'x', name: 'Animales', goals: [PUPPY_GOAL, { type: 'happy', who: 'bird' }, { type: 'happy', who: 'hamster' }] as Goal[], parts: [{ t: 'puppy', x: 100, y: 700 } as Placement], inventory: { bone: 1 }, updated: 0 };
    const back = decodeLevel(encodeLevel(lv))!;
    expect(back.goals).toEqual(lv.goals);
    expect(back.parts[0].t).toBe('puppy');
  });
});
