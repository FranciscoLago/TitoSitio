/* Tito Sitio: mapa privado de sitios para rutas en moto. */
{
const CFG = window.TITO_CONFIG || {};
const SHARED = !!(CFG.supabaseUrl && CFG.supabaseKey);
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('tito.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('tito.' + k, JSON.stringify(v)); } catch {} }
};

/* ---------- Iconos y tipos ---------- */
const ICO = {
  carretera: '<path d="M7 21v-3a4 4 0 0 1 4-4h2a4 4 0 0 0 4-4V3"/><path d="M14 6l3-3 3 3"/>',
  ruta: '<path d="M3 19c4 0 4-6 9-6s5 6 9 6"/><path d="M12 13V4l5 2.5L12 9"/>',
  mirador: '<circle cx="7" cy="15" r="3.5"/><circle cx="17" cy="15" r="3.5"/><path d="M10.5 15h3M4.5 12.5 7 6h3l.5 6M19.5 12.5 17 6h-3l-.5 6"/>',
  comida: '<path d="M7 3v18M4.5 3v5a2.5 2.5 0 0 0 5 0V3M17 21V3c-2.5 1-4 4-4 9h4"/>',
  cafe: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3c-.8 1 .8 2 0 3M12 3c-.8 1 .8 2 0 3"/>',
  gasolinera: '<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10M14 8l3 2v7a1.5 1.5 0 0 0 3 0V8l-3-3"/>',
  pueblo: '<path d="M3 21V11l5-4 5 4v10M13 21v-7l4-3 4 3v7M2 21h20M7 21v-4h2v4"/>',
  agua: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/><path d="M9 14.5a3 3 0 0 0 3 3"/>',
  naturaleza: '<path d="M12 3l5 7h-3l4 6H6l4-6H7zM12 16v5"/>',
  monumento: '<path d="M4 21V8h3v3h3V8h4v3h3V8h3v13zM10 21v-4a2 2 0 0 1 4 0v4"/>',
  dormir: '<path d="M2 20h20M4 20 12 5l8 15M9.5 20 12 14l2.5 6"/>',
  taller: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
  peligro: '<path d="M12 3 2 20h20zM12 10v4M12 17v.5"/>',
  foto: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',
  otro: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  visitado: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  porvisitar: '<path d="M6 21V4M6 4h11l-2.5 4L17 12H6"/>',
  repetir: '<path d="M17.5 9A6.5 6.5 0 1 0 18 14.5M18 4v5h-5"/>'
};
const CATS = {
  carretera: 'Carretera de curvas', ruta: 'Ruta', mirador: 'Mirador', comida: 'Venta o restaurante', cafe: 'Parada de café',
  gasolinera: 'Gasolinera', pueblo: 'Pueblo', agua: 'Río, fuente o cascada', naturaleza: 'Naturaleza', monumento: 'Castillo o monumento',
  dormir: 'Dormir', taller: 'Taller', peligro: 'Ojo, peligro', foto: 'Sitio para foto', otro: 'Otro'
};
const ESTADOS = {
  porvisitar: { n: 'Por visitar', c: '#e8b65a' },
  visitado: { n: 'Visitado', c: '#8fae73' },
  repetir: { n: 'Para repetir', c: '#e2683c' }
};
const svg = (k, cls = 'w-5 h-5') => `<svg viewBox="0 0 24 24" class="${cls}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO[k] || ICO.otro}</svg>`;
const medalla = (cat, est, cls = 'w-9 h-9') => `<span class="${cls} shrink-0 grid place-items-center rounded-full bg-cuero-950 text-arena-50 ring-2" style="--tw-ring-color:${ESTADOS[est].c}">${svg(cat, 'w-[55%] h-[55%]')}</span>`;

// Convierte sitios del borrador anterior (un solo campo "tipo") y rellena campos nuevos
function normalizar(it) {
  if (!it.estado) {
    if (it.tipo === 'ruta') { it.categoria = 'carretera'; it.estado = 'porvisitar'; }
    else { it.estado = ESTADOS[it.tipo] ? it.tipo : 'porvisitar'; it.categoria = 'otro'; }
  }
  if (!CATS[it.categoria]) it.categoria = 'otro';
  if (!ESTADOS[it.estado]) it.estado = 'porvisitar';
  it.fotos = it.fotos || [];
  it.comentarios = Array.isArray(it.comentarios) ? it.comentarios : [];
  it.valoracion = it.valoracion || null;
  it.asfalto = it.asfalto || null;
  return it;
}

/* ---------- Guardado en el teléfono (IndexedDB) ---------- */
// sitios: modo solo teléfono · nube: copia de lo último descargado · cola: cambios pendientes de subir
const Local = {
  _db: null,
  open() {
    if (this._db) return Promise.resolve(this._db);
    return new Promise((res, rej) => {
      const r = indexedDB.open('titositio', 2);
      r.onupgradeneeded = () => {
        const db = r.result;
        for (const n of ['sitios', 'nube']) if (!db.objectStoreNames.contains(n)) db.createObjectStore(n, { keyPath: 'id' });
        if (!db.objectStoreNames.contains('cola')) db.createObjectStore('cola', { keyPath: 'n', autoIncrement: true });
      };
      r.onsuccess = () => res(this._db = r.result);
      r.onerror = () => rej(r.error);
    });
  },
  async run(mode, fn, almacen = 'sitios') {
    const db = await this.open();
    return new Promise((res, rej) => { const r = fn(db.transaction(almacen, mode).objectStore(almacen)); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  },
  async list() { return (await this.run('readonly', s => s.getAll())).map(normalizar); },
  save(it) { return this.run('readwrite', s => s.put(it)); },
  remove(id) { return this.run('readwrite', s => s.delete(id)); }
};

/* ---------- Guardado compartido (Supabase, privado con contraseña) ---------- */
// Las fotos van a un almacén privado; en el sitio se guarda "sb:ruta" y se pide un enlace temporal para verlas.
const verFoto = {};
const CAMPOS_NUEVOS = ['valoracion', 'asfalto', 'comentarios'];
let faltanColumnas = false;
const Remote = {
  sb: null,
  async init() {
    this.sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey);
    const { data } = await this.sb.auth.getSession();
    return data.session;
  },
  async login(email, password) { const { error } = await this.sb.auth.signInWithPassword({ email, password }); if (error) throw error; },
  async logout() { await this.sb.auth.signOut(); },
  async firmar(lista) {
    const paths = [...new Set(lista.flatMap(i => i.fotos).filter(f => f.startsWith('sb:') && !verFoto[f]).map(f => f.slice(3)))];
    if (!paths.length) return;
    const { data } = await this.sb.storage.from('fotos').createSignedUrls(paths, 60 * 60 * 24 * 7);
    (data || []).forEach(d => { if (d.signedUrl) verFoto['sb:' + d.path] = d.signedUrl; });
  },
  async list() {
    const { data, error } = await this.sb.from('sitios').select('*'); if (error) throw error;
    const l = data.map(normalizar); await this.firmar(l).catch(() => {}); return l;
  },
  async get(id) {
    const { data, error } = await this.sb.from('sitios').select('*').eq('id', id).maybeSingle(); if (error) throw error;
    return data && normalizar(data);
  },
  async subirFotos(fotos) {
    return Promise.all(fotos.map(async f => {
      if (!f.startsWith('data:')) return f;
      const blob = await (await fetch(f)).blob();
      const path = uid() + '.jpg';
      const { error } = await this.sb.storage.from('fotos').upload(path, blob, { contentType: 'image/jpeg' });
      if (error) throw error;
      verFoto['sb:' + path] = f;
      return 'sb:' + path;
    }));
  },
  async save(it) {
    it.fotos = await this.subirFotos(it.fotos);
    let fila = faltanColumnas ? Object.fromEntries(Object.entries(it).filter(([k]) => !CAMPOS_NUEVOS.includes(k))) : it;
    let { error } = await this.sb.from('sitios').upsert(fila);
    // Si la base de datos aún no tiene las columnas nuevas, guarda lo básico y avisa.
    if (error && /column|schema cache/i.test(error.message) && !faltanColumnas) {
      faltanColumnas = true; toast('Falta actualizar la base de datos: estrellas y comentarios no se guardan todavía');
      fila = Object.fromEntries(Object.entries(it).filter(([k]) => !CAMPOS_NUEVOS.includes(k)));
      ({ error } = await this.sb.from('sitios').upsert(fila));
    }
    if (error) throw error;
  },
  async remove(id, it) {
    const { error } = await this.sb.from('sitios').delete().eq('id', id); if (error) throw error;
    const paths = (it?.fotos || []).filter(f => f.startsWith('sb:')).map(f => f.slice(3));
    if (paths.length) this.sb.storage.from('fotos').remove(paths).catch(() => {});
  }
};

/* ---------- Sin cobertura: lo que no se puede subir se guarda en el móvil y se sube después ---------- */
const sinRed = e => !navigator.onLine || e instanceof TypeError || /fetch|network|red|timeout|Load failed/i.test(String(e && e.message));
const Nube = {
  pendientes: 0,
  async cola() { return Local.run('readonly', s => s.getAll(), 'cola'); },
  async encolar(op) { await Local.run('readwrite', s => s.add(op), 'cola'); await this.contar(); },
  async contar() { this.pendientes = (await this.cola()).length; pintarModo(); return this.pendientes; },
  async guardarCopia(lista) {
    const db = await Local.open();
    await new Promise((res, rej) => { const tx = db.transaction('nube', 'readwrite'), s = tx.objectStore('nube'); s.clear(); lista.forEach(i => s.put(i)); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
  },
  // Aplica los cambios pendientes sobre la lista para verlos aunque no se hayan subido.
  aplicar(lista, cola) {
    for (const op of cola) {
      lista = lista.filter(i => i.id !== (op.it ? op.it.id : op.id));
      if (op.tipo === 'save') lista.push(normalizar(structuredClone(op.it)));
    }
    return lista;
  },
  async list() {
    await this.subir();
    let lista;
    try { lista = await Remote.list(); this.guardarCopia(lista).catch(() => {}); }
    catch (e) { if (!sinRed(e)) throw e; lista = (await Local.run('readonly', s => s.getAll(), 'nube')).map(normalizar); toast('Sin cobertura: te enseño lo último guardado en el móvil'); }
    return this.aplicar(lista, await this.cola());
  },
  async save(it) {
    if ((await this.contar()) === 0) {
      try { const c = structuredClone(it); await Remote.save(c); it.fotos = c.fotos; return; }
      catch (e) { if (!sinRed(e)) throw e; }
    }
    await this.encolar({ tipo: 'save', it: structuredClone(it), t: Date.now() });
    toast('Sin cobertura: guardado en el móvil, se subirá solo');
  },
  async remove(id, it) {
    if ((await this.contar()) === 0) {
      try { return await Remote.remove(id, it); } catch (e) { if (!sinRed(e)) throw e; }
    }
    await this.encolar({ tipo: 'remove', id, it: null, fotos: it ? it.fotos : [], t: Date.now() });
  },
  subiendo: false,
  async subir() {
    if (this.subiendo || !Remote.sb) return;
    this.subiendo = true;
    try {
      const cola = await this.cola(); let n = 0;
      for (const op of cola) {
        try {
          if (op.tipo === 'save') await Remote.save(op.it); else await Remote.remove(op.id, { fotos: op.fotos || [] });
          await Local.run('readwrite', s => s.delete(op.n), 'cola'); n++;
        } catch (e) { if (sinRed(e)) break; console.warn('No se pudo subir un cambio', e); await Local.run('readwrite', s => s.delete(op.n), 'cola'); }
      }
      await this.contar();
      if (n) { toast(`Subidos ${n} cambios guardados sin cobertura`); if (sheet.hidden && !draft) Remote.list().then(l => { items = l; pintar(); this.guardarCopia(l); }).catch(() => {}); }
    } finally { this.subiendo = false; }
  }
};
const DB = SHARED ? Nube : Local;
const src = f => verFoto[f] || f;
function pintarModo() {
  const m = $('#modo'); if (!m) return;
  m.textContent = Nube.pendientes ? `Sin subir: ${Nube.pendientes} cambio${Nube.pendientes > 1 ? 's' : ''}. Se subirán con cobertura` : 'Tus sitios de ruta en moto';
  m.classList.toggle('!text-oro-400', !!Nube.pendientes);
}
if (SHARED) {
  window.addEventListener('online', () => Nube.subir());
  setInterval(() => { if (Nube.pendientes) Nube.subir(); }, 60000);
}

/* ---------- Estado ---------- */
let items = [];
let fEst = new Set(store.get('fEst', Object.keys(ESTADOS)));
let fCat = new Set(store.get('fCat', Object.keys(CATS)));
let yo = null, meMarker = null, draft = null, pick = null, draftLine = null, recienId = null;
const markers = {};
const visible = it => fEst.has(it.estado) && fCat.has(it.categoria);

/* ---------- Mapa ---------- */
// "Mapa del oeste": mapa vectorial (nítido a cualquier zoom) de OpenFreeMap repintado con colores de pergamino.
const ESTILO = 'https://tiles.openfreemap.org/styles/liberty';
function western(st) {
  const C = { fondo: '#e9dab4', bosque: '#9fa86e', hierba: '#c8bf86', agua: '#86a39b', rio: '#6f938c', casas: '#cdb68d', ciudad: '#dcc79f',
    borde: '#5a3d22', autovia: '#a8322d', nacional: '#c45f2c', comarcal: '#dc9a4e', calle: '#f7eed6', camino: '#8a6a45', tren: '#6b5a48', tinta: '#2e2014', halo: '#efe2c4' };
  const nombre = ['coalesce', ['get', 'name:es'], ['get', 'name'], ['get', 'name_en']];
  st.layers = st.layers.filter(l => l.id !== 'building-3d' && !/one_way|hatching|pattern|wetland/.test(l.id)).map(l => {
    const p = l.paint = l.paint || {}, id = l.id;
    if (l.type === 'background') p['background-color'] = C.fondo;
    else if (l.type === 'raster') p['raster-opacity'] = 0.35;
    else if (l.type === 'fill') {
      delete p['fill-outline-color']; delete p['fill-pattern'];
      p['fill-color'] = id === 'water' ? C.agua : id.includes('wood') ? C.bosque : /grass|park|pitch|track|cemetery/.test(id) ? C.hierba
        : id.includes('residential') ? C.ciudad : id.includes('building') ? C.casas : id.includes('sand') ? '#e3cf9c' : C.ciudad;
      if (id.includes('wood')) p['fill-opacity'] = 0.55;
      if (id === 'building') l.maxzoom = 24;
    } else if (l.type === 'line') {
      if (id.includes('casing')) p['line-color'] = C.borde;
      else if (/waterway/.test(id)) p['line-color'] = C.rio;
      else if (/rail|transit/.test(id)) p['line-color'] = C.tren;
      else if (/motorway/.test(id)) p['line-color'] = C.autovia;
      else if (/trunk_primary/.test(id)) p['line-color'] = C.nacional;
      else if (/secondary_tertiary|_link/.test(id)) p['line-color'] = C.comarcal;
      else if (/path|pedestrian/.test(id)) { p['line-color'] = C.camino; }
      else if (/boundary/.test(id)) { p['line-color'] = '#7a5a3a'; }
      else if (/park_outline/.test(id)) p['line-opacity'] = 0;
      else p['line-color'] = C.calle;
      if (/aeroway/.test(id)) p['line-color'] = '#d8c49a';
    } else if (l.type === 'symbol') {
      const lay = l.layout = l.layout || {};
      if (lay['text-field']) lay['text-field'] = nombre;
      if (/highway-shield|road_shield/.test(id)) { lay['text-field'] = ['to-string', ['get', 'ref']]; return l; }
      p['text-color'] = /water/.test(id) ? '#2f5550' : C.tinta;
      p['text-halo-color'] = C.halo; p['text-halo-width'] = 1.4; p['text-halo-blur'] = 0.3;
      if (/label_town|label_city|label_state|label_country/.test(id)) { lay['text-letter-spacing'] = 0.08; lay['text-font'] = ['Noto Sans Bold']; }
      if (/^poi_r/.test(id)) p['text-color'] = '#5a4630';
    }
    return l;
  });
  return st;
}
const fondoInicial = { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#e9dab4' } }] };
const map = L.map('map', { zoomControl: false, zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 90, maxZoom: 19, minZoom: 5,
  maxBounds: [[25, -25], [48, 12]] }).setView(store.get('vista', [37.89, -6.56]), store.get('zoom', 9));
const atribOSM = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const capaOeste = L.maplibreGL({ style: fondoInicial, attribution: `<a href="https://openfreemap.org">OpenFreeMap</a> ${atribOSM}` });
const capas = {
  'Mapa del oeste': capaOeste,
  'Relieve': L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', { maxNativeZoom: 17, maxZoom: 19, className: 'capa-juego',
    attribution: `${atribOSM}, SRTM | <a href="https://opentopomap.org">OpenTopoMap</a>` }),
  'Callejero': L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: atribOSM }),
  'Satélite': L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 18, maxZoom: 19, attribution: 'Imágenes © Esri' })
};
let estiloOeste = null;
async function prepararOeste() {
  const gl = capaOeste.getMaplibreMap && capaOeste.getMaplibreMap();
  if (!gl || gl._tito) return;
  gl._tito = true;
  gl.on('error', e => console.warn('Mapa del oeste:', e.error && e.error.message));
  try {
    if (!estiloOeste) { const r = await fetch(ESTILO); if (!r.ok) throw new Error(r.status); estiloOeste = western(await r.json()); }
    const sincronizar = () => { const c = map.getCenter(); gl.resize(); gl.jumpTo({ center: [c.lng, c.lat], zoom: map.getZoom() - 1 }); gl.triggerRepaint(); };
    gl.once('styledata', () => setTimeout(sincronizar, 50));
    gl.once('idle', sincronizar);
    gl.setStyle(estiloOeste, { diff: false });
  } catch (e) {
    console.warn('Mapa del oeste no disponible', e);
    if (map.hasLayer(capaOeste)) { map.removeLayer(capaOeste); capas['Relieve'].addTo(map); toast('No carga el mapa del oeste; uso el de relieve'); }
  }
}
(capas[store.get('capa', 'Mapa del oeste')] || capaOeste).addTo(map);
prepararOeste();
L.control.layers(capas, null, { position: 'topright' }).addTo(map);
map.on('baselayerchange', e => { store.set('capa', e.name); prepararOeste(); });
map.on('moveend', () => { const c = map.getCenter(); store.set('vista', [c.lat, c.lng]); store.set('zoom', map.getZoom()); });
const lineas = L.layerGroup().addTo(map);

