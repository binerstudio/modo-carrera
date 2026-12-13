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

/* ---------- armar la pantalla · «Estadio de noche» (maqueta: diseno/index.html S.inicio · diseno/pantallas2.js S.jugar) ----------
   Arriba, la barra (.top: logo, gemas, nivel, notificaciones, cuenta, ajustes, escudo) y las pestañas (.hd2 > .fx-tabs:
   INICIO / JUGAR / ONLINE / FEDERACIÓN / PERSONALIZAR) como las dejó la base (css/fifa.css §5). Debajo, una raíz
   .en-r.en-main.en-s-<pestaña> con el marcado de la maqueta y los datos de la partida. Se dibuja UNA variante: la
   horizontal o la vertical (FX.vert(), corte de 600 px); al cruzar el corte se redibuja.
   El mosaico del modo elegido (localStorage mc_inicio_modo) es la portada: .md.<modo>.sel.hero con su h1 y .bts
   (.b1 Cargar partida · .b2 Nueva partida · .cont Continuar); los otros modos son .md.<modo> que lo eligen.
   Clases que usan las pruebas: .md.<modo>, .hero, .bts .b1/.b2, .cont, .rap, .prx, .lc (con su b), .lh a, .tit, .opc button.
   Fotos de assets/ui en -m; en el celular las que quedan debajo del pliegue (390x664) se piden al deslizar o con la
   app ya quieta (diferir), para no pesar en el arranque. CSS: css/fifa.css, sección «INICIO». */
const KT = 'mc_inicio_tab';
let tab = (() => { try { return localStorage.getItem(KT) || 'inicio' } catch (e) { return 'inicio' } })();
const TABS = [['inicio', 'Inicio', 'home'], ['jugar', 'Jugar', 'play'], ['online', 'Online', 'globe'], ['federacion', 'Federación', 'bank'], ['personalizar', 'Personalizar', 'brush']];
const FXo = () => window.FX || { I: () => '', fotoUrl: n => 'assets/ui/' + n + '-m.webp', vert: () => innerWidth <= 600 };
const DIA = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/* filtros de ligas por región (MC10.regOf) */
/* LEAGUES, LEAGUE_ORDER y CLUBS son `const` de un script clásico: no cuelgan de window */
const G = n => { try { return n === 'LEAGUES' ? LEAGUES : n === 'CLUBS' ? CLUBS : LEAGUE_ORDER } catch (e) { return undefined } };
const REG = [['todas', 'Todas'], ['europa', 'Europa', ['Europa']], ['america', 'América', ['Sudamérica', 'Norteamérica']], ['resto', 'Resto del mundo', ['Asia', 'África', 'Oceanía']]];
let region = 'todas';
function racha(c) { try { return (window.MC12 && MC12.userFixtures ? MC12.userFixtures() : []).filter(f => f.played).slice(-5).map(f => f.res) } catch (e) { return [] } }
function proximo(c) { try { const cur = window.MC12 && MC12.current ? MC12.current() : null; if (!cur || !cur.home) return null; return cur } catch (e) { return null } }
const temp = s => s ? s + '/' + String(s + 1).slice(-2) : '';
const pl = (n, s, p) => n + ' ' + (n === 1 ? s : p);
/* lo que muestra cada mosaico: todo sale de lo que el juego ya guarda o calcula */
function datos() {
  const c = CAR(), D = { c };
  if (c) {
    try { D.temp = MC12.seasonTxt(c) } catch (e) { D.temp = temp(c.season) }
    const L = c.league; D.tot = L ? (L.total || (L.rounds || []).length) : 0; D.fecha = D.tot ? Math.min((c.round || 0) + 1, D.tot) : 0;   /* la del chip de temporada (js/mc12-diseno.js:119) */
    try { const li = MC12.leagueInfo(); D.pos = li && li.pos >= 0 ? li.pos + 1 : 0 } catch (e) { D.pos = 0 }
    D.racha = racha(c);
    const P = proximo(c);
    if (P) {   /* competición y día: el primer partido sin jugar del calendario (FX.proximo), si es contra el mismo rival */
      let nx = null; try { nx = window.FX && FX.proximo ? (FX.proximo() || {}).nx : null } catch (e) { }
      const rival = P.home === c.club ? P.away : P.home, ok = nx && nx.opp === rival;
      D.prox = { home: P.home, away: P.away, comp: ok ? nx.comp : '', liga: ok && nx.key === 'liga', sub: ok ? nx.sub : '', label: String(P.label || '').replace(/\s+/g, ' ').trim(), d: ok && nx.d ? new Date(nx.d) : null };
    }
  }
  try { const T = window.MCTorneos ? MCTorneos.leer().lista.filter(t => t && !t.archivado)[0] : null;
    if (T) { let f = ''; try { f = T.estado && T.estado.campeon ? 'Terminado' : ((window.MCFormatos && MCFormatos.proximaFecha(T.estado)) || {}).fase || '' } catch (e) { } D.tor = { nombre: T.nombre || 'Torneo', fase: f } } } catch (e) { }
  D.ses = !!(window.MCNube && MCNube.sesion && MCNube.sesion());
  try { D.on = window.MCDatos ? MCDatos.online() : null } catch (e) { D.on = null }
  try { const x = (window.MCFed && MCFed.lista ? MCFed.lista() : JSON.parse(localStorage.getItem('mc_fed_idx') || '[]'))[0];
    if (x) D.fed = { liga: ((G('LEAGUES') || {})[x.pais] || {}).nombre || x.pais || x.nombre || '', temp: temp(+x.season || 0) } } catch (e) { }
  try { D.nt = window.MCTitulos ? MCTitulos.total() : 0 } catch (e) { D.nt = 0 }
  return D;
}
/* ---- fotos: -m siempre (mosaicos de hasta ~600 px); dif = debajo del pliegue en el celular ---- */
let libre = false, esperando = false;
function foto(n, o, dif) { o = o || {}; const u = FXo().fotoUrl(n, { v: o.v, m: true }), pos = o.pos ? 'background-position:' + o.pos : '';
  return dif && !libre ? `<div class="en-ph" data-en-bg="${u}"${pos ? ` style="${pos}"` : ''}></div>` : `<div class="en-ph" style="background-image:url(${u})${pos ? ';' + pos : ''}"></div>` }
