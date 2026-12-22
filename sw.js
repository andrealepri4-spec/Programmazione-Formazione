// Service worker: permette di installare l'app e di aprirla anche SENZA connessione.
// Prima prova la rete (versione sempre aggiornata), se non c'è usa l'ultima copia salvata.
// I dati (Firebase) non passano da qui: li tiene il database sul dispositivo (vedi shim.js).
const CACHE = 'formazione-v34';
const SHELL = ['./', 'index.html', 'shim.js', 'config.js', 'manifest.webmanifest',
  'vendor/firebase-app-compat.js', 'vendor/firebase-auth-compat.js', 'vendor/firebase-firestore-compat.js', 'vendor/firebase-app-check-compat.js',
  'icone/icon-192.png', 'icone/icon-512.png', 'icone/apple-touch-icon.png', 'icone/favicon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'no-cache' })).catch(() => { })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('formazione-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  // Video e guide PDF: li scarica il browser solo quando servono, senza salvarli nella memoria dell'app.
  if (u.pathname.includes('/guide/') || e.request.headers.has('range')) return;
  const nav = e.request.mode === 'navigate';
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(nav ? 'index.html' : e.request, c)); }
    return r;
  }).catch(async () => {
    const r = await caches.match(nav ? 'index.html' : e.request) || (nav && await caches.match('./'));
    return r || Response.error();
  }));
});
