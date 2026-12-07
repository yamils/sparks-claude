// The end-user review tour (.claude/skills/revision-usuarios): walks the game the way a kid, a
// family and a teacher meet it, on a phone, and leaves a screenshot and some measurements of each
// screen in e2e/revision-out/ for the review. Not part of the regular battery: it runs only with
//   REVISION=1 npx playwright test -c e2e --project=revision --trace off
// A step that can't be reached is noted and the tour goes on (the review says what is missing).
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { test, type Page } from '@playwright/test';
import { SEED, btn, gearButton, open, passAdultGate, seed, settle, titleItem } from './helpers';

const OUT = new URL('./revision-out/', import.meta.url).pathname;
const LANG = process.env.REVISION_LANG || 'es';

/** what a screen asks of the person looking at it */
async function measure(page: Page) {
  return page.evaluate(() => {
    const vw = innerWidth, vh = innerHeight;
    const shown = (el: Element) => {
      const b = el.getBoundingClientRect();
      if (b.width < 1 || b.height < 1 || b.bottom < 0 || b.right < 0 || b.top > vh || b.left > vw) return false;
      const cs = getComputedStyle(el);
      return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05 && !el.closest('[aria-hidden="true"], .hidden');
    };
    // the topmost layer: an open modal, or else the screen
    const modals = [...document.querySelectorAll('.modal')].filter(shown);
    const root: Element = modals.at(-1) ?? document.body;
    const words: string[] = [];
    let minFont = Infinity, blocks = 0, longest = 0;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const t = (n.textContent ?? '').replace(/\s+/g, ' ').trim();
      const el = n.parentElement;
      if (!t || !el || !shown(el) || el.closest('script, style, svg, canvas')) continue;
      const w = t.split(' ').filter((x) => /\p{L}/u.test(x));
      if (!w.length) continue;
      words.push(...w);
      blocks++;
      longest = Math.max(longest, w.length);
      minFont = Math.min(minFont, parseFloat(getComputedStyle(el).fontSize));
    }
    const label = (el: Element) => ((el as HTMLElement).innerText || el.getAttribute('aria-label') || el.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
    const buttons = [...root.querySelectorAll('button, [role="button"], a.btn, input, select')].filter(shown);
    const small: string[] = [], unnamed: string[] = [], textOnly: string[] = [];
    let minTap = Infinity;
    for (const b of buttons) {
      const r = b.getBoundingClientRect();
      const side = Math.min(r.width, r.height);
      minTap = Math.min(minTap, side);
      const name = label(b);
      if (side < 44 && !b.closest('.toolbox')) small.push(`${name.slice(0, 28) || b.className} (${Math.round(r.width)}×${Math.round(r.height)})`);
      if (!name) unnamed.push(String((b as HTMLElement).className).slice(0, 40));
      // a word with no picture next to it: someone who can't read yet doesn't know what it does
      const hasPic = !!b.querySelector('svg, img, .mi, [class*="ic"]') || /\p{Extended_Pictographic}/u.test(name);
      if (name && !hasPic && /\p{L}{3}/u.test(name)) textOnly.push(name.slice(0, 30));
    }
    return {
      layer: modals.length ? 'modal' : 'screen',
      words: words.length, textBlocks: blocks, longestBlockWords: longest,
      minFontPx: Number.isFinite(minFont) ? minFont : null,
      buttons: buttons.length, minTapPx: Number.isFinite(minTap) ? Math.round(minTap) : null,
      smallTargets: small.slice(0, 12), unnamedButtons: unnamed.slice(0, 8), textOnlyButtons: textOnly.slice(0, 12),
      text: words.join(' ').slice(0, 900),
    };
  });
}

let n = 0;
const log: Record<string, unknown>[] = [];
/** one screen of the tour: a screenshot and its measurements, with how many taps it took to get there */
async function shot(page: Page, journey: string, name: string, taps: number, note = '') {
  await settle(page, 500);
  const id = `${String(++n).padStart(2, '0')}-${journey}-${name}`;
  await page.screenshot({ path: `${OUT}${id}.png` });
  log.push({ id, journey, name, taps, note, ...(await measure(page)) });
}
/** a step that may not be reachable: noted, and the tour goes on */
async function step(page: Page, journey: string, name: string, fn: () => Promise<unknown>) {
  try { await fn(); } catch (e) {
    log.push({ id: `--${journey}-${name}`, journey, name, error: String((e as Error).message).split('\n')[0].slice(0, 200) });
    try { await page.screenshot({ path: `${OUT}xx-${journey}-${name}.png` }); } catch { /* the page is gone */ }
  }
}

test.describe.configure({ mode: 'serial' });
test.beforeAll(() => { rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true }); });
test.afterAll(() => { writeFileSync(`${OUT}tour.json`, JSON.stringify({ lang: LANG, viewport: '844×390 phone, touch', screens: log }, null, 1)); });

test('kid, first time on a new device', async ({ page }) => {
  test.setTimeout(180_000);
  const J = 'chico';
  let taps = 0;
  await open(page, null);
  await shot(page, J, 'bienvenida', taps, 'what a new device shows first');
  await step(page, J, 'quien-juega', async () => {
    await btn(page, /Prefiero no decirlo|Skip|Pular|Passer|Salta/i).click(); taps++;
    await shot(page, J, 'quien-juega', taps);
  });
  await step(page, J, 'tutorial', async () => {
    await page.locator('.mode-card').first().click(); taps++;
    await page.locator('.game').waitFor();
    await shot(page, J, 'tutorial', taps, 'the first thing to do in the game');
  });
});

