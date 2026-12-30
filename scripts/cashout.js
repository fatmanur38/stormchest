// npm run cashout             a real alert pays an invented home in test USDC, and the home sends it to an anchor
//                             that would pay it out. You fill in the anchor's page; any name will do.
// npm run cashout -- --fill   fills in the page itself, with an invented person, in the Chromium of Playwright
//                             (CHANNEL=chrome for an installed Chrome)
// npm run cashout -- --save   also writes docs/cashout.json
// npm run cashout -- --check  asks Stellar whether the two transactions in docs/cashout.json happened. Sends nothing.
//
// The anchor is the public test anchor of Stellar's foundation. It follows the same standards as a real one, but it
// pays nobody: no money leaves it. The person is invented.
import fs from 'node:fs';
import { USDC, USDC_ASSET, account, balance, buyUsdc, trustUsdc } from '../lib/chain.js';
import { active, donate, enrol, openChest, pay, record } from '../lib/stormchest.js';
import { withdraw } from '../lib/anchor.js';
import { countryName } from '../lib/countries.js';
import { json } from '../lib/files.js';
import { search, spot } from './live.js';
import { tx } from './report.js';

const DOMAIN = 'testanchor.stellar.org';
const file = new URL('../docs/cashout.json', import.meta.url);

if (process.argv.includes('--check')) {
  const { chestPaid, homeSent, anchorAccount, home } = JSON.parse(fs.readFileSync(file));
  const horizon = async (path) => (await fetch(`https://horizon-testnet.stellar.org/${path}`, { signal: AbortSignal.timeout(20000) })).json();
  const paid = await horizon(`transactions/${chestPaid}`);
  const { _embedded } = await horizon(`transactions/${homeSent}/operations`);
  const op = _embedded?.records?.[0];
  const ok = paid.successful === true && op?.transaction_successful === true && op.from === home && op.to === anchorAccount && op.asset_code === 'USDC' && Number(op.amount) === 10;
  console.log(`${ok ? 'PASS' : 'FAIL'}  the chest paid the home, and the home sent the same 10 test USDC to the anchor`);
  process.exit(ok ? 0 : 1);
}

/** Nobody by this name exists, and example.com belongs to nobody. */
const PERSON = { amount: '10', name: 'Test', surname: 'Household', email: 'household@example.com', bank: '000000000', account: '000000000' };
async function fill(address) {
  if (!process.argv.includes('--fill')) { console.log(`   open this page and fill in anything: ${address}`); return; }
  const { chromium } = await import('@playwright/test');
  const browser = await chromium.launch({ channel: process.env.CHANNEL });
  try {
    const page = await browser.newPage();
    await page.goto(address);
    for (const [name, value] of Object.entries(PERSON)) await page.fill(`#${name}, [name=${name}]`, value);
    await page.click('button:has-text("Submit")');
    await page.getByText('pending_user_transfer_start').waitFor({ timeout: 30000 });
  } finally { await browser.close(); }
}

const d = json('deployment.json');
const feeds = json('relayer/feeds.json');
const [donor, home, stranger] = await Promise.all([account(), account(), account()]);
const [world, canada] = await Promise.all([search(feeds.world, false, 5), search([feeds.canada], true, 40)]);
let chosen;
for (const c of [...world.found, ...canada.found].filter((x) => spot(x.block.rings[0])).slice(0, 6)) {
  await record(stranger, d.alerts, c.alert.document, c.alert.signatures, c.block.n);
  const stored = await active(d.alerts, Buffer.from(c.alert.id, 'hex'), c.block.n).catch((e) => { if (e.code) return null; throw e; });
  if (stored) { chosen = { ...c, stored }; break; }
}
if (!chosen) { console.log('No suitable alert is in force right now. Try again later.'); process.exit(0); }
const { alert, block, stored, url } = chosen;
console.log(`1  “${block.event}”, ${countryName(stored.country)}, is genuine and in force`);

await Promise.all([buyUsdc(donor, 10), trustUsdc(home)]);
const chest = (await openChest(donor, d.code.chest.sha256, { name: 'Practice chest, cash-out', token: USDC, alerts: d.alerts, signers: 1, urgency: 2, amount: 1e8, dailyLimit: 1e8, hazards: stored.hazards, closes: Math.floor(Date.now() / 1000) + 3600, practice: true })).value;
const id = Buffer.alloc(32, 1);
await enrol(donor, chest, id, spot(block.rings[0]), home.publicKey());
await donate(donor, chest, 1e8);
const paid = await pay(stranger, chest, Buffer.from(alert.id, 'hex'), block.n, [id]);
console.log(`2  the chest paid the home 10 test USDC            ${tx(paid.hash)}`);

const out = await withdraw({ domain: DOMAIN, key: home, asset: USDC_ASSET, amount: 10, fill });
const left = await balance(home.publicKey(), USDC);
console.log(`3  the home sent it to the anchor                  ${tx(out.sent.hash)}`);
const fee = out.last.fee_details?.total ?? out.last.amount_fee;
const seconds = Math.round(Date.parse(out.last.completed_at) / 1000 - paid.at);
console.log(`4  the anchor says: ${out.last.status}. ${Number(out.last.amount_in)} USDC came in, ${out.last.amount_out} ${out.last.amount_out_asset} would go out, after its fee of ${fee}`);
console.log(`   ${seconds} seconds after the chest's payment. This is a test anchor: no money left it.`);
if (process.argv.includes('--save')) {
  fs.writeFileSync(file, `${JSON.stringify({
    alert: url, event: block.event, country: countryName(stored.country), chest, home: home.publicKey(), chestPaid: paid.hash, chestPaidAt: new Date(paid.at * 1000).toISOString(),
    anchor: DOMAIN, anchorAccount: out.last.withdraw_anchor_account, homeSent: out.sent.hash, status: out.last.status, completedAt: out.last.completed_at, seconds,
    amountIn: out.last.amount_in, amountOut: out.last.amount_out, amountOutAsset: out.last.amount_out_asset, fee, steps: out.steps,
  }, null, 1)}\n`);
}
process.exit(left === 0n ? 0 : 1);
