// Offline-first service worker.
// On install it downloads the whole game (page, code — including the parts that load on
// demand, listed in precache.json —, styles, fonts, icons), so the app
// works without internet after the very first visit. The cache only ever holds the
// CURRENT version: old code bundles are deleted on each update, and pages are stored
// once (not once per URL), so the installed app doesn't grow over time.
// one cache per build: the build writes its own id here (see precacheManifest() in vite.config.ts),
// so every deploy changes this file, the browser installs the new worker and precaches the new files
const CACHE = 'chispa-__BUILD__';
const SHELL = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './privacidad.html', './logo.svg'];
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
  const scope = new URL('./', self.location).pathname;
  // only the game's own page shares ONE cached copy (whatever ?level=… it carries); other pages
  // (privacidad, presentacion, app) are their own documents and must never take its place
  const gamePage = req.mode === 'navigate' && (url.pathname === scope || url.pathname === `${scope}index.html`);
  const asset = url.pathname.includes('/assets/');
  const shell = SHELL.some((s) => url.href === new URL(s, self.location).href);
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (gamePage) {
      const hit = await cache.match(PAGE, { ignoreVary: true, ignoreSearch: true });
      const net = fetch(req).then((res) => { if (res.ok) cache.put(PAGE, res.clone()); return res; });
      return hit ? (net.catch(() => hit), hit) : net.catch(() => Response.error());
    }
    // build files have their content hash in the name: once cached they never change
    if (asset) {
      const hit = await cache.match(req, { ignoreVary: true });
      if (hit) return hit;
      return fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => Response.error());
    }
    // everything else: the network first (other pages, icons, the manifest), the cache when offline
    try {
      const res = await fetch(req);
      if (res.ok && shell) cache.put(req, res.clone());
      return res;
    } catch {
      return (await cache.match(req, { ignoreVary: true })) ?? Response.error();
    }
  })());
});
