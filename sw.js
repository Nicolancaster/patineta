const C = 'rodar-v6', MAPC = 'rodar-maps', DATAC = 'rodar-data', F = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'barlow-400.woff2', 'barlow-600.woff2', 'barlow-condensed-600.woff2', 'pmtiles.js', 'proto-style.json', 'proto-dark.json', 'proto-dark.png', 'proto-dark@2x.json', 'proto-dark@2x.png', 'proto-glyph-0-255.pbf', 'proto-glyph-256-511.pbf', 'maplibre-gl.js', 'maplibre-gl.css', 'proto-glyph-0-255.pbf', 'proto-glyph-256-511.pbf'];
const MAPH = /(^|\.)(cartocdn\.com|jsdelivr\.net|arcgisonline\.com|medellin\.gov\.co)$/;
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => Promise.all(F.map(u => c.add(u).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C && x !== MAPC && x !== DATAC && x !== 'rodar-protomaps').map(x => caches.delete(x)))).then(() => self.clients.claim())); });
async function trim(c){ const k = await c.keys(); if (k.length > 10000) for (let i = 0; i < 500; i++) await c.delete(k[i]); }
async function mapFetch(req, e){
  const c = await caches.open(MAPC), m = await c.match(req), u = new URL(req.url);
  if (m) { if (/style\.json|tiles\.json/.test(u.pathname)) e.waitUntil(fetch(req).then(r => { if (r && r.ok) return c.put(req, r.clone()); }).catch(() => {})); return m; }
  try { const r = await fetch(req); if (r && r.ok) { await c.put(req, r.clone()); trim(c); } return r; } catch(err) { return Response.error(); }
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) { if (MAPH.test(u.hostname)) e.respondWith(mapFetch(e.request, e)); return; }
  if (u.pathname.endsWith('/medellin.pmtiles')) { e.respondWith((async()=>{const c=await caches.open('rodar-protomaps'),hit=await c.match(e.request);return hit||fetch(e.request);})());return; }
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(m => m || caches.match('index.html'))));
});
