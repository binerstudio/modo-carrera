/* ===== MODO CARRERA · «ESTADIO DE NOCHE» · NÚCLEO DE LA CAPA DE DISEÑO (window.FX) =====
   Solo presentación: todas las acciones llaman a funciones que ya existían (go, openMatch, save, MCInicio, MC12…).
   Este archivo trae el ARMAZÓN y los HELPERS comunes; cada área dibuja lo suyo en js/fifa/<área>.js y se cuelga de FX / FXP:
     js/fifa/central.js  → FX.hub, FX.avanzar, FX.proximo, FX.verJugador, FX.diaLargo
     js/fifa/plantel.js  → FXP.plantel            js/fifa/partido.js → FXP.previa, FXP.vista, FXP.jugar, FXP.camiseta, FXP.estadio

   ARMAZÓN (el CSS está en css/fifa.css, sección 5)
   - Barra superior de la carrera: body>header (chips: caja, gemas, temporada, campana #fxNot, club).
   - Pestañas: nav.nav es la fila de arriba en horizontal y EL MISMO NODO es la barra fija de abajo en vertical; tabs() le
     pone a cada sección su rótulo (data-fx), su ícono (<svg class="en-i">, una sola vez) y la clase fx-on a la activa.
   - Sub-pestañas: #enSub (primer hijo de main, fuera de .page), pintado por FX.sub() con el mapa SUB.
   - Barra de ayuda: #fxHelp (Volver / Guardar / Bandeja), solo en horizontal. #enVolver: «Volver» de las pantallas sin barras.
   - Celular acostado: encajar() pone html.en-acostado y --en-z (alto / 680); el CSS escala header, nav.nav y main con zoom.
   - Ventana / hoja: #modal > #sheet.en-hoja (el tirador .en-grab se agrega solo como primer hijo).
   - despues(id) corre después de cada go(): CSS del área, fondo, historial, fx-sinbarra, pestañas, campana, central.
     revisar() corre (una vez por cuadro) cuando cambia algo dentro de main: plantel, previa y sub-pestañas.

   HELPERS (todos devuelven HTML en texto, salvo indicación)
   - FX.I(nombre)  <svg class="en-i"> de la familia de línea (trazo 1.8, sin relleno). Nombres: gem, bell, user,
       gear, mail, coin, cal, ball, moon, gym, swap, shirt, stad, board, whis, home, play, globe, bank,
       brush, team, desk, cup, back, save, msg, rep, heart, chev (los de diseno/index.html) y der.
   - FX.foto(nombre, {v, pos, m}) <div class="en-ph"> con assets/ui/<nombre>[-v][-m].webp de fondo. -m en celular o con m:true
       (m:false fuerza la grande); -v con v:true; pos = background-position.
   - FX.fotoUrl(nombre, {v, m})  solo la ruta de esa foto.
   - FX.cab(foto, titulo, subtitulo, htmlDerecha, pos)  cabecera de sección (.en-p.en-sh) con su foto.
   - FX.cabCapa(foto, titulo, subtitulo, 'X.cerrar()', htmlDerecha, pos)  cabecera de una CAPA de pantalla completa: la capa lleva
       la clase en-capa (css/fifa.css: ocupa el lugar de main entre las barras; lo de atrás no se ve) y adentro .ebIn > cabecera + bloques.
       Fila de sub-pestañas propia: <div class="en-subs"><button class="en-on">…</button>…</div> (el mismo estilo de #enSub).
   - FX.kpi(rotulo, valor, clase) dato de cabecera (.en-kpi).
   - FX.vert()  true en celular parado: (max-width:600px), el mismo corte que el CSS.
   - FX.acostado()  true en celular acostado (html.en-acostado).
   - FX.esc(texto)  escapa HTML.            FX.badge(club, px)  escudo del club.
   - FX.figura(nombre, club, n, tipo)  <img> del jugador: la foto del pack si el usuario la cargó; si no, la foto de la guía
       (tipo: 'busto' por defecto, 'silueta' = jugador-silueta-v, 'brazos' = jugador-brazos-v).
   - FX.camiseta(club, {num})  camiseta en SVG con los colores del club: SOLO para mostrar camisetas (ventana de camisetas
       del partido), nunca como imagen de un jugador.
   - FX.css(área) / FX.fondo(nombre)  hoja css/en/<área>.css y foto de fondo (ver más abajo).
   - FX.tabs() / FX.sub()  repintan pestañas y sub-pestañas.   FX.volver(), FX.guardar(), FX.bandeja(): la barra de ayuda.
   Movimiento: se llama con guarda (window.MCMov && MCMov.marcador(cont)); con el movimiento apagado no hace falta nada. */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CAR = () => { try { return typeof career !== 'undefined' ? career : null } catch (e) { return null } };
const toast = m => { try { window.xToast ? xToast(m) : alert(m) } catch (e) { } };
const badge = (n, z) => { try { return window.clubBadge ? clubBadge(n, z) : '' } catch (e) { return '' } };
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0 };
document.body.classList.add('fx');
const vert = () => matchMedia('(max-width:600px)').matches;
const acostado = () => document.documentElement.classList.contains('en-acostado');

