/* ===== MODO CARRERA 12.23 · ETAPA D · PACK DE IMÁGENES (opcional, armado por el usuario) =====
   El pack NO viene con el juego ni está en el repositorio. Es un .zip que arma el usuario:
     /clubes/<id-club>/1.jpg, 2.jpg ...   imágenes para las noticias de ese club
     /jugadores/<id-jugador>.png          caras de jugadores
     /manifest.json                       la lista (ver INFORME_ETAPA_D.md: formato exacto y ejemplo)
   Los ids salen de la lista que se exporta en Configuración › Pack de imágenes › Exportar lista.
   Al importar, cada imagen se recorta y se achica en el dispositivo (caras cuadradas de 256 px; noticias de 800 px de
   ancho; formato webp) y se guarda en IndexedDB. Con "Sincronizar con mi cuenta" también se sube a la cuenta (carpeta
   privada del usuario en Supabase Storage) y se baja en otro dispositivo.
   Uso: las noticias de un club con imágenes usan una al azar; la cara de un jugador aparece en su ficha, el plantel, el
   mercado, las estadísticas, los jugadores destacados y el resumen del partido (si no hay, el avatar genérico).
   "Cambiar foto" en la ficha carga una imagen desde el dispositivo (misma lógica de guardado). */
(function () {
'use strict';
const LS = window.localStorage, KSYNC = 'mc_pack_sync';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const L = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { atras: L('<path d="M15 5l-7 7 7 7"/>'), sube: L('<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>'), baja: L('<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>'), tacho: L('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'), foto: L('<rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/>') };
const slug = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const badge = (n, z) => { try { return window.clubBadge ? clubBadge(n, z) : '' } catch (e) { return '' } };

/* ---------- ids: clubes por nombre (slug) y jugadores con el id de la base (o el nombre, si no está) ---------- */
let idxJ = null;
function idsJugadores() { if (idxJ) return idxJ; idxJ = new Map(); try { const d = window.mcDB ? mcDB() : null; (d ? d.list : []).forEach(o => { const k = fold(o.name); if (!idxJ.has(k)) idxJ.set(k, o.id || slug(o.name)) }) } catch (e) { } return idxJ }
const idJugador = name => idsJugadores().get(fold(name)) || slug(name);
const idClub = name => slug(name);

/* ---------- IndexedDB ---------- */
let dbP = null;
function db() { if (dbP) return dbP; dbP = new Promise((ok, mal) => { if (!window.indexedDB) return mal(new Error('Este navegador no guarda imágenes (sin IndexedDB).'));
  const r = indexedDB.open('mc_pack', 1); r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('img')) d.createObjectStore('img') }; r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error) }); return dbP }
async function tx(modo, f) { const d = await db(); return new Promise((ok, mal) => { const t = d.transaction('img', modo), s = t.objectStore('img'); let res; Promise.resolve(f(s)).then(x => res = x); t.oncomplete = () => ok(res); t.onerror = () => mal(t.error); t.onabort = () => mal(t.error) }) }
const req = r => new Promise((ok, mal) => { r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error) });

/* ---------- memoria: urls listas para usar (se cargan al abrir) ---------- */
const CLUB = new Map(), CARA = new Map(); let listo = false, cargaP = null;
function limpiarUrls() { CLUB.forEach(l => l.forEach(x => URL.revokeObjectURL(x.u))); CARA.forEach(x => URL.revokeObjectURL(x.u)); CLUB.clear(); CARA.clear() }
async function cargar() {
  if (cargaP) return cargaP;
  cargaP = (async () => { try { const todo = await tx('readonly', s => Promise.all([req(s.getAllKeys()), req(s.getAll())]));
    limpiarUrls(); const [K, V] = todo || [[], []];
    K.forEach((k, i) => { const v = V[i]; if (!v || !v.b) return; const u = URL.createObjectURL(v.b);
      if (k.startsWith('c|')) { const id = k.split('|')[1]; if (!CLUB.has(id)) CLUB.set(id, []); CLUB.get(id).push({ k, u, n: v.n }) }
      else if (k.startsWith('j|') || k.startsWith('f|')) { const id = k.slice(2), prev = CARA.get(id); if (!prev || k.startsWith('f|')) { if (prev) URL.revokeObjectURL(prev.u); CARA.set(id, { k, u, n: v.n, propia: k.startsWith('f|') }) } else URL.revokeObjectURL(u) } });
    } catch (e) { } listo = true; publicar(); return true })().finally(() => { setTimeout(() => { cargaP = null }, 0) });
  return cargaP }