function soltar() { libre = true; window.removeEventListener('scroll', soltar); document.querySelectorAll('#miH [data-en-bg]').forEach(e => { e.style.backgroundImage = `url(${e.dataset.enBg})`; e.removeAttribute('data-en-bg') }) }
function diferir() {
  if (libre || esperando || !document.querySelector('#miH [data-en-bg]')) return; esperando = true;
  window.addEventListener('scroll', soltar, { passive: true });
  /* y si nadie desliza, cuando la app ya está quieta (después del arranque) */
  const ya = () => setTimeout(() => (window.requestIdleCallback || setTimeout)(soltar), 4000);
  if (document.readyState === 'complete') ya(); else window.addEventListener('load', ya, { once: true });
}
/* ---- piezas ---- */
const BT = (cls, on, txt, extra) => `<button type="button" class="${cls}" onclick="${on}"${extra || ''}>${txt}</button>`;
const ESC = (n, z) => n ? badge(n, z) : '';
const forma = R => R.length ? `<span class="en-fm" aria-label="Últimos ${R.length} partidos">${R.map(r => `<i class="en-${{ W: 'G', D: 'E', L: 'P' }[r] || 'E'}" title="${{ W: 'Ganado', D: 'Empatado', L: 'Perdido' }[r] || ''}"></i>`).join('')}</span>` : '';
const fechaTxt = (d, corto) => d ? `${DIA[d.getDay()]} ${d.getDate()}${corto ? ' ' + MES[d.getMonth()].slice(0, 3) : ' de ' + MES[d.getMonth()]}` : '';
const compTxt = (p, corto) => p.comp ? (corto && p.liga ? 'Liga' : p.comp) + (p.sub ? ' · ' + p.sub : '') : p.label;
/* el mosaico de cada modo: elegido (.sel.hero: h1 + .bts) o para elegirlo (.md que llama a MCInicio.modo) */
const NOMBRE = { carrera: 'Modo carrera', torneos: 'Torneo', online: 'Online', federacion: 'Federación' };
function botonesModo(x, D) {
  const c = D.c;
  if (x === 'carrera') return c
    ? `<div class="en-row bts">${BT('en-btn en-y cont', "go('dashboard')", 'Continuar', ` aria-label="Continuar con ${esc(c.club)}"`)}${BT('en-btn b2', 'MCInicio.nueva()', 'Nueva partida')}${BT('en-lnk b1', 'MCInicio.cargar()', 'Cargar partida')}</div>`
    : `<div class="en-row bts">${BT('en-btn en-y b2', 'MCInicio.nueva()', 'Nueva partida')}${BT('en-btn b1', 'MCInicio.cargar()', 'Cargar partida')}</div>`;
  return `<div class="en-row bts">${BT('en-btn en-y b2', 'MCInicio.nueva()', 'Nueva partida')}${BT('en-btn b1', 'MCInicio.cargar()', 'Cargar partida')}</div>`;
}
/* Modo carrera, cuando NO es el modo elegido, igual muestra sus botones (sin .bts: los de la portada son los del modo elegido) */
function botonesCarrera(D) { const c = D.c;
  return `<div class="en-row">${c ? BT('en-btn en-y cont', "go('dashboard')", 'Continuar') : ''}${BT('en-btn' + (c ? '' : ' en-y') + ' b2', "go('newcareer')", 'Nueva partida')}</div>` }