/* ---------- íconos: una sola familia de línea (los símbolos de diseno/index.html) ---------- */
const TR = {
  gem: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l-2 6 5 12 5-12-2-6"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.2 0 3 6 1.3 6 4 0 1.3-1.3 2.3-3 2.3-1.4 0-2.6-.6-3.2-1.6M12 6v2M12 16.5V18"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5l4.3 3.1-1.6 5H9.3l-1.6-5zM12 3v4.5M3.5 9.5l4.2 1.1M20.5 9.5l-4.2 1.1M6.5 19l2.8-3.4M17.5 19l-2.8-3.4"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  gym: '<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>',
  swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
  shirt: '<path d="M8 3l4 2 4-2 5 4-3 3-2-1v12H8V9l-2 1-3-3z"/>',
  stad: '<ellipse cx="12" cy="9" rx="9" ry="4"/><path d="M3 9v6c0 2.2 4 4 9 4s9-1.8 9-4V9"/>',
  board: '<rect x="3" y="4" width="18" height="13" rx="1"/><path d="M12 4v13M8 21l4-4 4 4"/><circle cx="7.5" cy="10.5" r="1.2"/><circle cx="16.5" cy="10.5" r="1.2"/>',
  whis: '<circle cx="9" cy="14" r="5"/><path d="M9 9h10l3 2-3 2h-5M9 14h.01"/>',
  home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  bank: '<path d="M3 9l9-5 9 5M5 9v9M10 9v9M14 9v9M19 9v9M3 20h18"/>',
  brush: '<path d="M4 20c0-3 2-4 4-4s3 1 3 3-2 3-7 1zM10 15L20 4"/>',
  team: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0M16 5a3.5 3.5 0 0 1 0 7M22 20a6 6 0 0 0-4-5.6"/>',
  desk: '<rect x="3" y="7" width="18" height="13" rx="1"/><path d="M9 7V4h6v3M3 12h18"/>',
  cup: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3c0 3 2 5 4 5M17 6h4c0 3-2 5-4 5M12 14v4M8 20h8"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  save: '<path d="M5 3h12l4 4v14H5zM8 3v6h8V3M8 21v-7h8v7"/>',
  msg: '<path d="M4 5h16v11H9l-5 4z"/>',
  rep: '<path d="M5 9h12l-3-3M19 15H7l3 3"/>',
  heart: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>',
  chev: '<path d="M6 9l6 6 6-6"/>',
  der: '<path d="M9 6l6 6-6 6"/>'
};
const I = n => TR[n] ? `<svg class="en-i" viewBox="0 0 24 24" aria-hidden="true">${TR[n]}</svg>` : '';
/* nombres de la 13.0 (los siguen pidiendo otros módulos): los mismos íconos de la familia */
const IC = { mail: I('mail'), gema: I('gem'), campana: I('bell'), atras: I('back'), guardar: I('save'), pelota: I('ball'), cono: I('gym'), canje: I('swap'), copa: I('cup'), descanso: I('moon'), der: I('der'), persona: I('user'), ajustes: I('gear') };

/* ---------- fotos de la interfaz (assets/ui) y piezas comunes ---------- */
function fotoUrl(nombre, o) { o = o || {}; return 'assets/ui/' + String(nombre).replace(/[^a-z0-9-]/gi, '') + (o.v ? '-v' : '') + ((o.m == null ? vert() : o.m) ? '-m' : '') + '.webp' }
function foto(nombre, o) { o = o || {}; return `<div class="en-ph" style="background-image:url(${fotoUrl(nombre, o)})${o.pos ? ';background-position:' + esc(o.pos) : ''}"></div>` }
function cab(img, titulo, sub, der, pos) { return `<div class="en-p en-sh">${foto(img, { pos })}<div class="en-tt">${esc(titulo)}</div>${sub ? `<div class="en-ts">${esc(sub)}</div>` : ''}${der ? `<div class="en-rt">${der}</div>` : ''}</div>` }
/* cabecera de una capa .en-capa: la de sección con su foto + «volver» (lleva .ebHd y .bk: de ahí cierran FX.volver(), las barras y las pruebas) */
function cabCapa(img, titulo, sub, cerrar, der, pos) { return `<header class="ebHd en-p en-sh en-noche">${foto(img, { pos })}<button type="button" class="bk" onclick="${esc(cerrar)}" aria-label="Volver">${I('back')}</button><h1 class="en-tt">${esc(titulo)}</h1>${sub ? `<div class="en-ts">${esc(sub)}</div>` : ''}${der ? `<div class="en-rt">${der}</div>` : ''}</header>` }
function kpi(rotulo, valor, clase) { return `<div class="en-kpi"><small>${esc(rotulo)}</small><b${clase ? ` class="${esc(clase)}"` : ''}>${esc(valor)}</b></div>` }

