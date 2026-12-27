// Trang và câu hỏi: trả bản đã lưu ngay, tải bản mới ngầm cho lần mở sau. Ảnh: đã lưu thì không tải lại.
const SHELL = 'logistics-shell', IMG = 'logistics-img'
self.addEventListener('install', e => {
  self.skipWaiting()
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(['./', 'data.js', 'manifest.webmanifest', 'icon-192.png'])))
})
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  const isImg = url.pathname.includes('/img/'), id = e.request.mode === 'navigate' ? './' : url.href
  e.respondWith((async () => {
    const cache = await caches.open(isImg ? IMG : SHELL), hit = await cache.match(id)
    if (hit && isImg) return hit
    const fresh = fetch(id, { cache: 'no-cache' }).then(async r => { if (r.ok) await cache.put(id, r.clone()); return r })
    if (!hit) return fresh
    e.waitUntil(fresh.catch(() => {}))
    return hit
  })())
})
