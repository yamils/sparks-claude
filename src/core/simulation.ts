import Matter from 'matter-js';
import { CATALOG } from './catalog';
import { CREATURES, Critters, HAMSTER, PUPPY, BIRD } from './creatures';
import { POWERED_DEVICES, beltWheel, linkPoints, linkProblem, resolveLink, segDist } from './links';
import type { Goal, PartType, Placement } from './types';

const { Engine, Bodies, Body, Composite, Constraint, Events, Query } = Matter;
type MBody = Matter.Body;

export const BOARD_W = 1280;
export const BOARD_H = 800;
export const FLOOR_Y = 772;
export const STEP_MS = 1000 / 120;
/** how many fixed steps make one second of simulated time */
export const STEPS_PER_SEC = 120;

export const DEG = Math.PI / 180;

export type Material = 'rubber' | 'steel' | 'wood' | 'stone' | 'balloon' | 'metal' | 'plant' | 'spring' | 'fur';

export interface FxEvent {
  kind: 'hit' | 'pop' | 'boing' | 'press' | 'spark' | 'switch' | 'win' | 'snip' | 'launch' | 'flame' | 'splash'
    // animal friends: a bark, a squeak, a chirp, a little fright, hearts, a drop of sweat, "I see it!"
    | 'woof' | 'squeak' | 'chirp' | 'yelp' | 'heart' | 'sweat' | 'spot';
  x: number;
  y: number;
  power?: number;
  material?: Material;
}

export interface PartInstance {
  id: number;
  p: Placement;
  type: PartType;
  bodies: MBody[];
  main: MBody;
  on: boolean;
  alive: boolean;
  /** free-form per-part state for rendering/behaviour */
  s: Record<string, number>;
  /** ropes and pulleys: fixed anchor points, the bodies hanging from them and the total rope length */
  tie?: Tie;
  /** belts and cords: the parts they connect (absent when an end isn't on a suitable part) */
  link?: LinkState;
}

export interface Tie {
  anchors: { x: number; y: number }[];
  bodies: (MBody | null)[];
  len: number;
  ends: { x: number; y: number }[];
  /** a cord tied straight between two moving bodies (no anchors) */
  pair?: boolean;
  /** how close a body may get to its anchor, on top of its half-size (default 30) */
  gap?: number;
}

export interface LinkState {
  a: PartInstance;
  b: PartInstance;
  /** cords: the wheel they run over */
  via?: PartInstance;
  /** belts: pulley centre + radius at each end */
  wa?: { x: number; y: number; r: number };
  wb?: { x: number; y: number; r: number };
  /** cords: fixed points for ends that are tied to a structure (null for moving bodies) */
  fixed?: ({ x: number; y: number } | null)[];
  /** cords over a wheel: where the cord leaves the wheel on each side */
  rim?: { x: number; y: number }[];
}

/** a cable between two electric parts (see the circuit rules in core/links.ts) */
interface Wire { inst: PartInstance; a: PartInstance; b: PartInstance }

interface Extra { inst: PartInstance; material: Material; role?: string }

export interface SimSpec {
  parts: Placement[];
  goals: Goal[];
  gravity?: number;
  /** air density: 1 normal, 0 vacuum (no drag, no buoyancy, no wind) */
  air?: number;
}

const ROT = (x: number, y: number, a: number) => {
  const c = Math.cos(a), s = Math.sin(a);
  return { x: x * c - y * s, y: x * s + y * c };
};

/** Converts a world point into the local frame of a placement. */
export function toLocal(p: Placement, wx: number, wy: number) {
  const a = -(p.a ?? 0) * DEG;
  const r = ROT(wx - p.x, wy - p.y, a);
  return { x: p.f ? -r.x : r.x, y: r.y };
}
export function toWorld(p: Placement, lx: number, ly: number) {
  const r = ROT(p.f ? -lx : lx, ly, (p.a ?? 0) * DEG);
  return { x: p.x + r.x, y: p.y + r.y };
}

function tag(b: MBody, inst: PartInstance, material: Material, role?: string) {
  (b.plugin as any).x = { inst, material, role } satisfies Extra;
  return b;
}
export function extraOf(b: MBody): Extra | undefined {
  return (b.plugin as any)?.x ?? (b.parent?.plugin as any)?.x;
}

const GROUP_SEQ = { n: -1 };
/** gears overlap their neighbours' teeth: they never collide with each other */
const GEAR_GROUP = -99999;
/** water density (crate 0.0018 and rubber 0.0012 float, steel 0.008 sinks) */
const WATER = 0.003;
/** physical constants that were tuned with scripts/ (kept together for clarity) */
export const TUNE = { domF: 0.15, domFS: 0.8, domR: 0.02, slop: 0.05, domAssist: 1.0 };
const vel = (b: MBody): { x: number; y: number } => (Body as any).getVelocity(b);

export class Simulation {
  engine: Matter.Engine;
  parts: PartInstance[] = [];
  dynamic: MBody[] = [];
  fx: FxEvent[] = [];
  steps = 0;
  won = false;
  wonAt = -1;
  sparksTotal = 0;
  sparksGot = 0;
  goals: Goal[];
  gravity: number;
  air: number;
  private dwell = 0;
  /** the animal friends' brains (see core/creatures.ts) */
  critters: Critters;
  private solidsCache: { step: number; list: MBody[] } = { step: -1, list: [] };
  private bounceQueue: { body: MBody; inst: PartInstance; vin: number }[] = [];
  private lastHit = new Map<number, number>();

  constructor(spec: SimSpec) {
    this.goals = spec.goals;
    this.gravity = spec.gravity ?? 1;
    this.air = spec.air ?? 1;
    this.engine = Engine.create({
      gravity: { x: 0, y: this.gravity, scale: 0.001 },
      positionIterations: 10,
      velocityIterations: 8,
      enableSleeping: false,
    });
    this.addBounds();
    spec.parts.forEach((p, i) => this.addPart(p, i));
    this.critters = new Critters(this, this.parts.filter((p) => CREATURES.has(p.type)));
    if (this.critters.any) this.critters.init(Composite.allBodies(this.engine.world));
    this.resolveTies();
    this.resolveLinks(spec.parts);
    this.numberNets();
    this.linkGears();
    this.updateCircuit(true); // a battery already lights what it is wired to while building
    this.traceRays(false); // show where the light goes while building
    // air resistance scales with air density (vacuum = no drag at all)
    for (const b of this.dynamic) b.frictionAir *= this.air;
    Events.on(this.engine, 'beforeUpdate', () => this.beforeUpdate());
    Events.on(this.engine, 'afterUpdate', () => this.afterUpdate());
    Events.on(this.engine, 'collisionStart', (e) => this.onCollisionStart(e));
  }

  private addBounds() {
    const o = { isStatic: true, friction: 0.6, restitution: 0.2 };
    const floor = Bodies.rectangle(BOARD_W / 2, FLOOR_Y + 100, BOARD_W + 400, 200, o);
    const left = Bodies.rectangle(-50, BOARD_H / 2 - 400, 100, BOARD_H + 1200, o);
    const right = Bodies.rectangle(BOARD_W + 50, BOARD_H / 2 - 400, 100, BOARD_H + 1200, o);
    const ground: PartInstance = { id: -1, p: { t: 'wall', x: 0, y: 0 }, type: 'wall', bodies: [], main: floor, on: true, alive: true, s: {} };
    for (const b of [floor, left, right]) tag(b, ground, 'stone', 'bound');
    Composite.add(this.engine.world, [floor, left, right]);
  }

