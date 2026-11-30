import Matter from 'matter-js';
import type { Creature, Goal } from './types';
import type { PartInstance, Simulation } from './simulation';

const { Bodies, Body, Query } = Matter;
type MBody = Matter.Body;

/**
 * The workshop's animal friends. Each one has a tiny, predictable brain (a state
 * machine) that runs once per fixed simulation step. No randomness: the same board
 * always plays out the same way, so levels stay solvable and tests stay exact.
 *
 *  - Tornillo (puppy): looks for a bone in a straight line of sight (walls and planks
 *    block the view, moving things don't). Once he has seen it he walks toward where he
 *    saw it, along whatever he stands on: walls stop him, he falls off ledges (no steering
 *    in the air), he pushes light things and presses buttons/switches like any object.
 *    Next to the bone he stops, wags his tail and barks once. Touching a cactus scares
 *    him: he hops back, unhurt.
 *  - Rulo (hamster): sleeps in his wheel until startled by a loud noise nearby (a balloon
 *    popping, a rocket launching, Tornillo's bark), by something landing on his wheel, or
 *    by a flashlight beam. Then he runs for a while, turning the wheel like a motor — it is
 *    part of the rotation network (belts, gears, generators) — and finally gets tired.
 *  - Pipa (bird): flies straight to the nearest lit lamp and perches on top. Wind from a
 *    fan scares her: she stops steering and the wind carries her. With no lamp lit she
 *    glides down and waits on the ground.
 */
export const CREATURES: ReadonlySet<string> = new Set<Creature>(['puppy', 'hamster', 'bird']);

export const PUPPY = {
  /** walking speed (px per 1/60 s, Matter's velocity unit) */
  speed: 2.2,
  /** strongest push of his paws, in g (so he can't shove very heavy things, and climbs gentle ramps) */
  accel: 0.5,
  /** how far he can see his bone */
  sight: 1000,
  /** reached the bone when it is this close (centre to centre) */
  reachX: 64,
  reachY: 46,
  /** half size of his body */
  hw: 30,
  hh: 20,
};
export const HAMSTER = { r: 42, run: 10, spin: 0.065, hear: 430 };
export const BIRD = { r: 16, speed: 3.2, perchDy: 48, climb: 110 };

/** puppy / bird modes (s.mode) */
export const MODE = { idle: 0, walk: 1, happy: 2, scared: 3, fly: 4, perch: 5 } as const;

const SPS = 120;
const sgn = (v: number) => (v < 0 ? -1 : 1);

/** distance along the segment a→b where it crosses segment c→d (0..1), or null */
function segHit(a: { x: number; y: number }, b: { x: number; y: number }, c: { x: number; y: number }, d: { x: number; y: number }) {
  const rx = b.x - a.x, ry = b.y - a.y, sx = d.x - c.x, sy = d.y - c.y;
  const den = rx * sy - ry * sx;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((c.x - a.x) * sy - (c.y - a.y) * sx) / den;
  const u = ((c.x - a.x) * ry - (c.y - a.y) * rx) / den;
  return t > 0 && t < 1 && u >= 0 && u <= 1 ? t : null;
}

export class Critters {
  /** fixed solid bodies (walls, planks, the floor...) that block the puppy's view */
  private blockers: MBody[] = [];

  constructor(private sim: Simulation, private list: PartInstance[]) {}

  get any() { return this.list.length > 0; }

  /** called once all parts exist */
  init(allBodies: MBody[]) {
    // a cactus is small and green: he sees past it (and then gets a fright when he bumps into it)
    this.blockers = allBodies.filter((b) => b.isStatic && !b.isSensor && !this.sim.isCreatureBody(b) && this.sim.typeOf(b) !== 'cactus');
    for (const c of this.list) {
      const f = c.p.f ? -1 : 1;
      c.s.dir = f;
      c.s.mode = MODE.idle;
      if (c.type === 'puppy' || c.type === 'bird') Body.setInertia(c.main, Infinity); // they stay upright
      if (c.type === 'hamster') { c.s.run = 0; c.s.wake = 0; c.s.tired = 0; c.s.ran = 0; }
    }
  }

