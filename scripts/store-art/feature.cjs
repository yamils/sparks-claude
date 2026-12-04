const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const root = require('path').resolve(__dirname, '../..');
const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(root, 'node_modules/@fontsource', f)).toString('base64');
const lang = process.argv[4] || 'es';
const TXT = { es: ['logo-color.svg', 'Armá inventos locos y aprendé física'], en: ['logo-color-en.svg', 'Build crazy inventions and learn physics'], pt: ['logo-color-pt.svg', 'Monte invenções malucas e aprenda física'] }[lang];
// the logo (docs/logo, made by brand.py): the Y of Yamil is a wrench
const logo = fs.readFileSync(path.join(root, 'docs/logo/final', TXT[0]), 'utf8').replace(/width="\d+" height="\d+"/, 'style="width:100%;height:auto;display:block"');
const art = 'data:image/png;base64,' + fs.readFileSync(process.argv[2]).toString('base64');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 });
  await p.setContent(`<style>@font-face{font-family:B;font-weight:800;src:url(${font('baloo-2/files/baloo-2-latin-800-normal.woff2')})}
  @font-face{font-family:N;font-weight:800;src:url(${font('nunito/files/nunito-latin-800-normal.woff2')})}
  *{margin:0}body{width:1024px;height:500px;overflow:hidden;background:url(${art}) right center/cover no-repeat;position:relative}
  .logo{position:absolute;left:40px;top:54px;width:430px;transform:rotate(-4deg);filter:drop-shadow(0 0 18px rgba(255,255,255,.55))}
  .tag{position:absolute;left:62px;top:352px;font-family:N;font-weight:800;font-size:23px;color:#2d2347;background:#fff7e8;border:4px solid #2d2347;border-radius:20px;padding:10px 20px;box-shadow:0 6px 0 #2d2347}
  </style><div class="logo">${logo}</div><div class="tag">${TXT[1]}</div>`);
  await p.waitForTimeout(200); await p.screenshot({ path: process.argv[3] }); await b.close();
})();
