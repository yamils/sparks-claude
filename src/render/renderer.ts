import { BALL_LAB, CATALOG } from '../core/catalog';
import { BOARD_H, BOARD_W, FLOOR_Y, Simulation, pipeOutlet, toWorld, type FxEvent, type PartInstance } from '../core/simulation';
import type { Placement } from '../core/types';
import { INK, bolt, deg, drawBelt, drawCable, drawCord, drawPart, drawSeesaw, drawTie, star } from './art';
import { POWERED_DEVICES, beltWheel, cableCurve, linkPoints, resolveLink } from '../core/links';
import { mulberry } from './renderer.math';
import { getLang } from '../i18n';

type C = CanvasRenderingContext2D;

interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number; kind: 'dot' | 'star' | 'conf' | 'heart' | 'drop' | 'text' | 'note'; rot: number; txt?: string }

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
  /** a belt or cord being hooked up: its ends so far, the finger, and the parts that can take it */
  link?: LinkDraft | null;
}

export interface LinkDraft {
  kind: 'belt' | 'cord' | 'cable';
  /** ends already hooked (first end, then the wheel a cord runs over) */
  pts: { x: number; y: number }[];
  finger: { x: number; y: number } | null;
  /** null: over nothing, true: over a part that can take it, false: over a part that can't */
  ok: boolean | null;
  targets: Placement[];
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
  { sky: ['#3d3050', '#655070'], ground: '#7a6450', ground2: '#5e4c3c', frame: '#2a2133', deco: 'mine' },
  { sky: ['#0b1d3a', '#2a4a7a'], ground: '#3f4566', ground2: '#2e3350', frame: '#0b132b', deco: 'space' },
  { sky: ['#f4a261', '#fbe3c4'], ground: '#9c6644', ground2: '#7f5539', frame: '#583101', deco: 'clock' },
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
    } else if (th.deco === 'mine') {
      // rock strata, wooden props, glowing crystals and lanterns
      for (let i = 0; i < 5; i++) {
        c.fillStyle = `rgba(20,10,30,${0.08 + i * 0.03})`;
        c.beginPath(); c.moveTo(0, 90 + i * 130);
        for (let x = 0; x <= BOARD_W; x += 60) c.lineTo(x, 90 + i * 130 + Math.sin(x / 140 + i) * 22 + rnd() * 10);
        c.lineTo(BOARD_W, 90 + i * 130 + 60); c.lineTo(0, 90 + i * 130 + 60); c.closePath(); c.fill();
      }
      c.fillStyle = 'rgba(122,80,48,.45)';
      for (const x of [140, 560, 980]) { c.fillRect(x, 120, 18, FLOOR_Y - 120); c.fillRect(x + 220, 120, 18, FLOOR_Y - 120); c.fillRect(x - 10, 110, 258, 20); }
      for (let i = 0; i < 12; i++) {
        const x = rnd() * BOARD_W, y = 60 + rnd() * (FLOOR_Y - 120), sz = 10 + rnd() * 16;
        const col = ['#7ae7ff', '#ff8fd8', '#b8f28a'][i % 3];
        c.save(); c.translate(x, y); c.rotate((rnd() - 0.5) * 0.8);
        const gl = c.createRadialGradient(0, 0, 1, 0, 0, sz * 2.6); gl.addColorStop(0, col + '88'); gl.addColorStop(1, col + '00');
        c.fillStyle = gl; c.beginPath(); c.arc(0, 0, sz * 2.6, 0, 7); c.fill();
        c.globalAlpha = 0.75; c.fillStyle = col;
        c.beginPath(); c.moveTo(0, -sz * 1.4); c.lineTo(sz * 0.55, 0); c.lineTo(0, sz * 0.7); c.lineTo(-sz * 0.55, 0); c.closePath(); c.fill();
        c.restore();
      }
      for (const x of [260, 680, 1100]) {
        const gl = c.createRadialGradient(x, 150, 2, x, 150, 90); gl.addColorStop(0, 'rgba(255,214,102,.55)'); gl.addColorStop(1, 'rgba(255,214,102,0)');
        c.fillStyle = gl; c.beginPath(); c.arc(x, 150, 90, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,214,102,.9)'; c.beginPath(); c.arc(x, 150, 9, 0, 7); c.fill();
      }
    } else if (th.deco === 'space') {
      // starfield, a ringed planet, the moon and the observatory dome
      for (let i = 0; i < 140; i++) {
        c.globalAlpha = 0.3 + rnd() * 0.7; c.fillStyle = '#fff';
        const r = rnd() < 0.1 ? 2.2 : 1.1; c.beginPath(); c.arc(rnd() * BOARD_W, rnd() * (FLOOR_Y - 80), r, 0, 7); c.fill();
      }
      c.globalAlpha = 1;
      const pg = c.createLinearGradient(160, 110, 260, 210); pg.addColorStop(0, '#f6bd60'); pg.addColorStop(1, '#e76f51');
      c.fillStyle = pg; c.beginPath(); c.arc(210, 160, 46, 0, 7); c.fill();
      c.strokeStyle = 'rgba(255,230,180,.8)'; c.lineWidth = 6; c.beginPath(); c.ellipse(210, 160, 82, 18, -0.35, 0, 7); c.stroke();
      c.fillStyle = '#f1f1e6'; c.beginPath(); c.arc(1110, 120, 40, 0, 7); c.fill();
      c.fillStyle = '#16294a'; c.beginPath(); c.arc(1128, 108, 38, 0, 7); c.fill();
      c.fillStyle = 'rgba(200,210,235,.16)';
      c.beginPath(); c.arc(960, FLOOR_Y - 110, 110, Math.PI, 0); c.fill(); c.fillRect(850, FLOOR_Y - 110, 220, 110);
      c.save(); c.translate(960, FLOOR_Y - 180); c.rotate(-0.6); c.fillRect(-14, -90, 28, 110); c.restore();
      c.fillStyle = 'rgba(122,231,255,.12)'; c.beginPath(); c.moveTo(300, 0); c.bezierCurveTo(500, 300, 760, 260, 1280, 360); c.lineTo(1280, 300); c.bezierCurveTo(760, 200, 520, 220, 380, 0); c.closePath(); c.fill();
    } else if (th.deco === 'clock') {
      // dusk sky, the tower with its big clock face, and gears in the haze
      c.fillStyle = 'rgba(255,255,255,.5)';
      for (let i = 0; i < 4; i++) cloud(c, rnd() * BOARD_W, 70 + rnd() * 180, 0.6 + rnd() * 0.6);
      c.fillStyle = 'rgba(88,49,1,.16)';
      c.fillRect(980, 140, 200, FLOOR_Y - 140);
      c.beginPath(); c.moveTo(960, 150); c.lineTo(1080, 40); c.lineTo(1200, 150); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,248,230,.55)'; c.beginPath(); c.arc(1080, 250, 70, 0, 7); c.fill();
      c.strokeStyle = 'rgba(88,49,1,.45)'; c.lineWidth = 5; c.beginPath(); c.arc(1080, 250, 70, 0, 7); c.stroke();
      c.lineWidth = 3; for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; c.beginPath(); c.moveTo(1080 + Math.cos(a) * 58, 250 + Math.sin(a) * 58); c.lineTo(1080 + Math.cos(a) * 66, 250 + Math.sin(a) * 66); c.stroke(); }
      c.lineWidth = 6; c.beginPath(); c.moveTo(1080, 250); c.lineTo(1080, 202); c.moveTo(1080, 250); c.lineTo(1114, 262); c.stroke();
      c.strokeStyle = 'rgba(88,49,1,.18)'; c.lineWidth = 7;
      gear(c, 160, 160, 70); gear(c, 290, 250, 44); gear(c, 560, 120, 52); gear(c, 760, 300, 34);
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

    // draw order: goals & static first, then belts and cords, then dynamic
    const layer = (t: PartInstance['type']) => (CATALOG[t].dynamic ? 2 : CATALOG[t].link ? 1 : 0);
    const order = [...sim.parts].sort((a, b) => layer(a.type) - layer(b.type));
    this.drawRays(sim, t);
    for (const inst of order) {
      if (!inst.alive && inst.type !== 'rope') continue;
      if (inst.type === 'water') continue;
      this.drawInstance(inst, t);
    }
    this.drawDrops(sim);
    this.drawHotSpots(sim, t);
    // water on top, so floating and sunken things look like they're in it
    for (const inst of sim.parts) if (inst.type === 'water') this.drawInstance(inst, t);
    // ball lab: a tiny badge on balls whose weight or bounce was changed
    for (const inst of sim.parts) if (inst.alive && BALL_LAB.parts.has(inst.type) && (inst.p.wt || inst.p.bo)) this.labBadge(inst);
    // wired devices always show whether current reaches them (⚡ powered, grey ✕ not)
    for (const inst of sim.parts) if (inst.s.wired && POWERED_DEVICES.has(inst.type)) this.powerBadge(inst);
    if (renderPrefs.colorblind) for (const inst of sim.parts) this.stateBadge(inst);
    if (ov.highlight) for (const p of ov.highlight) this.ring(p, t);
    if (ov.ghosts) for (const p of ov.ghosts) this.ghost(p, t, sim.parts.map((i) => i.p));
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
    if (ov.link) this.drawLinkDraft(ov.link, t);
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

  drawPlacement(p: Placement, t: number, all?: Placement[]) {
    if (CATALOG[p.t].link) return this.drawLinkRaw(p, all ?? [], t);
    if (p.t === 'rope') return drawTie(this.c, p, [toWorld(p, 0, p.w ?? 160)], t);
    if (p.t === 'pulley') { const l = p.w ?? 180; return drawTie(this.c, p, [{ x: p.x - 26, y: p.y + l }, { x: p.x + 26, y: p.y + l }], t); }
    if (p.t === 'seesaw') drawSeesaw(this.c, p, 0);
    else drawPart(this.c, p, { x: p.x, y: p.y, angle: deg(p.a) }, t);
  }

  private drawInstance(inst: PartInstance, t: number) {
    const p = inst.p;
    if (CATALOG[p.t].link) return this.drawLink(inst, t);
    if (p.t === 'seesaw') return drawSeesaw(this.c, p, inst.main.angle, inst.main.position);
    if (p.t === 'gear' || p.t === 'motor' || p.t === 'wheel' || p.t === 'generator' || p.t === 'windmill' || p.t === 'hamster') return drawPart(this.c, p, { x: p.x, y: p.y, angle: inst.main.angle }, t, inst);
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
      if (!inst.alive || (inst.type !== 'ball' && inst.type !== 'balloon' && inst.type !== 'steelball' && inst.type !== 'puppy' && inst.type !== 'bird')) continue;
      const v = inst.main.velocity;
      const st = this.squash.get(inst.id) ?? { vx: v.x, vy: v.y, amt: 0, dir: 0 };
      const dvx = v.x - st.vx, dvy = v.y - st.vy, dv = Math.hypot(dvx, dvy);
      if (dv > 2.5) { st.amt = Math.min(inst.type === 'steelball' ? 0.08 : inst.type === 'puppy' || inst.type === 'bird' ? 0.2 : 0.32, dv * 0.03); st.dir = Math.atan2(dvy, dvx); }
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
        case 'mine': a.x += sway * 0.25; a.y -= 0.3 * a.s; break;
        case 'clock': a.x += 0.4 + sway * 0.3; a.y += 0.35 * a.s; break;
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
        case 'mine': c.fillStyle = a.ph > 3 ? '#7ae7ff' : '#ffd166'; c.globalAlpha = 0.4 + 0.4 * Math.sin(t * 3 + a.ph); c.beginPath(); c.arc(a.x, a.y, 2.5 * a.s, 0, 7); c.fill(); break;
        case 'clock': c.fillStyle = '#fff3d6'; c.globalAlpha = 0.45; c.beginPath(); c.arc(a.x, a.y, 2.2 * a.s, 0, 7); c.fill(); break;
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

  /** water drops in the air, and the ones travelling inside clear pipes */
  private drawDrops(sim: Simulation) {
    if (!sim.drops.length && !sim.pipeQueue.length) return;
    const c = this.c;
    c.save();
    const drop = (x: number, y: number, vx: number, vy: number) => {
      const a = Math.atan2(vy, vx) - Math.PI / 2, sp = Math.min(1, Math.hypot(vx, vy) / 6);
      c.save(); c.translate(x, y); c.rotate(a);
      c.beginPath(); c.moveTo(0, -6 - sp * 5); c.quadraticCurveTo(6, 1, 0, 6); c.quadraticCurveTo(-6, 1, 0, -6 - sp * 5);
      c.fillStyle = '#4cc9f0'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(-1.8, 0, 1.6, 0, 7); c.fill();
      c.restore();
    };
    for (const d of sim.drops) drop(d.b.position.x, d.b.position.y, d.b.velocity.x, d.b.velocity.y);
    for (const q of sim.pipeQueue) {
      const tot = Math.ceil((q.pipe.p.w ?? 160) / 12);
      const k = Math.max(0, Math.min(1, 1 - (q.at - sim.steps) / tot));
      const a = toWorld(q.pipe.p, -(q.pipe.p.w ?? 160) / 2 + 8, 0), b = pipeOutlet(q.pipe.p);
      c.beginPath(); c.arc(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, 4.5, 0, 7);
      c.fillStyle = '#4cc9f0'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke();
    }
    c.restore();
  }

  /** a magnifier's focus: a warm glowing dot (brighter when something is being heated) */
  private drawHotSpots(sim: Simulation, t: number) {
    const c = this.c;
    for (const h of sim.hot) {
      // the glass gathers the light into a cone that ends at the hot spot
      const px = -Math.sin(h.lens.a) * 30, py = Math.cos(h.lens.a) * 30;
      c.save();
      c.beginPath(); c.moveTo(h.lens.x + px, h.lens.y + py); c.lineTo(h.x, h.y); c.lineTo(h.lens.x - px, h.lens.y - py); c.closePath();
      const cg = c.createLinearGradient(h.lens.x, h.lens.y, h.x, h.y);
      cg.addColorStop(0, 'rgba(255,230,120,.12)'); cg.addColorStop(1, 'rgba(255,214,10,.45)');
      c.fillStyle = cg; c.fill();
      c.restore();
      const r = (h.on ? 26 : 16) + Math.sin(t * 9) * 3;
      const g = c.createRadialGradient(h.x, h.y, 1, h.x, h.y, r);
      g.addColorStop(0, h.on ? 'rgba(255,255,255,1)' : 'rgba(255,250,220,.95)');
      g.addColorStop(0.35, h.on ? 'rgba(255,159,28,.9)' : 'rgba(255,214,10,.7)');
      g.addColorStop(1, 'rgba(255,159,28,0)');
      c.fillStyle = g; c.beginPath(); c.arc(h.x, h.y, r, 0, 7); c.fill();
      c.save(); c.translate(h.x, h.y); c.rotate(t * 2);
      c.fillStyle = '#fff'; star(c, 0, 0, h.on ? 9 : 6, h.on ? 3.5 : 2.5, 4); c.fill();
      c.restore();
    }
  }

  private labBadge(inst: PartInstance) {
    const c = this.c;
    const r = inst.type === 'balloon' ? 25 : 21;
    const pos = inst.main.position;
    const icons = [BALL_LAB.weight.find((s) => s.v === inst.p.wt && s.v), BALL_LAB.bounce.find((s) => s.v === inst.p.bo && s.v)].filter(Boolean).map((s) => s!.icon);
    // at least ~10 screen px, so it stays readable on small phones
    const br = Math.max(11, 7.5 / this.scale);
    c.save();
    icons.forEach((ic, i) => {
      const x = pos.x + r * 0.75 + br * 0.55 + i * br * 1.9, y = pos.y - r * 0.8 - br * 0.45 - (inst.type === 'balloon' ? 6 : 0);
      c.beginPath(); c.arc(x, y, br, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
      c.font = `${Math.round(br * 1.2)}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK;
      c.fillText(ic, x, y + 1);
    });
    c.restore();
  }

  /** colour-blind mode: on/off is shown with a symbol, not only with colour */
  private stateBadge(inst: PartInstance) {
    const m = CATALOG[inst.type];
    if (inst.s.wired && POWERED_DEVICES.has(inst.type)) return; // the power badge already uses symbols
    if (inst.type === 'switch' || inst.type === 'generator') {
      // switch: closed ✓ / open ✕; generator: ⚡ while it makes electricity
      const on = inst.type === 'switch' ? !!inst.s.closed : !!inst.s.gen;
      const at = inst.type === 'switch' ? toWorld(inst.p, 0, -50) : { x: inst.p.x + 30, y: inst.p.y - 30 };
      const c = this.c;
      c.save();
      c.beginPath(); c.arc(at.x, at.y, 11, 0, 7);
      c.fillStyle = on ? '#0072b2' : '#fff'; c.fill();
      c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
      c.fillStyle = on ? '#fff' : INK;
      c.font = 'bold 14px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(on ? (inst.type === 'switch' ? '✓' : '⚡') : '✕', at.x, at.y + 1);
      c.restore();
      return;
    }
    if (!m.switchable && inst.type !== 'lamp') return;
    const c = this.c;
    const at = inst.type === 'lamp' ? { x: inst.p.x, y: inst.p.y - 48 } : toWorld(inst.p, 0, -(m.size(inst.p).h / 2) - 14);
    c.save();
    const on = inst.s.belted ? Math.abs(inst.s.w ?? 0) > 0.005 : inst.on;
    c.beginPath(); c.arc(at.x, at.y, 11, 0, 7);
    c.fillStyle = on ? '#0072b2' : '#fff'; c.fill();
    c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    c.fillStyle = on ? '#fff' : INK;
    c.font = 'bold 14px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(on ? '✓' : '✕', at.x, at.y + 1);
    c.restore();
  }

  /** a device on a cable: a ⚡ badge while current reaches it, grey (with ✕) when it doesn't */
  private powerBadge(inst: PartInstance) {
    const m = CATALOG[inst.type];
    const s = m.size(inst.p);
    const at = inst.type === 'lamp' ? { x: inst.p.x + 26, y: inst.p.y - 36 } : toWorld({ ...inst.p, f: false }, s.w / 2 - 2, -(s.h / 2) + (s.oy ?? 0) + 2);
    const on = !!inst.s.power;
    const c = this.c;
    c.save();
    c.beginPath(); c.arc(at.x, at.y, 12, 0, 7);
    c.fillStyle = on ? '#ffd60a' : '#cbd5e1'; c.fill();
    c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    if (on) bolt(c, at.x, at.y, 7.5, '#fff', 2);
    else {
      c.strokeStyle = '#64748b'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(at.x - 4.5, at.y - 4.5); c.lineTo(at.x + 4.5, at.y + 4.5); c.moveTo(at.x + 4.5, at.y - 4.5); c.lineTo(at.x - 4.5, at.y + 4.5); c.stroke();
    }
    c.restore();
  }

  private ring(p: Placement, t: number) {
    if (CATALOG[p.t].link) return;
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

  private ghost(p: Placement, t: number, all: Placement[] = []) {
    const c = this.c;
    c.save();
    c.globalAlpha = 0.35 + Math.sin(t * 4) * 0.15;
    this.drawPlacement(p, t, all);
    c.restore();
    this.outline(p, '#8ecae6');
  }

  private lockBadge(p: Placement) {
    const c = this.c;
    const s = CATALOG[p.t].size(p);
    const at = CATALOG[p.t].link ? linkMid(p) : toWorld(p, s.w / 2 - 4, -(s.h / 2) + (s.oy ?? 0) - 4);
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
    if (CATALOG[p.t].link) {
      // a link is selected along its spans, with a handle on each end
      const ends = linkPoints(p);
      const pts = p.t === 'cable' ? cableCurve(ends[0], ends[ends.length - 1]) : ends;
      c.save();
      c.lineCap = 'round'; c.lineJoin = 'round';
      const trace = () => { c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); };
      c.setLineDash([8, 6]);
      trace(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke();
      c.lineDashOffset = 7; trace(); c.lineWidth = 5; c.strokeStyle = color; c.stroke();
      c.setLineDash([]);
      for (const q of ends) { c.beginPath(); c.arc(q.x, q.y, 9, 0, 7); c.fillStyle = color; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
      c.restore();
      return;
    }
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

  /** a belt or cord in the simulation (hooked to its parts), or loose when an end lost its part */
  private drawLink(inst: PartInstance, t: number) {
    const l = inst.link;
    if (!l) return this.drawLinkRaw(inst.p, [], t, true);
    if (inst.type === 'cable') {
      drawCable(this.c, { x: inst.p.x, y: inst.p.y }, { x: inst.p.x2 ?? inst.p.x, y: inst.p.y2 ?? inst.p.y }, t, !!inst.s.live && inst.alive, inst.s.flow ?? 1);
      return;
    }
    if (inst.type === 'belt') {
      drawBelt(this.c, l.wa!, l.wb!, inst.s.travel ?? 0, [!isSpinner(l.a.type), !isSpinner(l.b.type)]);
      return;
    }
    const end = (i: number) => l.fixed?.[i] ?? (i ? l.b : l.a).main.position;
    const over = l.via && l.rim ? { x: l.via.main.position.x, y: l.via.main.position.y, r: l.via.s.r, rim: l.rim } : undefined;
    drawCord(this.c, end(0), end(1), over);
  }

  /** a link drawn straight from its placement (ghost hints, or while its parts are being moved) */
  private drawLinkRaw(p: Placement, all: Placement[], _t: number, loose = false) {
    const pts = linkPoints(p);
    if (p.t === 'belt') {
      const r = all.length ? resolveLink(p, all) : null;
      const wa = r ? beltWheel(r.a, pts[0]) : { ...pts[0], r: 14 }, wb = r ? beltWheel(r.b, pts[pts.length - 1]) : { ...pts[pts.length - 1], r: 14 };
      drawBelt(this.c, wa, wb, 0, [false, false], loose);
    } else if (p.t === 'cable') drawCable(this.c, pts[0], pts[pts.length - 1], _t, false, 1, loose);
    else drawCord(this.c, pts[0], pts[pts.length - 1], undefined, loose);
  }

  /** Hooking up a link: eligible parts glow, a stretchy line follows the finger. */
  private drawLinkDraft(d: LinkDraft, t: number) {
    const c = this.c;
    c.save();
    // glow around every part that can take this link
    for (const q of d.targets) {
      const s = CATALOG[q.t].size(q);
      const pad = 8 + Math.sin(t * 6) * 2.5;
      const round = q.t === 'gear' || q.t === 'motor' || q.t === 'wheel' || q.t === 'hamster';
      c.save();
      c.translate(q.x, q.y);
      c.rotate(deg(q.a));
      c.beginPath();
      if (round) c.arc(0, 0, s.w / 2 + pad, 0, 7);
      else c.roundRect(-s.w / 2 - pad, -s.h / 2 + (s.oy ?? 0) - pad, s.w + pad * 2, s.h + pad * 2, 14);
      c.fillStyle = 'rgba(6,214,160,.22)'; c.fill();
      c.lineWidth = 4; c.strokeStyle = 'rgba(6,214,160,.95)';
      c.setLineDash([10, 8]); c.lineDashOffset = -t * 24; c.stroke();
      c.restore();
    }
    c.lineCap = 'round';
    const last = d.pts[d.pts.length - 1];
    if (last && d.finger) {
      // the stretchy line from the last hooked end to the finger
      const col = d.ok === false ? '#ef233c' : d.kind === 'belt' ? '#7a4e2d' : d.kind === 'cable' ? '#ffb703' : '#d4a373';
      c.beginPath(); d.pts.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.lineTo(d.finger.x, d.finger.y);
      c.strokeStyle = INK; c.lineWidth = 8; c.stroke();
      c.strokeStyle = col; c.lineWidth = 4.5; c.setLineDash([12, 8]); c.lineDashOffset = -t * 40; c.stroke();
      c.setLineDash([]);
    }
    for (const q of d.pts) { c.beginPath(); c.arc(q.x, q.y, 9, 0, 7); c.fillStyle = '#06d6a0'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
    if (d.finger) {
      const f = d.finger;
      c.beginPath(); c.arc(f.x, f.y, 14 + Math.sin(t * 8) * 2, 0, 7);
      c.fillStyle = d.ok === true ? 'rgba(6,214,160,.85)' : d.ok === false ? 'rgba(239,35,60,.85)' : 'rgba(255,255,255,.85)';
      c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      c.fillStyle = INK; c.font = 'bold 16px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(d.ok === false ? '✕' : d.ok ? '✓' : '+', f.x, f.y + 1);
    }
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
      // animal friends: floating hearts, drops of sweat, a bark, a squeak, a song
      case 'heart': this.particles.push({ x: e.x + (Math.random() - 0.5) * 16, y: e.y, vx: (Math.random() - 0.5) * 0.6, vy: -1.1, life: 0, max: 70, color: '#ff4d8d', size: 11, kind: 'heart', rot: 0 }); break;
      case 'sweat': for (const k of [-1, 1]) this.particles.push({ x: e.x + k * 6, y: e.y, vx: k * 1.4, vy: -2.2, life: 0, max: 34, color: '#4cc9f0', size: 7, kind: 'drop', rot: 0 }); break;
      case 'woof': this.particles.push({ x: e.x, y: e.y - 20, vx: 0, vy: -0.7, life: 0, max: 70, color: '#ffd166', size: 26, kind: 'text', rot: 0, txt: getLang() === 'es' ? '¡Guau!' : 'Woof!' }); add(6, ['#ffd166', '#fff'], 'star', 3, 6); break;
      case 'squeak': this.particles.push({ x: e.x, y: e.y - 10, vx: 0, vy: -0.6, life: 0, max: 60, color: '#ff8fab', size: 22, kind: 'text', rot: 0, txt: getLang() === 'es' ? '¡Iii!' : 'Eek!' }); add(5, ['#ffd166', '#fff'], 'star', 3, 5); break;
      case 'chirp': for (let i = 0; i < 2; i++) this.particles.push({ x: e.x + i * 10, y: e.y - 6, vx: 0.4 + i * 0.3, vy: -1.2 - i * 0.3, life: 0, max: 60, color: '#8e7dff', size: 18, kind: 'note', rot: 0, txt: i ? '♫' : '♪' }); break;
      case 'yelp': add(5, ['#fff'], 'dot', 2.5, 4); break;
      case 'ding':
        this.particles.push({ x: e.x + 30, y: e.y - 30, vx: 0.5, vy: -0.8, life: 0, max: 60, color: '#ffd166', size: 22, kind: 'text', rot: 0, txt: getLang() === 'es' ? '¡Talán!' : 'Ding!' });
        add(8, ['#ffd166', '#fff'], 'star', 3.5, 6);
        if ((e.power ?? 0) > 8) this.shake = Math.max(this.shake, 3);
        break;
      case 'confetti': {
        // a cone of confetti and streamers out of the barrel
        const n = renderPrefs.calm ? 14 : 46;
        for (let i = 0; i < n; i++) {
          const a = (e.dir ?? -0.8) + (Math.random() - 0.5) * 0.9, sp = 4 + Math.random() * 7;
          this.particles.push({ x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 70 + Math.random() * 50, color: ['#ff6fae', '#ffd166', '#06d6a0', '#3fa9f5', '#8e7dff'][i % 5], size: 8, kind: i % 4 ? 'conf' : 'star', rot: Math.random() * 6 });
        }
        this.shake = Math.max(this.shake, 5);
        break;
      }
      case 'drip': add(e.power ? 3 : 4, ['#90e0ef', '#fff'], 'dot', e.power ? 1.6 : 2.2, 4); break;
      case 'fill':
        add(16, ['#4cc9f0', '#ffd60a', '#fff'], 'star', 4, 7);
        this.particles.push({ x: e.x, y: e.y - 16, vx: 0, vy: -0.7, life: 0, max: 70, color: '#4cc9f0', size: 24, kind: 'text', rot: 0, txt: getLang() === 'es' ? '¡Lleno!' : 'Full!' });
        break;
      case 'bloom':
        add(14, ['#ff6fae', '#ffd166', '#fff'], 'star', 3.5, 7);
        for (let i = 0; i < 3; i++) this.particles.push({ x: e.x + (i - 1) * 14, y: e.y, vx: (i - 1) * 0.4, vy: -1.1, life: 0, max: 70, color: '#ff4d8d', size: 10, kind: 'heart', rot: 0 });
        break;
      case 'sizzle': for (let i = 0; i < 2; i++) this.particles.push({ x: e.x + (Math.random() - 0.5) * 10, y: e.y, vx: (Math.random() - 0.5) * 0.5, vy: -1.2, life: 0, max: 30, color: 'rgba(255,255,255,.8)', size: 7, kind: 'dot', rot: 0 }); break;
      case 'spot': this.particles.push({ x: e.x, y: e.y, vx: 0, vy: -0.5, life: 0, max: 45, color: '#ffd166', size: 26, kind: 'text', rot: 0, txt: '!' }); break;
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
      p.vy += p.kind === 'conf' ? 0.08 : p.kind === 'heart' || p.kind === 'text' || p.kind === 'note' ? -0.004 : 0.15;
      p.vx *= 0.98;
      p.rot += 0.15;
      c.save();
      c.globalAlpha = Math.max(0, 1 - p.life / p.max);
      c.fillStyle = p.color;
      c.translate(p.x, p.y);
      if (p.kind === 'heart') { heart(c, 0, 0, p.size * (p.life < 8 ? p.life / 8 : 1)); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); c.restore(); continue; }
      if (p.kind === 'drop') { c.beginPath(); c.moveTo(0, -p.size); c.quadraticCurveTo(p.size * 0.8, 0, 0, p.size * 0.6); c.quadraticCurveTo(-p.size * 0.8, 0, 0, -p.size); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.restore(); continue; }
      if (p.kind === 'text' || p.kind === 'note') {
        const pop = p.life < 8 ? 0.6 + (p.life / 8) * 0.5 : 1.1 - Math.min(0.1, (p.life - 8) / 80);
        c.scale(pop, pop); c.rotate(Math.sin(p.life * 0.15) * 0.08);
        c.font = `900 ${p.size}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        c.lineWidth = p.size * 0.24; c.strokeStyle = INK; c.strokeText(p.txt ?? '', 0, 0); c.fillText(p.txt ?? '', 0, 0);
        c.restore(); continue;
      }
      c.rotate(p.rot);
      if (p.kind === 'star') { star(c, 0, 0, p.size, p.size / 2.2, 5); c.fill(); }
      else if (p.kind === 'conf') c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      else { c.beginPath(); c.arc(0, 0, p.size / 2, 0, 7); c.fill(); }
      c.restore();
    }
  }
}

const isSpinner = (t: Placement['t']) => t === 'motor' || t === 'gear' || t === 'wheel' || t === 'generator' || t === 'windmill' || t === 'hamster';
function linkMid(p: Placement) {
  const pts = linkPoints(p), a = pts[0], b = pts[pts.length - 1];
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function heart(c: C, x: number, y: number, s: number) {
  c.beginPath();
  c.moveTo(x, y + s * 0.7);
  c.bezierCurveTo(x - s * 1.2, y - s * 0.1, x - s * 0.6, y - s * 1.0, x, y - s * 0.35);
  c.bezierCurveTo(x + s * 0.6, y - s * 1.0, x + s * 1.2, y - s * 0.1, x, y + s * 0.7);
  c.closePath();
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
