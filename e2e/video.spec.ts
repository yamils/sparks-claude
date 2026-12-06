// Recording a video of the invention: offered only where the device can record (canvas.captureStream
// and MediaRecorder). Where they are missing (the iPhone app on older iOS, some in-app browsers) or
// fail, the "Grabar" buttons are not there, instead of a button that breaks.
import { expect, test, type Page } from '@playwright/test';
import { SEED, seed, settle } from './helpers';

async function win(page: Page) {
  await seed(page, SEED());
  await page.goto('/?level=w1-3&solution=1');
  await page.locator('.big-go').click();
  await settle(page, 300);
  await page.locator('button.play, .btn.play').first().click();
  const skip = page.locator('.predict-skip');
  if (await skip.count()) await skip.click();
  await expect(page.locator('.modal .win')).toBeVisible({ timeout: 20000 });
  await page.locator('.modal .win .more-btn').click();
  await expect(page.locator('.more-sheet')).toBeVisible();
}
const recordBtn = (page: Page) => page.locator('.more-sheet').getByRole('button', { name: /^Grabar$/ });

test('a browser that can record offers "Grabar", and it makes a video', async ({ page }) => {
  await win(page);
  await expect(recordBtn(page)).toBeVisible();
  await recordBtn(page).click();
  await page.locator('.record-sheet').getByRole('button', { name: /Horizontal/ }).click();
  await expect(page.locator('video.rec-video')).toBeVisible({ timeout: 25000 });
});

test('without MediaRecorder there is no "Grabar", and slow motion can only be watched', async ({ page }) => {
  await page.addInitScript(() => { delete (window as any).MediaRecorder; });
  await win(page);
  await expect(recordBtn(page)).toHaveCount(0);
  await page.locator('.more-sheet').getByRole('button', { name: /Cámara lenta/ }).click();
  await expect(page.locator('.slow-sheet')).toBeVisible();
  await expect(page.locator('.slow-sheet').getByRole('button', { name: /Grabarla/ })).toHaveCount(0);
  await expect(page.locator('.slow-sheet').getByRole('button', { name: /Mirarla/ })).toBeVisible();
});

test('without canvas.captureStream there is no "Grabar"', async ({ page }) => {
  await page.addInitScript(() => { delete (HTMLCanvasElement.prototype as any).captureStream; });
  await win(page);
  await expect(recordBtn(page)).toHaveCount(0);
});

test('a recorder that fails: the replay still plays, no error, and "Grabar" is gone afterwards', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    (window as any).MediaRecorder = class { static isTypeSupported() { return true; } constructor() { throw new Error('NotSupportedError'); } };
  });
  await win(page);
  await recordBtn(page).click();
  await page.locator('.record-sheet').getByRole('button', { name: /Horizontal/ }).click();
  await expect(page.locator('#toasts')).toContainText(/no puede grabar videos/, { timeout: 20000 });
  await expect(page.locator('video.rec-video')).toHaveCount(0);
  expect(errors).toEqual([]);
  // a new visit on this device: the button is not offered any more
  await page.goto('/?level=w1-3&solution=1');
  await page.locator('.big-go').click();
  await settle(page, 300);
  await page.locator('button.play, .btn.play').first().click();
  const skip = page.locator('.predict-skip');
  if (await skip.count()) await skip.click();
  await expect(page.locator('.modal .win')).toBeVisible({ timeout: 20000 });
  await page.locator('.modal .win .more-btn').click();
  await expect(page.locator('.more-sheet')).toBeVisible();
  await expect(recordBtn(page)).toHaveCount(0);
});