function sel(x) { return x === modo }
/* atributos comunes de un mosaico de modo: el elegido es un div (lleva botones adentro); el resto, un botón */
function abre(x, cls, extra) {
  return sel(x) ? `<div class="en-p ${cls} md ${x} sel hero en-noche" role="group" aria-label="${esc(CORTO[x][0])}" onclick="if(!event.target.closest('button'))MCInicio.modo('${x}')"${extra || ''}>`
    : `<button type="button" class="en-p ${cls} md ${x} en-noche" onclick="MCInicio.modo('${x}')" aria-pressed="false"${extra || ''}>` }
const cierra = x => sel(x) ? '</div>' : '</button>';
const titulo = (x, txt, cls) => sel(x) ? `<h1 class="en-tt${cls ? ' ' + cls : ''}">${esc(CORTO[x][0])}</h1>` : `<h2 class="en-tt${cls ? ' ' + cls : ''}">${esc(txt)}</h2>`;
const DOTS = '<span class="en-dots" aria-hidden="true"><i class="en-on"></i><i></i><i></i></span>';

/* ---- INICIO ---- */
function inicioH(D) {
  const c = D.c, P = D.prox;
  const carrera = `${abre('carrera', 'en-tile')}${foto('modo-carrera')}<span class="txt">${titulo('carrera', 'Modo carrera')}</span>
   ${c ? `<span class="en-stat en-club">${ESC(c.club, 30)}${esc([c.club, D.temp && 'Temporada ' + D.temp, D.fecha && 'Fecha ' + D.fecha].filter(Boolean).join(' · '))}</span>` : `<span class="en-ts">${esc(CORTO.carrera[1])}</span>`}
   ${sel('carrera') ? botonesModo('carrera', D) : botonesCarrera(D)}${DOTS}${cierra('carrera')}`;
  const prox = c && P ? `<button type="button" class="en-p en-tile prx en-noche" onclick="go('dashboard')">${foto('proximo-partido')}<h2 class="en-tt">Próximo partido</h2>
     <span class="en-vs">${ESC(P.home, 58)}<span>VS</span>${ESC(P.away, 58)}</span><span class="en-ts en-ab"><b>${esc(compTxt(P))}</b>${P.d ? `<br>${esc(fechaTxt(P.d))}` : ''}</span></button>`
    : `<button type="button" class="en-p en-tile prx en-noche" onclick="${c ? "go('dashboard')" : "go('saves')"}">${foto('proximo-partido')}<h2 class="en-tt">Próximo partido</h2>
     <span class="en-ts">${c ? 'Temporada terminada: empezá la próxima desde tu carrera.' : 'Cargá o creá una partida para ver tu próximo rival.'}</span></button>`;
  const rap = `<button type="button" class="en-p en-tile rap en-noche" onclick="${c ? 'openMatch()' : 'MCInicio.sinCarrera()'}">${foto('partido-rapido')}<h2 class="en-tt">Partido rápido</h2>
     <span class="en-ts">${c ? 'Jugá ya el próximo partido de tu carrera.' : 'Jugá el próximo partido de tu carrera al instante.'}</span>
     ${c && (D.racha.length || D.pos) ? `<span class="en-stat en-ab">${D.racha.length ? `Racha ${forma(D.racha)}` : ''}${D.racha.length && D.pos ? ' · ' : ''}${D.pos ? `Posición <b class="en-w">${D.pos}.º</b>` : ''}</span>` : ''}</button>`;
  const tor = `${abre('torneos', 'en-tile')}${foto('torneo', { pos: 'right 30%' })}<span class="txt">${titulo('torneos', 'Torneo')}</span><span class="en-ts">${esc(CORTO.torneos[1])}</span>
     ${D.tor ? `<span class="en-stat en-ab">${esc([D.tor.nombre, D.tor.fase].filter(Boolean).join(' · '))}</span>` : ''}${sel('torneos') ? botonesModo('torneos', D) : ''}${cierra('torneos')}`;
  const onl = `${abre('online', 'en-tile')}${foto('online', { pos: 'right 62%' })}<span class="txt">${titulo('online', 'Online')}</span><span class="en-ts">${esc(CORTO.online[1])}</span>
     ${onlineDato(D)}${sel('online') ? botonesModo('online', D) : ''}${cierra('online')}`;
  const fed = `${abre('federacion', 'en-tile')}${foto('federacion', { pos: 'right 80%' })}<span class="txt">${titulo('federacion', 'Federación')}</span><span class="en-ts">${esc(CORTO.federacion[1])}</span>
     ${D.fed ? `<span class="en-stat en-ab">${esc([D.fed.liga, D.fed.temp].filter(Boolean).join(' · '))}</span>` : ''}${sel('federacion') ? botonesModo('federacion', D) : ''}${cierra('federacion')}`;
  return `<div class="en-g23">${carrera}${prox}${rap}${tor}${onl}${fed}</div>`;
}
function onlineDato(D, corto) {
  const o = D.on || {}, a = +o.amigos || 0, k = +o.competencias || 0;
  if (!D.ses && !a && !k) return '';
  const t = corto ? pl(a, 'amigo', 'amigos') : [pl(a, 'amigo', 'amigos'), pl(k, 'competencia', 'competencias')].join(' · ');
  return `<span class="en-stat en-ab">${D.ses ? '<i class="en-on-dot" title="Sesión iniciada"></i>' : ''}${t}</span>`;
}
function inicioV(D) {
  const c = D.c, P = D.prox;
  const hero = `${abre('carrera', 'en-hero1')}${foto('modo-carrera')}
   ${c ? `<span class="en-kick">${esc([c.club, D.fecha && 'Fecha ' + D.fecha, D.pos && D.pos + '.º'].filter(Boolean).join(' · '))}</span>` : ''}<span class="txt">${titulo('carrera', 'Modo carrera')}</span>
   <span class="en-ts">${c ? esc('Temporada ' + D.temp) : esc(CORTO.carrera[1])}</span>${sel('carrera') ? botonesModo('carrera', D) : botonesCarrera(D)}${cierra('carrera')}`;
  const prox = `<button type="button" class="en-p en-prox prx en-noche" onclick="${c ? "go('dashboard')" : "go('saves')"}">${foto('proximo-partido')}<h2 class="en-tt">Próximo partido</h2>
   ${c && P ? `<span class="en-vs">${ESC(P.home, 44)}<span>VS</span>${ESC(P.away, 44)}<span class="en-vt">${esc(compTxt(P, true))}${P.d ? `<small>${esc(fechaTxt(P.d, true))}</small>` : ''}</span></span>`
      : `<span class="en-vs"><span class="en-vt"><small>${c ? 'Temporada terminada: empezá la próxima desde tu carrera.' : 'Cargá o creá una partida para ver tu próximo rival.'}</small></span></span>`}</button>`;
  /* la grilla de 2x2: la segunda fila queda debajo del pliegue en 390x664 */
  const sq = (x, f, nom, dato, dif) => `${abre(x, 'en-sq')}${foto(f, { v: true }, dif)}<span class="txt">${titulo(x, nom)}</span>${dato ? `<span class="en-ts">${dato}</span>` : ''}${sel(x) ? botonesModo(x, D) : ''}${cierra(x)}`;
  const rap = `<button type="button" class="en-p en-sq rap en-noche" onclick="${c ? 'openMatch()' : 'MCInicio.sinCarrera()'}">${foto('partido-rapido', { v: true })}<h2 class="en-tt">Partido rápido</h2>${c && D.racha.length ? `<span class="en-ts">Racha ${forma(D.racha)}</span>` : ''}</button>`;
  const o = D.on || {};
  return `<div class="en-vgrid">${hero}${prox}<div class="en-g22">${rap}${sq('torneos', 'torneo', 'Torneo', D.tor ? esc(D.tor.nombre) : '')}${sq('online', 'online', 'Online', D.ses || +o.amigos ? (D.ses ? '<i class="en-on-dot"></i>' : '') + pl(+o.amigos || 0, 'amigo', 'amigos') : '', true)}${sq('federacion', 'federacion', 'Federación', D.fed ? esc(D.fed.liga) : '', true)}</div></div>`;
}

