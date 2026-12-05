// Builds the printable kit (docs/imprimibles/*.pdf) from the game's own data, so the texts always
// match the levels: diplomas (one per world), the experiments notebook (one card per level), the
// colouring pages and the sticker sheet. The art comes from the author's Canva project
// (src/assets/story and docs/imprimibles/arte). Spanish only for now.
//   npx vite-node scripts/gen-printables.ts
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { LEVELS } from '../src/levels';
import { WORLDS } from '../src/levels/worlds';
import { QR_CSS, qrBlock, qrDataUri } from './qr';

const root = new URL('..', import.meta.url).pathname;
const out = `${root}docs/imprimibles/`;
const b64 = (path: string, type: string) => `data:${type};base64,${readFileSync(root + path).toString('base64')}`;
const font = (f: string) => b64(`node_modules/@fontsource/${f}`, 'font/woff2');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const QR = await qrDataUri();
// the game's logo (docs/logo): wherever the name is a title or a signature, it is the logo
const LOGO = b64('docs/logo/final/logo-color.svg', 'image/svg+xml');
const LOGO_LINE = b64('docs/logo/final/logo-linea-color.svg', 'image/svg+xml');
const sign = (text: string) => `<div class="foot"><img class="foot-logo" src="${LOGO_LINE}" alt="El Taller de Yamil"><span>${text}</span></div>`;
const CSS = `${QR_CSS}

@font-face{font-family:B;font-weight:800;src:url(${font('baloo-2/files/baloo-2-latin-800-normal.woff2')})}
@font-face{font-family:N;font-weight:700;src:url(${font('nunito/files/nunito-latin-700-normal.woff2')})}
@font-face{font-family:N;font-weight:800;src:url(${font('nunito/files/nunito-latin-800-normal.woff2')})}
*{box-sizing:border-box;margin:0}
body{font-family:N;font-weight:700;color:#2d2347;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:100%;height:100vh;page-break-after:always;position:relative;overflow:hidden}
.page:last-child{page-break-after:auto}
h1,h2,h3,.b{font-family:B;font-weight:800}
.foot{position:absolute;bottom:5mm;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:3mm;font-size:9pt}
.foot span{opacity:.6}
.foot-logo{height:7mm;width:auto}
.dip-logo{height:16mm;width:auto;margin-bottom:2mm}
`;

async function pdf(name: string, html: string, landscape = false) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>${CSS}</style>${html}`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  // the PDF keeps JPEGs as they are but stores WebP uncompressed: re-encode the pictures first
  await page.evaluate(() => Promise.all([...document.images].filter((i) => i.src.startsWith('data:image/webp')).map(async (img) => {
    await img.decode();
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext('2d')!.drawImage(img, 0, 0); img.src = c.toDataURL('image/jpeg', 0.86); await img.decode();
  })));
  await page.pdf({ path: out + name, format: 'A4', landscape, printBackground: true, margin: { top: '0', bottom: '0', left: '0', right: '0' } });
  await browser.close();
  console.log('docs/imprimibles/' + name);
}

const art = (w: number) => b64(`src/assets/story/w${w}.webp`, 'image/webp');

// ---------------------------------------------------------------- diplomas
const diplomas = WORLDS.map((w) => `
<section class="page dip" style="--c:${w.color}">
  <div class="frame">
    <img class="art" src="${art(w.n)}">
    <div class="txt">
      <img class="dip-logo" src="${LOGO}" alt="El Taller de Yamil">
      <div class="kicker">Diploma · Mundo ${w.n}</div>
      <h1>${esc(w.name.es)}</h1>
      <p class="for">Este diploma es para</p>
      <div class="name"></div>
      <p class="why">por terminar todos los inventos de <b>${esc(w.name.es)}</b> y aprender sobre <b>${esc(w.topic.es.toLowerCase())}</b>.</p>
      <div class="sign"><div><span class="line"></span>Chispa ⚡</div><div class="date"><span class="line"></span>Fecha</div><div><span class="line"></span>Abuelo Yamil 🔧</div></div>
    </div>
    <div class="dip-qr">${qrBlock(QR, 'Escaneá y jugá', '20mm')}</div>
  </div>