/* ---------- camiseta en SVG (los colores de cada club; si no figura, el genérico estable). Solo para mostrar camisetas ---------- */
let nKit = 0;
function kitDe(club) { try { return window.MCCamisetas ? MCCamisetas.titular(club) : null } catch (e) { return null } }
function camiseta(club, opt) {
  opt = opt || {}; const k = kitDe(club) || { d: 'liso', c1: '#e8ece9', c2: '#0E3B2E', sh: '#0E3B2E' }, id = 'fxk' + hash(club + '|' + (opt.num == null ? '' : opt.num)).toString(36);
  const c1 = k.c1, c2 = k.c2 || c1;
  const S = 'M30 8 L42 4 Q50 10 58 4 L70 8 L92 22 L84 40 L74 35 L74 94 L26 94 L26 35 L16 40 L8 22 Z';
  const dis = {
    rayas: `<g clip-path="url(#${id})">${[0, 1, 2, 3, 4].map(i => `<rect x="${22 + i * 12}" y="0" width="6" height="100" fill="${c2}"/>`).join('')}</g>`,
    aros: `<g clip-path="url(#${id})">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="0" y="${16 + i * 14}" width="100" height="7" fill="${c2}"/>`).join('')}</g>`,
    banda: `<g clip-path="url(#${id})"><path d="M20 20 L36 20 L84 96 L68 96 Z" fill="${c2}"/></g>`,
    franja: `<g clip-path="url(#${id})"><rect x="0" y="34" width="100" height="16" fill="${c2}"/></g>`,
    franjaV: `<g clip-path="url(#${id})"><rect x="43" y="0" width="14" height="100" fill="${c2}"/></g>`,
    mitad: `<g clip-path="url(#${id})"><rect x="50" y="0" width="50" height="100" fill="${c2}"/></g>`,
    mangas: `<g clip-path="url(#${id})"><path d="M0 0 L30 8 L26 35 L16 40 L0 40Z M100 0 L70 8 L74 35 L84 40 L100 40Z" fill="${c2}"/></g>`,
    v: `<g clip-path="url(#${id})"><path d="M36 6 L50 30 L64 6 L64 14 L50 38 L36 14Z" fill="${c2}"/></g>`,
    cruz: `<g clip-path="url(#${id})"><rect x="43" y="0" width="14" height="100" fill="${c2}"/><rect x="0" y="36" width="100" height="14" fill="${c2}"/></g>`
  }[k.d] || '';
  const num = opt.num != null ? `<text x="50" y="72" text-anchor="middle" font-family="Barlow Semi Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="30" fill="${k.d === 'liso' ? c2 : '#fff'}" stroke="${k.d === 'liso' ? 'none' : 'rgba(0,0,0,.35)'}" stroke-width=".8">${esc(opt.num)}</text>` : '';
  return `<svg class="fx-kit" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}"><path d="${S}"/></clipPath><linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs>
   <path d="${S}" fill="${c1}"/>${dis}<path d="M42 4 Q50 10 58 4 Q50 16 42 4Z" fill="${c2}" opacity=".9"/>${num}<path d="${S}" fill="url(#${id}s)"/><path d="${S}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/></svg>`;
}
/* imagen de un jugador: la foto del pack (si el usuario cargó una) o la foto de la guía (busto, silueta o brazos cruzados) */
function cara(nombre) { try { return window.MCPack && MCPack.cara ? MCPack.cara(nombre) : null } catch (e) { return null } }
const FIG = { silueta: 'jugador-silueta-v', brazos: 'jugador-brazos-v' };
function figura(nombre, club, num, tipo) { const u = nombre && cara(nombre); return u ? `<img src="${esc(u)}" alt="">` : `<img class="en-sinfoto" src="${fotoUrl(FIG[tipo] || 'jugador-busto', { m: FIG[tipo] ? vert() : true })}" alt="">` }

/* ---------- estado: gemas, nivel (logros), notificaciones ---------- */
function gemas() { try { return window.MCGemas ? MCGemas.saldo() : 0 } catch (e) { return 0 } }
function nivel() { try { const l = window.MCDatos ? MCDatos.lista() : []; const g = l.filter(x => x.fecha).length; return { n: 1 + g, g, t: l.length || 1 } } catch (e) { return { n: 1, g: 0, t: 1 } } }
const KN = 'mc_fx_leidas';
function sinLeer() { const c = CAR(); if (!c) return 0; const n = (c.inbox || []).length; let v = {}; try { v = JSON.parse(localStorage.getItem(KN)) || {} } catch (e) { } const k = c.id || c.club; return Math.max(0, Math.min(9, n - (+v[k] || 0))) }
function leidas() { const c = CAR(); if (!c) return; let v = {}; try { v = JSON.parse(localStorage.getItem(KN)) || {} } catch (e) { } v[c.id || c.club] = (c.inbox || []).length; try { localStorage.setItem(KN, JSON.stringify(v)) } catch (e) { } }
function bandeja() { const c = CAR(); if (!c) { toast('Cargá o creá una partida'); return } leidas(); go('news'); pintarEstado() }

