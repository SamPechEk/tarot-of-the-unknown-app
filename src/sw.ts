/// <reference lib="webworker" />
import { clientsClaim, setCacheNameDetails } from 'workbox-core'
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { CacheFirst } from 'workbox-strategies'
import { ExpirationPlugin } from 'workbox-expiration'
import { CacheableResponsePlugin } from 'workbox-cacheable-response'
import type { PrecacheEntry } from 'workbox-precaching'

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: PrecacheEntry[] }
const sw = self
const CARD_CACHE = 'totu-cartas-v1'
const esCarta = (url: URL) =>
  url.origin === sw.location.origin && /^\/cartas\/[^/]+\.jpg$/.test(url.pathname)

// Antes de que Workbox quite el precache anterior, rescata el mazo ya descargado.
// No vuelve a descargar cartas ni impide actualizar si el almacenamiento está lleno.
sw.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const target = await caches.open(CARD_CACHE)
        let count = (await target.keys()).length
        for (const name of await caches.keys()) {
          if (!name.startsWith('workbox-precache-')) continue
          const old = await caches.open(name)
          for (const request of await old.keys()) {
            const url = new URL(request.url)
            if (!esCarta(url)) continue
            const key = url.origin + url.pathname
            if (await target.match(key)) continue
            if (count >= 78) break
            const response = await old.match(request)
            if (response?.ok) {
              await target.put(key, response)
              count++
            }
          }
        }
      } catch {
        /* La aplicación sigue disponible aunque el navegador niegue espacio. */
      }
    })(),
  )
})

setCacheNameDetails({ prefix: 'workbox' })
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()
registerRoute(
  new NavigationRoute(createHandlerBoundToURL('/index.html'), { denylist: [/^\/api(?:\/|$)/] }),
)
registerRoute(
  ({ url }) => esCarta(url),
  new CacheFirst({
    cacheName: CARD_CACHE,
    plugins: [
      new CacheableResponsePlugin({ statuses: [200] }),
      new ExpirationPlugin({ maxEntries: 78 }),
    ],
  }),
)
registerRoute(
  ({ url }) => url.origin === sw.location.origin && /^\/images\//.test(url.pathname),
  new CacheFirst({
    cacheName: 'totu-extras-v1',
    plugins: [
      new CacheableResponsePlugin({ statuses: [200] }),
      new ExpirationPlugin({ maxEntries: 16, maxAgeSeconds: 90 * 86400, purgeOnQuotaError: true }),
    ],
  }),
)
// Safari solicita únicamente el splash correspondiente a su pantalla.
registerRoute(
  ({ url }) => url.origin === sw.location.origin && /^\/splash\//.test(url.pathname),
  new CacheFirst({
    cacheName: 'totu-splash-v1',
    plugins: [
      new CacheableResponsePlugin({ statuses: [200] }),
      new ExpirationPlugin({ maxEntries: 2, maxAgeSeconds: 90 * 86400, purgeOnQuotaError: true }),
    ],
  }),
)
// Ninguna ruta /api entra en caché. La actualización conserva el autoUpdate existente.
sw.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') void sw.skipWaiting()
})
void sw.skipWaiting()
clientsClaim()
