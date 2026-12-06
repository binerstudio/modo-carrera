/* ===== MODO CARRERA · ETAPA 7 · CUENTA Y GUARDADO EN LA NUBE (opcional) =====
   - Sin cuenta el juego funciona exactamente igual que antes: este archivo no hace ningún pedido a internet si no
     iniciaste sesión, y sin conexión todo lo de acá falla con un aviso y el juego sigue.
   - Cuenta: registro e inicio con email y contraseña (y Google, si está activado en config.js). La sesión se guarda en
     este dispositivo ('mc_nube_sesion'). Se habla con Supabase directo por HTTPS con la clave PÚBLICA (js/online/config.js).
   - Guardado en la nube: cada carrera se sube comprimida (gzip + base64) a la tabla guardados (solo la ve su dueño).
     Con sesión, al guardar se sube sola a los 20 segundos (si hay conexión). Para seguir en otro dispositivo: entrar con
     la misma cuenta y bajarla.
   - Conflictos: si la carrera cambió en este dispositivo Y en la nube desde la última vez que se sincronizaron, se
     pregunta cuál conservar. La que no se elige queda como respaldo en este dispositivo ('mc_nube_respaldo_<id>'). */
(function () {
'use strict';
const C = window.MC_NUBE_CONFIG || {}, LS = window.localStorage;
const KS = 'mc_nube_sesion', KM = 'mc_nube_meta', PFX = 'mc_career_v7_', IDX = 'mc_index_v7';
const J = (k, d) => { try { const v = JSON.parse(LS.getItem(k)); return v == null ? d : v } catch (e) { return d } };
const W = (k, v) => { try { LS.setItem(k, JSON.stringify(v)); return true } catch (e) { return false } };
/* 12.17 · "Recordarme": si no se marca, la sesión vive solo mientras esté abierto el navegador (sessionStorage) */
const SS = (() => { try { return window.sessionStorage } catch (e) { return null } })();
const recordar = () => LS.getItem('mc_nube_recordar') !== '0';
let ses = J(KS, null) || (SS ? (() => { try { return JSON.parse(SS.getItem(KS)) } catch (e) { return null } })() : null), perfil = null; const oyentes = [];
const enLinea = () => navigator.onLine !== false;
const configurado = () => !!(C.url && C.clave);
function avisar() { oyentes.forEach(f => { try { f() } catch (e) { } }) }
const TRAD = [[/invalid login credentials/i, 'Email o contraseña incorrectos.'], [/email not confirmed/i, 'Todavía no confirmaste tu email: buscá el mail que te mandamos.'],
  [/user already registered/i, 'Ya hay una cuenta con ese email.'], [/password should be at least (\d+)/i, 'La contraseña tiene que tener al menos $1 caracteres.'],
  [/rate limit|too many/i, 'Demasiados intentos: esperá unos minutos.'], [/unable to validate email|invalid.*email/i, 'Ese email no es válido.'],
  [/jwt expired/i, 'Tu sesión venció: volvé a entrar.'], [/duplicate key.*perfiles_usuario/i, 'Ese nombre de usuario ya está en uso.'],
  [/signups not allowed/i, 'Los registros nuevos están desactivados en el servidor.'], [/email address .* not authorized|not authorized/i, 'El servidor todavía no puede mandar mails a esa dirección (falta configurar el correo en Supabase).']];
const traducir = m => { m = String(m || ''); for (const [re, tr] of TRAD) { const x = m.match(re); if (x) return tr.replace('$1', x[1] || '') } return m };
async function http(url, opt, ms) {
  if (!configurado()) throw new Error('El online no está configurado.');
  if (!enLinea()) { const e = new Error('Sin conexión: el juego sigue funcionando, esto se puede hacer cuando vuelva internet.'); e.sinRed = true; throw e }
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms || 15000);
  try {
    const r = await fetch(url, Object.assign({}, opt || {}, { signal: ac.signal })); const txt = await r.text(); let d = null; try { d = txt ? JSON.parse(txt) : null } catch (e) { d = txt }
    if (!r.ok) { const m = (d && (d.error_description || d.msg || d.message || d.error)) || ('Error ' + r.status); const e = new Error(traducir(m)); e.status = r.status; e.datos = d; throw e }
    return d;
  } catch (e) { if (e.name === 'AbortError') { const x = new Error('El servidor no respondió (sin conexión o muy lenta).'); x.sinRed = true; throw x }
    if (e instanceof TypeError) { const x = new Error('Sin conexión con el servidor.'); x.sinRed = true; throw x } throw e }
  finally { clearTimeout(t) }
}
const H = auth => { const h = { apikey: C.clave, 'Content-Type': 'application/json' }; if (auth && ses && ses.access_token) h.Authorization = 'Bearer ' + ses.access_token; return h };
function guardarSes(d) {
  if (!d || !d.access_token) { ses = null; try { LS.removeItem(KS); if (SS) SS.removeItem(KS) } catch (e) { } }
  else { ses = { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: d.expires_at || (Math.floor(Date.now() / 1000) + (+d.expires_in || 3600)),
    user: d.user ? { id: d.user.id, email: d.user.email, usuario: (d.user.user_metadata || {}).usuario || null, creado: d.user.created_at || null } : (ses && ses.user) };
    if (recordar()) { W(KS, ses); try { SS && SS.removeItem(KS) } catch (e) { } } else { try { LS.removeItem(KS); SS && SS.setItem(KS, JSON.stringify(ses)) } catch (e) { } } }
  perfil = null; avisar();
}
async function token() {
  if (!ses) throw new Error('Iniciá sesión para usar esto.');
  if (ses.expires_at - 60 > Date.now() / 1000) return ses.access_token;
  try { guardarSes(await http(C.url + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: H(false), body: JSON.stringify({ refresh_token: ses.refresh_token }) })); return ses.access_token }
  catch (e) { if (e.status === 400 || e.status === 401 || e.status === 403) { guardarSes(null); throw new Error('Tu sesión venció: volvé a entrar.') } throw e }
}
async function api(path, opt, ms) { await token(); opt = opt || {}; return http(C.url + path, Object.assign({}, opt, { headers: Object.assign(H(true), opt.headers || {}) }), ms) }   // 12.19: respeta el tiempo de espera (la función del servidor puede tardar más de 15 s)
const rest = (t, q, opt) => api('/rest/v1/' + t + (q ? '?' + q : ''), opt);
const rpc = (f, args) => api('/rest/v1/rpc/' + f, { method: 'POST', body: JSON.stringify(args || {}) });
const fn = (n, body) => api('/functions/v1/' + n, { method: 'POST', body: JSON.stringify(body || {}) }, 60000);
const volver = () => location.href.split('#')[0].split('?')[0];

