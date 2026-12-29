// Serves the saved copy first so the app opens with no network, and refreshes it in the background.
const CACHE = 'sitawiafya-v2';
const FILES = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/engine.js', 'js/content.js', 'js/foods.js', 'js/i18n.js', 'js/countries.js', 'js/swahili.js', 'data/ke.json', 'icon.svg', 'brand/icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((ks) => Promise.all(ks.filter((k) => /^(sitawiafya|afya-sita)-/.test(k) && k !== CACHE).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const saved = await c.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (saved) { e.waitUntil(fresh.catch(() => {})); return saved; }
    return fresh.catch(async () => (e.request.mode === 'navigate' && (await c.match('./'))) || Response.error());
  }));
});