/* ---------- pestañas de la carrera (nav.nav) ---------- */
/* sección → [rótulo, ícono]. El orden y cuáles se ven lo decide el CSS (css/fifa.css, sección 5) */
const TABS = { dashboard: ['CENTRAL', 'home'], squad: ['PLANTEL', 'team'], market: ['FICHAJES', 'swap'], board: ['OFICINA', 'desk'], m12cal: ['TEMPORADA', 'cup'] };
/* página → pestaña */
const DE = { dashboard: 'dashboard', squad: 'squad', tactics: 'squad', training: 'squad', player: 'squad', players: 'squad', advanced: 'squad', market: 'market', negos: 'market', board: 'board', news: 'board', more: 'board', backup: 'board', league: 'm12cal', world: 'm12cal', match: 'dashboard' };
/* sub-pestañas: solo destinos que existen en el juego (mapa completo en la cabecera de subir()) */
const SUB = {
  squad: [['list', 'Plantel'], ['xi', 'Equipo titular'], ['tactics', 'Tácticas'], ['training', 'Entrenamiento'], ['stats', 'Estadísticas']],
  /* las cinco de la maqueta, en su orden, y después lo que el juego tiene de más: Ofertas (del mercado) y Renovaciones y Cedidos
     (pestañas de Negociaciones de la 12.x, que con una negociación abierta ya no tenían por dónde abrirse) */
  market: [['buy', 'Mercado'], ['negos', 'Negociaciones'], ['wish', 'Lista de deseos'], ['sell', 'Ventas'], ['hist', 'Historial'], ['deals', 'Ofertas'], ['renov', 'Renovaciones'], ['cedidos', 'Cedidos']],
  board: [['board', 'Finanzas'], ['news', 'Noticias'], ['more', 'Ajustes']],
  m12cal: [['table', 'Tabla'], ['results', 'Resultados'], ['calendar', 'Calendario'], ['scorers', 'Estadísticas'], ['cup', 'Copas'], ['world', 'Mundo']]
};
const activa = () => (document.querySelector('.page.active') || {}).id || '';
const mov = (f, x) => { try { if (window.MCMov && typeof MCMov[f] === 'function') MCMov[f](x) } catch (e) { } };
/* con una capa de ONLINE abierta sobre el inicio (ligas o partidas online) la pestaña marcada es ONLINE; al cerrarla vuelve la del inicio */
function pestInicio() {
  const p = document.querySelector('#miH .fx-tabs'); if (!p) return;
  const k = document.querySelector('body>#mcLig,body>#mcOn') ? 'online' : window.MCInicio && MCInicio.tabActual ? MCInicio.tabActual() : '';
  p.querySelectorAll('button[data-k]').forEach(b => { const on = b.dataset.k === k; if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); b.setAttribute('aria-selected', on) } });
  mov('marcador', p);
}
let tabOn = '', viaPlantel = false;
/* qué vista está abierta dentro de la página: lo dice la fila de pestañas de la 12.x (queda en el DOM, oculta) */
function vistaDe(sel, re, def) { const b = document.querySelector(sel), m = b && re.exec(b.getAttribute('onclick') || ''); return m ? m[1] : def }
function ligaVista() { let v = 'table'; try { v = leagueView } catch (e) { } return vistaDe('#m12L .tt button.on', /(?:lg|leagueTab)\('(\w+)'\)/, v) }
function subActiva(id, t) {
  if (t === 'squad') { if (id === 'squad') { let m = 'xi'; try { m = MC12.sqMode() } catch (e) { } return m === 'list' ? 'list' : 'xi' } return id === 'tactics' || id === 'training' ? id : id === 'league' ? 'stats' : id === 'player' ? 'list' : null }
  if (t === 'market') {
    /* Negociaciones de la 12.x tiene cinco vistas: Fichajes (la negociación), Renovaciones, Cedidos, y dos que son las mismas listas del mercado (Ventas y Seguimiento = Lista de deseos) */
    if (id === 'negos') { const n = vistaDe('#m12N .st button.on', /negoTab\('(\w+)'\)/, 'fichajes'); return n === 'renov' || n === 'cedidos' ? n : n === 'ventas' ? 'sell' : n === 'seg' ? 'wish' : 'negos' }
    if (id !== 'market') return null; let m = 'buy'; try { m = marketTab } catch (e) { } return vistaDe('#m12K2 .tabs1 button.on', /k2Tab\('(\w+)'\)/, m) }
  if (t === 'board') return id === 'board' || id === 'news' || id === 'more' ? id : null;
  if (t === 'm12cal') return id === 'world' ? 'world' : id === 'league' ? ligaVista() : null;
  return null;
}
function tabs(forzar) {
  const n = document.querySelector('nav.nav'); if (!n) return;
  for (const k in TABS) { const b = n.querySelector(`[data-go="${k}"]`); if (!b) continue;
    if (b.getAttribute('data-fx') !== TABS[k][0]) b.setAttribute('data-fx', TABS[k][0]);
    if (!b.querySelector('svg.en-i')) b.insertAdjacentHTML('afterbegin', I(TABS[k][1]));   /* el ícono de la barra de abajo: hijo real, una sola vez */
    if (b.tagName === 'A' && !b.__fx) { b.__fx = 1; b.addEventListener('click', e => { if (!CAR()) { e.stopImmediatePropagation(); MCInicio.sinCarrera() } }, true) } }
  const id = activa(); let t = DE[id];
  /* PLANTEL → Estadísticas abre la vista de goleadores de la liga: mientras se esté ahí, la pestaña sigue siendo PLANTEL */
  if (id === 'league' && viaPlantel && ligaVista() === 'scorers') t = 'squad'; else viaPlantel = false;
  const cambia = t !== tabOn; tabOn = t || '';
  n.querySelectorAll('[data-go]').forEach(b => b.classList.toggle('fx-on', b.getAttribute('data-go') === t));
  sub(id, t);
  if (cambia || forzar === true) mov('marcador', n);
}
/* #enSub: primer hijo de main, fuera de .page (así no cuenta como segunda fila de pestañas de la pantalla) */
function sub(id, t) {
  if (id == null) { id = activa(); t = tabOn }
  const mn = document.querySelector('main'); if (!mn) return;
  let el = $('enSub'); if (!el) { el = document.createElement('div'); el.id = 'enSub'; el.setAttribute('role', 'tablist'); el.setAttribute('aria-label', 'Secciones'); el.setAttribute('data-tema', 'fijo');   /* js/etapa-b/tema.js no le reescribe el estilo en línea al marcador (.en-ind) */
    el.hidden = true; mn.insertBefore(el, mn.firstChild) }
  const S = SUB[t], on = S && id !== 'match' && CAR() ? subActiva(id, t) : null;
  if (on == null) { if (!el.hidden) el.hidden = true; el.__on = ''; return }
  if (el.__t !== t) { el.__t = t; el.innerHTML = S.map(([k, l]) => `<button type="button" role="tab" data-k="${k}" onclick="FX.subir('${k}')">${l}</button>`).join('') }
  let act = null; el.querySelectorAll('button').forEach(b => { const o = b.dataset.k === on; if (o) act = b; if (b.classList.contains('en-on') !== o) { b.classList.toggle('en-on', o); b.setAttribute('aria-selected', o ? 'true' : 'false') } });
  if (el.hidden) el.hidden = false;
  /* la activa siempre a la vista (en el celular la fila desliza hacia los costados): queda a 70 px del borde, como en
     diseno/movimiento.js:143. Solo al cambiar de sub-pestaña o al aparecer la fila: si no, un repintado le movería la fila
     a quien la está deslizando con el dedo */
  const clave = t + '/' + on;
  if (act && el.__on !== clave) { el.__on = clave; if (el.scrollWidth > el.clientWidth + 1) el.scrollLeft = Math.max(0, act.offsetLeft - 70); else if (el.scrollLeft) el.scrollLeft = 0 }
}
/* a dónde lleva cada sub-pestaña (funciones que ya existían): PLANTEL → MC12.sqView('list' | 'xi'), go('tactics' | 'training'),
   MC12.lg('scorers') · FICHAJES → MC12.k2Tab(k), MC12.negoTab('fichajes' | 'renov' | 'cedidos') · OFICINA → go(k) · TEMPORADA → MC12.lg(k), mc10World() */