/* las caras se publican en el gancho de fotos que ya usa el juego (window.MC_FOTOS: nombre → imagen) */
function publicar() {
  const F = window.MC_FOTOS = window.MC_FOTOS || {}; Object.keys(F).forEach(k => { if (String(F[k]).startsWith('blob:')) delete F[k] }); Object.keys(Forig).forEach(k => { F[k] = Forig[k]; delete Forig[k] }); window.__mcFD = null; Object.keys(CLorig).forEach(k => { (window.MC_FOTOS_CLUB || {})[k] = CLorig[k]; delete CLorig[k] });
  if (!CARA.size) return; const names = new Map(); try { (mcDB().list || []).forEach(o => { const id = o.id || slug(o.name); if (CARA.has(id)) names.set(o.name, CARA.get(id).u) }) } catch (e) { }
  try { const c = career; (c && c.players || []).concat(c && c.reserva || [], c && c.academyPlayers || []).forEach(p => { const x = CARA.get(idJugador(p.name)); if (x) names.set(p.name, x.u) }) } catch (e) { }
  const CL = window.MC_FOTOS_CLUB = window.MC_FOTOS_CLUB || {}; names.forEach((u, n) => { if (F[n] && !String(F[n]).startsWith('blob:')) Forig[n] = F[n]; F[n] = u; if (CL[n]) { CLorig[n] = CL[n]; delete CL[n] } }); aplicarCaras(document) }
const CLorig = {}, Forig = {};   /* la cara del pack manda sobre la foto incluida para ese nombre (se restaura si se borra) */
function imagenClub(club, semilla) { const l = CLUB.get(idClub(club)); if (!l || !l.length) return null; return l[(semilla >>> 0) % l.length].u }
function cara(name) { const x = CARA.get(idJugador(name)); return x ? x.u : null }

/* ---------- imágenes: recorte y achique a webp ---------- */
async function bitmap(blob) { if (window.createImageBitmap) { try { return await createImageBitmap(blob) } catch (e) { } }
  return new Promise((ok, mal) => { const i = new Image(), u = URL.createObjectURL(blob); i.onload = () => { URL.revokeObjectURL(u); ok(i) }; i.onerror = () => { URL.revokeObjectURL(u); mal(new Error('Imagen inválida')) }; i.src = u }) }
async function achicar(blob, tipo) {
  const im = await bitmap(blob), w = im.width, h = im.height; if (!w || !h) throw new Error('Imagen vacía');
  let sx = 0, sy = 0, sw = w, sh = h, W, H;
  if (tipo === 'cara') { const m = Math.min(w, h); sx = (w - m) / 2; sy = h > w ? Math.max(0, (h - m) * 0.25) : 0; sw = sh = m; W = H = 256 }   /* cuadrada, algo arriba (la cara) */
  else { W = Math.min(800, w); H = Math.round(h * W / w); if (H > 600) { const nh = Math.round(600 * w / W); sy = (h - nh) / 2; sh = nh; H = 600 } }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, sx, sy, sw, sh, 0, 0, W, H);
  try { im.close && im.close() } catch (e) { }
  const b = await new Promise(ok => cv.toBlob(ok, 'image/webp', 0.84)); return b || await new Promise(ok => cv.toBlob(ok, 'image/png')) }

