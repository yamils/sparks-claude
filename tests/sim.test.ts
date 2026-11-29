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
});
