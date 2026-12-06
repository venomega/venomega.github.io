const CACHE = 'portfolio-v1';
const FILES = [
  '/',
  '/index.html',
  '/style.css',
  '/config.js',
  '/app.js',
  '/cv.js',
  '/favicon.png',
  '/3party/telegram.png',
  '/3party/jspdf.umd.min.js',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(FILES))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});