  // ---------------------------------------------------------------- parts
  addPart(p: Placement, id = this.parts.length): PartInstance {
    const a = (p.a ?? 0) * DEG;
    const inst: PartInstance = { id, p, type: p.t, bodies: [], main: undefined as unknown as MBody, on: !p.off, alive: true, s: {} };
    const add = (b: MBody, material: Material, role?: string) => {
      tag(b, inst, material, role);
      inst.bodies.push(b);
      return b;
    };
    const W = (lx: number, ly: number) => toWorld(p, lx, ly);
    const meta = CATALOG[p.t];

    switch (p.t) {
      case 'ball':
        inst.main = add(Bodies.circle(p.x, p.y, 22, { restitution: 0.5, friction: 0, frictionStatic: 0, frictionAir: 0.004, density: 0.0012 }), 'rubber');
        break;
      case 'steelball':
        inst.main = add(Bodies.circle(p.x, p.y, 20, { restitution: 0.12, friction: 0, frictionStatic: 0, frictionAir: 0.002, density: 0.008 }), 'steel');
        break;
      case 'balloon':
        inst.main = add(Bodies.circle(p.x, p.y, 25, { restitution: 0.4, friction: 0, frictionStatic: 0, frictionAir: 0.035, density: 0.0006 }), 'balloon');
        break;
      case 'crate':
        inst.main = add(Bodies.rectangle(p.x, p.y, 56, 56, { restitution: 0.05, friction: 0.3, frictionStatic: 0.3, frictionAir: 0.004, density: 0.0018, angle: a }), 'wood');
        break;
      case 'domino':
        inst.main = add(Bodies.rectangle(p.x, p.y, 14, 70, { restitution: TUNE.domR, friction: TUNE.domF, frictionStatic: TUNE.domFS, density: 0.0016, angle: a, slop: TUNE.slop }), 'wood');
        break;
      case 'plank':
        inst.main = add(Bodies.rectangle(p.x, p.y, p.w ?? 200, 18, { isStatic: true, angle: a, friction: 0.35, restitution: 0.1 }), 'wood');
        break;
      case 'wall':
        inst.main = add(Bodies.rectangle(p.x, p.y, p.w ?? 120, 40, { isStatic: true, angle: a, friction: 0.6, restitution: 0.15 }), 'stone');
        break;
      case 'seesaw': {
        const group = GROUP_SEQ.n--;
        // beam + little end lips (a compound body) so balls rest in the "cups" at each end
        const slab = Bodies.rectangle(p.x, p.y, 240, 16, {});
        const lipL = Bodies.rectangle(p.x - 116, p.y - 14, 8, 14, {});
        const lipR = Bodies.rectangle(p.x + 116, p.y - 14, 8, 14, {});
        const beam = add(Body.create({ parts: [slab, lipL, lipR], density: 0.0005, friction: 0.6, restitution: 0.05, collisionFilter: { group } }), 'wood', 'beam');
        const fulcrum = add(Bodies.fromVertices(p.x, p.y + 38, [[{ x: 0, y: 6 }, { x: 30, y: 54 }, { x: -30, y: 54 }]], { isStatic: true, collisionFilter: { group } }), 'stone', 'fulcrum');
        Body.setPosition(fulcrum, { x: p.x, y: p.y + 38 });
        // rubber stoppers limit the swing (~20°) the way the ground would
        for (const sx of [-92, 92]) add(Bodies.circle(p.x + sx, p.y + 42, 8, { isStatic: true, restitution: 0.1 }), 'rubber', 'stop');
        const pin = Constraint.create({ bodyA: beam, pointA: { x: 0, y: p.y - beam.position.y }, pointB: { x: p.x, y: p.y }, length: 0, stiffness: 1, damping: 0 });
        Composite.add(this.engine.world, pin);
        inst.main = beam;
        break;
      }
      case 'trampoline': {
        const base = add(Bodies.rectangle(W(0, 8).x, W(0, 8).y, 100, 20, { isStatic: true, angle: a, friction: 0.6 }), 'metal', 'base');
        const padP = W(0, -10);
        const pad = add(Bodies.rectangle(padP.x, padP.y, 96, 12, { isStatic: true, angle: a, restitution: 1, friction: 0.2 }), 'spring', 'pad');
        inst.main = pad;
        void base;
        break;
      }
      case 'cactus': {
        const c = W(0, 4);
        inst.main = add(Bodies.rectangle(c.x, c.y, 26, 54, { isStatic: true, angle: a, chamfer: { radius: 12 } }), 'plant');
        break;
      }
      case 'fan':
        inst.main = add(Bodies.rectangle(p.x, p.y + 6, 54, 64, { isStatic: true, angle: a, chamfer: { radius: 8 } }), 'metal');
        break;
      case 'conveyor':
        inst.main = add(Bodies.rectangle(p.x, p.y, p.w ?? 240, 26, { isStatic: true, friction: 0.9, chamfer: { radius: 12 } }), 'metal');
        break;
      case 'magnet':
        inst.main = add(Bodies.rectangle(p.x, p.y, 50, 50, { isStatic: true, angle: a }), 'metal');
        break;
      case 'button': {
        const bp = W(0, 6);
        const base = add(Bodies.rectangle(bp.x, bp.y, 72, 14, { isStatic: true, angle: a }), 'metal', 'base');
        inst.main = base;
        inst.s.press = 0;
        break;
      }
      case 'lamp':
        inst.main = add(Bodies.rectangle(p.x, p.y + 26, 34, 28, { isStatic: true }), 'metal');
        inst.on = false;
        break;
      case 'basket': {
        const o = { isStatic: true, friction: 0.4, restitution: 0.05 };
        add(Bodies.rectangle(p.x - 50, p.y, 10, 64, o), 'wood');
        add(Bodies.rectangle(p.x + 50, p.y, 10, 64, o), 'wood');
        inst.main = add(Bodies.rectangle(p.x, p.y + 27, 110, 10, o), 'wood');
        break;
      }
      case 'rope': {
        const len = p.w ?? 160;
        inst.main = add(Bodies.circle(p.x, p.y, 4, { isStatic: true, isSensor: true, collisionFilter: { mask: 0 } }), 'metal');
        const end = W(0, len);
        inst.tie = { anchors: [{ x: p.x, y: p.y }], bodies: [null], len, ends: [end] };
        break;
      }
      case 'pulley': {
        const len = p.w ?? 180;
        inst.main = add(Bodies.circle(p.x, p.y, 4, { isStatic: true, isSensor: true, collisionFilter: { mask: 0 } }), 'metal');
        inst.tie = { anchors: [{ x: p.x - 26, y: p.y }, { x: p.x + 26, y: p.y }], bodies: [null, null], len: len * 2, ends: [{ x: p.x - 26, y: p.y + len }, { x: p.x + 26, y: p.y + len }] };
        break;
      }
      case 'scissors':
        inst.main = add(Bodies.circle(p.x, p.y, 14, { isStatic: true, isSensor: true, collisionFilter: { mask: 0 } }), 'metal');
        break;
      case 'rocket':
        inst.main = add(Bodies.rectangle(p.x, p.y, 22, 60, { density: 0.0016, friction: 0.3, frictionAir: 0.01, restitution: 0.1, angle: a, chamfer: { radius: [10, 10, 2, 2] } }), 'metal');
        inst.s.fuel = 2.4 * STEPS_PER_SEC;
        inst.s.delay = inst.on ? 0.4 * STEPS_PER_SEC : 0;
        break;
      case 'feather':
        inst.main = add(Bodies.rectangle(p.x, p.y, 44, 10, { density: 0.0004, friction: 0.4, frictionAir: 0.11, restitution: 0.05, chamfer: { radius: 5 } }), 'balloon');
        break;
      case 'water': {
        const w = p.w ?? 240;
        inst.main = add(Bodies.rectangle(p.x, p.y, w, 140, { isStatic: true, isSensor: true, collisionFilter: { mask: 0 } }), 'metal');
        break;
      }
      case 'gear':
      case 'motor': {
        const r = p.t === 'motor' ? 40 : p.w ?? 50;
        const rim = Bodies.circle(p.x, p.y, r, {});
        const parts = [rim];
        // a gear carries a paddle that can hit things; the motor is just a driving gear
        if (p.t === 'gear') parts.push(Bodies.rectangle(p.x + (r + 38) / 2, p.y, r + 38, 12, {}));
        const body = add(Body.create({ parts, density: 0.002, friction: 0.4, restitution: 0.3, frictionAir: 0.02, collisionFilter: { group: GEAR_GROUP } }), 'metal', 'gear');
        const pin = Constraint.create({ bodyA: body, pointA: { x: p.x - body.position.x, y: p.y - body.position.y }, pointB: { x: p.x, y: p.y }, length: 0, stiffness: 1 });
        Composite.add(this.engine.world, pin);
        // the paddle starts where the placement says (gears are rotated by their angle, not by the menu)
        if (a) (Body as any).rotate(body, a, { x: p.x, y: p.y });
        inst.main = body;
        inst.s.r = r;
        break;
      }
      case 'wheel': {
        // a free wheel on a fixed axle: belts and cords run over it, things can turn it
        const r = p.w ?? 40;
        const body = add(Bodies.circle(p.x, p.y, r, { density: 0.002, friction: 0.9, frictionStatic: 1, restitution: 0.2, frictionAir: 0.02, collisionFilter: { group: GEAR_GROUP } }), 'wood', 'gear');
        Composite.add(this.engine.world, Constraint.create({ bodyA: body, pointA: { x: 0, y: 0 }, pointB: { x: p.x, y: p.y }, length: 0, stiffness: 1 }));
        inst.main = body;
        inst.s.r = r;
        break;
      }
      case 'generator': {
        // a rotor on a fixed axle (belts and gears turn it, things can push it) on top of a box
        const box = W(0, 30);
        add(Bodies.rectangle(box.x, box.y, 72, 44, { isStatic: true, friction: 0.5, chamfer: { radius: 8 }, collisionFilter: { group: GEAR_GROUP } }), 'metal', 'base');
        const body = add(Bodies.circle(p.x, p.y, 26, { density: 0.002, friction: 0.9, frictionStatic: 1, restitution: 0.2, frictionAir: 0.02, collisionFilter: { group: GEAR_GROUP } }), 'metal', 'gear');
        Composite.add(this.engine.world, Constraint.create({ bodyA: body, pointA: { x: 0, y: 0 }, pointB: { x: p.x, y: p.y }, length: 0, stiffness: 1 }));
        inst.main = body;
        inst.s.r = 26;
        break;
      }
      case 'windmill': {
        // a mast with a hub on top: the blades are only drawn (the wind turns them), the hub is the pulley
        const mast = W(0, 62);
        add(Bodies.rectangle(mast.x, mast.y, 16, 112, { isStatic: true, friction: 0.4, collisionFilter: { group: GEAR_GROUP } }), 'wood', 'base');
        const body = add(Bodies.circle(p.x, p.y, 16, { density: 0.002, friction: 0.6, restitution: 0.2, frictionAir: 0.03, collisionFilter: { group: GEAR_GROUP } }), 'wood', 'gear');
        Composite.add(this.engine.world, Constraint.create({ bodyA: body, pointA: { x: 0, y: 0 }, pointB: { x: p.x, y: p.y }, length: 0, stiffness: 1 }));
        inst.main = body;
        inst.s.r = 16;
        break;
      }
      case 'switch': {
        // a base with a lever: anything moving that pushes the lever closes the circuit (and it stays closed)
        const bp = W(0, 8);
        inst.main = add(Bodies.rectangle(bp.x, bp.y, 64, 12, { isStatic: true, angle: a, friction: 0.5 }), 'metal', 'base');
        inst.s.closed = 0;
        break;
      }
      case 'battery':
        inst.main = add(Bodies.rectangle(p.x, p.y, 60, 30, { isStatic: true, angle: a, friction: 0.5, chamfer: { radius: 6 } }), 'metal');
        break;
      case 'belt':
      case 'cord':
      case 'cable':
        // the link itself is not a body: a marker keeps the instance uniform
        inst.main = add(Bodies.circle(p.x, p.y, 4, { isStatic: true, isSensor: true, collisionFilter: { mask: 0 } }), 'metal');
        break;
      case 'barmagnet':
        inst.main = add(Bodies.rectangle(p.x, p.y, 64, 22, { density: 0.003, friction: 0, frictionStatic: 0, frictionAir: 0.01, restitution: 0.1, angle: a, chamfer: { radius: 6 } }), 'metal');
        break;
      case 'flashlight':
        inst.main = add(Bodies.rectangle(p.x, p.y, 56, 30, { isStatic: true, angle: a, chamfer: { radius: 6 } }), 'metal', 'flashlight');
        break;
      case 'mirror':
        inst.main = add(Bodies.rectangle(p.x, p.y, 100, 8, { isStatic: true, angle: a, friction: 0.3 }), 'metal', 'mirror');
        break;
      case 'solar':
        inst.main = add(Bodies.rectangle(p.x, p.y, 72, 20, { isStatic: true, angle: a }), 'metal', 'solar');
        break;
      case 'puppy':
        // a rounded body that stays upright (see core/creatures.ts for his brain)
        inst.main = add(Bodies.rectangle(p.x, p.y, PUPPY.hw * 2, PUPPY.hh * 2, { density: 0.002, friction: 0, frictionStatic: 0, frictionAir: 0.01, restitution: 0.05, chamfer: { radius: 5 } }), 'fur', 'critter');
        break;
      case 'bone':
        inst.main = add(Bodies.rectangle(p.x, p.y, 44, 14, { density: 0.0012, friction: 0.5, frictionAir: 0.006, restitution: 0.1, angle: a, chamfer: { radius: 6 } }), 'wood');
        break;
      case 'bird':
        inst.main = add(Bodies.circle(p.x, p.y, BIRD.r, { density: 0.0009, friction: 0, frictionStatic: 0, frictionAir: 0.02, restitution: 0.2 }), 'fur', 'critter');
        break;
      case 'hamster': {
        // a running wheel on a fixed axle (part of the rotation network) on a little stand
        const base = W(0, 62);
        add(Bodies.rectangle(base.x, base.y, 84, 14, { isStatic: true, friction: 0.5, chamfer: { radius: 5 }, collisionFilter: { group: GEAR_GROUP } }), 'metal', 'base');
        const body = add(Bodies.circle(p.x, p.y, HAMSTER.r, { density: 0.002, friction: 0.9, frictionStatic: 1, restitution: 0.2, frictionAir: 0.02, collisionFilter: { group: GEAR_GROUP } }), 'metal', 'gear');
        Composite.add(this.engine.world, Constraint.create({ bodyA: body, pointA: { x: 0, y: 0 }, pointB: { x: p.x, y: p.y }, length: 0, stiffness: 1 }));
        inst.main = body;
        inst.s.r = HAMSTER.r;
        break;
      }
      case 'spark':
        inst.main = add(Bodies.circle(p.x, p.y, 17, { isStatic: true, isSensor: true }), 'metal');
        this.sparksTotal++;
        break;
    }
    if (meta.dynamic) this.dynamic.push(inst.main);
    Composite.add(this.engine.world, inst.bodies);
    this.parts.push(inst);
    return inst;
  }