/* ---------- lector de .zip (sin librerías: guardado y deflate con DecompressionStream) ---------- */
async function leerZip(buf) {
  const v = new DataView(buf), u8 = new Uint8Array(buf); let e = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 70000); i--) if (v.getUint32(i, true) === 0x06054b50) { e = i; break }
  if (e < 0) throw new Error('El archivo no es un .zip válido.');
  const n = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true); const out = [], dec = new TextDecoder();
  for (let k = 0; k < n; k++) { if (v.getUint32(p, true) !== 0x02014b50) break;
    const met = v.getUint16(p + 10, true), csz = v.getUint32(p + 20, true), ln = v.getUint16(p + 28, true), lx = v.getUint16(p + 30, true), lc = v.getUint16(p + 32, true), off = v.getUint32(p + 42, true);
    const nombre = dec.decode(u8.subarray(p + 46, p + 46 + ln)); p += 46 + ln + lx + lc;
    if (nombre.endsWith('/')) continue; out.push({ nombre, met, csz, off }) }
  const datos = async f => { const ln = v.getUint16(f.off + 26, true), lx = v.getUint16(f.off + 28, true), ini = f.off + 30 + ln + lx, raw = u8.slice(ini, ini + f.csz);
    if (f.met === 0) return new Blob([raw]);
    if (f.met === 8) { if (!window.DecompressionStream) throw new Error('Este navegador no puede descomprimir el .zip.'); return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob() }
    throw new Error('Compresión no soportada en ' + f.nombre) };
  return { archivos: out, datos } }

