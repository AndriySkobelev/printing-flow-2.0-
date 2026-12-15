// Nothing is cached: the app is live data from Convex, and cached pages would
// outlive deploys. The fetch handler only makes the app installable and shows
// an offline page instead of the browser's error when the network is gone.
const OFFLINE_HTML = `<!doctype html><html lang="uk"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Немає з'єднання</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
font-family:system-ui,sans-serif;background:#fafafa;color:#18181b;text-align:center;padding:24px}
p{color:#71717a;margin:8px 0 20px}button{height:44px;padding:0 20px;border:0;border-radius:8px;
background:#021b33;color:#fff;font-size:15px}</style></head>
<body><div><h1 style="font-size:20px;margin:0">Немає з'єднання</h1>
<p>Перевірте інтернет і спробуйте ще раз.</p>
<button onclick="location.reload()">Оновити</button></div></body></html>`

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate') return
  event.respondWith(
    fetch(event.request).catch(() =>
      new Response(OFFLINE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
    )
  )
})