  /** forces and steering, before Matter integrates the step */
  before() {
    for (const c of this.list) {
      if (!c.alive) continue;
      if (c.type === 'puppy') this.puppy(c);
      else if (c.type === 'bird') this.bird(c);
    }
  }

  /** is anything solid right under this body? */
  private grounded(c: PartInstance, hw: number, hh: number) {
    const b = c.main;
    const zone = Bodies.rectangle(b.position.x, b.position.y + hh + 3, hw * 1.4, 8, {});
    const others = this.sim.solids().filter((o) => o !== b);
    return Query.collides(zone, others).length > 0;
  }

  /** is what blocks him only a small step (free space ahead once he is 16 px higher)? */
  private lowStep(c: PartInstance) {
    const b = c.main;
    const zone = Bodies.rectangle(b.position.x + c.s.dir * (PUPPY.hw + 7), b.position.y - 16, 10, PUPPY.hh * 2, {});
    return Query.collides(zone, this.sim.solids().filter((o) => o !== b)).length === 0;
  }

  /** can the puppy see this point? only fixed solid things block the view */
  private sees(from: { x: number; y: number }, to: { x: number; y: number }) {
    if (Math.hypot(to.x - from.x, to.y - from.y) > PUPPY.sight) return false;
    for (const b of this.blockers) {
      for (const part of b.parts.length > 1 ? b.parts.slice(1) : b.parts) {
        const vs = part.vertices;
        for (let i = 0; i < vs.length; i++) if (segHit(from, to, vs[i], vs[(i + 1) % vs.length]) !== null) return false;
      }
    }
    return true;
  }

  private puppy(c: PartInstance) {
    const sim = this.sim, s = c.s, b = c.main;
    const v = Body.getVelocity(b);
    const ground = this.grounded(c, PUPPY.hw, PUPPY.hh);
    s.air = ground ? 0 : 1;
    s.walkT = (s.walkT ?? 0) + Math.abs(v.x) * 0.12;
    const drive = (target: number) => {
      if (!ground) return;
      // after pushing in vain for a while he only leans on it gently
      const max = (s.stuck ?? 0) > 60 && target !== 0 ? PUPPY.accel * 0.3 : PUPPY.accel;
      const ax = Math.max(-max, Math.min(max, (target - v.x) * 0.3));
      sim.push(b, ax * sim.gravity, 0);
    };
    // during his own hop he keeps going forward (it's the only steering he has in the air)
    if (s.hop > 0) { s.hop--; if (!ground) Body.setVelocity(b, { x: s.dir * 2.2, y: v.y }); }
    if (s.scare > 0) { s.scare--; s.mode = MODE.scared; drive(0); return; }

    const bones = sim.parts.filter((p) => p.alive && p.type === 'bone');
    // reached? (whether he can see it or not: it's right under his nose)
    const near = bones.find((o) => Math.abs(o.main.position.x - b.position.x) < PUPPY.reachX + (s.mode === MODE.happy ? 10 : 0)
      && Math.abs(o.main.position.y - b.position.y) < PUPPY.reachY);
    if (near) {
      if (s.mode !== MODE.happy) {
        s.mode = MODE.happy;
        s.happyAt = sim.steps;
        sim.fx.push({ kind: 'woof', x: b.position.x, y: b.position.y - 20 });
        sim.loud(b.position.x, b.position.y);
      }
      s.dir = sgn(near.main.position.x - b.position.x);
      if ((sim.steps - s.happyAt) % 60 === 0) sim.fx.push({ kind: 'heart', x: b.position.x, y: b.position.y - 40 });
      drive(0);
      return;
    }
    // look for the bone every few steps (eyes at the front of the head)
    if (sim.steps % 6 === 0 || s.seen === undefined) {
      const eye = { x: b.position.x, y: b.position.y - 26 };
      let best: PartInstance | null = null, bd = Infinity;
      for (const o of bones) {
        const q = o.main.position;
        // a bone at his eye level or below: he looks straight across (over low things, and down
        // from a ledge); a bone up high: he looks right at it (a shelf hides what lies on top)
        const at = q.y >= eye.y ? { x: q.x, y: eye.y } : q;
        const d = Math.hypot(q.x - eye.x, q.y - eye.y);
        if (d < bd && this.sees(eye, at)) { bd = d; best = o; }
      }
      if (best) {
        if (!s.seen) sim.fx.push({ kind: 'spot', x: b.position.x, y: b.position.y - 46 });
        s.seen = 1;
        s.tx = best.main.position.x;
      } else s.seen = s.seen ? 1 : 0;
    }
    if (!s.seen) { s.mode = MODE.idle; drive(0); return; }
    const dx = s.tx - b.position.x;
    if (Math.abs(dx) < 8) { s.mode = MODE.idle; s.lookUp = 1; drive(0); return; }
    s.lookUp = 0;
    s.dir = sgn(dx);
    s.mode = MODE.walk;
    drive(s.dir * PUPPY.speed);
    // pushing against something that won't move: a puzzled look (and a drop of sweat now and then)
    // (in the air the count waits, so he hops only once at each obstacle)
    s.stuck = !ground ? s.stuck ?? 0 : Math.abs(v.x) < 0.25 ? (s.stuck ?? 0) + 1 : 0;
    // a little hop gets him up a small step (a button, a plank on the floor); never over a wall
    if (s.stuck === 18 && this.lowStep(c)) { Body.setVelocity(b, { x: s.dir * 2.2, y: -3.6 }); s.hop = 30; }
    if (s.stuck > 0 && s.stuck % 90 === 45) sim.fx.push({ kind: 'sweat', x: b.position.x + s.dir * 16, y: b.position.y - 36 });
  }

