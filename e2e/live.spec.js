// Real testnet transactions with throwaway accounts. Needs Stellar's testnet and, for the payment, an alert in force.
import { expect, test } from '@playwright/test';

const PROOF = /stellar\.expert\/explorer\/testnet\/tx\/[0-9a-f]{64}/;

test('a home under a real alert is paid, cheating fails, and the donor gets the rest', async ({ page }) => {
  await page.goto('');
  const find = page.getByRole('button', { name: 'Find a home' });
  await expect(find).toBeEnabled({ timeout: 40000 });
  await find.click();
  test.skip((await page.locator('#chosen').textContent()).startsWith('No alert in force'), 'no severe alert is in force right now');
  await expect(page.locator('#chosen')).toContainText('official alert that pays');
  await page.getByRole('button', { name: 'Run it on testnet' }).click();
  await expect(page.locator('#step-pay')).toHaveAttribute('data-state', 'done', { timeout: 120000 });
  await expect(page.locator('#step-pay')).toContainText('rose by 10 XLM');
  await expect(page.locator('#step-pay a')).toHaveAttribute('href', PROOF);
  for (const [name, reason] of [['Pay the same home again', 'already paid for this disaster'], ['Pay a home outside the alert', 'outside the alert area'], ['Ask a chest for other dangers', 'a danger this chest does not pay for']]) {
    await page.getByRole('button', { name }).click();
    await expect(page.locator('.tries li', { hasText: name }).locator('output')).toContainText(reason, { timeout: 40000 });
  }
  await page.getByLabel('Rewrite the alert’s own words').fill('Hurricane');
  await page.getByRole('button', { name: 'Submit', exact: true }).click();
  await expect(page.locator('#forge + output')).toContainText('the signature does not match the text', { timeout: 40000 });
  await page.getByRole('button', { name: /Take the donation back early/ }).click();
  await expect(page.locator('.tries li:last-child output')).toContainText('still open', { timeout: 40000 });
  await page.getByRole('button', { name: /now that it is closed/ }).click({ timeout: 130000 });
  await expect(page.locator('.tries li:last-child output')).toContainText('90 XLM went back', { timeout: 40000 });
});

for (const token of ['XLM', 'USDC']) {
  test(`anyone can open a ${token} chest, donate and enrol, and a reload keeps it`, async ({ page }) => {
    await page.goto('chest/');
    await page.locator('[name=token]').selectOption(token);
    await page.getByLabel('Closes in').selectOption('300');
    await page.getByRole('button', { name: 'Open this chest on testnet' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('River valley homes', { timeout: 60000 });
    await page.getByRole('button', { name: `Donate 100 ${token}` }).click();
    await expect(page.locator('#said')).toContainText('Donated', { timeout: 60000 });
    await page.getByLabel('Town').fill('Tripoli');
    await page.getByRole('button', { name: 'Enrol a home there' }).click();
    await expect(page.locator('#said')).toContainText('A home in Tripoli is enrolled', { timeout: 60000 });
    await page.reload();
    await expect(page.locator('#figures')).toContainText(`100 ${token}`, { timeout: 40000 });
    await expect(page.locator('#card')).toContainText('32.89, 13.19');
    await page.getByRole('button', { name: 'Find my donation' }).click();
    await expect(page.locator('#donor output')).toContainText(`You gave 100 ${token}`, { timeout: 40000 });
    await page.getByRole('button', { name: 'Take my donation back' }).click();
    await expect(page.locator('#said')).toContainText('still open', { timeout: 40000 });
  });
}

test('homes written down offline are enrolled once, at the ledger’s time, after the connection returns', async ({ page, context }) => {
  await page.goto('chest/');
  await page.getByRole('button', { name: 'Open this chest on testnet' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('River valley homes', { timeout: 60000 });
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  await page.getByLabel('Write down a home in').fill('Tripoli');
  await page.getByRole('button', { name: 'Write it down' }).click();
  await expect(page.locator('#notes li')).toContainText('Not enrolled yet');
  await context.setOffline(false);
  const back = Math.floor(Date.now() / 60000) * 60000;
  await page.reload();
  // The connection coming back sends nothing by itself.
  await expect(page.locator('#figures')).toContainText('homes enrolled', { timeout: 40000 });
  await expect(page.locator('#notes li')).toContainText('Not enrolled yet');
  await page.getByRole('button', { name: 'Enrol 1 home' }).dblclick();
  await expect(page.locator('#notes li')).toContainText('Enrolled on the ledger', { timeout: 90000 });
  await expect(page.locator('#notes li a')).toHaveAttribute('href', PROOF);
  const since = /Counts from (.*), the ledger/.exec(await page.locator('#notes li').textContent())[1];
  expect(new Date(since.replace(' at ', ' ')).getTime()).toBeGreaterThanOrEqual(back);
  await expect(page.locator('#home option')).toHaveCount(1, { timeout: 40000 });
  await page.reload();
  await expect(page.locator('#home option')).toHaveCount(1, { timeout: 40000 });
  await expect(page.locator('#send')).toBeHidden();
});
