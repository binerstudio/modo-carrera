/* ===== MODO CARRERA 12.23 · ETAPA D · GEMAS =====
   - Saldo visible arriba, al lado del presupuesto, y apartado "Gemas" (Tienda, Gratis, Usos, Historial).
   - Con cuenta: el saldo y el historial viven en el servidor (Supabase, tablas de solo lectura con RLS). Cada movimiento
     pasa por una función del servidor que lo valida (precios fijos, 5 videos por día, cada logro una sola vez, saldo
     suficiente). El navegador solo muestra lo que el servidor devuelve: cambiar el saldo acá no cambia nada allá.
   - Sin cuenta: el saldo es de este dispositivo (una billetera para todas las carreras), firmado: si se edita a mano,
     se descarta y vuelve la última copia válida. Al entrar con una cuenta, ese saldo se pasa a la cuenta una sola vez
     (con tope de 300, validado en el servidor).
   - Tienda: SIN COBRO REAL por ahora; los botones dicen "Próximamente".
   - Usos: entrenamiento especial (50) y recuperación especial (30) de la pestaña Entrenamiento (Etapa A).
   - Gratis: 5 gemas por video con premio (simulado, 5 por día) y 10 por cada logro.
   - Migración: la primera vez, la billetera arranca con las gemas que ya tenía la carrera abierta (si eran más de 50). */
