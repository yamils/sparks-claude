// Offline-first service worker.
// On install it downloads the whole game (page, code, styles, icons), so the app
// works without internet after the very first visit. Later visits refresh the cache
// in the background, so updates arrive the next time the app opens online.
const CACHE = 'chispa-v3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL);
    // the built page references hashed bundles (assets/index-XXXX.js/css): cache them too
    const html = await (await fetch('./index.html', { cache: 'no-store' })).text();
    const assets = [...html.matchAll(/(?:src|href)="(\.?\/?assets\/[^"]+)"/g)].map((m) => m[1]);
    await cache.addAll(assets);
  })());
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // opening the app (any URL, e.g. ?level=…) offline falls back to the cached page
    const hit = (await cache.match(req, { ignoreVary: true, ignoreSearch: req.mode === 'navigate' })) || (req.mode === 'navigate' ? await cache.match('./') : undefined);
    const net = fetch(req).then((res) => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  })());
});
