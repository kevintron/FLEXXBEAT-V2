const CACHE = 'flexbeat-v2'
self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE)
  const html = await (await fetch('./', { cache: 'no-cache' })).text()
  await cache.addAll(['./', ...[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1])])
  await self.skipWaiting()
})()))
self.addEventListener('activate', e => e.waitUntil((async () => {
  // Solo las cachés propias: en github.io el origen se comparte con otros proyectos.
  for (const key of await caches.keys()) if (key.startsWith('flexbeat-') && key !== CACHE) await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return
  e.respondWith((async () => {
    const cache = await caches.open(CACHE)
    // Los archivos de assets/ llevan hash en el nombre: nunca cambian.
    if (e.request.url.includes('/assets/')) {
      const hit = await cache.match(e.request, { ignoreVary: true })
      if (hit) return hit
    }
    try {
      const res = await fetch(e.request)
      if (res.ok) await cache.put(e.request, res.clone())
      return res
    } catch {
      return (await cache.match(e.request, { ignoreVary: true })) ?? Response.error()
    }
  })())
})