// a first level, played the way a kid plays it: press go with nothing placed, then ask for help
test('kid, first level after the tutorial', async ({ page }) => {
  test.setTimeout(120_000);
  const J = 'chico';
  await open(page, SEED({ lang: LANG, stars: {}, tries: {} }), '/?level=w1-1');
  await step(page, J, 'mision', async () => {
    await page.locator('.briefing').waitFor({ timeout: 5000 });
    await shot(page, J, 'mision', 0, 'briefing of the first level');
    await page.locator('.big-go').click();
    await shot(page, J, 'tablero', 1, 'the board before doing anything');
  });
  await step(page, J, 'falla', async () => {
    await page.locator('.gamefoot .btn.play').click();
    const skip = page.locator('.predict-skip');
    if (await skip.count()) { await shot(page, J, 'prediccion', 2, 'asked to guess before it runs'); await skip.click(); }
    await page.waitForTimeout(6000);
    await shot(page, J, 'despues-de-fallar', 3, 'ran with nothing placed: what tells the kid what went wrong?');
  });
  await step(page, J, 'pista', async () => {
    await page.locator('.hintbtn').click({ force: true });
    await shot(page, J, 'pista', 4, 'Chispa\'s first clue');
  });
  await step(page, J, 'gana', async () => {
    await page.goto('/?level=w1-1&solution=1');
    await page.locator('.big-go').click();
    await page.locator('.gamefoot .btn.play').click();
    const skip = page.locator('.predict-skip');
    if (await skip.count()) await skip.click();
    await page.locator('.modal .win').waitFor({ timeout: 20000 });
    // after the stars have flown to the wallet (an animation that, caught halfway, looks like a broken star)
    await page.waitForTimeout(4000);
    await shot(page, J, 'gano', 0, 'the win screen');
  });
});

test('kid coming back', async ({ page }) => {
  const J = 'vuelve';
  await open(page, SEED({ lang: LANG }));
  await shot(page, J, 'portada', 0, 'what a returning kid sees');
  await step(page, J, 'mundos', async () => {
    await (await titleItem(page, /Mundos|Worlds|Mondes|Mondi/i)).click();
    await shot(page, J, 'mundos', 1);
    await page.locator('.world:not(.tutorial-card):not(.locked)').first().click();
    await shot(page, J, 'niveles', 2);
  });
  await step(page, J, 'tablero-dificil', async () => {
    await page.goto('/?level=w6-5');
    await page.locator('.big-go').click();
    await shot(page, J, 'nivel-medio', 0, 'a level halfway through the game, with more parts');
  });
});

test('family deciding and setting up', async ({ page }) => {
  const J = 'familia';
  await page.goto('/presentacion.html');
  await shot(page, J, 'presentacion', 0, 'the web page a parent lands on from a shared link or the store');
  // the whole page too (the shot above is only what fits on the phone before scrolling)
  await page.screenshot({ path: `${OUT}${String(n).padStart(2, '0')}b-${J}-presentacion-completa.png`, fullPage: true });
  await open(page, SEED({ lang: LANG }));
  await step(page, J, 'para-familias', async () => {
    await (await titleItem(page, /familias|families|famílias|familles|famiglie/i)).click();
    await shot(page, J, 'para-familias', 2);
    const tabs = page.locator('.panel.families .tabs .tab');
    for (let i = 1; i < (await tabs.count()); i++) { await tabs.nth(i).click(); await shot(page, J, `para-familias-${i}`, 3); }
  });
  await open(page, SEED({ lang: LANG }));
  await step(page, J, 'ajustes', async () => {
    await (await titleItem(page, /Ajustes|Settings|Configura|Réglages|Impostazioni/i)).click();
    await shot(page, J, 'ajustes', 2);
    const tabs = page.locator('.panel.settings .tabs .tab');
    for (let i = 1; i < (await tabs.count()); i++) { await tabs.nth(i).click(); await shot(page, J, `ajustes-${i}`, 3); }
  });
  await open(page, SEED({ lang: LANG }));
  await step(page, J, 'copia', async () => {
    await (await titleItem(page, /Copia de seguridad|Backup|Cópia|Sauvegarde/i)).click();
    await settle(page, 250);
    await shot(page, J, 'pregunta-de-grandes', 2, 'the grown-up question before something leaves the app');
    await passAdultGate(page);
    await shot(page, J, 'copia', 3);
  });
  await open(page, SEED({ lang: LANG }));
  await step(page, J, 'jugadores', async () => {
    const chip = page.locator('.player-chip').filter({ visible: true });
    await ((await chip.count()) ? chip.first() : await titleItem(page, /Quién juega|Who.?s playing|Jugador|Player/i)).click();
    await shot(page, J, 'jugadores', 1, 'adding a sibling');
  });
});

test('teacher in a classroom', async ({ page }) => {
  const J = 'docente';
  await open(page, SEED({ lang: LANG, classroom: { groups: 4, turn: 1 } }));
  await step(page, J, 'modo-clase', async () => {
    await (await titleItem(page, /Ajustes|Settings|Configura|Réglages|Impostazioni/i)).click();
    await page.locator('.panel.settings .tabs .tab').nth(2).click();
    await shot(page, J, 'ajustes-clase', 2, 'turning classroom mode on');
  });
  await step(page, J, 'turno', async () => {
    await page.goto('/?level=w3-2');
    await page.locator('.briefing').waitFor();
    await shot(page, J, 'mision-con-turno', 0, 'a projected briefing: whose turn it is');
    await page.locator('.big-go').click();
    await shot(page, J, 'tablero-proyectado', 1);
  });
  await seed(page, SEED({ lang: LANG }));
  await step(page, J, 'de-a-dos', async () => {
    await page.goto('/');
    await page.waitForSelector('#app > *');
    await gearButton(page).click();
    await page.locator('.duo-item').click();
    await shot(page, J, 'de-a-dos', 2, 'two kids on one tablet');
  });
});
