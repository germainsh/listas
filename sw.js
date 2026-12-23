// Guarda la app en el teléfono para que abra sin internet.
// Al cambiar cualquier archivo hay que subir el número de VERSION.
const PREFIJO = 'listas-', VERSION = PREFIJO + '1';
const ARCHIVOS = ['./', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(ARCHIVOS.map(a => new Request(a, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // solo borra cachés propias: el dominio se comparte con el teleprompter
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIJO) && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const pedido = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(VERSION)
    .then(c => c.match(pedido, {ignoreSearch: true}).then(r => r ||
      // si algo vació la caché, se vuelve a llenar en cuanto hay red
      fetch(e.request).then(n => { if (n.ok) c.put(pedido, n.clone()); return n; }))));
});
