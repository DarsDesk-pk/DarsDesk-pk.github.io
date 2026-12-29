const CACHE_NAME = 'darsdesk-v21';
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
  let reqUrl;
  try {
    reqUrl = new URL(event.request.url);
  } catch (e) {
    return;
  }
  if (reqUrl.origin !== self.location.origin) return;

  const isNav = event.request.mode === 'navigate' || reqUrl.pathname.endsWith('.html');
  event.respondWith(
    fetch(isNav ? new Request(event.request, { cache: 'no-store' }) : event.request)
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(event.request, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          if (isNav) return caches.match('./index.html', { ignoreSearch: true });
          return new Response('', { status: 503, statusText: 'Offline' });
        })
      )
  );
});
