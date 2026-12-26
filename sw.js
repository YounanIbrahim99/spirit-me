// Keeps the app working offline. Tries the network first so updates arrive; falls back to the saved copy.
const CACHE = 'spirit-me-v5';
const FILES = ['./', 'index.html', 'styles.css', 'glass.js', 'app.js', 'data/verses.js', 'manifest.webmanifest', 'fonts/Alexandria.ttf', 'fonts/Amiri-Regular.ttf', 'fonts/NotoSansCoptic-Regular.ttf', 'icons/icon-180.png', 'icons/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('spirit-me-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin || e.request.url.includes('version.json')) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
