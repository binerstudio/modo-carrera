/* ===== MODO CARRERA · REDISEÑO DE LA PANTALLA DE INICIO (según las 4 imágenes de referencia) =====
   - Arriba: persona (abre el panel de Cuenta: sesión, nube, amigos), logo (símbolo MC y nombre) y engranaje (Configuración).
   - Portada que cambia según el modo elegido abajo, con CARGAR PARTIDA y NUEVA PARTIDA para ese modo.
   - Modos: Modo Carrera, Torneos personalizados, Modo Carrera Online y Modo Federación (js/federacion/).
   - Ligas disponibles (carrusel; "Ver todas" abre el buscador; cada liga abre sus equipos) y Competiciones internacionales.
   - Barra de abajo: la de siempre; sin carrera cargada avisa "Cargá o creá una partida".
   Solo presentación y navegación: todas las acciones llaman a funciones que ya existían. */
(function () {
'use strict';
const M = window.MC12; if (!M) return;
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CAR = () => { try { return typeof career !== 'undefined' ? career : null } catch (e) { return null } };
const toast = m => { try { window.xToast ? xToast(m) : alert(m) } catch (e) { } };
const KM = 'mc_inicio_modo';
let modo = (() => { try { return localStorage.getItem(KM) || 'carrera' } catch (e) { return 'carrera' } })();

/* ---------- los 4 modos (textos de las referencias; las imágenes son SVG, más abajo) ---------- */
const MODOS = {
  carrera: { tile: ['MODO', 'CARRERA'], ico: 'mCarrera', t1: 'INICIA TU', t2: 'CARRERA', t2oro: false,
    p: 'Elige un club, define tu proyecto y conviértete en leyenda.' },
  torneos: { tile: ['TORNEOS', 'PERSONALIZADOS'], ico: 'mTorneos', t1: 'TORNEOS', t2: 'PERSONALIZADOS', t2oro: true,
    p: 'Crea tu propio torneo, elige los clubes, el formato, el país y las reglas.' },
  online: { tile: ['MODO', 'CARRERA', 'ONLINE'], ico: 'mOnline', t1: 'MODO CARRERA', t2: 'ONLINE', t2oro: true, wifi: true,
    p: 'Compite con amigos y otros mánagers de todo el mundo en carreras online, ligas compartidas y torneos en vivo.' },
  federacion: { tile: ['MODO', 'FEDERACIÓN'], ico: 'mFederacion', t1: 'MODO', t2: 'FEDERACIÓN', t2oro: true, escudo: true,
    p: 'Toma el control total del fútbol: gestiona ligas, divisiones y equipos, crea nuevos clubes, reorganiza el sistema y haz evolucionar el fútbol temporada tras temporada.' }
};
const ORDEN = ['carrera', 'torneos', 'online', 'federacion'];
/* ligas del carrusel: las de siempre (mismo orden y colores) */
const LG = [['Argentina', 'ARGENTINA', 'Liga Profesional', 'a'], ['España', 'ESPAÑA', 'LaLiga EA Sports', 'b'], ['Inglaterra', 'INGLATERRA', 'Premier League', 'c'], ['Italia', 'ITALIA', 'Serie A', 'd'],
  ['Alemania', 'ALEMANIA', 'Bundesliga', 'e'], ['Francia', 'FRANCIA', 'Ligue 1', 'f'], ['Brasil', 'BRASIL', 'Brasileirão', 'g'], ['Portugal', 'PORTUGAL', 'Liga Portugal', 'f'], ['Países Bajos', 'PAÍSES BAJOS', 'Eredivisie', 'b'], ['México', 'MÉXICO', 'Liga MX', 'g']];

/* ---------- acciones de cada modo ---------- */
/* Modo Federación: sus archivos se cargan recién al abrir el modo (no pesan en el arranque; el service worker los
   guarda igual para usarlos sin internet). MCFedCargar() devuelve una promesa. */
window.MCFedCargar = function () { if (window.MCFed && window.MCFedUI) return Promise.resolve(); if (window.__fedP) return window.__fedP;
  const v = (document.querySelector('script[src*="js/inicio/inicio.js"]') || {}).src, q = v && /\?v=([^&]+)/.test(v) ? '?v=' + RegExp.$1 : '';
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'css/federacion.css' + q; css.setAttribute('data-tema', 'fijo'); document.head.appendChild(css);
  const js = src => new Promise((ok, mal) => { const e = document.createElement('script'); e.src = src + q; e.onload = ok; e.onerror = () => mal(new Error(src)); document.body.appendChild(e) });
  return (window.__fedP = js('js/federacion/nucleo.js').then(() => js('js/federacion/ligas.js')).then(() => js('js/federacion/federacion.js')).then(() => js('js/federacion/editor.js')).catch(e => { window.__fedP = null; throw e })) };
function fed(fn) { MCFedCargar().then(fn).catch(() => pronto()) }

const ACC = {
  carrera: { cargar: () => go('saves'), nueva: () => go('newcareer') },
  torneos: { cargar: () => window.MCTorneos ? MCTorneos.abrir() : toast('Torneos no disponible'), nueva: () => window.MCTorneos ? MCTorneos.abrir({ nuevo: true }) : toast('Torneos no disponible') },
  online: { cargar: () => window.MCLigas ? MCLigas.abrir() : toast('El online no está disponible'), nueva: () => window.MCLigas ? MCLigas.abrir('crear') : toast('El online no está disponible') },
  federacion: { cargar: () => fed(v => MCFedUI.abrir()), nueva: () => fed(v => MCFedUI.abrir('asis')) }
};
function pronto() { toast('Modo Federación no disponible') ; const h = document.querySelector('#miH .hero'); if (h) { h.classList.remove('vibra'); void h.offsetWidth; h.classList.add('vibra') } }

/* ---------- 12.21 (Etapa B): íconos de línea fina, todos del mismo estilo ---------- */
const L = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IL = {
  persona: L('<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1-3.8 4-5.8 7.5-5.8s6.5 2 7.5 5.8"/>'),
  ajustes: L('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z"/>'),
  carpeta: L('<path d="M3.5 7.5A1.5 1.5 0 015 6h4l2 2h8a1.5 1.5 0 011.5 1.5v8A1.5 1.5 0 0119 19H5a1.5 1.5 0 01-1.5-1.5z"/>'),
  mas: L('<path d="M12 5v14M5 12h14"/>'),
  globo: L('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 2.6 14.6 0 17M12 3.5c-2.6 2.4-2.6 14.6 0 17"/>'),
  copa: L('<path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8.5 20h7M10 17h4"/>'),
  der: L('<path d="M9 6l6 6-6 6"/>'),
  mCarrera: L('<path d="M12 3.5l7 2.6v5.4c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6.1z"/><path d="M9 12l2 2 4-4"/>'),
  mTorneos: L('<path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8.5 20h7"/>'),
  mOnline: L('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 2.6 14.6 0 17M12 3.5c-2.6 2.4-2.6 14.6 0 17"/>'),
  mFederacion: L('<path d="M3.5 9.5L12 4.5l8.5 5"/><path d="M5.5 10v7.5M9.5 10v7.5M14.5 10v7.5M18.5 10v7.5M3.5 20h17"/>')
};
const CORTO = {
  carrera: ['Modo Carrera', 'Elegí un club y llevalo a lo más alto.'],
  torneos: ['Torneos personalizados', 'Armá tu torneo: clubes, formato y reglas.'],
  online: ['Carrera online', 'Ligas y torneos con amigos.'],
  federacion: ['Modo Federación', 'Gestioná ligas, clubes y divisiones.']
};
const TILE = { carrera: 'Carrera', torneos: 'Torneos', online: 'Online', federacion: 'Federación' };

/* ---------- armar la pantalla (12.21: portada limpia: título, texto corto y botones) ---------- */
function build() {
  const s = $('home'); if (!s) return; const old = $('m12H'); if (old) old.remove();
  let box = $('miH'); if (!box) { box = document.createElement('div'); box.id = 'miH'; s.insertBefore(box, s.firstChild) }
  const c = CAR(), m = MODOS[modo] || MODOS.carrera, ses = window.MCNube && MCNube.sesion(), k = CORTO[modo] || CORTO.carrera;
  const logo = lg => { const lo = (window.MC_LOGOS_TOP || {})[lg]; return lo ? `<img src="assets/ligas/${lo}.webp" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'sinlogo',textContent:'${esc(lg.slice(0, 3).toUpperCase())}'}))">` : `<span class="sinlogo">${esc(lg.slice(0, 3).toUpperCase())}</span>` };
  let nt = 0; try { nt = window.MCTitulos ? MCTitulos.total() : 0 } catch (e) { nt = 0 }
  box.innerHTML = `<div class="w">
  <div class="top">
   <button class="usr${ses ? ' on' : ''}" onclick="MCInicio.cuenta()" aria-label="Cuenta" title="Cuenta">${IL.persona}</button>
   <a class="logo mc-mk" onclick="go('home')" aria-label="Modo Carrera">${window.MCMarca?MCMarca.simbolo({px:26}):''}${window.MCMarca?MCMarca.nombre({alto:14}):'<b>Modo Carrera</b>'}</a>
   <button class="cfg" onclick="MCInicio.ajustes()" aria-label="Ajustes" title="Ajustes">${IL.ajustes}</button>
  </div>
  <div class="hero ${modo}">
   <div class="txt"><h1>${esc(k[0])}</h1><p>${esc(k[1])}</p>${m.pronto ? '<span class="pronto">Próximamente</span>' : ''}</div>
   <div class="bts"><button class="b1" onclick="MCInicio.cargar()">${IL.carpeta}<span>Cargar partida</span></button><button class="b2" onclick="MCInicio.nueva()">${IL.mas}<span>Nueva partida</span></button></div>
   ${modo === 'carrera' && c ? `<a class="cont" onclick="go('dashboard')">Continuar con ${esc(c.club)} <span>›</span></a>` : ''}
  </div>
  <div class="modos" role="tablist">${ORDEN.map(x => `<button class="md ${x}${x === modo ? ' sel' : ''}" onclick="MCInicio.modo('${x}')" aria-pressed="${x === modo}">${IL[MODOS[x].ico]}<span>${TILE[x]}</span>${MODOS[x].pronto ? '<small>Pronto</small>' : ''}</button>`).join('')}</div>
  <div class="ligas"><div class="lh"><b>Ligas</b><a onclick="MCInicio.verTodas()">Ver todas <span>›</span></a></div>
   <div class="lr">${LG.filter(l => !window.CLUBS || !CLUBS || (CLUBS[l[0]] || []).length).map(l => `<button class="lc" onclick="MCInicio.liga('${esc(l[0])}')"><span class="lo">${logo(l[0])}</span><b>${esc(l[0])}</b><small>${esc(l[2])}</small></button>`).join('')}</div></div>
  <button class="tit" onclick="MCInicio.titulos()"><span class="ic">${IL.copa}</span><span class="tx"><b>Mis títulos</b><small>${nt ? nt + (nt === 1 ? ' título' : ' títulos') + ' en carrera y online' : 'Tu vitrina de carrera y online'}</small></span><span class="ch">${IL.der}</span></button>
  </div>`;
}

const COPAS_INT = [['ucl', 'UEFA Champions League', 'UEFA', 'swiss', 36], ['uel', 'UEFA Europa League', 'UEFA', 'swiss', 36], ['uecl', 'UEFA Conference League', 'UEFA', 'swiss', 36],
  ['lib', 'Copa Libertadores', 'CONMEBOL', 'g32', 32], ['sud', 'Copa Sudamericana', 'CONMEBOL', 'g32', 32], ['acle', 'AFC Champions League Elite', 'AFC', 'swiss8', 24], ['acl2', 'AFC Champions League Two', 'AFC', 'g32', 32],
  ['aclc', 'AFC Challenge League', 'AFC', 'g16', 16], ['cafcl', 'CAF Champions League', 'CAF', 'g16', 16], ['cafcc', 'CAF Confederation Cup', 'CAF', 'g16', 16], ['ccc', 'CONCACAF Champions Cup', 'CONCACAF', 'ko2', 16],
  ['cacc', 'Concacaf Central American Cup', 'CONCACAF', 'ko2', 16], ['cacb', 'Concacaf Caribbean Cup', 'CONCACAF', 'ko2', 8], ['ofccl', 'OFC Champions League', 'OFC', 'g8', 8]];
/* ---------- panel: competiciones internacionales (sin carrera también) ---------- */
function internacionales() {
  /* con una carrera abierta salen las copas reales de esa temporada con sus clubes; sin carrera, las copas y su formato
     (los clubes se definen por la tabla de cada liga al empezar una carrera) */
  const c = CAR(); let defs = []; try { defs = c && window.mcContDefs ? mcContDefs(c.season) : [] } catch (e) { defs = [] }
  if (!defs.length) defs = COPAS_INT.map(([id, name, conf, fmt, n]) => ({ id, name, conf, fmt, n, teams: [] }));
  const FD = window.MCFormatos;
  const el = document.createElement('div'); el.id = 'miPanel';
  el.innerHTML = `<div class="b"><div class="hd"><h2>COMPETICIONES INTERNACIONALES</h2><button onclick="this.closest('#miPanel').remove()" aria-label="Cerrar">✕</button></div>
  <p class="muted">Las copas continentales de clubes de esta temporada y quiénes las juegan.${c ? '' : ' (Con una carrera abierta las ves en vivo en Competiciones.)'}</p>
  ${defs.length ? defs.map((d, i) => `<details class="cp"><summary><b>${esc(d.name || d.n || d.id)}</b><small>${esc(d.conf || '')} · ${(d.teams || []).length || d.n} clubes${FD && d.fmt && FD.COPAS && FD.COPAS[d.fmt] ? ' · ' + esc(FD.describir(FD.COPAS[d.fmt])) : ''}</small></summary>
   <div class="eq">${(d.teams || []).length ? d.teams.map(t => `<span>${window.clubBadge ? clubBadge(t, 18) : ''}${esc(t)}</span>`).join('') : '<em>Los clubes salen de la tabla de cada liga cuando empezás una carrera.</em>'}</div></details>`).join('') : '<p>No hay datos de copas.</p>'}
  ${c ? `<button class="btg" onclick="this.closest('#miPanel').remove();mc10World('comps')">Ver en mi carrera</button>` : ''}</div>`;
  document.body.appendChild(el); el.addEventListener('click', e => { if (e.target === el) el.remove() });
}

/* ---------- barra de abajo: sin carrera avisa ---------- */
function sinCarrera() { toast('Cargá o creá una partida'); try { go('home') } catch (e) { } }
function navFix() {
  const n = document.querySelector('nav.nav'); if (!n) return;
  const X = { dashboard: "go('dashboard')", m12cal: "MC12.leagueTab('calendar')", squad: "go('squad')", market: "go('market')", m12comp: "MC12.leagueTab('cup')" };
  for (const k in X) { const b = n.querySelector(`button[data-go="${k}"]`); if (b) b.setAttribute('onclick', `(typeof career!=='undefined'&&career)?${X[k]}:MCInicio.sinCarrera()`) }
}

const API = window.MCInicio = {
  build, internacionales, sinCarrera, navFix,
  titulos() { if (window.MCTitulos) MCTitulos.abrir(); else toast('Mis títulos no está disponible') },
  modoActual: () => modo,
  modo(k) { if (!MODOS[k]) return; modo = k; try { localStorage.setItem(KM, k) } catch (e) { } build() },
  cargar() { (ACC[modo] || ACC.carrera).cargar() },
  nueva() { (ACC[modo] || ACC.carrera).nueva() },
  /* 12.17: persona → Iniciar sesión (sin sesión) o Mi cuenta; engranaje → Ajustes (js/cuenta/cuenta.js) */
  cuenta() { if (window.MCCuenta) MCCuenta.abrir(); else if (window.MCOnline) MCOnline.abrir('cuenta', { cuenta: true }); else toast('La cuenta no está disponible en esta versión') },
  ajustes() { if (window.MCCuenta) MCCuenta.abrir('ajustes'); else go('more') },
  verTodas() { if (window.mc10OpenFinder) mc10OpenFinder(); else go('newcareer') },
  liga(p) { if (window.selectHomeLeague) selectHomeLeague(p); else go('newcareer') }
};
/* reemplaza el armado del inicio anterior (todo lo demás sigue igual) */
M.homeBuild = build;
const listo = () => { try { navFix(); if (M.after) M.after('applyLanguage', navFix); if (document.querySelector('#home.active')) build() } catch (e) { console.warn('inicio', e) } };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(listo, 0)); else setTimeout(listo, 0);
if (window.MCNube && MCNube.alCambiar) MCNube.alCambiar(() => { if (document.querySelector('#home.active')) build() });
})();
