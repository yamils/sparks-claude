import { audio } from '../audio';
import { BOARD_H, BOARD_W, STEPS_PER_SEC, Simulation } from '../core/simulation';
import type { Placement } from '../core/types';
import { Renderer } from '../render/renderer';
import { canvasDpr, noteFrame, renderPrefs } from '../render/prefs';

/**
 * A live chain-reaction machine running behind the title menu: the game shows
 * what it is about before anyone reads a word. It sits on the right of the
 * board (the menu panel and Chispa take the left), loops silently, and a tap
 * relaunches it with sound. It is a toy: nothing here touches progress.
 */
const LAYOUT: Placement[] = [
  { t: 'ball', x: 730, y: 200 },
  { t: 'plank', x: 800, y: 290, a: 20, w: 240 },
  { t: 'plank', x: 850, y: 450, a: 340, w: 240 },
  { t: 'plank', x: 640, y: 500, a: 90, w: 200 },
  { t: 'plank', x: 800, y: 620, a: 18, w: 300 },
  ...[1040, 1080, 1120, 1160, 1200].map((x) => ({ t: 'domino' as const, x, y: 737 })),
  { t: 'button', x: 1250, y: 760 },
  { t: 'plank', x: 1110, y: 250, w: 300 },
  { t: 'fan', x: 990, y: 300, off: true },
  { t: 'balloon', x: 1080, y: 320 },
  { t: 'cactus', x: 1235, y: 290, a: 180 },
  { t: 'lamp', x: 1200, y: 560 },
];
/**
 * The canvas is shown mirrored (CSS scaleX(-1)) so the backyard's sun ends up top-right and,
 * when zoomed out, the gap opens on the plain right edge of the board. The machine is laid out
 * above as seen on screen, so here it is mirrored on the board to come out the right way round.
 */
const MACHINE: Placement[] = LAYOUT.map((p) => ({ ...p, x: BOARD_W - p.x, ...(p.a ? { a: (360 - p.a) % 360 } : {}), ...(p.t === 'fan' ? { f: !p.f } : {}) }));

/** seconds before the machine loops (it is all over by ~6 s) */
const LOOP = 9;
/** left edge of the machine (as seen on screen) */
const MACHINE_X = 620;

export class TitleDemo {
  private r: Renderer;
  private sim = new Simulation({ parts: MACHINE, goals: [] });
  private raf = 0;
  private last = 0;
  private acc = 0;
  private dead = false;
  private ro: ResizeObserver;
  /** calm mode / reduced motion: the machine stands still until someone taps it */
  private still: boolean;
  /** a tap started this run: play it once, with sound */
  private live = false;
  /** battery-saver state the canvas was sized for */
  private liteAt = false;

  /** `clearLeft` = how many px on the left are taken by the menu and Chispa: the machine slides right of it */
  constructor(private canvas: HTMLCanvasElement, private clearLeft: () => { menu: number; host: number } = () => ({ menu: 0, host: 0 })) {
    this.r = new Renderer(canvas, 0);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.resize();
    this.still = !!(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('a11y-calm'));
    this.raf = requestAnimationFrame((t) => this.frame(t));
  }

  /** Starts the machine again from the top (a tap on the background). */
  restart() {
    this.sim = new Simulation({ parts: MACHINE, goals: [] });
    this.r.resetFx();
    this.acc = 0;
    this.live = true;
    audio.ui('whoosh');
  }

  private resize() {
    const b = this.canvas.getBoundingClientRect();
    const dpr = canvasDpr();
    this.liteAt = renderPrefs.lite;
    this.canvas.width = Math.round(b.width * dpr);
    this.canvas.height = Math.round(b.height * dpr);
    this.r.dpr = dpr;
    // Fill the screen when the shape allows it; otherwise zoom out a little (some plain sky on
    // top) so the machine (board x ≥ MACHINE_X) clears the menu and Chispa on the left.
    const { menu, host } = this.clearLeft();
    const cover = Math.max(b.width / BOARD_W, b.height / BOARD_H);
    const fit = (b.width - host) / (BOARD_W - MACHINE_X);
    const least = Math.max((b.width - menu) / BOARD_W, cover * 0.8);
    this.r.scale = Math.min(cover, Math.max(least, fit));
    // board drawn mirrored: its left edge is the screen's right edge; keep the floor in view
    this.r.ox = 0;
    this.r.oy = b.height - BOARD_H * this.r.scale;
    this.r.invalidate();
  }

  private frame(now: number) {
    if (this.dead) return;
    // the title screen was left (canvas removed) or isn't laid out yet: stop / wait instead of drawing into a 0-size canvas
    if (!this.canvas.isConnected) { this.destroy(); return; }
    if (!this.canvas.width || !this.canvas.height || !this.canvas.clientWidth) { this.raf = requestAnimationFrame((t) => this.frame(t)); return; }
    noteFrame(now);
    if (this.liteAt !== renderPrefs.lite) this.resize();
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000);
    this.last = now;
    if (!this.still || this.live) {
      this.acc += dt * STEPS_PER_SEC;
      while (this.acc >= 1) { this.sim.step(); this.acc -= 1; }
      for (const e of this.sim.fx) { this.r.fx(e); if (this.live) audio.fx(e); }
      this.sim.fx.length = 0;
      if (this.sim.time > LOOP) {
        this.live = false;
        this.sim = new Simulation({ parts: MACHINE, goals: [] });
        this.r.resetFx();
      }
    }
    this.r.draw(this.sim, now / 1000, { thumb: true }, true);
    this.fillGaps();
    this.raf = requestAnimationFrame((t) => this.frame(t));
  }

  /** Zoomed out, the board doesn't reach every edge: flat sky above it, its own edge mirrored beside it (seamless). */
  private fillGaps() {
    const bg = (this.r as unknown as { bg?: HTMLCanvasElement }).bg;
    const d = this.r.dpr, bw = bg?.width ?? 0, oy = Math.round(this.r.oy * d);
    const gap = this.canvas.width - bw;
    if (!bg || (gap <= 0 && oy <= 0)) return;
    const c = this.canvas.getContext('2d')!;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (gap > 0) {
      c.translate(2 * bw - 1, 0);
      c.scale(-1, 1);
      c.drawImage(bg, 0, oy);
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
    // the sky's top row, sampled away from the sun, stretched over everything above the board
    if (oy > 0) c.drawImage(bg, bw - 2, 0, 1, 1, 0, 0, this.canvas.width, oy + 1);
    c.restore();
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
  }
}