/* ---------- cuenta ---------- */
const USR = /^[a-z0-9_]{3,20}$/;
async function usuarioLibre(u) { return http(C.url + '/rest/v1/rpc/usuario_libre', { method: 'POST', headers: H(false), body: JSON.stringify({ p_usuario: u }) }) }
async function registrar(email, pass, usuario) {
  usuario = String(usuario || '').toLowerCase().trim();
  if (!USR.test(usuario)) throw new Error('El nombre de usuario va de 3 a 20 letras minúsculas, números o "_".');
  if (!(await usuarioLibre(usuario))) throw new Error('Ese nombre de usuario ya está en uso.');
  const d = await http(C.url + '/auth/v1/signup?redirect_to=' + encodeURIComponent(volver()), { method: 'POST', headers: H(false), body: JSON.stringify({ email, password: pass, data: { usuario } }) });
  if (d && d.access_token) { guardarSes(d); await asegurarPerfil(); return { entro: true } }
  return { confirmar: true };
}
async function entrar(email, pass, rec) { if (rec != null) try { LS.setItem('mc_nube_recordar', rec ? '1' : '0') } catch (e) { } guardarSes(await http(C.url + '/auth/v1/token?grant_type=password', { method: 'POST', headers: H(false), body: JSON.stringify({ email, password: pass }) })); await asegurarPerfil().catch(() => null); return true }
async function salir() { try { if (ses) await http(C.url + '/auth/v1/logout', { method: 'POST', headers: H(true) }, 6000) } catch (e) { } guardarSes(null) }
async function recuperar(email) { await http(C.url + '/auth/v1/recover?redirect_to=' + encodeURIComponent(volver()), { method: 'POST', headers: H(false), body: JSON.stringify({ email }) }); return true }
async function nuevaClave(pass) { await api('/auth/v1/user', { method: 'PUT', body: JSON.stringify({ password: pass }) }); return true }
function google() { if (!C.google) throw new Error('El inicio con Google no está activado.'); location.href = C.url + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(volver()) }
/* vuelta del link del mail (confirmación, recuperación) o de Google: la sesión viene en el #hash de la dirección */
async function procesarRetorno() {
  const h = location.hash || ''; if (!/access_token=/.test(h)) return null;
  const p = new URLSearchParams(h.slice(1)); const d = { access_token: p.get('access_token'), refresh_token: p.get('refresh_token'), expires_in: +p.get('expires_in') || 3600, expires_at: +p.get('expires_at') || 0 };
  try { history.replaceState(null, '', location.pathname + location.search) } catch (e) { }
  ses = { access_token: d.access_token, refresh_token: d.refresh_token, expires_at: d.expires_at || Math.floor(Date.now() / 1000) + d.expires_in, user: null };
  try { const u = await http(C.url + '/auth/v1/user', { headers: H(true) }); guardarSes(Object.assign(d, { user: u })); await asegurarPerfil().catch(() => null) } catch (e) { guardarSes(null); return null }
  return p.get('type') || 'login';
}
async function miPerfil(forzar) {
  if (!ses) return null; if (perfil && !forzar) return perfil;
  const r = await rest('perfiles', 'select=id,usuario,pais,avatar,creado&id=eq.' + ses.user.id); perfil = r && r[0] || null; return perfil;
}
async function asegurarPerfil() { const p = await miPerfil(true); if (p) return p; const u = ses && ses.user && ses.user.usuario; if (u && USR.test(u)) { try { return await crearPerfil(u) } catch (e) { } } return null }
async function crearPerfil(usuario) {
  usuario = String(usuario || '').toLowerCase().trim(); if (!USR.test(usuario)) throw new Error('El nombre de usuario va de 3 a 20 letras minúsculas, números o "_".');
  const r = await rest('perfiles', '', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ id: ses.user.id, usuario }) }); perfil = r[0]; avisar(); return perfil;
}

