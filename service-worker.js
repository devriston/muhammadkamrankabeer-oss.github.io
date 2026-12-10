/* Devriston Progressive Web App - Service Worker
 *
 * HTML pages: Network first, cached fallback when offline.
 * CSS, JS, images and fonts: Cached first, refreshed in background.
 * External websites are not intercepted.
 */

const VERSION = 'v1';

const PAGES_CACHE = 'devriston-pages-' + VERSION;
const ASSETS_CACHE = 'devriston-assets-' + VERSION;

const OFFLINE_URL = '/offline.html';

const PAGE_LIMIT = 150;
const ASSET_LIMIT = 250;
const SLOW_NETWORK_MS = 4000;

const PRECACHE = [
  '/',
  OFFLINE_URL,
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png'
];

/* INSTALL */

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(PAGES_CACHE)
      .then(function (cache) {
        return Promise.all(
          PRECACHE.map(function (url) {
            return cache.add(url).catch(function () {
              return null;
            });
          })
        );
      })
      .then(function () {
        return self.skipWaiting();
      })
  );
});

/* ACTIVATE */

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (key) {
              return (
                key.indexOf('devriston-') === 0 &&
                key !== PAGES_CACHE &&
                key !== ASSETS_CACHE
              );
            })
            .map(function (key) {
              return caches.delete(key);
            })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

/* FETCH */

self.addEventListener('fetch', function (event) {
  var req = event.request;

  if (req.method !== 'GET') return;
  if (req.headers.has('range')) return;

  var url = new URL(req.url);

  // Only handle requests from Devriston's own domain.
  if (url.origin !== self.location.origin) return;

  // Never cache the service worker itself.
  if (url.pathname === '/service-worker.js') return;

  if (req.mode === 'navigate') {
    var pageResponse = networkFirstPage(req, event);
    event.respondWith(pageResponse);
  } else {
    var assetResponse = staleWhileRevalidate(req, event);
    event.respondWith(assetResponse);
  }
});

/* NETWORK FIRST - HTML PAGES */

function networkFirstPage(req, event) {
  var cachePromise = caches.open(PAGES_CACHE);

  var networkPromise = fetch(req)
    .then(function (res) {
      if (res && res.ok) {
        return cachePromise
          .then(function (cache) {
            return cache.put(req, res.clone());
          })
          .then(function () {
            return trimCache(PAGES_CACHE, PAGE_LIMIT);
          })
          .then(function () {
            return res;
          });
      }

      return res;
    });

  // Register background work while the fetch event is active.
  event.waitUntil(
    networkPromise.then(function () {
      return undefined;
    }).catch(function () {
      return undefined;
    })
  );

  return (async function () {
    var cache = await cachePromise;

    var timeout = new Promise(function (resolve) {
      setTimeout(function () {
        resolve(null);
      }, SLOW_NETWORK_MS);
    });

    try {
      var response = await Promise.race([
        networkPromise,
        timeout
      ]);

      if (response) {
        return response;
      }

      // If the connection is slow, use the cached page.
      var saved = await cache.match(req);

      if (saved) {
        return saved;
      }

      // No saved copy: continue waiting for the network.
      return await networkPromise;

    } catch (err) {
      var cached = await cache.match(req);

      if (cached) {
        return cached;
      }

      var offlinePage = await cache.match(OFFLINE_URL);

      return offlinePage || Response.error();
    }
  })();
}

/* STALE WHILE REVALIDATE - ASSETS */

function staleWhileRevalidate(req, event) {
  var cachePromise = caches.open(ASSETS_CACHE);

  var networkPromise = fetch(req)
    .then(function (res) {
      if (res && res.ok) {
        return cachePromise
          .then(function (cache) {
            return cache.put(req, res.clone());
          })
          .then(function () {
            return trimCache(ASSETS_CACHE, ASSET_LIMIT);
          })
          .then(function () {
            return res;
          });
      }

      return res;
    });

  // Keep background refresh alive after returning a cached response.
  event.waitUntil(
    networkPromise.then(function () {
      return undefined;
    }).catch(function () {
      return undefined;
    })
  );

  return (async function () {
    try {
      var cache = await cachePromise;
      var cached = await cache.match(req);

      // Return cached content immediately when available.
      if (cached) {
        return cached;
      }

      // Otherwise fetch from the network.
      return await networkPromise;

    } catch (err) {
      return Response.error();
    }
  })();
}

/* CACHE SIZE MANAGEMENT */

async function trimCache(name, limit) {
  var cache = await caches.open(name);
  var keys = await cache.keys();

  if (keys.length <= limit) {
    return;
  }

  var extra = keys.length - limit;

  for (var i = 0; i < extra; i++) {
    await cache.delete(keys[i]);
  }
}
