// Guarda una còpia de l'app perquè obri encara que el servidor estigui aturat.
const CACHE = 'incidencies-v13';
const ARXIUS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARXIUS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Primer la còpia guardada; si el servidor respon, s'actualitza la còpia per la propera vegada.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const guardat = await c.match(e.request, { ignoreSearch: true });
    const xarxa = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    return guardat || (await xarxa) || new Response('Sense connexió amb el servidor', { status: 503 });
  }));
});