/* ---------- compresión ---------- */
async function comprimir(txt) {
  if (!window.CompressionStream) return { formato: 'json', datos: txt };
  const buf = new Uint8Array(await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return { formato: 'gzip-b64', datos: btoa(bin) };
}
async function descomprimir(formato, datos) {
  if (formato === 'json') return datos;
  if (!window.DecompressionStream) throw new Error('Este navegador no puede abrir guardados comprimidos.');
  const bin = atob(datos), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
}

/* ---------- carreras: este dispositivo y la nube ---------- */
function local(id) { const raw = LS.getItem(PFX + id); if (!raw) return null; let c = null; try { c = JSON.parse(raw) } catch (e) { } return c ? { raw, c } : null }
const metas = () => J(KM, {}); function setMeta(id, m) { const a = metas(); if (m) a[id] = m; else delete a[id]; W(KM, a) }
const dispositivo = () => { const u = navigator.userAgent || ''; const so = /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : 'otro';
  const nav = /Edg\//.test(u) ? 'Edge' : /Chrome\//.test(u) ? 'Chrome' : /Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : 'navegador'; return so + ' · ' + nav };
const COLS = 'carrera,seq,actualizado,bytes,club,temporada,fecha,nombre,dispositivo,version,formato';
async function enLaNube() { return rest('guardados', 'select=' + COLS + '&order=actualizado.desc') }
async function estadoNube(id) { const r = await rest('guardados', 'select=' + COLS + '&carrera=eq.' + encodeURIComponent(id)); return r && r[0] || null }
/* qué hay que hacer con una carrera: subir, bajar, igual o conflicto (cambió acá y en la nube desde la última sincronización) */
function clasificar(loc, nube, m) {
  if (!nube) return loc ? 'subir' : 'nada'; if (!loc) return 'bajar';
  const seq = loc.c._guardado || 0;
  if (!m) return seq === nube.seq ? 'igual' : 'conflicto';
  const cambioAca = seq !== m.seq, cambioNube = nube.actualizado !== m.act;
  if (cambioAca && cambioNube) return 'conflicto'; if (cambioNube) return 'bajar'; if (cambioAca) return 'subir'; return 'igual';
}
async function subir(id, o) {
  o = o || {}; const loc = local(id); if (!loc) throw new Error('Esa carrera no está en este dispositivo.');
  if (!o.forzar) { const n = await estadoNube(id), k = clasificar(loc, n, metas()[id]);
    if (k === 'conflicto') return { conflicto: true, local: resumen(loc.c), nube: n }; if (k === 'bajar') return { masNueva: true, nube: n }; if (k === 'igual') return { igual: true } }
  const z = await comprimir(loc.raw), c = loc.c, ahora = new Date().toISOString();
  const fila = { usuario: ses.user.id, carrera: id, datos: z.datos, formato: z.formato, bytes: loc.raw.length, seq: c._guardado || 0, version: (window.MCStore && MCStore.APP_VERSION) || '',
    nombre: c.saveName || '', club: c.club || '', temporada: c.season || 0, fecha: c.round || 0, dispositivo: dispositivo(), actualizado: ahora };
  const r = await rest('guardados', 'on_conflict=usuario,carrera', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify(fila) });
  setMeta(id, { seq: fila.seq, act: (r && r[0] && r[0].actualizado) || ahora, kb: Math.round(z.datos.length / 1024), sub: Date.now() });
  return { subida: true, comprimidoKB: Math.round(z.datos.length / 1024), originalKB: Math.round(loc.raw.length / 1024) };
}
function resumen(c) { return { nombre: c.saveName, club: c.club, temporada: c.season, fecha: c.round, seq: c._guardado || 0 } }
async function bajar(id) {
  const r = await rest('guardados', 'select=*&carrera=eq.' + encodeURIComponent(id)); const row = r && r[0]; if (!row) throw new Error('Esa carrera no está en la nube.');
  const raw = await descomprimir(row.formato, row.datos); let c; try { c = JSON.parse(raw) } catch (e) { throw new Error('El guardado de la nube está dañado.') }
  if (!c || !c.club) throw new Error('El guardado de la nube no es una carrera.');
  const loc = local(id); if (loc) { try { LS.setItem('mc_nube_respaldo_' + id, loc.raw) } catch (e) { } }
  /* queda como el guardado más nuevo de este dispositivo (así la copia interna de respaldo no la pisa al abrir) */
  c.id = id; c._guardado = Math.max(c._guardado || 0, loc ? (loc.c._guardado || 0) : 0) + 1;
  const txt = JSON.stringify(c);
  try { LS.setItem(PFX + id, txt) } catch (e) { throw new Error('No hay lugar en este dispositivo para bajar la carrera.') }
  const idx = J(IDX, []), m = { id, name: c.saveName || (c.club + ' · Carrera'), club: c.club, country: c.country, season: c.season, round: c.round, budget: c.budget, played: c.played, updated: Date.now() };
  const i = idx.findIndex(x => x && x.id === id); if (i >= 0) idx[i] = m; else idx.push(m); W(IDX, idx);
  setMeta(id, { seq: row.seq, act: row.actualizado, kb: Math.round(row.datos.length / 1024), baj: Date.now() });
  /* el próximo guardado se sube solo (la carrera ya es la de la nube) */
  const activa = typeof career !== 'undefined' && career && career.id === id;
  if (activa && typeof mcActivate === 'function') { mcActivate(id, false); try { renderAll() } catch (e) { } }
  if (window.MCRespaldo && MCRespaldo.flush) try { MCRespaldo.flush() } catch (e) { }
  const mm = metas()[id]; if (mm) { mm.seq = c._guardado; setMeta(id, mm) }
  return { bajada: true, activa, resumen: resumen(c) };
}
async function borrarNube(id) { await rest('guardados', 'carrera=eq.' + encodeURIComponent(id), { method: 'DELETE' }); setMeta(id, null); return true }

/* ---------- sincronización automática (solo con sesión y conexión) ---------- */
let tSync = null, preguntado = new Set();
/* 12.17: la sincronización automática se puede apagar (Guardado en la nube) */
const auto = () => LS.getItem('mc_nube_auto') !== '0';
function programar(id, ms) { if (!ses || !id || !auto()) return; clearTimeout(tSync); tSync = setTimeout(() => sincronizar(id).catch(() => null), ms == null ? 20000 : ms) }
async function sincronizar(id) {
  if (!ses || !enLinea() || !id || !local(id)) return null;
  const r = await subir(id);
  if ((r.conflicto || r.masNueva) && !preguntado.has(id)) { preguntado.add(id); preguntar(id, r) }
  return r;
}
function preguntar(id, r) {
  const loc = local(id); if (!loc) return; const L = resumen(loc.c), N = r.nube || {};
  const fecha = s => { try { return new Date(s).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) } catch (e) { return s } };
  const titulo = r.conflicto ? 'Hay dos versiones de esta carrera' : 'Hay una versión más nueva en la nube';
  const el = document.createElement('div'); el.id = 'mcNubeConf';
  el.innerHTML = `<div class="b"><h3>☁️ ${titulo}</h3><p><b>${esc(L.nombre || L.club)}</b></p>
  <div class="v"><div><small>En este dispositivo</small><b>Temporada ${L.temporada} · fecha ${L.fecha}</b></div><div><small>En la nube${N.dispositivo ? ' (' + esc(N.dispositivo) + ')' : ''}</small><b>Temporada ${N.temporada} · fecha ${N.fecha}</b><small>${fecha(N.actualizado)}</small></div></div>
  <p class="n">${r.conflicto ? 'La seguiste en este dispositivo y también en otro. ¿Cuál querés conservar? La otra queda guardada como respaldo en este dispositivo.' : 'En otro dispositivo avanzaste más. ¿La bajás? La de este dispositivo queda como respaldo.'}</p>
  <button data-a="local">Quedarme con la de este dispositivo</button><button data-a="nube">Usar la de la nube</button><button data-a="luego" class="s">Decidir después</button></div>`;
  el.addEventListener('click', async ev => { const a = ev.target && ev.target.dataset && ev.target.dataset.a; if (!a) return; el.remove();
    try { if (a === 'local') { await subir(id, { forzar: true }); toast('☁️ Se subió la carrera de este dispositivo') } else if (a === 'nube') { await bajar(id); toast('☁️ Se bajó la carrera de la nube') } else preguntado.delete(id) }
    catch (e) { toast('☁️ ' + e.message) } avisar() });
  document.body.appendChild(el);
}
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = m => { try { window.xToast ? xToast(m) : console.log(m) } catch (e) { } };
const st = document.createElement('style'); st.textContent = '#mcNubeConf{position:fixed;inset:0;z-index:2147483600;background:rgba(3,8,18,.78);display:flex;align-items:center;justify-content:center;padding:16px;font:14px/1.4 system-ui,sans-serif}#mcNubeConf .b{background:#0f1b2e;color:#eaf1ff;border:1px solid #2b4a78;border-radius:14px;max-width:420px;width:100%;padding:18px}#mcNubeConf h3{margin:0 0 6px;font-size:17px}#mcNubeConf .v{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}#mcNubeConf .v div{background:#14243d;border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:2px}#mcNubeConf small{opacity:.7;font-size:11px}#mcNubeConf .n{opacity:.85;font-size:13px}#mcNubeConf button{display:block;width:100%;margin-top:8px;padding:11px;border:0;border-radius:10px;background:#2f6bff;color:#fff;font-weight:700;font-size:14px}#mcNubeConf button.s{background:#24344f}';
document.head.appendChild(st);

