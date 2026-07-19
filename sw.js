// Offline shell for the share kit.
//
// The point of caching here is narrow: the QR code must work in a conference
// basement with no signal. Everything else is a bonus.
//
// Bump CACHE when you change any file below, or phones will keep serving the
// old copy — a stale QR pointing at a dead link is the worst failure here.
const CACHE = 'booking-app-v1';

// Relative paths, so this works at any GitHub Pages sub-path without edits.
const SHELL = [
  './',
  './app.html',
  './index.html',
  './qr.svg',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    // addAll() is all-or-nothing, so one bad path would leave the app with no
    // cache at all. Cache each file on its own and let stragglers fail.
    caches.open(CACHE)
      .then((cache) => Promise.all(
        SHELL.map((url) => cache.add(url).catch(() => null))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  if (request.method !== 'GET') return;

  // Leave cross-origin alone: Google Calendar and the font CDN must always go
  // to the network, and caching opaque responses just wastes storage.
  if (new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then((hit) => {
      if (hit) {
        // Refresh in the background so an edit lands on the next launch.
        event.waitUntil(
          fetch(request)
            .then((fresh) => caches.open(CACHE).then((c) => c.put(request, fresh)))
            .catch(() => null)
        );
        return hit;
      }

      return fetch(request).catch(() => {
        // Offline and uncached: for a page request, fall back to the app
        // shell rather than the browser's dinosaur.
        if (request.mode === 'navigate') return caches.match('./app.html');
        return new Response('', { status: 504, statusText: 'Offline' });
      });
    })
  );
});
