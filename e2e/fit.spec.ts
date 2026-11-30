import { expect, test, type Page } from '@playwright/test';
import { SEED, btn, expectFits, gearButton, open, passAdultGate, settle, titleItem } from './helpers';
import { CHALLENGES } from '../src/levels/challenges';

// One test per screen and size, each in a fresh browser context (Playwright's default).

test.describe('first run', () => {
  test('onboarding', async ({ page }) => {
    await open(page, null);
    await expect(page.locator('.screen.onboard')).toBeVisible();
    await expectFits(page, 'onboarding');
  });

  test('tutorial + skip', async ({ page }) => {
    await open(page, null);
    await btn(page, /Prefiero no decirlo|Skip/i).click();
    await expect(page.locator('.game')).toBeVisible();
    await expect(page.locator('.skip-tut'), 'the tutorial must offer a skip button').toBeVisible();
    await expectFits(page, 'tutorial');
    await page.locator('.skip-tut').click();
    const confirm = page.locator('.modal .confirm');
    await expect(confirm).toBeVisible();
    await expectFits(page, 'skip-tutorial confirmation');
    await confirm.locator('.btn.primary').click();
    await expect(page.locator('.world').first()).toBeAttached();
    await expectFits(page, 'worlds after skipping the tutorial');
  });
});

test.describe('title', () => {
  test('title screen', async ({ page }) => {
    await open(page, SEED());
    // the title is being redesigned: .screen.title (old) or .screen.home (new)
    await expect(page.locator('#app > .screen.title, #app > .screen.home')).toBeVisible();
    await expectFits(page, 'title');
  });

  test('⚙️ menu', async ({ page }) => {
    await open(page, SEED());
    const gear = gearButton(page);
    test.skip(!(await gear.count()), 'title screen has no ⚙️ button');
    await gear.click();
    await settle(page);
    test.skip(await page.locator('.panel.settings').isVisible(), '⚙️ opens Settings directly (covered by the settings tests), no separate menu');
    await expectFits(page, '⚙️ menu');
  });

  test('players modal', async ({ page }) => {
    await open(page, SEED());
    const chip = page.locator('.player-chip').filter({ visible: true });
    await ((await chip.count()) ? chip.first() : await titleItem(page, /Quién juega|Who.?s playing|Jugador|Player/i)).click();
    await expect(page.locator('.modal .players')).toBeVisible();
    await expectFits(page, 'players modal');
  });
});

async function toWorlds(page: Page, extra = {}) {
  await open(page, SEED(extra));
  await (await titleItem(page, /Mundos|Worlds/i)).click();
  await expect(page.locator('.world').first()).toBeAttached();
}
async function toLevels(page: Page, extra = {}) {
  await toWorlds(page, extra);
  await settle(page);
  await page.locator('.world:not(.tutorial-card):not(.locked)').first().click();
  await expect(page.locator('.lvl').first()).toBeAttached();
}

test.describe('worlds and levels', () => {
  test('worlds', async ({ page }) => {
    await toWorlds(page);
    await expectFits(page, 'worlds');
  });

  test('levels', async ({ page }) => {
    await toLevels(page);
    await expectFits(page, 'levels of world 1');
  });

  test('replay dialog', async ({ page }) => {
    await toLevels(page, { drafts: { 'w1-1': [{ t: 'plank', x: 300, y: 300, a: 30 }] } });
    await page.locator('.lvl').first().click();
    await expect(page.locator('.modal .replay')).toBeVisible();
    await expectFits(page, 'replay dialog');
  });

  // "Desafíos extra": a won level offers its challenges (SEED has w1-1 won)
  test('challenges dialog', async ({ page }) => {
    test.skip(!CHALLENGES['w1-1']?.length, 'w1-1 has no extra challenges');
    await toLevels(page);
    await page.locator('.lvl').first().click();
    await expect(page.locator('.modal .replay .ch-item').first()).toBeVisible();
    await expectFits(page, 'challenges dialog');
  });

  test('challenge run', async ({ page }) => {
    test.skip(!CHALLENGES['w1-1']?.length, 'w1-1 has no extra challenges');
    await toLevels(page);
    await page.locator('.lvl').first().click();
    await page.locator('.modal .replay .ch-item').first().click();
    await expect(page.locator('.game .stage')).toBeVisible();
    await expect(page.locator('.goal.ch-rule').first()).toBeAttached();
    await expectFits(page, 'challenge run');
  });

  test('story scene', async ({ page }) => {
    await open(page, SEED({ scenes: {} }), '/?level=w1-2');
    await expect(page.locator('.story-card')).toBeVisible();
    await expectFits(page, 'story scene (prologue)');
  });

  test('briefing', async ({ page }) => {
    await open(page, SEED(), '/?level=w1-2');
    await expect(page.locator('.briefing')).toBeVisible();
    await expectFits(page, 'briefing');
  });
});

