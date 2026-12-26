// Keeps the chest page for places without a connection: only this site's own files, never an answer from Stellar.
// The build fills in the list and its name.
const FILES = /* files */ [];
const SHELF = 'stormchest-/* name */';

self.addEventListener('install', (e) => { e.waitUntil(caches.open(SHELF).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((names) => Promise.all(names.filter((n) => n.startsWith('stormchest-') && n !== SHELF).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
const known = new Set(FILES.map((f) => new URL(f, self.location).pathname));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || !known.has(url.pathname)) return;
  const saved = () => caches.match(url.pathname, { cacheName: SHELF });
  // A page is asked for first, so that a new version is seen. The other files carry their version in their name.
  e.respondWith(e.request.mode === 'navigate' ? fetch(e.request).catch(saved) : saved().then((r) => r ?? fetch(e.request)));
});
