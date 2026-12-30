/* Aroma a Café · POS — funciona sin internet.
   Al subir un index.html nuevo, cambie VERSION para que la tablet tome la actualización. */
const VERSION = 'aroma-pos-v59';
const CORE = ['./', './index.html', './qr.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', '../logo.jpg', './fotos/capuchino.jpg', './fotos/waffles.jpg'];

self.addEventListener('install', e => {
  // El POS en sí debe bajar completo; si la red falla, se cancela y la tablet sigue abriendo la versión anterior.
  e.waitUntil(caches.open(VERSION).then(async c => {
    const r = await fetch(new Request('./index.html', { cache: 'reload' }));
    if (!r.ok) throw new Error('index ' + r.status);
    const html = await r.blob(), copia = () => new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    await c.put('./index.html', copia()); await c.put('./', copia());
    await Promise.all(CORE.slice(2).map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => null)));
  }).catch(async err => { await caches.delete(VERSION); throw err; }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !fonts) return;
  // Primero lo guardado (abre al instante y sin internet); en segundo plano se actualiza.
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' }) || (req.mode === 'navigate' ? await cache.match('./index.html') : null);
    const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) cache.put(req, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || new Response('Sin conexión', { status: 503 });
  }));
});
