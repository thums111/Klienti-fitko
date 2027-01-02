// Service worker nové Kondice: appka nejdřív z internetu, animace jednou stažené zůstávají v zařízení.
const CACHE='kondice-v20.0',FILM='kondice-film-4',FILES=['./','./index.html','./cviky.js','./trasy/liberec-trail-22.json','./trasy/geiranger.json','./trasy/benatky.json','./trasy/garda.json','./trasy/krumlov.json','./trasy/amazonka.json','./manifest.webmanifest','./uvod.webp','./svaly.webp?1','./srdce.webp?3'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>(x.startsWith('kondice-')||x.startsWith('tenis-'))&&x!==CACHE&&x!==FILM).map(x=>caches.delete(x)))));self.clients.claim()});
const cast=async(r,req)=>{const h=req.headers.get('range');if(!h)return r;const b=await r.blob(),m=/bytes=(\d+)-(\d*)/.exec(h);if(!m)return new Response(b,{headers:{'Content-Type':b.type}});const s=+m[1],k=m[2]?Math.min(+m[2],b.size-1):b.size-1;return new Response(b.slice(s,k+1,b.type),{status:206,headers:{'Content-Type':b.type||'video/mp4','Content-Range':`bytes ${s}-${k}/${b.size}`,'Content-Length':k-s+1,'Accept-Ranges':'bytes'}})};
// Internet má 3 sekundy. Když neodpoví (wifi svítí, ale router nejede), otevře se kopie uložená v zařízení.
let vazne=0;   // kdy naposledy internet neodpověděl; pak se 20 s nečeká znovu
const sit=(e,name,klic)=>{const net=fetch(e.request.url,{cache:'no-cache'}).then(r=>{vazne=0;if(r.ok){const c=r.clone();e.waitUntil(caches.open(name).then(x=>x.put(klic||e.request,c)))}return r});
  const kopie=()=>caches.open(name).then(c=>c.match(klic||e.request,{ignoreSearch:true}).then(h=>h||(e.request.mode==='navigate'?c.match('./index.html'):undefined)));
  e.waitUntil(net.catch(()=>{}));
  return Promise.race([net,new Promise(o=>setTimeout(o,Date.now()-vazne<20000?50:3000)).then(()=>{vazne=Date.now();return kopie()}).then(h=>h||net)]).catch(()=>kopie().then(h=>h||Response.error()))};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.includes('/tenis/'))return;
  if(/\/tenis\/(film|3d|pozadi)\//.test(u.pathname)){e.respondWith(caches.open(FILM).then(async c=>{let r=await c.match(u.href);if(!r){r=await fetch(u.href);if(!r.ok)return r;try{await c.put(u.href,r.clone())}catch(x){}}return cast(r,e.request)}));return}
  e.respondWith(sit(e,CACHE))});