/* ---- JUGAR ---- */
function ligasDe(n) {
  const R = (REG.find(r => r[0] === region) || REG[0])[2], LG = G('LEAGUES') || {}, CL = G('CLUBS');
  const L = (G('LEAGUE_ORDER') || []).filter(p => LG[p] && !(window.MC_DIVR && MC_DIVR.esDiv && MC_DIVR.esDiv(p)) && (!CL || (CL[p] || []).length)
    && (!R || (window.MC10 && MC10.regOf && R.includes(MC10.regOf(p)))));
  const LO = window.MC_LOGOS_TOP || {};
  return L.filter(p => LO[p]).concat(L.filter(p => !LO[p])).slice(0, n);   /* las que tienen logo primero, en el orden del juego */
}
function ligaHTML(p) {
  const LG = G('LEAGUES') || {}, lo = (window.MC_LOGOS_TOP || {})[p], ab = esc(((LG[p] || {}).abrev || p.slice(0, 3)).toUpperCase());
  return `<button type="button" class="en-p en-lg lc" data-p="${esc(p)}" onclick="MCInicio.liga(this.dataset.p)">${lo ? `<img src="assets/ligas/${esc(lo)}.webp" alt="" loading="lazy" onerror="this.outerHTML='<span class=&quot;en-sl0&quot;>${ab}</span>'">` : `<span class="en-sl0">${ab}</span>`}
   <span><b>${esc(p)}</b><small>${esc((LG[p] || {}).nombre || '')}</small></span></button>`;
}
const chips = () => `<span class="en-chips" role="group" aria-label="Región">${REG.map(([k, t]) => `<button type="button" class="${k === region ? 'en-on' : ''}" aria-pressed="${k === region}" onclick="MCInicio.region('${k}')">${t}</button>`).join('')}</span>`;
const buscar = cls => `<button type="button" class="en-fld ${cls}" onclick="MCInicio.verTodas()">${FXo().I('user')}Buscar liga o país…</button>`;
function jugarH(D) {
  const c = D.c;
  const car = `${abre('carrera', 'en-tile')}${foto('modo-carrera')}<span class="txt">${titulo('carrera', 'Modo carrera')}</span>
   ${c ? `<span class="en-stat en-club">${ESC(c.club, 30)}${esc([c.club, D.fecha && 'Fecha ' + D.fecha].filter(Boolean).join(' · '))}</span>` : `<span class="en-ts">${esc(CORTO.carrera[1])}</span>`}
   ${sel('carrera') ? botonesModo('carrera', D) : botonesCarrera(D)}${cierra('carrera')}`;
  const tor = `${abre('torneos', 'en-tile')}${foto('torneo', { pos: 'right 30%' })}<span class="txt">${titulo('torneos', 'Torneo')}</span><span class="en-ts">${esc(CORTO.torneos[1])}</span>
   ${D.tor ? `<span class="en-stat en-ab">${esc([D.tor.nombre, D.tor.fase].filter(Boolean).join(' · '))}</span>` : ''}${sel('torneos') ? botonesModo('torneos', D) : ''}${cierra('torneos')}`;
  return `<div class="en-j1">${car}${tor}</div>
   <div class="en-lbl en-lb2 lh"><span>Ligas</span>${chips()}${buscar('en-bus')}<a role="button" tabindex="0" onclick="MCInicio.verTodas()">Ver todas ›</a></div>
   <div class="en-lgs">${ligasDe(14).map(ligaHTML).join('')}</div>
   <button type="button" class="en-p en-tile en-strip tit en-noche" onclick="MCInicio.titulos()">${foto('titulos', { pos: 'right 34%' })}${FXo().I('cup')}<h2 class="en-tt">Mis títulos</h2>
    <span class="en-ts">${D.nt ? pl(D.nt, 'título', 'títulos') + ' · vitrina de carrera y online' : 'Tu vitrina de carrera y online'}</span><span class="en-go">${FXo().I('der')}</span></button>`;
}
function jugarV(D) {
  const c = D.c;
  const hero = `${abre('carrera', 'en-hero1 en-jh')}${foto('modo-carrera')}
   <span class="en-jcl">${c ? ESC(c.club, 48) : ''}<span><span class="en-kick">${c ? 'Tu carrera' : 'Modo carrera'}</span><span class="txt">${sel('carrera') ? `<h1 class="en-tt">${esc(c ? c.club : CORTO.carrera[0])}</h1>` : `<h2 class="en-tt">${esc(c ? c.club : 'Modo carrera')}</h2>`}</span></span></span>
   <span class="en-ts">${c ? esc(['Temporada ' + D.temp, D.fecha && `Fecha ${D.fecha} de ${D.tot}`, D.pos && D.pos + '.º en la tabla'].filter(Boolean).join(' · ')) : esc(CORTO.carrera[1])}</span>
   ${c && D.tot ? `<span class="en-mt" data-en-barra><u style="--v:${Math.round(100 * Math.max(0, D.fecha - 1) / D.tot)}%;--c:var(--en-y)"></u></span>` : ''}
   ${sel('carrera') ? botonesModo('carrera', D) : botonesCarrera(D)}${cierra('carrera')}`;
  const tor = `${abre('torneos', 'en-sq')}${foto('torneo', { v: true })}<span class="txt">${titulo('torneos', 'Torneo')}</span>${D.tor ? `<span class="en-ts">${esc([D.tor.nombre, D.tor.fase].filter(Boolean).join(' · '))}</span>` : ''}${sel('torneos') ? botonesModo('torneos', D) : ''}${cierra('torneos')}`;
  const tit = `<button type="button" class="en-p en-sq tit en-noche" onclick="MCInicio.titulos()">${foto('titulos', { pos: '70% center' })}<h2 class="en-tt">Mis títulos</h2><span class="en-ts">${D.nt ? pl(D.nt, 'título', 'títulos') : 'Tu vitrina'}</span></button>`;
  return `${hero}<div class="en-j2">${tor}${tit}</div>
   <div class="en-lbl en-lb2 lh"><span>Ligas</span><a role="button" tabindex="0" onclick="MCInicio.verTodas()">Ver todas ›</a></div>
   ${buscar('en-busv')}<div class="en-chf">${chips()}</div>
   <div class="en-lgs">${ligasDe(9).map(ligaHTML).join('')}</div>`;
}

