// Turns a published CAP file into what the alerts contract takes.
// A wrong conversion cannot do harm: the hash no longer matches and the contract refuses it.
import crypto from 'node:crypto';
import { DOMParser } from '@xmldom/xmldom';
import { C14nCanonicalization, ExclusiveCanonicalization } from 'xml-crypto';

const DSIG = 'http://www.w3.org/2000/09/xmldsig#';
const strict = { warning() {}, error(m) { throw new Error(m); }, fatalError(m) { throw new Error(m); } };
const sha256 = (b) => crypto.createHash('sha256').update(b).digest();
const child = (node, name) => node.getElementsByTagNameNS(DSIG, name)[0];
const clean = (node) => node.textContent.replace(/\s+/g, '');

function canonical(node, method) {
  const how = method.includes('exc-c14n') ? new ExclusiveCanonicalization() : new C14nCanonicalization();
  return how.process(node, {}).toString();
}

/** The whole file: xml-crypto leaves out processing instructions around the root element. */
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
    // An inclusive form would inherit namespaces, so SignedInfo is taken on its own.
    const alone = canonical(info, method);
    const [before, after] = alone.split(digest);
    return { method, digest, before, after, value: Buffer.from(clean(child(s, 'SignatureValue')), 'base64') };
  });
  for (const s of found) s.parentNode.removeChild(s);

  let document;
  const signatures = [];
  for (const p of parts) {
    const issuer = issuers.findIndex((i) => i.before === p.before && i.after === p.after
      && crypto.verify('sha256', Buffer.from(p.before + p.digest + p.after), key(i.modulus), p.value));
    if (issuer < 0) continue;
    const text = canonicalDocument(root, p.method);
    if (sha256(text).toString('base64') !== p.digest) throw new Error('hash does not match');
    document ??= text;
    if (!document.equals(text)) throw new Error('signatures cover different texts');
    signatures.push({ issuer, value: p.value });
  }
  if (!signatures.length) throw new Error('unknown key');

  const ns = root.namespaceURI;
  const all = (node, name) => Array.from(node.childNodes).filter((n) => n.localName === name && n.namespaceURI === ns);
  const text = (node, name) => all(node, name)[0]?.textContent.trim() ?? '';
  return {
    document, signatures, id: sha256(document).toString('hex'),
    sender: text(root, 'sender'), sent: new Date(text(root, 'sent')), status: text(root, 'status'),
    kind: text(root, 'msgType'), scope: text(root, 'scope'),
    references: text(root, 'references').split(/\s+/).filter(Boolean),
    reference: [text(root, 'sender'), text(root, 'identifier'), text(root, 'sent')].join(','),
    infos: all(root, 'info').map((i) => ({
      language: text(i, 'language'), event: text(i, 'event'), headline: text(i, 'headline'), severity: text(i, 'severity'),
      urgency: text(i, 'urgency'), certainty: text(i, 'certainty'), expires: new Date(text(i, 'expires')),
      areas: all(i, 'area').map((a) => text(a, 'areaDesc')),
      rings: all(i, 'area').flatMap((a) => all(a, 'polygon').map((p) => polygon(p.textContent))),
    })),
  };
}

const keys = new Map();
function key(modulus) {
  if (!keys.has(modulus)) {
    keys.set(modulus, crypto.createPublicKey({ format: 'jwk', key: { kty: 'RSA', e: 'AQAB', n: Buffer.from(modulus, 'hex').toString('base64url') } }));
  }
  return keys.get(modulus);
}
