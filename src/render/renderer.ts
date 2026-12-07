import { canvasDpr, renderPrefs } from './prefs';
import { BALL_LAB, CATALOG } from '../core/catalog';
import { BOARD_H, BOARD_W, FLOOR_Y, Simulation, pipeOutlet, toWorld, type FxEvent, type PartInstance } from '../core/simulation';
import type { Placement } from '../core/types';
import { corners } from '../core/geometry';
import { INK, bolt, deg, drawBelt, drawCable, drawCord, drawPart, drawPendulum, drawSeesaw, drawTie, star } from './art';
import { POWERED_DEVICES, beltWheel, cableCurve, linkPoints, resolveLink } from '../core/links';
import { mulberry } from './renderer.math';
import { alpha, frameTile, mix, paintBackground, paintGround } from './backgrounds';
import { drawLowPoly, LOWPOLY } from './lowpolyScene';
import { getLang } from '../i18n';
import { clampView, homeView, isZoomed, viewXform, type Fit, type View } from './view';

type C = CanvasRenderingContext2D;

interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number; kind: 'dot' | 'star' | 'conf' | 'heart' | 'drop' | 'text' | 'note' | 'ring' | 'puff'; rot: number; txt?: string }

export interface Overlay {
  selected?: Placement | null;
  invalid?: Placement | null;
  /** the player's parts that can't stay where they are (overlapping or off the board): drawn in red. pulse 0..1 makes them throb */
  bad?: Placement[];
  badPulse?: number;
  ghost?: Placement | null;
  trails?: boolean;
  arrows?: boolean;
  /** "¿Por qué funcionó?": each moving thing's weight too (blue, down; a balloon's lift, green, up) */
  forces?: boolean;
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
  /** "ghost of the previous attempt": where the moving parts went last run (faint grey dots) */
  prevPaths?: { pts: { x: number; y: number }[] }[];
  /** how strong to draw them (0..1): fainter while the new run plays */
  prevAlpha?: number;
  /** "¡casi!": the closest point a failed run got to a goal, with a dotted line to the goal */
  nearMiss?: { at: { x: number; y: number }; target?: { x: number; y: number }; age: number } | null;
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
  // off Earth: levels and challenges with another gravity (see gravityTheme)
  { sky: ['#070b1e', '#232c52'], ground: '#b3b1ba', ground2: '#94929d', frame: '#141a33', deco: 'moon' },
  { sky: ['#120b26', '#5a3550'], ground: '#6d6f86', ground2: '#55576b', frame: '#2a1a3a', deco: 'jupiter' },
  { sky: ['#c97b5a', '#f3c8a2'], ground: '#c4683f', ground2: '#a55531', frame: '#5a2216', deco: 'mars' },
  { sky: ['#03061a', '#0c1638'], ground: '#5b6380', ground2: '#454c66', frame: '#0a0f22', deco: 'orbit' },
];

/** where a level with another gravity happens: the Moon, Mars, Jupiter or in orbit (null: on Earth) */
export function gravityTheme(g: number | undefined): number | null {
  if (g === undefined || Math.abs(g - 1) < 0.05) return null;
  if (g < 0.05) return 13;
  if (g < 0.27) return 10;
  if (g < 0.7) return 12;
  return 11;
}

/** how long a part takes to land when it is put on the board (ms) */
const LAND_MS = 380;

export class Renderer {
  c: C;
  scale = 1;
  ox = 0;
  oy = 0;
  dpr = 1;
  private bg?: HTMLCanvasElement;
  private bgTheme = -1;
  private particles: Particle[] = [];
  /** a holiday level: a string of coloured lights across the top of the board */
  holiday = false;
  /** when this board opened: the low-poly planets assemble from flying triangles (lowpolyScene.ts) */
  private bornAt = performance.now();
  /** parts just put on the board: when (ms), for the little drop and squash (see land()) */
  private lands = new Map<Placement, number>();
  private trails = new Map<number, { x: number; y: number }[]>();
  private shake = 0;
  /** per-object squash & stretch after impacts: id -> state */
  private squash = new Map<number, { vx: number; vy: number; amt: number; dir: number }>();
  private ambient: { x: number; y: number; vx: number; vy: number; s: number; ph: number }[] = [];
  private ambientTheme = -1;
  /** battery-saver state the canvas was sized for (a change re-sizes it) */
  private liteAt = false;
  private frameCv?: HTMLCanvasElement;
  private frameKey = '';
  /** where the whole board sits at 1× (also the viewport when zoomed in); see view.ts */
  fit: Fit = { scale: 1, ox: 0, oy: 0, w: BOARD_W, h: BOARD_H };
  /** the camera: zoom and the board point at the centre of the viewport */
  view: View = homeView(BOARD_W, BOARD_H);
  /** a background painted at the zoomed resolution for exactly the current view (sharp when zoomed) */
  private zbg?: HTMLCanvasElement;
  private zbgKey = '';
  private viewAt = 0;
  /** ms the view must stay still before the sharp background is painted */
  static SETTLE_MS = 180;