const pinIcon = (it, nuevo) => L.divIcon({
  className: 'pin' + (nuevo ? ' nuevo' : ''), iconSize: [44, 44], iconAnchor: [22, 54],
  html: `<div class="cuerpo" style="--c:${ESTADOS[it.estado].c}">${svg(it.categoria, '')}</div>` + (map.getZoom() >= 13 ? `<span class="nombre">${esc(it.nombre)}</span>` : '')
});
function pintar() {
  Object.values(markers).forEach(m => m.remove());
  for (const k in markers) delete markers[k];
  lineas.clearLayers();
  for (const it of items) {
    if (!visible(it) || it.lat == null) continue;
    const m = L.marker([it.lat, it.lng], { icon: pinIcon(it, it.id === recienId), title: it.nombre, riseOnHover: true }).addTo(map);
    m.on('click', () => verSitio(it.id));
    markers[it.id] = m;
    if (it.trazado && it.trazado.length > 1) {
      L.polyline(it.trazado, { color: '#120e0b', weight: 9, opacity: .55, interactive: false }).addTo(lineas);
      L.polyline(it.trazado, { color: ESTADOS[it.estado].c, weight: 5, dashArray: '12 8', bubblingMouseEvents: false }).on('click', () => verSitio(it.id)).addTo(lineas);
    }
  }
  recienId = null;
  pintarChips();
}
let lastZ = map.getZoom();
// Tamaño de los pines según el zoom: pequeños de lejos, algo mayores de cerca (como Google Maps).
const pinK = z => z <= 8 ? .48 : z <= 10 ? .58 : z <= 12 ? .68 : z <= 14 ? .78 : .86;
const escalarPines = () => map.getContainer().style.setProperty('--pin-k', pinK(map.getZoom()));
escalarPines();
map.on('zoom', escalarPines);
map.on('zoomend', () => { const z = map.getZoom(); if ((z >= 13) !== (lastZ >= 13)) pintar(); lastZ = z; });

function pintarChips() {
  const nCat = fCat.size, total = Object.keys(CATS).length;
  $('#chips').innerHTML = Object.entries(ESTADOS).map(([k, e], i) =>
    `<button class="chip animate-aparecer" style="animation-delay:${i * 60}ms" data-e="${k}" aria-pressed="${fEst.has(k)}">
      <span class="w-7 h-7 grid place-items-center rounded-full text-cuero-950" style="background:${e.c}">${svg(k, 'w-4 h-4')}</span>${e.n}
      <b class="text-arena-400 font-tit">${items.filter(x => x.estado === k).length}</b></button>`).join('') +
    `<button class="chip animate-aparecer" style="animation-delay:180ms" id="bCats" aria-pressed="true">
      <span class="w-7 h-7 grid place-items-center rounded-full bg-cuero-700">${svg('otro', 'w-4 h-4')}</span>Tipos
      <b class="text-arena-400 font-tit">${nCat === total ? 'todos' : nCat}</b></button>`;
}
$('#chips').addEventListener('click', e => {
  if (e.target.closest('#bCats')) return filtroCats();
  const b = e.target.closest('[data-e]'); if (!b) return;
  const k = b.dataset.e; fEst.has(k) ? fEst.delete(k) : fEst.add(k);
  store.set('fEst', [...fEst]); pintar();
});
function filtroCats() {
  abrir(`${cab('Qué mostrar')}
    <div class="flex gap-2 mb-3"><button class="btn-sec flex-1" data-c="todos">Todos</button><button class="btn-sec flex-1" data-c="ninguno">Ninguno</button></div>
    <div class="grid grid-cols-2 gap-2" id="lcats">${Object.entries(CATS).map(([k, n]) => `
      <button class="flex items-center gap-2 min-h-[52px] rounded-xl px-3 text-left font-semibold border transition active:scale-95 aria-pressed:bg-cuero-700 aria-pressed:border-oro-400/60 border-arena-300/15 opacity-50 aria-pressed:opacity-100"
        data-k="${k}" aria-pressed="${fCat.has(k)}">${svg(k, 'w-5 h-5 text-oro-400')}<span class="leading-tight">${n}</span></button>`).join('')}</div>`);
  sheet.addEventListener('click', function f(e) {
    if (sheet.hidden) return sheet.removeEventListener('click', f);
    const c = e.target.closest('[data-c]')?.dataset.c, k = e.target.closest('[data-k]')?.dataset.k;
    if (c === 'todos') fCat = new Set(Object.keys(CATS)); else if (c === 'ninguno') fCat = new Set();
    else if (k) fCat.has(k) ? fCat.delete(k) : fCat.add(k); else return;
    store.set('fCat', [...fCat]); pintar();
    sheet.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', fCat.has(b.dataset.k)));
  });
}

/* ---------- GPS: posición puntual, seguimiento en directo y grabación ---------- */
const yoIcon = () => L.divIcon({ className: 'yo-wrap', iconSize: [44, 44],
  html: `<div class="yo-cono" style="${yo && yo.rumbo != null ? `transform:rotate(${yo.rumbo}deg)` : 'display:none'}"></div><div class="yo"></div>` });
function ponerYo(p) {
  const c = p.coords;
  yo = { lat: c.latitude, lng: c.longitude, acc: c.accuracy, rumbo: c.heading != null && c.speed > 1 ? c.heading : null, vel: c.speed, t: p.timestamp };
  if (!meMarker) meMarker = L.marker([yo.lat, yo.lng], { icon: yoIcon(), interactive: false, zIndexOffset: 1000 }).addTo(map);
  else { meMarker.setLatLng([yo.lat, yo.lng]); meMarker.setIcon(yoIcon()); }
  return yo;
}
const errGps = err => new Error(err.code === 1 ? 'Sin permiso para usar la ubicación' : 'No se pudo obtener la ubicación');
function gps() {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error('Este navegador no da la ubicación'));
    if (yo && Date.now() - yo.t < 5000) return res(yo);
    navigator.geolocation.getCurrentPosition(p => res(ponerYo(p)), e => rej(errGps(e)), { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 });
  });
}

// Un único "vigilante" del GPS, encendido mientras se sigue la posición o se graba una ruta.
// En la app de Android se usa el GPS nativo, que sigue funcionando con la pantalla apagada.
const CAP = window.Capacitor;
const NATIVO = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
const BG = NATIVO ? (CAP.registerPlugin ? CAP.registerPlugin('BackgroundGeolocation') : CAP.Plugins.BackgroundGeolocation) : null;
let vigia = null, siguiendo = false, primerFix = false, volando = false;
// Vuelo animado que avisa cuando termina, para no pisarlo con el seguimiento.
function volarA(ll, z) { volando = true; map.once('moveend', () => { volando = false; }); map.flyTo(ll, z, { duration: .8 }); setTimeout(() => { volando = false; }, 1500); }
function alPunto(p) {
  ponerYo(p);
  if (siguiendo) { if (primerFix) { primerFix = false; volarA([yo.lat, yo.lng], Math.max(map.getZoom(), 16)); } else if (!volando) map.panTo([yo.lat, yo.lng], { animate: true, duration: .5 }); }
  if (rec) anotarPunto(yo);
}
let bgId = null, bgModo = null, bgCola = Promise.resolve();
function vigilarNativo() {
  bgCola = bgCola.then(async () => {
    const modo = rec ? 'rec' : siguiendo ? 'ver' : null;
    if (modo === bgModo) return;
    if (bgId) { await BG.removeWatcher({ id: bgId }).catch(() => {}); bgId = null; }
    bgModo = modo;
    if (!modo) return;
    const opc = modo === 'rec'
      ? { backgroundTitle: 'Tito Sitio está grabando tu ruta', backgroundMessage: 'Toca para volver a la app', requestPermissions: true, stale: false, distanceFilter: 10 }
      : { requestPermissions: true, stale: true, distanceFilter: 3 };
    bgId = await BG.addWatcher(opc, (loc, err) => {
      if (err) {
        if (err.code === 'NOT_AUTHORIZED') { toast('Tito Sitio necesita permiso de ubicación'); BG.openSettings(); }
        return;
      }
      if (loc) alPunto({ coords: { latitude: loc.latitude, longitude: loc.longitude, accuracy: loc.accuracy, heading: loc.bearing, speed: loc.speed }, timestamp: loc.time || Date.now() });
    });
  }).catch(e => toast('Error del GPS: ' + e.message));
}
function vigilar() {
  if (BG) return vigilarNativo();
  const hace = siguiendo || rec;
  if (hace && vigia == null && navigator.geolocation) {
    vigia = navigator.geolocation.watchPosition(alPunto, e => { toast(errGps(e).message); if (e.code === 1) { siguiendo = false; pintarSeguir(); } },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 30000 });
  } else if (!hace && vigia != null) { navigator.geolocation.clearWatch(vigia); vigia = null; }
}
function pintarSeguir() {
  const b = $('#bLocate'); b.setAttribute('aria-pressed', siguiendo);
  b.setAttribute('aria-label', siguiendo ? 'Dejar de seguir mi posición' : 'Seguir mi posición en el mapa');
}
// Botón de ubicación como interruptor: la primera vez te centra con zoom cercano y te sigue;
// la segunda deja de seguirte y aleja un poco (sin acumular: siempre vuelve a un zoom de carretera).
$('#bLocate').onclick = () => {
  if (siguiendo) {
    siguiendo = false; primerFix = false; pintarSeguir(); vigilar();
    const z = map.getZoom();
    if (z > 13) map.flyTo(map.getCenter(), Math.max(13, Math.min(z, 16) - 1.5), { duration: .5 });
    return;
  }
  siguiendo = true; pintarSeguir(); vigilar();
  if (yo && Date.now() - yo.t < 20000) { primerFix = false; volarA([yo.lat, yo.lng], Math.max(map.getZoom(), 16)); return; }
  // Sin posición reciente: pide una rápida (antena o wifi) para centrar ya, mientras el GPS afina.
  primerFix = true;
  const aviso = setTimeout(() => { if (siguiendo && primerFix) toast('Buscando tu posición…'); }, 1200);
  if (navigator.geolocation) navigator.geolocation.getCurrentPosition(p => { clearTimeout(aviso); if (siguiendo && primerFix) alPunto(p); },
    e => { clearTimeout(aviso); if (siguiendo && primerFix) toast(errGps(e).message); }, { enableHighAccuracy: false, maximumAge: 60000, timeout: 12000 });
};
// Si mueves el mapa con el dedo, deja de seguirte (como en Google Maps).
map.on('dragstart', () => { if (siguiendo) { siguiendo = false; pintarSeguir(); vigilar(); } });