  /** Hook each rope end to the dynamic object it touches when the level starts. */
  private resolveTies() {
    for (const inst of this.parts) {
      const t = inst.tie;
      if (!t || inst.type === 'cord') continue;
      t.ends.forEach((e, i) => {
        let best: MBody | null = null, bd = 40;
        for (const b of this.dynamic) {
          const d = Math.hypot(b.position.x - e.x, b.position.y - e.y);
          if (d < bd) { bd = d; best = b; }
        }
        t.bodies[i] = best;
      });
    }
  }

  /** belt edges between rotating parts: same direction, speed ratio by radius */
  private belts: { a: PartInstance; b: PartInstance; ra: number; rb: number; inst: PartInstance }[] = [];

  /** Hooks belts and cords to the parts under their ends. */
  private resolveLinks(placements: Placement[]) {
    const byP = new Map(this.parts.map((i) => [i.p, i] as const));
    for (const inst of this.parts) {
      if (!CATALOG[inst.type].link) continue;
      const r = linkProblem(inst.p, placements) === null ? resolveLink(inst.p, placements) : null;
      const A = r && byP.get(r.a), B = r && byP.get(r.b), W = r?.via ? byP.get(r.via) : undefined;
      if (!r || !A || !B || (r.via && !W)) continue;
      const pts = linkPoints(inst.p);
      const p0 = pts[0], p1 = pts[pts.length - 1];
      if (inst.type === 'cable') {
        inst.link = { a: A, b: B };
        A.s.wired = 1; B.s.wired = 1;
        this.wires.push({ inst, a: A, b: B });
        continue;
      }
      if (inst.type === 'belt') {
        const wa = beltWheel(A.p, p0), wb = beltWheel(B.p, p1);
        inst.link = { a: A, b: B, wa, wb };
        for (const X of [A, B]) if (X.type === 'conveyor' || X.type === 'fan') X.s.belted = 1;
        this.belts.push({ a: A, b: B, ra: wa.r, rb: wb.r, inst });
        continue;
      }
      // cord: a moving body is held by its centre, a structure by the spot it was tied to
      const dyn = (X: PartInstance) => CATALOG[X.type].dynamic;
      const fixed = [dyn(A) ? null : { ...p0 }, dyn(B) ? null : { ...p1 }];
      const ends = [A, B];
      const link: LinkState = { a: A, b: B, via: W, fixed };
      inst.link = link;
      const pos = (i: number) => fixed[i] ?? ends[i].main.position;
      if (W) {
        // over a wheel: each side leaves the wheel at its rim, like a pulley
        const c = W.main.position, rad = W.s.r;
        let s0 = Math.sign(pos(0).x - c.x) || -1, s1 = Math.sign(pos(1).x - c.x) || 1;
        if (s0 === s1) { if (pos(0).x <= pos(1).x) { s0 = -1; s1 = 1; } else { s0 = 1; s1 = -1; } }
        const rim = [{ x: c.x + s0 * rad, y: c.y }, { x: c.x + s1 * rad, y: c.y }];
        link.rim = rim;
        const items = [0, 1].filter((i) => !fixed[i]);
        inst.tie = {
          anchors: items.map((i) => rim[i]),
          bodies: items.map((i) => ends[i].main),
          len: items.reduce((acc, i) => acc + Math.hypot(pos(i).x - rim[i].x, pos(i).y - rim[i].y), 0),
          ends: items.map((i) => ({ ...pos(i) })),
          gap: 4,
        };
      } else if (!fixed[0] && !fixed[1]) {
        inst.tie = { anchors: [], bodies: [A.main, B.main], len: Math.hypot(A.main.position.x - B.main.position.x, A.main.position.y - B.main.position.y), ends: [], pair: true };
      } else {
        const i = fixed[0] ? 1 : 0, f = fixed[1 - i]!;
        inst.tie = { anchors: [f], bodies: [ends[i].main], len: Math.hypot(pos(i).x - f.x, pos(i).y - f.y), ends: [{ ...pos(i) }], gap: 4 };
      }
    }
  }

