// Keeps visited shops on the device so they open quickly next time.
const CACHE = 'weighnow-v18';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
// Many hosts answer a missing file with the home page and a cheerful 200. That must never be saved, or used, as a script or a model.
const isPage = (r) => (r.headers.get('content-type') ?? '').includes('text/html');
/** Save a file, and drop older versions of the same one. */
const keep = async (req, res) => { const s = await caches.open(CACHE); for (const old of await s.keys(req, { ignoreSearch: true })) if (old.url !== req.url) await s.delete(old); await s.put(req, res); };
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const fresh = (asset) => fetch(e.request).then((r) => { if (asset && isPage(r)) return new Response('Not found', { status: 404 }); if (r.ok) e.waitUntil(keep(e.request, r.clone()).catch(() => {})); return r; });
  // Built files have unique names, and models and pictures a ?v= stamp, so a saved copy is always the right one. Anything else is refreshed in the background.
  if (u.pathname.startsWith('/assets/')) e.respondWith(caches.match(e.request).then((hit) => { if (!hit) return fresh(true); if (!u.searchParams.has('v') && !/-[\w-]{8}\.(js|css|woff2?)$/.test(u.pathname)) e.waitUntil(fresh(true).catch(() => {})); return hit; }));
  else if (e.request.mode === 'navigate') e.respondWith(fresh(false).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r ?? Response.error())));
});