  /** the cactus (or anything prickly) never hurts a friend: it hops back, scared */
  scare(c: PartInstance, from: { x: number; y: number }) {
    if (c.s.scare > 0) return;
    const b = c.main;
    const away = sgn(b.position.x - from.x);
    c.s.scare = Math.round(0.8 * SPS);
    c.s.dir = -away;
    Body.setVelocity(b, { x: away * 2.6, y: -4.5 });
    this.sim.fx.push({ kind: 'yelp', x: b.position.x, y: b.position.y - 30 });
    this.sim.fx.push({ kind: 'sweat', x: b.position.x, y: b.position.y - 36 });
  }

  private bird(c: PartInstance) {
    const sim = this.sim, s = c.s, b = c.main;
    const v = Body.getVelocity(b);
    const g = sim.gravity;
    s.flap = (s.flap ?? 0) + (s.mode === MODE.fly || s.mode === MODE.scared ? 0.45 : 0.05);
    // wind from a fan: scared, she stops steering (and flaps, so the wind carries her far)
    if (s.windAt !== undefined && sim.steps - s.windAt < 3) {
      if (s.mode !== MODE.scared) { sim.fx.push({ kind: 'yelp', x: b.position.x, y: b.position.y - 20 }); sim.fx.push({ kind: 'sweat', x: b.position.x, y: b.position.y - 26 }); }
      s.mode = MODE.scared;
      s.scare = Math.round(0.6 * SPS);
      sim.push(b, 0, -g * 0.85);
      return;
    }
    if (s.scare > 0) { s.scare--; s.mode = MODE.scared; sim.push(b, 0, -g * 0.6); return; }
    // the nearest lit lamp (ties: the first one on the board)
    let lamp: PartInstance | null = null, bd = Infinity;
    for (const l of sim.parts) {
      if (l.type !== 'lamp' || !l.on) continue;
      const d = Math.hypot(l.p.x - b.position.x, l.p.y - BIRD.perchDy - b.position.y);
      if (d < bd - 1e-6) { bd = d; lamp = l; }
    }
    if (lamp) {
      const perch = { x: lamp.p.x, y: lamp.p.y - BIRD.perchDy };
      const dx = perch.x - b.position.x, dy = perch.y - b.position.y, d = Math.hypot(dx, dy);
      sim.push(b, 0, -g); // flapping holds her up against gravity
      if (d < 6 || (s.mode === MODE.perch && d < 24)) {
        if (s.mode !== MODE.perch) { s.perchAt = sim.steps; sim.fx.push({ kind: 'chirp', x: perch.x, y: perch.y - 10 }); }
        s.mode = MODE.perch;
        Body.setVelocity(b, { x: dx * 0.3, y: dy * 0.3 });
        if ((sim.steps - s.perchAt) % 70 === 0) sim.fx.push({ kind: 'heart', x: perch.x, y: perch.y - 26 });
        return;
      }
      // she flies in an arc: up to a cruising height above both her and the lamp, across, then down
      if (s.mode !== MODE.fly || s.lampId !== lamp.id) {
        if (s.mode !== MODE.fly) sim.fx.push({ kind: 'chirp', x: b.position.x, y: b.position.y - 10 });
        s.cruise = Math.max(40, Math.min(b.position.y, perch.y) - BIRD.climb);
        s.lampId = lamp.id;
        s.slow = 0;
      }
      s.mode = MODE.fly;
      if (Math.abs(dx) > 2) s.dir = sgn(dx);
      // something in the way (she isn't getting anywhere): fly higher
      s.slow = Math.hypot(v.x, v.y) < 0.5 ? s.slow + 1 : 0;
      if (s.slow > 30) { s.cruise = Math.max(-200, s.cruise - 70); s.slow = 0; }
      const goal = Math.abs(dx) > 24 ? { x: perch.x, y: Math.min(s.cruise, b.position.y + 1) } : perch;
      const gx = goal.x - b.position.x, gy = goal.y - b.position.y, gd = Math.hypot(gx, gy) || 1;
      const sp = Math.min(BIRD.speed, 0.6 + d * 0.06);
      const want = { x: (gx / gd) * sp, y: (gy / gd) * sp };
      Body.setVelocity(b, { x: v.x + (want.x - v.x) * 0.12, y: v.y + (want.y - v.y) * 0.12 });
      return;
    }
    // nothing lit: glide down gently and wait
    s.mode = MODE.idle;
    if (v.y > 2) Body.setVelocity(b, { x: v.x * 0.98, y: 2 });
    if (this.grounded(c, BIRD.r, BIRD.r)) sim.push(b, Math.max(-0.3, Math.min(0.3, -v.x * 0.3)) * g, 0);
  }

