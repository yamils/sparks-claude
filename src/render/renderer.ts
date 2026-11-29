import { CATALOG } from '../core/catalog';
import { BOARD_H, BOARD_W, FLOOR_Y, Simulation, toWorld, type FxEvent, type PartInstance } from '../core/simulation';
import type { Placement } from '../core/types';
import { INK, deg, drawPart, drawSeesaw, drawTie, star } from './art';
import { mulberry } from './renderer.math';

type C = CanvasRenderingContext2D;

interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number; kind: 'dot' | 'star' | 'conf' ; rot: number }

export interface Overlay {
  selected?: Placement | null;
  invalid?: Placement | null;
  ghost?: Placement | null;
  trails?: boolean;
  arrows?: boolean;
  grid?: boolean;
  editorLocks?: boolean;
  /** translucent hint parts from the reference solution */
  ghosts?: Placement[];
  /** goal signposting: pulsing rings around what matters */
  highlight?: Placement[];
  /** no frame/border: thumbnails and the title backdrop */
  thumb?: boolean;
}

/** accessibility preferences that affect drawing */
export const renderPrefs = { calm: false, colorblind: false };

export const THEMES = [
  { sky: ['#bfe9ff', '#e9f8ff'], ground: '#7bc96f', ground2: '#5aa952', frame: '#3f7f4a', deco: 'garden' },
  { sky: ['#ffd6e8', '#fff0f6'], ground: '#b48ad8', ground2: '#9b6fc6', frame: '#6e4b97', deco: 'toys' },
  { sky: ['#c5f3ea', '#eefcf8'], ground: '#7fb7be', ground2: '#5e979e', frame: '#3d7179', deco: 'wind' },
  { sky: ['#ffe2b8', '#fff5e6'], ground: '#c98d5a', ground2: '#a96f3f', frame: '#7a4f2c', deco: 'factory' },
  { sky: ['#2b4a7a', '#3d6098'], ground: '#25395c', ground2: '#1c2d4a', frame: '#16233b', deco: 'blueprint' },
  { sky: ['#ffb4a2', '#ffe5d9'], ground: '#e76f51', ground2: '#c65a3f', frame: '#7d2e3c', deco: 'fair' },
  { sky: ['#a9def9', '#e4f6fb'], ground: '#d4a373', ground2: '#b5835a', frame: '#1d4e5f', deco: 'sea' },
];

export class Renderer {
  c: C;
  scale = 1;
  ox = 0;
  oy = 0;
  dpr = 1;
  private bg?: HTMLCanvasElement;
  private bgTheme = -1;
  private particles: Particle[] = [];
  private trails = new Map<number, { x: number; y: number }[]>();
  private shake = 0;
  /** per-object squash & stretch after impacts: id -> state */
  private squash = new Map<number, { vx: number; vy: number; amt: number; dir: number }>();
  private ambient: { x: number; y: number; vx: number; vy: number; s: number; ph: number }[] = [];
  private ambientTheme = -1;

  constructor(public canvas: HTMLCanvasElement, public theme = 0) {
    this.c = canvas.getContext('2d')!;
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(r.width * this.dpr);
    this.canvas.height = Math.round(r.height * this.dpr);
    const m = r.width > 700 ? 12 : 6; // breathing room so the frame shows
    this.scale = Math.min((r.width - m * 2) / BOARD_W, (r.height - m * 2) / BOARD_H);
    this.ox = (r.width - BOARD_W * this.scale) / 2;
    this.oy = (r.height - BOARD_H * this.scale) / 2;
    this.bgTheme = -1;
  }

  /** screen (CSS px relative to canvas) -> board coords */
  toBoard(sx: number, sy: number) {
    return { x: (sx - this.ox) / this.scale, y: (sy - this.oy) / this.scale };
  }
  toScreen(bx: number, by: number) {
    return { x: bx * this.scale + this.ox, y: by * this.scale + this.oy };
  }

  /** force the cached background to be rebuilt (after a manual resize) */
  invalidate() { this.bgTheme = -1; }