  /** numbers each separate cable network (its parts get the same s.net) */
  private numberNets() {
    let n = 0;
    const adj = new Map<PartInstance, PartInstance[]>();
    for (const w of this.wires) { for (const [x, o] of [[w.a, w.b], [w.b, w.a]]) { if (!adj.has(x)) adj.set(x, []); adj.get(x)!.push(o); } }
    for (const start of adj.keys()) {
      if (start.s.net !== undefined) continue;
      const stack = [start];
      start.s.net = n;
      while (stack.length) for (const o of adj.get(stack.pop()!) ?? []) if (o.s.net === undefined) { o.s.net = n; stack.push(o); }
      n++;
    }
  }

  /** a cord tied straight between two moving bodies: it pulls them together, never pushes */
  private solvePair(t: Tie) {
    const [A, B] = t.bodies;
    if (!A || !B || !extraOf(A)?.inst.alive || !extraOf(B)?.inst.alive) return;
    const dx = B.position.x - A.position.x, dy = B.position.y - A.position.y;
    const d = Math.hypot(dx, dy) || 1;
    const C = d - t.len;
    if (C <= 0) return;
    const ux = dx / d, uy = dy / d, wA = 1 / A.mass, wB = 1 / B.mass, W = wA + wB;
    Body.setPosition(A, { x: A.position.x + ux * C * wA / W, y: A.position.y + uy * C * wA / W });
    Body.setPosition(B, { x: B.position.x - ux * C * wB / W, y: B.position.y - uy * C * wB / W });
    const rel = (B.velocity.x - A.velocity.x) * ux + (B.velocity.y - A.velocity.y) * uy;
    if (rel > 0) {
      const lam = rel / W;
      Body.setVelocity(A, { x: A.velocity.x + ux * lam * wA, y: A.velocity.y + uy * lam * wA });
      Body.setVelocity(B, { x: B.velocity.x - ux * lam * wB, y: B.velocity.y - uy * lam * wB });
    }
  }

  /** a cord running over a free wheel turns it as it slides */
  private spinUnderCord(inst: PartInstance) {
    const l = inst.link, t = inst.tie;
    if (!l?.via || !l.rim || !t || this.gearLinks.get(l.via)?.length) return;
    const c = l.via.main.position;
    let w = 0;
    t.bodies.forEach((b, k) => {
      if (!b) return;
      const a = t.anchors[k];
      const dx = b.position.x - a.x, dy = b.position.y - a.y, d = Math.hypot(dx, dy) || 1;
      const v = vel(b), grow = (v.x * dx + v.y * dy) / d;
      // the strand on the right getting longer means the cord slides clockwise
      w += (a.x >= c.x ? 1 : -1) * grow / l.via!.s.r;
    });
    Body.setAngularVelocity(l.via.main, w / Math.max(1, t.bodies.length));
  }

