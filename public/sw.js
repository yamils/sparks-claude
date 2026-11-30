// Offline-first service worker.
// On install it downloads the whole game (page, code — including the parts that load on
// demand, listed in precache.json —, styles, fonts, icons), so the app
// works without internet after the very first visit. The cache only ever holds the
// CURRENT version: old code bundles are deleted on each update, and pages are stored
// once (not once per URL), so the installed app doesn't grow over time.
const CACHE = 'chispa-v6';
const SHELL = ['./', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './privacidad.html'];
const PAGE = new URL('./', self.location).href;

async function currentAssets() {
  // the build lists every file it made, including the parts of the game that load on demand
  // (levels, game board, notebook, story…): see precacheManifest() in vite.config.ts
  try {
    const res = await fetch('./precache.json', { cache: 'no-store' });
    if (res.ok) {
      const { files } = await res.json();
      if (Array.isArray(files) && files.length) return [...new Set(files.map((f) => new URL(f, self.location).href))];
    }
  } catch { /* older build without the list: fall back to reading the page */ }
  const html = await (await fetch('./index.html', { cache: 'no-store' })).text();
  const list = [...html.matchAll(/(?:src|href)="(\.?\/?assets\/[^"]+)"/g)].map((m) => new URL(m[1], self.location).href);
  // stylesheets pull in more assets (the bundled fonts): cache those too
  for (const css of list.filter((u) => u.endsWith('.css'))) {
    const text = await (await fetch(css, { cache: 'no-store' })).text();
    for (const m of text.matchAll(/url\(["']?([^"')]+)["']?\)/g)) if (!m[1].startsWith('data:') && !m[1].endsWith('.woff')) list.push(new URL(m[1], css).href);
  }
  return [...new Set(list)];
}

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL);
    const assets = await currentAssets();
    await cache.addAll(assets);
    // drop bundles from previous versions
    for (const req of await cache.keys()) {
      if (req.url.includes('/assets/') && !assets.includes(req.url)) await cache.delete(req);
    }
  })());
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const isPage = req.mode === 'navigate';
  // every page URL (e.g. ?level=…) shares ONE cached copy of the app page
  const key = isPage ? PAGE : req.url;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(key, { ignoreVary: true, ignoreSearch: isPage });
    const net = fetch(req).then((res) => {
      // only the app itself is cached (page, bundles, icons); nothing else is stored
      const cacheable = res.ok && (isPage || url.pathname.includes('/assets/') || SHELL.some((s) => url.href === new URL(s, self.location).href));
      if (cacheable) cache.put(key, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  })());
});
