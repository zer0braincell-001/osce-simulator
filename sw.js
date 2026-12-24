// Network-first: selalu ambil versi terbaru bila online, pakai cache bila offline.
const CACHE = 'osce-v15';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // audio dilewati: diputar dengan range request, tidak disimpan di cache
  if (req.method !== 'GET' || url.origin !== location.origin || /\.(mp3|m4a)$/.test(url.pathname)) return;
  e.respondWith(
    fetch(req)
      .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then((r) => r || caches.match('./')))
  );
});
