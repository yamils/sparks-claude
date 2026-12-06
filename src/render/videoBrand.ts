/**
 * The invention video as it gets shared: the board plus the game's logo, and a short closing card
 * ("Free on Google Play"). Wide (16:9) or tall (9:16, for WhatsApp statuses, Reels and Shorts).
 *
 * It draws the game canvas onto a second canvas every frame and records that one. Like the plain
 * video, it only lives in memory until the family saves or shares it.
 */
import { getLang } from '../i18n';
import { chispaSVG } from './mascot';
import logoEs from '../assets/brand/logo-es.svg?url';
import logoEn from '../assets/brand/logo-en.svg?url';
import logoPt from '../assets/brand/logo-pt.svg?url';
import logoFr from '../assets/brand/logo-fr.svg?url';
import logoIt from '../assets/brand/logo-it.svg?url';

export type VideoFormat = 'wide' | 'tall';

const INK = '#2d2347', PAPER = '#fff7e8', ORANGE = '#ff8c42', GOLD = '#ffd166';
const FONT = '"Baloo 2", "Nunito", system-ui, sans-serif';
/** seconds of the closing card */
export const END_CARD = 2.4;

const TXT = {
  es: { free: 'Gratis en Google Play', more: 'Sin anuncios · sin compras', play: '¡Jugalo gratis!' },
  en: { free: 'Free on Google Play', more: 'No ads · no purchases', play: 'Play it for free!' },
  pt: { free: 'Grátis no Google Play', more: 'Sem anúncios · sem compras', play: 'Jogue grátis!' },
  fr: { free: 'Gratuit sur Google Play', more: 'Sans pubs · sans achats', play: 'Joue gratuitement !' },
  it: { free: 'Gratis su Google Play', more: 'Senza pubblicità · senza acquisti', play: 'Gioca gratis!' },
};

const img = (src: string) => new Promise<HTMLImageElement | null>((res) => {
  const i = new Image();
  i.onload = () => res(i);
  i.onerror = () => res(null);
  i.src = src;
});

function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

/** a white pill with ink text, like the game's chips */
function pill(c: CanvasRenderingContext2D, text: string, cx: number, cy: number, size: number, fill = '#fff') {
  c.font = `800 ${size}px ${FONT}`;
  const w = c.measureText(text).width + size * 1.4, h = size * 1.7;
  roundRect(c, cx - w / 2, cy - h / 2, w, h, h / 2);
  c.fillStyle = fill; c.fill();
  c.lineWidth = Math.max(3, size * 0.14); c.strokeStyle = INK; c.stroke();
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, cx, cy + size * 0.05);
}

