// title cards and text overlays for the trailer, in the game's type and colours
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../../..');
const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(root, 'node_modules/@fontsource', f)).toString('base64');
const logo = fs.readFileSync(path.join(root, 'docs/logo/final/logo-color.svg'), 'utf8').replace(/width="\d+" height="\d+"/, 'style="width:100%;height:auto;display:block"');
const { chispaSVG } = { chispaSVG: null };
const chispa = fs.readFileSync('chispa.svg', 'utf8');
const CSS = `@font-face{font-family:B;font-weight:800;src:url(${font('baloo-2/files/baloo-2-latin-800-normal.woff2')})}
@font-face{font-family:N;font-weight:800;src:url(${font('nunito/files/nunito-latin-800-normal.woff2')})}
*{margin:0;box-sizing:border-box}html,body{background:transparent}
.pill{display:inline-block;font-family:B;font-weight:800;color:#2d2347;background:#fff7e8;border:6px solid #2d2347;border-radius:999px;box-shadow:0 8px 0 #2d2347;padding:.15em .9em .05em}
.card{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;background:radial-gradient(circle at 50% 40%,#fff7e8 0,#ffe2c2 70%,#ffc99a 100%)}
.gold{background:#ffd166}.sub{font-family:N;font-weight:800;color:#2d2347}`;
const LINES = [['t1', 'Armá máquinas en cadena'], ['t2', 'Luz, agua, imanes, poleas…'], ['t3', '¡Y mirá qué pasa!'], ['t4', 'Física de verdad, jugando'], ['t5', '110 niveles · 10 mundos']];
(async () => {
  const b = await chromium.launch();
  for (const [fmt, W, H] of [['wide', 1280, 720], ['tall', 720, 1280]]) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    const fs1 = fmt === 'wide' ? 46 : 44;
    for (const [id, text] of LINES) {
      await p.setContent(`<style>${CSS}body{width:${W}px;height:${H}px;position:relative}.o{position:absolute;left:0;right:0;bottom:${fmt === 'wide' ? 40 : 250}px;text-align:center}</style><div class="o"><span class="pill" style="font-size:${fs1}px">${text}</span></div>`);
      await p.waitForTimeout(80); await p.screenshot({ path: `${fmt}-${id}.png`, omitBackground: true });
    }
    // intro card
    const lw = fmt === 'wide' ? 640 : 600;
    await p.setContent(`<style>${CSS}body{width:${W}px;height:${H}px}</style><div class="card"><div style="width:${lw}px">${logo}</div><span class="pill" style="font-size:${fmt === 'wide' ? 40 : 38}px">Armá inventos locos y aprendé física</span></div>`);
    await p.waitForTimeout(120); await p.screenshot({ path: `${fmt}-intro.png` });
    // end card
    await p.setContent(`<style>${CSS}body{width:${W}px;height:${H}px}</style><div class="card">
      <div style="display:flex;${fmt === 'wide' ? 'flex-direction:row;gap:40px' : 'flex-direction:column;gap:10px'};align-items:center">
        <div style="width:${fmt === 'wide' ? 230 : 300}px">${chispa}</div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:22px"><div style="width:${fmt === 'wide' ? 520 : 600}px">${logo}</div>
        <span class="pill gold" style="font-size:${fmt === 'wide' ? 44 : 46}px">Gratis en Google Play</span>
        <span class="sub" style="font-size:${fmt === 'wide' ? 28 : 32}px">Sin anuncios · sin compras · sin datos</span></div></div></div>`);
    await p.waitForTimeout(120); await p.screenshot({ path: `${fmt}-end.png` });
    await p.close();
  }
  await b.close();
})();
