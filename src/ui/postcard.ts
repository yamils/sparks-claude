import { uic } from './uiIcons';
import './postcard.css';
import type { GameView } from '../game';
import type { Path } from '../core/learn';
import { LOCALE, T, getLang } from '../i18n';
import { THEMES } from '../render/renderer';
import { chispaSVG } from '../render/mascot';
import { logoPicture } from './brand';
import { star } from '../render/art';
import { isNative, shareImageNative } from '../native';
import { adultGate } from './gate';
import { shareOut } from './shareOut';
import { h, modal, toast } from './dom';

/**
 * "La postal del invento": a picture (1200×800 PNG) of the solved board at the end of the winning
 * run, with the paths the moving parts took, in a frame of the world's colours, with the level, the
 * inventor's name, the stars, the medals, the date and Chispa.
 *
 * Same privacy rule as the video: the picture lives only in memory (a Blob) while the preview is
 * open. Nothing is written anywhere unless the family taps Guardar or Compartir, and the memory is
 * freed when the preview closes.
 */
export interface PostcardInfo {
  /** "1-4" */
  label: string;
  title: string;
  theme: number;
  stars: number;
  /** the inventor's name ('' = no name) */
  name: string;
  medals: { icon: string; text: string }[];
  date: Date;
}

export const POSTCARD = { w: 1200, h: 800 };

const INK = '#2d2347', PAPER = '#fff7e8', GOLD = '#ffd166', PRIMARY = '#ff8c42';
const DISPLAY = "'Baloo 2', 'Nunito', system-ui, sans-serif";
const TEXT = "'Nunito', system-ui, sans-serif";
/** path colours (bright, readable on every world's background) */
const PATH_COLORS = ['#ff8c42', '#2ec4b6', '#ef476f', '#7b5cff', '#ffd166', '#3a86ff'];

type C = CanvasRenderingContext2D;