/* ---------- Grabar ruta en directo ---------- */
let rec = store.get('rec', null), recLinea = null, recReloj = null, bloqueo = null;
const fmtKm = km => km < 10 ? km.toFixed(1).replace('.', ',') : Math.round(km).toString();
const fmtT = ms => { const m = Math.floor(ms / 60000); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
function anotarPunto(p) {
  if (p.acc > 60) return;                                   // descarta lecturas malas
  const ult = rec.puntos[rec.puntos.length - 1];
  if (ult) { const d = distKm({ lat: ult[0], lng: ult[1] }, p); if (d < .012) return; rec.km += d; }
  rec.puntos.push([+p.lat.toFixed(6), +p.lng.toFixed(6), Date.now()]);
  store.set('rec', rec);
  if (recLinea) recLinea.addLatLng([p.lat, p.lng]);
  pintarRec();
}
async function noApagar() {
  try { if ('wakeLock' in navigator && rec && document.visibilityState === 'visible') bloqueo = await navigator.wakeLock.request('screen'); } catch {}
}
document.addEventListener('visibilitychange', () => { if (rec && !document.hidden) noApagar(); });
function pintarRec() {
  const h = $('#recHud'), b = $('#bRec');
  b.setAttribute('aria-pressed', !!rec);
  b.setAttribute('aria-label', rec ? 'Grabando ruta' : 'Grabar ruta');
  h.hidden = !rec;
  if (rec) $('#recDatos').textContent = `${fmtKm(rec.km)} km · ${fmtT(Date.now() - rec.inicio)}`;
}
function empezarRec(reanudar) {
  if (!reanudar) rec = { inicio: Date.now(), km: 0, puntos: [] };
  store.set('rec', rec);
  recLinea = L.polyline(rec.puntos.map(p => [p[0], p[1]]), { color: '#e2683c', weight: 6, opacity: .95 }).addTo(map);
  siguiendo = true; primerFix = true; pintarSeguir(); vigilar(); noApagar();
  clearInterval(recReloj); recReloj = setInterval(pintarRec, 15000);
  pintarRec();
  if (!reanudar) toast(NATIVO ? 'Grabando ruta. Puedes bloquear el móvil.' : 'Grabando ruta. Deja la pantalla encendida.');
}
function pararRec() {
  const r = rec; rec = null; store.set('rec', null);
  clearInterval(recReloj); vigilar(); pintarRec();
  try { bloqueo && bloqueo.release(); } catch {}
  if (recLinea) { recLinea.remove(); recLinea = null; }
  return r;
}
$('#bRec').onclick = () => {
  if (!rec) return empezarRec(false);
  abrir(`${cab('Ruta en marcha')}
    <p class="text-arena-200">Llevas <b class="text-oro-400">${fmtKm(rec.km)} km</b> en <b class="text-oro-400">${fmtT(Date.now() - rec.inicio)}</b> con ${rec.puntos.length} puntos.</p>
    <div class="grid gap-2 mt-5">
      <button class="btn-main" data-r="fin">Terminar y guardar</button>
      <button class="btn-sec" data-a="cerrar">Seguir grabando</button>
      <button class="btn-peligro" data-r="tirar">Descartar ruta</button></div>`);
  sheet.querySelector('[data-r=fin]').onclick = async () => {
    const r = pararRec();
    if (r.puntos.length < 2) { cerrar(); return toast('La ruta es demasiado corta para guardarla'); }
    let tr = simplificar(r.puntos.map(p => [p[0], p[1]]), .00008);
    const bf = sheet.querySelector('[data-r=fin]'); bf.disabled = true; bf.textContent = 'Ajustando a la carretera…';
    try { tr = await ajustarACarretera(r.puntos.map(p => [p[0], p[1]]), (n, t) => t > 1 && toast(`Ajustando a la carretera… ${n}/${t}`)); }
    catch { toast('No se pudo ajustar a la carretera (¿sin cobertura?). Se guarda tal cual; podrás ajustarla luego al editar.'); }
    const ini = new Date(r.inicio);
    formulario({ id: uid(), nombre: 'Ruta del ' + ini.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' }), categoria: 'ruta', estado: 'visitado',
      descripcion: `${fmtKm(r.km)} km en ${(ms => ms < 3600000 ? Math.max(1, Math.round(ms / 60000)) + ' min' : fmtT(ms) + ' h')(r.puntos[r.puntos.length - 1][2] - r.inicio)}.`, fotos: [], trazado: tr,
      autor: store.get('autor', ''), lat: tr[0][0], lng: tr[0][1], creado: ini.toISOString(), visitado: ini.toISOString() });
    map.fitBounds(L.latLngBounds(tr), { padding: [40, 40] });
  };
  const t = sheet.querySelector('[data-r=tirar]');
  t.onclick = () => { if (!t.dataset.ok) { t.dataset.ok = 1; t.textContent = '¿Seguro? Toca otra vez'; return; } pararRec(); cerrar(); toast('Ruta descartada'); };
};
// Quita puntos que sobran en tramos rectos (Douglas-Peucker) para que la ruta pese poco.
function simplificar(pts, tol) {
  if (pts.length < 3) return pts;
  const dist = (p, a, b) => { const dx = b[1] - a[1], dy = b[0] - a[0], l = dx * dx + dy * dy;
    let t = l ? ((p[1] - a[1]) * dx + (p[0] - a[0]) * dy) / l : 0; t = Math.max(0, Math.min(1, t));
    return Math.hypot(p[1] - a[1] - t * dx, p[0] - a[0] - t * dy); };
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const pila = [[0, pts.length - 1]];
  while (pila.length) {
    const [i, j] = pila.pop(); let max = 0, k = -1;
    for (let m = i + 1; m < j; m++) { const d = dist(pts[m], pts[i], pts[j]); if (d > max) { max = d; k = m; } }
    if (max > tol) { keep[k] = 1; pila.push([i, k], [k, j]); }
  }
  return pts.filter((_, i) => keep[i]);
}

/* ---------- Buscador: tus sitios + pueblos, carreteras y lugares ---------- */
const buscaBox = $('#busca'), buscaIn = $('#buscaIn'), buscaRes = $('#buscaRes');
let buscaT = null, buscaN = 0, buscaMarca = null;
function abrirBusca() { capaRes.clearLayers(); buscaBox.hidden = false; buscaIn.value = ''; buscaRes.innerHTML = ''; setTimeout(() => buscaIn.focus(), 50); }
let buscaModo = null;  // 'form': estamos eligiendo la ubicación de un sitio nuevo
function cerrarBusca() { buscaBox.hidden = true; buscaIn.blur(); buscaIn.placeholder = 'Pueblo, restaurante, gasolinera, carretera… (ej.: venta, A-461)';
  if (buscaModo === 'form') { buscaModo = null; if (draft && draft.lat != null) formulario(draft); else draft = null; } }
$('#bBusca').onclick = abrirBusca;
$('#buscaX').onclick = cerrarBusca;
const tipoLugar = p => {
  const k = p.osm_key, v = p.osm_value;
  if (k === 'highway') return p.type === 'street' && !/^(motorway|trunk|primary|secondary|tertiary)$/.test(v) ? 'Calle' : 'Carretera';
  if (k === 'place') return { city: 'Ciudad', town: 'Pueblo', village: 'Pueblo', hamlet: 'Aldea', locality: 'Paraje' }[v] || 'Lugar';
  if (k === 'natural') return { peak: 'Pico', water: 'Agua', spring: 'Fuente' }[v] || 'Naturaleza';
  if (k === 'tourism') return v === 'viewpoint' ? 'Mirador' : 'Turismo';
  if (k === 'historic') return 'Monumento';
  if (k === 'amenity') return { fuel: 'Gasolinera', restaurant: 'Restaurante', cafe: 'Café', bar: 'Bar', pub: 'Bar', fast_food: 'Comida rápida', drinking_water: 'Fuente', pharmacy: 'Farmacia', parking: 'Aparcamiento' }[v] || 'Servicio';
  if (k === 'tourism') return { hotel: 'Hotel', guest_house: 'Casa rural', hostel: 'Albergue', camp_site: 'Camping', chalet: 'Casa rural' }[v] || 'Turismo';
  if (k === 'shop') return { motorcycle: 'Tienda de motos', car_repair: 'Taller', supermarket: 'Supermercado' }[v] || 'Tienda';
  return 'Lugar';
};
// Qué categoría de Tito Sitio le pega a un lugar de OpenStreetMap
const catDe = (k, v, nombre = '') => /^venta\b/i.test(nombre) ? 'comida' :
  k === 'amenity' ? ({ restaurant: 'comida', fast_food: 'comida', bar: 'cafe', pub: 'cafe', cafe: 'cafe', fuel: 'gasolinera', drinking_water: 'agua' }[v] || 'otro') :
  k === 'tourism' ? (v === 'viewpoint' ? 'mirador' : /hotel|guest_house|hostel|camp_site|chalet|apartment/.test(v) ? 'dormir' : 'otro') :
  k === 'shop' ? (/motorcycle|car_repair/.test(v) ? 'taller' : 'otro') : k === 'historic' ? 'monumento' :
  k === 'natural' ? (/spring|water/.test(v) ? 'agua' : 'naturaleza') : k === 'waterway' ? 'agua' : k === 'place' ? 'pueblo' : k === 'highway' ? 'carretera' : 'otro';
// Búsquedas por tipo de sitio («restaurante», «bar», «gasolinera en Aracena»…): Photon devuelve los más cercanos
// de ese tipo alrededor de lo que estás mirando en el mapa (rápido; Overpass tardaba 40 s o fallaba).
const TIPOS_BUSCA = [
  [/^(restaurantes?|comer|comida|almorzar|cenar|sitios? para comer)$/, ['amenity:restaurant', 'amenity:fast_food']],
  [/^ventas?$/, ['amenity:restaurant', 'amenity:bar', 'amenity:cafe', 'amenity:pub'], 'venta'],
  [/^(bar|bares|tapas|tapear|cervezas?|pubs?)$/, ['amenity:bar', 'amenity:pub', 'amenity:restaurant']],
  [/^(caf[eé]s?|cafeter[ií]as?|desayunos?|desayunar)$/, ['amenity:cafe', 'amenity:bar']],
  [/^(gasolineras?|gasolina|combustible|repostar)$/, ['amenity:fuel']],
  [/^(hotel(es)?|hostal(es)?|dormir|alojamientos?|casas? rural(es)?|albergues?)$/, ['tourism:hotel', 'tourism:guest_house', 'tourism:hostel', 'tourism:chalet', 'tourism:motel']],
  [/^(camping|campings)$/, ['tourism:camp_site']],
  [/^(miradore?s?|vistas)$/, ['tourism:viewpoint']],
  [/^(talleres?|mec[aá]nicos?|motos?|neum[aá]ticos?)$/, ['shop:motorcycle', 'shop:car_repair', 'shop:tyres']],
  [/^(fuentes?|agua)$/, ['amenity:drinking_water', 'natural:spring']],
  [/^(castillos?|monumentos?)$/, ['historic:castle', 'historic:monument', 'historic:fort', 'historic:ruins']],
  [/^(farmacias?)$/, ['amenity:pharmacy']],
  [/^(supermercados?|tiendas?)$/, ['shop:supermarket', 'shop:convenience']]
];
const PH = 'https://photon.komoot.io';
async function buscarNegocios(q, c) {
  const [que, donde] = q.toLowerCase().split(/\s+(?:en|cerca de|por)\s+/);
  const t = TIPOS_BUSCA.find(([re]) => re.test(que.trim())); if (!t) return null;
  let centro = c, lugar = '';
  if (donde) { const ls = await buscarLugares(donde, c, true); const pl = ls.find(f => f.esPueblo) || ls[0]; if (pl) { centro = { lat: pl.lat, lng: pl.lng }; lugar = pl.nombre; } }
  const tags = t[1].map(x => '&osm_tag=' + x).join('');
  let feats = [];
  if (t[2]) {  // ventas: buscar por nombre y quedarse con las que empiezan por «Venta»
    const r = await fetch(`${PH}/api/?q=${t[2]}&limit=40&lat=${centro.lat.toFixed(4)}&lon=${centro.lng.toFixed(4)}&location_bias_scale=0.05&zoom=12${tags}`);
    feats = ((await r.json()).features || []).filter(f => /^venta\b/i.test(f.properties.name || ''));
  } else {
    for (const radio of donde ? [5, 15] : [2, 8, 25]) {   // primero lo de alrededor; si hay pocos, más lejos
      const r = await fetch(`${PH}/reverse?lat=${centro.lat.toFixed(5)}&lon=${centro.lng.toFixed(5)}&limit=40&radius=${radio}${tags}`);
      feats = ((await r.json()).features || []).filter(f => f.properties.name);
      if (feats.length >= 12) break;
    }
  }
  return feats.map(f => {
    const p = f.properties, [lng, lat] = f.geometry.coordinates, d = distKm(c, { lat, lng }), cat = catDe(p.osm_key, p.osm_value, p.name);
    return { nombre: p.name, lat, lng, caja: null, d: donde ? distKm(centro, { lat, lng }) : d, cat, icono: cat, negocio: true,
      sub: [tipoLugar(p), p.street ? p.street + (p.housenumber ? ' ' + p.housenumber : '') : '', p.city || p.town || p.village || lugar,
        d < 1 ? Math.round(d * 1000) + ' m' : d.toFixed(d < 10 ? 1 : 0).replace('.', ',') + ' km'].filter(Boolean).join(' · ') };
  }).sort((a, b) => a.d - b.d).slice(0, 30);
}
// Resultados de negocios como pines en el mapa (como en Google Maps)
const capaRes = L.layerGroup().addTo(map);
function verResultadosEnMapa(fs) {
  capaRes.clearLayers();
  fs.forEach(f => L.marker([f.lat, f.lng], { title: f.nombre, icon: L.divIcon({ className: 'res-pin', iconSize: [30, 30], iconAnchor: [15, 15],
    html: `<span>${svg(f.icono, 'w-4 h-4')}</span>` }) }).on('click', () => abrirPunto(L.latLng(f.lat, f.lng), { nombre: f.nombre, lugar: f.sub, cat: f.cat })).addTo(capaRes));
  if (fs.length) map.flyToBounds(L.latLngBounds(fs.map(f => [f.lat, f.lng])), { paddingTopLeft: [30, 150], paddingBottomRight: [30, 60], maxZoom: 16, duration: .8 });
  toast(`${fs.length} en el mapa. Toca uno para marcarlo.`);
}
buscaIn.addEventListener('input', () => {
  clearTimeout(buscaT);
  const q = buscaIn.value.trim();
  const propios = q ? items.filter(i => (i.nombre + ' ' + i.descripcion).toLowerCase().includes(q.toLowerCase())).slice(0, 5) : [];
  const fila = (attrs, icono, t, sub) => `<button class="w-full flex items-center gap-3 px-3 py-2.5 text-left rounded-xl hover:bg-cuero-700 active:bg-cuero-700" ${attrs}>${icono}
    <span class="flex-1"><b class="block font-semibold leading-tight break-words">${t}</b><small class="text-arena-400">${sub}</small></span></button>`;
  const htmlPropios = propios.map(i => fila(`data-id="${esc(i.id)}"`, medalla(i.categoria, i.estado, 'w-9 h-9'), esc(i.nombre), 'Tu sitio · ' + CATS[i.categoria])).join('');
  buscaRes.innerHTML = htmlPropios + (q.length > 1 ? '<p class="px-3 py-2 text-sm text-arena-400">Buscando en el mapa…</p>' : '');
  if (q.length < 2) return;
  buscaT = setTimeout(async () => {
    const n = ++buscaN, c = siguiendo && yo ? yo : map.getCenter();
    try {
      const fs = (await buscarNegocios(q, c).catch(() => null)) || await buscarLugares(q, c);
      if (n !== buscaN) return;
      buscaRes.innerHTML = htmlPropios + (fs.length && fs[0].negocio && buscaModo !== 'form' ? `<button class="btn-main w-full my-1" data-todos="1">Ver los ${fs.length} en el mapa</button>` : '') + (fs.length ? fs.map((f, i) => fila(`data-g="${i}"`,
        `<span class="w-9 h-9 shrink-0 grid place-items-center rounded-full bg-cuero-700 text-oro-400">${svg(f.icono, 'w-5 h-5')}</span>`, esc(f.nombre), esc(f.sub))).join('')
        : '<p class="px-3 py-2 text-sm text-arena-400">No aparece nada. Prueba con «restaurante», «venta», «gasolinera en Aracena» o el nombre del sitio.</p>');
      buscaRes._fs = fs;
    } catch { if (n === buscaN) buscaRes.innerHTML = htmlPropios + '<p class="px-3 py-2 text-sm text-oxido-400">Sin conexión para buscar en el mapa.</p>'; }
  }, 450);
});
// Nombres de carretera tipo A-461, N-435, HU-8105 o IC8 van a Nominatim, que entiende esas matrículas; el resto a Photon.
const esCarretera = q => /^[a-z]{1,3}[- ]?\d{1,4}$/i.test(q.replace(/\s+/g, ' ').trim());
async function buscarLugares(q, c, soloPueblos) {
  if (esCarretera(q)) {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&countrycodes=es&q=${encodeURIComponent(q.toUpperCase().replace(' ', '-'))}` +
      `&viewbox=${(c.lng - 3).toFixed(2)},${(c.lat + 2).toFixed(2)},${(c.lng + 3).toFixed(2)},${(c.lat - 2).toFixed(2)}`, { headers: { 'Accept-Language': 'es' } });
    return (await r.json()).map(f => { const bb = f.boundingbox.map(Number); const partes = f.display_name.split(', ');
      return { nombre: f.category === 'highway' ? q.toUpperCase() + (f.name && f.name !== q.toUpperCase() ? ' · ' + f.name : '') : f.name || partes[0],
        sub: (f.category === 'highway' ? 'Carretera · ' : '') + partes.slice(1, 4).join(' · '), lat: +f.lat, lng: +f.lon,
        caja: [[bb[0], bb[2]], [bb[1], bb[3]]], icono: f.category === 'highway' ? 'carretera' : 'otro' }; });
  }
  const r = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=15&lat=${c.lat.toFixed(3)}&lon=${c.lng.toFixed(3)}&location_bias_scale=0.2&bbox=-9.6,35.8,4.5,43.9` + (soloPueblos ? '&osm_tag=place' : ''));
  const fs = ((await r.json()).features || []).filter(f => f.properties.osm_value !== 'postcode' && f.properties.countrycode === 'ES');
  // Primero negocios y lugares con nombre; las calles al final
  fs.sort((a, b) => (a.properties.osm_key === 'highway' && a.properties.type === 'street') - (b.properties.osm_key === 'highway' && b.properties.type === 'street'));
  return fs.slice(0, 10).map(f => {
    const p = f.properties, [lng, lat] = f.geometry.coordinates, e = p.extent;
    return { nombre: p.name || p.street || q, lat, lng, caja: e ? [[e[1], e[0]], [e[3], e[2]]] : null, cat: catDe(p.osm_key, p.osm_value, p.name), esPueblo: p.osm_key === 'place',
      sub: [tipoLugar(p), p.city !== p.name ? p.city : '', p.county || p.state, ''].filter(Boolean).join(' · '),
      icono: catDe(p.osm_key, p.osm_value, p.name) };
  });
}
buscaRes.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.todos) { const fs = buscaRes._fs; cerrarBusca(); siguiendo = false; pintarSeguir(); vigilar(); return verResultadosEnMapa(fs); }
  if (buscaModo === 'form' && draft) {
    const f = b.dataset.id ? items.find(i => i.id === b.dataset.id) : buscaRes._fs[+b.dataset.g];
    Object.assign(draft, { lat: f.lat, lng: f.lng, aprox: false, acc: null, tocado: false, buscado: f.nombre });
    if (!draft.nombre.trim() && !b.dataset.id) draft.nombre = f.nombre;
    if (draft.categoria === 'carretera' && f.cat && f.cat !== 'otro' && !draft.trazado) draft.categoria = f.cat;
    map.flyTo([f.lat, f.lng], Math.max(map.getZoom(), 15), { duration: .7 });
    cerrarBusca(); toast('Ubicación puesta en ' + f.nombre); return;
  }
  cerrarBusca(); siguiendo = false; pintarSeguir(); vigilar();
  if (b.dataset.id) return verSitio(b.dataset.id);
  const f = buscaRes._fs[+b.dataset.g], { lat, lng } = f;
  if (f.caja) map.flyToBounds(f.caja, { padding: [30, 30], maxZoom: 15, duration: .9 });
  else map.flyTo([lat, lng], 14, { duration: .9 });
  // Abre el cajón en ese lugar para poder marcarlo directamente
  abrirPunto(L.latLng(lat, lng), { nombre: f.nombre, lugar: f.sub, cat: f.cat || 'otro' });
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !buscaBox.hidden) cerrarBusca(); });

