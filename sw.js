const C = 'brakarz-v7';
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(ASSETS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Odpowiedź z pamięci podręcznej od razu, a w tle pobranie nowszej wersji (widoczna przy następnym uruchomieniu).
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (!(url.origin === location.origin || FONT_HOSTS.includes(url.hostname))) return;
  e.respondWith(
    caches.open(C).then(cache => cache.match(e.request).then(hit => {
      const net = fetch(e.request).then(res => {
        if (res.ok || res.type === 'opaque') cache.put(e.request, res.clone());
        return res;
      }).catch(() => hit || cache.match('index.html'));
      return hit || net;
    }))
  );
});