function rounded(c: C, x: number, y: number, w: number, hh: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + hh, r);
  c.arcTo(x + w, y + hh, x, y + hh, r);
  c.arcTo(x, y + hh, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/** shrinks the font until the text fits `max` px */
function fitText(c: C, text: string, max: number, size: number, weight: number, family: string, min = 18) {
  let s = size;
  c.font = `${weight} ${s}px ${family}`;
  while (s > min && c.measureText(text).width > max) { s -= 2; c.font = `${weight} ${s}px ${family}`; }
  return s;
}

function chispaImage(): Promise<HTMLImageElement | null> {
  const svg = chispaSVG(240, 'wow').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
  const img = new Image();
  return new Promise((res) => {
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

/** the paths of the winning run, as smooth dashed coloured lines with a dot where each part started */
function drawPaths(c: C, paths: Path[], k: number) {
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  paths.forEach((p, i) => {
    if (p.pts.length < 2) return;
    const col = PATH_COLORS[i % PATH_COLORS.length];
    const line = () => {
      c.beginPath();
      c.moveTo(p.pts[0].x * k, p.pts[0].y * k);
      for (let j = 1; j < p.pts.length - 1; j++) {
        const a = p.pts[j], b = p.pts[j + 1];
        c.quadraticCurveTo(a.x * k, a.y * k, ((a.x + b.x) / 2) * k, ((a.y + b.y) / 2) * k);
      }
      const last = p.pts[p.pts.length - 1];
      c.lineTo(last.x * k, last.y * k);
    };
    c.setLineDash([]);
    c.strokeStyle = 'rgba(255,255,255,.85)';
    c.lineWidth = 9;
    line(); c.stroke();
    c.setLineDash([14, 10]);
    c.strokeStyle = col;
    c.lineWidth = 5;
    line(); c.stroke();
    c.setLineDash([]);
    const s = p.pts[0];
    c.fillStyle = '#fff'; c.beginPath(); c.arc(s.x * k, s.y * k, 8, 0, 7); c.fill();
    c.fillStyle = col; c.beginPath(); c.arc(s.x * k, s.y * k, 5.5, 0, 7); c.fill();
  });
  c.restore();
}

/** little stars, gears and dots around the edge, in the world's colours */
function drawFrame(c: C, theme: number) {
  const th = THEMES[theme] ?? THEMES[0];
  const { w, h: hh } = POSTCARD;
  const g = c.createLinearGradient(0, 0, w, hh);
  g.addColorStop(0, th.frame);
  g.addColorStop(1, th.ground2);
  c.fillStyle = g;
  c.fillRect(0, 0, w, hh);
  // deterministic sprinkle (same picture every time)
  let seed = 7 + theme * 31;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) {
    const edge = i % 4;
    const x = edge < 2 ? rnd() * w : edge === 2 ? rnd() * 34 : w - rnd() * 34;
    const y = edge === 0 ? rnd() * 34 : edge === 1 ? hh - rnd() * 34 : rnd() * hh;
    const r = 4 + rnd() * 7;
    c.globalAlpha = 0.35 + rnd() * 0.4;
    c.fillStyle = i % 3 ? th.sky[1] : GOLD;
    if (i % 3 === 0) { star(c, x, y, r + 3, (r + 3) * 0.45, 5); c.fill(); } else { c.beginPath(); c.arc(x, y, r * 0.55, 0, 7); c.fill(); }
  }
  c.globalAlpha = 1;
  // the card
  rounded(c, 30, 30, w - 60, hh - 60, 30);
  c.fillStyle = PAPER; c.fill();
  c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  // a postcard's dashed inner line
  rounded(c, 46, 46, w - 92, hh - 92, 22);
  c.setLineDash([12, 10]); c.lineWidth = 3; c.strokeStyle = th.frame; c.globalAlpha = 0.55; c.stroke();
  c.setLineDash([]); c.globalAlpha = 1;
}

/** Draws the postcard. Exposed for tests and for the preview. */
export async function drawPostcard(cv: HTMLCanvasElement, board: HTMLCanvasElement, paths: Path[], info: PostcardInfo) {
  const { w, h: hh } = POSTCARD;
  cv.width = w; cv.height = hh;
  const c = cv.getContext('2d')!;
  try { await Promise.all([document.fonts.load(`800 40px 'Baloo 2'`), document.fonts.load(`700 20px 'Nunito'`)]); } catch { /* system fonts */ }
  const [chispa, logo] = await Promise.all([chispaImage(), logoPicture('line')]);
  drawFrame(c, info.theme);

  // header: level chip + name
  c.textBaseline = 'middle';
  c.font = `800 26px ${DISPLAY}`;
  const chip = `${T('level')} ${info.label}`;
  const cw = c.measureText(chip).width + 36;
  rounded(c, 74, 74, cw, 46, 23);
  c.fillStyle = PRIMARY; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#fff'; c.fillText(chip, 92, 99);
  fitText(c, info.title, 760 - cw - 24, 52, 800, DISPLAY, 26);
  c.fillStyle = INK; c.fillText(info.title, 74 + cw + 20, 100);

  // the board, like a photo glued on the card (solid shadow, as in the style guide)
  const bx = 76, by = 148, bw = 720, bh = 450;
  c.save();
  c.translate(bx + bw / 2, by + bh / 2);
  c.rotate(-0.014);
  c.translate(-bw / 2, -bh / 2);
  rounded(c, -14 + 8, -14 + 8, bw + 28, bh + 28, 14); c.fillStyle = INK; c.fill();
  rounded(c, -14, -14, bw + 28, bh + 28, 14); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  c.save();
  rounded(c, 0, 0, bw, bh, 6); c.clip();
  c.drawImage(board, 0, 0, bw, bh);
  drawPaths(c, paths, bw / 1280);
  c.restore();
  c.restore();

  // right column: Chispa, stars, medals
  const rx = 842, rw = 300;
  // the picture is square (the drawing keeps its proportions inside it)
  if (chispa) c.drawImage(chispa, rx + (rw - 234) / 2, 106, 234, 234);
  const sy = 384;
  for (let i = 0; i < 3; i++) {
    const x = rx + rw / 2 + (i - 1) * 86;
    star(c, x + 4, sy + 4, 36, 16, 5); c.fillStyle = INK; c.fill();
    star(c, x, sy, 36, 16, 5);
    c.fillStyle = i < info.stars ? GOLD : '#d9d2e6'; c.fill();
    c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  }
  let my = 446;
  for (const m of info.medals.slice(0, 3)) {
    rounded(c, rx, my, rw, 50, 25);
    c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    c.font = `30px ${TEXT}`; c.fillStyle = INK;
    c.fillText(m.icon, rx + 14, my + 27);
    fitText(c, m.text, rw - 72, 22, 800, DISPLAY, 14);
    c.fillText(m.text, rx + 58, my + 27);
    my += 60;
  }

  // footer: inventor, date, game
  const by2 = 660;
  const by3 = by2 + 50;
  const who = info.name ? T('postcardBy', { n: info.name }) : T('postcardByAnon');
  fitText(c, who, 700, 44, 800, DISPLAY, 24);
  c.fillStyle = INK; c.fillText(who, 80, by2);
  c.font = `700 24px ${TEXT}`;
  c.fillStyle = '#6b6385';
  c.fillText(info.date.toLocaleDateString(LOCALE[getLang()], { day: 'numeric', month: 'long', year: 'numeric' }), 80, by3);
  // the game's signature: its logo (one line), bottom right
  if (logo) {
    const lh = 52, lw = (logo.width / logo.height) * lh;
    c.drawImage(logo, w - 80 - lw, by3 - lh * 0.72, lw, lh);
  } else {
    c.textAlign = 'right'; c.font = `800 26px ${DISPLAY}`; c.fillStyle = PRIMARY;
    c.fillText(T('appName'), w - 80, by3);
    c.textAlign = 'left';
  }
}

export async function makePostcard(g: GameView, info: PostcardInfo): Promise<Blob | null> {
  try {
    const board = g.boardPicture(720, 1.5);
    const cv = document.createElement('canvas');
    await drawPostcard(cv, board, g.runPaths(), info);
    return await new Promise<Blob | null>((res) => cv.toBlob((b) => res(b), 'image/png'));
  } catch { return null; }
}

export const postcardFileName = (title: string) => `${T('appName')} - ${T('postcard')} - ${title}.png`.replace(/[\\/:*?"<>|]/g, '');

/** The preview: the picture, Guardar and Compartir. Closing it frees the picture. `share` is the
 *  line (and link) that goes with the picture when it is shared from the win screen. */
export async function postcardModal(g: GameView, info: PostcardInfo, share?: { text: string; url: string }) {
  const blob = await makePostcard(g, info);
  if (!blob) { toast(T('postcardFail')); return; }
  const name = postcardFileName(info.title);
  let url = URL.createObjectURL(blob);
  let file: File | null = new File([blob], name, { type: 'image/png' });
  const native = isNative();
  const img = h('img', { class: 'postcard-img', src: url, alt: `${T('postcardTitle')}: ${info.title}` }) as HTMLImageElement;
  // sharing leaves the game: shareOut asks for the adult gate, then opens the device's share sheet
  const shareBtn = h('button', { class: 'btn primary', onclick: () => {
    if (file) void shareOut({ title: T('appName'), text: share?.text ?? T('shareText'), url: share?.url, file });
  } }, uic('share'), T('postcardShare'));
  // in the Android app the share sheet is also how the picture gets saved (Gallery, Files…)
  const saveBtn = native
    ? h('button', { class: 'btn', onclick: async () => { if (!(await adultGate('share'))) return; if (!(await shareImageNative(name, blob))) toast(T('postcardFail')); } }, uic('backup'), T('postcardSave'))
    : h('a', { class: 'btn', href: url, download: name }, uic('backup'), T('postcardSave'));
  const box = h('div', { class: 'panel postcard' },
    h('h3', { class: 'with-uic' }, uic('share'), T('postcardTitle')),
    h('div', { class: 'pc-body' },
      img,
      h('div', { class: 'pc-side' },
        h('p', { class: 'privacy with-uic' }, uic('lock'), T('postcardPrivacy')),
        h('div', { class: 'row end' },
          saveBtn,
          // without a share sheet shareOut saves the picture and copies the line and link
          shareBtn))));
  modal(box, { onClose: () => {
    // the picture was never stored: free it right away
    img.removeAttribute('src');
    URL.revokeObjectURL(url);
    url = '';
    file = null;
  } });
}
