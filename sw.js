// Service worker: permette di installare l'app e di aprirla anche SENZA connessione.
// Prima prova la rete (versione sempre aggiornata), se non c'è usa l'ultima copia salvata.
// I dati (Firebase) non passano da qui: li tiene il database sul dispositivo (vedi shim.js).
const CACHE = 'formazione-v37';
const SHELL = ['./', 'index.html', 'shim.js', 'config.js', 'manifest.webmanifest',
  'vendor/firebase-app-compat.js', 'vendor/firebase-auth-compat.js', 'vendor/firebase-firestore-compat.js', 'vendor/firebase-app-check-compat.js', 'vendor/firebase-messaging-compat.js',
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

// ===== Notifiche (arrivano anche ad app chiusa) =====
// Le manda lo script Google dell'amministratore tramite Firebase Cloud Messaging (gratuito).
const badgeN = async d => { try { const c = await caches.open('irc-badge'); const r = await c.match('n'); const n = Math.max(0, (r ? +(await r.text()) || 0 : 0) + d); await c.put('n', new Response(String(n))); return n; } catch (e) { return 1; } };
self.addEventListener('push', e => {
  let d = {};
  try { const j = e.data ? e.data.json() : {}; d = j.data || j.notification || j; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil((async () => {
    const n = await badgeN(1);
    try { if (self.navigator.setAppBadge) await self.navigator.setAppBadge(n); } catch (x) { }
    await self.registration.showNotification(d.title || 'Formazione · corsi', {
      body: d.body || '', icon: 'icone/icon-192.png', badge: 'icone/icon-192.png',
      tag: d.tag || 'irc', renotify: true, data: { url: d.url || './' }
    });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.location).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    for (const c of l) { if ('focus' in c) { try { c.navigate(url); } catch (x) { } return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
