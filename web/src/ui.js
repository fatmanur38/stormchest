// Small helpers shared by every page.
import '@fontsource-variable/mona-sans/wdth.css';

export const $ = (id) => document.getElementById(id);
export const make = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.flat().filter((k) => k !== null && k !== undefined)); return n; };
const outside = (href, text, title) => make('a', { href, target: '_blank', rel: 'noopener', textContent: text, title });
export const proof = (hash, text = 'Proof') => outside(`https://stellar.expert/explorer/testnet/tx/${hash}`, text, 'Open the transaction on stellar.expert');
export const contractLink = (id, text = id) => outside(`https://stellar.expert/explorer/testnet/contract/${id}`, text, 'Open the contract on stellar.expert');
export const link = outside;
export const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
export const ago = (t) => { const m = Math.max(0, Math.round((Date.now() / 1000 - t) / 60)); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
export const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const when = (t) => new Date(t * 1000).toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' });

const ICON = {
  waiting: '<circle cx="9" cy="9" r="7"/>', doing: '<path d="M9 2a7 7 0 1 1-7 7"/>', done: '<path d="m3 9.5 4 4 8-9"/>', refused: '<path d="m4 4 10 10M14 4 4 14"/>', failed: '<path d="M9 3v8M9 14.5v.5"/>',
};
const SAID = { waiting: 'Waiting', doing: 'Working', done: 'Done', refused: 'Refused', failed: 'Failed' };
export function icon(state) {
  const svg = make('span', { className: 'dot', innerHTML: `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[state]}</svg>` });
  svg.append(make('span', { className: 'unseen', textContent: SAID[state] }));
  return svg;
}

/** Judges and donors may not read Arabic or Persian, so tables add a plain English word. The original stays beside it. */
const WORDS = [[/أمطار|مطرية|باران/, 'rain'], [/رياح|باد/, 'wind'], [/أمواج|امواج/, 'high waves'], [/عواصف رعدية|رعد/, 'thunderstorm'], [/ثلوج|برف/, 'snow'], [/ضباب|پدیده مه/, 'fog'], [/صقيع|انجماد/, 'frost'], [/غبار/, 'dust'], [/باردة|کاهش محسوس دما/, 'cold']];
export const named = (event) => {
  if (!/[\u0600-\u06ff]/.test(event)) return capital(event);
  const english = WORDS.filter(([word]) => word.test(event)).map(([, name]) => name).join(', ');
  return make('span', {}, capital(english || 'Alert'), make('small', { lang: 'ar', dir: 'rtl', className: 'original', textContent: event.length > 28 ? `${event.slice(0, 28)}…` : event }));
};

/** Shows the first rows of a long list and a button for the rest. */
export function fold(rows, n) {
  const sheet = rows.closest('.sheet');
  sheet.querySelector('.more')?.remove();
  const rest = [...rows.children].slice(n);
  if (!rest.length) return;
  for (const r of rest) r.hidden = true;
  const more = make('button', { type: 'button', className: 'more', textContent: `Show all ${rows.children.length}` });
  more.onclick = () => { for (const r of rest) r.hidden = false; more.remove(); rest[0].querySelector('a')?.focus({ preventScroll: true }); };
  rows.closest('.scroll').after(more);
}

export function say(out, kind, text, hash) {
  out.dataset.kind = kind;
  out.replaceChildren(text, ...(hash ? [' ', proof(hash)] : []));
}
/** Runs an action once at a time and puts a network failure into plain words. */
export async function attempt(button, out, waiting, action) {
  if (button.ariaBusy === 'true') return;
  button.ariaBusy = 'true';
  say(out, '', waiting);
  try { await action(); } catch (e) { say(out, 'refused', e.message.length < 140 && e.plain ? e.message : 'Stellar testnet did not answer. Please try again.'); console.error(e); }
  button.ariaBusy = 'false';
}

$('nav')?.addEventListener('click', () => { try { $('nav').hidePopover(); } catch { /* already closed */ } });

// The menu lies flat at the top of a page and becomes a floating bar once the page moves.
const bar = document.querySelector('.bar');
const settle = () => { const top = bar.hasAttribute('data-top'); if (top ? scrollY > 24 : scrollY < 8) bar.toggleAttribute('data-top', !top); };
if (bar) { addEventListener('scroll', settle, { passive: true }); settle(); }
