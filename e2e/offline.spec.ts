import { expect, test } from '@playwright/test';
import { SEED, seed } from './helpers';

// The offline worker (public/sw.js): the game keeps working without internet, and the other pages
// of the site (privacy, presentation, the QR landing page) never take the game page's place.
test('offline worker: other pages stay themselves and the game works offline', async ({ page, context }) => {
  await seed(page, SEED());
  await page.goto('/');
  await page.waitForSelector('#app > *');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  // wait until the worker has precached the build
  await expect.poll(async () => page.evaluate(async () => (await (await caches.open((await caches.keys())[0])).keys()).length), { timeout: 15_000 }).toBeGreaterThan(20);
  await page.reload();
  await page.goto('/privacidad.html');
  await expect(page.locator('#app')).toHaveCount(0);
  await expect(page.locator('h1').first()).toContainText('privacidad');
  await page.goto('/presentacion.html');
  await expect(page.locator('h1')).toContainText('El Taller de Yamil');
  await page.goto('/');
  await expect(page.locator('#app > *').first()).toBeAttached();
  await context.setOffline(true);
  await page.goto('/');
  await expect(page.locator('#app > *').first()).toBeAttached();
  await page.goto('/?level=w1-1');
  await expect(page.locator('.game')).toBeAttached({ timeout: 10_000 });
  await context.setOffline(false);
});