  // ---------------------------------------------------------------- hamster
  /** a loud noise or a fright wakes the hamster up (or keeps him running) */
  startle(h: PartInstance) {
    const s = h.s;
    if (s.run > 0) { s.run = Math.max(s.run, HAMSTER.run * SPS); return; }
    s.wake = Math.round(0.35 * SPS);
    s.run = HAMSTER.run * SPS;
    s.ran = 0;
    s.tired = 0;
    this.sim.fx.push({ kind: 'squeak', x: h.p.x, y: h.p.y - 56 });
  }

  /** hamsters in their wheels: how fast each one drives its wheel this step (0 = not running) */
  hamsterSpin(h: PartInstance) {
    const s = h.s;
    if (s.wake > 0) { s.wake--; return 0; }
    if (s.run > 0) {
      s.run--;
      s.ran = (s.ran ?? 0) + 1;
      if (s.run === 0) { s.tired = 2 * SPS; this.sim.fx.push({ kind: 'sweat', x: h.p.x, y: h.p.y - 40 }); }
      if (s.run % 150 === 75) this.sim.fx.push({ kind: 'sweat', x: h.p.x + 10, y: h.p.y - 30 });
      // speeds up over a third of a second, slows down as he gets tired
      const ramp = Math.min(1, s.ran / 40, s.run / 90 + 0.05);
      return (h.p.f ? -1 : 1) * HAMSTER.spin * ramp;
    }
    if (s.tired > 0) s.tired--;
    return 0;
  }

  /** goal check for 'happy' */
  happy(who: Extract<Goal, { type: 'happy' }>['who']) {
    return this.list.some((c) => c.alive && c.type === who && (
      who === 'puppy' ? c.s.mode === MODE.happy
        : who === 'bird' ? c.s.mode === MODE.perch
          : c.s.run > 0 && !(c.s.wake > 0)));
  }
}