/** draws `src` inside the box, keeping its proportions */
function contain(c: CanvasRenderingContext2D, src: CanvasImageSource & { width: number; height: number }, x: number, y: number, w: number, h: number) {
  const k = Math.min(w / src.width, h / src.height);
  const dw = src.width * k, dh = src.height * k;
  c.drawImage(src, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  return { x: x + (w - dw) / 2, y: y + (h - dh) / 2, w: dw, h: dh };
}

/** a part of the game canvas, in canvas pixels */
export interface Rect { x: number; y: number; w: number; h: number }

export interface BrandedRecording {
  stream: MediaStream;
  /** shows the closing card for END_CARD seconds, then resolves */
  finish(): Promise<void>;
  stop(): void;
}

/**
 * Starts drawing the branded frames from `board` (the game canvas). `title` is the level's name.
 * Returns null where a canvas can't be recorded.
 */
/**
 * `square`: a tall video of a close-up (the clip of the decisive moment): the middle of the board,
 * where the camera keeps the part that wins, cut square and shown big.
 */
export async function brandedRecording(board: HTMLCanvasElement, format: VideoFormat, title: string, crop?: () => Rect, square = false): Promise<BrandedRecording | null> {
  const out = document.createElement('canvas');
  const tall = format === 'tall';
  out.width = tall ? 720 : 1280;
  out.height = tall ? 1280 : 720;
  const c = out.getContext('2d');
  if (!c || typeof out.captureStream !== 'function') return null;
  const lang = getLang();
  const t = TXT[lang] ?? TXT.es;
  const [logo, chispa] = await Promise.all([
    img({ es: logoEs, en: logoEn, pt: logoPt, fr: logoFr, it: logoIt }[lang]),
    img(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(chispaSVG(300, 'happy').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}`),
  ]);
  try { await document.fonts?.load(`800 40px ${FONT}`); } catch { /* the system font will do */ }
  const W = out.width, H = out.height;
  let ending = false, raf = 0, endAt = 0;

  const frame = () => {
    if (ending) drawEnd(); else drawRun();
    raf = requestAnimationFrame(frame);
  };

  /** the board (just the board, not the dark frame around it) fitted into a box */
  const drawBoard = (x: number, y: number, w: number, h: number) => {
    let r = crop?.() ?? { x: 0, y: 0, w: board.width, h: board.height };
    if (square) { const side = Math.min(r.w, r.h); r = { x: r.x + (r.w - side) / 2, y: r.y + (r.h - side) / 2, w: side, h: side }; }
    const k = Math.min(w / r.w, h / r.h);
    const dw = r.w * k, dh = r.h * k, dx = x + (w - dw) / 2, dy = y + (h - dh) / 2;
    c.drawImage(board, r.x, r.y, r.w, r.h, dx, dy, dw, dh);
    return { x: dx, y: dy, w: dw, h: dh };
  };

  const drawRun = () => {
    if (tall) {
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#ffe2c2'); g.addColorStop(1, PAPER);
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      if (logo) contain(c, logo, 60, 70, W - 120, 250);
      const box = square ? drawBoard(20, 330, W - 40, W - 40) : drawBoard(20, 380, W - 40, 600);
      c.lineWidth = 6; c.strokeStyle = INK; roundRect(c, box.x, box.y, box.w, box.h, 14); c.stroke();
      c.fillStyle = INK; c.font = `800 40px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(title, W / 2, box.y + box.h + (square ? 56 : 64), W - 60);
      pill(c, t.free, W / 2, H - (square ? 130 : 150), 34, GOLD);
      c.fillStyle = INK; c.font = `700 26px ${FONT}`; c.fillText(t.more, W / 2, H - (square ? 62 : 80));
    } else {
      c.fillStyle = INK; c.fillRect(0, 0, W, H);
      drawBoard(0, 0, W, H);
      // the logo in a corner, on a soft white card so it reads over any world
      if (logo) {
        const lw = 230, lh = (logo.height / logo.width) * lw;
        c.save(); c.globalAlpha = 0.92; c.fillStyle = '#fff';
        roundRect(c, 14, 12, lw + 24, lh + 16, 18); c.fill(); c.restore();
        c.drawImage(logo, 26, 20, lw, lh);
      }
      pill(c, t.free, W - 190, H - 40, 22, GOLD);
    }
  };

  const drawEnd = () => {
    const k = Math.min(1, (performance.now() - endAt) / 350);
    c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
    // sun rays behind Chispa
    c.save(); c.translate(W / 2, tall ? H * 0.36 : H * 0.42);
    c.rotate(performance.now() / 4000);
    c.fillStyle = 'rgba(255,140,66,.14)';
    for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-60, -H); c.lineTo(60, -H); c.closePath(); c.fill(); }
    c.restore();
    c.globalAlpha = k;
    if (tall) {
      if (logo) contain(c, logo, 60, 110, W - 120, 250);
      if (chispa) c.drawImage(chispa, W / 2 - 170, 390, 340, 340);
      c.fillStyle = INK; c.font = `800 54px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(t.play, W / 2, 830);
      pill(c, t.free, W / 2, 940, 40, GOLD);
      c.font = `700 30px ${FONT}`; c.fillStyle = INK; c.fillText(t.more, W / 2, 1030);
    } else {
      if (chispa) c.drawImage(chispa, 100, 150, 320, 320);
      if (logo) contain(c, logo, 480, 110, 680, 260);
      c.fillStyle = INK; c.font = `800 46px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(t.play, 820, 430);
      pill(c, t.free, 820, 520, 34, GOLD);
      c.font = `700 26px ${FONT}`; c.fillStyle = INK; c.fillText(t.more, 820, 600);
    }
    c.globalAlpha = 1;
    c.fillStyle = ORANGE; c.fillRect(0, H - 12, W, 12);
  };

  let stream: MediaStream;
  try { stream = out.captureStream(30); } catch { return null; }
  frame();
  return {
    stream,
    finish: () => new Promise<void>((res) => { ending = true; endAt = performance.now(); setTimeout(res, END_CARD * 1000); }),
    stop: () => { cancelAnimationFrame(raf); stream.getTracks().forEach((tr) => tr.stop()); },
  };
}
