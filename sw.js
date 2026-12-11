// Service worker: permette di installare l'app e di aprirla anche con rete debole.
// Prima prova la rete (dati sempre aggiornati), se non c'è usa l'ultima copia salvata.
// I dati (Firebase) non passano da qui.
const CACHE = 'formazione-v9';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request)));
});

