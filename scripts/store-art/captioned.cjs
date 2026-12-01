const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const root = require('path').resolve(__dirname, '../..');
const shots = process.argv[2]; const out = process.argv[3];
const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(root, 'node_modules/@fontsource', f)).toString('base64');
const fonts = `@font-face{font-family:B;font-weight:800;src:url(${font('baloo-2/files/baloo-2-latin-800-normal.woff2')})}
@font-face{font-family:N;font-weight:700;src:url(${font('nunito/files/nunito-latin-700-normal.woff2')})}`;
const P = [
 ['01-portada', '#ff8c42', '¡Armá inventos locos!', 'Física de verdad, para chicos y grandes'],
 ['02-reaccion-en-cadena', '#2ec4b6', 'Reacciones en cadena', 'Rampas, dominós, trampolines… ¡y que todo arranque!'],
 ['03-luz-y-lupa', '#8e7dff', 'Luz, espejos e imanes', 'Física de verdad: gravedad, energía, fuerzas y luz'],
 ['04-correas-y-cables', '#ffd166', 'Correas y cables que conectás vos', 'Engranajes, generadores y electricidad'],
 ['05-pistas-de-chispa', '#4cc9f0', 'Pistas que te hacen pensar', 'Chispa te da ideas, nunca la respuesta'],
 ['06-mundos', '#ef476f', '80 niveles en 10 mundos', 'Sin anuncios · Funciona sin conexión'],
];
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  for (const [f, bg, t, sub] of P) {
    const img = 'data:image/png;base64,' + fs.readFileSync(path.join(shots, f + '.png')).toString('base64');
    let conf = ''; let seed = f.length * 7;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 26; i++) { const x = rnd() * 1920, y = rnd() * 1080, r = rnd() * 360; const c = ['#fff', '#2d2347', '#fff7e8'][i % 3];
      conf += i % 2 ? `<div class="c" style="left:${x}px;top:${y}px;transform:rotate(${r}deg);background:${c}"></div>` : `<div class="s" style="left:${x}px;top:${y}px;transform:rotate(${r}deg);color:${c}">★</div>`; }
    await pg.setContent(`<style>${fonts}
    *{margin:0;box-sizing:border-box} body{width:1920px;height:1080px;background:${bg};overflow:hidden;position:relative;font-family:N}
    body:before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 18% 30%,rgba(255,255,255,.28),transparent 55%)}
    .c{position:absolute;width:22px;height:10px;border-radius:5px;opacity:.35}.s{position:absolute;font-size:30px;opacity:.35}
    .txt{position:absolute;left:80px;top:0;bottom:0;width:560px;display:flex;flex-direction:column;justify-content:center;gap:28px}
    h1{font-family:B;font-weight:800;font-size:92px;line-height:.98;color:#fff;-webkit-text-stroke:14px #2d2347;paint-order:stroke fill;text-shadow:0 8px 0 #2d2347}
    p{font-size:40px;line-height:1.2;color:#2d2347;background:#fff7e8;border:5px solid #2d2347;border-radius:26px;padding:18px 26px;box-shadow:0 8px 0 #2d2347}
    .dev{position:absolute;right:70px;top:50%;transform:translateY(-50%) rotate(-1.5deg);width:1180px;padding:26px;background:#2d2347;border-radius:54px;box-shadow:0 18px 0 rgba(45,35,71,.45)}
    .dev img{display:block;width:100%;border-radius:30px}
    .dev:after{content:'';position:absolute;left:8px;top:50%;width:10px;height:70px;margin-top:-35px;border-radius:5px;background:#4b3f6b}
    </style>${conf}<div class="txt"><h1>${t}</h1><p>${sub}</p></div><div class="dev"><img src="${img}"></div>`);
    await pg.waitForTimeout(150);
    await pg.screenshot({ path: path.join(out, f + '.png') });
  }
  await b.close();
})();
