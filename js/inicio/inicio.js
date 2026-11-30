/* ===== MODO CARRERA · REDISEÑO DE LA PANTALLA DE INICIO (según las 4 imágenes de referencia) =====
   - Arriba: persona (abre el panel de Cuenta: sesión, nube, amigos), logo con corona y engranaje (Configuración).
   - Portada que cambia según el modo elegido abajo, con CARGAR PARTIDA y NUEVA PARTIDA para ese modo.
   - Modos: Modo Carrera, Torneos personalizados, Modo Carrera Online y Modo Federación (próximamente).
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

/* ---------- íconos (dibujados acá, dorados) ---------- */
const I = {
  persona: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.2" r="4.2" fill="currentColor"/><path d="M3.8 21c.6-4.6 4-7.2 8.2-7.2s7.6 2.6 8.2 7.2z" fill="currentColor"/></svg>',
  engranaje: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19.4 13a7.7 7.7 0 000-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 00-1.7-1L15 3.3h-4l-.4 2.6a7.4 7.4 0 00-1.7 1l-2.5-1-2 3.5L6.6 11a7.7 7.7 0 000 2l-2.1 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1l.4 2.6h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 110-7 3.5 3.5 0 010 7z" transform="translate(-1 0)"/></svg>',
  corona: '<svg viewBox="0 0 40 24"><defs><linearGradient id="miG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".55" stop-color="#e7b43c"/><stop offset="1" stop-color="#b8820f"/></linearGradient></defs><path d="M2 8l8 7 10-13 10 13 8-7-3 14H5z" fill="url(#miG)"/><circle cx="20" cy="2.5" r="2.2" fill="url(#miG)"/><circle cx="2.5" cy="7.5" r="1.9" fill="url(#miG)"/><circle cx="37.5" cy="7.5" r="1.9" fill="url(#miG)"/></svg>',
  carpeta: '<svg viewBox="0 0 24 24"><path d="M3 6.5A1.5 1.5 0 014.5 5h4.6l2 2.2h8.4A1.5 1.5 0 0121 8.7v9.8a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 18.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.5l13 7.5-13 7.5z" fill="currentColor"/></svg>',
  globo: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  wifi: '<svg viewBox="0 0 24 24"><path d="M2 9a15 15 0 0120 0M5.5 12.5a10 10 0 0113 0M9 16a5 5 0 016 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="19.2" r="1.7" fill="currentColor"/></svg>',
  /* modos */
  mCarrera: '<svg viewBox="0 0 48 48"><path d="M24 6l12 5v9c0 8-5.3 14-12 17-6.7-3-12-9-12-17v-9z" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M24 15l2.6 5.3 5.8.8-4.2 4.1 1 5.8L24 28.3 18.8 31l1-5.8-4.2-4.1 5.8-.8z" fill="currentColor"/><path d="M17 8.5l2-3.5 2.5 2.5L24 3l2.5 4.5L29 5l2 3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 22c-2 6 0 12 6 16M40 22c2 6 0 12-6 16" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="2.5 2.5"/></svg>',
  mTorneos: '<svg viewBox="0 0 48 48"><path d="M14 7h20v10c0 7-4.5 12-10 12s-10-5-10-12z" fill="currentColor"/><path d="M14 10H7c0 7 3.5 11 8.5 11.5M34 10h7c0 7-3.5 11-8.5 11.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M21 29h6v6h-6zM15 36h18v5H15z" fill="currentColor"/></svg>',
  mOnline: '<svg viewBox="0 0 48 48"><circle cx="24" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M13 16h22M24 5c3.5 3.5 3.5 18.5 0 22M24 5c-3.5 3.5-3.5 18.5 0 22" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="24" cy="31" r="4.5" fill="currentColor"/><path d="M15 44c0-5.5 4-9 9-9s9 3.5 9 9z" fill="currentColor"/><circle cx="12" cy="33" r="3.6" fill="currentColor"/><path d="M5 44c0-4.4 3-7.3 7-7.3 1.6 0 3 .4 4.1 1.2-1.6 1.7-2.6 3.8-2.9 6.1z" fill="currentColor"/><circle cx="36" cy="33" r="3.6" fill="currentColor"/><path d="M43 44c0-4.4-3-7.3-7-7.3-1.6 0-3 .4-4.1 1.2 1.6 1.7 2.6 3.8 2.9 6.1z" fill="currentColor"/></svg>',
  mFederacion: '<svg viewBox="0 0 48 48"><path d="M24 4l16 6v11c0 11-7 19-16 23C15 40 8 32 8 21V10z" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M14 25l5-4 5 2 5-2 5 4-5 5c-1.3 1.2-3 1.2-4.2 0L24 29l-1 1c-1.2 1.2-3 1.2-4.2 0z" fill="currentColor"/></svg>',
  escudoMundo: '<svg viewBox="0 0 64 64"><defs><linearGradient id="miG2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".55" stop-color="#e7b43c"/><stop offset="1" stop-color="#a8740c"/></linearGradient></defs><path d="M32 6l20 7v14c0 14-9 24-20 29C21 51 12 41 12 27V13z" fill="#0c1730" stroke="url(#miG2)" stroke-width="3.5"/><circle cx="32" cy="29" r="11" fill="none" stroke="url(#miG2)" stroke-width="2.4"/><path d="M21 29h22M32 18c3.5 3.5 3.5 18.5 0 22M32 18c-3.5 3.5-3.5 18.5 0 22" fill="none" stroke="url(#miG2)" stroke-width="1.8"/><path d="M22 3l1.6 3.3 3.6.5-2.6 2.5.6 3.6L22 11.2 18.8 13l.6-3.6-2.6-2.5 3.6-.5zM42 3l1.6 3.3 3.6.5-2.6 2.5.6 3.6L42 11.2 38.8 13l.6-3.6-2.6-2.5 3.6-.5z" fill="url(#miG2)"/><path d="M6 30c-1 9 4 17 12 21M58 30c1 9-4 17-12 21" fill="none" stroke="url(#miG2)" stroke-width="2.4" stroke-linecap="round"/></svg>'
};