/* ---- ONLINE, FEDERACIÓN y PERSONALIZAR (sin objetivo: con los componentes de la guía) ---- */
function tab2(D, x, otro) {
  const ft = { online: ['online', 'right 62%'], federacion: ['federacion', 'right 80%'] }[x];
  const md = `${abre(x, 'en-tile')}${foto(ft[0], { pos: ft[1] })}<span class="txt">${titulo(x, NOMBRE[x])}</span><span class="en-ts">${esc(CORTO[x][1])}</span>
   ${x === 'online' ? onlineDato(D) : D.fed ? `<span class="en-stat en-ab">${esc([D.fed.liga, D.fed.temp].filter(Boolean).join(' · '))}</span>` : ''}${sel(x) ? botonesModo(x, D) : ''}${cierra(x)}`;
  return `<div class="en-t2">${md}${otro}</div>`;
}
function personalizar(D) {
  const c = D.c, F = FXo();
  const op = (ic, t, p, on) => `<button type="button" class="en-opt" onclick="${on}">${F.I(ic)}<span class="en-tx"><h5>${t}</h5><p>${p}</p></span>${F.I('der')}</button>`;
  return `<div class="en-p en-sh en-noche">${foto('vestuario')}<div class="en-tt">Personalizar</div><div class="en-ts">Ajustes, imágenes, cuenta y copias de tus partidas.</div></div>
   <div class="en-p opc">${op('gear', 'Ajustes', 'Idioma, sonido, tema claro u oscuro.', 'MCInicio.ajustes()')}${op('shirt', 'Pack de imágenes', 'Fotos de jugadores e imágenes de clubes.', 'window.MCPack?MCPack.abrir():MCInicio.ajustes()')}
    ${op('user', 'Cuenta', 'Perfil, nube y amigos.', 'MCInicio.cuenta()')}${op('save', 'Copia de seguridad', 'Exportá e importá tus partidas.', "go('backup')")}
    ${op('team', 'Editor de jugadores', 'Base de jugadores del juego.', "go('players')")}${op('board', 'Más opciones', 'Todo lo demás del juego.', "go('more')")}</div>`;
}
function cuerpo(D, V) {
  const tit = `<button type="button" class="en-p en-tile en-strip tit en-noche" onclick="MCInicio.titulos()">${foto('titulos', { pos: 'right 34%' })}${FXo().I('cup')}<h2 class="en-tt">Mis títulos</h2>
    <span class="en-ts">${D.nt ? pl(D.nt, 'título', 'títulos') + ' · vitrina de carrera y online' : 'Tu vitrina de carrera y online'}</span><span class="en-go">${FXo().I('der')}</span></button>`;
  if (tab === 'inicio') return V ? inicioV(D) : inicioH(D);
  if (tab === 'jugar') return V ? jugarV(D) : jugarH(D);
  if (tab === 'online') return tab2(D, 'online', `<button type="button" class="en-p en-tile en-noche" onclick="MCInicio.cuenta()">${foto('cuenta')}<h2 class="en-tt">${D.ses ? 'Mi cuenta' : 'Iniciar sesión'}</h2><span class="en-ts">${D.ses ? 'Perfil, nube, amigos y logros.' : 'Entrá para jugar online y guardar en la nube.'}</span></button>`) + tit;
  if (tab === 'federacion') return tab2(D, 'federacion', `<button type="button" class="en-p en-tile en-noche" onclick="MCInicio.verTodas()">${foto('selecciones')}<h2 class="en-tt">Ligas del mundo</h2><span class="en-ts">Todas las ligas y sus divisiones.</span></button>`);
  return personalizar(D);
}
let vertAl = null;
function build() {
  const s = $('home'); if (!s) return; const old = $('m12H'); if (old) old.remove();
  let box = $('miH'); if (!box) { box = document.createElement('div'); box.id = 'miH'; s.insertBefore(box, s.firstChild) }
  const c = CAR(), ses = window.MCNube && MCNube.sesion(), F = FXo(), V = !!(F.vert && F.vert()), D = datos();
  vertAl = V;
  /* las pestañas (arriba en horizontal, barra fija de abajo en vertical) son siempre el mismo nodo: así el marcador se desliza */
  const pest = box.querySelector('.fx-tabs');
  const nv = F.nivel ? F.nivel() : { n: 1, g: 0, t: 1 }, gm = F.gemas ? F.gemas() : 0, nl = F.sinLeer ? F.sinLeer() : 0;
  box.innerHTML = `<div class="w">
  <div class="top">
   <a class="logo mc-mk" onclick="go('home')" aria-label="Modo Carrera">${window.MCMarca ? MCMarca.simbolo({ px: 30 }) : ''}${window.MCMarca ? MCMarca.nombre({ alto: 15 }) : '<b>Modo Carrera</b>'}</a>
   <div class="st">
    <button class="gm" onclick="window.MCGemas?MCGemas.abrir():0" aria-label="Gemas" title="Gemas">${F.I('gem')}<span>${gm}</span></button>
    <div class="nv" title="Nivel: logros obtenidos"><b>${nv.n}</b><span>${nv.g}/${nv.t} logros<i><em style="width:${Math.round(nv.g / nv.t * 100)}%"></em></i></span></div>
    <button class="nt" onclick="FX.bandeja()" aria-label="Notificaciones" title="Notificaciones">${F.I('bell')}${nl ? `<span class="fx-glob">${nl}</span>` : ''}</button>
    <button class="usr${ses ? ' on' : ''}" onclick="MCInicio.cuenta()" aria-label="Cuenta" title="Cuenta">${F.I('user') || IL.persona}</button>
    <button class="cfg" onclick="MCInicio.ajustes()" aria-label="Ajustes" title="Ajustes">${F.I('gear') || IL.ajustes}</button>
    ${c ? `<button class="esc" onclick="go('dashboard')" aria-label="${esc(c.club)}" title="${esc(c.club)}">${badge(c.club, 24)}</button>` : `<button class="esc vacio" onclick="go('newcareer')" aria-label="Elegí tu club" title="Elegí tu club"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/></svg></button>`}
   </div>
  </div>
  <div class="hd2"><div class="fx-tabs" role="tablist">${TABS.map(([k, l, ic]) => `<button role="tab" data-k="${k}" class="${k === tab ? 'on' : ''}" aria-selected="${k === tab}" onclick="MCInicio.tab('${k}')">${F.I(ic)}<span>${l}</span></button>`).join('')}</div></div>
  <div class="en-r en-main en-s-${tab === 'inicio' ? 'inicio' : tab === 'jugar' ? 'jugar' : 'ini2'}" data-tema="fijo">${cuerpo(D, V)}</div>
  </div>`;
  const nuevas = box.querySelector('.fx-tabs');
  if (pest && nuevas) { pest.querySelectorAll('button').forEach(b => { const on = b.dataset.k === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on) }); nuevas.replaceWith(pest) }
  const raiz = box.querySelector('.en-r');
  try { if (window.MCMov) { MCMov.marcador && MCMov.marcador(pest || nuevas); const ch = raiz.querySelector('.en-chips'); if (ch && MCMov.marcador) MCMov.marcador(ch); if (MCMov.barras) MCMov.barras(raiz) } } catch (e) { }
  diferir();
}
/* al cruzar el corte de 600 px se dibuja la otra variante */
try { matchMedia('(max-width:600px)').addEventListener('change', () => { if (document.querySelector('#home.active') && vertAl !== null && vertAl !== !!(FXo().vert && FXo().vert())) build() }) } catch (e) { }
const badge = (n, z) => { try { return window.clubBadge ? clubBadge(n, z) : '' } catch (e) { return '' } };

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
  region(k) { if (!REG.some(r => r[0] === k)) return; region = k; build() },
  modo(k) { if (!MODOS[k]) return; modo = k; try { localStorage.setItem(KM, k) } catch (e) { }
    /* el modo elegido se ve en la pestaña donde está su mosaico */
    if ((k === 'online' && tab !== 'online' && tab !== 'inicio') || (k === 'federacion' && tab !== 'federacion' && tab !== 'inicio') || ((k === 'carrera' || k === 'torneos') && tab !== 'jugar' && tab !== 'inicio')) tab = 'inicio';
    build() },
  tabActual: () => tab,
  tab(k) { if (!TABS.some(t => t[0] === k)) return; tab = k; try { localStorage.setItem(KT, k) } catch (e) { } if (k === 'online' || k === 'federacion') { modo = k; try { localStorage.setItem(KM, k) } catch (e) { } } build() },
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