function subir(k) {
  const t = tabOn;
  try {
    if (t === 'squad') { if (k === 'list' || k === 'xi') return MC12.sqView(k); if (k === 'stats') { MC12.lg('scorers'); viaPlantel = true; return tabs() } return go(k) }
    if (t === 'market') { if (k === 'negos') { MC12.negoTab('fichajes'); return window.scrollTo(0, 0) } if (k === 'renov' || k === 'cedidos') return MC12.negoTab(k); return MC12.k2Tab(k) }
    if (t === 'm12cal') { if (k === 'world') return window.mc10World ? mc10World() : go('world'); return MC12.lg(k) }
    return go(k);
  } catch (e) { console.warn('FX sub', e) }
}

/* ---------- barra de arriba: notificaciones ---------- */
function pintarEstado() {
  const h = document.querySelector('body>header'); if (h && !$('fxNot')) { const b = document.createElement('button'); b.id = 'fxNot'; b.className = 'x-chip'; b.type = 'button'; b.setAttribute('aria-label', 'Bandeja de entrada'); b.onclick = bandeja; h.appendChild(b) }
  const b = $('fxNot'); if (b) { const n = sinLeer(), h2 = I('bell') + (n ? `<span class="fx-glob">${n}</span>` : ''); if (b.__h !== h2) { b.__h = h2; b.innerHTML = h2 } }
  /* el logo de la barra es el horizontal de la maqueta: el nombre lleva debajo «MANAGER DE FÚTBOL» (la 12.x lo arma sin esa línea) */
  const nom = h && h.querySelector('.m12-logo .mc-nom'); if (nom && !nom.querySelector('.mc-sub') && window.MCMarca) try { nom.outerHTML = MCMarca.nombre({ alto: 10, sub: true }) } catch (e) { }
  if (document.body.classList.contains('en-topi')) topInicio(true);
}

/* el calendario del club en orden y su próximo partido (funciones que ya existían: MC12.calEvents, MC12.current). Lo usan la
   central, el inicio (js/inicio/inicio.js) y Noticias (js/etapa-d/noticias.js), que cargan al arranque: por eso vive en la base */
function proximo() {
  const c = CAR(); if (!c || !window.MC12) return null; let ev = [], cur = null;
  try { ev = MC12.calEvents(c).filter(e => e && e.d).sort((a, b) => a.d - b.d) } catch (e) { }
  try { cur = MC12.current() } catch (e) { }
  return { ev, nx: ev.find(e => !e.played), cur };
}

/* ---------- barra de arriba del inicio en las pantallas sin barras (nueva carrera, cargar partida y lo que se abre sin carrera) ----------
   La maqueta las dibuja con la barra del inicio (topInicio: logo, gemas, nivel, notificaciones, cuenta, ajustes). Es la misma de #miH
   (MCInicio.barra, js/inicio/inicio.js) en #enTopI, primer hijo de main: así el celular acostado la escala junto con main. Sin la barra
   de ayuda (celular parado o acostado) muestra además «Volver» (css/fifa.css). body.en-topi le hace lugar (--en-arriba). */
