// Service worker appky Tenis kondice – jde otevřít i bez internetu.
// Nejdřív zkusí internet (vždy nejnovější verze), bez internetu vezme uloženou kopii.
const CACHE = 'tenis-v3.0', OBR = 'tenis-obr-1';
const FILES = ['./', './index.html', './cviky.js', './manifest.webmanifest', './ikona-192.png', './ikona-512.png', './favicon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tenis-') && x !== CACHE && x !== OBR).map(x => caches.delete(x)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // jen soubory appky Tenis kondice, ostatních appek se nedotýkáme
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.includes('/tenis/')) return;
  // obrázky cviků se nemění: jednou stažené se berou z paměti
  if (u.pathname.includes('/tenis/img/')) {
    e.respondWith(caches.open(OBR).then(c => c.match(e.request).then(h => h || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  e.respondWith(
    fetch(e.request.url, { cache: 'no-cache' }).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || caches.match('./index.html')))
  );
});
