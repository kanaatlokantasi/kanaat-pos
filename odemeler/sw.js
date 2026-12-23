/* Kanaat Ödemeler: bildirimleri gösterir. Önbellek yok; sayfalar her zaman internetten gelir. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let j = {};
  try { j = e.data ? e.data.json() : {}; } catch (_) { j = {}; }
  const d = j.data || {}, n = j.notification || {};
  const title = d.title || n.title || 'Kanaat Ödemeler';
  const body = d.body || n.body || '';
  e.waitUntil(self.registration.showNotification(title, {
    body, icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || undefined,
    data: { url: d.url || './' }
  }));
});
/* Bildirime dokununca: uygulama açıksa o güne ait ödemeleri göstermesini söyle, değilse o günle aç */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope);
  const gun = url.searchParams.get('gun');
  /* başka bir uygulamanın adresi (örn. Haşere dosyası): doğrudan onu aç */
  if (!url.href.startsWith(self.registration.scope)) { e.waitUntil(self.clients.openWindow(url.href)); return; }
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) {
      if (c.url.startsWith(self.registration.scope) && 'focus' in c) {
        if (gun) c.postMessage({ gun });
        return c.focus();
      }
    }
    return self.clients.openWindow(url.href);
  }));
});
