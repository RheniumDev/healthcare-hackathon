// =========================================================
// Service Worker — Smart Emergency Routing Engine
// Caches static assets + last API response for offline use
// =========================================================

const CACHE_NAME = 'emergency-router-v1'
const API_CACHE = 'emergency-api-v1'

// Static assets to pre-cache on install
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/manifest.json',
]

// ---------------------------------------------------------
// Install: pre-cache static shell
// ---------------------------------------------------------
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('[SW] Pre-caching static assets')
            return cache.addAll(STATIC_ASSETS)
        })
    )
    // Activate immediately, don't wait for old SW to finish
    self.skipWaiting()
})

// ---------------------------------------------------------
// Activate: clean up old caches
// ---------------------------------------------------------
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys
                    .filter((key) => key !== CACHE_NAME && key !== API_CACHE)
                    .map((key) => caches.delete(key))
            )
        )
    )
    self.clients.claim()
})

// ---------------------------------------------------------
// Fetch: network-first for API, cache-first for static
// ---------------------------------------------------------
self.addEventListener('fetch', (event) => {
    const { request } = event
    const url = new URL(request.url)

    // API requests: network-first, cache fallback
    if (url.pathname === '/recommend' || request.url.includes('/recommend')) {
        event.respondWith(
            fetch(request.clone())
                .then((response) => {
                    // Cache successful API responses
                    if (response.ok) {
                        const responseClone = response.clone()
                        caches.open(API_CACHE).then((cache) => {
                            cache.put('/recommend-latest', responseClone)
                        })
                    }
                    return response
                })
                .catch(() => {
                    // Offline: return cached API response
                    return caches.open(API_CACHE).then((cache) =>
                        cache.match('/recommend-latest').then((cached) => {
                            if (cached) return cached
                            return new Response(
                                JSON.stringify({
                                    recommended_hospitals: [],
                                    error: 'Offline — no cached data available',
                                }),
                                {
                                    headers: { 'Content-Type': 'application/json' },
                                    status: 503,
                                }
                            )
                        })
                    )
                })
        )
        return
    }

    // Static assets: cache-first, network fallback
    event.respondWith(
        caches.match(request).then((cached) => {
            if (cached) return cached
            return fetch(request)
                .then((response) => {
                    // Cache new static assets dynamically
                    if (response.ok && request.method === 'GET') {
                        const responseClone = response.clone()
                        caches.open(CACHE_NAME).then((cache) => {
                            cache.put(request, responseClone)
                        })
                    }
                    return response
                })
                .catch(() => {
                    // Fallback for navigation requests
                    if (request.mode === 'navigate') {
                        return caches.match('/')
                    }
                })
        })
    )
})