/* ---------- los 4 modos (textos de las referencias; las imágenes son SVG, más abajo) ---------- */
const MODOS = {
  carrera: { tile: ['MODO', 'CARRERA'], ico: 'mCarrera', t1: 'INICIA TU', t2: 'CARRERA', t2oro: false,
    p: 'Elige un club, define tu proyecto y conviértete en leyenda.' },
  torneos: { tile: ['TORNEOS', 'PERSONALIZADOS'], ico: 'mTorneos', t1: 'TORNEOS', t2: 'PERSONALIZADOS', t2oro: true,
    p: 'Crea tu propio torneo, elige los clubes, el formato, el país y las reglas.' },
  online: { tile: ['MODO', 'CARRERA', 'ONLINE'], ico: 'mOnline', t1: 'MODO CARRERA', t2: 'ONLINE', t2oro: true, wifi: true,
    p: 'Compite con amigos y otros mánagers de todo el mundo en carreras online, ligas compartidas y torneos en vivo.' },
  federacion: { tile: ['MODO', 'FEDERACIÓN'], ico: 'mFederacion', t1: 'MODO', t2: 'FEDERACIÓN', t2oro: true, escudo: true, pronto: true,
    p: 'Toma el control total del fútbol: gestiona ligas, divisiones y equipos, crea nuevos clubes, reorganiza el sistema y haz evolucionar el fútbol temporada tras temporada.' }
};
const ORDEN = ['carrera', 'torneos', 'online', 'federacion'];
/* 12.16.2: portada sin fotos: íconos grandes en SVG dorado (nítidos en cualquier pantalla y livianos) */
const ARTE = {"carrera": "<svg viewBox=\"0 0 200 200\"><defs><linearGradient id=\"aC\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff1b8\"/><stop offset=\".45\" stop-color=\"#f3c84b\"/><stop offset=\"1\" stop-color=\"#a8740c\"/></linearGradient></defs><path d=\"M100 18l64 22v50c0 46-28 78-64 94-36-16-64-48-64-94V40z\" fill=\"none\" stroke=\"url(#aC)\" stroke-width=\"9\" stroke-linejoin=\"round\"/><path d=\"M100 36l48 16v38c0 36-21 61-48 74-27-13-48-38-48-74V52z\" fill=\"url(#aC)\" opacity=\".16\"/><path d=\"M100 62l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z\" fill=\"url(#aC)\"/><path d=\"M58 140c-14-10-22-26-22-44M142 140c14-10 22-26 22-44\" fill=\"none\" stroke=\"url(#aC)\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-dasharray=\"2 9\"/></svg>", "torneos": "<svg viewBox=\"0 0 200 200\"><defs><linearGradient id=\"aT\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff1b8\"/><stop offset=\".45\" stop-color=\"#f3c84b\"/><stop offset=\"1\" stop-color=\"#a8740c\"/></linearGradient></defs><path d=\"M62 26h76v44c0 30-17 52-38 52S62 100 62 70z\" fill=\"url(#aT)\"/><path d=\"M62 40H34c0 26 14 42 34 44M138 40h28c0 26-14 42-34 44\" fill=\"none\" stroke=\"url(#aT)\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M90 120h20v26H90zM70 146h60v12H70zM60 158h80v18H60z\" fill=\"url(#aT)\"/><path d=\"M84 40c-4 18-2 40 8 56\" fill=\"none\" stroke=\"#fff6d0\" stroke-width=\"5\" stroke-linecap=\"round\" opacity=\".55\"/><path d=\"M100 46l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z\" fill=\"#fff6d0\" opacity=\".8\"/></svg>", "online": "<svg viewBox=\"0 0 200 200\"><defs><linearGradient id=\"aO\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff1b8\"/><stop offset=\".45\" stop-color=\"#f3c84b\"/><stop offset=\"1\" stop-color=\"#a8740c\"/></linearGradient></defs><circle cx=\"100\" cy=\"76\" r=\"54\" fill=\"none\" stroke=\"url(#aO)\" stroke-width=\"7\"/><path d=\"M46 76h108M100 22c22 20 22 88 0 108M100 22c-22 20-22 88 0 108M56 46h88M56 106h88\" fill=\"none\" stroke=\"url(#aO)\" stroke-width=\"5\"/><circle cx=\"52\" cy=\"140\" r=\"15\" fill=\"url(#aO)\"/><circle cx=\"148\" cy=\"140\" r=\"15\" fill=\"url(#aO)\"/><circle cx=\"100\" cy=\"146\" r=\"17\" fill=\"url(#aO)\"/><path d=\"M24 188c0-18 12-30 28-30s28 12 28 30zM120 188c0-18 12-30 28-30s28 12 28 30zM68 192c0-20 14-32 32-32s32 12 32 32z\" fill=\"url(#aO)\"/></svg>", "federacion": "<svg viewBox=\"0 0 200 200\"><defs><linearGradient id=\"aF\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff1b8\"/><stop offset=\".45\" stop-color=\"#f3c84b\"/><stop offset=\"1\" stop-color=\"#a8740c\"/></linearGradient></defs><path d=\"M100 14l70 24v54c0 50-30 84-70 102-40-18-70-52-70-102V38z\" fill=\"none\" stroke=\"url(#aF)\" stroke-width=\"9\" stroke-linejoin=\"round\"/><circle cx=\"100\" cy=\"96\" r=\"44\" fill=\"none\" stroke=\"url(#aF)\" stroke-width=\"6\"/><path d=\"M56 96h88M100 52c16 14 16 74 0 88M100 52c-16 14-16 74 0 88M64 74h72M64 118h72\" fill=\"none\" stroke=\"url(#aF)\" stroke-width=\"4\"/></svg>"};
const ARTE_INTL = "<svg viewBox=\"0 0 200 200\"><defs><linearGradient id=\"aI\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff1b8\"/><stop offset=\".45\" stop-color=\"#f3c84b\"/><stop offset=\"1\" stop-color=\"#a8740c\"/></linearGradient></defs><circle cx=\"100\" cy=\"100\" r=\"74\" fill=\"none\" stroke=\"url(#aI)\" stroke-width=\"6\"/><path transform=\"translate(158.0 100.0)\" d=\"M0-11l3.2 7 7.6.8-5.7 5 1.7 7.5L0 5.4-6.8 9.3l1.7-7.5-5.7-5 7.6-.8z\" fill=\"url(#aI)\"/><path transform=\"translate(141.0 141.0)\" d=\"M0-11l3.2 7 7.6.8-5.7 5 1.7 7.5L0 5.4-6.8 9.3l1.7-7.5-5.7-5 7.6-.8z\" fill=\"url(#aI)\"/><path transform=\"translate(100.0 158.0)\" d=\"M0-11l3.2 7 7.6.8-5.7 5 1.7 7.5L0 5.4-6.8 9.3l1.7-7.5-5.7-5 7.6-.8z\" fill=\"url(#aI)\"/><path transform=\"translate(59.0 141.0)\" d=\"M0-11l3.2 7 7.6.8-5.7 5 1.7 7.5L0 5.4-6.8 9.3l1.7-7.5-5.7-5 7.6-.8z\" fill=\"url(#aI)\"/><path transform=\"translate(42.0 100.0)\" d=\"M0-11l3.2 7 7.6.8-5.7 5 1.7 7.5L0 5.4-6.8 9.3l1.7-7.5-5.7-5 7.6-.8z\" fill=\"url(#aI)\"/><path transform=\"translate(59.0 59.0)\" d=\"M0-11l3.2 7 7.6.8-5.7 5 1.7 7.5L0 5.4-6.8 9.3l1.7-7.5-5.7-5 7.6-.8z\" fill=\"url(#aI)\"/><path transform=\"translate(100.0 42.0)\" d=\"M0-11l3.2 7 7.6.8-5.7 5 1.7 7.5L0 5.4-6.8 9.3l1.7-7.5-5.7-5 7.6-.8z\" fill=\"url(#aI)\"/><path transform=\"translate(141.0 59.0)\" d=\"M0-11l3.2 7 7.6.8-5.7 5 1.7 7.5L0 5.4-6.8 9.3l1.7-7.5-5.7-5 7.6-.8z\" fill=\"url(#aI)\"/><path d=\"M100 66l20 14-7 24H87l-7-24z\" fill=\"url(#aI)\"/><path d=\"M100 66V46M120 80l18-8M113 104l12 16M87 104l-12 16M80 80l-18-8\" stroke=\"url(#aI)\" stroke-width=\"4\"/></svg>";
/* ligas del carrusel: las de siempre (mismo orden y colores) */
const LG = [['Argentina', 'ARGENTINA', 'Liga Profesional', 'a'], ['España', 'ESPAÑA', 'LaLiga EA Sports', 'b'], ['Inglaterra', 'INGLATERRA', 'Premier League', 'c'], ['Italia', 'ITALIA', 'Serie A', 'd'],
  ['Alemania', 'ALEMANIA', 'Bundesliga', 'e'], ['Francia', 'FRANCIA', 'Ligue 1', 'f'], ['Brasil', 'BRASIL', 'Brasileirão', 'g'], ['Portugal', 'PORTUGAL', 'Liga Portugal', 'f'], ['Países Bajos', 'PAÍSES BAJOS', 'Eredivisie', 'b'], ['México', 'MÉXICO', 'Liga MX', 'g']];