  /**
   * Inextensible rope constraint shared by ropes (1 body) and pulleys (2 bodies):
   * the sum of the rope segments can't exceed the rope length. Slack ropes don't push.
   */
  private solveTie(t: Tie) {
    if (t.pair) return this.solvePair(t);
    const items: { b: MBody; a: { x: number; y: number }; w: number }[] = [];
    let fixedLen = 0;
    t.bodies.forEach((b, i) => {
      if (b && extraOf(b)?.inst.alive) items.push({ b, a: t.anchors[i], w: 1 / b.mass });
      else if (t.bodies.length > 1) fixedLen += 22; // a free pulley end rides up to the wheel
    });
    if (!items.length) return;
    const L = t.len - fixedLen;
    for (let it = 0; it < 2; it++) {
      let sum = 0;
      const u = items.map(({ b, a }) => {
        const dx = b.position.x - a.x, dy = b.position.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        sum += d;
        return { x: dx / d, y: dy / d };
      });
      // nothing can be pulled up into the wheel / nail
      items.forEach(({ b, a }, k) => {
        const d = Math.hypot(b.position.x - a.x, b.position.y - a.y);
        const min = (t.gap ?? 30) + Math.max(b.bounds.max.y - b.bounds.min.y, 20) / 2;
        if (d < min) {
          Body.setPosition(b, { x: a.x + u[k].x * min, y: a.y + u[k].y * min });
          const vin = b.velocity.x * u[k].x + b.velocity.y * u[k].y;
          if (vin < 0) Body.setVelocity(b, { x: b.velocity.x - u[k].x * vin, y: b.velocity.y - u[k].y * vin });
          sum += min - d;
          if (items.length > 1) { // the other side stops too
            const o = items[1 - k].b, uo = u[1 - k];
            const vo = o.velocity.x * uo.x + o.velocity.y * uo.y;
            if (vo > 0) Body.setVelocity(o, { x: o.velocity.x - uo.x * vo, y: o.velocity.y - uo.y * vo });
          }
        }
      });
      const C = sum - L;
      if (C <= 0) return;
      const W = items.reduce((acc, i) => acc + i.w, 0);
      items.forEach(({ b, w }, k) => Body.setPosition(b, { x: b.position.x - u[k].x * C * w / W, y: b.position.y - u[k].y * C * w / W }));
      const rate = items.reduce((acc, { b }, k) => acc + b.velocity.x * u[k].x + b.velocity.y * u[k].y, 0);
      if (rate > 0) {
        const lam = rate / W;
        items.forEach(({ b, w }, k) => Body.setVelocity(b, { x: b.velocity.x - u[k].x * lam * w, y: b.velocity.y - u[k].y * lam * w }));
      }
    }
  }

  // ---------------------------------------------------------------- loop
  step() {
    Engine.update(this.engine, STEP_MS);
    this.steps++;
  }

  get time() { return this.steps / STEPS_PER_SEC; }

  private alive(type?: PartType) {
    return this.parts.filter((p) => p.alive && (!type || p.type === type));
  }

  /** every solid (non-sensor) body this step, for the animals' "is there floor under my feet?" */
  solids(): MBody[] {
    if (this.solidsCache.step !== this.steps) this.solidsCache = { step: this.steps, list: Composite.allBodies(this.engine.world).filter((b) => !b.isSensor) };
    return this.solidsCache.list;
  }
  isCreatureBody(b: MBody) { return extraOf(b)?.role === 'critter'; }
  typeOf(b: MBody) { return extraOf(b)?.inst.type; }

  /** something loud happened here: a sleeping hamster nearby wakes up and runs */
  loud(x: number, y: number) {
    for (const h of this.parts) if (h.type === 'hamster' && h.alive && Math.hypot(h.p.x - x, h.p.y - y) < HAMSTER.hear) this.critters.startle(h);
  }

  /** forces are expressed as accelerations in "g" units so they match gravity integration */
  push(b: MBody, ax: number, ay: number) {
    const s = this.engine.gravity.scale * b.mass;
    b.force.x += ax * s;
    b.force.y += ay * s;
  }

  private beforeUpdate() {
    const dyn = this.dynamic.filter((b) => (extraOf(b)?.inst.alive));
    const mills = this.parts.filter((p) => p.type === 'windmill');
    for (const m of mills) { m.s.wind = 0; m.s.windNet = -1; }
    if (this.critters.any) this.critters.before();
    for (const inst of this.parts) {
      if (!inst.alive) continue;
      switch (inst.type) {
        case 'domino': {
          // Matter's rigid stacking eats the energy of leaning dominoes; once a domino is
          // clearly tipping, help it finish falling the way a real one would.
          const b = inst.main;
          const ang = Math.atan2(Math.sin(b.angle), Math.cos(b.angle));
          const tilt = Math.abs(ang);
          if (tilt > 10 * DEG && tilt < 80 * DEG) {
            b.torque += Math.sign(ang) * TUNE.domAssist * b.mass * this.engine.gravity.scale * this.gravity * 35;
          }
          break;
        }
        case 'balloon': {
          // buoyancy: net upward acceleration, slightly more than gravity
          // buoyancy needs air: in a vacuum a balloon simply falls
          this.push(inst.main, 0, -this.gravity * 1.55 * this.air);
          break;
        }
        case 'fan': {
          // a fan with a belt has no motor of its own: it blows only while the belt turns it
          const pw = inst.s.belted ? Math.min(1.3, (Math.abs(inst.s.w ?? 0) * 12) / 2.8) : inst.on ? 1 : 0;
          if (pw < 0.05) break;
          inst.s.spin = (inst.s.spin ?? 0) + 0.5 * pw;
          const range = 420;
          for (const b of dyn) {
            const l = toLocal(inst.p, b.position.x, b.position.y);
            if (l.x < 30 || l.x > range || Math.abs(l.y) > 60) continue;
            const fall = 1 - (l.x / range) * 0.55;
            // same wind force for everyone: light objects accelerate more (F = m·a)
            const r = Math.max(b.bounds.max.x - b.bounds.min.x, b.bounds.max.y - b.bounds.min.y) / 2;
            const force = 0.066 * r * fall * this.engine.gravity.scale * this.air * pw;
            const dir = toWorld({ ...inst.p, x: 0, y: 0 }, 1, 0);
            b.force.x += dir.x * force;
            b.force.y += dir.y * force;
            // a bird in the wind gets scared (see core/creatures.ts)
            const ex = extraOf(b);
            if (ex?.inst.type === 'bird') ex.inst.s.windAt = this.steps;
          }
          // the wind turns windmills in front of the fan (their blades are big: a wider cone)
          for (const m of mills) {
            const l = toLocal(inst.p, m.p.x, m.p.y);
            if (l.x < 30 || l.x > range || Math.abs(l.y) > 80) continue;
            const strength = pw * (1 - (l.x / range) * 0.55);
            if (strength <= m.s.wind) continue;
            m.s.wind = strength;
            // wind blowing to the right turns the blades clockwise
            const dir = toWorld({ ...inst.p, x: 0, y: 0 }, 1, 0);
            m.s.windDir = dir.x >= -0.01 ? 1 : -1;
            // which circuit the fan runs on, if any (see driveGears: no free energy)
            m.s.windNet = inst.s.wired ? inst.s.net : -1;
          }
          break;
        }
        case 'rocket': {
          if (!inst.on || inst.s.fuel <= 0) break;
          if (inst.s.delay > 0) { inst.s.delay--; break; }
          if (!inst.s.lit) { inst.s.lit = 1; this.fx.push({ kind: 'launch', x: inst.main.position.x, y: inst.main.position.y }); this.loud(inst.main.position.x, inst.main.position.y); }
          inst.s.fuel--;
          // thrust along the rocket's nose: gas goes back, rocket goes forward (Newton's third law)
          const b = inst.main;
          const nx = Math.sin(b.angle), ny = -Math.cos(b.angle);
          this.push(b, nx * 2.4, ny * 2.4);
          if (this.steps % 3 === 0) this.fx.push({ kind: 'flame', x: b.position.x - nx * 34, y: b.position.y - ny * 34 });
          break;
        }
        case 'feather': {
          // air makes a feather flutter and drift; in a vacuum it drops like a stone
          if (this.air <= 0) break;
          const b = inst.main;
          const t = this.steps / STEPS_PER_SEC;
          this.push(b, Math.sin(t * 3.1 + inst.id) * 0.35 * this.air, 0);
          b.torque += Math.sin(t * 2.3 + inst.id) * 0.00002 * this.air;
          break;
        }
        case 'water': {
          const w = inst.p.w ?? 240, top = inst.p.y - 70, bot = inst.p.y + 70;
          for (const b of dyn) {
            if (Math.abs(b.position.x - inst.p.x) > w / 2 || b.position.y > bot + 20 || b.bounds.max.y < top) continue;
            const hgt = Math.max(1, b.bounds.max.y - b.bounds.min.y);
            const frac = Math.max(0, Math.min(1, (b.bounds.max.y - top) / hgt));
            if (!(b.plugin as any).wet && frac > 0.2) { (b.plugin as any).wet = 1; this.fx.push({ kind: 'splash', x: b.position.x, y: top }); }
            // Archimedes: the water pushes up with the weight of the water moved aside
            this.push(b, 0, -this.gravity * (WATER / b.density) * frac);
            if (frac > 0) Body.setVelocity(b, { x: b.velocity.x * (1 - 0.03 * frac), y: b.velocity.y * (1 - 0.05 * frac) });
          }
          break;
        }
        case 'magnet': {
          if (!inst.on) break;
          // bar magnets: like poles repel, opposite poles attract (force applied at each pole)
          const pole = inst.p.f ? -1 : 1;
          for (const b of dyn) {
            if (extraOf(b)?.inst.type !== 'barmagnet') continue;
            const bm = extraOf(b)!.inst;
            // net force of both poles applied at the centre: the bar slides instead of tipping over
            let fx = 0, fy = 0;
            for (const [lx, sign] of [[24, bm.p.f ? -1 : 1], [-24, bm.p.f ? 1 : -1]] as const) {
              const ex = b.position.x + Math.cos(b.angle) * lx, ey = b.position.y + Math.sin(b.angle) * lx;
              const dx = inst.main.position.x - ex, dy = inst.main.position.y - ey;
              const d = Math.max(30, Math.hypot(dx, dy));
              if (d > 360) continue;
              const g = Math.min(4, 30000 / (d * d)) * (sign === pole ? -1 : 1);
              const f = g * b.mass * this.engine.gravity.scale;
              fx += (dx / d) * f; fy += (dy / d) * f;
            }
            b.force.x += fx; b.force.y += fy;
          }
          for (const b of dyn) {
            if (extraOf(b)?.inst.type !== 'steelball') continue;
            const dx = inst.main.position.x - b.position.x;
            const dy = inst.main.position.y - b.position.y;
            const d = Math.hypot(dx, dy);
            if (d > 340 || d < 1) continue;
            const g = Math.min(2.6, 9000 / (d * d));
            this.push(b, (dx / d) * g, (dy / d) * g);
          }
          break;
        }
      }
    }
  }

