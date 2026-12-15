const CACHE_NAME = 'history-lab-r5-pwa-v18';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './app.css',
  './app.js',
  './mindmaps.css',
  './mindmaps.js',
  './timeline-pro.css',
  './timeline-pro.js',
  './cartoons-pro.css',
  './cartoons-data.js',
  './cartoons-pro.js',
  './trends-pro.css',
  './trends-data.js',
  './mocks-2027-data.js',
  './trends-pro.js',
  './answer-pro.css',
  './answer-pro.js',
  './bank-frameworks.css',
  './bank-frameworks.js',
  './drill-pro.css',
  './drill-bank.js',
  './drill-pro.js',
  './hub-pro.css',
  './hub-pro.js',
  './teacher-admin.css',
  './auth-config.js',
  './auth-tracker.js',
  './teacher-admin.js',
  './mobile-app.css',
  './mobile-bridge.js',
  './data/packed.bin',
  './icons/icon.svg',
  './icons/favicon.png',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navigation & HTML/JS/CSS/manifest/data: Network-first (bypass stale HTTP cache) with offline fallback
  if (req.mode === 'navigate' || /\.(html|js|css|webmanifest|bin)$/i.test(url.pathname)) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then(hit => hit || caches.match('./index.html'))
        )
    );
    return;
  }

  // Icons & mind map WebP images: Cache-first (on-demand caching for offline viewing)
  event.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;
      return fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