</section>`).join('');
const DIP_CSS = `<style>
.dip{background:var(--c);padding:9mm}
.dip .frame{position:relative;height:100%;background:#fff7e8;border:2.2mm solid #2d2347;border-radius:9mm;box-shadow:0 2.5mm 0 #2d2347;display:grid;grid-template-columns:46% 1fr;gap:8mm;padding:8mm;align-items:center}
.dip .art{width:100%;height:100%;object-fit:cover;border:1.2mm solid #2d2347;border-radius:6mm}
.dip .kicker{font-size:12pt;text-transform:uppercase;letter-spacing:.6pt;opacity:.7}
.dip h1{font-size:34pt;line-height:1;margin:3mm 0 6mm;color:var(--c);-webkit-text-stroke:.6mm #2d2347;paint-order:stroke fill}
.dip .for{font-size:14pt}
.dip .name{height:20mm;border-bottom:.8mm dashed #2d2347;margin:2mm 0 5mm}
.dip .why{font-size:14pt;line-height:1.4}
.dip .sign{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm;margin-top:14mm;font-size:11pt;text-align:center}
.dip .dip-qr{position:absolute;right:7mm;bottom:7mm}
.dip .sign{margin-right:30mm}
.dip .line{display:block;border-bottom:.5mm solid #2d2347;height:10mm;margin-bottom:2mm}
</style>`;

// ---------------------------------------------------------------- experiments notebook
const cards = LEVELS.map((lv, i) => {
  const w = WORLDS[lv.world - 1];
  return `<article class="card" style="--c:${w.color}">
    <header><span class="num">${i + 1}</span><div><small>${esc(w.name.es)} · ${esc(lv.title.es)}</small><h3>${esc(lv.concept.title.es)}</h3></div></header>
    <p class="txt">${esc(lv.concept.text.es)}</p>
    <div class="home"><b>🏠 Probalo en casa:</b> ${esc(lv.concept.home.es)}</div>
    <div class="note"><b>✏️ ¿Qué pasó?</b><span></span><span></span></div>
  </article>`;
});
const pages: string[] = [];
for (let i = 0; i < cards.length; i += 2) pages.push(`<section class="page nb">${cards.slice(i, i + 2).join('')}${sign('Cuaderno de experimentos')}<img class="mini-qr" src="${QR}" alt=""></section>`);
const cover = `<section class="page cover"><img src="${b64('src/assets/story/prologue.webp', 'image/webp')}"><img class="cover-logo" src="${LOGO}" alt="El Taller de Yamil"><h1>Mi cuaderno de experimentos</h1><p>${cards.length} experimentos del Taller de Yamil para probar en casa.<br>Cada vez que ganás un invento, buscá su ficha, probala con alguien grande y anotá qué pasó.</p><div class="who">Este cuaderno es de: <span></span></div><div class="cover-qr">${qrBlock(QR, 'Escaneá y jugá', '26mm')}</div></section>`;
const NB_CSS = `<style>
.cover{position:relative;background:#ffd166;padding:16mm;display:flex;flex-direction:column;gap:8mm;text-align:center}
.cover > img{width:100%;border:1.5mm solid #2d2347;border-radius:8mm}
.cover h1{font-size:40pt;line-height:1}
.cover p{font-size:15pt;line-height:1.45}
.cover .who{font-size:16pt;display:flex;gap:4mm;align-items:end}.cover .who span{flex:1;border-bottom:.8mm dashed #2d2347;height:12mm}
.cover .cover-qr{display:flex;justify-content:center}
.cover .cover-logo{display:block;height:30mm;width:auto;margin:4mm auto 0;border:0;border-radius:0}
.mini-qr{position:absolute;right:5mm;bottom:1.5mm;width:13mm;height:13mm;padding:1.6mm;background:#fff;box-sizing:content-box}
.nb{position:relative;padding:10mm 12mm 14mm;display:grid;grid-template-rows:1fr 1fr;gap:8mm;background:#fff}
.card{border:1mm solid #2d2347;border-radius:6mm;padding:6mm 7mm;display:flex;flex-direction:column;gap:3.5mm;background:#fff7e8;border-top:6mm solid var(--c)}
.card header{display:flex;gap:4mm;align-items:center}
.card .num{flex:none;width:13mm;height:13mm;border-radius:50%;background:var(--c);border:.8mm solid #2d2347;color:#fff;display:grid;place-items:center;font-family:B;font-size:15pt}
.card small{font-size:10pt;opacity:.75}
.card h3{font-size:19pt;line-height:1.05}
.card .txt{font-size:12.5pt;line-height:1.4}
.card .home{font-size:12.5pt;line-height:1.4;background:#fff;border:.6mm solid #2d2347;border-radius:4mm;padding:3mm 4mm}
.card .note{flex:1;display:flex;flex-direction:column;gap:6mm;font-size:12pt}
.card .note span{border-bottom:.4mm solid #b9aed1;flex:1}
</style>`;

// ---------------------------------------------------------------- colouring + stickers
const COLOR = [['chispa', 'Chispa arma un invento'], ['tornillo', 'Tornillo y la pelota'], ['rulo', 'Rulo prende la luz'], ['pipa', 'Pipa y el ventilador']];
const coloring = COLOR.map(([id, t]) => `<section class="page col"><h2>${t}</h2><img src="${b64(`docs/imprimibles/arte/colorear-${id}.png`, 'image/png')}">${sign('¡Pintalo como quieras!')}<div class="col-qr">${qrBlock(QR, 'Escaneá y jugá', '18mm')}</div></section>`).join('');
const COL_CSS = `<style>.col{padding:12mm;display:flex;flex-direction:column;align-items:center;gap:6mm}.col h2{font-size:26pt}.col img{flex:1;min-height:0;max-width:100%;object-fit:contain}.col .qr img{flex:none}.col .col-qr{position:absolute;right:8mm;bottom:8mm}</style>`;
const stickers = `<section class="page col"><h2>Mis stickers del Taller</h2><img src="${b64('docs/imprimibles/arte/stickers.jpg', 'image/jpeg')}">${sign('Imprimí en papel autoadhesivo y recortá por el borde blanco')}<div class="col-qr">${qrBlock(QR, 'Escaneá y jugá', '18mm')}</div></section>`;

await pdf('diplomas.pdf', DIP_CSS + diplomas, true);
await pdf('cuaderno-de-experimentos.pdf', NB_CSS + cover + pages.join(''));
await pdf('para-colorear.pdf', COL_CSS + coloring);
await pdf('stickers.pdf', COL_CSS + stickers);
