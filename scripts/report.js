// Collects checks from every mode, prints them, and writes reports/judge-results.json and .md.
import fs from 'node:fs';

const LABEL = {
  setup: 'Setup',
  replay: 'Replay: real signed alerts, past time, offline ledger',
  simulation: 'Simulation: invented alerts, offline ledger',
  live: 'Live: real alerts and real transactions on Stellar testnet',
};
export const tx = (hash) => `https://stellar.expert/explorer/testnet/tx/${hash}`;

export function report() {
  const checks = [];
  const notes = [];
  const started = new Date();
  let mode;
  return {
    checks,
    begin(name) { mode = name; console.log(`\n${LABEL[name]}`); },
    check(ok, name, detail = '', links = []) {
      checks.push({ mode, ok: !!ok, name, detail, links, at: new Date().toISOString() });
      console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail && `\n      ${detail}`}${links.map((l) => `\n      ${l}`).join('')}`);
    },
    note(text) { notes.push({ mode, text }); console.log(`NOTE  ${text}`); },
    get failed() { return checks.filter((c) => !c.ok).length; },
    write(exitCode) {
      const count = (m) => checks.filter((c) => c.mode === m).length;
      const data = { network: 'testnet', started: started.toISOString(), finished: new Date().toISOString(), exitCode, passed: checks.length - this.failed, failed: this.failed, ran: Object.keys(LABEL).filter(count), notes, checks };
      const dir = new URL('../reports/', import.meta.url);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(new URL('judge-results.json', dir), `${JSON.stringify(data, null, 1)}\n`);
      fs.writeFileSync(new URL('judge-results.md', dir), `# Judge results\n\n${data.started} to ${data.finished}. ${data.passed} passed, ${data.failed} failed.\n${Object.keys(LABEL).filter((m) => count(m) || notes.some((n) => n.mode === m)).map((m) => `\n## ${LABEL[m]}\n\n${notes.filter((n) => n.mode === m).map((n) => `Note: ${n.text}\n\n`).join('')}${checks.filter((c) => c.mode === m).map((c) => `- ${c.ok ? 'PASS' : '**FAIL**'} ${c.name}${c.detail && `: ${c.detail.replace(/\n\s*/g, ' ')}`}${c.links.map((l, i) => ` [proof${i ? ` ${i + 1}` : ''}](${l})`).join('')}`).join('\n')}\n`).join('')}`);
      console.log(`\n${data.passed} passed, ${data.failed} failed. Written to reports/judge-results.md`);
    },
  };
}
