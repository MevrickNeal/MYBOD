const CACHE_NAME = 'mybod-offline-v10';
const SHELL_URLS = [
  '/mobile/',
  '/mobile/index.html',
  '/mobile/manifest.json',
  '/mobile/styles.css',
  '/mobile/app.js',
  '/assets/muscle-map.js',
  '/assets/lian-welcome.png',
  '/assets/momo-welcome.png',
  '/assets/AppLogo.jpeg',
  '/assets/model-lat-pulldown.jpg',
  '/assets/model-bicep-curls.jpg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((c) => c.addAll(SHELL_URLS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.pathname.startsWith('/api/')) return;
  const isCode = url.pathname.endsWith('.html') || url.pathname.endsWith('.js') || url.pathname.endsWith('.css') || url.pathname === '/mobile/';

  if (isCode) {
    e.respondWith(
      fetch(e.request).then((resp) => {
        if (resp && resp.status === 200 && url.origin === self.location.origin) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return resp;
      }).catch(() => caches.match(e.request))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((resp) => {
        if (resp && resp.status === 200 && url.origin === self.location.origin) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return resp;
      }).catch(() => cached);
    })
  );
});

self.addEventListener('push', (e) => {
  let payload = { title: 'MYBOD', body: 'You have a new update 💕' };
  try {
    if (e.data) payload = { ...payload, ...e.data.json() };
  } catch {
    try { if (e.data) payload.body = e.data.text(); } catch {}
  }
  e.waitUntil(
    Promise.allSettled([
      self.registration.showNotification(payload.title || 'MYBOD', {
        body: payload.body || '',
        icon: '/assets/AppLogo.jpeg',
        badge: '/assets/AppLogo.jpeg',
        vibrate: [200, 80, 200],
        renotify: true,
        silent: false,
        tag: payload.tag || ('mybod-push-' + Date.now())
      }),
      (self.navigator && self.navigator.setAppBadge) ? self.navigator.setAppBadge(1) : Promise.resolve()
    ])
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      if (list.length > 0) return list[0].focus();
      return clients.openWindow('/mobile/');
    })
  );
});