  constructor(public canvas: HTMLCanvasElement, public theme = 0) {
    this.c = canvas.getContext('2d')!;
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    this.dpr = canvasDpr();
    this.liteAt = renderPrefs.lite;
    this.canvas.width = Math.round(r.width * this.dpr);
    this.canvas.height = Math.round(r.height * this.dpr);
    // the whole frame shows with the same gap on every side: the mat (6px all round, see drawFrame)
    // plus its shadow (6px more to the right and below) plus breathing room (a bit less on short phones)
    const gap = r.width > 700 && r.height > 420 ? 12 : 8;
    const near = 6 + gap, far = 12 + gap;
    // the compact phone layout lays the goal over the top of the stage: keep the board below it
    const top = near + (parseFloat(getComputedStyle(this.canvas).getPropertyValue('--board-top')) || 0);
    const scale = Math.min((r.width - near - far) / BOARD_W, (r.height - top - far) / BOARD_H);
    const w = BOARD_W * scale, h = BOARD_H * scale;
    this.fit = { scale, ox: near + (r.width - near - far - w) / 2, oy: top + (r.height - top - far - h) / 2, w, h };
    this.applyView();
    this.bgTheme = -1;
  }

  /** set the camera (clamped); the sharp background follows once the view settles */
  setView(v: View) {
    const nv = clampView(v, BOARD_W, BOARD_H);
    if (nv.z === this.view.z && nv.cx === this.view.cx && nv.cy === this.view.cy) return;
    this.view = nv;
    this.applyView();
  }
  get zoomed() { return isZoomed(this.view); }
  private applyView() {
    const x = viewXform(this.fit, this.view);
    this.scale = x.scale; this.ox = x.ox; this.oy = x.oy;
    this.viewAt = performance.now();
  }
  /** the on-screen rectangle the board is shown in (CSS px): the whole board at 1×, the viewport when zoomed */
  viewRect() {
    if (!this.zoomed) return { x: this.ox, y: this.oy, w: BOARD_W * this.scale, h: BOARD_H * this.scale };
    return { x: this.fit.ox, y: this.fit.oy, w: this.fit.w, h: this.fit.h };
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
    this.lands.clear();
    this.particles = [];
    this.trails.clear();
    this.shake = 0;
  }

  // ------------------------------------------------------------------ bg
  private buildBg() {
    // the whole board at the 1× scale (when zoomed it is magnified, a bit soft, until the sharp one is ready)
    const s = this.scale / this.view.z;
    const cv = document.createElement('canvas');
    cv.width = Math.round(BOARD_W * s * this.dpr);
    cv.height = Math.round(BOARD_H * s * this.dpr);
    const c = cv.getContext('2d')!;
    c.scale(s * this.dpr, s * this.dpr);
    this.paintBg(c);
    this.bg = cv;
    this.bgTheme = this.theme;
    this.zbgKey = '';
  }

  private paintBg(c: C) {
    const th = THEMES[this.theme] ?? THEMES[0];
    paintBackground(c, th.deco, mulberry(this.theme * 999 + 7));
    paintGround(c, th, mulberry(this.theme * 131 + 5));
  }

  private zbgKeyNow() {
    return `${this.theme}|${this.dpr}|${this.scale.toFixed(4)}|${this.ox.toFixed(2)}|${this.oy.toFixed(2)}|${this.fit.ox}|${this.fit.oy}|${this.fit.w}|${this.fit.h}`;
  }

  /** only the visible part of the board, painted at the zoomed resolution (viewport-sized, so memory stays small) */
  private buildZoomBg() {
    const vr = this.viewRect();
    const cv = this.zbg ?? document.createElement('canvas');
    cv.width = Math.max(1, Math.round(vr.w * this.dpr));
    cv.height = Math.max(1, Math.round(vr.h * this.dpr));
    const c = cv.getContext('2d')!;
    c.setTransform(this.scale * this.dpr, 0, 0, this.scale * this.dpr, (this.ox - vr.x) * this.dpr, (this.oy - vr.y) * this.dpr);
    this.paintBg(c);
    this.zbg = cv;
    this.zbgKey = this.zbgKeyNow();
  }

