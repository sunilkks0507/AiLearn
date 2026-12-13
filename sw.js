/* Offline cache: app shell + courses. Network-first for same-origin so updates arrive, cache fallback offline. */
const CACHE = 'ailearn-v1';
const SHELL = ['./', 'index.html', 'css/styles.css', 'manifest.webmanifest', 'icon.svg',
  'js/util.js', 'js/fsrs.js', 'js/validate.js', 'js/engine.js', 'js/store.js', 'js/studio.js', 'js/app.js',
  'courses/learn-to-learn.js', 'courses/sql-zero-to-analyst.js', 'courses/critical-thinking.js', 'courses/python-fundamentals.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