(function () {
'use strict';
const LS = window.localStorage, K = 'mc_gemas_v1', KB = 'mc_gemas_v1_copia', KN = 'mc_gemas_nube_v1';
const COSTO = { entreno_especial: 50, recuperacion_especial: 30 }, VIDEO = 5, VLIM = 5, LOGRO = 10, INI = 50, VICT_DIA = 30;
const PACKS = [[100, '0,99'], [550, '4,99'], [1200, '9,99'], [2500, '19,99']];
const MOT = { inicial: 'Saldo inicial', importado: 'Traídas de antes', video: 'Video con premio', logro: 'Logro', victoria: 'Victorias de liga', entreno_especial: 'Entrenamiento especial', recuperacion_especial: 'Recuperación especial' };
const CAR = () => { try { return typeof career !== 'undefined' ? career : null } catch (e) { return null } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const L = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { gema: L('<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 16M15 4l-3 16"/>'), play: L('<path d="M8 5l11 7-11 7z"/>') };
const hoy = () => new Date().toISOString().slice(0, 10);
/* firma simple (FNV-1a de 2 vueltas): no es secreta, solo detecta ediciones a mano del almacenamiento */
function firma(o) { const s = 'mc-gemas-d1|' + JSON.stringify([o.s, o.mov, o.vd, o.vi, o.lg, o.mig]); let h1 = 2166136261, h2 = 5381;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = (Math.imul(h2, 33) + c) | 0 } return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36) }
const valida = o => o && typeof o.s === 'number' && o.s >= 0 && Array.isArray(o.mov) && o.sig === firma(o);
function nueva() { return { s: INI, mov: [{ d: INI, m: 'inicial', s: INI, f: Date.now() }], vd: { dia: '', n: 0 }, vi: { dia: '', n: 0 }, lg: [], mig: 0 } }
let W = null;
function leer() {
  if (W) return W;
  let o = null; try { o = JSON.parse(LS.getItem(K)) } catch (e) { }
  if (!valida(o)) { let b = null; try { b = JSON.parse(LS.getItem(KB)) } catch (e) { } o = valida(b) ? b : (o || b ? Object.assign(nueva(), { reparada: 1 }) : nueva()); escribir(o) }
  return W = o }
function escribir(o) { o.sig = firma(o); const t = JSON.stringify(o); try { LS.setItem(K, t); LS.setItem(KB, t) } catch (e) { } W = o }
function mover(d, m, r) { const o = leer(); if (o.s + d < 0) throw new Error('No te alcanzan las gemas.'); o.s += d; o.mov.unshift({ d, m, r: r || null, s: o.s, f: Date.now() }); o.mov.length = Math.min(o.mov.length, 200); escribir(o); return o.s }
/* las gemas que ya tenía la carrera (Etapa A) pasan a la billetera la primera vez */
const aparte = () => { try { return !!(window.MCPartido && MCPartido.activo && MCPartido.activo()) } catch (e) { return false } };   /* partido de torneo u online: carrera de mentira */
function migrar() { const o = leer(), c = CAR(); if (o.mig || !c || !c.club || c.__aparte || aparte()) return; o.mig = 1; const g = Math.floor(+c.gemas || 0); escribir(o); if (g > o.s) mover(g - o.s, 'importado') }

/* ---------- cuenta ---------- */
const N = () => window.MCNube;
const enCuenta = () => { try { return !!(N() && N().configurado() && N().sesion()) } catch (e) { return false } };
let srv = null, srvT = 0, cargando = null;
try { srv = JSON.parse(LS.getItem(KN)) } catch (e) { srv = null }
function guardarSrv(e) { srv = e; srvT = Date.now(); try { LS.setItem(KN, JSON.stringify(e)) } catch (x) { } }
async function refrescar(forzar) {
  if (!enCuenta()) return null; if (!forzar && srv && Date.now() - srvT < 60000) return srv; if (cargando) return cargando;
  cargando = (async () => { try {
    let e = await N().rpc('gemas_estado', {});
    if (e && !e.importado) { const o = leer(), extra = Math.max(0, o.s - INI); await N().rpc('gemas_importar', { p_saldo: extra }); e = await N().rpc('gemas_estado', {}) }
    guardarSrv(e); pintar(); return e } catch (x) { return srv } finally { cargando = null } })();
  return cargando }
const errTxt = e => { const m = String(e && e.message || e || ''); return /insuficientes/.test(m) ? 'No te alcanzan las gemas.' : /límite diario/.test(m) ? 'Ya viste los 5 videos de hoy. Volvé mañana.' : /conexi|servidor|red/i.test(m) ? 'Sin conexión: las gemas de tu cuenta se usan con internet.' : m || 'No se pudo completar.' };

/* ---------- API ---------- */
function saldo() { return enCuenta() ? (srv ? +srv.saldo || 0 : 0) : leer().s }
function videosHoy() { if (enCuenta()) return srv ? +srv.videos_hoy || 0 : 0; const o = leer(); return o.vd.dia === hoy() ? o.vd.n : 0 }
function espejo() { const c = CAR(); if (c) c.gemas = saldo() }
async function gastar(uso) {
  const costo = COSTO[uso]; if (!costo) return { ok: false, msg: 'Uso desconocido.' };
  if (enCuenta()) { try { const s = await N().rpc('gemas_gastar', { p_uso: uso }); await refrescar(true); espejo(); return { ok: true, saldo: +s } } catch (e) { return { ok: false, msg: errTxt(e) } } }
  try { const s = mover(-costo, uso); espejo(); pintar(); return { ok: true, saldo: s } } catch (e) { return { ok: false, msg: errTxt(e) } } }
/* camino sincrónico (sin cuenta) para el código de la Etapa A */
function cobrarSync(uso) { if (enCuenta()) return 'Usá el botón de gemas: con cuenta se validan en el servidor.'; const costo = COSTO[uso];
  if (leer().s < costo) return `Te faltan gemas (necesitás ${costo} y tenés ${leer().s}).`; mover(-costo, uso); espejo(); pintar(); return null }
async function video() {
  if (videosHoy() >= VLIM) return { ok: false, msg: 'Ya viste los 5 videos de hoy. Volvé mañana.' };
  if (enCuenta()) { try { await N().rpc('gemas_video', {}); await refrescar(true); espejo(); return { ok: true } } catch (e) { return { ok: false, msg: errTxt(e) } } }
  const o = leer(); if (o.vd.dia !== hoy()) o.vd = { dia: hoy(), n: 0 }; o.vd.n++; escribir(o); mover(VIDEO, 'video'); espejo(); pintar(); return { ok: true } }
async function logro(id) {
  if (!id) return false;
  if (enCuenta()) { try { await N().rpc('gemas_logro', { p_logro: id }); await refrescar(true); espejo(); return true } catch (e) { return false } }
  const o = leer(); if (o.lg.includes(id)) return false; o.lg.push(id); escribir(o); mover(LOGRO, 'logro', id); espejo(); pintar(); return true }
async function victoria(n) {
  n = Math.floor(+n || 0); if (n <= 0) return;
  if (enCuenta()) { try { while (n > 0) { await N().rpc('gemas_victoria', { p_n: Math.min(3, n) }); n -= 3 } await refrescar(true); espejo() } catch (e) { } return }
  const o = leer(); if (o.vi.dia !== hoy()) o.vi = { dia: hoy(), n: 0 }; const k = Math.min(n, VICT_DIA - o.vi.n); if (k <= 0) return; o.vi.n += k; escribir(o); mover(k, 'victoria'); espejo(); pintar() }
function movimientos() { return enCuenta() ? ((srv && srv.mov) || []).map(x => ({ d: x.d, m: x.m, r: x.r, s: x.s, f: Date.parse(x.f) })) : leer().mov }
function logrosCobrados() { return enCuenta() ? ((srv && srv.logros) || []) : leer().lg }

/* ---------- saldo arriba, al lado del presupuesto ---------- */
function pintar() {
  const coins = document.getElementById('homeCoins'); if (!coins) return;
  let el = document.getElementById('mdGem');
  if (!el) { el = document.createElement('button'); el.type = 'button'; el.id = 'mdGem'; el.className = 'x-chip mdGem'; el.setAttribute('aria-label', 'Gemas'); el.onclick = () => abrir('tienda'); coins.after(el) }
  el.innerHTML = `${IC.gema}<b>${saldo().toLocaleString('es-AR')}</b>`; el.title = enCuenta() ? 'Gemas de tu cuenta' : 'Gemas de este dispositivo' }

/* ---------- video con premio (simulado) ---------- */
function verVideo(listo) {
  const ms = window.MC_VIDEO_MS != null ? +window.MC_VIDEO_MS : 5000, box = document.createElement('div'); box.className = 'mdVideo'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Video con premio');
  box.innerHTML = `<div class="mdVbox"><b>Video con premio</b><p>Video de muestra: el juego todavía no tiene anuncios.</p><div class="mdVbar"><i></i></div><button type="button" class="sec">Cancelar</button></div>`;
  document.body.appendChild(box); const bar = box.querySelector('.mdVbar i'), t0 = Date.now(); let fin = false;
  const cerrar = ok => { if (fin) return; fin = true; clearInterval(iv); box.remove(); listo(ok) };
  box.querySelector('button').onclick = () => cerrar(false);
  const iv = setInterval(() => { const p = ms ? Math.min(1, (Date.now() - t0) / ms) : 1; bar.style.width = (p * 100) + '%'; if (p >= 1) cerrar(true) }, 60);
  if (!ms) cerrar(true) }

/* ---------- pantalla Gemas ---------- */
const V = { tab: 'tienda' };
function cerrar() { const e = document.getElementById('mdGemas'); if (e) e.remove() }
function abrir(tab) {
  if (tab) V.tab = tab; const prev = document.getElementById('mdGemas'), y = prev ? prev.scrollTop : 0; cerrar(); migrar();
  if (enCuenta() && (!srv || Date.now() - srvT > 60000)) refrescar(true).then(() => { if (document.getElementById('mdGemas')) abrir() });
  const T = [['tienda', 'Tienda'], ['gratis', 'Gratis'], ['usos', 'Usos'], ['historial', 'Historial']], F = window.FX;
  /* capa en-capa: cabecera de la guía + sub-pestañas + filas (css/en/sistema.css) */
  const fl = (t, s, d, ic) => `<div class="en-opt">${ic || ''}<span class="en-tx"><h5>${t}</h5><p>${s}</p></span>${d || ''}</div>`, lst = h => `<div class="en-p en-lst">${h}</div>`,
    tg = (v, n) => `<b class="en-dato${n ? ' neg' : ''}">${v}</b>`, nota = t => `<p class="en-nota">${t}</p>`, vac = t => `<p class="en-p en-vacio">${t}</p>`, prox = '<button type="button" class="en-btn sec" disabled>Próximamente</button>';
  let body = '';
  if (V.tab === 'tienda') body = lst(PACKS.map(p => fl(p[0].toLocaleString('es-AR') + ' gemas', 'USD ' + p[1], prox, IC.gema)).join('') + fl('Quitar anuncios', 'Pago único · USD 2,99', prox, L('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M4 20L20 4"/>')))
    + nota('Todavía no hay compras con dinero real. Las gemas se consiguen gratis con videos y logros.');
  else if (V.tab === 'gratis') { const v = videosHoy(), G = window.MCDatos ? MCDatos.lista().filter(l => l.fecha) : [], cob = new Set(logrosCobrados());
    body = lst(fl('Video con premio · +' + VIDEO, v + '/' + VLIM + ' hoy', `<button type="button" class="en-btn en-y pri" data-pri ${v >= VLIM ? 'disabled' : ''} onclick="MCGemas._video()">Ver video</button>`, IC.play))
    + `<div class="en-lbl">Logros · +${LOGRO} cada uno</div>` + (G.length ? lst(G.map(l => fl(esc(l.nombre), esc(l.desc), tg(cob.has(l.id) ? '+' + LOGRO : '—'))).join('')) : vac('Todavía no tenés logros. Cada logro nuevo suma gemas.'));
  } else if (V.tab === 'usos') body = lst(fl('Entrenamiento especial', '+1 de GRL, sin pasar el potencial', tg(COSTO.entreno_especial)) + fl('Recuperación especial', 'Energía al 100% o lesión a la mitad', tg(COSTO.recuperacion_especial)))
    + nota('Se usan en Plantel › Entrenamiento, eligiendo un jugador.') + (CAR() ? `<button type="button" class="en-btn sec en-ancho" onclick="MCGemas.cerrar();go('training')">Ir a Entrenamiento</button>` : '');
  else { const M = movimientos(); body = M.length ? lst(M.slice(0, 80).map(x => fl(esc(MOT[x.m] || x.m) + (x.r && window.MCDatos && MCDatos.info(x.r) ? ' · ' + esc(MCDatos.info(x.r).nombre) : ''), new Date(x.f).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + ' · saldo ' + x.s, tg((x.d > 0 ? '+' : '') + x.d, x.d < 0))).join('')) : vac('Sin movimientos.') }
  const el = document.createElement('div'); el.id = 'mdGemas'; el.className = 'ebPan mdPan en-capa'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Gemas');
  const sal = `<div class="en-kpi"><small>SALDO</small><b id="mdSaldoN">${saldo().toLocaleString('es-AR')}</b></div>`, sub = enCuenta() ? 'En tu cuenta' : 'En este dispositivo';
  el.innerHTML = `<div class="ebIn en-r en-sys en-s-gemas" data-tema="fijo">${F.cabCapa('gemas', 'Gemas', sub, 'MCGemas.cerrar()', sal)}
    <div class="en-subs">${T.map(t => `<button type="button" class="${V.tab === t[0] ? 'en-on' : ''}" onclick="MCGemas.abrir('${t[0]}')">${t[1]}</button>`).join('')}</div>${body}</div>`;
  document.body.appendChild(el); el.scrollTop = y; sisCss(el) }
/* css/en/sistema.css se pide al abrir: hasta que llega, la capa no se ve (también la usa pack.js) */
function sisCss(el) { const l = window.FX && FX.css && FX.css('sistema'); if (!l || l.sheet) return; el.style.visibility = 'hidden'; const ok = () => { el.style.visibility = '' }; l.addEventListener('load', ok, { once: true }); l.addEventListener('error', ok, { once: true }); setTimeout(ok, 3000) }
function aviso(t) { if (window.MCAviso) return MCAviso(t); try { xToast(t) } catch (e) { } }

/* ---------- conexión con la Etapa A ---------- */
function enganchar() {
  const E = window.MCEntreno; if (!E || E._gemasD) return; E._gemasD = 1;
  const orig = E._pagar;
  E._pagar = async function (tipo, i, medio) {
    if (medio !== 'gemas') return orig.apply(this, arguments);
    const uso = tipo === 'ent' ? 'entreno_especial' : 'recuperacion_especial';
    const prueba = (tipo === 'ent' ? E.entrenarEspecial : E.recuperarEspecial)(i, 'probar');   /* no cobra: revisa que se pueda */
    if (!prueba || prueba.msg !== '__probar__') { try { closeModal() } catch (e) { } aviso((prueba && prueba.msg) || 'No se pudo.'); return }
    const r = await gastar(uso); if (!r.ok) { try { closeModal() } catch (e) { } aviso(r.msg); return }
    return orig.call(this, tipo, i, 'pagado') };
}
window.MCGemas = { _css: sisCss, saldo, gastar, cobrarSync, video, logro, victoria, refrescar, movimientos, logrosCobrados, videosHoy, enCuenta, pintar, abrir, cerrar, COSTO, VIDEO, VLIM, LOGRO, PACKS,
  _video() { if (videosHoy() >= VLIM) return aviso('Ya viste los 5 videos de hoy.'); verVideo(async ok => { if (!ok) return aviso('Video cancelado: no se sumaron gemas.'); const r = await video(); aviso(r.ok ? `+${VIDEO} gemas` : r.msg); abrir('gratis') }) },
  _leer: () => JSON.parse(JSON.stringify(leer())), _recargar: () => { W = null; return leer().s } };

/* logros nuevos: +10 cada uno (y una animación corta, ver celebraciones.js) */
function conLogros() { try { if (window.MCDatos && MCDatos.alNuevo) MCDatos.alNuevo(ids => ids.forEach(id => logro(id))) } catch (e) { } }
/* al entrar o salir de la cuenta se actualiza el saldo; los logros que ya tenías se cobran (una vez) */
function conCuenta() { try { N() && N().alCambiar(async () => { srv = null; if (enCuenta()) { await refrescar(true); await cobrarLogros() } espejo(); pintar() }) } catch (e) { } }
const oGo = window.go; if (typeof oGo === 'function') window.go = function (id) { try { espejo() } catch (e) { } const r = oGo.apply(this, arguments); try { migrar(); espejo(); pintar(); if (id !== 'match') cerrar() } catch (e) { } return r };
const oCreate = window.createCareer; if (typeof oCreate === 'function') window.createCareer = function () { const r = oCreate.apply(this, arguments); if (aparte()) return r; try { leer().mig = 1; escribir(leer()); espejo(); pintar() } catch (e) { } return r };
/* logros que ya tenías antes de esta versión: se cobran una vez */
async function cobrarLogros() { const G = window.MCDatos ? MCDatos.lista().filter(l => l.fecha).map(l => l.id) : [], cob = new Set(logrosCobrados()); for (const id of G) if (!cob.has(id)) await logro(id) }
window.addEventListener('load', () => setTimeout(async () => { enganchar(); conLogros(); conCuenta(); migrar(); if (enCuenta()) await refrescar(true); await cobrarLogros(); espejo(); pintar() }, 300));
enganchar();
})();
