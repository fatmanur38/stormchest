// Turns a published CAP file into what the alerts contract takes.
// A wrong conversion cannot do harm: the hash no longer matches and the contract refuses it.
import { hash as sha256 } from '@stellar/stellar-sdk';
import { Buffer } from 'buffer';
import { DOMParser } from '@xmldom/xmldom';
import { hazardsOf } from './hazards.js';

const DSIG = 'http://www.w3.org/2000/09/xmldsig#';
const strict = { warning() {}, error(m) { throw new Error(m); }, fatalError(m) { throw new Error(m); } };
const child = (node, name) => node.getElementsByTagNameNS(DSIG, name)[0];
const clean = (node) => node.textContent.replace(/\s+/g, '');

const escapeText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\r/g, '&#xD;');
const escapeValue = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;').replace(/\t/g, '&#x9;').replace(/\n/g, '&#xA;').replace(/\r/g, '&#xD;');
const order = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/**
 * Canonical XML 1.0 (W3C), inclusive or exclusive, without comments.
 * `scope` holds the namespaces declared so far, `shown` those already written out.
 */
function write(node, exclusive, scope, shown) {
  if (node.nodeType === 3 || node.nodeType === 4) return escapeText(node.data);
  if (node.nodeType === 7) return `<?${node.target}${node.data ? ` ${node.data}` : ''}?>`;
  if (node.nodeType !== 1) return '';
  scope = { ...scope };
  shown = { ...shown };
  const plain = [];
  for (const a of Array.from(node.attributes)) {
    if (a.name === 'xmlns') scope[''] = a.value;
    else if (a.prefix === 'xmlns') scope[a.localName] = a.value;
    else plain.push(a);
  }
  const used = exclusive ? new Set([node.prefix || '', ...plain.map((a) => a.prefix).filter(Boolean)]) : Object.keys(scope);
  let out = `<${node.tagName}`;
  for (const p of [...used].sort(order)) {
    if (p === 'xml' || (scope[p] ?? '') === (shown[p] ?? '')) continue;
    shown[p] = scope[p] ?? '';
    out += ` xmlns${p && `:${p}`}="${escapeValue(shown[p])}"`;
  }
  plain.sort((a, b) => order(a.namespaceURI || '', b.namespaceURI || '') || order(a.localName, b.localName));
  for (const a of plain) out += ` ${a.name}="${escapeValue(a.value)}"`;
  out += '>';
  for (const c of Array.from(node.childNodes)) out += write(c, exclusive, scope, shown);
  return `${out}</${node.tagName}>`;
}

function canonical(node, method) {
  // A signature block keeps the namespaces that were declared around it.
  const scope = {};
  for (let n = node.parentNode; n?.nodeType === 1; n = n.parentNode) {
    for (const a of Array.from(n.attributes)) {
      const p = a.name === 'xmlns' ? '' : a.prefix === 'xmlns' ? a.localName : null;
      if (p !== null && !(p in scope)) scope[p] = a.value;
    }
  }
  return write(node, method.includes('exc-c14n'), scope, {});
}

/** The whole file, with the processing instructions around the root element. */
function canonicalDocument(root, method) {
  let [before, after, seen] = ['', '', false];
  for (const n of Array.from(root.ownerDocument.childNodes)) {
    if (n === root) seen = true;
    if (n.nodeType !== 7 || n.target === 'xml') continue;
    const pi = `<?${n.target}${n.data ? ` ${n.data}` : ''}?>`;
    if (seen) after += `\n${pi}`; else before += `${pi}\n`;
  }
  return Buffer.from(before + canonical(root, method) + after);
}

export function polygon(text) {
  return text.trim().split(/\s+/).map((p) => p.split(',').map(Number));
}

/** `issuers` is the list the contract was deployed with. Throws when the file cannot be used. */
export function read(xml, issuers) {
  const root = new DOMParser({ errorHandler: strict }).parseFromString(xml.toString('utf8'), 'text/xml').documentElement;
  const found = Array.from(root.getElementsByTagNameNS(DSIG, 'Signature'));
  if (!found.length) throw new Error('unsigned');
  const parts = found.map((s) => {
    const info = child(s, 'SignedInfo');
    const method = child(info, 'CanonicalizationMethod').getAttribute('Algorithm');
    const digest = clean(child(info, 'DigestValue'));
    const [before, after] = canonical(info, method).split(digest);
    return { method, digest, before, after, value: Buffer.from(clean(child(s, 'SignatureValue')), 'base64') };
  });
  for (const s of found) s.parentNode.removeChild(s);

  let document;
  const signatures = [];
  for (const p of parts) {
    const issuer = issuers.findIndex((i) => i.before === p.before && i.after === p.after && verify(i.modulus, p));
    if (issuer < 0) continue;
    const text = canonicalDocument(root, p.method);
    if (Buffer.from(sha256(text)).toString('base64') !== p.digest) throw new Error('hash does not match');
    document ??= text;
    if (!document.equals(text)) throw new Error('signatures cover different texts');
    signatures.push({ issuer, value: p.value });
  }
  if (!signatures.length) throw new Error('unknown key');

  const ns = root.namespaceURI;
  const all = (node, name) => Array.from(node.childNodes).filter((n) => n.localName === name && n.namespaceURI === ns);
  const text = (node, name) => all(node, name)[0]?.textContent.trim() ?? '';
  return {
    document, signatures, id: Buffer.from(sha256(document)).toString('hex'),
    sender: text(root, 'sender'), sent: new Date(text(root, 'sent')), status: text(root, 'status'),
    kind: text(root, 'msgType'), scope: text(root, 'scope'),
    references: text(root, 'references').split(/\s+/).filter(Boolean),
    reference: [text(root, 'sender'), text(root, 'identifier'), text(root, 'sent')].join(','),
    infos: all(root, 'info').map((i) => ({
      language: text(i, 'language'), event: text(i, 'event'), headline: text(i, 'headline'), severity: text(i, 'severity'),
      urgency: text(i, 'urgency'), certainty: text(i, 'certainty'), expires: new Date(text(i, 'expires')),
      hazards: hazardsOf(all(i, 'eventCode').map((c) => [text(c, 'valueName'), text(c, 'value')]), `${text(i, 'event')}\n${text(i, 'headline')}`),
      areas: all(i, 'area').map((a) => text(a, 'areaDesc')),
      rings: all(i, 'area').flatMap((a) => all(a, 'polygon').map((p) => polygon(p.textContent))),
    })),
  };
}

// RSA with SHA-256 and PKCS#1 v1.5 padding, exponent 65537, as in contracts/alerts/src/rsa.rs.
const PADDING = `0001${'ff'.repeat(202)}003031300d060960864801650304020105000420`;
function verify(modulus, p) {
  const n = BigInt(`0x${modulus}`);
  const s = BigInt(`0x${p.value.toString('hex')}`);
  if (p.value.length !== 256 || s >= n) return false;
  let x = s;
  for (let i = 0; i < 16; i++) x = (x * x) % n;
  x = (x * s) % n;
  return x.toString(16).padStart(512, '0') === PADDING + Buffer.from(sha256(Buffer.from(p.before + p.digest + p.after))).toString('hex');
}
