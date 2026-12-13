/* ===== MODO CARRERA 12.17 · PANTALLAS DE CUENTA (referencias 1 a 8) =====
   Se abren desde el ícono de persona del inicio (sin sesión: Iniciar sesión / Crear cuenta; con sesión: Mi cuenta) y
   el engranaje abre Ajustes. Conectado a la etapa 7 (js/online/nube.js → Supabase con la clave pública; RLS en todo).
   Sin cuenta y sin internet el juego sigue igual: Ajustes, Estadísticas y Logros funcionan con los datos del dispositivo.
   «Estadio de noche»: cada vista es una raíz en-r (cabecera de sección con foto, paneles, filas de opciones, listas, botones;
   estilo en css/en/cuenta.css, perezosa). Las clases viejas (.cfila, .csw, .cpart, .ctab4…) quedan como ganchos de las pruebas. */
(function () {
'use strict';
const N = () => window.MCNube, D = () => window.MCDatos;
const LS = window.localStorage;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const J = (k, d) => { try { const v = JSON.parse(LS.getItem(k)); return v == null ? d : v } catch (e) { return d } };
const W = (k, v) => { try { LS.setItem(k, JSON.stringify(v)); return true } catch (e) { return false } };
const badge = (c, s) => { try { return window.clubBadge ? clubBadge(c, s) : '' } catch (e) { return '' } };
const ses = () => { try { return N() && N().sesion() } catch (e) { return null } };
const fecha = (t, hora) => { if (!t) return '—'; const d = new Date(t); if (isNaN(d)) return '—'; const hoy = new Date(), ay = new Date(Date.now() - 864e5);
  const hh = d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
  if (hora && d.toDateString() === hoy.toDateString()) return 'Hoy, ' + hh; if (hora && d.toDateString() === ay.toDateString()) return 'Ayer, ' + hh;
  return d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: hora ? undefined : 'numeric' }).replace('.', '').replace(/^(\d+) (\w)/, (m, a, b) => a + ' ' + b.toUpperCase()) + (hora ? ', ' + hh : '') };
