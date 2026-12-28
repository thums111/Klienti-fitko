// Kondice se přestěhovala na /tenis/: tenhle service worker se jen odhlásí.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.registration.unregister()));
