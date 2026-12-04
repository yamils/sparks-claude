// PNG exports and the usage sheet of the logo (run after brand.py): node export.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const F = (f) => fs.readFileSync(`final/${f}`, 'utf8');
const size = (svg) => svg.match(/viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"/).slice(1).map(Number);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  fs.mkdirSync('final/png', { recursive: true });
  // transparent PNGs at a given width
  const png = async (file, width, out, bg = 'transparent') => {
    const svg = F(file); const [w, h] = size(svg); const height = Math.round(width * h / w);
    await p.setViewportSize({ width, height });
    await p.setContent(`<style>html,body{margin:0;background:${bg}}svg{display:block;width:${width}px;height:${height}px}</style>${svg.replace(/width="\d+" height="\d+"/, '')}`);
    await p.screenshot({ path: `final/png/${out}`, omitBackground: bg === 'transparent' });
  };
  for (const [f, ws] of [['logo-color.svg', [600, 1200, 2400]], ['logo-fondo-oscuro.svg', [1200]], ['logo-una-tinta.svg', [1200]], ['logo-blanco.svg', [1200]], ['logo-compacto-color.svg', [1200]], ['logo-color-pt.svg', [1200]], ['logo-color-en.svg', [1200]]]) {
    for (const w of ws) await png(f, w, f.replace('.svg', `-${w}.png`));
  }
  for (const w of [48, 192, 512, 1024]) await png('emblema-color.svg', w, `emblema-color-${w}.png`);
  await png('emblema-app.svg', 512, 'emblema-app-512.png');
  await png('emblema-una-tinta.svg', 512, 'emblema-una-tinta-512.png');
  // social avatar: the emblem on orange, 400 × 400
  await png('emblema-blanco.svg', 400, 'avatar-redes-400.png', '#ff8c42');

  // usage sheet
  const svgW = (f, w) => F(f).replace(/width="\d+" height="\d+"/, `style="width:${w}px;height:auto;display:block"`);
  const sw = (c, n, hex) => `<div class="sw"><i style="background:${hex}"></i><b>${n}</b><span>${hex.toUpperCase()}</span></div>`;
  await p.setViewportSize({ width: 1400, height: 900 });
  await p.setContent(`<style>
    body{margin:0;padding:44px 52px;width:1296px;background:#fbf6ec;font-family:system-ui,sans-serif;color:#2d2347}
    h1{margin:0;font-size:32px} .lead{margin:4px 0 28px;color:#6b6385;font-size:16px}
    h2{font-size:15px;letter-spacing:.12em;text-transform:uppercase;color:#6b6385;margin:0 0 12px}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-bottom:22px}
    .box{border-radius:20px;padding:26px;display:grid;place-items:center;min-height:210px;position:relative}
    .lt{background:#fff7e8} .dk{background:#2d2347} .or{background:#ff8c42} .wh{background:#fff;border:1px solid #eadfcd}
    .cap{position:absolute;left:16px;bottom:10px;font-size:12px;color:#a59fb5}
    .dk .cap,.or .cap{color:rgba(255,255,255,.6)}
    .row{display:flex;gap:22px;margin-bottom:22px} .row>.box{flex:1}
    .safe{position:relative;padding:40px;outline:2px dashed #ef476f;outline-offset:-2px;border-radius:6px}
    .safe:before{content:'Y';position:absolute;top:4px;left:8px;font:800 14px system-ui;color:#ef476f}
    .sws{display:flex;gap:16px} .sw{flex:1;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #eadfcd}
    .sw i{display:block;height:74px} .sw b{display:block;padding:10px 14px 0} .sw span{display:block;padding:0 14px 12px;color:#6b6385;font:13px ui-monospace,monospace}
    .mins{display:flex;align-items:end;gap:30px} .mins div{text-align:center;font-size:12px;color:#6b6385}
    ul{margin:0;padding-left:18px;color:#2d2347;font-size:15px;line-height:1.6}
    .no{display:flex;gap:16px} .no>div{flex:1;background:#fff;border-radius:16px;padding:16px;text-align:center;font-size:13px;color:#6b6385;border:1px solid #eadfcd}
    .no>div>div{height:96px;display:grid;place-items:center;margin-bottom:6px}
  </style>
  <h1>El Taller de Yamil · logotipo</h1>
  <p class="lead">La Y de Yamil es una llave inglesa y de sus mordazas salta la chispa: inventar, arreglar, tener una idea. Tipografía Baloo 2 ExtraBold, contorno violeta tinta y los colores del juego.</p>
  <div class="grid">
    <div class="box lt">${svgW('logo-color.svg', 440)}<span class="cap">Principal · sobre fondos claros</span></div>
    <div class="box dk">${svgW('logo-fondo-oscuro.svg', 440)}<span class="cap">Sobre fondos oscuros</span></div>
    <div class="box wh">${svgW('logo-una-tinta.svg', 400)}<span class="cap">Una tinta · sellos, grabados, impresión económica</span></div>
    <div class="box or">${svgW('logo-blanco.svg', 400)}<span class="cap">Calado en blanco · sobre fotos o color</span></div>
  </div>
  <div class="row">
    <div class="box lt">${svgW('logo-compacto-color.svg', 330)}<span class="cap">Compacto · cuando el espacio es angosto</span></div>
    <div class="box lt" style="flex:.6"><div style="display:flex;gap:26px;align-items:center">${svgW('emblema-app.svg', 120)}${svgW('emblema-una-tinta.svg', 96)}</div><span class="cap">Emblema · avatar, ícono, favicon</span></div>
  </div>
  <div class="row">
    <div class="box wh" style="display:block"><h2>Área de respeto</h2><div style="display:flex;justify-content:center"><div class="safe">${svgW('logo-color.svg', 300)}</div></div>
      <p style="font-size:13px;color:#6b6385;margin:10px 0 0">Dejá libre alrededor, como mínimo, el ancho de la llave (Y). Nada de texto ni imágenes dentro de ese margen.</p></div>
    <div class="box wh" style="display:block"><h2>Tamaño mínimo</h2><div class="mins">
      <div>${svgW('logo-color.svg', 140)}<br>logo · 140 px / 30 mm</div>
      <div>${svgW('logo-compacto-color.svg', 96)}<br>compacto · 96 px</div>
      <div>${svgW('emblema-color.svg', 24)}<br>emblema · 24 px</div></div>
      <p style="font-size:13px;color:#6b6385;margin:14px 0 0">Por debajo de esos tamaños, usar el emblema solo.</p></div>
  </div>
  <h2>Colores</h2>
  <div class="sws" style="margin-bottom:22px">${sw(0, 'Tinta', '#2d2347')}${sw(0, 'Naranja taller', '#ff8c42')}${sw(0, 'Naranja sombra', '#e8702a')}${sw(0, 'Oro chispa', '#ffd166')}${sw(0, 'Papel', '#fff7e8')}</div>
  <h2>No hacer</h2>
  <div class="no">
    <div><div>${svgW('logo-color.svg', 150).replace('style="', 'style="transform:scaleX(1.35);')}</div>Estirarlo ni deformarlo</div>
    <div><div>${svgW('logo-color.svg', 150).replace('style="', 'style="filter:hue-rotate(160deg);')}</div>Cambiar los colores</div>
    <div><div>${svgW('logo-color.svg', 150).replace('style="', 'style="transform:rotate(-14deg);')}</div>Rotarlo</div>
    <div><div style="background:url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2220%22 height=%2220%22><rect width=%2210%22 height=%2210%22 fill=%22%23ff8c42%22/><rect x=%2210%22 y=%2210%22 width=%2210%22 height=%2210%22 fill=%22%232ec4b6%22/></svg>')">${svgW('logo-una-tinta.svg', 150)}</div>Ponerlo sobre fondos cargados</div>
  </div>`);
  await p.screenshot({ path: 'hoja-de-uso.png', fullPage: true });
  await b.close();
})();