  // ---------------------------------------------------------------- frame
  draw(sim: Simulation, t: number, ov: Overlay, running: boolean) {
    const c = this.c;
    if (!ov.thumb && this.liteAt !== renderPrefs.lite) this.resize();
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (!ov.thumb) this.drawFrame();
    if (this.bgTheme !== this.theme || !this.bg) this.buildBg();
    let sx = 0, sy = 0;
    if (renderPrefs.calm) this.shake = 0;
    if (this.shake > 0.3) { sx = (Math.random() - 0.5) * this.shake; sy = (Math.random() - 0.5) * this.shake; this.shake *= 0.85; }
    const zoomed = this.zoomed;
    // zoomed in: everything stays inside the viewport (the frame around it doesn't move)
    c.save();
    if (zoomed) {
      const vr = this.viewRect();
      c.beginPath(); c.rect(vr.x * this.dpr, vr.y * this.dpr, vr.w * this.dpr, vr.h * this.dpr); c.clip();
      if (this.zbgKey !== this.zbgKeyNow() && performance.now() - this.viewAt > Renderer.SETTLE_MS) this.buildZoomBg();
      if (this.zbgKey === this.zbgKeyNow()) c.drawImage(this.zbg!, Math.round((vr.x + sx) * this.dpr), Math.round((vr.y + sy) * this.dpr));
      else {
        const s = this.scale / this.view.z;
        c.drawImage(this.bg!, (this.ox + sx) * this.dpr, (this.oy + sy) * this.dpr, BOARD_W * s * this.view.z * this.dpr, BOARD_H * s * this.view.z * this.dpr);
      }
    } else c.drawImage(this.bg!, (this.ox + sx) * this.dpr, (this.oy + sy) * this.dpr);
    c.setTransform(this.scale * this.dpr, 0, 0, this.scale * this.dpr, (this.ox + sx) * this.dpr, (this.oy + sy) * this.dpr);
    c.save();
    c.beginPath();
    c.rect(0, -400, BOARD_W, BOARD_H + 400);
    c.clip();

    // planets that turn, the mine's crystal, the lab's wireframe: drawn over the painted background
    const deco = (THEMES[this.theme] ?? THEMES[0]).deco;
    if (LOWPOLY.has(deco)) {
      const still = renderPrefs.calm || !!ov.thumb;
      const build = still ? 1 : Math.min(1, Math.max(0, (performance.now() - this.bornAt - 250) / 1500));
      drawLowPoly(c, deco, still ? 0 : t, build, renderPrefs.lite);
    }
    if (ov.grid && !running) this.drawGrid();
    if (!renderPrefs.calm && !ov.thumb) this.drawAmbient(t);
    // the holiday season (src/season.ts): snow falling and settled on the ground (not in space)
    if (renderPrefs.snow && !ov.thumb && this.theme < 10) this.drawSnow(t);
    if (this.holiday && !ov.thumb) this.drawGarland(t);
    if (ov.prevPaths?.length) this.drawPrevPaths(ov.prevPaths, ov.prevAlpha ?? 1);
    if (ov.trails) this.drawTrails(sim, running);
    if (running && !renderPrefs.calm) { this.updateSquash(sim); if (!renderPrefs.lite) this.drawSpeedLines(sim); }

    // draw order: goals & static first, then belts and cords, then dynamic
    const layer = (t: PartInstance['type']) => (CATALOG[t].dynamic ? 2 : CATALOG[t].link ? 1 : 0);
    const order = [...sim.parts].sort((a, b) => layer(a.type) - layer(b.type));
    this.drawRays(sim, t);
    for (const inst of order) {
      if (!inst.alive && inst.type !== 'rope') continue;
      if (inst.type === 'water') continue;
      if (this.lands.size && this.lands.has(inst.p)) this.drawLanding(inst, t);
      else this.drawInstance(inst, t);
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
    if (ov.nearMiss) this.drawNearMiss(ov.nearMiss, t);
    if (ov.arrows && running) this.drawArrows(sim);
    if (ov.forces && running) this.drawWeights(sim);
    if (ov.ghost) {
      c.globalAlpha = 0.75;
      this.drawPlacement(ov.ghost, t);
      c.globalAlpha = 1;
    }
    for (const p of ov.bad ?? []) if (p !== ov.invalid && p !== ov.selected) this.outline(p, '#ef233c', ov.badPulse);
    for (const p of [ov.selected, ov.invalid]) {
      if (!p) continue;
      const bad = p === ov.invalid || !!ov.bad?.includes(p);
      this.outline(p, bad ? '#ef233c' : '#ffffff', bad ? ov.badPulse : 0);
    }
    if (ov.ghost && ov.invalid === ov.ghost) this.outline(ov.ghost, '#ef233c');
    if (ov.link) this.drawLinkDraft(ov.link, t);
    this.drawParticles();
    c.restore();
    c.restore();
    if (ov.thumb) return;
    // board border on top of everything, so the playable area reads clearly
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.lineWidth = 4;
    c.strokeStyle = INK;
    c.beginPath();
    const vr = this.viewRect();
    c.roundRect(vr.x - 2, vr.y - 2, vr.w + 4, vr.h + 4, 6);
    c.stroke();
  }

  /** The space around the board: a themed wall with a small motif, a lit mat and a solid shadow. Cached per size/theme. */
  private drawFrame() {
    const c = this.c;
    const W = this.canvas.width, H = this.canvas.height;
    const vr = this.viewRect();
    const key = `${this.theme}|${W}|${H}|${vr.x}|${vr.y}|${vr.w}|${this.dpr}`;
    if (key !== this.frameKey || !this.frameCv) {
      this.frameKey = key;
      const th = THEMES[this.theme] ?? THEMES[0];
      const cv = this.frameCv ?? document.createElement('canvas');
      cv.width = W; cv.height = H;
      const f = cv.getContext('2d')!;
      f.fillStyle = th.frame;
      f.fillRect(0, 0, W, H);
      const pat = f.createPattern(frameTile(th.deco, th.frame, this.dpr), 'repeat');
      if (pat) { f.fillStyle = pat; f.fillRect(0, 0, W, H); }
      // light from the top-left, a soft darkening toward the far corner
      const lg = f.createLinearGradient(0, 0, W, H);
      lg.addColorStop(0, 'rgba(255,255,255,.10)'); lg.addColorStop(0.5, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.16)');
      f.fillStyle = lg; f.fillRect(0, 0, W, H);
      f.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const bw = vr.w, bh = vr.h, ox = vr.x, oy = vr.y, m = 6;
      // one solid shadow, down-right
      f.fillStyle = mix(th.frame, '#000000', 0.38);
      f.beginPath(); f.roundRect(ox - m + 5, oy - m + 6, bw + m * 2, bh + m * 2, 12); f.fill();
      // a mat around the board, lit on its top-left edge
      const mat = mix(th.frame, '#fff7e8', 0.22);
      f.fillStyle = mat;
      f.beginPath(); f.roundRect(ox - m, oy - m, bw + m * 2, bh + m * 2, 12); f.fill();
      f.lineWidth = 2.5; f.strokeStyle = INK; f.stroke();
      f.strokeStyle = alpha(mix(mat, '#ffffff', 0.6), 0.8); f.lineWidth = 2; f.lineCap = 'round';
      f.beginPath(); f.moveTo(ox - m + 3, oy + bh * 0.6); f.lineTo(ox - m + 3, oy - m + 12); f.arcTo(ox - m + 3, oy - m + 3, ox - m + 12, oy - m + 3, 9); f.lineTo(ox + bw * 0.6, oy - m + 3); f.stroke();
      this.frameCv = cv;
    }
    c.drawImage(this.frameCv, 0, 0);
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
    if (p.t === 'pendulum') return drawPendulum(this.c, p.x, p.y, inst.main.position.x, inst.main.position.y);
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

  // ------------------------------------------------------------ the holiday season
  /** soft flakes drifting down (fixed seeds, so they need no state) and a snowy band on the ground */
  private drawSnow(t: number) {
    const c = this.c;
    c.save();
    // settled snow: a wavy white cap on the floor
    c.fillStyle = 'rgba(255,255,255,.92)';
    c.beginPath(); c.moveTo(0, FLOOR_Y + 8);
    for (let x = 0; x <= BOARD_W; x += 40) c.quadraticCurveTo(x + 20, FLOOR_Y - 6 - ((x / 40) % 3) * 2, x + 40, FLOOR_Y + 2);
    c.lineTo(BOARD_W, FLOOR_Y + 12); c.lineTo(0, FLOOR_Y + 12); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(160,190,230,.6)'; c.lineWidth = 2; c.stroke();
    const n = renderPrefs.lite ? 26 : 60;
    for (let i = 0; i < n; i++) {
      const sp = 22 + (i % 7) * 6, r = 2.2 + (i % 4) * 1.1;
      const y = ((i * 137.5 + t * sp) % (BOARD_H + 40)) - 20;
      const x = ((i * 211.3) % BOARD_W) + Math.sin(t * 0.8 + i) * 14;
      c.globalAlpha = 0.55 + (i % 3) * 0.15;
      c.fillStyle = '#fff';
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
    c.restore();
  }

  /** a string of coloured bulbs hanging across the top, twinkling one after another */
  private drawGarland(t: number) {
    const c = this.c, cols = ['#ef476f', '#ffd166', '#06d6a0', '#3fa9f5', '#ff8c42'];
    const sag = (x: number) => 18 + Math.sin((x / BOARD_W) * Math.PI * 4 - Math.PI / 2) * 12 + 14;
    c.save();
    c.strokeStyle = '#2d6a4f'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, sag(0));
    for (let x = 0; x <= BOARD_W; x += 20) c.lineTo(x, sag(x));
    c.stroke();
    for (let i = 0, x = 30; x < BOARD_W; x += 64, i++) {
      const y = sag(x) + 4, on = renderPrefs.calm || Math.floor(t * 3 + i) % 3 !== 0;
      if (on && !renderPrefs.lite) { c.fillStyle = `${cols[i % 5]}55`; c.beginPath(); c.arc(x, y + 9, 15, 0, 7); c.fill(); }
      c.fillStyle = '#5b5f97'; c.fillRect(x - 4, y - 3, 8, 6);
      c.fillStyle = on ? cols[i % 5] : '#c9cfe6';
      c.beginPath(); c.ellipse(x, y + 10, 7, 10, 0, 0, 7); c.fill();
      c.lineWidth = 2.5; c.strokeStyle = '#2d2347'; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x - 2.5, y + 6, 2, 3.5, -0.3, 0, 7); c.fill();
    }
    c.restore();
  }

  // ------------------------------------------------------------ putting parts down and away
  /** A part was just put on the board: it drops the last bit, squashes on landing and puffs dust. */
  land(p: Placement) {
    if (renderPrefs.calm || CATALOG[p.t].link) return;
    this.lands.set(p, performance.now());
    const cs = corners(p);
    const bottom = Math.max(...cs.map((v) => v.y)), left = Math.min(...cs.map((v) => v.x)), right = Math.max(...cs.map((v) => v.x));
    // the dust comes out from under it, a moment later (when it lands)
    setTimeout(() => this.dust(left, right, bottom), LAND_MS * 0.42);
  }

  /** A part was taken away: a cartoon "puf" where it was. */
  poof(p: Placement) {
    this.lands.delete(p);
    if (CATALOG[p.t].link) return;
    const cs = corners(p);
    const x = cs.reduce((a, v) => a + v.x, 0) / cs.length, y = cs.reduce((a, v) => a + v.y, 0) / cs.length;
    const n = renderPrefs.calm ? 3 : renderPrefs.lite ? 5 : 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      this.particles.push({ x: x + Math.cos(a) * 10, y: y + Math.sin(a) * 10, vx: Math.cos(a) * 1.6, vy: Math.sin(a) * 1.6, life: 0, max: 26, color: '#fff8ea', size: 15 + (i % 3) * 4, kind: 'puff', rot: 0 });
    }
    if (!renderPrefs.calm) for (let i = 0; i < 4; i++) {
      const a = Math.random() * Math.PI * 2;
      this.particles.push({ x, y, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3 - 1, life: 0, max: 30, color: '#ffd166', size: 7, kind: 'star', rot: Math.random() * 6 });
    }
  }

