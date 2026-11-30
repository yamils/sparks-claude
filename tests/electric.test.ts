import { describe, expect, it } from 'vitest';
import Matter from 'matter-js';
import { Simulation } from '../src/core/simulation';
import { placementValid } from '../src/core/geometry';
import { linkProblem, plugPoint } from '../src/core/links';
import type { Placement } from '../src/core/types';

const { Body } = Matter;

const sim = (parts: Placement[]) => new Simulation({ goals: [], parts });
const steps = (s: Simulation, n: number) => { for (let i = 0; i < n; i++) s.step(); return s; };
/** a cable from part a's plug to part b's plug (how the UI stores it) */
const cable = (a: Placement, b: Placement): Placement => { const p = plugPoint(a), q = plugPoint(b); return { t: 'cable', x: Math.round(p.x), y: Math.round(p.y), x2: Math.round(q.x), y2: Math.round(q.y) }; };
const byType = (s: Simulation, t: string) => s.parts.find((p) => p.type === t)!;

describe('cables: only between electric parts', () => {
  const bat: Placement = { t: 'battery', x: 200, y: 740 };
  const lamp: Placement = { t: 'lamp', x: 500, y: 732 };
  const crate: Placement = { t: 'crate', x: 800, y: 700 };
  const all = [bat, lamp, crate];
  it('a cable plugs a source into a device, never into a crate', () => {
    const ok = cable(bat, lamp);
    expect(placementValid(ok, [...all, ok])).toBe(true);
    expect(linkProblem(cable(bat, crate), all)).toBe('ends');
    expect(linkProblem({ ...cable(bat, lamp), x2: bat.x + 5, y2: bat.y }, all)).toBe('same');
  });
});

