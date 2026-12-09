// records the solved run of a few levels as raw video clips (Playwright page video), board only
const { chromium } = require('playwright');
const CONTENT_V = +require('fs').readFileSync(require('path').join(__dirname, '../../../src/storage.ts'), 'utf8').match(/CONTENT_VERSION = (\d+)/)[1];
const fs = require('fs');
const path = require('path');
// the newest "what's new" (src/news.json): already seen, so it doesn't cover the board
const NEWS_ID = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'src', 'news.json'), 'utf8')).releases[0].id;
const LEVELS = (process.argv[2] || 'g1,g5,g6,g9,g10,w8-8').split(',');
const SAVE = { lang: 'es', contentV: CONTENT_V, tutorialDone: true, newsSeen: NEWS_ID, voice: false, music: false, scenes: Object.fromEntries(['prologue', ...Array.from({ length: 10 }, (_, i) => `w${i + 1}-in`)].map((id) => [id, true])),
  profile: { name: 'Clara', mode: 'explorer', onboarded: true, age: 'adult' }, stars: {}, tries: {} };
(async () => {
  const b = await chromium.launch();
  for (const id of LEVELS) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, recordVideo: { dir: 'raw', size: { width: 1280, height: 720 } } });
    const p = await ctx.newPage();
    await p.addInitScript((s) => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', '1'); sessionStorage.setItem('chispa.intro', '1'); localStorage.clear();
      // all year round: without the holiday season's snow and hat (src/season.ts), and no backup reminder
      sessionStorage.setItem('taller.fiestas', '0'); localStorage.setItem('chispa.device.v1', JSON.stringify({ backupAskAt: Date.now() }));
      localStorage.setItem('chispa.players.v1', JSON.stringify({ current: 'p1', ids: ['p1'] })); localStorage.setItem('chispa.save.v1:p1', JSON.stringify(s)); }, SAVE);
    const t0 = Date.now();
    await p.goto(`http://localhost:5199/?level=${id}&solution=1`); await p.waitForTimeout(1500);
    const go = p.locator('.big-go'); if (await go.count()) await go.click();
    await p.waitForTimeout(600);
    // where the board is on screen (for cropping)
    const box = await p.evaluate(() => { const g = window.__game; const c = g.canvas ?? document.querySelector('canvas'); const r = c.getBoundingClientRect(); const a = g.r.toScreen(0, 0), z = g.r.toScreen(1280, 800); return { x: r.left + a.x, y: r.top + a.y, w: z.x - a.x, h: z.y - a.y }; });
    const start = (Date.now() - t0) / 1000;
    // the whole board all along (build.sh crops a fixed rectangle): no lean-in on the last goal
    // (as while the game records a video itself)
    await p.evaluate(() => { window.__game.capturing = true; window.__game.toggleRun(); });
    await p.waitForTimeout(11000);
    const end = (Date.now() - t0) / 1000;
    const video = p.video();
    await ctx.close();
    const file = await video.path();
    fs.renameSync(file, `raw-${id}.webm`);
    fs.writeFileSync(`raw-${id}.json`, JSON.stringify({ start, end, box }));
    console.log(id, start.toFixed(1), end.toFixed(1), JSON.stringify(box));
  }
  await b.close();
})();