const IMG = /\.(jpe?g|png|webp)$/i;
/* importa un .zip: valida el manifest, achica y guarda; devuelve un resumen */
async function importar(file, avance) {
  const z = await leerZip(await file.arrayBuffer()), A = z.archivos;
  /* la carpeta raíz del zip puede tener un nombre (pack/clubes/...): se busca dónde empiezan clubes/ y jugadores/ */
  const rel = n => { const i = n.search(/(^|\/)(clubes|jugadores)\//); return i < 0 ? (/(^|\/)manifest\.json$/i.test(n) ? 'manifest.json' : null) : n.slice(i ? i + 1 : 0) };
  let man = null; const fm = A.find(f => rel(f.nombre) === 'manifest.json'); if (fm) { try { man = JSON.parse(await (await z.datos(fm)).text()) } catch (e) { throw new Error('manifest.json no es un JSON válido.') } }
  const lista = []; A.forEach(f => { const r = rel(f.nombre); if (!r || !IMG.test(r)) return; let m;
    if ((m = r.match(/^clubes\/([^/]+)\/([^/]+)$/))) lista.push({ f, t: 'c', id: slug(m[1]), arch: m[2] });
    else if ((m = r.match(/^jugadores\/([^/]+)\.(?:jpe?g|png|webp)$/i))) lista.push({ f, t: 'j', id: slug(m[1]), arch: m[1] }) });
  if (man) { const cl = man.clubes || {}, ju = new Set((man.jugadores || []).map(x => slug(String(x).replace(IMG, ''))));
    const enMan = x => x.t === 'c' ? Array.isArray(cl[x.id]) && cl[x.id].some(a => slug(String(a).replace(IMG, '')) === slug(x.arch.replace(IMG, ''))) : ju.has(x.id);
    lista.splice(0, lista.length, ...lista.filter(enMan)) }
  if (!lista.length) throw new Error('El .zip no tiene imágenes en clubes/<id-club>/ ni en jugadores/<id-jugador>.png.');
  const clubesOk = new Set(), jugOk = new Set(), conocidosC = clubesConocidos(), conocidosJ = new Set([...idsJugadores().values()]);
  let hechas = 0, malas = 0; const nro = new Map(), subir = [];
  for (const x of lista) { try { const b = await achicar(await z.datos(x.f), x.t === 'j' ? 'cara' : 'noticia');
      let key; if (x.t === 'c') { const k = (nro.get(x.id) || 0) + 1; nro.set(x.id, k); key = 'c|' + x.id + '|' + k; clubesOk.add(x.id) } else { key = 'j|' + x.id; jugOk.add(x.id) }
      if (hechas === 0) await tx('readwrite', s => { const r = s.openCursor(); r.onsuccess = () => { const c = r.result; if (!c) return; if (/^[cj]\|/.test(c.key)) c.delete(); c.continue() } });   /* reemplaza el pack anterior (las fotos propias quedan) */
      await tx('readwrite', s => s.put({ b, n: x.arch, t: Date.now() }, key)); subir.push([key, b]); hechas++ } catch (e) { malas++ }
    if (avance) avance(hechas + malas, lista.length) }
  try { LS.setItem('mc_pack_meta', JSON.stringify({ nombre: man && man.nombre || file.name, fecha: Date.now(), imgs: hechas })) } catch (e) { }
  await cargar(); if (sincroniza()) subirTodo(subir).catch(() => null);
  return { imagenes: hechas, fallidas: malas, clubes: clubesOk.size, jugadores: jugOk.size, clubesSinCoincidir: [...clubesOk].filter(id => !conocidosC.has(id)), jugadoresSinCoincidir: [...jugOk].filter(id => !conocidosJ.has(id)) } }
function clubesConocidos() { const s = new Set(); try { Object.values(CLUBS || {}).forEach(l => (l || []).forEach(n => s.add(idClub(n)))) } catch (e) { } try { (mcDB().list || []).forEach(o => o.club && s.add(idClub(o.club))) } catch (e) { } return s }
async function borrar() { await tx('readwrite', s => { const r = s.openCursor(); r.onsuccess = () => { const c = r.result; if (!c) return; if (/^[cj]\|/.test(c.key)) c.delete(); c.continue() } }); try { LS.removeItem('mc_pack_meta') } catch (e) { } await cargar(); if (sincroniza()) borrarNube().catch(() => null) }

/* ---------- "Cambiar foto" (desde el dispositivo) ---------- */
async function cambiarFoto(name, file) { const b = await achicar(file, 'cara'), key = 'f|' + idJugador(name); await tx('readwrite', s => s.put({ b, n: name, t: Date.now() }, key)); await cargar(); if (sincroniza()) subirTodo([[key, b]]).catch(() => null); return true }
async function quitarFoto(name) { const key = 'f|' + idJugador(name); await tx('readwrite', s => s.delete(key)); await cargar(); if (sincroniza()) { try { await MCNube.storage('DELETE', 'pack', key.replace(/\|/g, '/') + '.webp') } catch (e) { } } }
function elegirFoto(name) { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
  i.onchange = async () => { const f = i.files && i.files[0]; if (!f) return; try { await cambiarFoto(name, f); aviso('Foto actualizada.'); refrescarPantalla() } catch (e) { aviso('No se pudo usar esa imagen.') } }; i.click() }

/* ---------- exportar la lista de clubes y jugadores (para nombrar los archivos) ---------- */
function lista() {
  const filas = [['tipo', 'id', 'nombre', 'club', 'posicion']], vistos = new Set();
  const clubes = new Map(); try { Object.entries(CLUBS || {}).forEach(([pais, l]) => (l || []).forEach(n => { if (!clubes.has(n)) clubes.set(n, pais) })) } catch (e) { }
  try { (mcDB().list || []).forEach(o => { if (o.club && !clubes.has(o.club)) clubes.set(o.club, o.league || '') }) } catch (e) { }
  [...clubes.keys()].sort((a, b) => a.localeCompare(b)).forEach(n => filas.push(['club', idClub(n), n, '', '']));
  try { (mcDB().list || []).forEach(o => { const id = o.id || slug(o.name); if (vistos.has(id)) return; vistos.add(id); filas.push(['jugador', id, o.name, o.club || '', o.pos || '']) }) } catch (e) { }
  try { const c = career; (c && [].concat(c.players || [], c.reserva || [], c.academyPlayers || []) || []).forEach(p => { const id = idJugador(p.name); if (vistos.has(id)) return; vistos.add(id); filas.push(['jugador', id, p.name, c.club, p.pos || '']) }) } catch (e) { }
  return filas }
function csv(filas) { return '﻿' + filas.map(r => r.map(x => /[",;\n]/.test(String(x)) ? '"' + String(x).replace(/"/g, '""') + '"' : String(x)).join(',')).join('\n') }
function exportar() { const f = lista(), blob = new Blob([csv(f)], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'modo-carrera-lista-pack.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1500); return f.length - 1 }

/* ---------- sincronizar con la cuenta (solo si el usuario lo activa) ---------- */
const N = () => window.MCNube;
const enCuenta = () => { try { return !!(N() && N().configurado() && N().sesion()) } catch (e) { return false } };
const sincroniza = () => enCuenta() && LS.getItem(KSYNC) === '1';
async function subirTodo(pares) { for (const [k, b] of pares) await N().storage('PUT', 'pack', k.replace(/\|/g, '/') + '.webp', b, b.type || 'image/webp') }
async function subirLocal() { const todo = await tx('readonly', s => Promise.all([req(s.getAllKeys()), req(s.getAll())])); await subirTodo(todo[0].map((k, i) => [k, todo[1][i].b])) }
async function borrarNube() { for (const pre of ['c', 'j']) { const l = await N().storage('LIST', 'pack', pre + '/'); for (const x of l || []) { if (x.id) { await N().storage('DELETE', 'pack', pre + '/' + x.name) } else { const s = await N().storage('LIST', 'pack', pre + '/' + x.name + '/'); for (const y of s || []) await N().storage('DELETE', 'pack', pre + '/' + x.name + '/' + y.name) } } } }
async function bajarNube() { let n = 0; for (const pre of ['c', 'j', 'f']) { const l = await N().storage('LIST', 'pack', pre + '/');
    for (const x of l || []) { const rutas = x.id ? [pre + '/' + x.name] : (await N().storage('LIST', 'pack', pre + '/' + x.name + '/') || []).map(y => pre + '/' + x.name + '/' + y.name);
      for (const r of rutas) { const b = await N().storage('GET', 'pack', r), key = r.replace(/\.webp$/, '').replace(/\//g, '|'); await tx('readwrite', s => s.put({ b, n: key, t: Date.now() }, key)); n++ } } }
  await cargar(); return n }
async function activarSync(si) { try { LS.setItem(KSYNC, si ? '1' : '0') } catch (e) { } if (si && enCuenta()) { aviso('Sincronizando…'); try { await subirLocal(); const n = await bajarNube(); aviso(`Listo: ${n} imágenes en tu cuenta.`) } catch (e) { aviso(e.message || 'No se pudo sincronizar.') } } abrir() }

/* ---------- caras en las pantallas que no usan el retrato del juego ---------- */
const img = (u, cls) => `<img class="${cls}" src="${u}" alt="" loading="lazy">`;
function aplicarCaras(root) {
  if (!CARA.size || !root || !root.querySelectorAll) return;
  /* tarjetas del plantel y del mercado clásicos (.x-pc: retrato + nombre) */
  root.querySelectorAll('.x-pc').forEach(el => { const ph = el.querySelector('.ph'), b = el.querySelector('b'); if (!ph || !b || ph.dataset.mdc) return; const u = cara(b.textContent.trim()); if (u) { ph.innerHTML = img(u, 'mdCaraPh'); ph.dataset.mdc = 1 } });
  /* estadísticas (goleadores, asistencias, vallas): "1. Nombre · Club" */
  root.querySelectorAll('.statsrow > span:first-child').forEach(sp => { if (sp.dataset.mdc) return; const t = (sp.firstChild && sp.firstChild.nodeType === 3 ? sp.firstChild.textContent : '').replace(/^\s*\d+\.\s*/, '').trim(); const u = t && cara(t); sp.dataset.mdc = 1; if (u) sp.insertAdjacentHTML('afterbegin', img(u, 'mdCaraMini')) });
  /* jugadores destacados (torneos) */
  root.querySelectorAll('.zdest .zdj').forEach(z => { const b = z.querySelector('b'), av = z.querySelector('.av'); if (!b || !av || av.dataset.mdc) return; av.dataset.mdc = 1; const u = cara(b.textContent.trim()); if (u) av.innerHTML = img(u, 'mdCaraPh') });
}
/* resumen del partido: figura y goleadores con su cara (o el avatar genérico), con las notas del partido (match.ratings) */
function resumenPartido() {
  try { const M = document.getElementById('m12M'); if (!M || typeof match === 'undefined' || !match || !match.done || M.querySelector('.mdRes')) return;
    const R = match.ratings || {}, todos = [].concat(...Object.values(R).filter(Array.isArray)).filter(x => x && x.name);
    if (!todos.length) return;
    const fig = todos.slice().sort((a, b) => (b.rating || 0) - (a.rating || 0))[0], goles = todos.filter(x => (x.gl || 0) > 0).sort((a, b) => b.gl - a.gl);
    const gen = `<span class="mdCaraMini mdGen">${L('<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-3.9 3.6-6 7-6s6.2 2.1 7 6"/>')}</span>`;
    const club = x => x.side === 'o' ? (career && career.club) : (match.home === career.club ? match.away : match.home);
    const fila = (x, txt) => { const u = cara(x.name); return `<div class="mdResF">${u ? img(u, 'mdCaraMini') : gen}<b>${esc(window.mcShowName ? mcShowName(x.name) : x.name)}</b><small>${esc(txt)}</small></div>` };
    const h = `<div class="mdRes"><h3>Resumen</h3>${fila(fig, 'Figura · ' + (+fig.rating || 0).toFixed(1))}${goles.map(x => fila(x, `${x.gl} ${x.gl === 1 ? 'gol' : 'goles'} · ${club(x) || ''}`)).join('')}</div>`;
    const tl = M.querySelector('.tbs, [role=tablist]'), anc = M.querySelector('.w');   /* antes de las pestañas de estadísticas */
    if (tl && tl.parentElement) tl.insertAdjacentHTML('beforebegin', h); else if (anc) anc.insertAdjacentHTML('beforeend', h) } catch (e) { } }
let obsT = null;
const obs = new MutationObserver(() => { if (obsT) return; obsT = setTimeout(() => { obsT = null; for (const f of [() => aplicarCaras(document), resumenPartido, botonFicha]) { try { f() } catch (e) { console.warn('MC pack', e) } } }, 150) });   /* cada 150 ms como máximo (con el partido en pantalla hay cambios todo el tiempo) */

/* ---------- botón "Cambiar foto" en la ficha del jugador ---------- */
function botonFicha() {
  const fh = document.querySelector('.ebFi .fh'); if (!fh || fh.querySelector('.mdFoto')) return; const h1 = fh.querySelector('h1'); if (!h1) return;
  const name = (() => { try { const p = (career.players || []).concat(career.reserva || [], career.academyPlayers || []).find(x => (window.mcShowName ? mcShowName(x.name) : x.name) === h1.textContent.trim() || x.name === h1.textContent.trim()); return p ? p.name : h1.textContent.trim() } catch (e) { return h1.textContent.trim() } })();
  const tiene = CARA.has(idJugador(name)) && CARA.get(idJugador(name)).propia;
  (fh.querySelector('.fn') || fh).insertAdjacentHTML('beforeend', `<div class="mdFoto"><button type="button" class="sec" onclick="MCPack.elegirFoto(${JSON.stringify(name).replace(/"/g, '&quot;')})">${IC.foto}Cambiar foto</button>${tiene ? `<button type="button" class="sec" onclick="MCPack.quitarFoto(${JSON.stringify(name).replace(/"/g, '&quot;')}).then(()=>MCPack._refrescar())" aria-label="Quitar foto">${IC.tacho}</button>` : ''}</div>`) }
function refrescarPantalla() { try { const pg = document.body.dataset.page; if (pg && typeof go === 'function' && pg !== 'match') go(pg) } catch (e) { } aplicarCaras(document) }

/* ---------- Configuración › Pack de imágenes ---------- */
function cerrar() { const e = document.getElementById('mdPack'); if (e) e.remove() }
function abrir() {
  const prev = document.getElementById('mdPack'), y = prev ? prev.scrollTop : 0; cerrar();
  let meta = null; try { meta = JSON.parse(LS.getItem('mc_pack_meta')) } catch (e) { }
  const cl = [...CLUB.entries()].sort((a, b) => a[0].localeCompare(b[0])), ju = [...CARA.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  const nomClub = id => { for (const n of clubNombres()) if (idClub(n) === id) return n; return id };
  const nomJug = id => { try { const o = (mcDB().list || []).find(x => (x.id || slug(x.name)) === id); return o ? o.name : id } catch (e) { return id } };
  const el = document.createElement('div'); el.id = 'mdPack'; el.className = 'ebPan mdPan'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Pack de imágenes');
  el.innerHTML = `<div class="ebIn"><header class="ebHd"><button class="bk" onclick="MCPack.cerrar()" aria-label="Volver">${IC.atras}</button><h1>Pack de imágenes</h1><span></span></header><div class="ebBody">
   <p class="mdNota" style="margin-top:14px">Opcional. Un .zip armado por vos con imágenes de clubes (para las noticias) y caras de jugadores. No viene con el juego. Se guarda en este dispositivo.</p>
   <div class="mdSaldo"><div><b>${cl.length} clubes · ${ju.length} jugadores</b><small>${meta ? esc(meta.nombre) + ' · ' + new Date(meta.fecha).toLocaleDateString('es-AR') : 'Sin pack importado'}</small></div></div>
   <div class="mdAcc"><button type="button" class="pri" data-pri onclick="MCPack._elegirZip()">${IC.sube}Importar .zip</button><button type="button" class="sec" onclick="MCPack._exportar()">${IC.baja}Exportar lista</button>${cl.length || ju.length ? `<button type="button" class="sec" onclick="MCPack._borrar()">${IC.tacho}Borrar</button>` : ''}</div>
   <div id="mdPackEstado" class="mdNota" role="status"></div>
   <div class="mdIt"><div class="t"><b>Sincronizar con mi cuenta</b><small>${enCuenta() ? 'Sube las imágenes a tu cuenta (privadas) para verlas en otro dispositivo.' : 'Iniciá sesión para usarlo.'}</small></div><button type="button" class="sec" ${enCuenta() ? '' : 'disabled'} onclick="MCPack._sync(${sincroniza() ? 0 : 1})">${sincroniza() ? 'Activado' : 'Desactivado'}</button></div>
   <h2>Clubes con imágenes</h2>${cl.length ? `<div class="mdLst">${cl.map(([id, l]) => `<div class="mdIt"><span class="mdGi">${badge(nomClub(id), 28)}</span><div class="t"><b>${esc(nomClub(id))}</b><small>${esc(id)} · ${l.length} ${l.length === 1 ? 'imagen' : 'imágenes'}</small></div><img class="mdMini" src="${l[0].u}" alt=""></div>`).join('')}</div>` : '<p class="vacio">Ninguno.</p>'}
   <h2>Jugadores con cara</h2>${ju.length ? `<div class="mdLst">${ju.map(([id, x]) => `<div class="mdIt"><img class="mdCaraMini" src="${x.u}" alt=""><div class="t"><b>${esc(nomJug(id))}</b><small>${esc(id)}${x.propia ? ' · foto propia' : ''}</small></div></div>`).join('')}</div>` : '<p class="vacio">Ninguno.</p>'}
   <h2>Formato del .zip</h2><pre class="mdPre">clubes/&lt;id-club&gt;/1.jpg, 2.jpg…
jugadores/&lt;id-jugador&gt;.png
manifest.json</pre><p class="mdNota">Los ids están en la lista que se exporta (columna id). Caras: se recortan cuadradas a 256 px; noticias: 800 px de ancho; todo en webp.</p></div></div>`;
  document.body.appendChild(el); el.scrollTop = y }
function clubNombres() { const s = new Set(); try { Object.values(CLUBS || {}).forEach(l => (l || []).forEach(n => s.add(n))) } catch (e) { } return s }
function estado(t) { const e = document.getElementById('mdPackEstado'); if (e) e.textContent = t }
function aviso(t) { if (window.MCAviso) return MCAviso(t); try { xToast(t) } catch (e) { } }

/* Configuración: sección "Imágenes y animaciones" con el acceso al pack (y el interruptor de animaciones, ver celebraciones.js) */
try { if (typeof SS !== 'undefined' && typeof CAT !== 'undefined') { SS.Imagenes = ['screen', 'Imágenes y animaciones', [['a', 'screen', 'Pack de imágenes', 'MCPack.abrir()'], ['g', 'play', 'Animaciones y transiciones', 'anim']]]; CAT['Imágenes'] = ['Imagenes']; if (typeof CI !== 'undefined') CI['Imágenes'] = 'screen'; if (typeof SD !== 'undefined' && SD.anim == null) SD.anim = 1 } } catch (e) { console.warn('MC pack ajustes', e) }

window.MCPack = { importar, borrar, cargar, exportar, lista, cara, imagenClub, cambiarFoto, quitarFoto, elegirFoto, aplicarCaras, abrir, cerrar, idJugador, idClub, leerZip, achicar, listo: () => listo, resumen: () => ({ clubes: CLUB.size, jugadores: CARA.size, imagenes: [...CLUB.values()].reduce((a, l) => a + l.length, 0) + CARA.size }),
  _refrescar: refrescarPantalla, _exportar() { const n = exportar(); estado(`Lista exportada: ${n.toLocaleString('es-AR')} clubes y jugadores.`) },
  _elegirZip() { const i = document.createElement('input'); i.type = 'file'; i.accept = '.zip,application/zip'; i.onchange = async () => { const f = i.files && i.files[0]; if (!f) return; estado('Importando…');
    try { const r = await importar(f, (a, b) => estado(`Importando ${a} de ${b}…`)); abrir(); estado(`Listo: ${r.imagenes} imágenes (${r.clubes} clubes, ${r.jugadores} jugadores)${r.fallidas ? ` · ${r.fallidas} no se pudieron leer` : ''}${r.clubesSinCoincidir.length + r.jugadoresSinCoincidir.length ? ` · ${r.clubesSinCoincidir.length + r.jugadoresSinCoincidir.length} ids no coinciden con el juego` : ''}.`) } catch (e) { estado(e.message || 'No se pudo importar.') } }; i.click() },
  async _borrar() { if (!confirm('¿Borrar el pack de imágenes de este dispositivo?')) return; await borrar(); abrir(); estado('Pack borrado.') },
  _sync: si => activarSync(!!si) };
window.addEventListener('load', () => { cargar(); try { obs.observe(document.body, { childList: true, subtree: true }) } catch (e) { } });
const oCreate = window.createCareer; if (typeof oCreate === 'function') window.createCareer = function () { const r = oCreate.apply(this, arguments); try { publicar() } catch (e) { } return r };
})();