test.describe('game', () => {
  // w10-8 has 5 goals: the longest goal list in the header
  for (const id of ['w1-1', 'w5-7', 'w8-8', 'w10-8']) {
    test(`game ${id}`, async ({ page }) => {
      await open(page, SEED(), `/?level=${id}`);
      await page.locator('.big-go').click();
      await expect(page.locator('.game .stage')).toBeVisible();
      await expectFits(page, `game ${id}`);
    });
  }

  test('win modal', async ({ page }) => {
    await open(page, SEED(), '/?level=w1-1&solution=1');
    await page.locator('.big-go').click();
    await page.locator('.gamefoot .btn.play').click(); // the solution is already on the board
    await expect(page.locator('.modal .win')).toBeVisible({ timeout: 15_000 });
    await settle(page, 900); // stars pop in
    await expectFits(page, 'win modal');
  });

  test('challenge win modal', async ({ page }) => {
    // the quickest one to watch: Jupiter's strong gravity, else whatever w1-1 has
    const ch = CHALLENGES['w1-1']?.find((c) => c.id === 'jupiter') ?? CHALLENGES['w1-1']?.[0];
    test.skip(!ch, 'w1-1 has no extra challenges');
    await open(page, SEED(), `/?level=w1-1&challenge=${ch!.id}&solution=1`);
    await page.locator('.gamefoot .btn.play').click();
    await expect(page.locator('.modal .ch-win')).toBeVisible({ timeout: 25_000 });
    await settle(page, 900);
    await expectFits(page, 'challenge win modal');
  });

  test('sandbox', async ({ page }) => {
    await open(page, SEED());
    await (await titleItem(page, /Taller libre|Free workshop/i)).click();
    await expect(page.locator('.game.mode-sandbox')).toBeVisible();
    await expectFits(page, 'sandbox');
  });
});

async function toNotebook(page: Page, tab = 0) {
  await open(page, SEED());
  await (await titleItem(page, /Cuaderno|Notebook/i)).click();
  await expect(page.locator('.screen.notebook')).toBeVisible();
  if (tab) {
    await page.locator('.screen.notebook .tabs .tab').nth(tab).click();
    await settle(page, 250);
  }
}

test.describe('notebook', () => {
  ['experiments', 'story', 'badges', 'shop'].forEach((name, i) => {
    test(`notebook: ${name}`, async ({ page }) => {
      await toNotebook(page, i);
      await expectFits(page, `notebook tab "${name}"`);
    });
  });

  ['colors', 'accessories', 'part skins'].forEach((name, i) => {
    test(`shop: ${name}`, async ({ page }) => {
      await toNotebook(page, 3);
      const cats = page.locator('.shop-cats .chip');
      await expect(cats).toHaveCount(3);
      await cats.nth(i).click();
      await expectFits(page, `shop category "${name}"`);
    });
  });

  test('experiment card', async ({ page }) => {
    await toNotebook(page);
    await page.locator('button.xcard').first().click();
    await expect(page.locator('.modal')).toBeVisible();
    await expectFits(page, 'experiment card');
  });
});

test.describe('settings and families', () => {
  ['general', 'game', 'breaks', 'accessibility'].forEach((name, i) => {
    test(`settings: ${name}`, async ({ page }) => {
      await open(page, SEED());
      await (await titleItem(page, /Ajustes|Settings/i)).click();
      await expect(page.locator('.panel.settings')).toBeVisible();
      if (i) await page.locator('.panel.settings .tabs .tab').nth(i).click();
      await expectFits(page, `settings tab "${name}"`);
    });
  });

  ['what they learned', 'the game', 'learning', 'privacy'].forEach((name, i) => {
    test(`families: ${name}`, async ({ page }) => {
      await open(page, SEED());
      await (await titleItem(page, /familias|families/i)).click();
      await settle(page, 250);
      if (await passAdultGate(page, () => expectFits(page, 'adult gate'))) test.info().annotations.push({ type: 'note', description: 'passed the adult gate' });
      await expect(page.locator('.panel.families')).toBeVisible();
      if (i) await page.locator('.panel.families .tabs .tab').nth(i).click();
      await expectFits(page, `families tab "${name}"`);
    });
  });
});
