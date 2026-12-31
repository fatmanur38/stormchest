// Reading the public alert feeds, for the relayer and the site.
import { SEVERITY } from './stormchest.js';

export const MODERATE = 2;

/** Addresses of the alert files that a feed lists. */
export function links(xml, canada) {
  // Cut first and searched afterwards, so that a huge or broken feed costs time in proportion to its length.
  if (canada) return xml.split('href="').slice(1).filter((m) => m.includes('"')).map((m) => m.slice(0, m.indexOf('"'))).filter((u) => /^https?:/.test(u) && u.includes('capcp'));
  return xml.split(/<item[ >]/).slice(1).map((m) => /<link>\s*(?:<!\[CDATA\[)?([^<\]\s]+)/.exec(m.split('</item>')[0])?.[1]?.replaceAll('&amp;', '&')).filter(Boolean);
}

/** A feed may only send us to its own publisher. Otherwise whoever controls one could make our server ask any address, its own network included. */
export function trusted(url, feed) {
  try {
    const [to, from] = [new URL(url), new URL(feed)];
    if (!/^https?:$/.test(to.protocol) || to.port || to.username) return false;
    return to.hostname === from.hostname || (from.hostname.endsWith('.naad-adna.pelmorex.com') && to.hostname.endsWith('.naad-adna.pelmorex.com'));
  } catch { return false; }
}

/** The blocks worth recording: one language, still in force, with an area. */
export function blocks(alert, least = MODERATE, now = Date.now()) {
  const usable = alert.infos.map((i, n) => ({ ...i, n })).filter((i) => i.rings.length && i.expires > now + 120000 && SEVERITY.indexOf(i.severity) >= least);
  const language = (usable.find((i) => i.language.startsWith('en')) ?? usable[0])?.language;
  return usable.filter((i) => i.language === language);
}
