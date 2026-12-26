// Recibe los avisos aunque la web esté cerrada. No guarda datos de personas.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function escudo(agr) {
  try {
    const c = await caches.open('escudos');
    const r = (agr && await c.match('escudo-' + agr)) || await c.match('escudo-ASOC');
    if (r) return await r.text();
  } catch (e) { /* sin escudo guardado */ }
  return 'icono.png';
}
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = {}; }
  e.waitUntil(escudo(d.a).then(icon => self.registration.showNotification(d.t || 'Aviso nuevo', {
    body: d.c || 'Entra en la web para verlo.', icon, tag: d.o || 'aviso', renotify: true, lang: 'es',
    requireInteraction: !!d.u, vibrate: d.u ? [400, 150, 400, 150, 400] : [200, 100, 200], data: { op: d.o || '', p: d.p || '' }
  })).then(() => self.clients.matchAll({ type: 'window' })).then(l => l.forEach(c => c.postMessage('nuevo'))));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const p = (e.notification.data && e.notification.data.p) || 'operativos';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async l => {
    const c = l.find(x => x.url.startsWith(self.registration.scope));
    if (c) { c.postMessage('abre:' + p); return c.focus(); }
    return self.clients.openWindow('./#' + p);
  }));
});
