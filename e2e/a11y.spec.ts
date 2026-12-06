import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { SEED, open, settle } from './helpers';

// Accessibility scan (axe-core) of the main screens. Fails on CRITICAL problems (a control a screen
// reader can't name, for example); the rest is printed so it can be worked through. Rules left out:
// 'region' (a game screen is not a document), 'meta-viewport' (pinch-zoom is the board's own
// gesture, so the page itself doesn't zoom).
test('axe: no serious or critical problems on the main screens', async ({ page }) => {
  const critical: string[] = [];
  const scan = async (name: string) => {
    await settle(page);
    const r = await new AxeBuilder({ page }).disableRules(['region', 'meta-viewport']).analyze();
    for (const v of r.violations) {
      console.log(`[${name}] ${v.impact} ${v.id}: ${v.help} (${v.nodes.length}) e.g. ${v.nodes[0]?.target.join(' ')}`);
      if (v.impact === 'critical' || v.impact === 'serious') critical.push(`${name}: ${v.id} ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
    }
  };
  await open(page, SEED());
  await scan('title');
  await page.locator('.tile-map').click(); await scan('worlds');
  await page.locator('.topbar .btn').first().click();
  await page.locator('.tile-notebook').click(); await scan('notebook');
  await page.locator('.topbar .btn').first().click();
  await page.locator('.tile-shop').click(); await scan('shop');
  await page.goto('/?level=w1-1'); await page.locator('.big-go').click(); await scan('game');
  expect(critical).toEqual([]);
});