const toast = t => { const d = document.createElement('div'); d.className = 'ctoast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2800) };   // en el body: no lo borra el redibujo
const version = () => { try { return (window.MCStore && MCStore.APP_VERSION) || window.APP_VERSION || '' } catch (e) { return '' } };

/* ---------- íconos: la familia de línea de la guía (FX.I) + los pocos que no tiene ---------- */
const sv = p => `<svg class="en-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = n => window.FX ? FX.I(n) : '';
const IC = {
  abajo: sv('<path d="M6 9l6 6 6-6"/>'), check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), lapiz: sv('<path d="M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4"/>'),
  candado: sv('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 018 0v3"/>'), puntos: sv('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.2"/>'),
  ojo: sv('<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'), ojoNo: sv('<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>'),
  curva: sv('<path d="M3 17l5-5 4 3 8-8M15 7h5v5"/>'), escudo: sv('<path d="M12 3l8 3v6c0 5-3.5 8-8 9.5C7.5 20 4 17 4 12V6z"/><path d="M8.5 12l2.5 2.5L16 9.5"/>'),
  nube: sv('<path d="M7 18a5 5 0 01-.6-9.96A6 6 0 0118 9a4.5 4.5 0 01-.5 9z"/>'), estrella: sv('<path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z"/>')
};
/* ícono de cada logro (el `ic` de js/cuenta/datos.js → la familia de línea); amarillo si está desbloqueado */
const LIC = { copa: 'cup', pelota: 'ball', medalla: 'cup', globo: 'globe', mano: 'swap', persona: 'user', gente: 'team', cuadro: 'board', calendario: 'cal' };
const lg = l => `<span class="clg${l.fecha ? ' on' : ''}">${LIC[l.ic] ? I(LIC[l.ic]) : IC[{ racha: 'curva', flecha: 'curva', corona: 'estrella' }[l.ic] || l.ic] || I('cup')}</span>`;

/* ---------- estado de la pantalla ---------- */
let V = { p: 'login', pila: [], tab: 'entrar', hoja: null, ver: {} }, PROV = null;
let perfil = null, nube = null, cargando = '';
const host = () => document.getElementById('mcCta');
function abrir(p, o) {
  o = o || {}; let el = host(); if (!el) { el = document.createElement('div'); el.id = 'mcCta'; document.body.appendChild(el); esperarHoja(el);
    el.addEventListener('scroll', () => el.toggleAttribute('data-desliza', el.scrollTop > 2), { passive: true }) }   /* lo que pasa por debajo de las barras: les pone el velo (css/en/cuenta.css) */
  if (!p) p = ses() ? 'cuenta' : 'login';
  if (!ses() && ['cuenta', 'perfil', 'nube', 'privacidad'].includes(p)) p = 'login';
  V = { p, pila: [], tab: o.crear ? 'crear' : 'entrar', hoja: null, ver: {}, msg: o.msg || '', prov: PROV || V.prov, volver: o.volver || null };
  render(); el.scrollTop = 0; refrescar(); entrar(1);
}
/* entrada de la vista (abrir, ir: escalonada; volver: sin escalonado). La de la capa entera la pone la base (js/movimiento.js) */
const entrar = e => { const g = host() && host().querySelector('.cw>.en-r .en-cu,.cw>.en-cta'); if (g && window.MCMov) try { MCMov.entrar(g, { escalonado: !!e }) } catch (x) { } };
/* «Estadio de noche»: la capa deja a la vista las barras del inicio / de la carrera (css/en/cuenta.css). Su hoja es perezosa:
   si todavía no llegó, la capa espera oculta (como mucho 2,5 s) para no verse sin estilo. Tocar una pestaña o el logo la cierra. */
function esperarHoja(el) {
  const l = window.FX && FX.css && FX.css('cuenta'); if (!l || l.sheet) return;
  const ya = () => { el.style.visibility = '' }; el.style.visibility = 'hidden';
  l.addEventListener('load', ya, { once: true }); l.addEventListener('error', ya, { once: true }); setTimeout(ya, 2500);
}
document.addEventListener('click', e => { const el = host(); if (el && !el.querySelector('.chj') && e.target.closest && e.target.closest('#miH .fx-tabs button,#miH .top .logo,nav.nav button,body>header .m12-logo')) cerrar() }, true);
function cerrar() { const el = host(); if (el) el.remove(); V.p = ''; pestana(); try { if (window.MCInicio && document.querySelector('#home.active')) MCInicio.build() } catch (e) { } }
function ir(p, extra) { V.pila.push(V.p); V.p = p; V.hoja = null; V.msg = ''; Object.assign(V, extra || {}); render(); const el = host(); if (el) el.scrollTop = 0; entrar(1); refrescar() }
function atras() { if (V.hoja) { V.hoja = null; render(); return } if (V.pila.length) { V.p = V.pila.pop(); V.msg = ''; render(); const el = host(); if (el) el.scrollTop = 0; entrar(0); return } cerrar() }
/* datos del servidor (si hay sesión y conexión): perfil, nube, estadísticas online y logros */
async function refrescar() {
  const s = ses(); if (!s || !N()) return;
  try { perfil = await N().miPerfil(true) } catch (e) { }
  if (V.p === 'nube' || V.p === 'cuenta') { try { nube = await N().enLaNube(); V.errNube = '' } catch (e) { V.errNube = e.message; if (nube == null) nube = [] } }
  if (['cuenta', 'perfil', 'stats', 'logros'].includes(V.p)) { try { const o = await N().estadisticasOnline(); if (o) { D().guardarOnline(o); D().revisar() } } catch (e) { } }
  render();
}
async function alEntrar() {
  try { D().marcar('cuenta') } catch (e) { }
  try { const r = await N().logrosNube(); D().unir(r || []); const G = D().obtenidos(); await N().subirLogros(Object.keys(G).map(k => ({ logro: k, fecha: G[k] }))) } catch (e) { }
  try { const a = await N().ajustesNube(); if (a && a.ajustes && Object.keys(a.ajustes).length) { const loc = ajustes(); if (!loc._t || Date.parse(a.actualizado) > loc._t) { W(KA, Object.assign({}, a.ajustes, { _t: Date.parse(a.actualizado) })); aplicar() } } else guardarAjustes(ajustes()) } catch (e) { }
}
function render() {
  const el = host(); if (!el) return; const y = el.scrollTop, M = window.MCMov, vj = {};
  if (M && M.on()) el.querySelectorAll('[data-mk]').forEach(n => { vj[n.dataset.mk] = n });
  const hv = M && M.cierra && !V.hoja ? el.querySelector(':scope>.chj:not([data-en-sale])') : null;   /* la hoja que se cierra: sale (MCMov.cierra) */
  const P = { login, cuenta, perfil: pPerfil, nube: pNube, stats, logros, ajustes: pAjustes, acerca, privacidad, texto }[V.p] || login;
  el.className = 'cv-' + V.p;
  el.innerHTML = `<div class="cw">${P === login ? P() : `<div class="en-r en-cta" data-tema="fijo">${P()}</div>`}</div>${V.hoja ? hoja() : ''}${cargando ? `<div class="ccarga"><div class="en-p"><i></i>${esc(cargando)}</div></div>` : ''}`;
  if (V.mantener) el.scrollTop = y; V.mantener = false; pestana();
  /* movimiento: pestañas, segmentados e interruptores [data-mk] conservan su nodo entre repintados (el marcador se desliza y la
     perilla corre); la hoja se arrastra en el celular. Sin movimiento no pasa nada de esto */
  el.querySelectorAll('.en-subs').forEach(s => { const a = s.querySelector('.on'); if (a && s.scrollWidth > s.clientWidth) s.scrollLeft = Math.max(0, a.offsetLeft - 70) });
  if (M) try {
    el.querySelectorAll('[data-mk]').forEach(n => { const o = vj[n.dataset.mk]; if (o) { [...o.attributes].forEach(a => n.hasAttribute(a.name) || o.removeAttribute(a.name)); [...n.attributes].forEach(a => o.setAttribute(a.name, a.value)); o.innerHTML = n.innerHTML; n.replaceWith(o); n = o } if (!n.matches('.en-tg')) M.marcador(n) });
    const b = el.querySelector('.chj>.b'); if (b) M.hoja(b, { cerrar: () => MCCuenta._hoja(null) });
    if (hv) M.cierra(hv, el);
  } catch (e) { }
}
/* la cuenta es parte de ONLINE: mientras está abierta, esa es la pestaña marcada del inicio (al cerrar, MCInicio.build la repone) */
function pestana() {
  const t = document.querySelector('#miH .fx-tabs'); if (!t) return; const on = ['login', 'cuenta', 'perfil', 'nube', 'stats', 'logros'].includes(V.p);
  if (on && !t.dataset.ctaAntes) { const b = t.querySelector('button.on'); t.dataset.ctaAntes = (b && b.dataset.k) || '-' }
  const k = on ? 'online' : t.dataset.ctaAntes; if (!k) return; if (!on) delete t.dataset.ctaAntes;
  t.querySelectorAll('button[data-k]').forEach(b => { const s = b.dataset.k === k; b.classList.toggle('on', s); b.setAttribute('aria-selected', s) });
  window.MCMov && MCMov.marcador(t);
}
const volver = () => `<button type="button" class="cat" onclick="MCCuenta._atras()" aria-label="Atrás">${I('back')}</button>`;
/* piezas de la guía: cabecera de sección con su foto (la flecha se ve en el celular y, en compu, si hay a dónde volver), panel con
   título, rótulo, fila de opciones (botón si lleva a algún lado), interruptor, sub-pestañas y dato */
const cab = (f, t, sub, der) => `<div class="en-p en-sh en-noche ccab${V.pila.length ? ' cpila' : ''}">${window.FX ? FX.foto(f) : ''}${volver()}<h1 class="en-tt">${esc(t)}</h1>${sub ? `<div class="en-ts">${esc(sub)}</div>` : ''}${der ? `<div class="en-rt">${der}</div>` : ''}</div>`;   /* <div>: css/mc12-diseno.css oculta todo <header> en el inicio */
const pan = (t, cuerpo, cls, der) => `<section class="en-p${cls ? ' ' + cls : ''}"><div class="en-hd">${t}${der || ''}</div>${cuerpo}</section>`;
const rot = t => `<div class="en-lbl">${t}</div>`;
const kpi = (r, v, c) => `<div class="en-kpi"><small>${r}</small><b${c ? ` class="${c}"` : ''}>${v}</b></div>`;
const tx = (t, s) => `<span class="en-tx"><h5>${t}</h5>${s ? `<p>${s}</p>` : ''}</span>`;
const fila = (t, s, on, extra, cls) => `<button type="button" class="en-opt cfila${cls ? ' ' + cls : ''}" onclick="${on}">${tx(t, s)}${extra || ''}${I('der')}</button>`;
const sw = (on, l, k, f) => `<button type="button" class="en-tg csw${on ? ' en-on on' : ''}" role="switch" aria-checked="${!!on}" aria-label="${l}" data-mk="${k}" onclick="${f}"></button>`;
const subs = (k, L, t, f) => `<div class="en-subs ctab4" role="tablist" data-mk="${k}">${L.map(([c, l]) => `<button type="button" role="tab" aria-selected="${t === c}" class="${t === c ? 'en-on on' : ''}" onclick="MCCuenta.${f}('${c}')">${l}</button>`).join('')}</div>`;
const avatar = (p, ed) => { const url = p && p.avatar && N() ? N().urlAvatar(p.avatar) : ''; return `<div class="cav${ed ? ' ed' : ''}">${url ? `<img src="${esc(url)}" alt="Tu foto">` : `<span class="vac">${I('user')}</span>`}${ed ? `<button type="button" class="lap" onclick="MCCuenta._foto()" aria-label="Cambiar foto">${IC.lapiz}</button>` : ''}</div>` };
const nombre = () => (perfil && perfil.usuario) || (ses() && ses().user && (ses().user.usuario || (ses().user.email || '').split('@')[0])) || 'Manager';
const idCorto = () => ((ses() && ses().user && ses().user.id) || '').replace(/-/g, '').slice(0, 8);
/* quién: foto, usuario e ID (Mi cuenta, Mi perfil) */
const quien = (ed, mas) => `<div class="en-p cqn">${avatar(perfil, ed)}<div class="cnom"><b>${esc(nombre())}</b><small>ID: ${esc(idCorto())}</small></div>${mas || ''}</div>`;

/* ---------- 1) INICIAR SESIÓN / CREAR CUENTA ---------- */
/* «Estadio de noche» (diseno/objetivo/cuenta-h|v): foto `cuenta` con «Jugá online» y las ventajas + el formulario (css/en/cuenta.css).
   Los ganchos viejos (.ctabs2, .cin, .crec, .cbtn, .cprov, .cat, #cEm…) siguen: las pruebas de comportamiento los usan. */
function login() {
  const cr = V.tab === 'crear', P = V.prov || {}, F = window.FX, I = n => F ? F.I(n) : '';
  const tab = (k, l, on) => `<button type="button" role="tab" aria-selected="${on}" class="${on ? 'en-on on' : ''}" onclick="MCCuenta._tab('${k}')">${l}</button>`;
  const prov = (k, l) => { const on = !!P[k]; return `<button type="button" class="en-btn cprov${on ? '' : ' pr'}" onclick="MCCuenta._oauth('${k}')">${l}${on ? '' : '<em>Próximamente</em>'}</button>` };
  return `<div class="en-r en-main en-s-cuenta" data-tema="fijo"><div class="en-g2c en-cu">
  <div class="en-p en-cuh en-noche">${F ? F.foto('cuenta') : ''}${volver()}<h1 class="en-tt">JUEGA ONLINE</h1><ul><li>Guardá tu progreso en la nube</li><li>Ligas y torneos con amigos</li><li>Tus títulos en todos tus dispositivos</li></ul></div>
  <div class="en-p en-fm2"><div class="en-sg ctabs2" role="tablist" data-mk="lt">${tab('entrar', 'Iniciar Sesión', !cr)}${tab('crear', 'Crear Cuenta', cr)}</div>
  ${cr ? `<label class="en-fld cin">${I('user')}<input id="cUsr" placeholder="Nombre de usuario" autocomplete="username" maxlength="20" value="${esc(V.ver.usr || '')}" oninput="MCCuenta._v('usr',this.value)"></label>` : ''}
  <label class="en-fld cin">${I('mail')}<input id="cEm" type="email" placeholder="Correo electrónico" autocomplete="email" value="${esc(V.ver.em || '')}" oninput="MCCuenta._v('em',this.value)"></label>
  <label class="en-fld cin">${I('gear')}<input id="cPw" type="${V.ver.ojo ? 'text' : 'password'}" placeholder="Contraseña" autocomplete="${cr ? 'new-password' : 'current-password'}" value="${esc(V.ver.pw || '')}" oninput="MCCuenta._v('pw',this.value)"><button type="button" class="ojo" onclick="event.preventDefault();MCCuenta._ojo()" aria-label="${V.ver.ojo ? 'Ocultar' : 'Mostrar'} contraseña">${V.ver.ojo ? IC.ojo : IC.ojoNo}</button></label>
  ${cr ? '<p class="cnota">Usuario: 3 a 20 letras minúsculas, números o "_" (es único). Contraseña: 6 caracteres o más.</p>' : `<div class="en-rw2 crec"><label><input type="checkbox" id="cRec" ${V.ver.rec === false ? '' : 'checked'} onchange="MCCuenta._v('rec',this.checked)"><i class="en-ckb">✓</i>Recordarme</label><button type="button" onclick="MCCuenta._olvido()">¿Olvidaste tu contraseña?</button></div>`}
  ${V.msg ? `<div class="cmsg${V.msgOk ? ' ok' : ''}" role="status">${esc(V.msg)}</div>` : ''}
  <button type="button" class="en-btn en-y cbtn" onclick="MCCuenta._${cr ? 'crear' : 'entrar'}()">${cr ? 'Crear Cuenta' : 'Iniciar Sesión'}</button>
  <div class="en-or">o continuá con</div><div class="en-soc">${prov('google', 'Google')}${prov('apple', 'Apple')}</div>
  ${!N() || !N().configurado() ? '<p class="cnota c">El online no está configurado en esta versión: el juego funciona igual sin cuenta.</p>' : ''}</div>
</div></div>`;
}

/* ---------- 2) MI CUENTA ---------- */
function cuenta() {
  const L = [['Perfil', 'Editá tu nombre, foto y datos', 'perfil'], ['Guardado en la nube', 'Respaldá y sincronizá tus partidas', 'nube'], ['Estadísticas', 'Tu progreso y logros', 'stats'],
    ['Logros', 'Desafíos y recompensas', 'logros'], ['Ajustes', 'Idioma, sonido y preferencias', 'ajustes'], ['Acerca de', 'Versión, novedades y soporte', 'acerca']];
  return cab('cuenta', 'Mi cuenta', 'Tu perfil, la nube, tus estadísticas y tus logros.') + `<div class="en-g2c cg2">
  ${quien(true, `<button type="button" class="en-btn cbtn2" onclick="MCCuenta._hoja('salir')">Cerrar Sesión</button>`)}
  <div class="en-p en-lst">${L.map(([t, s, p]) => fila(t, s, `MCCuenta._ir('${p}')`)).join('')}</div></div>`;
}

/* ---------- 3) MI PERFIL ---------- */
function pPerfil() {
  const s = ses() || {}, u = s.user || {}, O = D().online(), L = D().lista().filter(l => l.id !== 'leyenda');
  const rec = L.filter(l => l.fecha).sort((a, b) => b.fecha - a.fecha).concat(L.filter(l => !l.fecha)).slice(0, 4);
  const pais = (perfil && perfil.pais) || '', pa = PAISES.find(x => x[1] === pais);
  return cab('cuenta', 'Mi perfil', 'Tu foto, tus datos y tu país.') + `<div class="en-g2c cg2"><div class="en-col">${quien(true)}
  ${pan('Datos de la cuenta', `<div class="cdat">
   <button type="button" class="en-opt" onclick="MCCuenta._hoja('email')">${tx('Correo', esc(u.email || '—'))}${IC.lapiz}</button>
   <button type="button" class="en-opt" onclick="MCCuenta._hoja('usuario')">${tx('Nombre de usuario', esc(nombre()))}${IC.lapiz}</button>
   <label class="en-opt cpais">${tx('País', pa ? bandera(pa[0]) + ' ' + esc(pais) : 'Elegí tu país')}${IC.abajo}<select onchange="MCCuenta._pais(this.value)" aria-label="País">${['<option value="">— País —</option>'].concat(PAISES.map(([c, n]) => `<option value="${esc(n)}"${n === pais ? ' selected' : ''}>${bandera(c)} ${esc(n)}</option>`)).join('')}</select></label></div>`, 'en-lst')}</div>
  <div class="en-col">${pan('Estadísticas online', `<div class="c3 ckp">${kpi('Partidas online', O.partidas)}${kpi('Victorias', O.victorias)}<button type="button" class="en-kpi" onclick="MCCuenta._amigos()"><small>Amigos</small><b>${O.amigos}</b></button></div>`)}
  ${pan('Logros', `<div class="cesc4">${rec.map(l => `<button type="button" class="en-opt" onclick="MCCuenta._ir('logros')">${lg(l)}${tx(esc(l.nombre), l.fecha ? 'Desbloqueado · ' + fecha(l.fecha) : 'Bloqueado')}</button>`).join('')}</div>`, 'en-lst', `<button type="button" class="cvt" onclick="MCCuenta._ir('logros')">Ver todos</button>`)}</div></div>`;
}

/* ---------- 4) GUARDADO EN LA NUBE ---------- */
function estadoFila(r) { const loc = N().local(r.carrera), k = N().clasificar(loc, r, N().metas()[r.carrera]);
  return k === 'igual' ? ['ok', 'Sincronizada'] : k === 'subir' ? ['sube', 'Hay cambios en este dispositivo'] : k === 'bajar' ? ['baja', loc ? 'Más nueva en la nube' : 'Solo en la nube'] : ['conf', 'Cambió en los dos lados'] }
function pNube() {
  const on = N().auto(), L = nube || [];
  return cab('cuenta', 'Guardado en la nube', 'Sincronizá tus partidas y progresos para no perder nada y jugá en cualquier dispositivo.', nube == null ? '' : kpi('En la nube', L.length)) + `<div class="en-g2c cg2"><div class="en-col">
  <div class="en-p en-lst"><div class="en-opt csync">${tx(on ? 'Sincronización activa' : 'Sincronización apagada', on ? 'Tu cuenta está conectada y tus partidas se guardan automáticamente.' : 'Tus partidas se suben solo cuando tocás «Subir partida».')}${sw(on, 'Sincronización automática', 'auto', 'MCCuenta._auto()')}</div></div>
  ${pan('Partidas guardadas en la nube', `${V.errNube ? `<div class="cmsg">${esc(V.errNube)}</div>` : ''}${nube == null ? '<p class="cvac">Cargando…</p>' : L.length ? L.map(r => { const [k, t] = estadoFila(r);
     return `<div class="en-lr cpart">${badge(r.club, 32)}<span class="pt"><b>${esc(r.club || r.nombre || r.carrera)}</b><small>${esc(r.nombre && r.nombre !== r.club ? r.nombre + ' · ' : 'Modo Carrera · ')}Temporada ${r.temporada || '—'} · ${fecha(r.actualizado, true)}</small><small class="pe ${k}">${t}</small></span><button type="button" class="en-btn pm" onclick="MCCuenta._menuNube('${esc(r.carrera)}')" aria-label="Opciones de ${esc(r.club)}">${IC.puntos}</button></div>` }).join('') : '<p class="cvac">Todavía no subiste ninguna partida.</p>'}`, 'cnb')}
  <div class="en-acts cacts"><button type="button" class="en-btn en-y cbtn" onclick="MCCuenta._hoja('subir')">Subir Partida a la Nube</button><button type="button" class="en-btn cbtn2" onclick="MCCuenta._hoja('bajar')">Descargar Partida de la Nube</button></div></div>
  <div class="en-col">${pan('Beneficios', ['No perdés tus partidas', 'Jugá en otros dispositivos', 'Sincronización automática'].map(t => `<div class="en-opt">${IC.check}${tx(t)}</div>`).join(''), 'en-lst')}</div></div>`;
}

/* ---------- 5) ESTADÍSTICAS ---------- */
function stats() {
  const E = D().estadisticas(), t = V.st || 'general', s = ses(), O = E.online;
  const desde = (perfil && perfil.creado) || (s && s.user && s.user.creado) || (isFinite(E.carrera.desde) ? E.carrera.desde : null);
  const G = t === 'online' ? { pj: O.partidas, w: O.victorias, d: O.empates, l: O.derrotas } : t === 'carrera' ? { pj: E.carrera.pj, w: E.carrera.w, d: E.carrera.d, l: E.carrera.l } : E.general;
  const ef = G.pj ? Math.round(100 * (3 * G.w + G.d) / (3 * G.pj)) : 0, dato = (t2, v) => `<div class="en-opt">${tx(t2)}<b class="en-dato">${v}</b></div>`;
  const yo = `<section class="en-p cperf"><div class="pa">${avatar(s ? perfil : null)}${tx(esc(s ? nombre() : 'Sin cuenta'), s ? 'ID: ' + esc(idCorto()) : 'Datos de este dispositivo')}</div>
   <div class="pi">${dato('Miembro desde', desde ? fecha(desde) : '—')}${dato('Partidas jugadas', t === 'online' ? O.partidas : t === 'carrera' ? E.carrera.pj : E.general.pj)}${dato(t === 'online' ? 'Competencias online' : 'Temporadas completadas', t === 'online' ? O.competencias : E.carrera.temporadas)}</div></section>`;
  const h = cab('cuenta', 'Estadísticas', 'Tu rendimiento como manager en MODO CARRERA') + subs('st', [['general', 'General'], ['carrera', 'Modo Carrera'], ['online', 'Online'], ['logros', 'Logros']], t, '_st');
  const arriba = (k4, mas) => `<div class="en-g2c cg2">${yo}<div class="en-col"><div class="c4t">${k4}</div>${mas || ''}</div></div>`;
  if (t === 'logros') { const L = D().lista(), n = L.filter(l => l.fecha).length;
    return h + arriba(kpi('Obtenidos', n, 'ok') + kpi('Bloqueados', L.length - n) + kpi('Progreso', Math.round(100 * n / L.length) + '%', 'y') + kpi('Este mes', L.filter(l => l.fecha && Date.now() - l.fecha < 30 * 864e5).length),
      `<button type="button" class="en-btn cbtn" onclick="MCCuenta._ir('logros')">Ver todos los logros</button>`) }
  const k4 = kpi('Victorias', G.w, 'ok') + kpi('Empates', G.d) + kpi('Derrotas', G.l, 'red') + kpi('Efectividad', ef + '%', 'y');
  if (t === 'online') return h + arriba(k4, pan('Online', `<div class="c3">${kpi('Títulos online', O.titulos)}${kpi('Goles', O.goles)}${kpi('Amigos', O.amigos)}</div>${s ? '' : '<p class="cnota">Iniciá sesión para ver tus partidos online.</p>'}`));
  const T = E.titulos, otros = t === 'carrera' ? 0 : T.otros, tot = T.ligas + T.copas + T.intl + otros, ev = E.carrera.evolucion.slice(-12), C = E.carrera;
  return h + arriba(k4) + `<div class="en-g2c cg2"><div class="en-col">
  ${pan('Títulos obtenidos', `<div class="c4">${[[T.ligas, 'Ligas', 'cup'], [T.copas, 'Copas nacionales', 'cup'], [T.intl, 'Copas internacionales', 'globe'], [otros, 'Otros torneos', 'board']].map(([v, l, i]) => `<div class="en-kpi${v ? ' on' : ''}">${I(i)}<small>${l}</small><b>${v}</b></div>`).join('')}</div>`, '', `<span class="ctot">Total: ${tot}</span>`)}
  ${pan('Récords personales', `<div class="c3 rec">${kpi('Mayor victoria', C.mayor ? C.mayor.gf + ' - ' + C.mayor.gc : '—')}${kpi('Mayor racha', C.racha ? C.racha + ' victoria' + (C.racha > 1 ? 's' : '') : '—')}${kpi('Mejor temporada', C.mejor ? C.mejor.pts + ' puntos' : '—')}</div>`)}</div>
  ${pan('Evolución de rendimiento', ev.length ? grafico(ev) : '<p class="cvac">Todavía no hay datos: jugá partidos en Modo Carrera.</p>', 'cevo')}</div>`;
}
/* efectividad por temporada: línea amarilla sobre la grilla (los colores, en css/en/cuenta.css) */
function grafico(ev) {
  const W2 = 320, H2 = 130, x0 = 34, y0 = 10, w = W2 - x0 - 10, hh = H2 - y0 - 24, n = ev.length, X = i => x0 + (n === 1 ? w / 2 : i * w / (n - 1)), Y = v => y0 + hh * (1 - v / 100);
  const pts = ev.map((e, i) => `${X(i).toFixed(1)},${Y(e.ef).toFixed(1)}`).join(' '), u = ev[n - 1];
  return `<svg viewBox="0 0 ${W2} ${H2}" class="cgraf" role="img" aria-label="Efectividad por temporada">
  ${[0, 25, 50, 75, 100].map(v => `<text x="${x0 - 6}" y="${Y(v) + 3}" text-anchor="end">${v}%</text><path class="gl" d="M${x0} ${Y(v)}H${x0 + w}"/>`).join('')}
  <polygon class="ga" points="${X(0)},${y0 + hh} ${pts} ${X(n - 1)},${y0 + hh}"/><polyline class="gp" points="${pts}"/>
  ${ev.map((e, i) => `<circle class="gc" cx="${X(i)}" cy="${Y(e.ef)}" r="3"/><text x="${X(i)}" y="${H2 - 6}" text-anchor="middle">T${i + 1}</text>`).join('')}
  <g transform="translate(${Math.min(X(n - 1), W2 - 26)} ${Math.max(14, Y(u.ef) - 12)})"><rect class="gc" x="-20" y="-12" width="40" height="17" rx="2"/><text y="1" text-anchor="middle" class="tg">${u.ef}%</text></g></svg>`
}

/* ---------- 6) LOGROS ---------- */
function logros() {
  const L = D().lista(), t = V.lt || 'todos', ley = L.find(l => l.id === 'leyenda'), base = L.filter(l => l.id !== 'leyenda');
  const vis = t === 'todos' ? base : base.filter(l => l.cat === t), n = base.filter(l => l.fecha).length, pc = Math.round(100 * n / base.length);
  const rec = base.filter(l => l.fecha).sort((a, b) => b.fecha - a.fecha).slice(0, 3);
  const cats = (t === 'todos' ? ['carrera', 'online', 'especiales', 'trayectoria'] : [t]), bar = p => `<span class="en-bar cbar"><i style="width:${p}%"></i></span>`;
  const fl = l => `<div class="en-opt cl${l.fecha ? '' : ' no'}">${lg(l)}${tx(esc(l.nombre), esc(l.desc))}<em>${l.fecha ? fecha(l.fecha) : IC.candado}</em></div>`;
  return cab('titulos', 'Logros', 'Completá desafíos, alcanzá metas y demostrá tu habilidad como manager.', kpi('Obtenidos', n + ' / ' + base.length)) + subs('lt', [['todos', 'Todos'], ['carrera', 'Modo Carrera'], ['online', 'Online'], ['especiales', 'Especiales']], t, '_lt') + `<div class="en-g2c cg2"><div class="en-col">
  ${pan('Progreso general', `<div class="cpg"><p><span>${n}</span> / ${base.length} logros</p>${bar(pc)}<em>${pc}%</em></div>`, 'cprog')}
  ${pan('Logros recientes', rec.length ? `<div class="crec3">${rec.map(fl).join('')}</div>` : '<p class="cvac">Todavía no desbloqueaste logros: ¡jugá un partido!</p>', 'en-lst')}
  ${pan('Logro destacado', `<div class="en-opt cl${ley.fecha ? '' : ' no'}">${lg(ley)}${tx(esc(ley.nombre), esc(ley.desc))}<em>${ley.fecha ? '100' : pc}%</em></div>`, 'en-lst cdest')}</div>
  ${pan('Categorías', cats.map(c => { const X = base.filter(l => l.cat === c), k = X.filter(l => l.fecha).length, p = X.length ? Math.round(100 * k / X.length) : 0, ab = V.cat === c;
    return `<button type="button" class="en-opt ccat${ab ? ' ab' : ''}" onclick="MCCuenta._cat('${c}')"><span class="en-tx"><h5>${D().CAT[c]}</h5>${bar(p)}</span><b class="en-dato">${k} / ${X.length}</b>${ab ? IC.abajo : I('der')}</button>
    ${ab ? `<div class="clist">${X.map(fl).join('')}</div>` : ''}` }).join('') + (t !== 'todos' ? `<div class="clist">${vis.map(fl).join('')}</div>` : ''), 'en-lst')}</div>`;
}

/* ---------- 7) AJUSTES ---------- */
const KA = 'mc_ajustes_v1';
const AJ0 = { dificultad: 'Normal', velocidad: 2, estilo: 'completo', tema: 'dorado', modo: 'oscuro', texto: 'medio', musica: true, efectos: true, idioma: 'es', region: 'Argentina' };
const OPC = {
  dificultad: ['Dificultad', [['Normal', 'Normal', 'Como siempre'], ['Difícil', 'Difícil', 'Menos presupuesto y fichajes más caros'], ['Experto', 'Experto', 'Para los que buscan un desafío']]],
  velocidad: ['Velocidad de simulación', [[1, 'x1', 'Los partidos van más lentos'], [2, 'x2', 'Normal'], [4, 'x4', 'Lo más rápido']]],
  estilo: ['Estilo de simulación', [['completo', 'Realista', 'Partido completo en la cancha'], ['mejores', 'Mejores jugadas', 'Solo las jugadas que marcás'], ['simular', 'Solo resultado', 'Directo al resultado con estadísticas']]],
  modo: ['Modo', [['oscuro', 'Oscuro', ''], ['claro', 'Claro', 'Fondo claro y tarjetas blancas']]],
  texto: ['Tamaño de texto', [['chico', 'Chico', ''], ['medio', 'Medio', ''], ['grande', 'Grande', '']]],
  idioma: ['Idioma', [['es', 'Español', ''], ['en', 'English', ''], ['he', 'עברית', '']]]
};
const lbl = (k, v) => { const o = (OPC[k] || [0, []])[1].find(x => x[0] === v); return o ? o[1] : v };
function ajustes() { const a = Object.assign({}, AJ0, J(KA, {})); try { a.idioma = (window.currentLang && currentLang()) || a.idioma } catch (e) { } try { if (typeof career !== 'undefined' && career && career.difficulty) a.dificultad = career.difficulty } catch (e) { } return a }
function guardarAjustes(a) { a._t = Date.now(); W(KA, a); aplicar(); if (ses() && N()) N().guardarAjustesNube(Object.fromEntries(Object.entries(a).filter(([k]) => k !== '_t'))).catch(() => null) }
/* aplica todo de verdad */
function aplicar() {
  const a = ajustes(), h = document.documentElement;
  h.dataset.tema = a.tema; h.classList.toggle('mc-claro', a.modo === 'claro'); h.dataset.texto = a.texto;
  try { const v = J('mc_ver_partido', {}); if (v.modo !== a.estilo) { v.modo = a.estilo; W('mc_ver_partido', v) } } catch (e) { }
  try { if (typeof career !== 'undefined' && career && career.difficulty !== a.dificultad && J(KA, {}).dificultad) { career.difficulty = a.dificultad; if (window.save) save() } } catch (e) { }
  try { const s = document.getElementById('difficulty'); if (s && [...s.options].some(o => o.value === a.dificultad)) s.value = a.dificultad } catch (e) { }
}
/* velocidad: cada partido nuevo arranca con la elegida */
const oCM = window.createMatch; if (typeof oCM === 'function') window.createMatch = function () { const r = oCM.apply(this, arguments); try { const v = +ajustes().velocidad; if ([1, 2, 4].includes(v)) matchSpeed = v } catch (e) { } return r };
function pAjustes() {
  const a = ajustes(), s = ses(), sinc = s ? (N().auto() ? 'Sincronizado' : 'Manual') : 'Sin cuenta';
  const v = t => `<span class="fv">${t}</span>`, op = (t, k, pre) => fila(t, '', `MCCuenta._opc('${k}')`, v((pre || '') + esc(lbl(k, a[k]))));
  const tg = (t, k) => `<div class="en-opt cfila">${tx(t)}${sw(a[k], t, 'aj-' + k, `MCCuenta._aj('${k}',${!a[k]})`)}</div>`;
  return cab('cuenta', 'Ajustes', 'Personalizá tu experiencia de juego.') + `<div class="en-g2c cg2"><div class="en-col">
  ${rot('Cuenta')}<div class="en-p en-lst">${fila('Perfil', '', s ? "MCCuenta._ir('perfil')" : "MCCuenta._ir('login')", s ? '' : v('Iniciar sesión'))}
   ${fila('Guardado en la nube', '', s ? "MCCuenta._ir('nube')" : "MCCuenta._ir('login')", `<span class="fv${s && N().auto() ? ' ok' : ''}">${s && N().auto() ? IC.check : ''}${sinc}</span>`)}
   ${fila('Privacidad y seguridad', '', s ? "MCCuenta._ir('privacidad')" : "MCCuenta._texto('privacidad')")}</div>
  ${rot('Juego')}<div class="en-p en-lst">${op('Dificultad', 'dificultad')}${op('Velocidad de simulación', 'velocidad')}${op('Estilo de simulación', 'estilo')}
   ${fila('Más opciones del juego', 'Moneda, duración, lesiones y gestión del club', 'MCCuenta._mas()')}</div>
  ${rot('Sonido')}<div class="en-p en-lst">${tg('Música de fondo', 'musica')}${tg('Efectos de sonido', 'efectos')}<p class="en-opt cnota">El juego todavía no tiene sonidos: tu preferencia queda guardada para cuando los tenga.</p></div></div>
  <div class="en-col">${rot('Apariencia')}<div class="en-p en-lst">
   <div class="en-opt cfila">${tx('Tema')}<div class="en-sg ctem" role="group" aria-label="Tema" data-mk="tema">${[['dorado', '#F2C230', 'Dorado'], ['grafito', '#2c3038', 'Grafito'], ['blanco', '#eef1f6', 'Blanco']].map(([k, c, l]) => `<button type="button" class="${a.tema === k ? 'en-on on' : ''}" aria-pressed="${a.tema === k}" onclick="MCCuenta._aj('tema','${k}')" aria-label="Tema ${k}"><i style="background:${c}"></i>${l}</button>`).join('')}</div></div>
   ${op('Modo', 'modo')}${op('Tamaño de texto', 'texto')}</div>
  ${rot('Idioma y región')}<div class="en-p en-lst">${op('Idioma', 'idioma', bandera({ es: 'ES', en: 'GB', he: 'IL' }[a.idioma] || 'ES') + ' ')}
   <label class="en-opt cfila cpais2">${tx('Región')}${v(esc(a.region))}${I('der')}<select onchange="MCCuenta._aj('region',this.value)" aria-label="Región">${PAISES.map(([c, n]) => `<option${n === a.region ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>
  <div class="en-acts cbt2"><button type="button" class="en-btn cbtn2" onclick="MCCuenta._ir('acerca')">Acerca de</button>${s ? `<button type="button" class="en-btn cbtn2 rojo" onclick="MCCuenta._hoja('salir')">Cerrar sesión</button>` : `<button type="button" class="en-btn en-y cbtn2" onclick="MCCuenta._ir('login')">Iniciar sesión</button>`}</div></div></div>`;
}
function privacidad() {
  const pw = (id, ph) => `<label class="en-fld cin">${IC.candado}<input id="${id}" type="password" placeholder="${ph}" autocomplete="new-password"></label>`;
  return cab('cuenta', 'Privacidad y seguridad', 'Tu contraseña, tus datos y tu cuenta.') + `${V.msg ? `<div class="cmsg${V.msgOk ? ' ok' : ''}" role="status">${esc(V.msg)}</div>` : ''}<div class="en-g2c cg2"><div class="en-col">
  ${pan('Cambiar contraseña', `<div class="cfm">${pw('cPw1', 'Contraseña nueva')}${pw('cPw2', 'Repetí la contraseña')}<button type="button" class="en-btn en-y cbtn" onclick="MCCuenta._clave()">Guardar contraseña</button></div>`)}
  ${pan('Tus datos', fila('Política de privacidad', 'Qué guardamos y para qué', "MCCuenta._texto('privacidad')") + fila('Términos y condiciones', '', "MCCuenta._texto('terminos')"), 'en-lst')}</div>
  ${pan('Borrar mi cuenta', `<div class="cfm"><p class="cnota">Se borran tu cuenta, tu perfil, tu foto, tus partidas en la nube, tus logros de la cuenta, tus amistades y tus ligas online. Las carreras guardadas en este dispositivo no se tocan.</p>
   <button type="button" class="en-btn cbtn2 rojo" onclick="MCCuenta._hoja('borrar')">Borrar mi cuenta</button></div>`, 'crojo')}</div>`;
}

/* ---------- 8) ACERCA DE ---------- */
const NOVEDADES = [
  ['12.17', 'Pantallas de cuenta: iniciar sesión y crear cuenta, Mi cuenta, perfil con foto y país, guardado en la nube, estadísticas y logros reales, ajustes y Acerca de.'],
  ['12.16', 'Zona de cada torneo personalizado: partidos con ▶ en el motor v3, tabla, calendario, equipos editables, eliminatorias, cuadro, resumen de cada partido y menú ⋮. Inicio sin fotos y a la escala de la referencia; el juego se actualiza solo.'],
  ['12.15', 'Rediseño del inicio y del asistente de torneos personalizados.'],
  ['12.14', 'Cuentas, guardado en la nube, amigos, ligas y torneos online (Supabase).']];
const TEXTOS = {
  novedades: ['Novedades de esta versión', () => NOVEDADES.map(([v, t]) => `<h3>Versión ${v}</h3><p>${esc(t)}</p>`).join('')],
  manual: ['Manual del juego', () => `<h3>Modo Carrera</h3><p>Elegí un club de cualquier liga del mundo y manejalo temporada a temporada: plantel, tácticas, fichajes, finanzas y competiciones. Cada partido se juega en la cancha con el motor v3 (22 jugadores y la pelota); el resto de la fecha se simula.</p>
   <h3>Partidos</h3><p>Antes de cada partido elegís cómo verlo: partido completo (con la duración que quieras), mejores jugadas o simular directo. Durante el partido podés hacer cambios y tocar la táctica.</p>
   <h3>Torneos personalizados</h3><p>Armá un torneo con clubes de cualquier liga (liga, grupos + eliminatorias, eliminatoria directa o liga + playoffs) y jugalo aparte de tu carrera. Cada partido se puede jugar con ▶ o simular la fecha.</p>
   <h3>Online</h3><p>Con una cuenta guardás tus partidas en la nube, sumás amigos y jugás ligas y torneos online por fechas. Sin cuenta el juego funciona igual.</p>
   <h3>Logros y estadísticas</h3><p>Salen de tus partidas reales. Los logros se desbloquean solos al jugar y se guardan en tu cuenta.</p>`],
  faq: ['Preguntas frecuentes', () => [['¿Necesito cuenta para jugar?', 'No. La cuenta es opcional: sirve para guardar en la nube, jugar online y sumar amigos.'], ['¿Funciona sin internet?', 'Sí. Todo el juego funciona sin conexión; lo online se sincroniza cuando vuelve internet.'],
    ['¿Cómo sigo mi carrera en otro dispositivo?', 'Entrá con la misma cuenta, abrí Guardado en la nube y tocá Descargar partida.'], ['¿Qué pasa si jugué en dos dispositivos?', 'El juego te pregunta cuál versión conservar; la otra queda como respaldo en el dispositivo.'],
    ['¿Cómo se actualiza el juego?', 'Solo: cuando hay una versión nueva se carga sola en el inicio o te avisa con un botón para actualizar.'], ['¿Cómo borro mi cuenta?', 'Ajustes → Privacidad y seguridad → Borrar mi cuenta.']].map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')],
  contacto: ['Contacto y soporte', () => `<p class="cbor">BORRADOR para revisar: falta completar el canal oficial de soporte de Biner Studio (correo o formulario).</p><p>Si algo no funciona, contanos qué pasó y en qué pantalla. Para ayudarte, copiá esta información y mandala junto con tu consulta:</p>
   <pre class="cpre">Versión ${esc(version())}\n${esc(navigator.userAgent)}</pre><button type="button" class="en-btn cbtn2" onclick="MCCuenta._copiarInfo()">Copiar información</button>`],
  terminos: ['Términos y condiciones', () => `<p class="cbor">BORRADOR para revisar por un profesional antes de publicarlo.</p>
   <h3>1. El juego</h3><p>MODO CARRERA es un juego de gestión de fútbol desarrollado por Biner Studio. Los nombres de clubes, ligas y jugadores se usan con fines de simulación; los planteles generados no corresponden a personas reales.</p>
   <h3>2. Cuenta</h3><p>La cuenta es opcional. Sos responsable de la seguridad de tu contraseña y de lo que se haga con tu cuenta. Tu nombre de usuario no puede ser ofensivo ni hacerse pasar por otra persona.</p>
   <h3>3. Juego online</h3><p>Los resultados de las ligas y torneos online los calcula el servidor. Está prohibido intentar alterar resultados, usar programas para hacer trampa o molestar a otros usuarios; podemos suspender cuentas que lo hagan.</p>
   <h3>4. Contenido</h3><p>Las fotos que subas deben ser tuyas o tener permiso para usarlas. No subas contenido ilegal u ofensivo.</p>
   <h3>5. Servicio</h3><p>El juego se ofrece tal como está. Podemos cambiar o discontinuar funciones online; las carreras guardadas en tu dispositivo siguen siendo tuyas.</p>
   <h3>6. Baja</h3><p>Podés borrar tu cuenta en cualquier momento desde Ajustes → Privacidad y seguridad.</p>`],
  privacidad: ['Política de privacidad', () => `<p class="cbor">BORRADOR para revisar por un profesional antes de publicarlo.</p>
   <h3>Qué guardamos</h3><p>Si creás una cuenta: tu correo, tu nombre de usuario, tu país y tu foto (si las cargás), tus partidas subidas a la nube, tus logros, tus ajustes, tus amistades y tus ligas online. Sin cuenta, todo queda solo en tu dispositivo.</p>
   <h3>Para qué</h3><p>Solo para que funcionen la cuenta, la nube y el juego online. No vendemos tus datos ni los usamos para publicidad.</p>
   <h3>Quién los ve</h3><p>Tus partidas, ajustes y logros solo los ves vos. Tu nombre de usuario, país y foto los pueden ver otros usuarios con cuenta (por ejemplo, al buscar amigos). Los datos se guardan en Supabase con reglas de acceso por usuario.</p>
   <h3>Tus derechos</h3><p>Podés cambiar tus datos en Mi perfil y borrar tu cuenta con todos sus datos desde Ajustes → Privacidad y seguridad.</p>`]
};
function acerca() {
  const MC = `<img class="mc-app" src="assets/marca/icono-redondeado.svg" width="88" height="88" alt="">`;
  const it = [['Novedades de esta versión', 'novedades'], ['Manual del juego', 'manual'], ['Preguntas frecuentes (FAQ)', 'faq'], ['Contacto y soporte', 'contacto'], ['Términos y condiciones', 'terminos'], ['Política de privacidad', 'privacidad']];
  return cab('cuenta', 'Acerca de', 'Información del juego, versión y créditos.') + `<div class="en-g2c cg2"><div class="en-col">
  <section class="en-p cap"><div class="ap">${MC}${tx('MODO CARRERA', 'Manager de Fútbol')}<span class="en-tag cver">Versión ${esc(version() || '—')}</span></div>
   <p>Viví la experiencia completa de ser un manager de fútbol. Dirigí tu club, gestioná fichajes, entrená tu plantilla, competí en ligas de todo el mundo y construí tu propia historia.</p></section>
  <section class="en-p cdev">${tx('Desarrollado por Biner Studio', `© ${new Date().getFullYear()} Biner Studio. Todos los derechos reservados.`)}</section></div>
  <div class="en-p en-lst clst">${it.map(([t, k]) => fila(t, '', `MCCuenta._texto('${k}')`)).join('')}</div></div>`;
}
function texto() { const T = TEXTOS[V.doc] || TEXTOS.novedades; return cab('cuenta', T[0], '') + `<section class="en-p ctexto">${T[1]()}</section>` }

/* ---------- hojas (confirmaciones, edición, elegir) ---------- */
function hoja() {
  /* ventana centrada en compu y hoja que sube (y se arrastra) en el celular: la caja .b lleva el tirador de la guía */
  const k = V.hoja, B = (t, body) => `<div class="chj" data-tema="fijo" onclick="if(event.target===this)MCCuenta._hoja(null)"><div class="b en-hoja" role="dialog" aria-label="${esc(t)}"><i class="en-grab"></i><h3>${esc(t)}</h3>${body}<button type="button" class="s" onclick="MCCuenta._hoja(null)">Cancelar</button></div></div>`;
  if (k === 'salir') return B('¿Cerrar sesión?', `<p>Tus carreras siguen guardadas en este dispositivo. Para volver a sincronizar, iniciá sesión de nuevo.</p><button class="ok" onclick="MCCuenta._salir()">Cerrar sesión</button>`);
  if (k === 'borrar') return B('¿Borrar tu cuenta?', `<p>Se borra todo lo de tu cuenta y no se puede deshacer. Escribí <b>BORRAR</b> para confirmar.</p><input id="cBor" autocomplete="off" placeholder="BORRAR"><button class="rojo" onclick="MCCuenta._borrarCuenta()">Borrar mi cuenta</button>`);
  if (k === 'email') return B('Cambiar correo', `<input id="cNEm" type="email" placeholder="Correo nuevo" value="${esc((ses() || {}).user ? ses().user.email : '')}"><p class="cnota">Te mandamos un mail al correo nuevo para confirmar el cambio.</p><button class="ok" onclick="MCCuenta._email()">Guardar</button>`);
  if (k === 'usuario') return B('Nombre de usuario', `<input id="cNUs" maxlength="20" value="${esc(nombre())}" autocomplete="off"><p class="cnota">3 a 20 letras minúsculas, números o "_". Tiene que ser único.</p><button class="ok" onclick="MCCuenta._usuario()">Guardar</button>`);
  if (k === 'opc') { const [t, L] = OPC[V.opc], a = ajustes(); return B(t, L.map(([v, l, d]) => `<button class="${a[V.opc] === v ? 'on' : ''}" onclick="MCCuenta._aj('${V.opc}',${typeof v === 'number' ? v : `'${v}'`});MCCuenta._hoja(null)"><b>${esc(l)}</b>${d ? `<small>${esc(d)}</small>` : ''}</button>`).join('')) }
  if (k === 'subir') { const C = D().carreras(); return B('Subir partida a la nube', C.length ? C.map(c => `<button onclick="MCCuenta._subir('${esc(c.id)}')"><b>${esc(c.saveName || c.club)}</b><small>${esc(c.club)} · Temporada ${c.season || '—'}</small></button>`).join('') : '<p>No tenés carreras guardadas en este dispositivo.</p>') }
  if (k === 'bajar') { const L = nube || []; return B('Descargar partida de la nube', L.length ? L.map(r => `<button onclick="MCCuenta._bajar('${esc(r.carrera)}')"><b>${esc(r.nombre || r.club)}</b><small>${esc(r.club)} · Temporada ${r.temporada || '—'} · ${fecha(r.actualizado, true)}</small></button>`).join('') : '<p>No hay partidas en la nube.</p>') }
  if (k === 'nubeMenu') { const r = (nube || []).find(x => x.carrera === V.sel) || {}; return B(r.nombre || r.club || 'Partida', `<button onclick="MCCuenta._bajar('${esc(V.sel)}')"><b>Descargar</b><small>Traerla a este dispositivo</small></button><button onclick="MCCuenta._hoja('renombrar')"><b>Renombrar</b></button><button class="rojo" onclick="MCCuenta._hoja('borrarNube')"><b>Borrar de la nube</b><small>La copia de este dispositivo no se toca</small></button>`) }
  if (k === 'renombrar') { const r = (nube || []).find(x => x.carrera === V.sel) || {}; return B('Renombrar partida', `<input id="cRen" maxlength="60" value="${esc(r.nombre || r.club || '')}"><button class="ok" onclick="MCCuenta._renombrar()">Guardar</button>`) }
  if (k === 'borrarNube') return B('¿Borrar de la nube?', `<p>Se borra la copia de la nube. Si la carrera está en este dispositivo, sigue ahí.</p><button class="rojo" onclick="MCCuenta._borrarNube()">Borrar</button>`);
  return '';
}

/* ---------- países (banderas con emojis) ---------- */
const PAISES = [['AR', 'Argentina'], ['BR', 'Brasil'], ['UY', 'Uruguay'], ['CL', 'Chile'], ['PY', 'Paraguay'], ['BO', 'Bolivia'], ['PE', 'Perú'], ['EC', 'Ecuador'], ['CO', 'Colombia'], ['VE', 'Venezuela'], ['MX', 'México'], ['US', 'Estados Unidos'], ['CA', 'Canadá'],
  ['CR', 'Costa Rica'], ['GT', 'Guatemala'], ['HN', 'Honduras'], ['SV', 'El Salvador'], ['PA', 'Panamá'], ['CU', 'Cuba'], ['DO', 'República Dominicana'], ['PR', 'Puerto Rico'], ['ES', 'España'], ['PT', 'Portugal'], ['IT', 'Italia'], ['FR', 'Francia'], ['DE', 'Alemania'],
  ['GB', 'Reino Unido'], ['IE', 'Irlanda'], ['NL', 'Países Bajos'], ['BE', 'Bélgica'], ['CH', 'Suiza'], ['AT', 'Austria'], ['PL', 'Polonia'], ['SE', 'Suecia'], ['NO', 'Noruega'], ['DK', 'Dinamarca'], ['FI', 'Finlandia'], ['GR', 'Grecia'], ['TR', 'Turquía'], ['HR', 'Croacia'],
  ['RS', 'Serbia'], ['RO', 'Rumania'], ['UA', 'Ucrania'], ['CZ', 'Chequia'], ['HU', 'Hungría'], ['IL', 'Israel'], ['MA', 'Marruecos'], ['EG', 'Egipto'], ['NG', 'Nigeria'], ['SN', 'Senegal'], ['ZA', 'Sudáfrica'], ['SA', 'Arabia Saudita'], ['AE', 'Emiratos Árabes'],
  ['QA', 'Catar'], ['JP', 'Japón'], ['KR', 'Corea del Sur'], ['CN', 'China'], ['IN', 'India'], ['AU', 'Australia'], ['NZ', 'Nueva Zelanda']];
const bandera = c => String(c || '').toUpperCase().replace(/[A-Z]/g, x => String.fromCodePoint(127397 + x.charCodeAt(0)));

/* ---------- foto ---------- */
function achicar(file) { return new Promise((res, rej) => { const rd = new FileReader(); rd.onload = () => { const im = new Image(); im.onload = () => { const s = 256, cv = document.createElement('canvas'); cv.width = cv.height = s; const c = cv.getContext('2d');
  const k = Math.max(s / im.width, s / im.height), w = im.width * k, h = im.height * k; c.drawImage(im, (s - w) / 2, (s - h) / 2, w, h);
  cv.toBlob(b => { if (b && b.type === 'image/webp') res({ b, t: 'image/webp' }); else cv.toBlob(b2 => b2 ? res({ b: b2, t: 'image/jpeg' }) : rej(new Error('No se pudo leer la imagen')), 'image/jpeg', .86) }, 'image/webp', .86) };
  im.onerror = () => rej(new Error('No se pudo leer esa imagen')); im.src = rd.result }; rd.onerror = () => rej(new Error('No se pudo leer el archivo')); rd.readAsDataURL(file) }) }

/* ---------- acciones ---------- */
const ocupado = async (t, f) => { cargando = t; render(); try { return await f() } finally { cargando = ''; render() } };
const msg = (t, ok) => { V.msg = t; V.msgOk = !!ok; V.mantener = true; render() };
window.MCCuenta = {
  abrir, cerrar, aplicar, ajustes, PAISES, _estado: () => V, _textos: TEXTOS,
  _atras: atras, _ir: (p) => ir(p), _tab: t => { V.tab = t; V.msg = ''; render() }, _v: (k, v) => { V.ver[k] = v; if (k === 'rec') { try { LS.setItem('mc_nube_recordar', v ? '1' : '0') } catch (e) { } } },
  _ojo: () => { V.ver.ojo = !V.ver.ojo; V.mantener = true; render(); const i = document.getElementById('cPw'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length) } },
  async _entrar() { const em = (V.ver.em || '').trim(), pw = V.ver.pw || ''; if (!em || !pw) return msg('Escribí tu correo y tu contraseña.');
    try { await ocupado('Entrando…', () => N().entrar(em, pw, V.ver.rec !== false)); try { await N().asegurarPerfil() } catch (e) { } await alEntrar(); if (V.volver) { const f = V.volver; cerrar(); toast('✅ Entraste a tu cuenta'); try { f() } catch (e) { } return } V.ver = {}; V.pila = []; V.p = 'cuenta'; V.msg = ''; render(); refrescar(); toast('✅ Entraste a tu cuenta') } catch (e) { msg(e.message) } },
  async _crear() { const u = (V.ver.usr || '').trim().toLowerCase(), em = (V.ver.em || '').trim(), pw = V.ver.pw || '';
    if (!u || !em || !pw) return msg('Completá usuario, correo y contraseña.'); if (pw.length < 6) return msg('La contraseña tiene que tener al menos 6 caracteres.');
    try { const r = await ocupado('Creando tu cuenta…', () => N().registrar(em, pw, u));
      if (ses()) { await alEntrar(); if (V.volver) { const f = V.volver; cerrar(); try { f() } catch (e) { } return } V.ver = {}; V.p = 'cuenta'; V.msg = ''; render(); refrescar(); toast('✅ Cuenta creada') }
      else { V.tab = 'entrar'; V.ver.pw = ''; msg('✅ Cuenta creada. Te mandamos un mail a ' + em + ' para confirmarla: después iniciá sesión acá.', true) } } catch (e) { msg(e.message) } },
  async _olvido() { const em = (V.ver.em || (document.getElementById('cEm') || {}).value || '').trim(); if (!em) return msg('Escribí tu correo arriba y tocá de nuevo "¿Olvidaste tu contraseña?".');
    try { await ocupado('Enviando…', () => N().recuperar(em)); msg('📧 Si hay una cuenta con ' + em + ', te llegó un mail para elegir una contraseña nueva.', true) } catch (e) { msg(e.message) } },
  async _oauth(p) { const P = await N().proveedores().catch(() => ({})); V.prov = PROV = P; if (!P[p]) { toast((p === 'google' ? 'Google' : 'Apple') + ': próximamente'); render(); return } N().oauth(p) },
  _hoja(k) { const ab = k && !V.hoja; V.hoja = k; V.mantener = true; render();
    if (ab && window.MCMov) try { const b = document.querySelector('#mcCta .chj>.b'); MCMov.ventana(b, b.parentNode) } catch (e) { } setTimeout(() => { const i = document.querySelector('#mcCta .chj input'); if (i) i.focus() }, 50) },
  async _salir() { V.hoja = null; await ocupado('Cerrando sesión…', () => N().salir()); perfil = null; nube = null; V.pila = []; V.p = 'login'; V.msg = ''; render(); toast('Cerraste sesión') },
  _foto() { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.id = 'cFoto'; inp.style.display = 'none';
    inp.onchange = async () => { const f = inp.files && inp.files[0]; inp.remove(); if (!f) return; try { const { b, t } = await achicar(f); perfil = await ocupado('Subiendo tu foto…', () => N().subirAvatar(b, t)); render(); toast('📷 Foto actualizada') } catch (e) { toast(e.message) } };
    document.body.appendChild(inp); inp.click() },
  async _pais(v) { try { perfil = await N().actualizarPerfil({ pais: v || null }); toast('País guardado'); render() } catch (e) { toast(e.message) } },
  async _email() { const v = (document.getElementById('cNEm') || {}).value || ''; if (!/^\S+@\S+\.\S+$/.test(v)) return toast('Ese correo no es válido.'); V.hoja = null;
    try { await ocupado('Enviando…', () => N().cambiarEmail(v.trim())); toast('📧 Te mandamos un mail a ' + v + ' para confirmar el cambio') } catch (e) { toast(e.message) } },
  async _usuario() { const v = ((document.getElementById('cNUs') || {}).value || '').trim().toLowerCase(); if (!/^[a-z0-9_]{3,20}$/.test(v)) return toast('El nombre de usuario va de 3 a 20 letras minúsculas, números o "_".');
    if (v === nombre()) { V.hoja = null; render(); return } try { if (!(await N().usuarioLibre(v))) return toast('Ese nombre de usuario ya está en uso.'); V.hoja = null; perfil = await ocupado('Guardando…', () => N().actualizarPerfil({ usuario: v })); render(); toast('Nombre de usuario guardado') } catch (e) { toast(e.message) } },
  _amigos() { if (window.MCOnline) { MCOnline.abrir('amigos') } else toast('Amigos no está disponible') },
  _auto() { N().setAuto(!N().auto()); V.mantener = true; render(); toast(N().auto() ? 'Sincronización automática activada' : 'Sincronización automática apagada') },
  _menuNube(id) { V.sel = id; this._hoja('nubeMenu') },
  async _subir(id) { V.hoja = null; try { const r = await ocupado('Subiendo…', () => N().subir(id)); if (r.conflicto || r.masNueva) { N().preguntar(id, r); return } D().marcar('nube'); toast(r.igual ? '☁️ Ya estaba sincronizada' : `☁️ Partida subida (${r.comprimidoKB} KB)`); nube = await N().enLaNube(); render() } catch (e) { toast(e.message) } },
  async _bajar(id) { V.hoja = null; try { const loc = N().local(id), r0 = (nube || []).find(x => x.carrera === id), k = N().clasificar(loc, r0, N().metas()[id]);
      if (loc && (k === 'conflicto' || k === 'subir')) { N().preguntar(id, { conflicto: true, local: {}, nube: r0 }); return }
      await ocupado('Descargando…', () => N().bajar(id)); toast('☁️ Partida descargada: está en Partidas guardadas'); nube = await N().enLaNube(); render() } catch (e) { toast(e.message) } },
  async _renombrar() { const v = ((document.getElementById('cRen') || {}).value || '').trim(); if (!v) return; const id = V.sel; V.hoja = null;
    try { await ocupado('Guardando…', () => N().renombrarNube(id, v)); const loc = N().local(id); if (loc) { loc.c.saveName = v; try { LS.setItem('mc_career_v7_' + id, JSON.stringify(loc.c)) } catch (e) { } if (typeof career !== 'undefined' && career && career.id === id) career.saveName = v } nube = await N().enLaNube(); render(); toast('Nombre guardado') } catch (e) { toast(e.message) } },
  async _borrarNube() { const id = V.sel; V.hoja = null; try { await ocupado('Borrando…', () => N().borrarNube(id)); nube = await N().enLaNube(); render(); toast('Se borró de la nube') } catch (e) { toast(e.message) } },
  _st: k => { V.st = k; V.mantener = true; render() }, _lt: k => { V.lt = k; V.cat = null; V.mantener = true; render() }, _cat: c => { V.cat = V.cat === c ? null : c; V.mantener = true; render() },
  _opc: k => { V.opc = k; MCCuenta._hoja('opc') },
  _aj(k, v) { const a = ajustes(); a[k] = v; guardarAjustes(a); if (k === 'idioma') { try { if (window.setLanguage && currentLang() !== v) setLanguage(v) } catch (e) { } } if (k === 'dificultad') { try { if (typeof career !== 'undefined' && career) { career.difficulty = v; if (window.save) save() } } catch (e) { } } V.mantener = true; render(); toast('Guardado') },
  _mas() { cerrar(); try { go('more') } catch (e) { } },
  _texto(k) { ir('texto', { doc: k }) },
  async _clave() { const a = (document.getElementById('cPw1') || {}).value || '', b = (document.getElementById('cPw2') || {}).value || ''; if (a.length < 6) return msg('La contraseña tiene que tener al menos 6 caracteres.'); if (a !== b) return msg('Las dos contraseñas no coinciden.');
    try { await ocupado('Guardando…', () => N().nuevaClave(a)); msg('🔑 Contraseña cambiada.', true) } catch (e) { msg(e.message) } },
  async _borrarCuenta() { if (((document.getElementById('cBor') || {}).value || '').trim().toUpperCase() !== 'BORRAR') return toast('Escribí BORRAR para confirmar.'); V.hoja = null;
    try { await ocupado('Borrando tu cuenta…', () => N().borrarCuenta()); perfil = null; nube = null; V.pila = []; V.p = 'login'; render(); toast('Tu cuenta se borró') } catch (e) { toast(e.message) } },
  async _copiarInfo() { try { await navigator.clipboard.writeText('MODO CARRERA ' + version() + '\n' + navigator.userAgent); toast('Copiado') } catch (e) { toast('No se pudo copiar') } }
};
/* logros: con sesión, los nuevos se suben a la cuenta */
try { D().alNuevo(ids => { if (ses() && N()) N().subirLogros(ids.map(id => ({ logro: id, fecha: D().obtenidos()[id] || Date.now() }))).catch(() => null) }) } catch (e) { }
/* subir a la nube (también la automática) cuenta para el logro */
try { const oS = N().subir; N().subir = async function () { const r = await oS.apply(this, arguments); if (r && r.subida) try { D().marcar('nube') } catch (e) { } return r } } catch (e) { }
/* proveedores (Google/Apple) y ajustes al abrir */
aplicar();
/* Google/Apple: lo que diga config.js; el servidor se consulta recién al tocar el botón (sin cuenta, el juego no hace pedidos a internet) */
try { const C = (N() && N().config) || {}; V.prov = PROV = { google: !!C.google, apple: !!C.apple } } catch (e) { }
try { N().alCambiar(() => { if (host()) render() }) } catch (e) { }
})();
