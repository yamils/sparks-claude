const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const root = require('path').resolve(__dirname, '../..');
const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(root, 'node_modules/@fontsource', f)).toString('base64');
const lang = process.argv[4] || 'es';
const TXT = { es: ['El Taller de', 'Yamil', 'Armá inventos locos y aprendé física'], en: ['Yamil’s', 'Workshop', 'Build crazy inventions and learn physics', 108], pt: ['A Oficina do', 'Yamil', 'Monte invenções malucas e aprenda física'] }[lang];
const art = 'data:image/png;base64,' + fs.readFileSync(process.argv[2]).toString('base64');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 });
  await p.setContent(`<style>@font-face{font-family:B;font-weight:800;src:url(${font('baloo-2/files/baloo-2-latin-800-normal.woff2')})}
  @font-face{font-family:N;font-weight:800;src:url(${font('nunito/files/nunito-latin-800-normal.woff2')})}
  *{margin:0}body{width:1024px;height:500px;overflow:hidden;background:url(${art}) right center/cover no-repeat;position:relative}
  .logo{position:absolute;left:56px;top:70px;transform:rotate(-4deg);font-family:B;font-weight:800;color:#fff;-webkit-text-stroke:12px #2d2347;paint-order:stroke fill;text-shadow:0 7px 0 #2d2347;line-height:.86}
  .small{font-size:58px;display:block;margin-left:8px}.big{font-size:150px;display:block;color:#ffd166}
  .tag{position:absolute;left:62px;top:352px;font-family:N;font-weight:800;font-size:23px;color:#2d2347;background:#fff7e8;border:4px solid #2d2347;border-radius:20px;padding:10px 20px;box-shadow:0 6px 0 #2d2347}
  </style><div class="logo"><span class="small">${TXT[0]}</span><span class="big" style="${TXT[3] ? `font-size:${TXT[3]}px` : ''}">${TXT[1]}</span></div><div class="tag">${TXT[2]}</div>`);
  await p.waitForTimeout(200); await p.screenshot({ path: process.argv[3] }); await b.close();
})();
