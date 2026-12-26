// Keeps the app working offline. Tries the network first so updates arrive; falls back to the saved copy.
const CACHE = 'spirit-me-v13';
const BIBLE = 'spirit-me-bible'; // books already opened: kept between versions, refreshed when online
const FILES = ['./', 'index.html', 'styles.css', 'glass.js', 'find.js', 'church.js', 'days.js', 'app.js', 'data/verses.js', 'data/books.js', 'data/stories.js', 'data/readings.json', 'data/gospels.json', 'data/synax.json', 'manifest.webmanifest', 'fonts/Alexandria.ttf', 'fonts/Amiri-Regular.ttf', 'fonts/NotoSansCoptic-Regular.ttf', 'icons/icon-180.png', 'icons/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('spirit-me-') && k !== CACHE && k !== BIBLE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin || e.request.url.includes('version.json')) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); const url = new URL(e.request.url), book = url.pathname.includes('/data/bible/');
    e.waitUntil(caches.open(book ? BIBLE : CACHE).then(c => c.put(book ? url.pathname : e.request, copy))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
