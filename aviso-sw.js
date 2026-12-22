/* Aroma a Café · aviso de "pedido listo" del menú. Solo muestra la notificación y abre el menú al tocarla; no guarda nada. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const home = new URL('./', self.location.href);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => new URL(x.url).pathname.replace(/index\.html$/, '') === home.pathname);
    return c ? c.focus() : self.clients.openWindow(home.href + '#/estado');
  }));
});