/* ---------- acciones de cada modo ---------- */
const ACC = {
  carrera: { cargar: () => go('saves'), nueva: () => go('newcareer') },
  torneos: { cargar: () => window.MCTorneos ? MCTorneos.abrir() : toast('Torneos no disponible'), nueva: () => window.MCTorneos ? MCTorneos.abrir({ nuevo: true }) : toast('Torneos no disponible') },
  online: { cargar: () => window.MCOnline ? MCOnline.abrir('online') : toast('El online no está disponible'), nueva: () => window.MCTorneos ? MCTorneos.abrir({ online: true }) : toast('El online no está disponible') },
  federacion: { cargar: () => pronto(), nueva: () => pronto() }
};
function pronto() { toast('Modo Federación: próximamente') ; const h = document.querySelector('#miH .hero'); if (h) { h.classList.remove('vibra'); void h.offsetWidth; h.classList.add('vibra') } }

/* ---------- armar la pantalla ---------- */
function build() {
  const s = $('home'); if (!s) return; const old = $('m12H'); if (old) old.remove();
  let box = $('miH'); if (!box) { box = document.createElement('div'); box.id = 'miH'; s.insertBefore(box, s.firstChild) }
  const c = CAR(), m = MODOS[modo] || MODOS.carrera, ses = window.MCNube && MCNube.sesion();
  const logo = lg => { const lo = (window.MC_LOGOS_TOP || {})[lg]; return lo ? `<img src="assets/ligas/${lo}.webp" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'sinlogo',textContent:'${esc(lg.slice(0, 3).toUpperCase())}'}))">` : `<span class="sinlogo">${esc(lg.slice(0, 3).toUpperCase())}</span>` };
  box.innerHTML = `<div class="w">
  <div class="hero ${modo}">
   <div class="fondo"><i class="ref r1"></i><i class="ref r2"></i><i class="curva"></i></div><div class="arte" aria-hidden="true"><i class="brillo"></i>${ARTE[modo] || ARTE.carrera}</div>
   <div class="top">
    <button class="usr${ses ? ' on' : ''}" onclick="MCInicio.cuenta()" aria-label="Cuenta" title="Cuenta: sesión, nube y amigos">${I.persona}</button>
    <a class="logo" onclick="go('home')" aria-label="Modo Carrera"><span class="arco"></span><span class="cr">${I.corona}</span><b>MODO</b><b>CARRERA</b><small>MANAGER DE FÚTBOL</small></a>
    <button class="cfg" onclick="MCInicio.ajustes()" aria-label="Ajustes" title="Ajustes">${I.engranaje}</button>
   </div>
   <div class="txt">${m.escudo ? `<span class="esc">${I.escudoMundo}</span>` : ''}<div>
    <h1><span>${m.t1}</span><span class="${m.t2oro ? 'oro' : ''}">${m.t2}${m.wifi ? `<i class="wf">${I.wifi}</i>` : ''}</span></h1>
    <p>${m.p}</p>${m.pronto ? '<span class="pronto">PRÓXIMAMENTE</span>' : '<span class="raya"></span>'}
    ${modo === 'carrera' && c ? `<a class="cont" onclick="go('dashboard')">Continuar con ${esc(c.club)} ›</a>` : ''}</div></div>
   <div class="bts"><button class="b1" onclick="MCInicio.cargar()">${I.carpeta}<span>CARGAR<br>PARTIDA</span></button><button class="b2" onclick="MCInicio.nueva()">${I.play}<span>NUEVA PARTIDA</span></button></div>
  </div>
  <div class="modos">${ORDEN.map(k => { const x = MODOS[k]; return `<button class="md ${k}${k === modo ? ' sel' : ''}" onclick="MCInicio.modo('${k}')" aria-pressed="${k === modo}">${I[x.ico]}<span>${x.tile.join('<br>')}</span>${x.pronto ? '<small>PRONTO</small>' : ''}</button>` }).join('')}</div>
  <div class="ligas"><div class="lh">${I.globo}<b>LIGAS DISPONIBLES</b><a onclick="MCInicio.verTodas()">Ver todas <span>›</span></a></div>
   <div class="lr">${LG.filter(l => !window.CLUBS || !CLUBS || (CLUBS[l[0]] || []).length).map(l => `<button class="lc ${l[3]}" onclick="MCInicio.liga('${esc(l[0])}')"><span class="lo">${logo(l[0])}</span><b>${l[1]}</b><small>${l[2]}</small></button>`).join('')}</div></div>
  <button class="intl" onclick="MCInicio.internacionales()"><span class="tx"><b>COMPETICIONES<br>INTERNACIONALES</b><small>Copas continentales de clubes</small></span><span class="arte" aria-hidden="true">${ARTE_INTL}</span></button>
  </div>`;
  try { M.icons && M.icons(box) } catch (e) { }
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
