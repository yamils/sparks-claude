import { expect, test } from '@playwright/test';
import { SEED, open, settle } from './helpers';

// Android's Back button (window.__back is what the app calls on it): closes the dialog on top,
// then walks back screen by screen, and reports false on the home screen (the app then goes to
// the background instead of closing).
test('Back closes dialogs and walks back to the home screen', async ({ page }) => {
  await open(page, SEED());
  await page.locator('.tile-notebook').click();
  await settle(page);
  await expect(page.locator('.screen.notebook')).toBeVisible();
  expect(await page.evaluate(() => (window as any).__back())).toBe(true);
  await settle(page);
  await expect(page.locator('.screen.home')).toBeVisible();

  await page.locator('.home-gear').click();
  await expect(page.locator('.modal-back')).toBeVisible();
  expect(await page.evaluate(() => (window as any).__back())).toBe(true);
  await expect(page.locator('.modal-back')).toHaveCount(0);

  expect(await page.evaluate(() => (window as any).__back())).toBe(false);
});

test('Back leaves a level for its world', async ({ page }) => {
  await open(page, SEED(), '/?level=w1-2');
  await page.locator('.big-go').click().catch(() => {});
  await settle(page);
  expect(await page.evaluate(() => (window as any).__back())).toBe(true);
  await settle(page);
  await expect(page.locator('.game')).toHaveCount(0);
});
