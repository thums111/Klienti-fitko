// Service worker Šipek: appka se otevře i bez internetu.
const CACHE='sipky-v2.24',FILES=['./index.html','./manifest.webmanifest','./ikona-192.png','./ikona-512.png','./favicon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sipky-')&&x!==CACHE).map(x=>caches.delete(x)))));self.clients.claim()});
// Internet má 3 sekundy. Když neodpoví (wifi svítí, ale router nejede), otevře se kopie uložená v zařízení.
let vazne=0;   // kdy naposledy internet neodpověděl; pak se 20 s nečeká znovu
const sit=(e,name,klic)=>{const net=fetch(e.request.url,{cache:'no-cache'}).then(r=>{vazne=0;if(r.ok){const c=r.clone();e.waitUntil(caches.open(name).then(x=>x.put(klic||e.request,c)))}return r});
  const kopie=()=>caches.open(name).then(c=>c.match(klic||e.request,{ignoreSearch:true}).then(h=>h||(e.request.mode==='navigate'?c.match('./index.html'):undefined)));
  e.waitUntil(net.catch(()=>{}));
  return Promise.race([net,new Promise(o=>setTimeout(o,Date.now()-vazne<20000?50:3000)).then(()=>{vazne=Date.now();return kopie()}).then(h=>h||net)]).catch(()=>kopie().then(h=>h||Response.error()))};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.includes('/terc/')||u.search.includes('kontrola='))return;
  e.respondWith(sit(e,CACHE,e.request.mode==='navigate'?'./index.html':null))});
