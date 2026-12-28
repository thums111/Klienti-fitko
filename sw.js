// Service worker – uloží aplikaci do mobilu, aby běžela i bez internetu.
// Když nahraješ novou verzi aplikace, zvyš číslo verze níže (v1 -> v2),
// jinak bude mobil dál používat starou uloženou verzi.
const CACHE = 'fitko-v17';
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

// 1) Instalace: stáhne a uloží všechny soubory aplikace
self.addEventListener('install', e => {
  // cache:'reload' = vždy čerstvě ze serveru, ne ze staré mezipaměti prohlížeče
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
  self.skipWaiting();
});

// 2) Aktivace: smaže staré verze cache
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('fitko-') && k !== CACHE)   // cizí appky na stejné adrese se nemažou
      .map(k => caches.delete(k))))
  );
  self.clients.claim();
});

// 3) Stránka aplikace: nejdřív z internetu (vždy nejnovější verze),
//    bez internetu z uložené kopie. Ostatní soubory: z uložené kopie.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url), doma = new URL('./', self.location);
  if (u.origin !== doma.origin || !u.pathname.startsWith(doma.pathname) || u.pathname.slice(doma.pathname.length).includes('/')) return;   // GitHub ani ostatní appky neřeší
  if (e.request.url.includes('?kontrola=')) return;   // dotaz na novou verzi jde vždy přímo na web
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request, { cache: 'no-cache' }).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit =>
      hit || fetch(e.request).catch(() => caches.match('./index.html'))
    )
  );
});
