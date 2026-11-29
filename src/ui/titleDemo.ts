import { BOARD_H, BOARD_W, STEPS_PER_SEC, Simulation } from '../core/simulation';
import type { Placement } from '../core/types';
import { Renderer } from '../render/renderer';

/**
 * A live chain-reaction machine running behind the title menu: the game shows
 * what it is about before anyone reads a word. Silent, loops every few seconds.
 */
const MACHINE: Placement[] = [
  { t: 'ball', x: 90, y: 60 },
  { t: 'plank', x: 200, y: 220, a: 30, w: 300 },
  { t: 'plank', x: 190, y: 420, a: 330, w: 300 },
  { t: 'plank', x: 210, y: 620, a: 30, w: 300 },
  ...[930, 980, 1030, 1080, 1130, 1180].map((x) => ({ t: 'domino' as const, x, y: 737 })),
  { t: 'button', x: 1240, y: 760 },
  { t: 'plank', x: 1110, y: 250, w: 300 },
  { t: 'fan', x: 990, y: 300, off: true },
  { t: 'balloon', x: 1080, y: 320 },
  { t: 'cactus', x: 1235, y: 290, a: 180 },
  { t: 'lamp', x: 860, y: 732 },
];

export class TitleDemo {
  private r: Renderer;
  private sim = new Simulation({ parts: MACHINE, goals: [] });
  private raf = 0;
  private last = 0;
  private acc = 0;
  private dead = false;
  private ro: ResizeObserver;

  constructor(private canvas: HTMLCanvasElement) {
    this.r = new Renderer(canvas, 0);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.resize();
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('a11y-calm');
    this.raf = requestAnimationFrame((t) => this.frame(t, !!reduce));
  }

  private resize() {
    const b = this.canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(b.width * dpr);
    this.canvas.height = Math.round(b.height * dpr);
    this.r.dpr = dpr;
    this.r.scale = Math.max(b.width / BOARD_W, b.height / BOARD_H);
    this.r.ox = (b.width - BOARD_W * this.r.scale) / 2;
    this.r.oy = b.height - BOARD_H * this.r.scale; // keep the floor in view
    this.r.invalidate();
  }

  private frame(now: number, still: boolean) {
    if (this.dead) return;
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000);
    this.last = now;
    if (!still) {
      this.acc += dt * STEPS_PER_SEC;
      while (this.acc >= 1) { this.sim.step(); this.acc -= 1; }
      for (const e of this.sim.fx) this.r.fx(e);
      this.sim.fx.length = 0;
      if (this.sim.time > 13) { this.sim = new Simulation({ parts: MACHINE, goals: [] }); this.r.resetFx(); }
    }
    this.r.draw(this.sim, now / 1000, { thumb: true }, true);
    this.raf = requestAnimationFrame((t) => this.frame(t, still));
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
  }
}