  private afterUpdate() {
    const dyn = this.dynamic.filter((b) => extraOf(b)?.inst.alive);
    for (const inst of this.parts) {
      if (!inst.alive) continue;
      switch (inst.type) {
        case 'ball':
        case 'steelball': {
          // Matter's polygon circles lose far too much energy when they roll, so balls
          // are nearly frictionless in the solver and we derive the visible spin here.
          const r = inst.type === 'ball' ? 22 : 20;
          inst.s.rot = (inst.s.rot ?? 0) + inst.main.velocity.x / r / 2;
          break;
        }
        case 'conveyor': {
          // a conveyor with a belt runs only while the belt turns its roller (at the belt's speed)
          const belted = !!inst.s.belted;
          if (!belted && !inst.on) break;
          const target = belted ? Math.max(-7, Math.min(7, (inst.s.w ?? 0) * 13 * 1.15)) : (inst.p.f ? -1 : 1) * 3.2;
          if (Math.abs(target) < 0.05) break;
          inst.s.roll = (inst.s.roll ?? 0) + (belted ? (target / 3.2) * (inst.p.f ? -1 : 1) : inst.p.f ? -1 : 1);
          const w = inst.p.w ?? 240;
          for (const b of dyn) {
            const lx = b.position.x - inst.p.x;
            if (Math.abs(lx) > w / 2 + 6) continue;
            const bottom = b.bounds.max.y;
            const top = inst.p.y - 13;
            if (bottom < top - 6 || bottom > top + 8 || b.position.y > top) continue;
            const vx = b.velocity.x + (target - b.velocity.x) * 0.12;
            Body.setVelocity(b, { x: vx, y: b.velocity.y });
          }
          break;
        }
        case 'button': {
          const zp = toWorld(inst.p, 0, -6);
          const zone = Bodies.rectangle(zp.x, zp.y, 60, 14, { angle: (inst.p.a ?? 0) * DEG });
          const hits = Query.collides(zone, dyn).length > 0;
          if (hits && !inst.s.press) {
            inst.s.press = 1;
            this.fx.push({ kind: 'press', x: inst.p.x, y: inst.p.y });
            this.activateDevices();
          }
          break;
        }
        case 'switch': {
          if (inst.s.closed) break;
          const zp = toWorld(inst.p, 0, -18);
          const zone = Bodies.rectangle(zp.x, zp.y, 50, 36, { angle: (inst.p.a ?? 0) * DEG });
          if (Query.collides(zone, dyn).length > 0) {
            inst.s.closed = 1;
            this.fx.push({ kind: 'press', x: inst.p.x, y: inst.p.y });
          }
          break;
        }
        case 'spark': {
          if (Query.collides(inst.main, dyn).length > 0) {
            inst.alive = false;
            this.sparksGot++;
            Composite.remove(this.engine.world, inst.main);
            this.fx.push({ kind: 'spark', x: inst.p.x, y: inst.p.y });
          }
          break;
        }
        case 'balloon': {
          // pop on cactus contact
          const near = Query.collides(inst.main, this.alive('cactus').map((c) => c.main));
          if (near.length) this.pop(inst);
          else if (inst.main.position.y < -300) { inst.alive = false; Composite.remove(this.engine.world, inst.main); }
          break;
        }
      }
    }
    this.driveGears();
    this.updateCircuit();
    if (this.steps % 2 === 0) this.traceRays(true);
    // ropes & pulleys, then scissors cut any rope segment touching their blades
    for (const inst of this.parts) if (inst.alive && inst.tie) { this.solveTie(inst.tie); if (inst.type === 'cord') this.spinUnderCord(inst); }
    for (const sc of this.parts) {
      if (sc.type !== 'scissors' || !sc.alive) continue;
      const blade = toWorld(sc.p, 8, 0);
      for (const r of this.parts) {
        if (!r.alive || !r.tie) continue;
        if (r.tie.pair) {
          const [A, B] = r.tie.bodies;
          if (A && B && segDist(blade, A.position, B.position) < 14) {
            r.alive = false;
            this.fx.push({ kind: 'snip', x: blade.x, y: blade.y });
          }
          continue;
        }
        r.tie.anchors.forEach((a, i) => {
          const b = r.tie!.bodies[i];
          if (!b) return;
          if (segDist(blade, a, b.position) < 14) {
            r.tie!.bodies[i] = null;
            if (r.type === 'rope' || r.type === 'cord') r.alive = false;
            this.fx.push({ kind: 'snip', x: blade.x, y: blade.y });
          }
        });
      }
    }

    // trampoline boost (post-solve so the resolver doesn't eat it)
    for (const { body, inst, vin } of this.bounceQueue) {
      const n = toWorld({ ...inst.p, x: 0, y: 0, f: false }, 0, -1);
      const vn = body.velocity.x * n.x + body.velocity.y * n.y;
      // a trampoline gives back a bit more than it receives, with a minimum kick
      const want = Math.min(26, Math.max(vn, vin * 1.2, 11));
      if (want > vn) Body.setVelocity(body, { x: body.velocity.x + n.x * (want - vn), y: body.velocity.y + n.y * (want - vn) });
      inst.s.squash = 1;
    }
    this.bounceQueue.length = 0;
    for (const inst of this.parts) if (inst.s.squash) inst.s.squash *= 0.9;

    this.checkGoals();
  }

  private pop(inst: PartInstance) {
    inst.alive = false;
    inst.s.popped = 1;
    Composite.remove(this.engine.world, inst.main);
    this.fx.push({ kind: 'pop', x: inst.main.position.x, y: inst.main.position.y });
    this.loud(inst.main.position.x, inst.main.position.y);
  }