describe('visible electricity: generators, cables, switches', () => {
  const lamp: Placement = { t: 'lamp', x: 900, y: 732 };
  it('a generator lights a cabled lamp only while it is turned', () => {
    const motor: Placement = { t: 'motor', x: 300, y: 400 };
    const gen: Placement = { t: 'generator', x: 600, y: 400 };
    const driven = steps(sim([motor, gen, { t: 'belt', x: 300, y: 400, x2: 600, y2: 400 }, lamp, cable(gen, lamp)]), 60);
    expect(byType(driven, 'lamp').on).toBe(true);
    expect(byType(driven, 'cable').s.live).toBe(1);
    // turned by hand: on while it spins, off again once it has stopped
    const s = sim([gen, lamp, cable(gen, lamp)]);
    expect(byType(s, 'lamp').on).toBe(false);
    Body.setAngularVelocity(byType(s, 'generator').main, 0.15);
    steps(s, 5);
    expect(byType(s, 'lamp').on).toBe(true);
    steps(s, 1500);
    expect(byType(s, 'lamp').on).toBe(false);
  });
  it('a generator that nothing turns does nothing', () => {
    const gen: Placement = { t: 'generator', x: 600, y: 400 };
    const s = steps(sim([gen, lamp, cable(gen, lamp)]), 240);
    expect(byType(s, 'lamp').on).toBe(false);
    expect(byType(s, 'cable').s.live).toBe(0);
  });
  it('a crate falling on the rotor turns the generator and flashes the lamp', () => {
    const gen: Placement = { t: 'generator', x: 600, y: 600 };
    const s = sim([gen, lamp, cable(gen, lamp), { t: 'crate', x: 624, y: 380 }]);
    let lit = false;
    for (let i = 0; i < 240; i++) { s.step(); lit ||= byType(s, 'lamp').on; }
    expect(lit).toBe(true);
  });
  it('power flows along a chain: battery → lamp → fan', () => {
    const bat: Placement = { t: 'battery', x: 200, y: 740 };
    const l: Placement = { t: 'lamp', x: 500, y: 732 };
    const fan: Placement = { t: 'fan', x: 800, y: 400, off: true };
    const s = steps(sim([bat, l, fan, cable(bat, l), cable(l, fan), { t: 'balloon', x: 900, y: 400 }]), 120);
    expect(s.parts[1].on).toBe(true);
    expect(s.parts[2].on).toBe(true); // a wired device ignores its own off switch: the circuit decides
    expect(s.parts[5].main.position.x).toBeGreaterThan(940); // and the fan really blows
  });
  it('an open switch blocks the current; a ball that hits it closes the circuit', () => {
    const bat: Placement = { t: 'battery', x: 200, y: 740 };
    const sw: Placement = { t: 'switch', x: 500, y: 758 };
    const parts = [bat, sw, lamp, cable(bat, sw), cable(sw, lamp)];
    for (const p of parts) expect(placementValid(p, parts), p.t).toBe(true);
    const open = steps(sim(parts), 240);
    expect(byType(open, 'lamp').on).toBe(false);
    expect(byType(open, 'switch').s.power).toBe(1); // current waits at the open switch
    const hit = sim([...parts, { t: 'ball', x: 500, y: 560 }]);
    steps(hit, 30);
    expect(byType(hit, 'lamp').on).toBe(false);
    steps(hit, 200);
    expect(byType(hit, 'switch').s.closed).toBe(1);
    expect(byType(hit, 'lamp').on).toBe(true);
  });
  it('wind → windmill → belt → generator → cable → lamp', () => {
    const mill: Placement = { t: 'windmill', x: 450, y: 300 };
    const gen: Placement = { t: 'generator', x: 450, y: 560 };
    const rig = [mill, gen, { t: 'belt', x: 450, y: 300, x2: 450, y2: 560 } as Placement, lamp, cable(gen, lamp)];
    const windy = steps(sim([{ t: 'fan', x: 150, y: 294 }, ...rig]), 120);
    expect(Math.abs(Body.getAngularVelocity(byType(windy, 'windmill').main))).toBeGreaterThan(0.02);
    expect(byType(windy, 'lamp').on).toBe(true);
    const calm = steps(sim(rig), 120);
    expect(byType(calm, 'lamp').on).toBe(false);
  });
  it('a solar panel → cable → motor turns the motor only while the light hits it', () => {
    const solar: Placement = { t: 'solar', x: 600, y: 700 };
    const motor: Placement = { t: 'motor', x: 900, y: 400 };
    const base = [{ t: 'mirror', x: 600, y: 300, a: 45 } as Placement, solar, motor, cable(solar, motor), { t: 'lamp', x: 1150, y: 732 } as Placement];
    const s = steps(sim([{ t: 'flashlight', x: 100, y: 300 }, ...base]), 60);
    expect(byType(s, 'motor').on).toBe(true);
    expect(Math.abs(Body.getAngularVelocity(byType(s, 'motor').main))).toBeGreaterThan(0.03);
    // a wired panel feeds its own circuit only: the unwired lamp is not switched on by magic
    expect(byType(s, 'lamp').on).toBe(false);
    const dark = steps(sim(base), 60);
    expect(byType(dark, 'motor').on).toBe(false);
  });
  it('no free energy: a motor can\'t power the generator that turns it', () => {
    const motor: Placement = { t: 'motor', x: 300, y: 400 };
    const gen: Placement = { t: 'generator', x: 600, y: 400 };
    const s = sim([motor, gen, { t: 'belt', x: 300, y: 400, x2: 600, y2: 400 }, cable(gen, motor)]);
    Body.setAngularVelocity(byType(s, 'generator').main, 0.15);
    steps(s, 1500);
    expect(byType(s, 'motor').on).toBe(false);
    // but a battery-powered motor on another circuit can drive a generator for a lamp
    const bat: Placement = { t: 'battery', x: 150, y: 740 };
    const ok = steps(sim([bat, motor, gen, { t: 'belt', x: 300, y: 400, x2: 600, y2: 400 }, cable(bat, motor), lamp, cable(gen, lamp)]), 60);
    expect(byType(ok, 'lamp').on).toBe(true);
  });
});

describe('legacy devices without cables are unchanged', () => {
  it('a button still switches on unwired devices, but not a wired lamp without power', () => {
    const gen: Placement = { t: 'generator', x: 1000, y: 400 };
    const wired: Placement = { t: 'lamp', x: 1150, y: 732 };
    const s = steps(sim([{ t: 'button', x: 400, y: 760 }, { t: 'ball', x: 400, y: 600 }, { t: 'fan', x: 100, y: 700, off: true }, { t: 'lamp', x: 700, y: 732 }, gen, wired, cable(gen, wired)]), 200);
    expect(s.parts[2].on).toBe(true);
    expect(s.parts[3].on).toBe(true);
    expect(s.parts[5].on).toBe(false);
  });
  it('an unwired fan or motor keeps its own on/off next to a battery', () => {
    const s = steps(sim([{ t: 'battery', x: 200, y: 740 }, { t: 'fan', x: 400, y: 700, off: true }, { t: 'motor', x: 700, y: 400 }]), 30);
    expect(s.parts[1].on).toBe(false);
    expect(s.parts[2].on).toBe(true);
  });
});
