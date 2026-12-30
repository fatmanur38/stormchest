import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { Keypair } from '@stellar/stellar-sdk';
import { STORIES } from '../lib/replay.js';
import { SCENARIOS } from '../lib/simulate.js';

const PAGES = ['', 'judge/', 'chest/', 'evidence/', 'give/', 'check/'];

test.use({ contextOptions: { reducedMotion: 'reduce' } });
test.beforeEach(async ({ page }) => {
  await page.route((url) => url.hostname !== 'localhost', (route) => route.abort());
  page.on('pageerror', (e) => { throw e; });
});

test('a judge replays every real alert with one button, and can reset and repeat', async ({ page }) => {
  await page.goto('judge/');
  const start = page.getByRole('button', { name: 'Start the replay' });
  await start.click();
  await expect(page.locator('#progress')).toHaveText(/^Done\. All \d+ answers were as expected\.$/, { timeout: 50000 });
  await expect(page.locator('.stories > li[data-state="done"]')).toHaveCount(STORIES.length);
  await expect(page.locator('.stories .no')).toHaveCount(0);
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page.locator('.stories > li[data-state]')).toHaveCount(0);
  await expect(start).toBeFocused();
  await page.goto('judge/#jordan');
  await page.reload();
  await expect(page.locator('#jordan .state')).toHaveText('2 of 2 as expected');
});

test('every ready-made simulation answers as the rules say', async ({ page }) => {
  await page.goto('judge/');
  for (const s of SCENARIOS) {
    await page.getByLabel('Ready-made case').selectOption(s.id);
    await page.getByRole('button', { name: 'Ask the contract' }).click();
    await expect(page.getByRole('button', { name: 'Ask the contract' }), s.title).toBeEnabled();
    await expect(page.locator('#simulated .no'), s.title).toHaveCount(0);
    expect(await page.locator('#simulated .yes').count(), s.title).toBeGreaterThan(1);
  }
});

test('a free simulation refuses a home outside the area', async ({ page }) => {
  await page.goto('judge/');
  await page.getByLabel('The home is').selectOption('out');
  await expect(page.locator('#expected')).toContainText('outside the alert area');
  await page.getByRole('button', { name: 'Ask the contract' }).click();
  await expect(page.locator('#simulated')).toContainText('Refused: the home is outside the alert area');
});

