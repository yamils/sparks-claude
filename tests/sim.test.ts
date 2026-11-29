import { describe, expect, it } from 'vitest';
import { Simulation } from '../src/core/simulation';

const run = (parts: any[], steps = 240) => { const s = new Simulation({ goals: [], parts }); for (let i = 0; i < steps; i++) s.step(); return s; };

describe('physics behaves like the concepts we teach', () => {
  it('heavy and light balls fall at the same rate (Galileo)', () => {
    const s = run([{ t: 'ball', x: 300, y: 100 }, { t: 'steelball', x: 600, y: 100 }], 40);
    expect(Math.abs(s.parts[0].main.position.y - s.parts[1].main.position.y)).toBeLessThan(2);
  });
  it('balloons float up', () => {
    const s = run([{ t: 'balloon', x: 300, y: 600 }], 120);
    expect(s.parts[0].main.position.y).toBeLessThan(500);
  });
  it('wind moves light things more than heavy things (F = m·a)', () => {
    const s = run([{ t: 'fan', x: 100, y: 734 }, { t: 'ball', x: 200, y: 749 }, { t: 'fan', x: 100, y: 534 }, { t: 'steelball', x: 200, y: 560 }, { t: 'plank', x: 500, y: 589, w: 900 }], 240);
    expect(s.parts[1].main.position.x - 200).toBeGreaterThan(3 * (s.parts[3].main.position.x - 200));
  });
  it('magnets pull steel but not rubber', () => {
    const s = run([{ t: 'magnet', x: 900, y: 744 }, { t: 'steelball', x: 760, y: 752 }, { t: 'ball', x: 1040, y: 750 }], 240);
    expect(s.parts[1].main.position.x).toBeGreaterThan(800);
    expect(Math.abs(s.parts[2].main.position.x - 1040)).toBeLessThan(5);
  });
  it('a trampoline returns the ball higher than a plain floor bounce', () => {
    const peak = (parts: any[]) => { const s = new Simulation({ goals: [], parts }); let up = false, min = 1e9; for (let i = 0; i < 400; i++) { s.step(); const b = s.parts[0].main; if (b.velocity.y < 0) up = true; if (up) min = Math.min(min, b.position.y); } return min; };
    expect(peak([{ t: 'ball', x: 300, y: 200 }, { t: 'trampoline', x: 300, y: 740 }])).toBeLessThan(peak([{ t: 'ball', x: 300, y: 200 }]) - 200);
  });
  it('dominoes fall in a chain', () => {
    const s = new Simulation({ goals: [{ type: 'dominoes' }], parts: [0, 1, 2, 3, 4, 5].map((i) => ({ t: 'domino', x: 600 + i * 50, y: 737, a: i === 0 ? 15 : 0 })) });
    for (let i = 0; i < 900; i++) s.step();
    expect(s.goalStatus()[0]).toBe(true);
  });
  it('a button turns on switched-off devices and lamps', () => {
    const s = run([{ t: 'button', x: 400, y: 760 }, { t: 'ball', x: 400, y: 600 }, { t: 'fan', x: 100, y: 700, off: true }, { t: 'lamp', x: 900, y: 732 }], 200);
    expect(s.parts[2].on).toBe(true);
    expect(s.parts[3].on).toBe(true);
  });
  it('balloons that float away are not counted as popped', () => {
    const s = new Simulation({ goals: [{ type: 'popBalloons' }], parts: [{ t: 'balloon', x: 300, y: 600 }] });
    for (let i = 0; i < 2400; i++) s.step();
    expect(s.won).toBe(false);
  });
  it('a pendulum swings back and forth', () => {
    const sim = new Simulation({ goals: [], parts: [{ t: 'rope', x: 500, y: 120, a: 60, w: 260 }, { t: 'ball', x: 275, y: 250 }] });
    let maxX = 0;
    for (let i = 0; i < 240; i++) { sim.step(); maxX = Math.max(maxX, sim.parts[1].main.position.x); }
    expect(maxX).toBeGreaterThan(680); // swings to the other side
    const p = sim.parts[1].main.position;
    expect(Math.hypot(p.x - 500, p.y - 120)).toBeLessThan(266); // the rope never stretches
  });
  it('scissors cut a rope and the ball flies off', () => {
    const sim = new Simulation({ goals: [], parts: [{ t: 'rope', x: 500, y: 120, a: 60, w: 260 }, { t: 'ball', x: 275, y: 250 }, { t: 'scissors', x: 500, y: 260, a: 225 }] });
    for (let i = 0; i < 360; i++) sim.step();
    expect(sim.parts[0].alive).toBe(false);
  });
  it('a pulley lifts the lighter side (Atwood machine)', () => {
    const sim = run([{ t: 'pulley', x: 600, y: 200, w: 200 }, { t: 'crate', x: 574, y: 400 }, { t: 'steelball', x: 626, y: 400 }], 240);
    expect(sim.parts[1].main.position.y).toBeLessThan(330);
    expect(sim.parts[2].main.position.y).toBeGreaterThan(470);
  });
  it('a lit rocket flies (action and reaction); an unlit one waits for a button', () => {
    const lit = run([{ t: 'rocket', x: 300, y: 740 }], 120);
    expect(lit.parts[0].main.position.y).toBeLessThan(600); // lifts off after a short ignition delay
    const off = run([{ t: 'rocket', x: 300, y: 740, off: true }], 120);
    expect(off.parts[0].main.position.y).toBeGreaterThan(700);
  });
  it('in a vacuum a feather falls like steel and a balloon does not float', () => {
    const vac = new Simulation({ goals: [], air: 0, parts: [{ t: 'feather', x: 300, y: 100 }, { t: 'steelball', x: 600, y: 100 }, { t: 'balloon', x: 900, y: 300 }] });
    for (let i = 0; i < 60; i++) vac.step();
    expect(Math.abs(vac.parts[0].main.position.y - vac.parts[1].main.position.y)).toBeLessThan(3);
    expect(vac.parts[2].main.position.y).toBeGreaterThan(300);
    const air = new Simulation({ goals: [], parts: [{ t: 'feather', x: 300, y: 100 }, { t: 'steelball', x: 600, y: 100 }] });
    for (let i = 0; i < 60; i++) air.step();
    expect(air.parts[0].main.position.y).toBeLessThan(air.parts[1].main.position.y - 30);
  });
  it('in water, wood and rubber float while steel sinks (density)', () => {
    const s = run([{ t: 'water', x: 640, y: 702, w: 400 }, { t: 'crate', x: 520, y: 400 }, { t: 'steelball', x: 640, y: 400 }, { t: 'ball', x: 760, y: 400 }], 600);
    expect(s.parts[1].main.position.y).toBeLessThan(660);
    expect(s.parts[3].main.position.y).toBeLessThan(660);
    expect(s.parts[2].main.position.y).toBeGreaterThan(740);
  });
  it('meshed gears alternate direction and bigger gears turn slower', () => {
    const s = run([{ t: 'motor', x: 400, y: 400 }, { t: 'gear', x: 490, y: 400, w: 50 }, { t: 'gear', x: 600, y: 400, w: 60 }], 120);
    const [m, g1, g2] = s.parts.map((p) => p.main.angularVelocity);
    expect(Math.sign(m)).toBe(-Math.sign(g1));
    expect(Math.sign(g1)).toBe(-Math.sign(g2));
    expect(Math.abs(g1)).toBeCloseTo(Math.abs(m) * 40 / 50, 3);
  });
  it('like magnetic poles repel and opposite poles attract', () => {
    const bar = (f: boolean) => run([{ t: 'plank', x: 620, y: 420, w: 280 }, { t: 'barmagnet', x: 620, y: 398 }, { t: 'magnet', x: 520, y: 380, a: 90, f }], 120).parts[1].main.position.x;
    expect(bar(true)).toBeGreaterThan(660);
    expect(bar(false)).toBeLessThan(600);
  });
  it('light reflects off mirrors and a lit solar panel switches devices on', () => {
    const s = new Simulation({ goals: [{ type: 'lampOn' }], parts: [{ t: 'flashlight', x: 100, y: 300 }, { t: 'mirror', x: 600, y: 300, a: 45 }, { t: 'solar', x: 600, y: 700 }, { t: 'lamp', x: 1000, y: 732 }] });
    expect(s.rays[0].length).toBe(3); // the beam is visible while building, before running
    for (let i = 0; i < 10; i++) s.step();
    expect(s.goalStatus()[0]).toBe(true);
  });
});
