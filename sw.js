// Jednostavan service worker: aplikacija se otvara i bez interneta (podatke drži Firestore).
const CACHE = 'agro-vojvodina-v25';
const FILES = ['./', 'index.html', 'app.js', 'i18n.js', 'kategorije.js', 'store.js', 'splash.js', 'config.js', 'logo.png', 'banner.jpg', 'banner-siroko.jpg', 'pozadina.jpg', 'pozadina-velika.jpg', 'qr.png', 'agro-vojvodina-qr.jpg', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))));
  self.clients.claim();
});
// Prvo mreža (uvijek najnovija verzija), a bez interneta spremljena kopija
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    // 'no-cache': uvijek provjeri kod GitHuba ima li novija verzija (inače GitHub drži staru 10 min)
    fetch(e.request.mode === 'navigate' ? e.request.url : e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
