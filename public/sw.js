const CACHE_NAME = 'safeguard-v1';
const NOTIFICATION_QUEUE = 'notification-queue';

const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});

self.addEventListener('push', (event) => {
  const options = {
    body: 'You have a new notification',
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [200, 100, 200],
    tag: 'safeguard-notification',
    requireInteraction: false,
    actions: []
  };

  let title = 'SafeGuard Alert';
  let notificationData = options;

  if (event.data) {
    try {
      const data = event.data.json();
      title = data.title || title;
      notificationData = {
        ...options,
        body: data.body || options.body,
        tag: data.tag || options.tag,
        data: data.data || {}
      };

      if (data.actions) {
        notificationData.actions = data.actions;
      }

      if (data.requireInteraction !== undefined) {
        notificationData.requireInteraction = data.requireInteraction;
      }
    } catch (e) {
      console.error('Failed to parse push notification data:', e);
    }
  }

  event.waitUntil(
    self.registration.showNotification(title, notificationData)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        const hadWindowToFocus = clientList.some((windowClient) => {
          if (windowClient.url === '/' && 'focus' in windowClient) {
            windowClient.focus();
            return true;
          }
          return false;
        });

        if (!hadWindowToFocus) {
          return clients.openWindow('/');
        }
      })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