  resetFx() {
    this.squash.clear();
    this.particles = [];
    this.trails.clear();
    this.shake = 0;
  }

  // ------------------------------------------------------------------ bg
  private buildBg() {
    const th = THEMES[this.theme] ?? THEMES[0];
    const cv = document.createElement('canvas');
    cv.width = Math.round(BOARD_W * this.scale * this.dpr);
    cv.height = Math.round(BOARD_H * this.scale * this.dpr);
    const c = cv.getContext('2d')!;
    c.scale(this.scale * this.dpr, this.scale * this.dpr);
    const g = c.createLinearGradient(0, 0, 0, BOARD_H);
    g.addColorStop(0, th.sky[0]);
    g.addColorStop(1, th.sky[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, BOARD_W, BOARD_H);
    const rnd = mulberry(this.theme * 999 + 7);

    if (th.deco === 'blueprint') {
      c.strokeStyle = 'rgba(255,255,255,.07)';
      c.lineWidth = 1;
      for (let x = 0; x <= BOARD_W; x += 20) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, BOARD_H); c.stroke(); }
      for (let y = 0; y <= BOARD_H; y += 20) { c.beginPath(); c.moveTo(0, y); c.lineTo(BOARD_W, y); c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,.14)';
      for (let x = 0; x <= BOARD_W; x += 100) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, BOARD_H); c.stroke(); }
      for (let y = 0; y <= BOARD_H; y += 100) { c.beginPath(); c.moveTo(0, y); c.lineTo(BOARD_W, y); c.stroke(); }
    } else {
      // soft clouds / shapes
      c.fillStyle = 'rgba(255,255,255,.7)';
      for (let i = 0; i < 6; i++) {
        const x = rnd() * BOARD_W, y = 60 + rnd() * 260, s = 0.6 + rnd() * 0.8;
        cloud(c, x, y, s);
      }
      if (th.deco === 'garden') {
        c.fillStyle = '#ffe066';
        c.beginPath(); c.arc(1140, 110, 52, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#a8dba0';
        hills(c, FLOOR_Y, rnd, 150);
      }
      if (th.deco === 'toys') {
        for (let i = 0; i < 14; i++) {
          c.globalAlpha = 0.18;
          c.fillStyle = ['#ff6fae', '#ffd166', '#8e7dff', '#06d6a0'][i % 4];
          const x = rnd() * BOARD_W, y = rnd() * 600;
          if (i % 2) { c.beginPath(); c.arc(x, y, 14 + rnd() * 20, 0, 7); c.fill(); }
          else { star(c, x, y, 22, 10, 5); c.fill(); }
        }
        c.globalAlpha = 1;
      }
      if (th.deco === 'wind') {
        c.strokeStyle = 'rgba(255,255,255,.8)';
        c.lineWidth = 4;
        for (let i = 0; i < 7; i++) {
          const x = rnd() * BOARD_W, y = 80 + rnd() * 500;
          c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 40, y - 20, x + 80, y + 20, x + 120, y); c.stroke();
        }
        c.fillStyle = '#9fd8cf';
        hills(c, FLOOR_Y, rnd, 110);
      }
      if (th.deco === 'fair') {
        // striped tent tops and bunting
        for (let i = 0; i < 4; i++) {
          const x = 80 + i * 340 + rnd() * 60, w = 180;
          c.globalAlpha = 0.22;
          for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#fff' : '#d1495b'; c.beginPath(); c.moveTo(x + w / 2, FLOOR_Y - 260); c.lineTo(x + (k * w) / 6, FLOOR_Y - 120); c.lineTo(x + ((k + 1) * w) / 6, FLOOR_Y - 120); c.closePath(); c.fill(); }
          c.fillRect(x, FLOOR_Y - 120, w, 120);
        }
        c.globalAlpha = 0.55;
        for (let x = 0; x < BOARD_W; x += 36) { c.fillStyle = ['#ffd166', '#06d6a0', '#118ab2', '#ef476f'][(x / 36) % 4]; c.beginPath(); c.moveTo(x, 40 + Math.sin(x / 90) * 10); c.lineTo(x + 30, 40 + Math.sin((x + 30) / 90) * 10); c.lineTo(x + 15, 66 + Math.sin(x / 90) * 10); c.closePath(); c.fill(); }
        c.globalAlpha = 1;
      }
      if (th.deco === 'sea') {
        // sea on the horizon and a lighthouse
        c.fillStyle = 'rgba(0,150,199,.35)';
        c.fillRect(0, FLOOR_Y - 150, BOARD_W, 150);
        c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3;
        for (let y = FLOOR_Y - 140; y < FLOOR_Y; y += 34) { c.beginPath(); for (let x = 0; x <= BOARD_W; x += 20) c.lineTo(x, y + Math.sin(x / 40 + y) * 4); c.stroke(); }
        c.globalAlpha = 0.3;
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(1130, FLOOR_Y - 150); c.lineTo(1150, FLOOR_Y - 420); c.lineTo(1190, FLOOR_Y - 420); c.lineTo(1210, FLOOR_Y - 150); c.closePath(); c.fill();
        c.fillStyle = '#e63946'; for (let k = 0; k < 3; k++) c.fillRect(1138 + k * 4, FLOOR_Y - 220 - k * 80, 64 - k * 8, 24);
        c.fillStyle = '#ffd166'; c.fillRect(1146, FLOOR_Y - 460, 48, 40);
        c.globalAlpha = 1;
      }
      if (th.deco === 'factory') {
        c.fillStyle = 'rgba(169,111,63,.18)';
        for (let x = 20; x < BOARD_W; x += 140 + rnd() * 80) {
          const h = 120 + rnd() * 200, w = 70 + rnd() * 60;
          c.fillRect(x, FLOOR_Y - h, w, h);
          c.fillRect(x + w * 0.6, FLOOR_Y - h - 60, 16, 60);
        }
        c.strokeStyle = 'rgba(169,111,63,.25)';
        c.lineWidth = 6;
        for (let i = 0; i < 3; i++) gear(c, 150 + i * 480 + rnd() * 100, 140 + rnd() * 120, 40 + rnd() * 30);
      }
    }
    // ground
    c.fillStyle = th.ground;
    c.fillRect(0, FLOOR_Y, BOARD_W, BOARD_H - FLOOR_Y);
    c.fillStyle = th.ground2;
    c.fillRect(0, FLOOR_Y, BOARD_W, 6);
    c.strokeStyle = INK;
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, FLOOR_Y); c.lineTo(BOARD_W, FLOOR_Y); c.stroke();
    if (th.deco === 'garden') {
      c.strokeStyle = '#5aa952';
      c.lineWidth = 2;
      for (let x = 6; x < BOARD_W; x += 9 + rnd() * 10) { c.beginPath(); c.moveTo(x, FLOOR_Y); c.lineTo(x - 3, FLOOR_Y - 6 - rnd() * 6); c.stroke(); }
    }
    this.bg = cv;
    this.bgTheme = this.theme;
  }

  // ---------------------------------------------------------------- frame
  draw(sim: Simulation, t: number, ov: Overlay, running: boolean) {
    const c = this.c;
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (!ov.thumb) this.drawFrame();
    if (this.bgTheme !== this.theme || !this.bg) this.buildBg();
    let sx = 0, sy = 0;
    if (renderPrefs.calm) this.shake = 0;
    if (this.shake > 0.3) { sx = (Math.random() - 0.5) * this.shake; sy = (Math.random() - 0.5) * this.shake; this.shake *= 0.85; }
    c.drawImage(this.bg!, (this.ox + sx) * this.dpr, (this.oy + sy) * this.dpr);
    c.setTransform(this.scale * this.dpr, 0, 0, this.scale * this.dpr, (this.ox + sx) * this.dpr, (this.oy + sy) * this.dpr);
    c.save();
    c.beginPath();
    c.rect(0, -400, BOARD_W, BOARD_H + 400);
    c.clip();

    if (ov.grid && !running) this.drawGrid();
    if (!renderPrefs.calm && !ov.thumb) this.drawAmbient(t);
    if (ov.trails) this.drawTrails(sim, running);
    if (running && !renderPrefs.calm) { this.updateSquash(sim); this.drawSpeedLines(sim); }

    // draw order: goals & static first, then dynamic
    const order = [...sim.parts].sort((a, b) => Number(CATALOG[a.type].dynamic) - Number(CATALOG[b.type].dynamic));
    this.drawRays(sim, t);
    for (const inst of order) {
      if (!inst.alive && inst.type !== 'rope') continue;
      if (inst.type === 'water') continue;
      this.drawInstance(inst, t);
    }
    // water on top, so floating and sunken things look like they're in it
    for (const inst of sim.parts) if (inst.type === 'water') this.drawInstance(inst, t);
    if (renderPrefs.colorblind) for (const inst of sim.parts) this.stateBadge(inst);
    if (ov.highlight) for (const p of ov.highlight) this.ring(p, t);
    if (ov.ghosts) for (const p of ov.ghosts) this.ghost(p, t);
    if (ov.editorLocks) for (const inst of sim.parts) if (inst.p.lock) this.lockBadge(inst.p);
    if (ov.arrows && running) this.drawArrows(sim);
    if (ov.ghost) {
      c.globalAlpha = 0.75;
      this.drawPlacement(ov.ghost, t);
      c.globalAlpha = 1;
    }
    for (const p of [ov.selected, ov.invalid]) {
      if (!p) continue;
      this.outline(p, p === ov.invalid ? '#ef233c' : '#ffffff');
    }
    if (ov.ghost && ov.invalid === ov.ghost) this.outline(ov.ghost, '#ef233c');
    this.drawParticles();
    c.restore();
    if (ov.thumb) return;
    // board border on top of everything, so the playable area reads clearly
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.lineWidth = 4;
    c.strokeStyle = INK;
    c.beginPath();
    c.roundRect(this.ox - 2, this.oy - 2, BOARD_W * this.scale + 4, BOARD_H * this.scale + 4, 6);
    c.stroke();
  }

  /** The space around the board: a themed workshop wall instead of flat bars. */
  private drawFrame() {
    const c = this.c;
    const th = THEMES[this.theme] ?? THEMES[0];
    const W = this.canvas.width, H = this.canvas.height;
    c.fillStyle = th.frame;
    c.fillRect(0, 0, W, H);
    c.save();
    c.globalAlpha = 0.12;
    c.strokeStyle = '#fff';
    c.lineWidth = 2 * this.dpr;
    const step = 26 * this.dpr;
    c.beginPath();
    for (let x = -H; x < W; x += step) { c.moveTo(x, H); c.lineTo(x + H, 0); }
    c.stroke();
    c.restore();
    // soft shadow under the board
    c.save();
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.fillStyle = 'rgba(0,0,0,.25)';
    c.beginPath();
    c.roundRect(this.ox + 4, this.oy + 6, BOARD_W * this.scale, BOARD_H * this.scale, 8);
    c.fill();
    c.restore();
  }

  drawPlacement(p: Placement, t: number) {
    if (p.t === 'rope') return drawTie(this.c, p, [toWorld(p, 0, p.w ?? 160)], t);
    if (p.t === 'pulley') { const l = p.w ?? 180; return drawTie(this.c, p, [{ x: p.x - 26, y: p.y + l }, { x: p.x + 26, y: p.y + l }], t); }
    if (p.t === 'seesaw') drawSeesaw(this.c, p, 0);
    else drawPart(this.c, p, { x: p.x, y: p.y, angle: deg(p.a) }, t);
  }

  private drawInstance(inst: PartInstance, t: number) {
    const p = inst.p;
    if (p.t === 'seesaw') return drawSeesaw(this.c, p, inst.main.angle, inst.main.position);
    if (p.t === 'gear' || p.t === 'motor') return drawPart(this.c, p, { x: p.x, y: p.y, angle: inst.main.angle }, t, inst);
    if (inst.tie) {
      const tie = inst.tie;
      const ends = tie.bodies.map((b, i) => {
        if (b) return { x: b.position.x, y: b.position.y };
        // a free pulley end rides up as the other side drops
        if (p.t === 'pulley') {
          const other = tie.bodies[1 - i];
          const used = other ? Math.hypot(other.position.x - tie.anchors[1 - i].x, other.position.y - tie.anchors[1 - i].y) : tie.len / 2;
          return { x: tie.anchors[i].x, y: tie.anchors[i].y + Math.max(22, tie.len - used) };
        }
        return tie.ends[i];
      });
      return drawTie(this.c, p, ends, t, p.t === 'rope' && !inst.alive);
    }
    const meta = CATALOG[p.t];
    const pose = meta.dynamic
      ? { x: inst.main.position.x, y: inst.main.position.y, angle: inst.s.rot ?? inst.main.angle }
      : { x: p.x, y: p.y, angle: deg(p.a) };
    const sq = this.squash.get(inst.id);
    if (sq && sq.amt > 0.01) {
      // squash along the impact direction, stretch across it
      const c = this.c;
      c.save();
      c.translate(pose.x, pose.y); c.rotate(sq.dir); c.scale(1 - sq.amt, 1 + sq.amt * 0.8); c.rotate(-sq.dir); c.translate(-pose.x, -pose.y);
      drawPart(c, p, pose, t, inst);
      c.restore();
      return;
    }
    drawPart(this.c, p, pose, t, inst);
  }

  private updateSquash(sim: Simulation) {
    for (const inst of sim.parts) {
      if (!inst.alive || (inst.type !== 'ball' && inst.type !== 'balloon' && inst.type !== 'steelball')) continue;
      const v = inst.main.velocity;
      const st = this.squash.get(inst.id) ?? { vx: v.x, vy: v.y, amt: 0, dir: 0 };
      const dvx = v.x - st.vx, dvy = v.y - st.vy, dv = Math.hypot(dvx, dvy);
      if (dv > 2.5) { st.amt = Math.min(inst.type === 'steelball' ? 0.08 : 0.32, dv * 0.03); st.dir = Math.atan2(dvy, dvx); }
      st.amt *= 0.82;
      st.vx = v.x; st.vy = v.y;
      this.squash.set(inst.id, st);
    }
  }

  /** a few streaks behind fast-moving things */
  private drawSpeedLines(sim: Simulation) {
    const c = this.c;
    c.save();
    c.lineCap = 'round';
    for (const inst of sim.parts) {
      if (!inst.alive || !CATALOG[inst.type].dynamic) continue;
      const v = inst.main.velocity, sp = Math.hypot(v.x, v.y);
      if (sp < 8) continue;
      const ux = v.x / sp, uy = v.y / sp, px = -uy, py = ux;
      const p = inst.main.position;
      c.strokeStyle = `rgba(255,255,255,${Math.min(0.75, (sp - 8) / 10)})`;
      c.lineWidth = 3;
      for (const k of [-12, 0, 12]) {
        const sx = p.x - ux * 26 + px * k, sy = p.y - uy * 26 + py * k;
        c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - ux * (14 + sp * 1.6), sy - uy * (14 + sp * 1.6)); c.stroke();
      }
    }
    c.restore();
  }

  /** gentle themed particles: petals, bubbles, gusts, steam, confetti, sparkles */
  private drawAmbient(t: number) {
    const th = THEMES[this.theme] ?? THEMES[0];
    if (this.ambientTheme !== this.theme) {
      this.ambientTheme = this.theme;
      const rnd = mulberry(this.theme * 77 + 3);
      this.ambient = Array.from({ length: 16 }, () => ({ x: rnd() * BOARD_W, y: rnd() * FLOOR_Y, vx: 0, vy: 0, s: 0.6 + rnd() * 0.8, ph: rnd() * 6.28 }));
    }
    const c = this.c;
    c.save();
    for (const a of this.ambient) {
      const sway = Math.sin(t * 1.3 + a.ph);
      switch (th.deco) {
        case 'garden': a.x += 0.5 + sway * 0.4; a.y += 0.45 * a.s; break;
        case 'toys': case 'fair': a.x += sway * 0.5; a.y += 0.6 * a.s; break;
        case 'wind': a.x += 3.2 * a.s; a.y += sway * 0.3; break;
        case 'factory': a.x += sway * 0.3; a.y -= 0.45 * a.s; break;
        case 'sea': a.x += sway * 0.3; a.y -= 0.6 * a.s; break;
        default: a.x += sway * 0.2; a.y -= 0.15; break;
      }
      if (a.x > BOARD_W + 20) a.x = -20; if (a.x < -20) a.x = BOARD_W + 20;
      if (a.y > FLOOR_Y) a.y = -10; if (a.y < -10) a.y = FLOOR_Y;
      c.globalAlpha = 0.55;
      switch (th.deco) {
        case 'garden': c.fillStyle = a.ph > 3 ? '#ffafcc' : '#a7c957'; c.beginPath(); c.ellipse(a.x, a.y, 6 * a.s, 3 * a.s, t + a.ph, 0, 7); c.fill(); break;
        case 'toys': c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(a.x, a.y, 8 * a.s, 0, 7); c.stroke(); break;
        case 'wind': c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(a.x + 20, a.y - 6, a.x + 46 * a.s, a.y); c.stroke(); break;
        case 'factory': c.fillStyle = '#fff'; c.globalAlpha = 0.3; c.beginPath(); c.arc(a.x, a.y, 12 * a.s, 0, 7); c.fill(); break;
        case 'fair': c.fillStyle = ['#ffd166', '#06d6a0', '#118ab2', '#ef476f'][Math.floor(a.ph) % 4]; c.save(); c.translate(a.x, a.y); c.rotate(t * 2 + a.ph); c.fillRect(-4, -2, 8, 4); c.restore(); break;
        case 'sea': c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(a.x, a.y, 5 * a.s, 0, 7); c.stroke(); break;
        default: c.fillStyle = '#fff'; star(c, a.x, a.y, 4 * a.s, 1.6 * a.s, 4); c.fill();
      }
    }
    c.restore();
  }

  private drawRays(sim: Simulation, t: number) {
    const c = this.c;
    if (!sim.rays.length) return;
    c.save();
    c.lineCap = 'round';
    for (const pts of sim.rays) {
      for (const [w, col] of [[14, 'rgba(255,214,10,.25)'], [6, 'rgba(255,230,120,.8)'], [2, '#fffbe6']] as const) {
        c.lineWidth = w + (w === 14 ? Math.sin(t * 6) * 2 : 0);
        c.strokeStyle = col;
        c.beginPath();
        pts.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)));
        c.stroke();
      }
    }
    c.restore();
  }

  /** colour-blind mode: on/off is shown with a symbol, not only with colour */
  private stateBadge(inst: PartInstance) {
    const m = CATALOG[inst.type];
    if (!m.switchable && inst.type !== 'lamp') return;
    const c = this.c;
    const at = inst.type === 'lamp' ? { x: inst.p.x, y: inst.p.y - 48 } : toWorld(inst.p, 0, -(m.size(inst.p).h / 2) - 14);
    c.save();
    c.beginPath(); c.arc(at.x, at.y, 11, 0, 7);
    c.fillStyle = inst.on ? '#0072b2' : '#fff'; c.fill();
    c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    c.fillStyle = inst.on ? '#fff' : INK;
    c.font = 'bold 14px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(inst.on ? '✓' : '✕', at.x, at.y + 1);
    c.restore();
  }

  private ring(p: Placement, t: number) {
    const c = this.c;
    const s = CATALOG[p.t].size(p);
    const r = Math.max(s.w, s.h) / 2 + 16 + Math.sin(t * 6) * 4;
    c.save();
    c.translate(p.x, p.y + (s.oy ?? 0));
    c.lineWidth = 5;
    c.strokeStyle = 'rgba(255,214,10,.95)';
    c.setLineDash([12, 9]);
    c.lineDashOffset = -t * 30;
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
    c.restore();
  }

  private ghost(p: Placement, t: number) {
    const c = this.c;
    c.save();
    c.globalAlpha = 0.35 + Math.sin(t * 4) * 0.15;
    this.drawPlacement(p, t);
    c.restore();
    this.outline(p, '#8ecae6');
  }

  private lockBadge(p: Placement) {
    const c = this.c;
    const s = CATALOG[p.t].size(p);
    const at = toWorld(p, s.w / 2 - 4, -(s.h / 2) + (s.oy ?? 0) - 4);
    c.save();
    c.fillStyle = '#2d2347';
    c.beginPath(); c.arc(at.x, at.y, 11, 0, 7); c.fill();
    c.font = '13px system-ui';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('🔒', at.x, at.y + 1);
    c.restore();
  }

  outline(p: Placement, color: string) {
    const c = this.c;
    const s = CATALOG[p.t].size(p);
    c.save();
    c.translate(p.x, p.y);
    c.rotate(deg(p.a));
    c.setLineDash([8, 6]);
    c.lineWidth = 3;
    c.strokeStyle = INK;
    c.beginPath();
    c.roundRect(-s.w / 2 - 8, -s.h / 2 + (s.oy ?? 0) - 8, s.w + 16, s.h + 16, 10);
    c.stroke();
    c.lineDashOffset = 7;
    c.strokeStyle = color;
    c.stroke();
    if (color === '#ef233c') { c.fillStyle = 'rgba(239,35,60,.15)'; c.fill(); }
    c.restore();
  }

  private drawGrid() {
    const c = this.c;
    c.save();
    c.fillStyle = 'rgba(45,35,71,.12)';
    for (let x = 40; x < BOARD_W; x += 40) for (let y = 40; y < FLOOR_Y; y += 40) c.fillRect(x - 1.5, y - 1.5, 3, 3);
    c.restore();
  }

  private drawTrails(sim: Simulation, running: boolean) {
    const c = this.c;
    if (running) {
      for (const inst of sim.parts) {
        if (!CATALOG[inst.type].dynamic || !inst.alive) continue;
        const list = this.trails.get(inst.id) ?? [];
        const last = list[list.length - 1];
        const pos = inst.main.position;
        if (!last || Math.hypot(last.x - pos.x, last.y - pos.y) > 9) list.push({ x: pos.x, y: pos.y });
        if (list.length > 400) list.shift();
        this.trails.set(inst.id, list);
      }
    }
    c.save();
    for (const [, list] of this.trails) {
      c.fillStyle = 'rgba(45,35,71,.35)';
      list.forEach((q, i) => {
        if (i % 2) return;
        c.beginPath();
        c.arc(q.x, q.y, 2.6, 0, 7);
        c.fill();
      });
    }
    c.restore();
  }

  private drawArrows(sim: Simulation) {
    const c = this.c;
    c.save();
    for (const inst of sim.parts) {
      if (!CATALOG[inst.type].dynamic || !inst.alive) continue;
      const b = inst.main;
      const v = b.velocity;
      const sp = Math.hypot(v.x, v.y);
      if (sp < 0.4) continue;
      const k = 9;
      const ex = b.position.x + v.x * k, ey = b.position.y + v.y * k;
      c.strokeStyle = '#ff006e';
      c.fillStyle = '#ff006e';
      c.lineWidth = 4;
      c.beginPath(); c.moveTo(b.position.x, b.position.y); c.lineTo(ex, ey); c.stroke();
      const a = Math.atan2(v.y, v.x);
      c.beginPath();
      c.moveTo(ex + Math.cos(a) * 10, ey + Math.sin(a) * 10);
      c.lineTo(ex + Math.cos(a + 2.4) * 10, ey + Math.sin(a + 2.4) * 10);
      c.lineTo(ex + Math.cos(a - 2.4) * 10, ey + Math.sin(a - 2.4) * 10);
      c.fill();
    }
    c.restore();
  }

  // ------------------------------------------------------------ particles
  fx(e: FxEvent) {
    const add = (n: number, colors: string[], kind: Particle['kind'], speed: number, size: number) => {
      if (renderPrefs.calm) n = Math.ceil(n / 4);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, s = speed * (0.4 + Math.random());
        this.particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - speed * 0.3, life: 0, max: 40 + Math.random() * 30, color: colors[i % colors.length], size, kind, rot: Math.random() * 6 });
      }
    };
    switch (e.kind) {
      case 'splash': add(12, ['#90e0ef', '#fff', '#48cae4'], 'dot', 3.5, 5); break;
      case 'snip': add(8, ['#d4a373', '#fff'], 'dot', 3, 4); break;
      case 'launch': add(16, ['#ffb703', '#fb8500', '#fff3b0'], 'dot', 4, 6); this.shake = 4; break;
      case 'flame': add(2, ['#ffb703', '#adb5bd'], 'dot', 1.2, 7); break;
      case 'pop': add(18, ['#ff6fae', '#ffd166', '#fff'], 'conf', 6, 6); this.shake = 6; break;
      case 'spark': add(14, ['#ffd60a', '#fff3b0'], 'star', 4, 8); break;
      case 'boing': add(6, ['#3fa9f5', '#fff'], 'dot', 3, 4); break;
      case 'press': add(8, ['#06d6a0', '#fff'], 'dot', 3, 4); break;
      case 'switch': add(10, ['#ffe066', '#fff'], 'star', 3, 6); break;
      case 'hit': if ((e.power ?? 0) > 6) { add(4, ['rgba(255,255,255,.9)'], 'dot', 2, 3); if ((e.power ?? 0) > 10) this.shake = Math.max(this.shake, 3); } break;
      case 'win':
        for (let i = 0; i < 90; i++) {
          this.particles.push({ x: Math.random() * BOARD_W, y: -20 - Math.random() * 200, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3, life: 0, max: 200, color: ['#ff6fae', '#ffd166', '#06d6a0', '#3fa9f5', '#8e7dff'][i % 5], size: 9, kind: 'conf', rot: Math.random() * 6 });
        }
        break;
    }
  }

  private drawParticles() {
    const c = this.c;
    this.particles = this.particles.filter((p) => p.life < p.max);
    for (const p of this.particles) {
      p.life++;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.kind === 'conf' ? 0.08 : 0.15;
      p.vx *= 0.98;
      p.rot += 0.15;
      c.save();
      c.globalAlpha = Math.max(0, 1 - p.life / p.max);
      c.fillStyle = p.color;
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      if (p.kind === 'star') { star(c, 0, 0, p.size, p.size / 2.2, 5); c.fill(); }
      else if (p.kind === 'conf') c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      else { c.beginPath(); c.arc(0, 0, p.size / 2, 0, 7); c.fill(); }
      c.restore();
    }
  }
}

function cloud(c: C, x: number, y: number, s: number) {
  c.beginPath();
  c.arc(x, y, 28 * s, 0, 7);
  c.arc(x + 30 * s, y - 12 * s, 34 * s, 0, 7);
  c.arc(x + 64 * s, y, 26 * s, 0, 7);
  c.rect(x, y, 64 * s, 26 * s);
  c.fill();
}
function hills(c: C, base: number, rnd: () => number, h: number) {
  c.beginPath();
  c.moveTo(0, base);
  for (let x = 0; x <= BOARD_W + 200; x += 200) c.quadraticCurveTo(x + 100, base - h * (0.4 + rnd() * 0.6), x + 200, base);
  c.closePath();
  c.fill();
}
function gear(c: C, x: number, y: number, r: number) {
  c.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rr = i % 2 ? r : r * 1.25;
    c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.closePath();
  c.stroke();
  c.beginPath(); c.arc(x, y, r * 0.35, 0, 7); c.stroke();
}
export { mulberry } from './renderer.math';
