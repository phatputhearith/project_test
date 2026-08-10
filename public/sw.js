/* Siem Reap Guide service worker — offline-first */
const VERSION = 'sr-guide-v1'
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon.svg'
]

const RUNTIME_CACHE = `${VERSION}-runtime`

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION)
      await cache.addAll(APP_SHELL).catch(() => {})
      await self.skipWaiting()
    })()
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k)))
      await self.clients.claim()
    })()
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)

  // App / navigation requests: network-first with cache fallback so the
  // freshly built bundle wins online but we still work offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(request)
          const cache = await caches.open(VERSION)
          cache.put('./index.html', fresh.clone())
          return fresh
        } catch {
          const cached = await caches.match('./index.html')
          return cached || Response.error()
        }
      })()
    )
    return
  }

  // Cross-origin media (photos, map tiles): runtime cache-first when online,
  // but never fail if the network is unavailable.
  if (url.origin !== self.location.origin) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(RUNTIME_CACHE)
        const cached = await cache.match(request)
        if (cached) return cached
        try {
          const res = await fetch(request)
          if (res && (res.status === 200 || res.type === 'opaque')) {
            cache.put(request, res.clone())
          }
          return res
        } catch {
          return cached || Response.error()
        }
      })()
    )
    return
  }

  // Same-origin static assets: cache-first, then network.
  event.respondWith(
    (async () => {
      const cache = await caches.open(VERSION)
      const cached = await cache.match(request)
      if (cached) return cached
      const res = await fetch(request)
      if (res && (res.status === 200 || res.type === 'opaque')) {
        cache.put(request, res.clone())
      }
      return res
    })()
  )
})