/* ---------- Hoja inferior ---------- */
const sheet = $('#sheet'), velo = $('#velo');
function abrir(html) {
  if (cerrandoT) acabarCierre();
  sheet.onclick = null; cerrarPunto();
  sheet.innerHTML = '<div class="w-12 h-1.5 rounded-full bg-arena-300/30 mx-auto mt-2.5 mb-1"></div>' + html;
  sheet.hidden = false; velo.hidden = false; sheet.scrollTop = 0;
  sheet.classList.remove('animate-subir'); void sheet.offsetWidth; sheet.classList.add('animate-subir');
}
// Cerrar con animación: la hoja baja deslizándose y el fondo se aclara (sin cortes bruscos).
let cerrandoT = null;
const SALIDA = 'transform .3s cubic-bezier(.4,0,.9,.6), opacity .3s';
function cerrar() {
  sheet.onclick = null; if (planLinea) { planLinea.remove(); planLinea = null; }
  if (sheet.hidden || cerrandoT) return;
  sheet.classList.remove('animate-subir'); velo.classList.remove('animate-aparecer');
  sheet.style.transition = SALIDA; velo.style.transition = 'opacity .3s';
  requestAnimationFrame(() => { sheet.style.transform = 'translateY(105%)'; velo.style.opacity = '0'; });
  cerrandoT = setTimeout(acabarCierre, 300);
}
function acabarCierre() {
  clearTimeout(cerrandoT); cerrandoT = null;
  sheet.hidden = true; velo.hidden = true;
  sheet.style.transition = sheet.style.transform = velo.style.transition = velo.style.opacity = '';
  velo.classList.add('animate-aparecer');
}
velo.onclick = cerrar;
const cab = t => `<div class="sticky -top-px z-10 bg-cuero-900 flex items-start gap-3 pt-2 pb-3">
  <h2 class="flex-1 font-tit font-bold text-[28px] leading-tight text-arena-50 break-words">${t}</h2>
  <button class="redondo !w-11 !h-11 shrink-0" data-a="cerrar" aria-label="Cerrar"><svg viewBox="0 0 24 24" class="w-5 h-5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>`;
sheet.addEventListener('click', e => { if (e.target.closest('[data-a=cerrar]')) cerrar(); });
// Arrastrar hacia abajo para cerrar la hoja (desde el tirador, o desde cualquier sitio si ya está arriba del todo)
(() => { let y0 = null, dy = 0;
  sheet.addEventListener('touchstart', e => {
    const enAsa = e.touches[0].clientY - sheet.getBoundingClientRect().top < 48;
    if ((enAsa || (sheet.scrollTop <= 0 && !sheet.querySelector('#fSitio'))) && !e.target.closest('input,textarea,select,.galeria')) { y0 = e.touches[0].clientY; dy = 0; } else y0 = null;
  }, { passive: true });
  sheet.addEventListener('touchmove', e => { if (y0 == null) return; dy = e.touches[0].clientY - y0;
    if (dy <= 0 || (sheet.scrollTop > 0)) { sheet.style.transform = ''; if (dy < -8) y0 = null; return; }
    if (e.cancelable) e.preventDefault(); sheet.style.transition = 'none'; sheet.style.transform = `translateY(${dy}px)`; }, { passive: false });
  sheet.addEventListener('touchend', () => { if (y0 == null) return; y0 = null; sheet.style.transition = 'transform .2s'; 
    if (dy > 90) { sheet.style.transition = ''; cerrar(); }
    else { sheet.style.transform = ''; setTimeout(() => sheet.style.transition = '', 200); } });
})();
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden && velo.onclick) cerrar(); });