function topInicio(on) {
  const mn = document.querySelector('main'); let el = $('enTopI');
  on = !!(on && mn && window.MCInicio && MCInicio.barra);
  document.body.classList.toggle('en-topi', on);
  if (!on) { if (el && !el.hidden) el.hidden = true; return }
  if (!el) { el = document.createElement('div'); el.id = 'enTopI'; mn.insertBefore(el, mn.firstChild) }
  let h = ''; try { h = MCInicio.barra({ esc: false, volver: true }) } catch (e) { }
  if (el.__h !== h) { el.__h = h; el.innerHTML = h }
  if (el.hidden) el.hidden = false;
}

/* ---------- barra de ayuda (solo en horizontal) y «Volver» de las pantallas sin barras ---------- */
let hist = [];
function ayuda() {
  if (!$('fxHelp')) { const el = document.createElement('div'); el.id = 'fxHelp';
    el.innerHTML = `<div class="in"><button type="button" class="vo" onclick="FX.volver()">${I('back')}Volver</button><button type="button" class="gu" onclick="FX.guardar()">${I('save')}Guardar</button><button type="button" class="ba" onclick="FX.bandeja()">${I('mail')}Bandeja de entrada</button><span class="vr">MODO CARRERA 13</span></div>`;
    document.body.appendChild(el) }
  /* sin la barra de ayuda (celular parado o acostado) las pantallas sin barras necesitan su propio «Volver» */
  const mn = document.querySelector('main');
  if (mn && !$('enVolver')) { const b = document.createElement('button'); b.id = 'enVolver'; b.type = 'button'; b.innerHTML = I('back') + 'Volver'; b.onclick = volver; mn.insertBefore(b, mn.firstChild) }
}
function volver() {
  const capas = document.querySelectorAll(':is(.ebPan,#mcCta,#mcTor,#mcOn,#miPanel):not([data-en-sale])'), panel = capas[capas.length - 1];   /* [data-en-sale]: una capa que ya se cerró y se está desvaneciendo (js/movimiento.js) */
  if (panel) { const bk = panel.classList.contains('ebPan') && panel.querySelector('.ebHd .bk'); if (bk) { bk.click(); return } try { MCCuenta.cerrar() } catch (e) { } try { MCTitulos.cerrar() } catch (e) { } return }
  hist.pop(); const p = hist.pop(); go(p && (CAR() || ['home', 'newcareer', 'saves', 'more', 'players', 'backup'].includes(p)) ? p : 'home') }
document.addEventListener('click', e => { if (!(e.target.closest && e.target.closest('nav.nav [data-go],#miH .fx-tabs button,#miH .top .logo,body>header .m12-logo'))) return;
  document.querySelectorAll('body>.en-capa:not([data-en-sale])').forEach(c => { const b = c.querySelector('.ebHd .bk'); try { b && b.click() } catch (x) { } }) }, true);
function guardar() { const c = CAR(); if (!c) { toast('No hay una partida abierta para guardar'); return } try { save(); toast('Partida guardada') } catch (e) { toast('No se pudo guardar') } }

/* ---------- celular acostado (ancho > 600 y alto < 620): la composición horizontal entra escalada ----------
   Como encajar() de diseno/movimiento.js, pero acá las ventanas, los avisos y el partido son hijos de body: se escala con
   zoom solo body>header, nav.nav y main (css/fifa.css); nunca body, y nunca durante el partido. */
function encajar() {
  const H = document.documentElement, ac = innerWidth > 600 && innerHeight < 620;
  if (ac) H.style.setProperty('--en-z', (innerHeight / 680).toFixed(4)); else H.style.removeProperty('--en-z');
  H.classList.toggle('en-acostado', ac);
}
encajar(); window.addEventListener('resize', encajar); window.addEventListener('orientationchange', encajar);
/* con la página deslizada las barras fijas de arriba toman fondo (quietas arriba de todo son transparentes, como en la guía) */
{ let t = 0; const f = () => { t = 0; document.documentElement.classList.toggle('en-desliza', window.scrollY > 2) }; window.addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(f) }, { passive: true }) }

/* ---------- ventana / hoja: #sheet lleva .en-hoja y, como primer hijo, el tirador de la hoja del celular ---------- */
function hoja() {
  const s = $('sheet'); if (!s || s.__en) return; s.__en = 1; s.classList.add('en-hoja');
  const tirador = () => { if (s.firstElementChild && !s.firstElementChild.classList.contains('en-grab')) s.insertAdjacentHTML('afterbegin', '<i class="en-grab" aria-hidden="true"></i>') };
  new MutationObserver(tirador).observe(s, { childList: true }); tirador();
}

/* ---------- CSS por área y fondo («Estadio de noche») ----------
   El inicio abre solo con css/fifa.css. Lo de cada área está en css/en/<área>.css y se pide con FX.css('<área>'):
   agrega la hoja una sola vez, con data-tema="fijo" y la misma versión que css/fifa.css, siempre en el mismo orden
   (después de css/fifa.css y antes de css/movimiento.css), así no cambia qué regla gana según por dónde se entró. */
