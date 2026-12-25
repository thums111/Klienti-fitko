// Service worker rozcestníku – jde otevřít i bez internetu.
// Nejdřív zkusí internet (vždy nejnovější verze), bez internetu vezme uloženou kopii.
const CACHE = 'appky-v1.10';
const FILES = ['./', './index.html', './manifest.webmanifest', './ikona-192.png', './ikona-512.png', './favicon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('appky-') && x !== CACHE).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.url.includes('?kontrola=')) return;   // dotaz na novou verzi jde vždy přímo na web
  const u = new URL(e.request.url);
  // jen soubory rozcestníku, ostatních appek se nedotýkáme
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.includes('/appky/')) return;
  e.respondWith(
    fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || caches.match('./index.html')))
  );
});
