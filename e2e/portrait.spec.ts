import { expect, test } from '@playwright/test';
import { SEED, open } from './helpers';

// Portrait phones are not supported for playing: the game screen must ask to rotate the device.
test('game asks to rotate in portrait', async ({ page }) => {
  await open(page, SEED(), '/?level=w1-1');
  await expect(page.locator('.rotate-hint')).toBeVisible();
  await expect(page.locator('.game .stage')).toBeHidden();
  const hint = await page.locator('.rotate-hint').boundingBox();
  const vp = page.viewportSize()!;
  expect(hint!.width, 'the rotate overlay should cover the screen width').toBeGreaterThan(vp.width * 0.9);
});
