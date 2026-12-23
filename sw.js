// Offline-Cache für Bass Leadsheet.
// Bei jedem Update CACHE-Nummer erhöhen (zusammen mit VERSION in index.html).
const CACHE = 'bass-leadsheet-v21';
const LIB = 'bla-lib-pdfjs-6.2.108';   // pdf.js für den PDF-Import (bleibt über Updates erhalten)
const DATEIEN = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './pdfimport.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(DATEIEN.map(f => c.add(new Request(f, { cache: 'reload' })).catch(() => null)))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('bass-leadsheet-') && k !== CACHE).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});

// Seite: zuerst online (max. 4 Sekunden), sonst aus dem Cache -> Updates kommen sofort an.
async function seite(req) {
  const c = await caches.open(CACHE);
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4000);
    let r = await fetch(req.url, { cache: 'no-cache', credentials: 'same-origin', signal: ctrl.signal });
    clearTimeout(t);
    if (r && r.ok) {
      if (r.redirected) r = new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers });
      c.put('./index.html', r.clone());
      return r;
    }
    throw new Error('HTTP ' + (r && r.status));
  } catch (err) {
    return (await c.match('./index.html')) || (await c.match('./')) || Response.error();
  }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET') return;
  // pdf.js vom CDN: einmal laden, danach immer aus dem Cache (offline nutzbar)
  if (url.hostname === 'cdn.jsdelivr.net' && url.pathname.includes('/pdfjs-dist@')) {
    e.respondWith(caches.open(LIB).then(async c => (await c.match(req)) || fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); return r; })));
    return;
  }
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname)) { e.respondWith(seite(req)); return; }
  // Übrige Dateien (Icons, Manifest): aus dem Cache, im Hintergrund aktualisieren.
  e.respondWith(caches.open(CACHE).then(async c => {
    const alt = await c.match(req, { ignoreSearch: true });
    const neu = fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(() => alt);
    return alt || neu;
  }));
});