  // ---------------------------------------------------------------- gears
  /** who turns whom: meshing gears (k < 0, opposite direction) and belts (k > 0, same direction) */
  private gearLinks = new Map<PartInstance, PartInstance[]>();
  private drive = new Map<PartInstance, { o: PartInstance; k: number }[]>();
  private linkGears() {
    const gears = this.parts.filter((p) => this.isBody(p));
    for (const g of gears) {
      const mesh = gears.filter((o) => o !== g && Math.abs(Math.hypot(o.p.x - g.p.x, o.p.y - g.p.y) - (o.s.r + g.s.r)) <= 14);
      this.gearLinks.set(g, mesh);
      this.drive.set(g, mesh.map((o) => ({ o, k: -g.s.r / o.s.r })));
    }
    // a belt keeps the direction; the rim speed is shared, so a bigger wheel turns slower
    for (const b of this.belts) {
      const add = (x: PartInstance, o: PartInstance, k: number) => { if (!this.drive.has(x)) this.drive.set(x, []); this.drive.get(x)!.push({ o, k }); };
      add(b.a, b.b, b.ra / b.rb);
      add(b.b, b.a, b.rb / b.ra);
    }
  }
  private isBody(g: PartInstance) { return g.type === 'gear' || g.type === 'motor' || g.type === 'wheel' || g.type === 'generator' || g.type === 'windmill' || g.type === 'hamster'; }
  /** free-turning rotors: things (and belts) can turn them, and they keep turning by themselves */
  private isFree(g: PartInstance) { return g.type === 'wheel' || g.type === 'generator' || g.type === 'windmill' || g.type === 'hamster'; }
  private spinOf(g: PartInstance) { return this.isBody(g) ? Body.getAngularVelocity(g.main) : g.s.w ?? 0; }
  private setSpin(g: PartInstance, w: number) {
    if (this.isBody(g)) Body.setAngularVelocity(g.main, w);
    else g.s.w = w;
  }
  /** a running motor turns every gear it touches, alternating direction, slower for bigger gears */
  private driveGears() {
    for (const b of this.belts) { if (!this.isBody(b.a)) b.a.s.w = 0; if (!this.isBody(b.b)) b.b.s.w = 0; }
    const seen = new Set<PartInstance>();
    // No free energy: a generator turned (through belts and gears) by a motor or fan that runs
    // on the generator's own circuit makes no electricity. byNet = the circuit of whatever drives it.
    for (const g of this.parts) if (g.type === 'generator') g.s.byNet = -1;
    const spread = (m: PartInstance, w0: number, net: number) => {
      const queue: [PartInstance, number][] = [[m, w0]];
      while (queue.length) {
        const [g, w] = queue.shift()!;
        if (seen.has(g)) continue;
        seen.add(g);
        this.setSpin(g, w);
        if (g.type === 'generator') g.s.byNet = net;
        for (const { o, k } of this.drive.get(g) ?? []) if (!seen.has(o)) queue.push([o, w * k]);
      }
    };
    for (const m of this.parts) {
      if (m.type !== 'motor' || !m.on) continue;
      spread(m, (m.p.f ? -1 : 1) * 0.07, m.s.wired ? m.s.net : -1);
    }
    // wind turns a windmill (and whatever its belt or gears drive) at a speed set by the wind
    for (const m of this.parts) {
      if (m.type !== 'windmill' || !(m.s.wind > 0.05) || seen.has(m)) continue;
      spread(m, (m.s.windDir ?? 1) * 0.06 * Math.min(1, m.s.wind), m.s.windNet ?? -1);
    }
    // a running hamster drives his wheel (and whatever its belt or gears turn) like a little motor
    for (const h of this.parts) {
      if (h.type !== 'hamster' || !h.alive) continue;
      const w = this.critters.hamsterSpin(h);
      if (w === 0 || seen.has(h)) continue;
      spread(h, w, -1);
    }
    // Trains with belts or wheels and no motor: they turn together, sharing the spin that
    // whatever pushed them gave (angular momentum spreads over the whole train).
    for (const g of this.drive.keys()) {
      if (seen.has(g) || (!this.isFree(g) && !this.belts.some((b) => b.a === g || b.b === g))) continue;
      const train: [PartInstance, number][] = [];
      const queue: [PartInstance, number][] = [[g, 1]];
      while (queue.length) {
        const [n, k] = queue.shift()!;
        if (seen.has(n)) continue;
        seen.add(n);
        train.push([n, k]);
        for (const { o, k: kk } of this.drive.get(n) ?? []) if (!seen.has(o)) queue.push([o, k * kk]);
      }
      let num = 0, den = 0;
      for (const [n, k] of train) if (this.isBody(n)) { num += n.main.inertia * k * this.spinOf(n); den += n.main.inertia * k * k; }
      const w0 = den > 0 ? num / den : 0;
      for (const [n, k] of train) this.setSpin(n, w0 * k);
    }
    // belt travel (for the moving dashes): rim speed of the first wheel
    for (const b of this.belts) b.inst.s.travel = (b.inst.s.travel ?? 0) + this.spinOf(b.a) * b.ra;
  }

  // ---------------------------------------------------------------- light
  /** light beams: straight lines that bounce off mirrors; a solar panel hit switches devices on */
  rays: { x: number; y: number }[][] = [];
  private traceRays(live: boolean) {
    this.rays = [];
    // a wired solar panel only gives current while a beam is on it right now
    if (live) for (const s of this.parts) if (s.type === 'solar' && s.s.wired) s.s.lit = 0;
    const bodies = Composite.allBodies(this.engine.world).filter((b) => !b.isSensor);
    for (const fl of this.parts) {
      if (fl.type !== 'flashlight' || !fl.on) continue;
      const ang = fl.main.angle;
      let o = { x: fl.main.position.x + Math.cos(ang) * 30, y: fl.main.position.y + Math.sin(ang) * 30 };
      let d = { x: Math.cos(ang), y: Math.sin(ang) };
      const pts = [o];
      for (let bounce = 0; bounce < 8; bounce++) {
        let best = 2400, hit: { b: MBody; n: { x: number; y: number } } | null = null;
        for (const b of bodies) {
          if (b === fl.main) continue;
          for (const part of b.parts.length > 1 ? b.parts.slice(1) : b.parts) {
            const vs = part.vertices;
            for (let i = 0; i < vs.length; i++) {
              const a1 = vs[i], a2 = vs[(i + 1) % vs.length];
              const t = raySeg(o, d, a1, a2);
              if (t !== null && t > 0.5 && t < best) {
                best = t;
                const ex = a2.x - a1.x, ey = a2.y - a1.y, len = Math.hypot(ex, ey) || 1;
                hit = { b, n: { x: -ey / len, y: ex / len } };
              }
            }
          }
        }
        const end = { x: o.x + d.x * best, y: o.y + d.y * best };
        pts.push(end);
        if (!hit) break;
        const ex = extraOf(hit.b);
        if (ex?.role === 'mirror') {
          const dot = d.x * hit.n.x + d.y * hit.n.y;
          d = { x: d.x - 2 * dot * hit.n.x, y: d.y - 2 * dot * hit.n.y };
          o = { x: end.x + d.x * 0.6, y: end.y + d.y * 0.6 };
          continue;
        }
        // a flashlight beam in his eyes wakes the hamster up
        if (ex?.inst.type === 'hamster' && live) this.critters.startle(ex.inst);
        if (ex?.role === 'solar' && live && ex.inst.s.wired) ex.inst.s.lit = 1;
        else if (ex?.role === 'solar' && live && !ex.inst.s.lit) {
          ex.inst.s.lit = 1;
          this.fx.push({ kind: 'switch', x: end.x, y: end.y });
          this.activateDevices();
        }
        break;
      }
      this.rays.push(pts);
    }
  }

