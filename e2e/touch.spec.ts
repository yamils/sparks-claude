import { expect, test, type Page } from '@playwright/test';
import { SEED, open, settle } from './helpers';

// Touching the board: two fingers on the selected part move, turn and resize it (in either control
// mode), and a part left on top of another one stays there in red and the machine won't start.

type Pt = { x: number; y: number };
const toPage = (page: Page, x: number, y: number) => page.evaluate(([x, y]) => (window as any).__board.toPage(x, y) as Pt, [x, y]);
const mine = (page: Page) => page.evaluate(() => (window as any).__board.mine() as { t: string; x: number; y: number; a?: number; w?: number }[]);
const bad = (page: Page) => page.evaluate(() => (window as any).__board.bad() as number);

/** fingers on the board: each step is the page positions of the fingers that are down */
async function fingers(page: Page, steps: Pt[][]) {
  await page.evaluate((steps) => {
    const cv = document.querySelector('canvas.board')!;
    const fire = (type: string, id: number, p: { x: number; y: number }) => cv.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: p.x, clientY: p.y, bubbles: true, cancelable: true }));
    let down: number[] = [];
    for (const step of steps) {
      step.forEach((p, i) => { const id = i + 1; fire(down.includes(id) ? 'pointermove' : 'pointerdown', id, p); });
      down.filter((id) => id > step.length).forEach((id) => fire('pointerup', id, steps[0][id - 1]));
      down = step.map((_, i) => i + 1);
    }
    down.reverse().forEach((id) => fire('pointerup', id, steps[steps.length - 1][id - 1]));
  }, steps);
  await settle(page, 200);
}

async function plankLevel(page: Page, controls?: string) {
  await open(page, SEED(controls ? { controls } : {}), '/?level=w1-1&solution=1');
  await page.locator('.big-go').click();
  await settle(page, 400);
}

for (const controls of ['menu', 'gestures']) {
  test(`two fingers on the selected part move, turn and stretch it (${controls} mode)`, async ({ page }) => {
    await plankLevel(page, controls);
    const c = await toPage(page, 280, 280);
    await page.mouse.click(c.x, c.y); // select the plank
    const at = (dx: number, dy: number) => ({ x: c.x + dx, y: c.y + dy });
    // fingers 50 px apart on the plank, then: move 40 px right, spread to 100 px and turn ~30°
    const steps: Pt[][] = [[at(-25, 0)], [at(-25, 0), at(25, 0)]];
    for (let k = 1; k <= 6; k++) {
      const r = 25 + (k / 6) * 25, a = (k / 6) * (Math.PI / 6), dx = (k / 6) * 40;
      steps.push([at(dx - r * Math.cos(a), -r * Math.sin(a)), at(dx + r * Math.cos(a), r * Math.sin(a))]);
    }
    await fingers(page, steps);
    const [p] = await mine(page);
    expect(p.w!).toBeGreaterThan(200);
    expect(p.x).toBeGreaterThan(280);
    expect(p.a ?? 0).not.toBe(30);
  });
}

test('two fingers away from any selected part zoom the board, the parts stay put', async ({ page }) => {
  await plankLevel(page);
  const c = await toPage(page, 900, 300);
  await fingers(page, [[c], [c, { x: c.x + 40, y: c.y }], [{ x: c.x - 30, y: c.y }, { x: c.x + 90, y: c.y }]]);
  const [p] = await mine(page);
  expect({ x: p.x, y: p.y, w: p.w, a: p.a }).toEqual({ x: 280, y: 280, w: 200, a: 30 });
});

test('a part left on top of another one stays in red, and the machine won’t start until it’s moved', async ({ page }) => {
  await plankLevel(page);
  const from = await toPage(page, 280, 280), onto = await toPage(page, 760, 700); // the basket
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(onto.x, onto.y, { steps: 8 });
  await page.mouse.up();
  await settle(page, 300);
  expect((await mine(page))[0].x).toBe(760); // it stayed where it was dropped
  expect(await bad(page)).toBe(1);
  await expect(page.locator('.gamefoot .btn.play')).toHaveClass(/blocked/);
  await page.locator('.gamefoot .btn.play').click();
  await expect(page.locator('.bubble')).toContainText('rojo');
  expect(await page.evaluate(() => (window as any).__board.running())).toBe(false);
  // the note sits up top and leaves the red part in view
  const box = await page.locator('.bubble').boundingBox(), part = await toPage(page, 760, 700);
  expect(box!.y + box!.height).toBeLessThan(part.y);
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.tagName, [part.x, part.y])).toBe('CANVAS');
  await page.waitForTimeout(2800); // the drop note at the bottom goes away
  // moved to a free spot: no longer red, and it starts
  const back = await toPage(page, 280, 280);
  await page.mouse.move(onto.x, onto.y);
  await page.mouse.down();
  await page.mouse.move(back.x, back.y, { steps: 8 });
  await page.mouse.up();
  await settle(page, 300);
  expect(await bad(page)).toBe(0);
  await expect(page.locator('.gamefoot .btn.play')).not.toHaveClass(/blocked/);
  await page.locator('.gamefoot .btn.play').click();
  expect(await page.evaluate(() => (window as any).__board.running())).toBe(true);
});