let tt;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.remove('opacity-0', '-translate-y-2');
  t.classList.toggle('!top-[calc(var(--top)+10px)]', !sheet.hidden);  // con la hoja abierta, arriba del todo para no tapar el título
  t.classList.add('pointer-events-none'); t.onclick = null;
  clearTimeout(tt); tt = setTimeout(() => { t.classList.add('opacity-0', '-translate-y-2', 'pointer-events-none'); t.onclick = null; }, t.dataset.largo ? 9000 : 3200); delete t.dataset.largo;
}
const fecha = s => s ? new Date(s).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
function distKm(a, b) {
  const r = x => x * Math.PI / 180, dLa = r(b.lat - a.lat), dLo = r(b.lng - a.lng);
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
const distTxt = it => yo && it.lat != null ? (d => d < 1 ? Math.round(d * 1000) + ' m' : d.toFixed(d < 10 ? 1 : 0).replace('.', ',') + ' km')(distKm(yo, it)) : '';

/* ---------- Ficha de un sitio ---------- */
// Enlace de Google Maps que recorre la ruta entera: desde donde estés, por el inicio y 8 puntos repartidos
// a lo largo del trazado, hasta el final. Google admite 9 paradas como máximo y recalcula el camino entre ellas.
function urlRutaMaps(t) {
  const acum = [0]; for (let i = 1; i < t.length; i++) acum.push(acum[i - 1] + distKm({ lat: t[i - 1][0], lng: t[i - 1][1] }, { lat: t[i][0], lng: t[i][1] }));
  const total = acum[acum.length - 1], c = p => p[0].toFixed(5) + ',' + p[1].toFixed(5), paso = [t[0]];
  for (let k = 1; k <= 8; k++) { const objetivo = total * k / 9; let i = acum.findIndex(a => a >= objetivo); if (i < 0) i = t.length - 1; paso.push(t[i]); }
  const fin = t[t.length - 1];
  return `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${c(fin)}&waypoints=${encodeURIComponent([...new Set(paso.map(c))].filter(x => x !== c(fin)).join('|'))}`;
}
function verSitio(id) {
  const it = items.find(i => i.id === id); if (!it) return;
  const esRuta = it.trazado && it.trazado.length > 1;
  if (esRuta) map.flyToBounds(L.latLngBounds(it.trazado), { paddingTopLeft: [30, 140], paddingBottomRight: [30, innerHeight * .5], maxZoom: 15, duration: .6 });
  else if (it.lat != null) map.flyTo([it.lat, it.lng], Math.max(map.getZoom(), 12), { duration: .6 });
  const e = ESTADOS[it.estado], d = distTxt(it);
  abrir(`${cab(esc(it.nombre))}
    <div class="flex flex-wrap items-center gap-2 animate-aparecer">
      <span class="inline-flex items-center gap-1.5 rounded-full pl-1 pr-3 py-1 text-sm font-bold text-cuero-950" style="background:${e.c}"><span class="grid place-items-center w-6 h-6">${svg(it.estado, 'w-4 h-4')}</span>${e.n}</span>
      <span class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold bg-cuero-700 text-arena-100">${svg(it.categoria, 'w-4 h-4 text-oro-400')}${CATS[it.categoria]}</span>
    </div>
    ${it.valoracion || it.asfalto ? `<div class="flex flex-wrap items-center gap-3 mt-3">${it.valoracion ? `<span class="flex">${estrellas(it.valoracion)}</span>` : ''}${it.asfalto ? `<span class="text-sm font-semibold text-arena-200">${svg('carretera', 'w-4 h-4 inline -mt-0.5 text-oro-400')} ${ASFALTO[it.asfalto] || ''}</span>` : ''}</div>` : ''}
    <p class="text-sm text-arena-400 mt-3">${it.autor ? 'Marcado por <b class="text-arena-200">' + esc(it.autor) + '</b> · ' : ''}${fecha(it.creado)}${d ? ' · a ' + d + ' de ti' : ''}</p>
    ${it.fotos.length ? `<div class="galeria flex gap-3 overflow-x-auto -mx-5 px-5 mt-4">${it.fotos.map(f => `<img src="${esc(src(f))}" alt="Foto de ${esc(it.nombre)}" loading="lazy" class="shrink-0 w-[85%] max-w-md aspect-[4/3] object-cover rounded-2xl border border-arena-300/20">`).join('')}</div>` : ''}
    <p class="mt-4 text-[17px] leading-relaxed whitespace-pre-wrap break-words text-arena-100">${it.descripcion ? esc(it.descripcion) : '<span class="text-arena-400">Sin descripción.</span>'}</p>
    ${esRuta ? `<p class="text-sm text-arena-300 mt-2">${svg('ruta', 'w-4 h-4 inline -mt-0.5 text-oro-400')} Recorrido de <b class="text-oro-400">${fmtKm(kmTraza(it.trazado))} km</b>.</p>` : ''}
    <div class="grid grid-cols-2 gap-2 mt-6">
      ${esRuta ? `<a class="btn-main col-span-2" target="_blank" rel="noopener" href="${urlRutaMaps(it.trazado)}">${svg('ruta')}Abrir la ruta en Google Maps</a>
        <a class="btn-sec col-span-2" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${it.trazado[0][0]},${it.trazado[0][1]}">${svg('carretera', 'w-4 h-4')}Solo ir al inicio</a>`
      : it.lat != null ? `<a class="btn-main col-span-2" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${it.lat},${it.lng}">${svg('carretera')}Cómo llegar</a>` : ''}
      ${it.estado !== 'visitado' ? `<button class="btn-sec col-span-2" data-a="visto">${svg('visitado')}Ya he estado aquí</button>` : ''}
      <button class="btn-sec" data-a="gpx">Enviar GPX</button>
      <button class="btn-sec" data-a="plan">${plan.includes(it.id) ? 'Quitar de la salida' : 'Añadir a la salida'}</button>
      <button class="btn-sec" data-a="editar">Editar</button>
      <button class="btn-peligro" data-a="borrar">Borrar</button>
    </div>
    <h3 class="etiqueta">Comentarios</h3>
    <div class="space-y-2">${it.comentarios.length ? it.comentarios.map(c => `<div class="rounded-xl bg-cuero-800 px-3 py-2"><p class="text-xs text-arena-400"><b class="text-arena-200">${esc(c.autor)}</b> · ${fecha(c.t)}</p><p class="whitespace-pre-wrap break-words">${esc(c.texto)}</p></div>`).join('') : '<p class="text-sm text-arena-400">Nadie ha comentado todavía. Cuenta cómo estaba la última vez.</p>'}</div>
    <form id="fCom" class="flex gap-2 mt-3"><input class="campo" id="cTexto" maxlength="600" placeholder="Ej.: El domingo estaba cortada por obras" required><button class="btn-main shrink-0" type="submit">Enviar</button></form>`);
  sheet.querySelector('[data-a=gpx]').onclick = () => exportarSitio(it);
  sheet.querySelector('[data-a=plan]').onclick = e => { plan = plan.includes(it.id) ? plan.filter(x => x !== it.id) : [...plan, it.id]; store.set('plan', plan);
    e.currentTarget.textContent = plan.includes(it.id) ? 'Quitar de la salida' : 'Añadir a la salida'; toast(plan.includes(it.id) ? `Añadido a la salida (${plan.length} ${plan.length === 1 ? 'parada' : 'paradas'})` : 'Quitado de la salida'); };
  $('#fCom').onsubmit = e => { e.preventDefault(); const t = $('#cTexto').value.trim(); if (t) comentar(it, t); };
  const visto = sheet.querySelector('[data-a=visto]');
  if (visto) visto.onclick = () => guardar({ ...it, estado: 'visitado', visitado: new Date().toISOString() }, 'Marcado como visitado').then(ok => ok && verSitio(it.id));
  sheet.querySelector('[data-a=editar]').onclick = () => formulario(structuredClone(it));
  const bb = sheet.querySelector('[data-a=borrar]');
  bb.onclick = async () => {
    if (!bb.dataset.ok) { bb.dataset.ok = 1; bb.textContent = '¿Seguro? Toca otra vez'; return; }
    try { await DB.remove(it.id, it); items = items.filter(i => i.id !== it.id); pintar(); cerrar(); toast('Sitio borrado'); }
    catch (err) { toast('No se pudo borrar: ' + err.message); }
  };
}

async function guardar(it, msg) {
  it.actualizado = new Date().toISOString();
  try {
    await DB.save(it);
    items = items.filter(i => i.id !== it.id).concat(it);
    pintar(); toast(msg); return true;
  } catch (err) { toast('No se pudo guardar: ' + err.message); return false; }
}

/* ---------- Crear / editar ---------- */
// Marcar un sitio: elegir dónde (donde estoy, tocando el mapa o buscando)
$('#bAdd').onclick = () => {
  const nuevo = () => ({ id: uid(), nombre: '', categoria: 'carretera', estado: 'porvisitar', descripcion: '', fotos: [], trazado: null, autor: store.get('autor', ''), lat: null, lng: null });
  const op = (a, ic, t, sub) => `<button class="w-full flex items-center gap-4 p-4 rounded-2xl bg-cuero-800 border border-arena-300/10 text-left active:scale-[.98] transition" data-m="${a}">
    <span class="w-12 h-12 shrink-0 grid place-items-center rounded-full bg-gradient-to-br from-oro-400 to-oxido-500 text-cuero-950">${ic}</span>
    <span><b class="block font-tit text-xl text-arena-50">${t}</b><small class="text-arena-300">${sub}</small></span></button>`;
  abrir(`${cab('¿Dónde está el sitio?')}<div class="grid gap-2 animate-aparecer">
    ${op('gps', svg('mirador', 'w-6 h-6'), 'Donde estoy ahora', 'Usa tu GPS. Lo normal si estás parado en el sitio.')}
    ${op('mapa', svg('porvisitar', 'w-6 h-6'), 'Tocar en el mapa', 'Toca el punto exacto en el mapa.')}
    ${op('buscar', '<svg viewBox="0 0 24 24" class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>', 'Buscar el lugar', 'Por nombre: una venta, un pueblo, una gasolinera…')}</div>`);
  sheet.onclick = e => {
    const m = e.target.closest('[data-m]')?.dataset.m; if (!m) return;
    if (m === 'gps') marcarAqui(nuevo());
    else if (m === 'mapa') { draft = nuevo(); empezarPick('punto'); }
    else { draft = nuevo(); sheet.hidden = true; velo.hidden = true; buscaModo = 'form'; abrirBusca(); buscaIn.placeholder = 'Busca el sitio que quieres marcar…'; }
  };
};
async function marcarAqui(nuevo) {
  toast('Buscando tu ubicación…');
  try { const p = await gps(); Object.assign(nuevo, { lat: p.lat, lng: p.lng, acc: p.acc }); map.flyTo([p.lat, p.lng], Math.max(map.getZoom(), 16), { duration: .6 }); }
  catch (e) { const c = map.getCenter(); Object.assign(nuevo, { lat: c.lat, lng: c.lng, aprox: true }); toast(e.message + '. Coloca el punto en el mapa.'); }
  formulario(nuevo);
};

function formulario(it) {
  draft = it;
  const esNuevo = !items.some(i => i.id === it.id);
  abrir(`${cab(esNuevo ? 'Nuevo sitio' : 'Editar sitio')}
    <form id="fSitio" autocomplete="off" class="animate-aparecer">
      <label class="etiqueta !mt-1" for="fNombre">Nombre</label>
      <input class="campo" id="fNombre" required maxlength="120" placeholder="Ej.: Curvas de Alájar a Fuenteheridos" value="${esc(it.nombre)}">
      <label class="etiqueta">Estado</label>
      <div class="grid grid-cols-3 gap-2" id="fEst">${Object.entries(ESTADOS).map(([k, e]) => `
        <button type="button" data-e="${k}" aria-pressed="${it.estado === k}" style="--c:${e.c}"
          class="flex flex-col items-center gap-1 py-2.5 rounded-xl border border-arena-300/15 bg-cuero-950/50 font-semibold text-sm transition active:scale-95 aria-pressed:border-[color:var(--c)] aria-pressed:bg-cuero-700 aria-pressed:shadow-[0_0_0_1px_var(--c)]">
          <span class="grid place-items-center w-8 h-8 rounded-full text-cuero-950" style="background:${e.c}">${svg(k, 'w-4 h-4')}</span>${e.n}</button>`).join('')}</div>
      <label class="etiqueta">Qué es</label>
      <div class="grid grid-cols-3 sm:grid-cols-5 gap-2" id="fCat">${Object.entries(CATS).map(([k, n]) => `
        <button type="button" data-k="${k}" aria-pressed="${it.categoria === k}"
          class="flex flex-col items-center justify-center gap-1 min-h-[72px] p-1.5 rounded-xl border border-arena-300/15 bg-cuero-950/50 text-[12.5px] leading-tight font-semibold text-center transition active:scale-95 aria-pressed:bg-oxido-500 aria-pressed:border-oxido-400 aria-pressed:text-white">
          ${svg(k, 'w-6 h-6')}<span>${n}</span></button>`).join('')}</div>
      <label class="etiqueta">Valoración</label>
      <div class="flex gap-1" id="fVal">${[1, 2, 3, 4, 5].map(k => `<button type="button" data-v="${k}" class="w-11 h-11 grid place-items-center rounded-xl active:scale-90 transition" aria-label="${k} estrellas"></button>`).join('')}</div>
      <label class="etiqueta">Estado del asfalto <span class="normal-case tracking-normal text-arena-400">(si es carretera)</span></label>
      <div class="flex flex-wrap gap-2" id="fAsf">${Object.entries(ASFALTO).map(([k, n]) => `<button type="button" data-f="${k}" aria-pressed="${it.asfalto === k}"
        class="px-3 min-h-[44px] rounded-full border border-arena-300/20 bg-cuero-950/50 text-sm font-semibold transition aria-pressed:bg-oro-500 aria-pressed:text-cuero-950 aria-pressed:border-oro-400">${n}</button>`).join('')}</div>
      <label class="etiqueta">Ubicación</label>
      <p class="text-sm text-arena-300 mb-2" id="fLoc"></p>
      <div class="flex flex-wrap gap-2">
        ${it.lat != null && !it.aprox ? `<button type="button" class="btn-sec" id="fCambiar">Cambiar ubicación</button>` : ''}
        <button type="button" class="btn-sec" id="fGps" ${it.lat != null && !it.aprox ? 'hidden' : ''}>${svg('mirador', 'w-4 h-4')}Mi GPS</button>
        <button type="button" class="btn-sec" id="fPick" ${it.lat != null && !it.aprox ? 'hidden' : ''}>Tocar en el mapa</button>
        <button type="button" class="btn-sec" id="fBusca" ${it.lat != null && !it.aprox ? 'hidden' : ''}><svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>Buscar el lugar</button>
        ${it.trazado && it.trazado.length > 1 ? `<button type="button" class="btn-sec" id="fAjus">${svg('carretera', 'w-4 h-4')}Ajustar a la carretera</button>` : ''}
      </div>
      <label class="etiqueta" for="fDesc">Descripción</label>
      <textarea class="campo min-h-[120px] resize-y" id="fDesc" maxlength="4000" placeholder="Qué tiene de bueno, cómo está el asfalto, dónde parar a comer…">${esc(it.descripcion)}</textarea>
      <label class="etiqueta">Fotos</label>
      <div class="flex flex-wrap gap-2" id="fFotos"></div>
      <label class="etiqueta" for="fAutor">Quién lo marca</label>
      <input class="campo" id="fAutor" maxlength="40" placeholder="Tu nombre" value="${esc(it.autor)}">
      <button class="btn-main w-full mt-7 !min-h-[58px] text-lg font-tit uppercase tracking-wider" type="submit">Guardar sitio</button>
    </form>`);
  pintarLoc(); pintarFotos();
  const pintaVal = () => $('#fVal').querySelectorAll('[data-v]').forEach(b => { b.innerHTML = estrellas(+b.dataset.v <= (draft.valoracion || 0) ? 1 : 0, 'w-7 h-7').split('</svg>')[0] + '</svg>'; });
  pintaVal();
  $('#fVal').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; draft.valoracion = draft.valoracion === +b.dataset.v ? null : +b.dataset.v; pintaVal(); };
  $('#fAsf').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; draft.asfalto = draft.asfalto === b.dataset.f ? null : b.dataset.f; $('#fAsf').querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x.dataset.f === draft.asfalto)); };
  $('#fEst').onclick = e => { const b = e.target.closest('[data-e]'); if (!b) return; draft.estado = b.dataset.e; $('#fEst').querySelectorAll('[data-e]').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  $('#fCat').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; draft.categoria = b.dataset.k; $('#fCat').querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  $('#fGps').onclick = async () => { try { const p = await gps(); Object.assign(draft, { lat: p.lat, lng: p.lng, acc: p.acc, aprox: false, tocado: false, buscado: null }); pintarLoc(); map.flyTo([p.lat, p.lng]); } catch (e) { toast(e.message); } };
  $('#fPick').onclick = () => { leerForm(); empezarPick('punto'); };
  if ($('#fCambiar')) $('#fCambiar').onclick = e => { e.currentTarget.remove(); $('#fGps').hidden = $('#fPick').hidden = $('#fBusca').hidden = false; };
  $('#fBusca').onclick = () => { leerForm(); sheet.hidden = true; velo.hidden = true; buscaModo = 'form'; abrirBusca(); buscaIn.placeholder = 'Busca el sitio que quieres marcar…'; };

  const fa = $('#fAjus');
  if (fa) fa.onclick = async () => {
    fa.disabled = true; fa.textContent = 'Ajustando…';
    try { draft.trazado = await ajustarACarretera(draft.trazado, (n, t) => t > 1 && (fa.textContent = `Ajustando… ${n}/${t}`)); draft._tramos = null; pintarLoc();
      if (draftLine) draftLine.remove(); draftLine = L.polyline(draft.trazado, { color: '#e2683c', weight: 5, dashArray: '12 8' }).addTo(map); setTimeout(() => { draftLine && draftLine.remove(); draftLine = null; }, 6000);
      fa.textContent = 'Ajustada ✓'; toast(`Ruta ajustada: ${fmtKm(kmTraza(draft.trazado))} km por carretera. Guarda para conservarla.`); }
    catch (e) { fa.disabled = false; fa.textContent = 'Ajustar a la carretera'; toast('No se pudo ajustar: ' + e.message); }
  };
  $('#fSitio').onsubmit = async e => {
    e.preventDefault(); leerForm();
    if (!draft.nombre.trim()) return toast('Ponle un nombre');
    const ahora = new Date().toISOString();
    const nuevo = {
      id: draft.id, nombre: draft.nombre.trim(), categoria: draft.categoria, estado: draft.estado, descripcion: draft.descripcion.trim(),
      lat: draft.lat, lng: draft.lng, trazado: draft.trazado && draft.trazado.length > 1 ? draft.trazado : null,
      fotos: draft.fotos, autor: draft.autor.trim(), creado: draft.creado || ahora, visitado: draft.estado === 'visitado' ? (draft.visitado || ahora) : null,
      valoracion: draft.valoracion || null, asfalto: draft.asfalto || null, comentarios: draft.comentarios || []
    };
    store.set('autor', nuevo.autor);
    const btn = sheet.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Guardando…';
    if (esNuevo) recienId = nuevo.id;
    if (await guardar(nuevo, esNuevo ? 'Sitio marcado en el mapa' : 'Cambios guardados')) { draft = null; cerrar(); }
    else { btn.disabled = false; btn.textContent = 'Guardar sitio'; }
  };
}
function leerForm() {
  if (!draft || !$('#fNombre')) return;
  draft.nombre = $('#fNombre').value; draft.descripcion = $('#fDesc').value; draft.autor = $('#fAutor').value;
}
function pintarLoc() {
  const l = $('#fLoc'); if (!l) return;
  l.textContent = draft.lat == null ? 'Sin ubicación todavía.' :
    (draft.tocado ? 'En el punto que has tocado del mapa: ' : draft.buscado ? `En «${draft.buscado}»: ` : '') + `${draft.lat.toFixed(5)}, ${draft.lng.toFixed(5)}` + (draft.aprox ? ' (aproximada: centro del mapa, ajústala)' : draft.acc ? ` (precisión ±${Math.round(draft.acc)} m)` : '') +
    (draft.trazado && draft.trazado.length > 1 ? ` · trazado de ${draft.trazado.length} puntos` : '');
}
function pintarFotos() {
  const c = $('#fFotos'); if (!c) return;
  c.innerHTML = draft.fotos.map((f, i) => `<div class="relative w-[88px] h-[88px] rounded-xl overflow-hidden border border-arena-300/20 animate-aparecer">
      <img src="${esc(src(f))}" alt="" class="w-full h-full object-cover">
      <button type="button" data-i="${i}" aria-label="Quitar foto" class="absolute top-1 right-1 w-8 h-8 rounded-full bg-black/70 text-white font-bold">×</button></div>`).join('') +
    `<label class="w-[88px] h-[88px] rounded-xl border-2 border-dashed border-arena-300/40 grid place-items-center text-center text-xs font-semibold text-arena-300 cursor-pointer hover:border-oro-400 transition">
      <span>${svg('foto', 'w-6 h-6 mx-auto mb-1')}Añadir</span><input type="file" accept="image/*" multiple id="fFile" class="hidden"></label>`;
  c.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { draft.fotos.splice(+b.dataset.i, 1); pintarFotos(); });
  $('#fFile').onchange = async e => {
    const files = [...e.target.files]; if (!files.length) return;
    toast('Preparando fotos…');
    for (const f of files) { try { draft.fotos.push(await reducir(f)); } catch { toast('Una foto no se pudo leer'); } }
    pintarFotos();
  };
}
// Reduce la foto a 1280 px para que ocupe poco y suba rápido con poca cobertura.
function reducir(file, max = 1280) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url); res(cv.toDataURL('image/jpeg', .8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('foto')); };
    img.src = url;
  });
}

/* ---------- Tocar el mapa: colocar punto o dibujar trazado ---------- */
function empezarPick(modo) {
  cerrarPunto(); pick = modo; sheet.hidden = true; velo.hidden = true; $('#bAdd').hidden = true; $('#hint').hidden = false;
  if (modo === 'punto') {
    $('#hintTxt').textContent = 'Toca el mapa donde está el sitio.';
    $('#hintBtns').innerHTML = '<button class="btn-sec" data-h="ok">Cancelar</button>';
  } else {
    if (!draft.trazado) draft.trazado = [];
    if (!draft._tramos) { draft._tramos = draft.trazado.length > 1 ? [draft.trazado.slice()] : []; draft._ini = draft.trazado.length ? draft.trazado[0] : null; }
    $('#hintBtns').innerHTML = `<button class="btn-sec !px-3" data-h="carretera" aria-pressed="${porCarretera}">${porCarretera ? 'Por carretera' : 'Línea recta'}</button><button class="btn-sec !px-3" data-h="undo">Deshacer</button><button class="btn-sec !px-3" data-h="clear">Borrar</button><button class="btn-main" data-h="ok">Hecho</button>`;
    dibujarDraft();
  }
}
$('#hintBtns').addEventListener('click', e => {
  const a = e.target.closest('[data-h]')?.dataset.h; if (!a) return;
  if (a === 'carretera') { porCarretera = !porCarretera; store.set('porCarretera', porCarretera); e.target.closest('[data-h]').textContent = porCarretera ? 'Por carretera' : 'Línea recta';
    e.target.closest('[data-h]').setAttribute('aria-pressed', porCarretera); toast(porCarretera ? 'Los puntos se unen siguiendo la carretera' : 'Los puntos se unen en línea recta'); return; }
  colaTraza = colaTraza.then(() => {
    if (a === 'undo') { if (draft._tramos.length) draft._tramos.pop(); else draft._ini = null; }
    else if (a === 'clear') { draft._tramos = []; draft._ini = null; }
    else if (pick === 'punto' && draft && draft.lat == null) { pick = null; $('#hint').hidden = true; $('#bAdd').hidden = false; draft = null; return; }
    else return terminarPick();
    unirTramos(); dibujarDraft();
  });
});
function unirTramos() {
  const t = draft._ini ? [draft._ini] : [];
  for (const tr of draft._tramos) for (const p of tr) { const u = t[t.length - 1]; if (!u || u[0] !== p[0] || u[1] !== p[1]) t.push(p); }
  draft.trazado = t;
}
// Une dos puntos siguiendo la carretera (OSRM, servicio gratuito y sin cuenta). Si falla, línea recta.
let porCarretera = store.get('porCarretera', true), colaTraza = Promise.resolve(), ultimaOsrm = 0;
const r6 = c => [+c[1].toFixed(6), +c[0].toFixed(6)];
async function osrm(url) {
  const espera = 1100 - (Date.now() - ultimaOsrm); if (espera > 0) await new Promise(r => setTimeout(r, espera));
  ultimaOsrm = Date.now();
  const r = await fetch('https://router.project-osrm.org' + url, { signal: AbortSignal.timeout(12000) });
  const j = await r.json(); if (j.code !== 'Ok') throw new Error(j.message || j.code); return j;
}
async function tramoCarretera(a, b) {
  const j = await osrm(`/route/v1/driving/${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson`);
  return simplificar([a, ...j.routes[0].geometry.coordinates.map(r6), b], .00002);
}
// Ajusta un trazado grabado o importado a las carreteras con OSRM «match»: toma un punto cada ~300 m
// y los manda de 10 en 10 (límite del servidor gratuito, 1 consulta por segundo). Un trozo que no cuadra se deja tal cual.
async function ajustarACarretera(pts, aviso) {
  const base = simplificar(pts, .00005);
  if (base.length < 2) return pts;
  const paso = [base[0]];
  for (let i = 1; i < base.length - 1; i++) { const u = paso[paso.length - 1]; if (distKm({ lat: u[0], lng: u[1] }, { lat: base[i][0], lng: base[i][1] }) > .3) paso.push(base[i]); }
  paso.push(base[base.length - 1]);
  const out = [], N = 10, trozos = Math.max(1, Math.ceil((paso.length - 1) / (N - 1)));
  const meter = l => { for (const p of l) { const u = out[out.length - 1]; if (!u || u[0] !== p[0] || u[1] !== p[1]) out.push(p); } };
  let buenos = 0;
  for (let i = 0, n = 0; i < paso.length - 1; i += N - 1, n++) {
    const c = paso.slice(i, i + N);
    aviso && aviso(n + 1, trozos);
    try {
      const j = await osrm(`/match/v1/driving/${c.map(p => p[1].toFixed(6) + ',' + p[0].toFixed(6)).join(';')}?overview=full&geometries=geojson&tidy=true&gaps=ignore&radiuses=${c.map(() => 40).join(';')}`);
      for (const m of j.matchings) meter(m.geometry.coordinates.map(r6));
      buenos++;
    } catch (e) { if (!navigator.onLine || /fetch|abort|time/i.test(e.message)) throw e; meter(c); }
  }
  if (!buenos || out.length < 2) throw new Error('no se encontró la carretera');
  return simplificar(out, .00002);
}
function terminarPick() {
  pick = null; $('#hint').hidden = true; $('#bAdd').hidden = false;
  if (draftLine) { draftLine.remove(); draftLine = null; }
  formulario(draft);
}
function dibujarDraft() {
  if (draftLine) draftLine.remove();
  draftLine = L.polyline(draft.trazado, { color: '#e2683c', weight: 5, dashArray: '12 8' }).addTo(map);
  $('#hintTxt').textContent = draft.trazado.length > 1 ? `Trazado: ${fmtKm(kmTraza(draft.trazado))} km. Toca donde sigue la ruta o pulsa Hecho.` : draft.trazado.length ? 'Ahora toca el siguiente punto de la ruta.' : 'Toca el mapa donde empieza la ruta.';
}
/* ---------- Tocar el mapa: cajón con el punto ---------- */
let puntoMarca = null, puntoLL = null, puntoT = null, puntoGeo = 0;
const puntoBox = $('#punto');
function cerrarPunto() {
  clearTimeout(puntoT);
  if (puntoMarca) { puntoMarca.remove(); puntoMarca = null; }
  if (!puntoBox.hidden && !puntoBox.dataset.saliendo) {
    puntoBox.dataset.saliendo = 1; puntoBox.classList.remove('animate-subir');
    puntoBox.style.transition = SALIDA; requestAnimationFrame(() => puntoBox.style.transform = 'translateY(105%)');
    setTimeout(() => { if (!puntoBox.dataset.saliendo) return; delete puntoBox.dataset.saliendo; puntoBox.hidden = true; puntoBox.style.transition = puntoBox.style.transform = ''; $('#bAdd').hidden = !!pick; }, 300);
  }
  puntoLL = null;
}
let puntoInfo = null;
function abrirPunto(ll, info) {
  puntoLL = ll; puntoInfo = info || null;
  if (puntoMarca) puntoMarca.remove();
  puntoMarca = L.marker(ll, { interactive: false, keyboard: false, icon: L.divIcon({ className: 'punto-marca', iconSize: [34, 44], iconAnchor: [17, 42],
    html: '<div><svg viewBox="0 0 34 44"><path d="M17 43C17 43 3 26.5 3 16a14 14 0 0 1 28 0c0 10.5-14 27-14 27z" fill="#c2532a" stroke="#f3e3c3" stroke-width="2.2"/><circle cx="17" cy="16" r="5.5" fill="#f3e3c3"/></svg></div>' }) }).addTo(map);
  const coord = `${ll.lat.toFixed(5)}, ${ll.lng.toFixed(5)}`, d = yo ? distKm(yo, ll) : null;
  $('#puntoTit').textContent = 'Punto del mapa'; $('#puntoLugar').textContent = '';
  $('#puntoSub').textContent = coord + (d != null ? ' · a ' + (d < 1 ? Math.round(d * 1000) + ' m' : d.toFixed(d < 10 ? 1 : 0).replace('.', ',') + ' km') + ' de ti' : '');
  $('#puntoIr').href = `https://www.google.com/maps/dir/?api=1&destination=${ll.lat.toFixed(6)},${ll.lng.toFixed(6)}`;
  const cerca = items.find(i => i.lat != null && distKm(i, ll) < 0.05);
  if (cerca) $('#puntoTit').textContent = 'Cerca de: ' + cerca.nombre;
  if (info) { $('#puntoTit').textContent = info.nombre; $('#puntoLugar').textContent = info.lugar || ''; }
  if (puntoBox.dataset.saliendo) { delete puntoBox.dataset.saliendo; puntoBox.style.transition = puntoBox.style.transform = ''; puntoBox.hidden = true; }
  if (puntoBox.hidden) { puntoBox.hidden = false; puntoBox.classList.remove('animate-subir'); void puntoBox.offsetWidth; puntoBox.classList.add('animate-subir'); }
  $('#bAdd').hidden = true;
  // Nombre del lugar (si hay cobertura)
  const n = ++puntoGeo;
  fetch(`https://photon.komoot.io/reverse?lat=${ll.lat.toFixed(5)}&lon=${ll.lng.toFixed(5)}&limit=1&lang=default`).then(r => r.json()).then(j => {
    const p = j.features?.[0]?.properties; if (!p || n !== puntoGeo || cerca || puntoInfo) return;
    const t = p.name || p.street || p.city || p.town || p.village; const lugar = [p.city || p.town || p.village || p.county, p.state].filter(x => x && x !== t).join(', ');
    if (t) { $('#puntoTit').textContent = t; $('#puntoLugar').textContent = lugar; }
  }).catch(() => {});
}
$('#puntoX').onclick = cerrarPunto;
// Como en Google Maps: los botones flotantes suben para no quedar tapados por el cajón o el aviso.
const empujar = () => {
  const h = Math.max(...['#punto', '#hint'].map(q => { const el = $(q); return el.hidden ? 0 : el.getBoundingClientRect().height + (q === '#hint' ? 16 : 0); }));
  document.documentElement.style.setProperty('--empuje', Math.max(0, h - 92) + 'px');
};
const roEmpuje = new ResizeObserver(empujar); roEmpuje.observe(puntoBox); roEmpuje.observe($('#hint'));
// La cabecera crece si el subtítulo ocupa dos líneas (iPhone 12/13 y otros móviles estrechos): tarjetas, capas y avisos se colocan según su altura real.
const cabecera = $('header');
new ResizeObserver(() => { if (cabecera.offsetHeight) document.documentElement.style.setProperty('--cab', cabecera.offsetHeight + 'px'); }).observe(cabecera);
$('#puntoMarcar').onclick = () => {
  if (!puntoLL) return;
  const t = $('#puntoTit').textContent, sug = t !== 'Punto del mapa' && !t.startsWith('Cerca de: ') ? t : '';
  const nuevo = { id: uid(), nombre: sug, categoria: puntoInfo?.cat && puntoInfo.cat !== 'otro' ? puntoInfo.cat : 'carretera', estado: 'porvisitar', descripcion: '', fotos: [], trazado: null, autor: store.get('autor', ''), lat: puntoLL.lat, lng: puntoLL.lng, aprox: false, tocado: !puntoInfo, buscado: puntoInfo?.nombre || null };
  cerrarPunto(); formulario(nuevo);
};
$('#puntoCopiar').onclick = async () => {
  if (!puntoLL) return; const c = `${puntoLL.lat.toFixed(6)}, ${puntoLL.lng.toFixed(6)}`;
  try { await navigator.clipboard.writeText(c); toast('Coordenadas copiadas'); } catch { toast(c); }
};
// Deslizar hacia abajo para cerrar
(() => { let y0 = null;
  puntoBox.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
  puntoBox.addEventListener('touchmove', e => { if (y0 == null) return; const dy = Math.max(0, e.touches[0].clientY - y0); puntoBox.style.transform = `translateY(${dy}px)`; }, { passive: true });
  puntoBox.addEventListener('touchend', e => { const dy = e.changedTouches[0].clientY - (y0 ?? 0); y0 = null; if (dy > 70) cerrarPunto(); else { puntoBox.style.transition = 'transform .2s'; puntoBox.style.transform = ''; setTimeout(() => puntoBox.style.transition = '', 200); } });
})();
map.on('dblclick zoomstart', e => { if (e.type === 'dblclick') clearTimeout(puntoT); });
map.on('click', e => {
  if (!pick) {
    if (!sheet.hidden || !buscaBox.hidden) return;
    clearTimeout(puntoT);
    if (!puntoBox.hidden) { cerrarPunto(); return; }  // como Google Maps: tocar fuera cierra
    puntoT = setTimeout(() => abrirPunto(e.latlng), 260);  // esperar por si es doble toque (zoom)
    return;
  }
  const { lat, lng } = e.latlng;
  if (pick === 'punto') { Object.assign(draft, { lat, lng, aprox: false, acc: null, tocado: false, buscado: null }); terminarPick(); }
  else {
    const p = [+lat.toFixed(6), +lng.toFixed(6)];
    colaTraza = colaTraza.then(async () => {
      if (pick !== 'trazado') return;
      if (!draft._ini) { draft._ini = p; if (draft.aprox || draft.lat == null) Object.assign(draft, { lat, lng, aprox: false }); }
      else {
        const a = draft.trazado[draft.trazado.length - 1] || draft._ini; let tr = [a, p];
        if (porCarretera) { $('#hintTxt').textContent = 'Buscando la carretera…';
          try { tr = await tramoCarretera(a, p); } catch { toast('Sin conexión con el servicio de rutas: tramo en línea recta'); } }
        draft._tramos.push(tr);
      }
      unirTramos(); dibujarDraft();
    });
  }
});

/* ---------- Lista ---------- */
$('#bList').onclick = () => {
  abrir(`${cab('Tus sitios')}
    <div class="grid grid-cols-2 gap-2 mb-3"><button class="btn-sec" id="lPlan">${svg('porvisitar', 'w-4 h-4')}Planificar salida</button><button class="btn-sec" id="lDiario">${svg('ruta', 'w-4 h-4')}Diario de rutas</button></div>
    <input class="campo mb-2" id="q" type="search" placeholder="Buscar por nombre o descripción" aria-label="Buscar">
    <div id="lista"></div>`);
  const pintarLista = () => {
    const q = $('#q').value.trim().toLowerCase();
    const l = items.filter(i => visible(i) && (!q || (i.nombre + ' ' + i.descripcion + ' ' + CATS[i.categoria]).toLowerCase().includes(q)));
    l.sort(yo ? (a, b) => distKm(yo, a) - distKm(yo, b) : (a, b) => (b.creado || '').localeCompare(a.creado || ''));
    $('#lista').innerHTML = l.length ? l.map((i, n) => `<button class="w-full flex items-center gap-3 py-3 border-b border-arena-300/10 text-left active:bg-cuero-800 rounded-lg animate-aparecer" style="animation-delay:${Math.min(n, 12) * 30}ms" data-id="${esc(i.id)}">
        ${medalla(i.categoria, i.estado, 'w-11 h-11')}
        <span class="flex-1"><strong class="block text-[17px] leading-tight font-semibold break-words">${esc(i.nombre)}</strong>
        <small class="text-arena-400 text-sm">${CATS[i.categoria]} · ${ESTADOS[i.estado].n}${distTxt(i) ? ' · ' + distTxt(i) : ''}</small></span>${i.valoracion ? `<span class="flex shrink-0">${estrellas(i.valoracion, 'w-3.5 h-3.5')}</span>` : ''}</button>`).join('')
      : `<p class="text-center text-arena-400 py-10">${items.length ? 'Nada coincide con la búsqueda o los filtros.' : 'Todavía no hay sitios. Pulsa «Marcar sitio aquí» cuando pares.'}</p>`;
  };
  $('#q').oninput = pintarLista; pintarLista();
  $('#lPlan').onclick = planificar; $('#lDiario').onclick = diario;
  $('#lista').onclick = e => { const b = e.target.closest('[data-id]'); if (b) verSitio(b.dataset.id); };
  if (!yo) gps().then(pintarLista).catch(() => {});
};

/* ---------- Ajustes ---------- */
$('#bMenu').onclick = () => {
  const caja = (t, body) => `<div class="rounded-2xl bg-cuero-800 border border-arena-300/10 p-4 mt-3"><h3 class="font-tit font-bold text-lg uppercase tracking-wide text-oro-400">${t}</h3>${body}</div>`;
  abrir(`${cab('Ajustes')}
    ${caja(SHARED ? 'Compartido y privado' : 'Solo en este teléfono', `<p class="text-sm text-arena-200 mt-1">${SHARED ? 'Los sitios se guardan en la nube y solo los veis quienes tenéis contraseña.' : 'Los sitios se guardan solo en este teléfono. Para pasarlos sin nube, exporta una copia y envíala por WhatsApp; el otro la importa.'}</p>
      ${SHARED ? '<button class="btn-sec mt-3" id="sOut">Cerrar sesión</button>' : ''}`)}
    ${caja('Copia de seguridad', `<p class="text-sm text-arena-200 mt-1">${items.length} ${items.length === 1 ? 'sitio guardado' : 'sitios guardados'}.</p>
      <div class="flex flex-wrap gap-2 mt-3"><button class="btn-sec" id="sExp">Exportar copia</button><label class="btn-sec cursor-pointer">Importar copia<input type="file" accept=".json,application/json" id="sImp" class="hidden"></label></div>`)}
    ${SHARED ? caja('Traer sitios de antes', '<p class="text-sm text-arena-200 mt-1">Si guardaste sitios en este teléfono antes de activar la nube, súbelos aquí.</p><button class="btn-sec mt-3" id="sMig">Subir sitios del teléfono</button>') : ''}
    ${caja('Rutas GPX', '<p class="text-sm text-arena-200 mt-1">Importa rutas o puntos de Wikiloc, OsmAnd, Google My Maps o el GPS de la moto.</p><label class="btn-sec mt-3 cursor-pointer">Importar archivo GPX<input type="file" accept=".gpx,application/gpx+xml,application/xml,text/xml" id="sGpx" class="hidden"></label>')}
    <button class="btn-sec w-full mt-3" id="sGuia">Ver cómo funciona</button>
    ${NATIVO ? '' : caja('App de Android', '<p class="text-sm text-arena-200 mt-1">Con la app, las rutas se siguen grabando con la pantalla apagada. Descarga el archivo en el móvil, ábrelo y acepta instalar «apps de origen desconocido».</p><a class="btn-main mt-3" href="https://github.com/FranciscoLago/TitoSitio/releases/download/android/TitoSitio.apk">Descargar app (APK)</a>')}
    ${caja('Añadir a la pantalla de inicio', '<p class="text-sm text-arena-200 mt-1">En Android: menú ⋮ del navegador y «Añadir a pantalla de inicio». En iPhone: botón Compartir y «Añadir a pantalla de inicio». Se abrirá como una app.</p>')}
    <p class="text-xs text-arena-400 mt-4">Mapas de OpenStreetMap, OpenTopoMap y Esri. Cambia el estilo con el botón de capas.</p>`);
  $('#sGuia').onclick = guia;
  $('#sGpx').onchange = e => { const f = e.target.files[0]; if (f) importarGpx(f); };
  $('#sExp').onclick = () => {
    const blob = new Blob([JSON.stringify({ app: 'titositio', version: 2, exportado: new Date().toISOString(), sitios: items }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'titositio-' + new Date().toLocaleDateString('sv-SE') + '.json'; document.body.append(a); a.click(); a.remove();
  };
  $('#sImp').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text()); const lista = Array.isArray(data) ? data : data.sitios;
      if (!Array.isArray(lista)) throw new Error('archivo no válido');
      let n = 0;
      for (const raw of lista) {
        if (!raw || !raw.id || typeof raw.nombre !== 'string') continue;
        const it = normalizar(raw), ya = items.find(i => i.id === it.id);
        if (ya && (ya.actualizado || '') >= (it.actualizado || '')) continue;
        await DB.save(it); items = items.filter(i => i.id !== it.id).concat(it); n++;
      }
      pintar(); cerrar(); toast(n ? `Importados ${n} sitios` : 'No había sitios nuevos');
    } catch (err) { toast('No se pudo importar: ' + err.message); }
  };
  if (SHARED) {
    $('#sOut').onclick = async () => { await Remote.logout(); location.reload(); };
    $('#sMig').onclick = async () => {
      try {
        let n = 0;
        for (const it of await Local.list()) { if (items.some(i => i.id === it.id)) continue; await Remote.save(it); items.push(it); n++; }
        pintar(); toast(n ? `Subidos ${n} sitios` : 'No había sitios nuevos en el teléfono');
      } catch (err) { toast('Error al subir: ' + err.message); }
    };
  }
};


/* ---------- Compartir o descargar un archivo (GPX) ---------- */
const PLUG = n => NATIVO ? (CAP.registerPlugin ? CAP.registerPlugin(n) : CAP.Plugins[n]) : null;
async function compartirArchivo(nombre, texto, mime = 'application/gpx+xml') {
  const FS = PLUG('Filesystem'), SH = PLUG('Share');
  if (FS && SH) {
    try {
      const { uri } = await FS.writeFile({ path: nombre, data: texto, directory: 'CACHE', encoding: 'utf8' });
      await SH.share({ title: nombre, files: [uri], dialogTitle: 'Enviar ruta' });
      return;
    } catch (e) { if (/cancel/i.test(e.message)) return; console.warn(e); }
  }
  const file = new File([texto], nombre, { type: mime });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: nombre }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = nombre; document.body.append(a); a.click(); a.remove();
  toast(NATIVO ? 'Actualiza la app de Android para poder enviar archivos' : 'Archivo descargado');
}

/* ---------- GPX: exportar ---------- */
const xml = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
const nombreArchivo = n => (n || 'ruta').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 50) + '.gpx';
function gpx(nombre, { wpts = [], trk = null, rte = null }) {
  const pt = (tag, p, extra = '') => `<${tag} lat="${(+p[0]).toFixed(6)}" lon="${(+p[1]).toFixed(6)}">${extra}</${tag}>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Tito Sitio" xmlns="http://www.topografix.com/GPX/1/1">
<metadata><name>${xml(nombre)}</name><time>${new Date().toISOString()}</time></metadata>
${wpts.map(w => pt('wpt', [w.lat, w.lng], `<name>${xml(w.nombre)}</name>${w.desc ? `<desc>${xml(w.desc)}</desc>` : ''}`)).join('\n')}
${rte ? `<rte><name>${xml(nombre)}</name>\n${rte.map(w => pt('rtept', [w.lat, w.lng], `<name>${xml(w.nombre)}</name>`)).join('\n')}\n</rte>` : ''}
${trk ? `<trk><name>${xml(nombre)}</name><trkseg>\n${trk.map(p => pt('trkpt', p)).join('\n')}\n</trkseg></trk>` : ''}
</gpx>`;
}
function exportarSitio(it) {
  const desc = [CATS[it.categoria], ESTADOS[it.estado].n, it.descripcion].filter(Boolean).join(' · ');
  const tieneTraza = it.trazado && it.trazado.length > 1;
  compartirArchivo(nombreArchivo(it.nombre), gpx(it.nombre, { wpts: tieneTraza ? [] : [{ lat: it.lat, lng: it.lng, nombre: it.nombre, desc }], trk: tieneTraza ? it.trazado : null }));
}
const kmTraza = t => { let k = 0; for (let i = 1; i < (t || []).length; i++) k += distKm({ lat: t[i - 1][0], lng: t[i - 1][1] }, { lat: t[i][0], lng: t[i][1] }); return k; };