const AREAS = ['carrera', 'central', 'plantel', 'partido', 'noticias', 'fichajes', 'oficina', 'temporada', 'sistema', 'nuevacarrera', 'torneos', 'cuenta', 'federacion', 'online'];
const DE_CARRERA = AREAS.slice(0, 9);
function css(area, reposo) {
  area = String(area || '').toLowerCase(); if (!/^[a-z0-9-]+$/.test(area) || area === 'inicio') return null;   /* el inicio va en css/fifa.css */
  let l = document.getElementById('en-css-' + area); if (l) return l;
  const base = document.querySelector('link[href*="css/fifa.css"]'), v = base ? (base.getAttribute('href').split('?')[1] || '') : '';
  l = document.createElement('link'); l.id = 'en-css-' + area; l.rel = 'stylesheet'; l.setAttribute('data-tema', 'fijo'); l.href = 'css/en/' + area + '.css' + (v ? '?' + v : '');
  if (reposo === true) l.setAttribute('data-en-reposo', '');   /* js/movimiento.js: la que se adelanta en reposo no apaga las transiciones mientras llega */
  let ant = base; const n = AREAS.indexOf(area);
  AREAS.forEach((a, i) => { if (n < 0 || i < n) { const x = document.getElementById('en-css-' + a); if (x) ant = x } });
  if (ant && ant.parentNode) ant.parentNode.insertBefore(l, ant.nextSibling); else document.head.appendChild(l);
  return l;
}
/* css/mc12-carrera.css: el dibujo de la 12.x de las pantallas que hoy dibuja «Estadio de noche» (contenedores que quedan ocultos).
   Salió de css/mc12-diseno.css para no pesar al abrir la app; va detrás de ella —gana lo mismo que antes— y sin data-tema, como
   ella. Queda de respaldo: si un dibujo nuevo no llega, la pantalla se ve con el de la 12.x */
function cssViejo(reposo) {
  if (document.getElementById('en-css-v12')) return;
  const ls = document.querySelectorAll('link[href*="css/mc12-diseno.css"]'), ant = ls[ls.length - 1]; if (!ant || !ant.parentNode) return;
  const l = document.createElement('link'); l.id = 'en-css-v12'; l.rel = 'stylesheet'; l.href = ant.getAttribute('href').replace('mc12-diseno.css', 'mc12-carrera.css');
  if (reposo === true) l.setAttribute('data-en-reposo', '');
  ant.parentNode.insertBefore(l, ant.nextSibling);
}
/* al salir del inicio entra todo lo de la carrera de una vez (lo común de la carrera + sus 7 áreas, y lo que queda de la 12.x) */
function cssCarrera() { cssViejo(); DE_CARRERA.forEach(css) }
/* ---------- JS por área ----------
   Los dibujos de la carrera (js/fifa/<área>.js) tampoco se bajan al abrir la app: FX.js() los pide la primera vez que se sale del
   inicio y, con el juego quieto, se adelantan junto con las hojas (cssReposo). Van todos juntos y en orden (async = false).
   Mientras llegan, la pantalla abierta queda oculta (html.en-js-falta: nunca se ve el dibujo de la 12.x); al llegar, cada módulo se
   instala solo y se repinta lo que esté abierto. Si la red no contesta en 4 s o un archivo falla, se muestra lo que haya. */
const JS_CARRERA = ['central', 'plantel', 'partido', 'fichajes', 'oficina', 'temporada', 'sistema', 'nuevacarrera'];
let jsP = null;
function js() {
  if (jsP) return jsP;
  const H = document.documentElement, yo = document.getElementById('mc-fifa'), src = (yo && yo.getAttribute('src')) || 'js/fifa/fifa.js', v = src.split('?')[1] || '', base = src.split('?')[0].replace(/fifa\.js$/, '');
  const faltan = JS_CARRERA.filter(a => !document.getElementById('mc-fifa-' + a)); if (!faltan.length) return jsP = Promise.resolve();
  H.classList.add('en-js-falta'); const mostrar = () => H.classList.remove('en-js-falta'), t = setTimeout(mostrar, 4000);
  jsP = Promise.all(faltan.map(a => new Promise(ok => { const el = document.createElement('script'); el.id = 'mc-fifa-' + a; el.async = false; el.src = base + a + '.js' + (v ? '?' + v : '');
    el.onload = ok; el.onerror = () => { console.warn('FX js: no llegó ' + a); ok() }; document.body.appendChild(el) })))
    .then(() => { clearTimeout(t); try { despues(activa()) } catch (e) { } try { revisar() } catch (e) { } mostrar() });
  return jsP;
}
/* con el juego ya a la vista y quieto se adelantan todas las hojas, de a una, para que entrar a un área no espere a la red */
function cssReposo() {
  const cola = AREAS.slice(), ocio = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 4000 }) : f => setTimeout(f, 600);
  const paso = () => { let a; while ((a = cola.shift()) && document.getElementById('en-css-' + a)); if (!a) { try { cssViejo(true); js() } catch (e) { } return } css(a, true); setTimeout(() => ocio(paso), 250) };
  const visto = () => { if (document.documentElement.classList.contains('mc-cargando')) return setTimeout(visto, 500); mov('precargar', fotosAntes()); setTimeout(() => ocio(paso), 5000) };
  if (document.readyState === 'complete') visto(); else window.addEventListener('load', visto, { once: true });
}
/* fotos que van a pedir las próximas entradas (diseno/MOVIMIENTO.md, «Base de celular»: no aparecen de golpe en medio de una
   entrada): los mosaicos de la central, las cabeceras de sección, el césped y los fondos del partido. MCMov.precargar las pide
   en reposo, apenas se ve la app; no corre con el movimiento apagado por bandera, con «ahorro de datos» ni en redes 2G */
