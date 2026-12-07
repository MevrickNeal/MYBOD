const CACHE_NAME = 'mybod-offline-v12';
const SHELL_URLS = [
  '/',
  '/index.html',
  '/mobile/',
  '/mobile/index.html',
  '/mobile/manifest.json',
  '/mobile/styles.css',
  '/mobile/app.js',
  '/assets/muscle-map.js',
  '/assets/AppLogo.jpeg',
  '/assets/lian-welcome.png',
  '/assets/momo-welcome.png',
  '/assets/Lian%20in%20Black%20Tank%20Top.png',
  '/assets/Momo%20in%20Gym.png',
  '/Your%20Body%2C%20Your%20Standard_SPLASHSCREEN.png',
  '/assets/momo-card.jpg',
  '/assets/momo-focus-photo.jpg',
  '/assets/momo-bicep-curl.jpg',
  '/assets/momo-shoulder-press.jpg',
  '/assets/momo-side-raise.jpg',
  '/assets/dynamic-warmup.jpg',
  '/assets/jumping-jacks.jpg',
  '/assets/leg-press.jpg',
  '/assets/smith-chest-press.jpg',
  '/assets/smith-squat.jpg',
  '/assets/model-assisted-pullup.jpg',
  '/assets/model-barbell-bicep-curls.jpg',
  '/assets/model-bicep-curls.jpg',
  '/assets/model-cable-row.jpg',
  '/assets/model-chest-incline.png',
  '/assets/model-deadlift.png',
  '/assets/model-front-raise.jpg',
  '/assets/model-full-stretch.jpg',
  '/assets/model-hammer-curls.jpg',
  '/assets/model-hamstring-curl.jpg',
  '/assets/model-jumping-jacks.jpg',
  '/assets/model-lat-pulldown.jpg',
  '/assets/model-lat-pulldown.png',
  '/assets/model-lateral-raise.jpg',
  '/assets/model-leg-extension.jpg',
  '/assets/model-leg-press.jpg',
  '/assets/model-pec-deck.jpg',
  '/assets/model-pec-deck.png',
  '/assets/model-preacher-curl.jpg',
  '/assets/model-shoulder-press.jpg',
  '/assets/model-shoulder-press.png',
  '/assets/model-smith-press.png',
  '/assets/model-smith-squat.jpg',
  '/assets/model-treadmill.png',
  '/assets/model-triceps-pulldown.jpg',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'
];

const CACHEABLE_CDN_HOSTS = new Set([
  'cdnjs.cloudflare.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'images.unsplash.com'
]);

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((c) =>
      Promise.allSettled(SHELL_URLS.map((u) => c.add(u).catch(() => {})))
    )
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
  // Let video streams (206 partial content) bypass Cache API; IndexedDB caches full MP4 blobs
  if (url.hostname === 'media.musclewiki.com' || url.pathname.endsWith('.mp4')) return;

  const isSameOrigin = url.origin === self.location.origin;
  const isAllowedCdn = CACHEABLE_CDN_HOSTS.has(url.hostname);
  if (!isSameOrigin && !isAllowedCdn) return;

  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then((resp) => {
        if (resp && resp.status === 200 && isSameOrigin) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return resp;
      }).catch(async () => {
        return (await caches.match(e.request, { ignoreSearch: true }))
          || (await caches.match(url.pathname.startsWith('/mobile') ? '/mobile/' : '/'))
          || (await caches.match('/mobile/index.html'));
      })
    );
    return;
  }

  const isCode = isSameOrigin && (
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css') ||
    url.pathname === '/mobile/' ||
    url.pathname === '/'
  );

  if (isCode) {
    e.respondWith(
      fetch(e.request).then((resp) => {
        if (resp && resp.status === 200) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return resp;
      }).catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request, { ignoreSearch: url.pathname.startsWith('/uploads/') }).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((resp) => {
        if (resp && (resp.status === 200 || resp.type === 'opaque')) {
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