/* al guardar: con sesión, se sube sola un rato después (no frena el juego) */
const oSave = window.save;
if (typeof oSave === 'function') window.save = function () { const r = oSave.apply(this, arguments); try { if (ses && typeof career !== 'undefined' && career && career.id) programar(career.id) } catch (e) { } return r };
window.addEventListener('online', () => { try { if (ses && typeof career !== 'undefined' && career && career.id) programar(career.id, 2000) } catch (e) { } });
/* al abrir: si volvés del link del mail o de Google, entra; si ya tenías sesión, revisa la carrera abierta (sin apuro) */
window.addEventListener('load', () => {
  if (/access_token=/.test(location.hash || '')) procesarRetorno().then(t => { if (t) { toast(t === 'recovery' ? '🔑 Elegí tu contraseña nueva en Online → Cuenta' : '✅ Entraste a tu cuenta'); avisar(); if (t === 'recovery' && window.MCOnline) MCOnline.abrir('cuenta', { recuperar: true }) } }).catch(() => null);
  else if (ses) setTimeout(() => { try { if (typeof career !== 'undefined' && career && career.id) programar(career.id, 0) } catch (e) { } }, 6000);
});

/* ---------- 12.17 · pantallas de cuenta ---------- */
const urlAvatar = p => p ? C.url + '/storage/v1/object/public/' + p.split('/').map(encodeURIComponent).join('/') : '';
async function actualizarPerfil(campos) { const r = await rest('perfiles', 'id=eq.' + ses.user.id, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(campos) }); perfil = r && r[0] || perfil; avisar(); return perfil }
/* foto: el juego la achica a 256 px (webp) y la sube a la carpeta propia del usuario en Storage (avatares/<id>/...) */
async function subirAvatar(blob, tipo) {
  await token(); const ext = /png/.test(tipo) ? 'png' : /jpe?g/.test(tipo) ? 'jpg' : 'webp', nombre = 'foto-' + Date.now().toString(36) + '.' + ext, ruta = ses.user.id + '/' + nombre;
  const r = await fetch(C.url + '/storage/v1/object/avatares/' + ruta, { method: 'POST', headers: { apikey: C.clave, Authorization: 'Bearer ' + ses.access_token, 'Content-Type': tipo || 'image/webp', 'x-upsert': 'true' }, body: blob });
  if (!r.ok) { let m = 'No se pudo subir la foto (' + r.status + ')'; try { const d = await r.json(); m = traducir(d.message || d.error || m) } catch (e) { } throw new Error(m) }
  const viejo = perfil && perfil.avatar; await actualizarPerfil({ avatar: 'avatares/' + ruta });
  if (viejo) borrarArchivo(viejo).catch(() => null); return perfil;
}
async function borrarArchivo(path) { await token(); const p = String(path).replace(/^avatares\//, ''); const r = await fetch(C.url + '/storage/v1/object/avatares/' + p, { method: 'DELETE', headers: { apikey: C.clave, Authorization: 'Bearer ' + ses.access_token } }); return r.ok }
async function cambiarEmail(email) { await api('/auth/v1/user?redirect_to=' + encodeURIComponent(volver()), { method: 'PUT', body: JSON.stringify({ email }) }); return true }
async function borrarCuenta() { try { const p = await miPerfil(true); if (p && p.avatar) await borrarArchivo(p.avatar) } catch (e) { } await rpc('borrar_mi_cuenta', {}); guardarSes(null); return true }
async function renombrarNube(id, nombre) { await rest('guardados', 'carrera=eq.' + encodeURIComponent(id), { method: 'PATCH', body: JSON.stringify({ nombre: String(nombre).slice(0, 60) }) }); return true }
async function ajustesNube() { const r = await rest('cuenta_ajustes', 'select=ajustes,actualizado'); return r && r[0] || null }
async function guardarAjustesNube(a) { await rest('cuenta_ajustes', 'on_conflict=usuario', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ usuario: ses.user.id, ajustes: a, actualizado: new Date().toISOString() }) }); return true }
async function logrosNube() { return rest('logros', 'select=logro,fecha') }
async function subirLogros(L) { if (!L.length) return true; await rest('logros', 'on_conflict=usuario,logro', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates' }, body: JSON.stringify(L.map(x => ({ usuario: ses.user.id, logro: x.logro, fecha: new Date(x.fecha).toISOString() }))) }); return true }
/* Etapa D: archivos propios en Storage (pack de imágenes; solo en la carpeta del usuario, ver la migración) */
async function storage(metodo, bucket, ruta, cuerpo, tipo) { await token(); const h = { apikey: C.clave, Authorization: 'Bearer ' + ses.access_token };
  let url = C.url + '/storage/v1/object/' + bucket + '/' + ruta;
  if (metodo === 'LIST') { const r = await fetch(C.url + '/storage/v1/object/list/' + bucket, { method: 'POST', headers: Object.assign(h, { 'Content-Type': 'application/json' }), body: JSON.stringify({ prefix: ses.user.id + '/' + (ruta || ''), limit: 1000, offset: 0 }) }); if (!r.ok) throw new Error('No se pudo listar (' + r.status + ')'); return r.json() }
  if (metodo === 'GET') { const r = await fetch(C.url + '/storage/v1/object/authenticated/' + bucket + '/' + ses.user.id + '/' + ruta, { headers: h }); if (!r.ok) throw new Error('No se pudo bajar (' + r.status + ')'); return r.blob() }
  url = C.url + '/storage/v1/object/' + bucket + '/' + ses.user.id + '/' + ruta;
  const r = await fetch(url, { method: metodo === 'PUT' ? 'POST' : metodo, headers: Object.assign(h, metodo === 'PUT' ? { 'Content-Type': tipo || 'image/webp', 'x-upsert': 'true' } : {}), body: metodo === 'PUT' ? cuerpo : undefined });
  if (!r.ok) throw new Error('No se pudo ' + (metodo === 'DELETE' ? 'borrar' : 'subir') + ' (' + r.status + ')'); return true }
async function estadisticasOnline() { return rpc('mis_estadisticas_online', {}) }
async function amigos() { return rest('amistades', 'select=de,para,estado&estado=eq.aceptada') }
/* proveedores activos en el servidor (Google, Apple): si no están, los botones dicen "Próximamente" */
let prov = null;
async function proveedores() { if (prov) return prov; try { const d = await http(C.url + '/auth/v1/settings', { headers: H(false) }, 8000); prov = (d && d.external) || {} } catch (e) { prov = {} } return prov }
function oauth(p) { location.href = C.url + '/auth/v1/authorize?provider=' + encodeURIComponent(p) + '&redirect_to=' + encodeURIComponent(volver()) }

window.MCNube = {
  urlAvatar, actualizarPerfil, subirAvatar, borrarArchivo, cambiarEmail, borrarCuenta, renombrarNube, ajustesNube, guardarAjustesNube, logrosNube, subirLogros, estadisticasOnline, amigos, proveedores, oauth,
  auto, setAuto: v => { try { LS.setItem('mc_nube_auto', v ? '1' : '0') } catch (e) { } }, recordar,
  config: C, configurado, enLinea, sesion: () => ses, usuario: () => ses && ses.user, alCambiar: f => oyentes.push(f),
  registrar, entrar, salir, recuperar, nuevaClave, google, procesarRetorno, usuarioLibre, miPerfil, crearPerfil, asegurarPerfil,
  rest, rpc, fn, storage, comprimir, descomprimir, enLaNube, estadoNube, clasificar, subir, bajar, borrarNube, sincronizar, preguntar, metas, local, _guardarSes: guardarSes
};
})();