  // ---------------------------------------------------------------- electricity
  /** cables between electric parts (the circuit graph) */
  private wires: Wire[] = [];

  /** is this source making electricity right now? */
  sourceOn(n: PartInstance) {
    if (!n.alive) return false;
    switch (n.type) {
      case 'battery': return true;
      case 'generator': return Math.abs(Body.getAngularVelocity(n.main)) > 0.01 && !(n.s.byNet >= 0 && n.s.byNet === n.s.net);
      case 'solar': return !!n.s.lit;
      default: return false;
    }
  }

  /**
   * Current flows from every working source along the cables. Devices pass it on (so they
   * can be chained); an open switch stops it. Wired devices run only while powered.
   * See the rules in core/links.ts.
   */
  private updateCircuit(quiet = false) {
    for (const g of this.parts) if (g.type === 'generator') g.s.gen = this.sourceOn(g) ? 1 : 0;
    if (!this.wires.length) return;
    const adj = new Map<PartInstance, { o: PartInstance; w: Wire }[]>();
    const edge = (x: PartInstance, o: PartInstance, w: Wire) => { if (!adj.has(x)) adj.set(x, []); adj.get(x)!.push({ o, w }); };
    for (const w of this.wires) { w.inst.s.live = 0; if (w.inst.alive) { edge(w.a, w.b, w); edge(w.b, w.a, w); } }
    const live = new Set<PartInstance>();
    const queue: PartInstance[] = [];
    for (const n of adj.keys()) if (this.sourceOn(n)) { live.add(n); queue.push(n); }
    const conducts = (n: PartInstance) => n.alive && (n.type !== 'switch' || !!n.s.closed);
    while (queue.length) {
      const n = queue.shift()!;
      if (!conducts(n)) continue;
      for (const { o, w } of adj.get(n) ?? []) {
        if (!w.inst.s.live) { w.inst.s.live = 1; w.inst.s.flow = w.a === n ? 1 : -1; }
        if (live.has(o)) continue;
        live.add(o);
        queue.push(o);
      }
    }
    for (const n of adj.keys()) {
      n.s.power = live.has(n) ? 1 : 0;
      if (!POWERED_DEVICES.has(n.type)) continue;
      const on = live.has(n);
      if (on && !n.on && !quiet) this.fx.push({ kind: 'switch', x: n.p.x, y: n.p.y });
      n.on = on;
    }
  }

  /** buttons and unwired solar panels switch on every device that is off, except wired ones */
  activateDevices() {
    for (const d of this.parts) {
      if (d.s.wired) continue; // a device with a cable listens only to its circuit
      if (d.type === 'lamp' || ((CATALOG[d.type].switchable) && !d.on)) {
        if (!d.on) {
          d.on = true;
          this.fx.push({ kind: 'switch', x: d.p.x, y: d.p.y });
        }
      }
    }
  }

  private onCollisionStart(e: Matter.IEventCollision<Matter.Engine>) {
    for (const pair of e.pairs) {
      const A = extraOf(pair.bodyA), B = extraOf(pair.bodyB);
      if (!A || !B) continue;
      // at collisionStart Matter's body.velocity is per-substep; normalise it
      const va = vel(pair.bodyA), vb = vel(pair.bodyB);
      const rel = Math.hypot(va.x - vb.x, va.y - vb.y);
      for (const [X, Y, body] of [[A, B, pair.bodyB], [B, A, pair.bodyA]] as const) {
        if (X.inst.type === 'trampoline' && X.role === 'pad' && CATALOG[Y.inst.type].dynamic) {
          const b = body.parent ?? body;
          const n = toWorld({ ...X.inst.p, x: 0, y: 0, f: false }, 0, -1);
          const v = vel(b);
          const vin = -(v.x * n.x + v.y * n.y);
          if (vin > 0.5) this.bounceQueue.push({ body: b, inst: X.inst, vin });
          this.fx.push({ kind: 'boing', x: body.position.x, y: body.position.y, power: rel });
        }
      }
      // animals: a cactus scares them (never hurts them); something landing on the wheel wakes the hamster
      for (const [X, Y] of [[A, B], [B, A]] as const) {
        if ((X.inst.type === 'puppy' || X.inst.type === 'bird') && Y.inst.type === 'cactus') this.critters.scare(X.inst, Y.inst.main.position);
        if (X.inst.type === 'hamster' && X.role === 'gear' && CATALOG[Y.inst.type].dynamic && rel > 1.5) this.critters.startle(X.inst);
      }
      if (rel > 2.2) {
        const mover = CATALOG[A.inst.type].dynamic ? A : B;
        const key = mover.inst.id;
        const last = this.lastHit.get(key) ?? -99;
        if (this.steps - last > 6) {
          this.lastHit.set(key, this.steps);
          const other = mover === A ? B : A;
          this.fx.push({
            kind: 'hit',
            x: pair.collision.supports?.[0]?.x ?? pair.bodyA.position.x,
            y: pair.collision.supports?.[0]?.y ?? pair.bodyA.position.y,
            power: rel,
            material: other.material === 'stone' || other.material === 'metal' ? mover.material : other.material,
          });
        }
      }
    }
  }

  // ---------------------------------------------------------------- goals
  goalStatus(): boolean[] {
    return this.goals.map((g) => this.goalMet(g));
  }

  private goalMet(g: Goal): boolean {
    switch (g.type) {
      case 'inBasket': {
        const baskets = this.parts.filter((p) => p.type === 'basket');
        const cand = this.parts.filter((p) => p.alive && CATALOG[p.type].dynamic && (!g.target || p.type === g.target));
        return cand.some((c) => baskets.some((b) => {
          const x = c.main.position.x - b.p.x, y = c.main.position.y - b.p.y;
          return Math.abs(x) < 46 && y > -36 && y < 24;
        }));
      }
      case 'popBalloons': {
        const all = this.parts.filter((p) => p.type === 'balloon');
        return all.length > 0 && all.every((b) => b.s.popped);
      }
      case 'lampOn':
        return this.parts.some((p) => p.type === 'lamp' && p.on);
      case 'happy':
        return this.critters.happy(g.who);
      case 'dominoes': {
        const all = this.parts.filter((p) => p.type === 'domino');
        return all.length > 0 && all.every((d) => {
          const ang = Math.abs(Math.atan2(Math.sin(d.main.angle), Math.cos(d.main.angle)));
          return ang > 30 * DEG && ang < 150 * DEG;
        });
      }
    }
  }

  private checkGoals() {
    if (this.won || this.goals.length === 0) return;
    if (this.goalStatus().every(Boolean)) {
      this.dwell++;
      if (this.dwell > STEPS_PER_SEC * 0.4) {
        this.won = true;
        this.wonAt = this.steps;
        this.fx.push({ kind: 'win', x: BOARD_W / 2, y: BOARD_H / 2 });
      }
    } else this.dwell = 0;
  }
}

/** Runs a simulation headlessly. Used by tests and level validation. */
/** distance along the ray (o + t·d) to segment a–b, or null */
function raySeg(o: { x: number; y: number }, d: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) {
  const ex = b.x - a.x, ey = b.y - a.y;
  const den = d.x * ey - d.y * ex;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((a.x - o.x) * ey - (a.y - o.y) * ex) / den;
  const u = ((a.x - o.x) * d.y - (a.y - o.y) * d.x) / den;
  return u >= 0 && u <= 1 && t > 0 ? t : null;
}

export function runHeadless(spec: SimSpec, seconds = 20) {
  const sim = new Simulation(spec);
  const max = seconds * STEPS_PER_SEC;
  while (!sim.won && sim.steps < max) sim.step();
  return sim;
}