/* ---------- GPX: importar (Wikiloc, OsmAnd, GPS de la moto) ---------- */
async function importarGpx(file) {
  try {
    const doc = new DOMParser().parseFromString(await file.text(), 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('el archivo no es un GPX válido');
    const num = (el, a) => parseFloat(el.getAttribute(a));
    let traza = [...doc.querySelectorAll('trkpt, rtept')].map(p => [num(p, 'lat'), num(p, 'lon')]).filter(p => !isNaN(p[0]) && !isNaN(p[1]));
    const nombre = (doc.querySelector('trk > name, rte > name, metadata > name')?.textContent || file.name.replace(/\.gpx$/i, '')).trim();
    const wpts = [...doc.querySelectorAll('wpt')].map(w => ({ lat: num(w, 'lat'), lng: num(w, 'lon'), nombre: (w.querySelector('name')?.textContent || 'Punto').trim(), desc: (w.querySelector('desc')?.textContent || '').trim() }));
    if (traza.length > 1) {
      const km = kmTraza(traza); traza = simplificar(traza.map(p => [+p[0].toFixed(6), +p[1].toFixed(6)]), .00008);
      cerrar();
      formulario({ id: uid(), nombre, categoria: 'ruta', estado: 'porvisitar', descripcion: `Ruta importada de ${file.name} (${fmtKm(km)} km).`, fotos: [], trazado: traza,
        autor: store.get('autor', ''), lat: traza[0][0], lng: traza[0][1], comentarios: [] });
      map.fitBounds(L.latLngBounds(traza), { padding: [40, 40] });
      if (wpts.length) toast(`La ruta tiene ${wpts.length} puntos marcados: guárdala y vuelve a importar si los quieres como sitios`);
      return;
    }
    if (!wpts.length) throw new Error('no tiene ni ruta ni puntos');
    let n = 0;
    for (const w of wpts) {
      const it = normalizar({ id: uid(), nombre: w.nombre, categoria: 'otro', estado: 'porvisitar', descripcion: w.desc, lat: w.lat, lng: w.lng, fotos: [], trazado: null,
        autor: store.get('autor', ''), creado: new Date().toISOString(), actualizado: new Date().toISOString() });
      await DB.save(it); items.push(it); n++;
    }
    pintar(); cerrar(); toast(`Importados ${n} sitios por visitar`);
    map.fitBounds(L.latLngBounds(wpts.map(w => [w.lat, w.lng])), { padding: [40, 40], maxZoom: 14 });
  } catch (e) { toast('No se pudo importar: ' + e.message); }
}

/* ---------- Planificar salida ---------- */
let plan = store.get('plan', []);
function planificar() {
  const cand = items.filter(i => i.lat != null);
  const pinta = () => {
    plan = plan.filter(id => cand.some(i => i.id === id)); store.set('plan', plan);
    const ord = [...plan.map(id => cand.find(i => i.id === id)), ...cand.filter(i => !plan.includes(i.id)).sort((a, b) =>
      (a.estado === 'porvisitar' ? 0 : 1) - (b.estado === 'porvisitar' ? 0 : 1) || (yo ? distKm(yo, a) - distKm(yo, b) : 0))];
    $('#plLista').innerHTML = ord.map(i => { const n = plan.indexOf(i.id);
      return `<button class="w-full flex items-center gap-3 py-2.5 border-b border-arena-300/10 text-left" data-p="${esc(i.id)}">
        <span class="w-8 h-8 shrink-0 grid place-items-center rounded-full font-tit font-bold ${n >= 0 ? 'bg-oxido-500 text-white' : 'border border-arena-300/30 text-arena-400'}">${n >= 0 ? n + 1 : '+'}</span>
        ${medalla(i.categoria, i.estado, 'w-9 h-9')}
        <span class="flex-1"><b class="block leading-tight break-words">${esc(i.nombre)}</b><small class="text-arena-400">${ESTADOS[i.estado].n}${distTxt(i) ? ' · ' + distTxt(i) : ''}</small></span></button>`; }).join('')
      || '<p class="text-arena-400 py-6 text-center">Aún no hay sitios para planificar.</p>';
    const sel = plan.map(id => cand.find(i => i.id === id));
    let km = 0; for (let k = 1; k < sel.length; k++) km += distKm(sel[k - 1], sel[k]);
    $('#plRes').textContent = sel.length > 1 ? `${sel.length} paradas · unos ${fmtKm(km * 1.3)} km por carretera` : sel.length ? '1 parada. Añade otra para calcular los km.' : 'Toca los sitios en el orden en que quieres visitarlos.';
    sheet.querySelectorAll('[data-pl]').forEach(b => b.disabled = !sel.length);
    if (planLinea) planLinea.remove();
    planLinea = sel.length > 1 ? L.polyline(sel.map(i => [i.lat, i.lng]), { color: '#e8b65a', weight: 4, dashArray: '2 10', lineCap: 'round' }).addTo(map) : null;
  };
  abrir(`${cab('Planificar salida')}
    <p class="text-arena-300 text-sm" id="plRes"></p>
    <div class="grid grid-cols-2 gap-2 mt-3">
      <button class="btn-main col-span-2" data-pl="maps">${svg('carretera')}Abrir en Google Maps</button>
      <button class="btn-sec" data-pl="ordenar">Ordenar por cercanía</button>
      <button class="btn-sec" data-pl="gpx">Enviar GPX</button>
      <button class="btn-sec col-span-2" data-pl="vaciar">Empezar de cero</button>
    </div>
    <div id="plLista" class="mt-3"></div>`);
  pinta();
  sheet.onclick = e => {
    const p = e.target.closest('[data-p]')?.dataset.p, a = e.target.closest('[data-pl]')?.dataset.pl;
    if (p) { plan = plan.includes(p) ? plan.filter(x => x !== p) : [...plan, p]; pinta(); return; }
    const sel = plan.map(id => cand.find(i => i.id === id));
    if (a === 'vaciar') { plan = []; pinta(); }
    else if (a === 'ordenar') {
      let actual = yo || sel[0]; const resto = [...sel], ord = [];
      while (resto.length) { resto.sort((x, y) => distKm(actual, x) - distKm(actual, y)); actual = resto.shift(); ord.push(actual); }
      plan = ord.map(i => i.id); pinta();
    } else if (a === 'maps') {
      if (sel.length > 10) toast('Google Maps solo admite 10 paradas: abro las 10 primeras');
      const s = sel.slice(0, 10), c = i => `${i.lat},${i.lng}`;
      const url = `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${c(s[s.length - 1])}` + (s.length > 1 ? '&waypoints=' + encodeURIComponent(s.slice(0, -1).map(c).join('|')) : '');
      window.open(url, '_blank');
    } else if (a === 'gpx') {
      const nombre = 'Salida ' + new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
      const pts = sel.map(i => ({ lat: i.lat, lng: i.lng, nombre: i.nombre, desc: CATS[i.categoria] }));
      compartirArchivo(nombreArchivo(nombre), gpx(nombre, { wpts: pts, rte: pts }));
    }
  };
}
let planLinea = null;

/* ---------- Diario de rutas ---------- */
function diario() {
  const rutas = items.filter(i => i.trazado && i.trazado.length > 1);
  const kmDe = i => kmTraza(i.trazado);
  const kmTot = rutas.reduce((s, i) => s + kmDe(i), 0);
  const kmCurvas = rutas.filter(i => ['carretera', 'ruta'].includes(i.categoria)).reduce((s, i) => s + kmDe(i), 0);
  const cuenta = f => items.filter(f).length;
  const vis = cuenta(i => i.estado === 'visitado'), fotos = items.reduce((s, i) => s + i.fotos.length, 0);
  // km por mes (últimos 6)
  const meses = [...Array(6)].map((_, k) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 5 + k); return { y: d.getFullYear(), m: d.getMonth(), n: d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', ''), km: 0 }; });
  rutas.forEach(i => { const d = new Date(i.visitado || i.creado); const m = meses.find(x => x.y === d.getFullYear() && x.m === d.getMonth()); if (m) m.km += kmDe(i); });
  const maxKm = Math.max(1, ...meses.map(m => m.km));
  const MED = [
    ['otro', 'Primer sitio', 'Marca tu primer sitio', items.length, 1],
    ['ruta', 'Primera ruta', 'Graba o importa una ruta', rutas.length, 1],
    ['visitado', 'Explorador', 'Visita 10 sitios', vis, 10],
    ['mirador', 'Ojo de halcón', 'Marca 5 miradores', cuenta(i => i.categoria === 'mirador'), 5],
    ['comida', 'Ventero', 'Marca 5 ventas o restaurantes', cuenta(i => i.categoria === 'comida'), 5],
    ['pueblo', 'Trotamundos', 'Visita 10 pueblos', cuenta(i => i.categoria === 'pueblo' && i.estado === 'visitado'), 10],
    ['carretera', 'Rey de las curvas', '100 km de carreteras y rutas', Math.floor(kmCurvas), 100],
    ['repetir', 'Clásicos', '5 sitios para repetir', cuenta(i => i.estado === 'repetir'), 5],
    ['foto', 'Fotógrafo', 'Sube 20 fotos', fotos, 20],
    ['naturaleza', 'Mil kilómetros', 'Graba 1.000 km', Math.floor(kmTot), 1000],
    ['otro', 'Cartógrafo', 'Marca 50 sitios', items.length, 50],
    ['monumento', 'Historiador', 'Visita 5 castillos o monumentos', cuenta(i => i.categoria === 'monumento' && i.estado === 'visitado'), 5]
  ];
  const dato = (n, t) => `<div class="rounded-2xl bg-cuero-800 border border-arena-300/10 p-3"><b class="block font-tit text-3xl text-oro-400 leading-none">${n}</b><span class="text-sm text-arena-300">${t}</span></div>`;
  abrir(`${cab('Diario de rutas')}
    <div class="grid grid-cols-2 gap-2">${dato(fmtKm(kmTot), 'km en rutas')}${dato(rutas.length, 'rutas guardadas')}${dato(items.length, 'sitios marcados')}${dato(vis, 'sitios visitados')}</div>
    <h3 class="etiqueta">Kilómetros por mes</h3>
    <div class="flex items-end gap-2 h-32 px-1">${meses.map(m => `<div class="flex-1 flex flex-col items-center justify-end h-full gap-1">
      <span class="text-[11px] text-arena-300">${m.km ? fmtKm(m.km) : ''}</span>
      <div class="w-full rounded-t-md bg-gradient-to-t from-oxido-600 to-oxido-400" style="height:${Math.max(3, m.km / maxKm * 100)}%"></div>
      <span class="text-xs text-arena-400 capitalize">${m.n}</span></div>`).join('')}</div>
    <h3 class="etiqueta">Medallas</h3>
    <div class="grid grid-cols-3 gap-2">${MED.map(([ic, t, d, v, meta]) => { const ok = v >= meta;
      return `<div class="rounded-2xl p-2.5 text-center border ${ok ? 'bg-cuero-700 border-oro-400/50' : 'bg-cuero-800/60 border-arena-300/10 opacity-60'}" title="${d}">
        <span class="mx-auto mb-1 w-11 h-11 grid place-items-center rounded-full ${ok ? 'bg-gradient-to-br from-oro-400 to-oxido-500 text-cuero-950' : 'bg-cuero-950 text-arena-400'}">${svg(ic, 'w-6 h-6')}</span>
        <b class="block text-[13px] leading-tight">${t}</b><small class="text-[11px] text-arena-400 leading-tight block mt-0.5">${ok ? d : `${Math.min(v, meta)}/${meta}`}</small></div>`; }).join('')}</div>`);
}

/* ---------- Estrellas, asfalto y comentarios ---------- */
const ASFALTO = { bueno: 'Asfalto bueno', regular: 'Regular', malo: 'Malo, con baches', tierra: 'Gravilla o tierra' };
const estrellas = (n, cls = 'w-5 h-5') => [1, 2, 3, 4, 5].map(k => `<svg viewBox="0 0 24 24" class="${cls} ${k <= (n || 0) ? 'text-oro-400' : 'text-arena-300/25'}" fill="currentColor"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>`).join('');
async function comentar(it, texto) {
  const autor = store.get('autor', '') || 'Anónimo';
  let base = it;
  if (SHARED && navigator.onLine) { try { base = (await Remote.get(it.id)) || it; } catch {} }
  const nuevo = { ...base, comentarios: [...(base.comentarios || []), { autor, texto, t: new Date().toISOString() }] };
  if (await guardar(nuevo, 'Comentario añadido')) verSitio(it.id);
}

/* ---------- Guía rápida ---------- */
function guia() {
  const paso = (ico, t, d) => `<li class="flex gap-3 items-start py-3 border-b border-arena-300/10"><span class="w-11 h-11 shrink-0 grid place-items-center rounded-full bg-cuero-700 text-oro-400">${ico}</span>
    <span><b class="block text-arena-50">${t}</b><span class="text-sm text-arena-300">${d}</span></span></li>`;
  const s = p => `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  abrir(`${cab('Cómo funciona')}
    <p class="text-arena-200">Tito Sitio es vuestro mapa para no olvidar ningún sitio bueno de las rutas en moto.</p>
    <ul class="mt-2">
      ${paso(s('<path d="M12 5v14M5 12h14"/>'), 'Marcar sitio aquí', 'Cuando pares, guarda el sitio donde estás: nombre, qué es, fotos y si está visitado, pendiente o para repetir.')}
      ${paso(s('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'), 'Lupa', 'Busca un pueblo («Archidona»), una carretera («A-461») o uno de vuestros sitios y el mapa vuela hasta ahí.')}
      ${paso(s('<path d="M3 11l18-8-8 18-2-8z"/>'), 'Seguirme', 'El mapa te sigue en directo mientras vas. Si lo mueves con el dedo, deja de seguirte.')}
      ${paso(s('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/>'), 'Grabar', 'Graba la ruta mientras conduces. Al terminar la guardas con nombre y fotos. En la web, deja la pantalla encendida; en la app de Android puedes bloquear el móvil.')}
      ${paso(s('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'), 'Lista', 'Todos vuestros sitios, del más cercano al más lejano.')}
      ${paso(s('<path d="M3 7l9-4 9 4-9 4z"/><path d="m3 12 9 4 9-4M3 17l9 4 9-4"/>'), 'Capas (arriba a la derecha)', 'Cambia entre el mapa del oeste, relieve, callejero o satélite.')}
      ${paso(svg('repetir'), 'Botones de colores de arriba', 'Muestran u ocultan los sitios por estado. «Tipos» filtra por miradores, ventas, gasolineras…')}
    </ul>
    <button class="btn-main w-full mt-5" data-a="cerrar">Entendido</button>`);
  store.set('guiaVista', true);
}

/* ---------- Entrada con contraseña ---------- */
function pantallaLogin(msg) {
  velo.onclick = null;
  abrir(`<div class="text-center pt-4 animate-aparecer">
      <p class="font-logo text-3xl text-arena-100">Tito Sitio</p>
      <p class="text-arena-300 mt-2">Solo para la cuadrilla. Entra con tu correo y contraseña.</p></div>
    <form id="fLogin" class="mt-2">
      <label class="etiqueta" for="lEmail">Correo</label><input class="campo" id="lEmail" type="email" autocomplete="username" required>
      <label class="etiqueta" for="lPass">Contraseña</label><input class="campo" id="lPass" type="password" autocomplete="current-password" required>
      ${msg ? `<p class="text-oxido-400 text-sm mt-3">${esc(msg)}</p>` : ''}
      <button class="btn-main w-full mt-6 !min-h-[56px] text-lg font-tit uppercase tracking-wider" type="submit">Entrar</button></form>`);
  sheet.querySelector('[data-a=cerrar]')?.remove();
  $('#fLogin').onsubmit = async e => {
    e.preventDefault();
    try { await Remote.login($('#lEmail').value.trim(), $('#lPass').value); velo.onclick = cerrar; cerrar(); await cargar(); }
    catch (err) { pantallaLogin('No se pudo entrar. Revisa el correo y la contraseña.'); }
  };
}

async function cargar() {
  try { items = await DB.list(); pintar(); }
  catch (e) { toast('No se pudieron cargar los sitios: ' + e.message); }
}

const T0 = performance.now();
function quitarIntro() {
  const el = $('#intro'); if (!el || el.dataset.saliendo) return;
  el.dataset.saliendo = 1;
  setTimeout(() => { el.classList.add('fuera'); setTimeout(() => el.remove(), 600); try { sessionStorage.setItem('introVista', '1'); } catch {} },
    Math.max(0, 1750 - (performance.now() - T0)));
}
setTimeout(quitarIntro, 4500);
(async () => {
  pintarChips();
  if (SHARED) {
    try { const ses = await Remote.init(); if (!ses) { quitarIntro(); return pantallaLogin(); } }
    catch { toast('No hay conexión con la nube'); return; }
  }
  if (SHARED) await Nube.contar().catch(() => {});
  await cargar();
  quitarIntro();
  if (rec) { empezarRec(true); toast('Seguimos grabando la ruta'); }
  else if (!store.get('guiaVista', false)) guia();
  if (SHARED) document.addEventListener('visibilitychange', () => { if (!document.hidden && !draft && sheet.hidden) cargar(); });
})();
}


/* ---------- Actualizarse sola ---------- */
// GitHub Pages y el móvil guardan copias viejas un rato. Al abrir la app o volver a ella, mira si hay versión nueva
// y, si no estás grabando ni rellenando nada, recarga; si estás ocupado, avisa con un aviso que se puede tocar.
(() => {
  const actual = +((document.querySelector('script[src*="app.js"]')?.src.match(/[?&]v=(\d+)/) || [])[1] || 0);
  let avisado = false;
  async function mirar() {
    try {
      const html = await (await fetch('index.html?_=' + Date.now(), { cache: 'no-store' })).text();
      const nueva = +((html.match(/app\.js\?v=(\d+)/) || [])[1] || 0);
      if (!actual || nueva <= actual) return;
      const ocupado = rec || pick || (!sheet.hidden && sheet.querySelector('#fSitio'));
      if (!ocupado) return location.reload();
      if (avisado) return; avisado = true;
      const t = $('#toast'); t.dataset.largo = 1; toast('Hay una versión nueva de Tito Sitio. Toca aquí para ponerla.');
      t.classList.remove('pointer-events-none'); t.onclick = () => location.reload();
    } catch {}
  }
  setTimeout(mirar, 4000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') mirar(); });
})();
