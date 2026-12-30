// Fetching from publishers. A server's own wish to be left alone is respected, and a feed is only
// taken as unchanged when the server says so about the copy we really finished working with.
export const USER_AGENT = 'stormchest-relayer';

/** Seconds that a Retry-After header asks for: a number, or a date. */
export function retryAfter(value, now = Date.now()) {
  if (!value) return 0;
  const seconds = /^\d+$/.test(value.trim()) ? Number(value) : (Date.parse(value) - now) / 1000;
  return Number.isFinite(seconds) ? Math.min(Math.max(0, Math.ceil(seconds)), 6 * 3600) : 0;
}

/** The largest body we read. The Canadian feed, the largest, has about 0.7 MB. */
export const MOST = 8e6;
async function limited(r, most) {
  const parts = [];
  let size = 0;
  for await (const part of r.body ?? []) {
    size += part.length;
    if (size > most) throw Object.assign(new Error(`more than ${most} bytes`), { status: r.status });
    parts.push(part);
  }
  return Buffer.concat(parts);
}

export function fetcher(timeout = 20000, most = MOST) {
  const tags = new Map();
  return {
    /** The body, or null when a feed has not changed since `remember` was last told so. */
    async get(url, { feed = false } = {}) {
      const known = feed && tags.get(url);
      let r;
      try {
        r = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(timeout), headers: { 'user-agent': USER_AGENT, ...(known && { 'if-none-match': known }) } });
        if (r.status === 304 && known) return null;
        if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status, retryAfter: retryAfter(r.headers.get('retry-after')) });
        const body = await limited(r, most);
        if (feed) { const tag = r.headers.get('etag'); if (tag) tags.set(url, tag); else tags.delete(url); }
        return body;
      } catch (e) {
        // Broken connections, limits and server trouble pass. A missing file does not.
        e.passing = e.status === undefined || e.status === 429 || e.status === 408 || e.status >= 500;
        throw e;
      }
    },
    /** Makes the next look at a feed a full one, because something in it still has to be done. */
    forget: (url) => tags.delete(url),
  };
}
