const CACHE_NAME = 'darsdesk-v4';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/darsdesk-logo-transparent.png',
  './assets/darsdesk-emblem-transparent.png',
  './assets/darsdesk-icon-192.png',
  './assets/darsdesk-icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(ASSETS.map((url) => cache.add(url).catch(() => {})))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const isNav = event.request.mode === 'navigate' || (event.request.url || '').endsWith('.html');
  event.respondWith(
    fetch(isNav ? new Request(event.request, { cache: 'no-store' }) : event.request).catch(() =>
      caches.match(event.request).then((cached) => cached || (isNav ? caches.match('./index.html') : undefined))
    )
  );
});
