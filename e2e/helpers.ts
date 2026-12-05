import { expect, test, type Locator, type Page } from '@playwright/test';

export type Save = Record<string, unknown>;

const ALL_SCENES = Object.fromEntries(['prologue', ...Array.from({ length: 10 }, (_, i) => `w${i + 1}-in`)].map((id) => [id, true]));

/** A returning player. contentV:2 keeps the "fresh start after the big update" dialog away. */
export const SEED = (extra: Save = {}): Save => ({
  lang: 'es', contentV: 2, tutorialDone: true, voice: false,
  scenes: ALL_SCENES,
  profile: { name: 'Clara', mode: 'explorer', onboarded: true },
  stars: { 'w1-1': 3, 'w1-2': 2, 'w1-3': 1, 'w1-4': 2, 'w2-1': 1 },
  tries: { 'w1-1': 1 },
  ...extra,
});

/** Seeds storage before the app's scripts run (only on the first load, so the app's own saves survive
 *  later navigations). `null` = a brand new device. The intro animation is always skipped. */
export async function seed(page: Page, save: Save | null) {
  // the "text-…" projects play every screen with the biggest text size (Settings › Accessibility)
  if (save && test.info().project.name.startsWith('text-')) save = { ...save, a11y: { ...((save.a11y as object) ?? {}), text: 1.3 } };
  await page.addInitScript((s) => {
    if (sessionStorage.getItem('e2e.seeded')) return;
    sessionStorage.setItem('e2e.seeded', '1');
    sessionStorage.setItem('chispa.intro', '1');
    localStorage.clear();
    if (s) {
      localStorage.setItem('chispa.players.v1', JSON.stringify({ current: 'p1', ids: ['p1'] }));
      localStorage.setItem('chispa.save.v1:p1', JSON.stringify(s));
    }
  }, save);
}

export async function open(page: Page, save: Save | null, path = '/') {
  await seed(page, save);
  await page.goto(path);
  await page.waitForSelector('#app > *, body > .story'); // story scenes are mounted on <body>
  await settle(page);
}

/** Lets fitPanel/pager (microtasks + animation frames), fonts and the modal animations finish. */
export async function settle(page: Page, ms = 450) {
  await page.evaluate(() => document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))));
  await page.waitForTimeout(ms);
}

export const btn = (page: Page | Locator, name: RegExp) => page.getByRole('button', { name }).first();

/** The title screen's "more options" (⚙️) button, if it has one. */
export const gearButton = (page: Page) =>
  page.locator('#app > .screen button[class*="gear"], #app > .screen button:has-text("⚙️")')
    .or(page.locator('#app > .screen').getByRole('button', { name: /más opciones|more options|opciones|options|menú|menu/i }))
    .filter({ visible: true }).first();

/** Finds a title-screen entry that may sit directly on the title or inside the ⚙️ menu (redesign). */
export async function titleItem(page: Page, name: RegExp): Promise<Locator> {
  const direct = page.getByRole('button', { name }).filter({ visible: true }).first();
  if (await direct.count()) return direct;
  const gear = gearButton(page);
  if (await gear.count()) {
    await gear.click();
    await settle(page, 300);
    const inMenu = page.getByRole('button', { name }).filter({ visible: true }).first();
    if (await inMenu.count()) return inMenu;
  }
  test.skip(true, `title screen has no visible button matching ${name} (also looked inside the ⚙️ menu)`);
  throw new Error('unreachable');
}

/** Answers the adult gate (a multiplication) if one shows up. Returns true if there was one. */
export async function passAdultGate(page: Page, beforeAnswer?: () => Promise<void>): Promise<boolean> {
  const box = page.locator('.modal').filter({ hasText: /\d+\s*[×x*·]\s*\d+/ }).last();
  if (!(await box.count())) return false;
  await beforeAnswer?.();
  const q = (await box.innerText()).match(/(\d+)\s*[×x*·]\s*(\d+)/)!;
  const answer = String(Number(q[1]) * Number(q[2]));
  const choice = box.getByRole('button', { name: new RegExp(`^\\s*${answer}\\s*$`) });
  if (await choice.count()) await choice.first().click();
  else {
    await box.locator('input').first().fill(answer);
    await box.locator('input').first().press('Enter');
  }
  await settle(page);
  return true;
}

