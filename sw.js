/* Tito Sitio: guarda la web y los trozos de mapa ya vistos para poder abrirla sin cobertura. */
const VERSION = 'tito-v21';
const BASE = ['./', 'index.html', 'app.js', 'styles.css', 'config.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png',
  'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css', 'vendor/maplibre/maplibre-gl.js', 'vendor/maplibre/maplibre-gl.css',
  'vendor/maplibre/leaflet-maplibre-gl.js', 'vendor/supabase/supabase.js'];
const MAPAS = 'tito-mapas', MAX_MAPAS = 6000;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== MAPAS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function recortar() {
  const c = await caches.open(MAPAS), ks = await c.keys();
  for (let i = 0; i < ks.length - MAX_MAPAS; i++) await c.delete(ks[i]);
}

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  // Datos de Supabase: siempre a internet (la app ya gestiona la falta de cobertura).
  if (u.hostname.endsWith('supabase.co')) return;
  // Mapas, fuentes y estilos: primero lo guardado, y se actualiza por detrás.
  if (/openfreemap\.org|opentopomap\.org|tile\.openstreetmap\.org|arcgisonline\.com|fonts\.(googleapis|gstatic)\.com/.test(u.hostname)) {
    e.respondWith(caches.open(MAPAS).then(async c => {
      const hit = await c.match(r);
      const red = fetch(r).then(resp => { if (resp.ok || resp.type === 'opaque') { c.put(r, resp.clone()); recortar(); } return resp; }).catch(() => hit);
      return hit || red;
    }));
    return;
  }
  // La propia web: primero internet (para tener siempre la última versión) y, sin cobertura, lo guardado.
  if (u.origin === self.location.origin) {
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(resp => { if (resp.ok) caches.open(VERSION).then(c => c.put(r, resp.clone())); return resp; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then(h => h || caches.match('index.html'))));
  }
});
