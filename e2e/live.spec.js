// Real testnet transactions with throwaway accounts. Needs Stellar's testnet and, for the payment, an alert in force.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { Keypair, Networks, TransactionBuilder } from '@stellar/stellar-sdk';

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
  for (const [name, reason] of [['Pay the same home again', 'already paid for this alert chain'], ['Pay a home outside the alert', 'outside the alert area'], ['Ask a chest for other dangers', 'a danger this chest does not pay for'],
    ['Pay a home that joined after the alert', 'enrolled after the disaster began'], ['Pay a home only the organiser vouched for', 'second person has not confirmed']]) {
    await page.getByRole('button', { name }).click();
    await expect(page.locator('.tries li', { hasText: name }).locator('output')).toContainText(reason, { timeout: 60000 });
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
    // The XLM chest is one for villages, so it stores homes more coarsely.
    if (token === 'XLM') await page.locator('[name=grid]').selectOption('5000', { force: true });
    await page.getByRole('button', { name: 'Open this chest on testnet' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('River valley homes', { timeout: 60000 });
    await page.getByRole('button', { name: `Donate 100 ${token}` }).click();
    await expect(page.locator('#said')).toContainText('Donated', { timeout: 60000 });
    await page.getByLabel('Add a home in this town').fill('Belmopan City');
    await page.getByRole('button', { name: 'Enrol a home there' }).click();
    await expect(page.locator('#said')).toContainText('does not know “Belmopan City”');
    await page.getByLabel('Add a home in this town').fill('Tripo');
    await expect(page.locator('#town-towns option[value="Tripoli"]')).toHaveCount(1);
    await page.getByLabel('Add a home in this town').fill('Tripoli');
    await page.getByRole('button', { name: 'Enrol a home there' }).click();
    await expect(page.locator('#said')).toContainText('A home in Tripoli is enrolled', { timeout: 60000 });
    await expect(page.getByLabel('Add a home in this town')).toHaveValue('');
    await expect(page.locator('#reach')).toContainText('1 enrolled home waits for the second person');
    await expect(page.locator('#card')).toContainText('not confirmed by the second person yet');
    await expect(page.getByRole('button', { name: 'Tick the homes you know' })).toBeDisabled();
    await page.getByRole('checkbox', { name: /^Home / }).check();
    await page.getByRole('button', { name: 'Confirm the home I ticked' }).click();
    await expect(page.locator('#said')).toContainText('It counts from now on', { timeout: 60000 });
    await expect(page.locator('#card')).toContainText('Counts from');
    await page.reload();
    await expect(page.locator('#figures')).toContainText(`100 ${token}`, { timeout: 40000 });
    // The chest answered, so the page must not go on saying that it tries again.
    await expect(page.locator('#said')).toBeEmpty();
    await expect(page.locator('#card')).toContainText(token === 'XLM' ? '32.9, 13.2, to a grid of about 5 kilometres' : '32.89, 13.19, to the nearest kilometre');
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save as a spreadsheet' }).click()]);
    const rows = fs.readFileSync(await file.path(), 'utf8').trim().split('\r\n');
    expect(rows).toHaveLength(2);
    expect(rows[1]).toMatch(new RegExp(`"Donation","G[A-Z2-7]{55}","100","${token}","","[0-9a-f]{64}"$`));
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
  await expect(page.locator('#notes li')).toContainText('It counts once the second person has confirmed it');
  await expect(page.locator('#home option')).toHaveCount(1, { timeout: 40000 });
  const since = /Written down(.*?), not confirmed/.exec(await page.locator('#card').textContent())[1];
  expect(new Date(since.replace(' at ', ' ')).getTime()).toBeGreaterThanOrEqual(back);
  await expect(page.locator('#home option')).toHaveCount(1, { timeout: 40000 });
  await page.reload();
  await expect(page.locator('#home option')).toHaveCount(1, { timeout: 40000 });
  await expect(page.locator('#send')).toBeHidden();
});

/**
 * Stands in for the Varial extension, which cannot be installed here. It speaks the extension's own messages to the
 * page and signs with a throwaway key outside of it. What it does not prove is how the real extension looks and asks.
 */
async function extension(page) {
  const [key, mood] = [Keypair.random(), { network: Networks.PUBLIC, answer: 'sign' }];
  await page.exposeFunction('extensionAnswers', (m) => {
    if (m.type === 'REQUEST_CONNECTION_STATUS') return { isConnected: true };
    if (m.type === 'REQUEST_ACCESS') return { publicKey: key.publicKey() };
    if (m.type === 'REQUEST_NETWORK_DETAILS') return { networkDetails: { network: 'X', networkPassphrase: mood.network } };
    if (m.type !== 'SUBMIT_TRANSACTION') return {};
    if (mood.answer === 'no') return { apiError: { code: -4, message: 'The user rejected this request.' } };
    const tx = mood.answer === 'other' ? TransactionBuilder.cloneFrom(TransactionBuilder.fromXDR(m.transactionXdr, Networks.TESTNET), { fee: '999' }).build() : TransactionBuilder.fromXDR(m.transactionXdr, Networks.TESTNET);
    tx.sign(key);
    return { signedTransaction: tx.toXDR(), signerAddress: key.publicKey() };
  });
  await page.addInitScript(() => addEventListener('message', async ({ data }) => {
    if (data?.source === 'FREIGHTER_EXTERNAL_MSG_REQUEST') postMessage({ source: 'FREIGHTER_EXTERNAL_MSG_RESPONSE', messagedId: data.messageId, ...await window.extensionAnswers(data) }, location.origin);
  }));
  return { key, mood };
}

test('a donor gives from a wallet of their own, and nothing moves without its signature', async ({ page }) => {
  const { key, mood } = await extension(page);
  await page.goto('chest/');
  await page.getByLabel('Closes in').selectOption('300');
  await page.getByRole('button', { name: 'Open this chest on testnet' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('River valley homes', { timeout: 60000 });
  const [out, wallet, give] = [page.locator('#gave'), page.locator('#mine'), page.locator('#give button')];
  await page.getByRole('button', { name: 'Connect Varial' }).click();
  await expect(out).toContainText('set to another network');
  mood.network = Networks.TESTNET;
  await page.getByRole('button', { name: 'Connect Varial' }).click();
  await expect(wallet).toContainText('no test XLM', { timeout: 40000 });
  await page.getByRole('button', { name: 'Get free test XLM' }).click();
  await expect(wallet).toContainText('10,000 XLM', { timeout: 60000 });
  await page.locator('#sum').fill('25.5');
  mood.answer = 'no';
  await give.click();
  await expect(out).toContainText('did not sign, so nothing was sent', { timeout: 40000 });
  mood.answer = 'other';
  await give.click();
  await expect(out).toHaveAttribute('data-kind', 'refused', { timeout: 40000 });
  await expect(out).toContainText('returned another transaction', { timeout: 40000 });
  mood.answer = 'sign';
  await give.click();
  await expect(out).toContainText('Donated 25.5 XLM from your wallet', { timeout: 60000 });
  await expect(out.locator('a')).toHaveAttribute('href', PROOF);
  await expect(wallet).toContainText('has 25.5 XLM in this chest', { timeout: 40000 });
  await page.locator('#own').getByRole('button', { name: 'Take my donation back' }).click();
  await expect(out).toContainText('still open', { timeout: 40000 });
  expect(await page.evaluate(() => JSON.stringify({ ...sessionStorage, ...localStorage }))).not.toContain(key.secret());
});

test('a blocked Albedo window is said, and a fresh tap opens it', async ({ page }) => {
  const key = Keypair.random().publicKey();
  // The stand-in speaks as Albedo's window does. The first `blocked` windows are refused, as a browser does.
  await page.addInitScript((pubkey) => {
    window.blocked = 2;
    window.open = () => {
      if (window.blocked-- > 0) return null;
      setTimeout(() => postMessage({ albedo: { protocol: 3 } }, '*'), 50);
      return { closed: false, close() { this.closed = true; }, postMessage: (p) => window.postMessage({ albedoIntentResult: { __reqid: p.__reqid, intent: 'public_key', pubkey } }, '*') };
    };
  }, key);
  await page.goto(`chest/?id=${JSON.parse(fs.readFileSync(new URL('../deployment.json', import.meta.url))).chests['homes-world'].id}`);
  const [out, button, again] = [page.locator('#gave'), page.getByRole('button', { name: 'Connect Albedo' }), page.getByRole('button', { name: 'Open Albedo' })];
  await expect(page.locator('#share')).toContainText('Donors share', { timeout: 60000 });
  await button.click();
  await expect(out).toContainText('blocked the Albedo window');
  await again.click();
  await expect(out).toHaveAttribute('data-kind', 'refused');
  await expect(out).toContainText('Allow pop-ups');
  await expect(button).toHaveAttribute('aria-busy', 'false');
  await page.evaluate(() => { window.blocked = 1; });
  await button.click();
  await again.click();
  await expect(page.locator('#mine')).toContainText(`Albedo, ${key.slice(0, 5)}`, { timeout: 40000 });
});

test('whoever comes back from Albedo without an answer can ask again', async ({ page }) => {
  const key = Keypair.random().publicKey();
  // The first window stays silent, as when Albedo shows its own wallet after a new account was made.
  await page.addInitScript((pubkey) => {
    window.opened = 0;
    window.open = () => {
      const silent = window.opened++ === 0;
      setTimeout(() => postMessage({ albedo: { protocol: 3 } }, '*'), 50);
      return { closed: false, close() { this.closed = true; }, postMessage: (p) => silent || window.postMessage({ albedoIntentResult: { __reqid: p.__reqid, intent: 'public_key', pubkey } }, '*') };
    };
    window.go = (hidden) => { Object.defineProperty(document, 'hidden', { configurable: true, value: hidden }); document.hasFocus = () => !hidden; document.dispatchEvent(new Event('visibilitychange')); };
  }, key);
  await page.goto(`chest/?id=${JSON.parse(fs.readFileSync(new URL('../deployment.json', import.meta.url))).chests['homes-world'].id}`);
  await expect(page.locator('#share')).toContainText('Donors share', { timeout: 60000 });
  await page.getByRole('button', { name: 'Connect Albedo' }).click();
  const again = page.getByRole('button', { name: 'Open Albedo' });
  await expect(again).toHaveCount(0);
  // The page listens for the visitor's return only once Albedo's window is open.
  await page.waitForFunction(() => window.opened === 1);
  await page.evaluate(() => { window.go(true); window.go(false); });
  await expect(page.locator('#gave')).toContainText('has not answered yet');
  await again.click();
  await expect(page.locator('#mine')).toContainText(`Albedo, ${key.slice(0, 5)}`, { timeout: 40000 });
  await expect(again).toHaveCount(0);
  await expect(page.locator('#gave')).toHaveText('');
});
