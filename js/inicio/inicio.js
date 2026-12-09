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

/* ---------- armar la pantalla (13.0: estilo estadio, base FIFA 15 "JUGAR" + FIFA 14) ----------
   Arriba: logo (va al inicio) y los íconos de estado: gemas, nivel, notificaciones, persona (cuenta), engranaje
   (ajustes) y el escudo del club. Pestañas INICIO / JUGAR / ONLINE / FEDERACIÓN / PERSONALIZAR (la activa en amarillo).
   INICIO: mosaicos 2x3 · Partido rápido (racha del equipo), Modo carrera, Torneo, Online, Federación y Próximo partido.
   El mosaico del modo elegido es la portada (.hero): título, una línea y CARGAR PARTIDA / NUEVA PARTIDA de ese modo. */
const KT = 'mc_inicio_tab';
let tab = (() => { try { return localStorage.getItem(KT) || 'inicio' } catch (e) { return 'inicio' } })();
const TABS = [['inicio', 'Inicio', 'home'], ['jugar', 'Jugar', 'play'], ['online', 'Online', 'globe'], ['federacion', 'Federación', 'bank'], ['personalizar', 'Personalizar', 'brush']];
const FXo = () => window.FX || { ART: {}, camiseta: () => '', figura: () => '', IC: {}, I: () => '' };
function racha(c) { try { return (window.MC12 && MC12.userFixtures ? MC12.userFixtures() : []).filter(f => f.played).slice(-5).map(f => f.res) } catch (e) { return [] } }
function proximo(c) { try { const cur = window.MC12 && MC12.current ? MC12.current() : null; if (!cur || !cur.home) return null; return cur } catch (e) { return null } }
const DOTS = (n, on) => `<span class="fx-dots">${Array.from({ length: n }, (_, i) => `<i class="${i === (on || 0) ? 'on' : ''}"></i>`).join('')}</span>`;
function tileModo(x, art, desc) {
  const sel = x === modo, k = CORTO[x], F = FXo();
  if (sel) return `<div class="fx-panel fx-tile md ${x} sel hero" role="group" aria-label="${esc(k[0])}" onclick="if(event.target===this||event.target.closest('.fx-art'))MCInicio.modo('${x}')">
   <div class="fx-tx txt"><h1>${esc(k[0])}</h1><p>${esc(k[1])}</p></div>${art ? `<div class="fx-art">${art}</div>` : ''}
   <div class="bts"><button class="b1" onclick="MCInicio.cargar()">${IL.carpeta}<span>Cargar partida</span></button><button class="b2" onclick="MCInicio.nueva()">${IL.mas}<span>Nueva partida</span></button>${x === 'carrera' && CAR() ? `<a class="cont" onclick="go('dashboard')">Continuar con ${esc(CAR().club)} ›</a>` : ''}</div>${DOTS(3)}</div>`;
  return `<button class="fx-panel fx-tile md ${x}" onclick="MCInicio.modo('${x}')" aria-pressed="false"><div class="fx-tx"><h2>${esc(TILE2[x])}</h2><p>${esc(desc || k[1])}</p></div>${art ? `<div class="fx-art">${art}</div>` : ''}</button>`;
}
const TILE2 = { carrera: 'Modo carrera', torneos: 'Torneo', online: 'Online', federacion: 'Federación' };
function build() {
  const s = $('home'); if (!s) return; const old = $('m12H'); if (old) old.remove();
  let box = $('miH'); if (!box) { box = document.createElement('div'); box.id = 'miH'; s.insertBefore(box, s.firstChild) }
  const c = CAR(), ses = window.MCNube && MCNube.sesion(), F = FXo(), A = F.ART || {};
  /* las pestañas (arriba en horizontal, barra fija de abajo en vertical) son siempre el mismo nodo: así el marcador se desliza */
  const pest = box.querySelector('.fx-tabs');
  const logo = lg => { const lo = (window.MC_LOGOS_TOP || {})[lg]; return lo ? `<img src="assets/ligas/${lo}.webp" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'sinlogo',textContent:'${esc(lg.slice(0, 3).toUpperCase())}'}))">` : `<span class="sinlogo">${esc(lg.slice(0, 3).toUpperCase())}</span>` };
  let nt = 0; try { nt = window.MCTitulos ? MCTitulos.total() : 0 } catch (e) { nt = 0 }
  const nv = F.nivel ? F.nivel() : { n: 1, g: 0, t: 1 }, gm = F.gemas ? F.gemas() : 0, nl = F.sinLeer ? F.sinLeer() : 0;
  /* mosaicos fijos */
  const R = c ? racha(c) : [], P = c ? proximo(c) : null;
  const rapido = c ? `<button class="fx-panel fx-tile rap" onclick="openMatch()"><div class="fx-tx"><h2>Partido rápido</h2><p>Racha del equipo</p>
     <div class="racha">${badge(c.club, 30)}${R.length ? R.map(r => `<i class="${r}">${{ W: 'G', D: 'E', L: 'P' }[r]}</i>`).join('') : '<small>Sin partidos todavía</small>'}<b>${(() => { try { const li = MC12.leagueInfo(); return li && li.pos >= 0 ? (li.pos + 1) + 'º' : '' } catch (e) { return '' } })()}</b></div></div><div class="fx-art">${A.pelota || ''}</div></button>`
    : `<button class="fx-panel fx-tile rap" onclick="MCInicio.sinCarrera()"><div class="fx-tx"><h2>Partido rápido</h2><p>Jugá el próximo partido de tu carrera al instante.</p></div><div class="fx-art">${A.pelota || ''}</div></button>`;
  const prox = c && P ? `<button class="fx-panel fx-tile prx" onclick="go('dashboard')"><div class="fx-tx"><h2>Próximo partido</h2><p>${esc(String(P.label || 'Liga').replace(/·/g, '-'))}</p>
     <div class="vs">${badge(P.home, 46)}<span class="x">VS</span>${badge(P.away, 46)}</div><p>${esc(P.home)} – ${esc(P.away)}</p></div><div class="fx-art">${F.camiseta ? F.camiseta(c.club, { num: 10 }) : ''}</div>${DOTS(3)}</button>`
    : `<button class="fx-panel fx-tile prx" onclick="${c ? "go('dashboard')" : "go('saves')"}"><div class="fx-tx"><h2>Próximo partido</h2><p>${c ? 'Temporada terminada: empezá la próxima desde tu carrera.' : 'Cargá o creá una partida para ver tu próximo rival.'}</p></div><div class="fx-art">${A.calendario || ''}</div></button>`;
  const tit = `<button class="tit" onclick="MCInicio.titulos()"><span class="ic">${IL.copa}</span><span class="tx"><b>Mis títulos</b><small>${nt ? nt + (nt === 1 ? ' título' : ' títulos') + ' en carrera y online' : 'Tu vitrina de carrera y online'}</small></span><span class="ch">${IL.der}</span></button>`;
  const ligas = `<div class="ligas"><div class="lh"><b>Ligas</b><a onclick="MCInicio.verTodas()">Ver todas <span>›</span></a></div>
   <div class="lr">${LG.filter(l => !window.CLUBS || !CLUBS || (CLUBS[l[0]] || []).length).map(l => `<button class="lc" onclick="MCInicio.liga('${esc(l[0])}')"><span class="lo">${logo(l[0])}</span><b>${esc(l[0])}</b><small>${esc(l[2])}</small></button>`).join('')}</div></div>`;
  let cuerpo = '';
  if (tab === 'inicio') cuerpo = `<div class="grid">${rapido}${tileModo('carrera', A.pizarra)}${tileModo('torneos', A.copa)}${tileModo('online', A.red)}${tileModo('federacion', A.fed)}${prox}</div>`;
  else if (tab === 'jugar') cuerpo = `<div class="grid">${tileModo('carrera', A.pizarra)}${tileModo('torneos', A.copa)}</div><div style="height:var(--fx-gap)"></div>${ligas}${tit}`;
  else if (tab === 'online') cuerpo = `<div class="tab2">${tileModo('online', A.red, 'Ligas y torneos online con amigos.')}<button class="fx-panel fx-tile" onclick="MCInicio.cuenta()"><div class="fx-tx"><h2>${ses ? 'Mi cuenta' : 'Iniciar sesión'}</h2><p>${ses ? 'Perfil, nube, amigos y logros.' : 'Entrá para jugar online y guardar en la nube.'}</p></div><div class="fx-art">${A.escudo || ''}</div></button></div>${tit}`;
  else if (tab === 'federacion') cuerpo = `<div class="tab2">${tileModo('federacion', A.fed, 'Gestioná ligas, clubes y divisiones.')}<button class="fx-panel fx-tile" onclick="MCInicio.verTodas()"><div class="fx-tx"><h2>Ligas del mundo</h2><p>Todas las ligas y sus divisiones.</p></div><div class="fx-art">${A.mundo || ''}</div></button></div>`;
  else cuerpo = `<div class="opc">
   <button class="fx-panel fx-tile" onclick="MCInicio.ajustes()"><div class="fx-tx"><h2>Ajustes</h2><p>Idioma, sonido, tema claro u oscuro.</p></div><div class="fx-art">${A.ajustes || ''}</div></button>
   <button class="fx-panel fx-tile" onclick="window.MCPack?MCPack.abrir():MCInicio.ajustes()"><div class="fx-tx"><h2>Pack de imágenes</h2><p>Fotos de jugadores e imágenes de clubes.</p></div><div class="fx-art">${F.camiseta ? F.camiseta(c ? c.club : 'Modo Carrera', { num: 9 }) : ''}</div></button>
   <button class="fx-panel fx-tile" onclick="MCInicio.cuenta()"><div class="fx-tx"><h2>Cuenta</h2><p>Perfil, nube y amigos.</p></div><div class="fx-art">${A.escudo || ''}</div></button>
   <button class="fx-panel fx-tile" onclick="go('backup')"><div class="fx-tx"><h2>Copia de seguridad</h2><p>Exportá e importá tus partidas.</p></div><div class="fx-art">${A.diario || ''}</div></button>
   <button class="fx-panel fx-tile" onclick="go('players')"><div class="fx-tx"><h2>Editor de jugadores</h2><p>Base de jugadores del juego.</p></div><div class="fx-art">${A.cantera || ''}</div></button>
   <button class="fx-panel fx-tile" onclick="go('more')"><div class="fx-tx"><h2>Más opciones</h2><p>Todo lo demás del juego.</p></div><div class="fx-art">${A.pizarra || ''}</div></button></div>`;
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
  ${cuerpo}
  </div>`;
  const nuevas = box.querySelector('.fx-tabs');
  if (pest && nuevas) { pest.querySelectorAll('button').forEach(b => { const on = b.dataset.k === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on) }); nuevas.replaceWith(pest) }
  try { if (window.MCMov && MCMov.marcador) MCMov.marcador(pest || nuevas) } catch (e) { }
}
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