test('the replay works from the keyboard alone', async ({ page, browserName }) => {
  // Safari moves to links with Option and Tab, unless its settings say otherwise.
  const next = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.goto('judge/');
  await page.keyboard.press(next);
  await expect(page.getByRole('link', { name: 'Skip to the content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press(next);
  await expect(page.getByRole('button', { name: 'Start the replay' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#progress')).toHaveText(/^Done/, { timeout: 50000 });
});

test('without Stellar the first page says so and points to the replay', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('#count')).toContainText('Stellar did not answer', { timeout: 20000 });
  await expect(page.locator('#count').getByRole('link')).toHaveAttribute('href', /judge/);
  await expect(page.getByRole('button', { name: 'Find a home' })).toBeDisabled();
});

// WebKit does not show requests of a page with a service worker to the test, so they would reach Stellar.
test.describe('no service worker', () => {
  test.use({ serviceWorkers: 'block' });
  test('without Stellar a chest page explains itself and evidence shows the last count', async ({ page }) => {
    await page.goto('chest/?id=CANN3GTYX7OI3YC5D5YM5EOGIW6GECCW67VCFWJL7PMBDDDT7S6XO6FY');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The chest did not answer.', { timeout: 20000 });
    await page.goto('chest/?id=nonsense');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('That is not a chest.');
    await page.goto('give/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The chest did not answer.', { timeout: 20000 });
    await expect(page.getByRole('link', { name: 'Give test money' })).toBeHidden();
    await page.goto('evidence/');
    await expect(page.locator('#nowline')).toContainText('Stellar did not answer', { timeout: 20000 });
  });
});

test('a lost connection is never shown as a refusal', async ({ page }) => {
  await page.goto('');
  await page.getByLabel('Or type a town').fill('tripoli');
  await page.getByRole('button', { name: 'Go', exact: true }).click();
  await page.getByRole('button', { name: 'Run it on testnet' }).click();
  await expect(page.locator('#step-accounts')).toHaveAttribute('data-state', 'unsure', { timeout: 40000 });
  await expect(page.locator('#step-accounts')).toContainText('nothing is known yet');
  await expect(page.locator('[data-state="refused"], [data-state="held"], [data-kind="refused"], [data-kind="held"]')).toHaveCount(0);
  await page.getByRole('button', { name: 'Fetch and submit an alert' }).click();
  await expect(page.locator('#carried')).toHaveText('No publisher answered, so whether an alert is in force is not known.', { timeout: 20000 });
  await expect(page.locator('#carried')).toHaveAttribute('data-kind', 'unsure');
});

test('a browser without a map can still name a town', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await page.goto('');
  await expect(page.getByText('This browser cannot draw the map')).toBeVisible();
  await page.getByLabel('Or type a town').fill('tripoli');
  await page.getByRole('button', { name: 'Go', exact: true }).click();
  await expect(page.locator('#chosen')).toContainText('Tripoli, Libya');
  await expect(page.getByRole('button', { name: 'Run it on testnet' })).toBeEnabled();
});

test('the chest form explains the rules and stops impossible ones', async ({ page }) => {
  await page.goto('chest/');
  await expect(page.locator('#summary')).toContainText('Pays 10 XLM to each enrolled home');
  await expect(page.locator('#summary')).toContainText('none for the same danger while a paid warning still runs');
  await page.getByText('More rules', { exact: true }).click();
  await page.getByLabel('Payments per home').fill('1');
  await expect(page.locator('#summary')).toContainText('One payment per home for the entire season');
  await page.getByLabel('Homes you expect').fill('50');
  await expect(page.locator('#summary')).toContainText('To pay 50 homes once it needs at least 500 XLM, and it can pay 10 of them a day');
  await page.getByRole('button', { name: 'Fishing families' }).click();
  await expect(page.locator('#summary')).toContainText('danger at sea');
  await page.getByLabel('At most per day').fill('5');
  await expect(page.getByRole('alert')).toHaveText('The daily limit must allow at least one payment.');
  await expect(page.getByRole('button', { name: 'Open this chest on testnet' })).toBeDisabled();
});

test('one payment can be followed from the first gift to the closing of the chest', async ({ page }) => {
  await page.goto('evidence/');
  await page.getByRole('button', { name: /^Follow it, the payment/ }).last().click();
  const steps = page.locator('#trail li');
  await expect(steps).toHaveCount(6);
  await expect(steps.first()).toContainText('Donors filled the chest');
  await expect(steps.last()).toContainText('The chest closes');
  await expect(steps.filter({ hasText: 'Real alert' }).getByRole('link', { name: 'The original file' })).toHaveAttribute('href', /^https?:/);
  await expect(page.locator('#trail')).toBeFocused();
});

test('without Stellar the self-check confirms nothing and calls nothing wrong', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('check/');
  await page.getByRole('button', { name: 'Check everything' }).click();
  await expect(page.locator('#said')).toHaveAttribute('data-kind', 'unsure', { timeout: 100000 });
  await expect(page.locator('.checks :is(.yes, .no)')).toHaveCount(0);
});

test('the menu marks the page it is on', async ({ page }) => {
  const marked = page.locator('nav [aria-current]');
  for (const [path, name] of [['', 'How it works'], ['judge/', 'Judge demo'], ['chest/', 'Chests'], ['evidence/', 'Evidence']]) {
    await page.goto(path);
    await expect(marked).toHaveText([name]);
  }
  await page.goto('');
  await page.locator('nav').getByRole('link', { name: 'Build on it' }).click();
  await expect(marked).toHaveText(['Build on it']);
  await page.evaluate(() => scrollTo(0, 0));
  await expect(marked).toHaveText(['How it works']);
});

test('evidence can be searched', async ({ page }) => {
  await page.goto('evidence/');
  await page.getByLabel('Search').fill('no such alert');
  await expect(page.locator('#alerts')).toHaveText('No alert matches.');
  await page.getByLabel('Search').fill('');
  await page.getByLabel('Danger').selectOption({ index: 1 });
  await expect(page.locator('#found')).toContainText('of the latest');
  expect(await page.locator('#payments a').count()).toBeGreaterThan(0);
});

test('an organiser writes homes down without a connection, and nothing looks enrolled', async ({ page, context, browserName }) => {
  test.skip(browserName === 'firefox', 'Playwright’s offline switch stops Firefox before the service worker can answer');
  const id = 'CANN3GTYX7OI3YC5D5YM5EOGIW6GECCW67VCFWJL7PMBDDDT7S6XO6FY';
  await page.goto('chest/');
  // As if this tab had opened the chest.
  await page.evaluate(([chest, secret]) => sessionStorage.setItem('stormchest.testnet', JSON.stringify({ [chest]: secret })), [id, Keypair.random().secret()]);
  await page.goto(`chest/?id=${id}`);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#line')).toContainText('offline');
  await expect(page.locator('#sentence')).toContainText('not known right now', { timeout: 20000 });
  await expect(page.locator('#card')).toBeHidden();
  for (const town of ['Tripoli', 'Amman']) {
    await page.getByLabel('Write down a home in').fill(town);
    await page.getByRole('button', { name: 'Write it down' }).click();
    await expect(page.locator('#notes')).toContainText(town);
  }
  await page.reload();
  const notes = page.locator('#notes li');
  await expect(notes).toHaveCount(2);
  await expect(notes.first()).toContainText('Not enrolled yet');
  await page.getByRole('button', { name: 'Enrol 2 homes' }).dblclick();
  await expect(notes.first()).toContainText('Waiting for a connection', { timeout: 20000 });
  await expect(page.locator('#noted')).toHaveAttribute('data-kind', 'unsure', { timeout: 20000 });
  await expect(page.locator('#organiser [data-kind="done"]')).toHaveCount(0);
  await expect(page.locator('#notes')).not.toContainText('on the ledger');
  const { violations } = await new AxeBuilder({ page }).include('#organiser').analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  await page.getByRole('button', { name: 'Remove the note on Tripoli' }).click();
  await expect(notes).toHaveCount(1);
  await page.reload();
  await expect(notes).toHaveCount(1);
  await expect(notes).toContainText('Amman');
});

for (const path of PAGES) {
  test(`/${path} fits every screen and passes the accessibility rules`, async ({ page }) => {
    await page.goto(path);
    for (const width of [360, 390, 430, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const wide = await page.evaluate(() => {
        const root = document.documentElement;
        const w = root.clientWidth;
        // Decorative pictures may run off the edge, where their section clips them. Nothing may scroll sideways.
        return [...(root.scrollWidth > w ? ['the page scrolls sideways'] : []), ...[...document.querySelectorAll('main *, footer *, header *')].filter((e) => {
          const r = e.getBoundingClientRect();
          return r.width && !e.closest('.map, svg, pre, thead, .scroll, .unseen, .view, img[alt=""]') && (r.right > w + 1 || r.left < -1);
        }).map((e) => `${e.tagName}.${e.className}`)];
      });
      expect(wide, `at ${width}`).toEqual([]);
      if (width !== 390 && width !== 1440) continue;
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).exclude('.map').analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target).join(' | ')}`), `at ${width}`).toEqual([]);
    }
  });
}
