// "El Taller de Yamil" logo as a transparent PNG (for pieces made in Canva): node scripts/store-art/logo.cjs out.png
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..');
const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(root, 'node_modules/@fontsource', f)).toString('base64');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 600, height: 320 } });
  await p.setContent(`<style>@font-face{font-family:B;font-weight:800;src:url(${font('baloo-2/files/baloo-2-latin-800-normal.woff2')})}
  html,body{margin:0;background:transparent}.logo{position:absolute;left:24px;top:30px;transform:rotate(-5deg);font-family:B;font-weight:800;color:#fff;-webkit-text-stroke:12px #2d2347;paint-order:stroke fill;text-shadow:0 7px 0 #2d2347;line-height:.86}
  .s{display:block;font-size:66px;margin-left:6px}.b{display:block;font-size:150px;color:#ffd166}</style><div class="logo"><span class="s">El Taller de</span><span class="b">Yamil</span></div>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(100);
  await p.screenshot({ path: process.argv[2], omitBackground: true }); await b.close();
})();