  private dust(left: number, right: number, y: number) {
    const n = renderPrefs.lite ? 2 : 3;
    for (const side of [-1, 1]) for (let i = 0; i < n; i++) {
      const x = side < 0 ? left + 6 : right - 6;
      this.particles.push({ x, y: y - 4, vx: side * (0.9 + i * 0.7), vy: -0.35 - i * 0.15, life: 0, max: 26 + i * 4, color: '#fff8ea', size: 11 + i * 4, kind: 'puff', rot: 0 });
    }
  }

  private drawLanding(inst: PartInstance, t: number) {
    const u = (performance.now() - this.lands.get(inst.p)!) / LAND_MS;
    if (u >= 1) { this.lands.delete(inst.p); this.drawInstance(inst, t); return; }
    const cs = corners(inst.p);
    const bottom = Math.max(...cs.map((v) => v.y)), cx = inst.p.x;
    // falling the last few px (stretched a bit), then a squash that springs back
    const FALL = 0.42;
    let dy = 0, sx = 1, sy = 1;
    if (u < FALL) { const v = u / FALL; dy = -16 * (1 - v * v); sx = 0.95; sy = 1.06; }
    else { const v = (u - FALL) / (1 - FALL), k = Math.sin(v * Math.PI * 1.5) * Math.pow(1 - v, 1.6) * 0.16; sx = 1 + k; sy = 1 - k; }
    const c = this.c;
    c.save();
    c.translate(cx, bottom + dy); c.scale(sx, sy); c.translate(-cx, -bottom);
    this.drawInstance(inst, t);
    c.restore();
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
    // battery saver: a few drifting bits instead of the full flurry
    for (const a of renderPrefs.lite ? this.ambient.slice(0, 5) : this.ambient) {
      const sway = Math.sin(t * 1.3 + a.ph);
      switch (th.deco) {
        case 'garden': a.x += 0.5 + sway * 0.4; a.y += 0.45 * a.s; break;
        case 'toys': case 'fair': a.x += sway * 0.5; a.y += 0.6 * a.s; break;
        case 'wind': a.x += 3.2 * a.s; a.y += sway * 0.3; break;
        case 'factory': a.x += sway * 0.3; a.y -= 0.45 * a.s; break;
        case 'sea': a.x += 0.35 + sway * 0.2; a.y += sway * 0.12; break;
        case 'blueprint': a.x += sway * 0.15; a.y -= 0.2 * a.s; break;
        case 'mine': a.x += sway * 0.25; a.y -= 0.3 * a.s; break;
        case 'clock': a.x += 0.4 + sway * 0.3; a.y += 0.35 * a.s; break;
        default: a.x += sway * 0.2; a.y -= 0.15; break;
      }
      if (a.x > BOARD_W + 20) a.x = -20; if (a.x < -20) a.x = BOARD_W + 20;
      if (a.y > FLOOR_Y) a.y = -10; if (a.y < -10) a.y = FLOOR_Y;
      c.globalAlpha = 0.6;
      switch (th.deco) {
        case 'garden': {
          // petals and little leaves: one colour, one highlight
          const pink = a.ph > 3;
          c.save(); c.translate(a.x, a.y); c.rotate(t + a.ph);
          c.fillStyle = pink ? '#ffafcc' : '#a7c957'; c.beginPath(); c.ellipse(0, 0, 6 * a.s, 3.2 * a.s, 0, 0, 7); c.fill();
          c.fillStyle = pink ? '#ffe0ec' : '#d4ec9a'; c.beginPath(); c.ellipse(-2 * a.s, -1 * a.s, 2.4 * a.s, 1.2 * a.s, 0, 0, 7); c.fill();
          c.restore(); break;
        }
        case 'toys':
          // soap bubbles with a window glint
          c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(a.x, a.y, 8 * a.s, 0, 7); c.stroke();
          c.fillStyle = 'rgba(255,255,255,.25)'; c.fill();
          c.fillStyle = '#fff'; c.beginPath(); c.arc(a.x - 3 * a.s, a.y - 3 * a.s, 1.8 * a.s, 0, 7); c.fill(); break;
        case 'wind':
          if (a.ph > 2) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(a.x + 20, a.y - 6, a.x + 46 * a.s, a.y); c.stroke(); }
          else { c.save(); c.translate(a.x, a.y); c.rotate(t * 3 + a.ph); c.fillStyle = '#9ed8a0'; c.beginPath(); c.ellipse(0, 0, 7 * a.s, 3.5 * a.s, 0, 0, 7); c.fill(); c.restore(); }
          break;
        case 'factory': c.fillStyle = '#fff'; c.globalAlpha = 0.28; c.beginPath(); c.arc(a.x, a.y, 12 * a.s, 0, 7); c.arc(a.x + 9 * a.s, a.y - 5 * a.s, 8 * a.s, 0, 7); c.fill(); break;
        case 'fair':
          c.fillStyle = ['#ffd166', '#2ec4b6', '#4cc9f0', '#ef476f'][Math.floor(a.ph) % 4];
          c.save(); c.translate(a.x, a.y); c.rotate(t * 2 + a.ph); c.scale(1, Math.cos(t * 4 + a.ph)); c.fillRect(-4.5, -2.5, 9, 5); c.restore(); break;
        case 'sea': c.fillStyle = '#fff'; c.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2.5 + a.ph); star(c, a.x, a.y, 4.5 * a.s, 1.5 * a.s, 4); c.fill(); break;
        case 'mine': {
          const k = 0.5 + 0.5 * Math.sin(t * 3 + a.ph);
          c.fillStyle = a.ph > 3 ? '#7ae7ff' : '#ffd166';
          c.globalAlpha = 0.15 * k; c.beginPath(); c.arc(a.x, a.y, 7 * a.s, 0, 7); c.fill();
          c.globalAlpha = 0.35 + 0.45 * k; c.beginPath(); c.arc(a.x, a.y, 2.3 * a.s, 0, 7); c.fill(); break;
        }
        case 'clock': c.fillStyle = '#fff3d6'; c.globalAlpha = 0.3 + 0.25 * Math.sin(t * 2 + a.ph); c.beginPath(); c.arc(a.x, a.y, 2.2 * a.s, 0, 7); c.fill(); break;
        case 'blueprint': c.strokeStyle = '#dcecff'; c.globalAlpha = 0.3; c.lineWidth = 2; c.beginPath(); c.moveTo(a.x - 4, a.y); c.lineTo(a.x + 4, a.y); c.moveTo(a.x, a.y - 4); c.lineTo(a.x, a.y + 4); c.stroke(); break;
        default: c.fillStyle = '#fff'; c.globalAlpha = 0.3 + 0.4 * Math.sin(t * 2 + a.ph); star(c, a.x, a.y, 4 * a.s, 1.4 * a.s, 4); c.fill();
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
      for (const [w, col] of (renderPrefs.lite ? [[6, 'rgba(255,230,120,.8)'], [2, '#fffbe6']] : [[14, 'rgba(255,214,10,.25)'], [6, 'rgba(255,230,120,.8)'], [2, '#fffbe6']]) as [number, string][]) {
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
      if (renderPrefs.lite) {
        // battery saver: a flat dot instead of the soft glow
        c.fillStyle = h.on ? 'rgba(255,159,28,.85)' : 'rgba(255,214,10,.7)'; c.beginPath(); c.arc(h.x, h.y, r * 0.5, 0, 7); c.fill();
      } else {
        const g = c.createRadialGradient(h.x, h.y, 1, h.x, h.y, r);
        g.addColorStop(0, h.on ? 'rgba(255,255,255,1)' : 'rgba(255,250,220,.95)');
        g.addColorStop(0.35, h.on ? 'rgba(255,159,28,.9)' : 'rgba(255,214,10,.7)');
        g.addColorStop(1, 'rgba(255,159,28,0)');
        c.fillStyle = g; c.beginPath(); c.arc(h.x, h.y, r, 0, 7); c.fill();
      }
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

  outline(p: Placement, color: string, pulse = 0) {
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
    if (color === '#ef233c') { c.fillStyle = `rgba(239,35,60,${(0.18 + 0.3 * (pulse ?? 0)).toFixed(2)})`; c.fill(); }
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

  /** the previous attempt's paths: small grey dots with a soft light halo so they read on any background */
  private drawPrevPaths(paths: { pts: { x: number; y: number }[] }[], a: number) {
    const c = this.c;
    // sized in screen pixels, so the dots read the same on a phone and on a big tablet
    const px = 1 / Math.max(0.2, this.scale);
    const r = Math.max(2.6, 2.6 * px), gap = Math.max(14, 11 * px);
    c.save();
    for (const path of paths) {
      let last: { x: number; y: number } | null = null;
      for (const q of path.pts) {
        if (last && Math.hypot(q.x - last.x, q.y - last.y) < gap) continue;
        last = q;
        c.fillStyle = `rgba(255,255,255,${0.55 * a})`;
        c.beginPath(); c.arc(q.x, q.y, r + 1.4 * px, 0, 7); c.fill();
        c.fillStyle = `rgba(80,86,100,${0.7 * a})`;
        c.beginPath(); c.arc(q.x, q.y, r, 0, 7); c.fill();
      }
    }
    c.restore();
  }

  /** "¡casi!": a pulsing marker where the run came closest, a dotted line to the goal (fades out) */
  private drawNearMiss(nm: { at: { x: number; y: number }; target?: { x: number; y: number }; age: number }, t: number) {
    const c = this.c;
    const fade = nm.age < 0.3 ? nm.age / 0.3 : nm.age > 3.4 ? Math.max(0, (4 - nm.age) / 0.6) : 1;
    if (fade <= 0) return;
    const calm = renderPrefs.calm;
    // sized in screen pixels (at least), so it reads on a small phone too
    const px = Math.max(1, 1 / Math.max(0.2, this.scale));
    const pulse = calm ? 0 : Math.sin(t * 7);
    c.save();
    c.globalAlpha = fade;
    c.lineCap = 'round';
    const { at, target } = nm;
    if (target && Math.hypot(target.x - at.x, target.y - at.y) > 10 * px) {
      c.setLineDash([0.1, 9 * px]);
      c.lineDashOffset = calm ? 0 : -t * 24 * px;
      c.strokeStyle = 'rgba(255,255,255,.95)';
      c.lineWidth = 7 * px;
      c.beginPath(); c.moveTo(at.x, at.y); c.lineTo(target.x, target.y); c.stroke();
      c.strokeStyle = '#ff6b35';
      c.lineWidth = 4 * px;
      c.beginPath(); c.moveTo(at.x, at.y); c.lineTo(target.x, target.y); c.stroke();
      c.setLineDash([]);
      c.fillStyle = '#fff';
      c.beginPath(); c.arc(target.x, target.y, 6 * px, 0, 7); c.fill();
      c.fillStyle = '#ff6b35';
      c.beginPath(); c.arc(target.x, target.y, 4 * px, 0, 7); c.fill();
    }
    const r = Math.max(22, 15 * px) + pulse * 2.5 * px;
    c.setLineDash([]);
    c.lineWidth = 7 * px;
    c.strokeStyle = 'rgba(255,255,255,.9)';
    c.beginPath(); c.arc(at.x, at.y, r, 0, 7); c.stroke();
    c.lineWidth = 4 * px;
    c.strokeStyle = '#ff6b35';
    c.beginPath(); c.arc(at.x, at.y, r, 0, 7); c.stroke();
    if (!calm) {
      // an expanding ripple
      const k = (t * 1.2) % 1;
      c.globalAlpha = fade * (1 - k) * 0.8;
      c.lineWidth = 3 * px;
      c.beginPath(); c.arc(at.x, at.y, r + k * 14 * px, 0, 7); c.stroke();
    }
    c.restore();
  }

  /** weight arrows: down for everything that falls (longer with stronger gravity), up for a balloon */
  private drawWeights(sim: Simulation) {
    const c = this.c;
    c.save();
    c.lineWidth = 4;
    for (const inst of sim.parts) {
      if (!CATALOG[inst.type].dynamic || !inst.alive || inst.type === 'water') continue;
      const b = inst.main;
      const up = inst.type === 'balloon';
      // from its edge (not hidden under it), longer with stronger gravity
      const len = (up ? -1 : 1) * Math.min(90, 46 * Math.sqrt(Math.max(0.1, sim.gravity)));
      const x = b.position.x, y0 = up ? b.bounds.min.y : b.bounds.max.y, y1 = y0 + len, col = up ? '#06d6a0' : '#3a86ff';
      c.lineWidth = 7; c.strokeStyle = '#2d2347'; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke();
      c.lineWidth = 4;
      c.strokeStyle = col; c.fillStyle = col;
      c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke();
      const d = Math.sign(len);
      c.beginPath(); c.moveTo(x, y1 + d * 10); c.lineTo(x - 8, y1 - d * 2); c.lineTo(x + 8, y1 - d * 2); c.fill();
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
      else if (renderPrefs.lite) n = Math.ceil(n / 2);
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
      case 'woof': this.particles.push({ x: e.x, y: e.y - 20, vx: 0, vy: -0.7, life: 0, max: 70, color: '#ffd166', size: 26, kind: 'text', rot: 0, txt: ({ es: '¡Guau!', en: 'Woof!', pt: 'Au au!', fr: 'Ouaf !', it: 'Bau!' })[getLang()] }); add(6, ['#ffd166', '#fff'], 'star', 3, 6); break;
      case 'squeak': this.particles.push({ x: e.x, y: e.y - 10, vx: 0, vy: -0.6, life: 0, max: 60, color: '#ff8fab', size: 22, kind: 'text', rot: 0, txt: ({ es: '¡Iii!', en: 'Eek!', pt: 'Iiih!', fr: 'Hiii !', it: 'Iiih!' })[getLang()] }); add(5, ['#ffd166', '#fff'], 'star', 3, 5); break;
      case 'chirp': for (let i = 0; i < 2; i++) this.particles.push({ x: e.x + i * 10, y: e.y - 6, vx: 0.4 + i * 0.3, vy: -1.2 - i * 0.3, life: 0, max: 60, color: '#8e7dff', size: 18, kind: 'note', rot: 0, txt: i ? '♫' : '♪' }); break;
      case 'yelp': add(5, ['#fff'], 'dot', 2.5, 4); break;
      case 'ding':
        this.particles.push({ x: e.x + 30, y: e.y - 30, vx: 0.5, vy: -0.8, life: 0, max: 60, color: '#ffd166', size: 22, kind: 'text', rot: 0, txt: ({ es: '¡Talán!', en: 'Ding!', pt: 'Blém!', fr: 'Ding !', it: 'Din don!' })[getLang()] });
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
        this.particles.push({ x: e.x, y: e.y - 16, vx: 0, vy: -0.7, life: 0, max: 70, color: '#4cc9f0', size: 24, kind: 'text', rot: 0, txt: ({ es: '¡Lleno!', en: 'Full!', pt: 'Cheio!', fr: 'Plein !', it: 'Pieno!' })[getLang()] });
        break;
      case 'bloom':
        add(14, ['#ff6fae', '#ffd166', '#fff'], 'star', 3.5, 7);
        for (let i = 0; i < 3; i++) this.particles.push({ x: e.x + (i - 1) * 14, y: e.y, vx: (i - 1) * 0.4, vy: -1.1, life: 0, max: 70, color: '#ff4d8d', size: 10, kind: 'heart', rot: 0 });
        break;
      case 'sizzle': for (let i = 0; i < 2; i++) this.particles.push({ x: e.x + (Math.random() - 0.5) * 10, y: e.y, vx: (Math.random() - 0.5) * 0.5, vy: -1.2, life: 0, max: 30, color: 'rgba(255,255,255,.8)', size: 7, kind: 'dot', rot: 0 }); break;
      case 'spot': this.particles.push({ x: e.x, y: e.y, vx: 0, vy: -0.5, life: 0, max: 45, color: '#ffd166', size: 26, kind: 'text', rot: 0, txt: '!' }); break;
      case 'goal': {
        // a goal just met: a ring that opens, stars and a check that pops over the spot
        const ring = (size: number, max: number, color: string) => this.particles.push({ x: e.x, y: e.y, vx: 0, vy: 0, life: 0, max, color, size, kind: 'ring', rot: 0 });
        ring(70, 34, '#ffd166'); if (!renderPrefs.calm) ring(110, 46, '#ffffff');
        add(14, ['#ffd166', '#06d6a0', '#fff'], 'star', 5, 9);
        this.particles.push({ x: e.x, y: e.y - 46, vx: 0, vy: -0.5, life: 0, max: 70, color: '#06d6a0', size: 40, kind: 'text', rot: 0, txt: '✔' });
        this.shake = Math.max(this.shake, 4);
        break;
      }
      case 'goalAll': {
        // the machine did it: a big word over the board and a burst from the last goal
        const words = { es: ['¡Funcionó!', '¡Lo lograste!', '¡Genial!'], en: ['It works!', 'You did it!', 'Brilliant!'], pt: ['Funcionou!', 'Conseguiu!', 'Genial!'], fr: ['Ça marche !', 'Tu as réussi !', 'Génial !'], it: ['Funziona!', 'Ce l’hai fatta!', 'Fantastico!'] }[getLang()];
        this.particles.push({ x: BOARD_W / 2, y: BOARD_H * 0.36, vx: 0, vy: -0.15, life: 0, max: 110, color: '#ffd166', size: 74, kind: 'text', rot: 0, txt: words[(e.power ?? 0) % words.length] });
        add(renderPrefs.calm ? 8 : 34, ['#ff6fae', '#ffd166', '#06d6a0', '#3fa9f5', '#8e7dff'], 'conf', 9, 10);
        this.shake = Math.max(this.shake, renderPrefs.calm ? 0 : 7);
        break;
      }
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
    // battery saver: never more than a handful of particles at once (the oldest go first)
    if (renderPrefs.lite && this.particles.length > 70) this.particles = this.particles.slice(-70);
    for (const p of this.particles) {
      p.life++;
      p.x += p.vx;
      p.y += p.vy;
      if (p.kind === 'puff') p.vy *= 0.9;
      p.vy += p.kind === 'puff' ? -0.01 : p.kind === 'conf' ? 0.08 : p.kind === 'ring' ? 0 : p.kind === 'heart' || p.kind === 'text' || p.kind === 'note' ? -0.004 : 0.15;
      p.vx *= 0.98;
      p.rot += 0.15;
      c.save();
      c.globalAlpha = Math.max(0, 1 - p.life / p.max);
      c.fillStyle = p.color;
      c.translate(p.x, p.y);
      if (p.kind === 'heart') { heart(c, 0, 0, p.size * (p.life < 8 ? p.life / 8 : 1)); c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); c.restore(); continue; }
      if (p.kind === 'puff') {
        // a soft cloud that swells and fades
        const k = p.life / p.max, r = p.size * (0.55 + 0.7 * Math.sqrt(k));
        c.globalAlpha = Math.max(0, 0.95 * (1 - k * k));
        c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = p.color; c.fill();
        c.lineWidth = 2; c.strokeStyle = 'rgba(45,35,71,.22)'; c.stroke();
        c.restore(); continue;
      }
      if (p.kind === 'ring') {
        const k = p.life / p.max, r = p.size * (0.25 + 0.95 * (1 - (1 - k) * (1 - k)));
        c.globalAlpha = Math.max(0, 1 - k);
        c.beginPath(); c.arc(0, 0, r, 0, 7); c.lineWidth = 10 * (1 - k) + 2; c.strokeStyle = p.color; c.stroke();
        c.restore(); continue;
      }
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
export { mulberry } from './renderer.math';
export { renderPrefs } from './prefs';