function fotosAntes() {
  const v = vert(), u = n => 'assets/ui/' + n + '.webp';
  return [...new Set(['fichajes', 'tacticas', 'calendario', 'finanzas', 'academia', 'jugador-silueta-v', 'jugador-busto'].map(n => u(n + '-m'))
    .concat(['tacticas', 'calendario', 'finanzas', 'fichajes', 'gol', 'selecciones', 'prensa', 'jugador-busto'].map(n => fotoUrl(n)),
      [v ? 'cesped-v-m' : 'cesped-v', 'fondo-' + (v ? 'vertical' : 'horizontal') + '-previa', 'victoria-fondo', 'derrota-fondo'].map(u)))];
}
/* fondo de la pantalla: FX.fondo('previa' | 'victoria' | 'derrota') cambia la foto de body.fx::before; FX.fondo() vuelve al general */
function fondo(nombre) {
  const b = document.body; if (!b) return;
  if (nombre === 'previa' || nombre === 'victoria' || nombre === 'derrota') b.setAttribute('data-en-fondo', nombre); else b.removeAttribute('data-en-fondo');
}
/* pantallas sin barra superior ni pestañas: todo lo que se abre sin una carrera (menos el inicio) y, siempre, nueva carrera y
   cargar partida (son pantallas del inicio; la maqueta dibuja la nueva carrera sin barras) */
const SIN_BARRA = ['newcareer', 'saves'];
function despues(id) {
  if (id && id !== 'home') { cssCarrera(); js() }
  if (id === 'newcareer') css('nuevacarrera');
  if (id !== 'match' && document.body.hasAttribute('data-en-fondo')) fondo();   /* los fondos especiales son del partido: al salir vuelve el general */
  try { if (!hist.length || hist[hist.length - 1] !== id) hist.push(id); if (hist.length > 30) hist.shift() } catch (e) { }
  const sinb = (!CAR() && id !== 'home') || SIN_BARRA.includes(id);
  document.body.classList.toggle('fx-sinbarra', sinb);
  try { topInicio(sinb && id !== 'match') } catch (e) { console.warn('FX topInicio', e) }
  try { tabs(true) } catch (e) { console.warn('FX tabs', e) }
  try { pintarEstado() } catch (e) { }
  if (id === 'dashboard' && FX.hub) try { FX.hub() } catch (e) { console.warn('FX hub', e) }
}
/* revisar(): lo que hay que volver a decorar cuando el juego redibuja algo dentro de main (una vez por cuadro) */
let pend = 0;
function revisar() {
  pend = 0; const P = window.FXP || {};
  if (P.plantel) try { P.plantel() } catch (e) { console.warn('FX plantel', e) }
  if (P.previa) try { P.previa() } catch (e) { console.warn('FX previa', e) }
  try { tabs() } catch (e) { }
}
const obs = new MutationObserver(() => { if (!pend) pend = requestAnimationFrame(revisar) });
const oGo = window.go;
if (typeof oGo === 'function' && !oGo.__fx) { const w = function (id) { if (id !== 'squad') document.body.classList.remove('fx-hoja'); const r = oGo.apply(this, arguments); try { despues(activa() || id) } catch (e) { } try { revisar() } catch (e) { } return r }; w.__fx = 1; window.go = w }
/* las vistas de adentro de una página (tabla / calendario / copas, plantel / titulares, pestañas del mercado) cambian sin pasar
   siempre por go(): después de cada una se repintan las pestañas y las sub-pestañas */
if (window.MC12) ['lg', 'leagueTab', 'sqView', 'k2Tab', 'nego', 'negoTab'].forEach(f => { const o = MC12[f]; if (typeof o !== 'function' || o.__fx) return; const w = function () { const r = o.apply(this, arguments); try { tabs() } catch (e) { } return r }; w.__fx = 1; MC12[f] = w });
try { if (window.MC12 && MC12.after) MC12.after('applyLanguage', () => { try { tabs() } catch (e) { } }) } catch (e) { }

const FX = window.FX = { I, IC, ART: {}, foto, fotoUrl, cab, cabCapa, kpi, vert, acostado, encajar, css, cssCarrera, js, proximo, fondo, camiseta, figura, cara, badge, esc, gemas, nivel, sinLeer, pestInicio, bandeja, leidas, volver, guardar, tabs, sub, subir, pintarEstado, revisar };
window.FXP = window.FXP || {}; window.FXP.vert = vert;
const listo = () => {
  ayuda(); hoja();
  try { despues(activa()) } catch (e) { }
  const mn = document.querySelector('main'); if (mn) obs.observe(mn, { childList: true, subtree: true });
  try { revisar() } catch (e) { }
  try { cssReposo() } catch (e) { }
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(listo, 0)); else setTimeout(listo, 0);
})();
