/* Dr. Aref’s Labs: offline support.
   Pages are fetched from the network first, so updates appear immediately;
   the cache is used only when the visitor is offline. */
const CACHE = 'fa-labs-v9';
const ASSETS = [
  './',
  './index.html',
  './inequality.html',
  './methods.html',
  './courses.html',
  './404.html',
  './labs.css',
  './editorial.css',
  './labs.js',
  './site.js',
  './inequality.js',
  './methods.js',
  './source-serif-4.woff2',
  './source-sans-3.woff2',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './favicon-32.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== location.origin) return;
  // Pages always ask the server for the latest copy, so an upload shows at once.
  const fresh = req.mode === 'navigate'
    ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin', redirect: 'manual' })
    : fetch(req);
  e.respondWith(
    fresh
      .then((resp) => {
        if (resp.ok) { const copy = resp.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return resp;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
