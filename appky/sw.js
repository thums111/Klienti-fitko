// Service worker rozcestníku – jde otevřít i bez internetu.
// Nejdřív zkusí internet (vždy nejnovější verze), bez internetu vezme uloženou kopii.
const CACHE = 'appky-v1.16';
const FILES = ['./', './index.html', './manifest.webmanifest', './ikona-192.png', './ikona-512.png', './favicon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('appky-') && x !== CACHE).map(x => caches.delete(x)))));
  self.clients.claim();
});
// Internet má 3 sekundy. Když neodpoví (wifi svítí, ale router nejede), otevře se kopie uložená v zařízení.
let vazne=0;   // kdy naposledy internet neodpověděl; pak se 20 s nečeká znovu
const sit=(e,name,klic)=>{const net=fetch(e.request.url,{cache:'no-cache'}).then(r=>{vazne=0;if(r.ok){const c=r.clone();e.waitUntil(caches.open(name).then(x=>x.put(klic||e.request,c)))}return r});
  const kopie=()=>caches.open(name).then(c=>c.match(klic||e.request,{ignoreSearch:true}).then(h=>h||(e.request.mode==='navigate'?c.match('./index.html'):undefined)));
  e.waitUntil(net.catch(()=>{}));
  return Promise.race([net,new Promise(o=>setTimeout(o,Date.now()-vazne<20000?50:3000)).then(()=>{vazne=Date.now();return kopie()}).then(h=>h||net)]).catch(()=>kopie().then(h=>h||Response.error()))};
self.addEventListener('fetch', e => {
  if (e.request.url.includes('?kontrola=')) return;   // dotaz na novou verzi jde vždy přímo na web
  const u = new URL(e.request.url);
  // jen soubory rozcestníku, ostatních appek se nedotýkáme
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.includes('/appky/')) return;
  e.respondWith(sit(e, CACHE, e.request.mode === 'navigate' ? './index.html' : null));
});