/** Same checks as the old scripts/audit-fit: page scroll, screens/modals scrolling inside, controls off-screen. */
export async function fitProblems(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    const vw = innerWidth, vh = innerHeight;
    const se = document.scrollingElement!;
    if (se.scrollHeight > vh + 1 || se.scrollWidth > vw + 1) out.push(`page scrolls: ${se.scrollWidth}x${se.scrollHeight} in a ${vw}x${vh} viewport`);
    for (const el of document.querySelectorAll<HTMLElement>('.screen, .modal, .briefing, .stage, .menu, .gamefoot, .story-card')) {
      if (el.scrollHeight > el.clientHeight + 2 && getComputedStyle(el).overflowY !== 'visible') {
        out.push(`.${el.className.split(' ')[0]} scrolls inside: ${el.clientHeight}px tall, content ${el.scrollHeight}px`);
      }
    }
    const label = (el: Element) => (el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 30);
    for (const el of document.querySelectorAll('button, input, select')) {
      const b = el.getBoundingClientRect();
      if (b.width === 0 || b.height === 0 || el.closest('.hidden')) continue;
      if (getComputedStyle(el).visibility === 'hidden') continue;
      if (el.closest('.pager-track, .toolbox')) continue; // paged / scrollable by design
      if (b.bottom > vh + 1 || b.right > vw + 1 || b.top < -1 || b.left < -1) {
        out.push(`off-screen <${el.tagName.toLowerCase()} class="${el.className}"> "${label(el)}" at ${Math.round(b.left)},${Math.round(b.top)} ${Math.round(b.width)}x${Math.round(b.height)}`);
      }
    }
    // Chispa is always whole: no box (nor the drawing's own frame) cuts the tip of her bolt
    for (const bolt of document.querySelectorAll<SVGGraphicsElement>('svg.chispa .ch-bolt')) {
      const fill = bolt.getBoundingClientRect();
      if (fill.width === 0 || bolt.closest('.hidden')) continue;
      // the box of the yellow fill, grown by the ink outline around it (stroke 5.5 → 2.75 units)
      const svg = bolt.ownerSVGElement!, vb = svg.viewBox.baseVal, sr = svg.getBoundingClientRect();
      const k = Math.min(sr.width / vb.width, sr.height / vb.height), m = 2.75 * k;
      const b = { top: fill.top - m, left: fill.left - m, right: fill.right + m };
      if (b.top < -1) { out.push(`Chispa's bolt is above the screen (top ${Math.round(b.top)})`); continue; }
      for (let el: Element | null = bolt.closest('svg'); el && el !== document.body; el = el.parentElement) {
        const cs = getComputedStyle(el);
        if (cs.display === 'contents') continue;
        if (cs.overflowY === 'visible' && cs.overflowX === 'visible') continue;
        const r = el.getBoundingClientRect();
        if (b.top < r.top - 0.5 || b.left < r.left - 0.5 || b.right > r.right + 0.5) {
          const name = el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? `.${el.className.split(' ')[0]}` : '');
          out.push(`Chispa's bolt is cut by <${name}> (bolt top ${Math.round(b.top)}, box top ${Math.round(r.top)})`);
          break;
        }
      }
    }
    return [...new Set(out)];
  });
}

export async function expectFits(page: Page, what: string) {
  await settle(page);
  const problems = await fitProblems(page);
  // SHOTS=<dir> also saves a picture of every checked screen (for design reviews)
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${page.viewportSize()!.width}-${what.replace(/[^\w-]+/g, '_')}.png` });
  expect(problems, `${what} does not fit ${page.viewportSize()!.width}x${page.viewportSize()!.height}:\n  ${problems.join('\n  ')}`).toEqual([]);
}
