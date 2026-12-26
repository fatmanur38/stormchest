// Reading the public alert feeds, for the relayer and the site.
import { SEVERITY } from './stormchest.js';

export const MODERATE = 2;

/** Addresses of the alert files that a feed lists. */
export function links(xml, canada) {
  if (canada) return [...xml.matchAll(/href="(https?:[^"]+capcp[^"]+)"/g)].map((m) => m[1]);
  return [...xml.matchAll(/<item[ >][\s\S]*?<\/item>/g)].map((m) => /<link>\s*(?:<!\[CDATA\[)?([^<\]\s]+)/.exec(m[0])?.[1]?.replaceAll('&amp;', '&')).filter(Boolean);
}

/** The blocks worth recording: one language, still in force, with an area. */
export function blocks(alert, least = MODERATE, now = Date.now()) {
  const usable = alert.infos.map((i, n) => ({ ...i, n })).filter((i) => i.rings.length && i.expires > now + 120000 && SEVERITY.indexOf(i.severity) >= least);
  const language = (usable.find((i) => i.language.startsWith('en')) ?? usable[0])?.language;
  return usable.filter((i) => i.language === language).slice(0, 4);
}
