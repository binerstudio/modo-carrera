/* ===== MODO CARRERA 12.24 · MODO FEDERACIÓN · PANTALLAS =====
   Presentación, asistente de 4 pasos, pantalla principal (8 tarjetas y barra de abajo) y cada sección.
   Diseño de la etapa B: paneles planos, íconos de línea fina, una sola fila de pestañas, poco texto, sin brillos ni líneas
   decorativas; el dorado solo en la acción principal de cada pantalla. Celular (390/430) y compu (1280/1440/1920),
   modo oscuro y claro. Todo con CSS y SVG (sin imágenes). La lógica está en js/federacion/nucleo.js (MCFed). */
(function () {
'use strict';
const M = () => window.MCFed;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fold = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const num = v => String(Math.round(v * 10) / 10).replace('.', ',');
const plata = v => (v < 0 ? '−' : '') + '€' + Math.abs(Math.round(v * 10) / 10).toLocaleString('es-AR') + ' M';
const temp = s => s + '/' + String(s + 1).slice(2);
const L = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  atras: L('<path d="M15 18l-6-6 6-6"/>'), der: L('<path d="M9 6l6 6-6 6"/>'), check: L('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), mas: L('<path d="M12 5v14M5 12h14"/>'), x: L('<path d="M6 6l12 12M18 6L6 18"/>'),
  escudo: L('<path d="M12 3.5l7 2.6v5.4c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6.1z"/><circle cx="12" cy="11.5" r="3"/><path d="M12 8.5v1.2M9.2 10.6l1.1.4M14.8 10.6l-1.1.4"/>'),
  camiseta: L('<path d="M8.5 4.5L4 7l1.8 4 2.2-1v9.5h8V10l2.2 1L20 7l-4.5-2.5c-.6 1.4-1.9 2.2-3.5 2.2s-2.9-.8-3.5-2.2z"/>'),
  estadio: L('<ellipse cx="12" cy="9" rx="8.5" ry="3.5"/><path d="M3.5 9v6c0 1.9 3.8 3.5 8.5 3.5s8.5-1.6 8.5-3.5V9M8 12.2v5.8M12 12.5v6M16 12.2v5.8"/>'),
  grupo: L('<circle cx="8" cy="9" r="2.6"/><circle cx="16" cy="9" r="2.6"/><path d="M3.5 18c.6-2.6 2.4-4 4.5-4s3.9 1.4 4.5 4M11.5 18c.6-2.6 2.4-4 4.5-4s3.9 1.4 4.5 4"/>'),
  cancha: L('<rect x="3.5" y="5.5" width="17" height="13" rx="1"/><path d="M12 5.5v13"/><circle cx="12" cy="12" r="2.4"/><path d="M3.5 9.5h2.5v5H3.5M20.5 9.5H18v5h2.5"/>'),
  copa: L('<path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8.5 20h7M10 17h4"/>'),
  manos: L('<path d="M3.5 11l3-3 3 1.5 2.5-1.5 4 3.5"/><path d="M20.5 11l-3-3-3 .8M7 14.5l2 2M9.5 13l2.5 2.5M12 11.5l2.5 2.5M14.5 11l2 2"/><path d="M6.5 8L3.5 11l3.5 3.5M17.5 8l3 3-4 4"/>'),
  diana: L('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'),
  globo: L('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 2.6 14.6 0 17M12 3.5c-2.6 2.4-2.6 14.6 0 17"/>'),
  monedas: L('<ellipse cx="9" cy="7" rx="5" ry="2.2"/><path d="M4 7v4c0 1.2 2.2 2.2 5 2.2s5-1 5-2.2V7M4 11v4c0 1.2 2.2 2.2 5 2.2 1 0 1.9-.1 2.6-.4"/><ellipse cx="15.5" cy="14" rx="4.5" ry="2"/><path d="M11 14v3.5c0 1.1 2 2 4.5 2s4.5-.9 4.5-2V14"/>'),
  casa: L('<path d="M4 11l8-6.5 8 6.5"/><path d="M6 9.5V19h12V9.5"/>'),
  barras: L('<path d="M5 19V13M10 19V9M15 19v-7M20 19V5"/>'),
  sube: L('<path d="M4 17l5.5-5.5 3.5 3.5L20 8"/><path d="M15 8h5v5"/>'),
  lupa: L('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>'),
  calendario: L('<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'),
  ajustes: L('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
  play: L('<path d="M7 5l12 7-12 7z"/>'), sim: L('<path d="M5 5l7 7-7 7M13 5l7 7-7 7"/>'), nube: L('<path d="M7 18.5h10a4 4 0 00.6-8 5.5 5.5 0 00-10.7 1.5A3.3 3.3 0 007 18.5z"/>'),
  info: L('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.2"/>'), estrella: L('<path d="M12 4l2.4 5 5.3.6-4 3.6 1.1 5.3L12 15.8 7.2 18.5l1.1-5.3-4-3.6 5.3-.6z"/>'),
  basura: L('<path d="M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12"/>'), lapiz: L('<path d="M5 19l1-4 9.5-9.5 3 3L9 18z"/>'), salir: L('<path d="M10 5H5v14h5M14 8l4 4-4 4M18 12H9"/>')
};
const T = { pres: 'Modo Federación', asis: 'Modo Federación', main: '', sel: 'Selección Nacional', ligas: 'Ligas del País', div: 'División', club: 'Club', nuevoClub: 'Nuevo club', nuevaDiv: 'Nueva división', juv: 'Fútbol Juvenil',
  infra: 'Infraestructura', comp: 'Competiciones', clubes: 'Relación con Clubes', obj: 'Proyectos y Objetivos', rank: 'Ranking y Reputación', presu: 'Presupuesto', hist: 'Historial', resumen: 'Temporada cerrada', torneo: 'Torneo de la federación', libres: 'Clubes sin división' };
/* ---------- estado de la pantalla ---------- */
const V = { v: 'pres', paso: 1, f: { pais: null, dur: 10, dif: 'normal', des: 'medio', obj: ['ranking'] }, q: '', tab: {}, div: null, club: null, cat: 'u23', cmp: null, fase: null, filtro: { pos: '', org: '', q: '', n: 60 }, nube: null, previo: [] };
let REF = []; const ref = x => { const i = REF.indexOf(x); if (i >= 0) return i; REF.push(x); return REF.length - 1 };
const F = () => M() && M().actual();
function aviso(t) { const o = document.getElementById('fdAviso'); if (o) o.remove(); const d = document.createElement('div'); d.id = 'fdAviso'; d.className = 'fdAviso'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600) }
const res = e => { if (e) aviso(typeof e === 'string' ? e : e.error || 'No se pudo'); pintar() };

/* ---------- piezas ---------- */
const hd = (t, atras, der) => `<header class="ebHd fdHd"><button class="bk" onclick="${atras || 'MCFedUI.atras()'}" aria-label="Volver">${IC.atras}</button><h1>${esc(t)}</h1>${der || '<span></span>'}</header>`;
const tabs = (k, l) => `<div class="ecTabs fdTabs" role="tablist">${l.map(([id, n]) => `<button role="tab" aria-selected="${(V.tab[k] || l[0][0]) === id}" class="${(V.tab[k] || l[0][0]) === id ? 'on' : ''}" onclick="MCFedUI.tab('${k}','${id}')">${esc(n)}</button>`).join('')}</div>`;
const seg = (l, cur, fn) => `<div class="fdSeg" role="group">${l.map(([v, n]) => `<button type="button" class="${String(cur) === String(v) ? 'on' : ''}" aria-pressed="${String(cur) === String(v)}" onclick="${/,$/.test(fn) ? fn + "'" + v + "')" : fn + "('" + v + "')"}">${esc(n)}</button>`).join('')}</div>`;
const barra = (p, cls) => `<span class="fdBar ${cls || ''}" role="progressbar" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></span>`;
const estrellas = n => `<span class="fdStars" aria-label="${num(n)} de 5">${[1, 2, 3, 4, 5].map(i => `<i class="${n >= i ? 'on' : n >= i - .5 ? 'mid' : ''}">${IC.estrella}</i>`).join('')}</span>`;
const bandera = p => `<span class="fdFlag">${esc(M().flag(p))}</span>`;
function escudo(n, size) { size = size || 28; const X = F(), x0 = X && X.nuevos[n], cr = X && X.colores && X.colores[n], x = x0 || (cr ? { col: cr } : null);
  if (x) { const ini = String(n).split(/\s+/).filter(w => w.length > 2 || /^[A-Z]/.test(w)).map(w => w[0]).join('').slice(0, 3).toUpperCase() || n.slice(0, 2).toUpperCase();
    const lum = h => { const v = parseInt(h.slice(1), 16); return ((v >> 16) * .3 + ((v >> 8) & 255) * .59 + (v & 255) * .11) / 255 };
    return `<svg class="fdEsc" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4 L57 12 V30 C57 45 46 55 32 60 C18 55 7 45 7 30 V12 Z" fill="${x.col[0]}" stroke="${x.col[1]}" stroke-width="4"/><text x="32" y="39" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${ini.length > 2 ? 15 : 19}" fill="${lum(x.col[0]) > .6 ? '#10203a' : '#ffffff'}">${esc(ini)}</text></svg>` }
  try { return window.clubBadge ? clubBadge(n, size) : '' } catch (e) { return '' } }
const vacio = t => `<p class="vacio">${esc(t)}</p>`;
const fila = (izq, centro, der, click, cls) => `<${click ? 'button type="button"' : 'div'} class="fdRow ${cls || ''}" ${click ? `onclick="${click}"` : ''}>${izq ? `<span class="iz">${izq}</span>` : ''}<span class="tx">${centro}</span>${der != null ? `<span class="de">${der}</span>` : ''}</${click ? 'button' : 'div'}>`;

/* ---------- 1) presentación ---------- */
const FUNCIONES = [['camiseta', 'Selección Nacional', 'La mayor y las juveniles (Sub-23, Sub-20 y Sub-17).'], ['sube', 'Desarrollo del fútbol', 'Infraestructura, formación y nivel de las ligas.'],
  ['manos', 'Relación con clubes', 'Calendario, cesiones y proyectos compartidos.'], ['lupa', 'Detección de talentos', 'Academias y juveniles en todo el país.'],
  ['copa', 'Torneos de selecciones', 'Eliminatorias, copas continentales y el Mundial.'], ['monedas', 'Gestión y presupuesto', 'Ingresos, gastos e inversiones.'],
  ['barras', 'Reputación del país', 'Ranking mundial y prestigio de la federación.'], ['diana', 'Objetivos a largo plazo', 'Metas por temporada que evalúa la junta.']];
function vPres() { const l = M().lista(), ult = M().ultima(), u = l.find(x => x.id === ult) || l[0];
  return `${hd('Modo Federación', 'MCFedUI.cerrar()')}
  <section class="fdHero"><span class="fdHeroIc">${IC.escudo}</span><div><small>Nuevo modo de juego</small><h2>Federación</h2><p>Dirigí la federación de fútbol de un país y hacelo crecer en el mundo.</p></div></section>
  <div class="fdCard fdQue">${IC.info}<p>Gestioná la selección, las ligas y divisiones, los juveniles, la infraestructura y el presupuesto. La junta evalúa tu proyecto cada temporada.</p></div>
  <h2>Principales funciones</h2><div class="fdFun">${FUNCIONES.map(([i, t, d]) => `<div class="fdFn">${IC[i]}<div><b>${esc(t)}</b><small>${esc(d)}</small></div></div>`).join('')}</div>
  <div class="fdAcc">${u ? `<button type="button" class="pri" data-pri onclick="MCFedUI.continuar('${esc(u.id)}')">${IC.play}<span>Continuar · ${esc(u.pais)} ${temp(u.season)}</span></button><button type="button" class="sec" onclick="MCFedUI.nueva()">${IC.mas}<span>Nueva federación</span></button>` : `<button type="button" class="pri" data-pri onclick="MCFedUI.nueva()">${IC.play}<span>Comenzar modo Federación</span></button>`}</div>
  ${l.length ? `<h2>Partidas guardadas</h2><div class="fdList">${l.map(x => `<div class="fdRow"><span class="iz">${bandera(x.pais)}</span><span class="tx"><b>${esc(x.nombre)}</b><small>Temporada ${temp(x.season)} · ${esc((M().DIF[x.dif] || {}).n || '')}${x.fin ? ' · terminada' : ''}</small></span><span class="de fdBtns"><button type="button" class="ic" aria-label="Abrir" onclick="MCFedUI.continuar('${esc(x.id)}')">${IC.der}</button><button type="button" class="ic" aria-label="Borrar" onclick="MCFedUI.borrar('${esc(x.id)}')">${IC.basura}</button></span></div>`).join('')}</div>` : ''}
  ${M().enCuenta() ? `<h2>En la nube</h2>${V.nube == null ? `<button type="button" class="sec fdAncho" onclick="MCFedUI.verNube()">${IC.nube}<span>Ver mis federaciones en la nube</span></button>` : V.nube.length ? `<div class="fdList">${V.nube.map(x => fila(bandera(x.pais), `<b>${esc(x.nombre)}</b><small>Temporada ${temp(x.temporada)}</small>`, `<span class="fdLink">Bajar</span>`, `MCFedUI.bajar('${esc(x.partida)}')`)).join('')}</div>` : vacio('No hay federaciones en la nube.')}` : ''}` }

/* ---------- 2) asistente ---------- */
function vAsis() { const f = V.f, p = V.paso, D = M();
  let cuerpo = '', sigue = true;
  if (p === 1) { const q = fold(V.q), l = D.paises().filter(x => !q || fold(x).includes(q) || fold((LEAGUES[x] || {}).nombre).includes(q)); sigue = !!f.pais;
    cuerpo = `<h3>Elegí la federación que vas a dirigir</h3><label class="fdBusca">${IC.lupa}<input id="fdQ" type="search" placeholder="Buscar país…" value="${esc(V.q)}" oninput="MCFedUI.buscar(this.value)" aria-label="Buscar país"></label>
      <div class="fdList fdPaises" id="fdPaises">${listaPaises(l)}</div>` }
  else if (p === 2) cuerpo = `<h3>Configuración del modo</h3>
    <div class="fdCard fdOpc"><span class="oi">${IC.calendario}</span><div><b>Duración del proyecto</b><small>Temporadas</small>${seg(D.DUR.map(d => [d, d ? d : '∞']), f.dur, 'MCFedUI.dur')}</div></div>
    <div class="fdCard fdOpc"><span class="oi">${IC.barras}</span><div><b>Dificultad</b><small>${esc(['Más presupuesto y metas suaves', 'Equilibrado', 'Menos presupuesto, metas exigentes', 'El máximo desafío'][Object.keys(D.DIF).indexOf(f.dif)])}</small>${seg(Object.entries(D.DIF).map(([k, v]) => [k, v.n]), f.dif, 'MCFedUI.dif')}</div></div>
    <div class="fdCard fdOpc"><span class="oi">${IC.ajustes}</span><div><b>Nivel de desarrollo inicial</b><small>Estado actual del fútbol del país</small>${seg(Object.entries(D.DES).map(([k, v]) => [k, v.n]), f.des, 'MCFedUI.des')}</div></div>`;
  else if (p === 3) { sigue = f.obj.length > 0; const ic = { ranking: 'copa', mundial: 'globo', divisiones: 'grupo', juvenil: 'lupa', infra: 'estadio' };
    cuerpo = `<h3>Objetivos iniciales</h3><p class="fdSub">Elegí los objetivos principales del proyecto.</p><div class="fdList">${Object.entries(D.OBJ).map(([k, n]) => `<button type="button" class="fdRow fdChk${f.obj.includes(k) ? ' on' : ''}" aria-pressed="${f.obj.includes(k)}" onclick="MCFedUI.obj('${k}')"><span class="ck">${f.obj.includes(k) ? IC.check : ''}</span><span class="iz">${IC[ic[k]]}</span><span class="tx"><b>${esc(n)}</b></span></button>`).join('')}</div>` }
  else { const lg = LEAGUES[f.pais] || {};
    cuerpo = `<h3>Resumen del proyecto</h3><div class="fdCard fdRes">${[['escudo', 'Federación', `${M().flag(f.pais)} ${esc(f.pais)}`], ['cancha', 'Liga', esc(lg.nombre || f.pais)], ['calendario', 'Duración', f.dur ? f.dur + ' temporadas' : 'Sin límite'],
      ['barras', 'Dificultad', esc(D.DIF[f.dif].n)], ['ajustes', 'Desarrollo inicial', esc(D.DES[f.des].n)], ['diana', 'Objetivos', f.obj.map(o => esc(D.OBJ[o])).join('<br>')]].map(([i, k, v]) => `<div class="r">${IC[i]}<span>${k}</span><b>${v}</b></div>`).join('')}</div>` }
  return `${hd('Modo Federación', 'MCFedUI.pasoAtras()')}<div class="fdPaso"><small>Paso ${p} de 4</small>${barra(p * 25, 'fina')}</div>${cuerpo}
    <div class="fdAcc fdPie"><button type="button" class="pri" data-pri ${sigue ? '' : 'disabled'} onclick="${p < 4 ? 'MCFedUI.paso(' + (p + 1) + ')' : 'MCFedUI.comenzar()'}">${p < 4 ? `<span>Continuar</span>${IC.der}` : `${IC.play}<span>Comenzar proyecto</span>`}</button></div>` }
function listaPaises(l) { const f = V.f; return l.length ? l.map(x => `<button type="button" class="fdRow${f.pais === x ? ' on' : ''}" aria-pressed="${f.pais === x}" onclick="MCFedUI.pais(${ref(x)})"><span class="iz">${bandera(x)}</span><span class="tx"><b>${esc(x)}</b><small>${esc((LEAGUES[x] || {}).nombre || '')}</small></span><span class="de">${f.pais === x ? IC.check : IC.der}</span></button>`).join('') : vacio('No hay países con ese nombre.') }

/* ---------- 3) pantalla principal ---------- */
const LIGV = ['div', 'club', 'nuevoClub', 'nuevaDiv', 'libres'];
const NAV = [['main', 'casa', 'Inicio'], ['sel', 'camiseta', 'Selección'], ['ligas', 'copa', 'Ligas'], ['obj', 'diana', 'Proyectos'], ['hist', 'barras', 'Historial']];
/* las 5 secciones: pestañas arriba en horizontal y barra fija abajo en vertical (css/en/federacion.css), íconos de la guía (FX.I) */
const NAVI = { main: 'home', sel: 'shirt', ligas: 'cup', obj: 'board', hist: 'cal' };
const nav = () => `<nav class="fdNav" aria-label="Federación">${NAV.map(([v, i, n]) => `<button type="button" class="${V.v === v || (v === 'ligas' && LIGV.includes(V.v)) ? 'on' : ''}" aria-current="${V.v === v ? 'page' : 'false'}" onclick="MCFedUI.ir('${v}')">${window.FX ? FX.I(NAVI[v]) : IC[i]}<span>${n}</span></button>`).join('')}</nav>`;
function agenda(X, tb) {
  if (X.fin) return `<div class="fdCard fdAgenda fin"><div><small>${X.fin === 'despido' ? 'Fin del proyecto' : 'Proyecto terminado'}</small><b>${X.fin === 'despido' ? 'La junta te despidió' : 'Cumpliste las ' + X.dur + ' temporadas'}</b><p>Confianza de la junta: ${X.junta} %. Mirá el balance en el historial.</p></div><div class="fdBtns"><button type="button" class="pri" data-pri onclick="MCFedUI.ir('hist')">${IC.barras}<span>Ver historial</span></button><button type="button" class="sec" onclick="MCFedUI.nueva()">${IC.mas}<span>Nueva federación</span></button></div></div>`;
  const p = tb.pend; if (p) { const yo = X.pais, riv = p.a === yo ? p.b : p.a;
    return `<div class="fdCard fdAgenda"><div><small>Partido de la selección · ${esc(compNombre(X, p.c))}</small><b>${bandera(p.a)} ${esc(p.a)} <em>vs</em> ${esc(p.b)} ${bandera(p.b)}</b><p>${p.a === yo ? 'De local' : 'De visitante'} ante ${esc(riv)}.</p></div><div class="fdBtns"><button type="button" class="pri" data-pri onclick="MCFedUI.jugar()">${IC.play}<span>Jugar partido</span></button><button type="button" class="sec" onclick="MCFedUI.simular()">${IC.sim}<span>Simular</span></button></div></div>` }
  if (X.slot < M().SL.length) return `<div class="fdCard fdAgenda"><div><small>Próxima fecha FIFA</small><b>${esc(tb.fecha)} ${X.slot < 3 ? X.season : X.season + 1}</b><p>Las ligas se juegan durante la temporada; al cerrar se ven tablas, campeones, ascensos y descensos.</p></div><div class="fdBtns"><button type="button" class="pri" data-pri onclick="MCFedUI.avanzar()">${IC.der}<span>Avanzar a ${esc(tb.fecha.toLowerCase())}</span></button><button type="button" class="sec" onclick="MCFedUI.simTemp()">${IC.sim}<span>Simular temporada</span></button></div></div>`;
  return `<div class="fdCard fdAgenda"><div><small>Fin de la temporada ${temp(X.season)}</small><b>Cerrar la temporada</b><p>Se juegan las ligas y las copas, hay ascensos y descensos, y la junta evalúa los objetivos.</p></div><div class="fdBtns"><button type="button" class="pri" data-pri onclick="MCFedUI.cerrarTemp()">${IC.check}<span>Cerrar temporada</span></button></div></div>` }
function compNombre(X, id) { try { const c = M().competiciones(X).vivas.find(x => x.id === id); return c ? c.name : 'Selección' } catch (e) { return 'Selección' } }
function vMain() { const X = F(), tb = M().tablero(X), D = M();
  const nDiv = X.divs.length, nCl = D.todos(X).length, act = X.infra.act.length, hechos = X.infra.hechos.length, vivos = X.obj.filter(o => o.ok == null), ultH = X.hist[0];
  const cards = [['sel', 'camiseta', 'Selección Nacional', `${X.sel.pj || 0} PJ · ${X.sel.g || 0} G · ${X.sel.e || 0} E esta temporada`],
    ['ligas', 'estadio', 'Ligas del País', `${nDiv} ${nDiv === 1 ? 'división' : 'divisiones'} · ${nCl} clubes`],
    ['juv', 'grupo', 'Fútbol Juvenil', `${X.juv.lista.length} juveniles · academias nivel ${X.juv.acad}`],
    ['infra', 'cancha', 'Infraestructura', act ? `${act} en marcha · ${hechos} terminados` : `${hechos} terminados`],
    ['comp', 'calendario', 'Competiciones', ultH && ultH.copa ? `Copa: ${ultH.copa.campeon}` : 'Copa nacional, supercopa y torneos'],
    ['clubes', 'manos', 'Relación con Clubes', `Satisfacción ${tb.satisfaccion} %`],
    ['obj', 'diana', 'Proyectos y Objetivos', `${vivos.length} en curso · junta ${X.junta} %`],
    ['rank', 'globo', 'Ranking y Reputación', `Puesto ${tb.ranking} del ranking mundial`]];
  return `<header class="fdTop"><button class="bk" onclick="MCFedUI.salir()" aria-label="Salir">${IC.atras}</button><span class="fdLogo">Modo Federación</span><button class="bk" onclick="MCFedUI.ir('presu')" aria-label="Presupuesto">${IC.monedas}</button></header>
  <section class="fdCab"><span class="fdFlagG">${esc(tb.flag)}</span><div class="n"><h1>${esc(tb.nombre)}</h1><small>Modo Federación</small></div><span class="fdTemp">${IC.calendario}<span><b>Temporada ${tb.t}</b><small>${temp(tb.temporada)}</small></span></span></section>
  <div class="fdStats">${[['barras', 'Ranking mundial', 'N.º ' + tb.ranking, "MCFedUI.ir('rank')"], ['copa', 'Reputación', estrellas(tb.estrellas), "MCFedUI.ir('rank')"], ['grupo', 'Desarrollo', esc(tb.desarrollo), "MCFedUI.ir('juv')"], ['monedas', 'Presupuesto', `<span class="${tb.presupuesto < 0 ? 'fdNeg' : ''}">${plata(tb.presupuesto)}</span>`, "MCFedUI.ir('presu')"]]
    .map(([i, k, v, c]) => `<button type="button" class="fdStat" onclick="${c}">${IC[i]}<span><small>${k}</small><b>${v}</b></span></button>`).join('')}</div>
  ${agenda(X, tb)}
  <div class="fdGrid">${cards.map(([v, i, t, d]) => `<button type="button" class="fdTile" onclick="MCFedUI.ir('${v}')"><span class="ti">${IC[i]}</span><span class="tx"><b>${esc(t)}</b><small>${esc(d)}</small></span>${IC.der}</button>`).join('')}</div>
  ${X.inbox.length ? `<h2>Novedades</h2><div class="fdList fdNov">${X.inbox.slice(0, 4).map(t => `<div class="fdRow"><span class="tx"><small>${esc(t)}</small></span></div>`).join('')}</div>` : ''}` }

/* ---------- selección nacional ---------- */
function vSel() { const X = F(), t = V.tab.sel || 'conv';
  let b = '';
  if (t === 'conv') { const cv = M().convocados(X), set = new Set(cv.map(p => fold(p.name))), loc = new Set(M().todos(X)), fl = V.filtro, q = fold(fl.q);
    let P = M().pool(X).filter(p => (!fl.pos || p.pos === fl.pos) && (!fl.org || (fl.org === 'loc' ? loc.has(p.club) : fl.org === 'ext' ? !loc.has(p.club) : p.age <= 23)) && (!q || fold(p.name).includes(q) || fold(p.club).includes(q)));
    const tot = P.length; P = P.slice(0, fl.n);
    b = `<div class="fdBarraSel"><b>${cv.length} convocados</b><small>de 18 a 26</small><button type="button" class="sec chico" onclick="MCFedUI.auto()">Automática</button></div>
      <label class="fdBusca">${IC.lupa}<input id="fdQc" type="search" placeholder="Buscar jugador o club…" value="${esc(fl.q)}" onchange="MCFedUI.filtro('q',this.value)" aria-label="Buscar jugador"></label>
      ${seg([['', 'Todos'], ['POR', 'ARQ'], ['DEF', 'DEF'], ['MED', 'MED'], ['DEL', 'DEL']], fl.pos, "MCFedUI.filtroPos")}${seg([['', 'Todas las ligas'], ['loc', 'Liga local'], ['ext', 'Exterior'], ['u23', 'Sub-23']], fl.org, 'MCFedUI.filtroOrg')}
      <div class="fdList">${P.map(p => `<button type="button" class="fdRow fdChk${set.has(fold(p.name)) ? ' on' : ''}" aria-pressed="${set.has(fold(p.name))}" onclick="MCFedUI.conv(${ref(p.name)})"><span class="ck">${set.has(fold(p.name)) ? IC.check : ''}</span><span class="fdPos ${p.pos}">${p.pos}</span><span class="tx"><b>${esc(p.name)}</b><small>${esc(p.club || '')}${p.juvenil ? ' · juvenil de la federación' : ''} · ${p.age} años</small></span><span class="de"><b class="fdGrl">${p.rating}</b></span></button>`).join('') || vacio('Nadie con ese filtro.')}</div>
      ${tot > P.length ? `<button type="button" class="sec fdAncho" onclick="MCFedUI.mas()">Mostrar más (${tot - P.length})</button>` : ''}` }
  else if (t === 'once') { const once = M().onceDe(X), cv = M().convocados(X), en = new Set(once.map(p => fold(p.name))), FORMS = ['4-3-3', '4-2-3-1', '4-4-2', '4-1-4-1', '3-5-2', '3-4-3', '5-3-2'], EST = ['Equilibrado', 'Ofensivo', 'Defensivo', 'Posesión', 'Contraataque', 'Presión alta'];
    const ord = { POR: 0, DEF: 1, MED: 2, DEL: 3 };
    b = `<h2>Formación</h2>${seg(FORMS.map(f => [f, f]), X.sel.form || '4-3-3', 'MCFedUI.form')}<h2>Estilo</h2>${seg(EST.map(f => [f, f]), X.sel.estilo || 'Equilibrado', 'MCFedUI.estilo')}
      <h2>Titulares</h2><div class="fdList">${once.slice().sort((a, b) => ord[a.pos] - ord[b.pos]).map(p => fila(`<span class="fdPos ${p.pos}">${p.pos}</span>`, `<b>${esc(p.name)}</b><small>${esc(p.club || '')}</small>`, `<b class="fdGrl">${p.rating}</b>`)).join('')}</div>
      <h2>Suplentes</h2><p class="fdSub">Tocá un suplente para que entre por el titular más flojo de su puesto.</p><div class="fdList">${cv.filter(p => !en.has(fold(p.name))).map(p => fila(`<span class="fdPos ${p.pos}">${p.pos}</span>`, `<b>${esc(p.name)}</b><small>${esc(p.club || '')}</small>`, `<b class="fdGrl">${p.rating}</b>`, `MCFedUI.titular(${ref(p.name)})`)).join('')}</div>` }
  else if (t === 'part') { const cal = M().calendario(X), tb = M().tablero(X), SL = M().SL;
    b = `${agenda(X, tb)}<h2>Fechas FIFA ${temp(X.season)}</h2><div class="fdList">${SL.map((sl, i) => { const ps = cal.filter(c => c.sl === sl); const est = i < X.slot ? 'jugada' : i === X.slot ? 'próxima' : '';
      return `<div class="fdFecha ${est}"><div class="h"><b>${M().MES[sl]} ${i < 3 ? X.season : X.season + 1}</b><small>${est === 'jugada' ? 'Jugada' : est === 'próxima' ? 'Próxima' : ''}</small></div>${ps.length ? ps.map(c => `<div class="fdFx"><span>${bandera(c.a)} ${esc(c.a)}</span><b>${c.ga == null ? 'vs' : c.ga + ' - ' + c.gb}</b><span>${esc(c.b)} ${bandera(c.b)}</span><small>${esc(c.comp)} · ${esc(c.fase)}</small></div>`).join('') : '<small class="fdNada">Sin partidos de la selección</small>'}</div>` }).join('')}</div>
      <p class="fdSub">Esta temporada: ${X.sel.pj || 0} partidos, ${X.sel.g || 0} ganados, ${X.sel.e || 0} empatados.</p>` }
  else if (t === 'juv') { const cat = V.cat, l = M().juvenilSel(X, cat), set = new Set(l.map(p => fold(p.name))), C = M().CAT[cat], fz = M().fuerzaJuv(X, cat), todos = M().pool(X, C.e).slice(0, 60);
    const hj = X.hist.flatMap(h => (h.juv || []).filter(j => j.cat === cat).map(j => j)).slice(0, 6);
    b = `${seg(Object.entries(M().CAT).map(([k, v]) => [k, v.n]), cat, 'MCFedUI.cat')}<div class="fdBarraSel"><b>${C.n}: ${l.length} convocados</b><small>Nivel del once ${num(fz)}</small></div>
      ${hj.length ? `<div class="fdList">${hj.map(j => fila(IC.copa, `<b>${esc(j.n)}</b><small>Campeón: ${esc(j.campeon)}</small>`, esc(j.yo))).join('')}</div>` : `<p class="fdSub">Los torneos juveniles (Mundial Sub-20 y Sub-17 en los años impares, torneo olímpico Sub-23 cada 4 años) se juegan al cerrar la temporada.</p>`}
      <h2>Jugadores de ${C.e} años o menos</h2><div class="fdList">${todos.map(p => `<button type="button" class="fdRow fdChk${set.has(fold(p.name)) ? ' on' : ''}" aria-pressed="${set.has(fold(p.name))}" onclick="MCFedUI.convJuv(${ref(p.name)})"><span class="ck">${set.has(fold(p.name)) ? IC.check : ''}</span><span class="fdPos ${p.pos}">${p.pos}</span><span class="tx"><b>${esc(p.name)}</b><small>${esc(p.club || '')}${p.juvenil ? ' · juvenil de la federación' : ''} · ${p.age} años</small></span><span class="de"><b class="fdGrl">${p.rating}</b></span></button>`).join('') || vacio('No hay jugadores de esa edad.')}</div>` }
  else { const c = M().competiciones(X);
    if (V.cmp) { const html = M().vistaComp(X, V.cmp, V.fase, 'MCFedUI.fase'); b = `<button type="button" class="sec chico" onclick="MCFedUI.verComp(null)">${IC.atras}<span>Todas las competiciones</span></button>${html ? html.replace(/class="ecTabs"/g, 'class="ecTabs ecSub"').replace(/role="tablist"/g, 'role="group"') : vacio('Esa competición ya terminó.')}` }
    else b = `<h2>En curso</h2><div class="fdList">${c.vivas.map(x => fila(IC.copa, `<b>${esc(x.name)}</b><small>${x.champ ? 'Campeón: ' + esc(x.champ) : x.yo ? 'Juega tu selección' : 'Sin tu selección'}</small>`, IC.der, `MCFedUI.verComp('${esc(x.id)}')`)).join('') || vacio('Todavía no empezó ninguna competición.')}</div>
      <h2>Terminadas</h2><div class="fdList">${c.hechas.map(x => fila(IC.copa, `<b>${esc(x.name)}</b><small>Campeón: ${esc(x.champ)}${x.runner ? ' · Final ante ' + esc(x.runner) : ''}</small>`, x.champ === X.pais ? '<span class="fdTag ok">Campeón</span>' : (x.teams || []).includes(X.pais) ? '<span class="fdTag">Participó</span>' : '')).join('') || vacio('Todavía no terminó ninguna.')}</div>` }
  return `${hd(T.sel)}${tabs('sel', [['conv', 'Convocatoria'], ['once', 'Alineación'], ['part', 'Partidos'], ['juv', 'Juveniles'], ['tor', 'Torneos']])}<div class="fdBody">${b}</div>` }

/* ---------- ligas del país ---------- */
/* ---------- juvenil, infraestructura, competiciones, clubes ---------- */
function vJuv() { const X = F(), J = X.juv, P = M().PLAN, l = J.lista.slice().sort((a, b) => b.r - a.r), c = M().costo(X, 8 * J.acad);
  return `${hd(T.juv)}<div class="fdBody"><div class="fdStats tres"><div class="fdStat">${IC.grupo}<span><small>Juveniles</small><b>${l.length}</b></span></div><div class="fdStat">${IC.estrella}<span><small>Con 70 o más</small><b>${l.filter(j => j.r >= 70).length}</b></span></div><div class="fdStat">${IC.sube}<span><small>Desarrollo</small><b>${esc(M().devLabel(X.dev))}</b></span></div></div>
  <h2>Academias</h2><div class="fdCard fdForm"><span><b>Nivel ${J.acad} de 5</b><small>Más academias, más juveniles y de más nivel.</small></span>${J.acad < 5 ? `<button type="button" class="pri" data-pri onclick="MCFedUI.academia()">${IC.sube}<span>Mejorar · ${plata(c)}</span></button>` : '<span class="fdTag ok">Máximo</span>'}</div>
  <h2>Plan de talentos</h2>${seg(Object.entries(P).map(([k, v]) => [k, `${v.n} · ${v.c} M€`]), J.plan, 'MCFedUI.plan')}<p class="fdSub">Cada temporada llegan unos ${2 + J.acad + P[J.plan].k + J.n} juveniles nuevos. Se pagan ${P[J.plan].c} M€ del plan y ${num(J.acad * 2.5)} M€ de academias por temporada.</p>
  <h2>Juveniles de la federación</h2><div class="fdList">${l.map(j => fila(`<span class="fdPos ${j.pos}">${j.pos}</span>`, `<b>${esc(j.name)}</b><small>${j.age} años · ${esc(j.club || 'sin club')} · potencial ${j.pot}</small>`, `<b class="fdGrl">${Math.round(j.r)}</b>`)).join('') || vacio('Todavía no hay juveniles.')}</div>
  <p class="fdSub">Egresados (pasaron los 23 años): ${J.egresados}.</p></div>` }
function vInfra() { const X = F(), I = M().INFRA;
  return `${hd(T.infra)}<div class="fdBody">${X.congelado ? '<p class="fdAlerta">Por los números rojos, los proyectos no avanzan esta temporada.</p>' : ''}<div class="fdList">${Object.entries(I).map(([k, p]) => { const a = X.infra.act.find(x => x.id === k), h = X.infra.hechos.find(x => x[0] === k), c = M().costo(X, p.c);
    return `<div class="fdProy"><div class="t"><b>${esc(p.n)}</b><small>${esc(p.ef)}</small><small>${plata(c)} en ${p.d} ${p.d === 1 ? 'temporada' : 'temporadas'}</small></div>${h ? `<span class="fdTag ok">Terminado ${temp(h[1])}</span>` : a ? `<span class="fdTag">En marcha · termina ${temp(a.fin)}</span>` : `<button type="button" class="sec" onclick="MCFedUI.proyecto('${k}')">${IC.mas}<span>Iniciar</span></button>`}</div>` }).join('')}</div>
  <p class="fdSub">Como mucho 3 proyectos a la vez. Se paga una cuota por temporada; el efecto empieza al terminar.</p></div>` }
function vClubes() { const X = F(), D = M(), lv = D.niveles(X), C = D.COMPARTIDOS, hechos = X.comp1[X.season] || [];
  const peor = D.todos(X).map(n => [n, D.sat(X, n)]).sort((a, b) => a[1] - b[1]).slice(0, 5);
  return `${hd(T.clubes)}<div class="fdBody"><div class="fdCard fdSat"><span><small>Satisfacción de los clubes</small><b>${D.satProm(X)} %</b></span>${barra(D.satProm(X))}</div>
  <div class="fdList">${lv.map(l => { const eq = X.divs.filter(d => d.lv === l).flatMap(d => d.eq), s = eq.length ? Math.round(eq.reduce((a, n) => a + D.sat(X, n), 0) / eq.length) : 0; return `<div class="fdRow"><span class="tx"><b>Nivel ${l}</b><small>${eq.length} clubes</small></span><span class="de fdMini">${barra(s)}<b>${s} %</b></span></div>` }).join('')}</div>
  <h2>Calendario</h2>${seg(Object.entries(D.CAL), X.pol.cal, 'MCFedUI.cal')}<p class="fdSub">Priorizar a los clubes sube su satisfacción; priorizar la selección suma reputación y la baja.</p>
  <h2>Reparto de la TV</h2><div class="fdList">${X.divs.slice(0, 6).map(d => fila(IC.monedas, `<b>${esc(d.n)}</b><small>${plata(d.eco.tv)} por temporada · ${esc(window.MCFedLigas.REPARTO[d.eco.rep].toLowerCase())}</small>`, IC.der, `MCFedUI.tab('div','eco');MCFedUI.div('${d.id}')`)).join('')}</div>
  <h2>Cesiones a las juveniles</h2><div class="fdRow"><span class="tx"><b>Los clubes ceden juveniles a las selecciones Sub</b><small>Mejora a las juveniles; a los clubes no les gusta.</small></span><span class="de"><button type="button" role="switch" aria-checked="${!!X.pol.ces}" aria-label="Cesiones" class="fdSwB${X.pol.ces ? ' on' : ''}" onclick="MCFedUI.ces()"><i></i></button></span></div>
  <h2>Proyectos compartidos ${temp(X.season)}</h2><div class="fdList">${Object.entries(C).map(([k, p]) => `<div class="fdProy"><div class="t"><b>${esc(p.n)}</b><small>${esc(p.ef)}</small><small>${plata(D.costo(X, p.c))}</small></div>${hechos.includes(k) ? '<span class="fdTag ok">Financiado</span>' : `<button type="button" class="sec" onclick="MCFedUI.financiar('${k}')">${IC.monedas}<span>Financiar</span></button>`}</div>`).join('')}</div>
  <h2>Clubes menos conformes</h2><div class="fdList">${peor.map(([n, s]) => fila(escudo(n, 22), `<b>${esc(n)}</b>`, `${s} %`, `MCFedUI.club(${ref(n)})`)).join('')}</div></div>` }
function vObj() { const X = F(), g = { corto: 'Corto plazo', medio: 'Mediano plazo', largo: 'Largo plazo' };
  return `${hd(T.obj)}<div class="fdBody"><div class="fdCard fdSat"><span><small>Confianza de la junta</small><b>${X.junta} %</b></span>${barra(X.junta, X.junta < 30 ? 'mal' : '')}</div>
  ${Object.entries(g).map(([k, n]) => { const l = X.obj.filter(o => o.plazo === k && o.ok == null); return l.length ? `<h2>${n}</h2><div class="fdList">${l.map(o => { const a = M().avance(X, o); return `<div class="fdObj"><div class="t"><b>${esc(o.txt)}</b><small>Hasta ${temp(o.hasta)} · ${esc(a.txt)}</small></div>${barra(a.p, a.ok ? 'ok' : '')}</div>` }).join('')}</div>` : '' }).join('')}
  <h2>Evaluaciones de la junta</h2><div class="fdList">${X.obj.filter(o => o.ok != null).slice(-12).reverse().map(o => fila(o.ok ? IC.check : IC.x, `<b>${esc(o.txt)}</b><small>${temp(o.hasta)} · ${esc(o.fin || '')}</small>`, `<span class="fdTag ${o.ok ? 'ok' : 'mal'}">${o.ok ? 'Cumplido' : 'No cumplido'}</span>`)).join('') || vacio('La junta evalúa al cerrar cada temporada.')}</div></div>` }
function grafRank(X) { const p = X.rk.map(r => r[1]).filter(Boolean); if (p.length < 2) return '<p class="fdSub">El gráfico aparece después de la primera temporada.</p>';
  const W = 320, H = 120, mx = Math.max(...p), mn = Math.min(...p), y = v => 12 + (H - 28) * (mx === mn ? .5 : (v - mn) / (mx - mn)), x = i => 16 + (W - 32) * i / (p.length - 1);
  return `<svg class="fdGraf" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución del ranking mundial"><path d="M16 ${H - 14}H${W - 16}" class="eje"/><polyline points="${p.map((v, i) => x(i) + ',' + y(v)).join(' ')}" class="ln"/>${p.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3" class="pt"/><text x="${x(i)}" y="${y(v) - 7}" text-anchor="middle">${v}</text>`).join('')}<text x="16" y="${H - 2}">${X.rk[0][0]}</text><text x="${W - 16}" y="${H - 2}" text-anchor="end">${X.rk[X.rk.length - 1][0]}</text></svg>` }
function vRank() { const X = F(), tb = M().tablero(X), top = M().conCar(X, () => (window.mcNTRanking ? mcNTRanking(null) : []).slice(0, 10)), conf = (() => { try { return MC10.confOf(X.pais) } catch (e) { return null } })(), rc = conf ? M().conCar(X, () => mcNTRanking(conf)) : [];
  return `${hd(T.rank)}<div class="fdBody"><div class="fdStats tres"><div class="fdStat">${IC.barras}<span><small>Ranking mundial</small><b>N.º ${tb.ranking}</b></span></div><div class="fdStat">${IC.globo}<span><small>En ${esc(conf || 'su confederación')}</small><b>N.º ${rc.indexOf(X.pais) + 1 || '—'}</b></span></div><div class="fdStat">${IC.copa}<span><small>Reputación</small><b>${estrellas(tb.estrellas)}</b></span></div></div>
  <h2>Evolución en el ranking mundial</h2><div class="fdCard">${grafRank(X)}</div><p class="fdSub">El ranking sale de los resultados de las selecciones del juego (sistema Elo): eliminatorias, copas, Nations League y Mundial.</p>
  <h2>Reputación</h2><div class="fdCard fdSat"><span><small>Prestigio de la federación</small><b>${X.rep} / 100</b></span>${barra(X.rep)}</div>
  <h2>Los 10 primeros</h2><div class="fdList">${top.map((n, i) => fila(`<span class="fdNum">${i + 1}</span>`, `${bandera(n)}<b>${esc(n)}</b>`, '', null, n === X.pais ? 'yo' : '')).join('')}</div></div>` }
function vPresu() { const X = F(), s = X.season - 1, del = m => m[0] === s, ult = X.mov.filter(del), ing = ult.filter(m => m[2] > 0).reduce((a, m) => a + m[2], 0), gas = ult.filter(m => m[2] < 0).reduce((a, m) => a + m[2], 0);
  return `${hd(T.presu)}<div class="fdBody"><div class="fdCard fdSat"><span><small>Saldo</small><b class="${X.pres < 0 ? 'fdNeg' : ''}">${plata(X.pres)}</b></span></div>${X.pres < 0 ? `<p class="fdAlerta">Números rojos: si la temporada cierra así, baja la confianza de la junta y la reputación, y los proyectos se frenan. ${X.rojo ? 'Ya van ' + X.rojo + ' cierres en rojo.' : ''}</p>` : ''}
  ${ult.length ? `<div class="fdStats dos"><div class="fdStat">${IC.sube}<span><small>Ingresos ${temp(s)}</small><b>${plata(ing)}</b></span></div><div class="fdStat">${IC.monedas}<span><small>Gastos ${temp(s)}</small><b>${plata(gas)}</b></span></div></div>` : ''}
  <h2>Movimientos</h2><div class="fdList">${X.mov.filter(m => m[2]).slice(0, 40).map(m => fila('', `<b>${esc(m[1])}</b><small>${temp(m[0])}</small>`, `<b class="${m[2] < 0 ? 'fdNeg' : 'fdPosi'}">${m[2] > 0 ? '+' : ''}${plata(m[2])}</b>`)).join('') || vacio('Todavía no hay movimientos.')}</div>
  <p class="fdSub">Ingresos: patrocinios (según la reputación), TV (según el nivel de la liga), cuotas de los clubes (según su satisfacción) y premios de las selecciones. Gastos: sueldos, academias, plan juvenil y proyectos.</p>
  ${M().enCuenta() ? `<button type="button" class="sec fdAncho" onclick="MCFedUI.subir()">${IC.nube}<span>Guardar ahora en la nube</span></button>` : ''}</div>` }
function vHist() { const X = F(), tit = X.hist.flatMap(h => (h.nt || []).filter(x => x[0] === 'Campeón').map(x => x[1]));
  return `${hd(T.hist)}<div class="fdBody"><div class="fdStats tres"><div class="fdStat">${IC.calendario}<span><small>Temporadas</small><b>${X.hist.length}</b></span></div><div class="fdStat">${IC.copa}<span><small>Títulos de la selección</small><b>${tit.length}</b></span></div><div class="fdStat">${IC.barras}<span><small>Mejor ranking</small><b>N.º ${Math.min(...X.rk.map(r => r[1]).filter(Boolean))}</b></span></div></div>
  <div class="fdCard">${grafRank(X)}</div>
  ${X.hist.map(h => `<div class="fdTempo"><div class="h"><b>Temporada ${temp(h.s)}</b><small>Ranking ${h.rk}º · reputación ${h.rep} · junta ${h.junta} %</small></div>
    <div class="fdList">${h.camp.map(c => fila(IC.copa, `<b>${esc(c[1])}</b><small>${esc(c[0])}</small>`, '')).join('')}${h.copa ? fila(IC.copa, `<b>${esc(h.copa.campeon)}</b><small>Copa nacional</small>`, '') : ''}${h.super ? fila(IC.copa, `<b>${esc(h.super.campeon)}</b><small>Supercopa</small>`, '') : ''}${(h.torneos || []).map(t => fila(IC.copa, `<b>${esc(t[1])}</b><small>${esc(t[0])}</small>`, '')).join('')}
    ${(h.nt || []).map(x => fila(IC.globo, `<b>${esc(x[1])}</b><small>Selección</small>`, `<span class="fdTag ${x[0] === 'Campeón' ? 'ok' : ''}">${esc(x[0])}</span>`)).join('')}${(h.juv || []).map(j => fila(IC.grupo, `<b>${esc(j.n)}</b><small>Campeón: ${esc(j.campeon)}</small>`, esc(j.yo))).join('')}</div>
    <small class="fdSub">${h.movs.length} ascensos y descensos · ${(h.obj || []).filter(o => o[1]).length} de ${(h.obj || []).length} objetivos cumplidos · saldo ${plata(h.pres)}</small></div>`).join('') || vacio('Todavía no terminó ninguna temporada.')}</div>` }
function vResumen() { const X = F(), h = X.hist[0]; if (!h) { V.v = 'main'; return vMain() } const sube = h.movs.filter(m => m[2] < m[1]).length;
  return `${hd('Temporada ' + temp(h.s), "MCFedUI.ir('main')")}<div class="fdBody"><div class="fdStats">${[['barras', 'Ranking mundial', 'N.º ' + h.rk], ['copa', 'Reputación', h.rep + ' / 100'], ['diana', 'Junta', h.junta + ' %'], ['monedas', 'Saldo', plata(h.pres)]].map(([i, k, v]) => `<div class="fdStat">${IC[i]}<span><small>${k}</small><b>${v}</b></span></div>`).join('')}</div>
  <h2>Campeones</h2><div class="fdList">${h.camp.slice(0, 8).map(c => fila(IC.copa, `<b>${esc(c[1])}</b><small>${esc(c[0])}</small>`, '')).join('')}${h.copa ? fila(IC.copa, `<b>${esc(h.copa.campeon)}</b><small>Copa nacional</small>`, '') : ''}</div>
  <h2>Ascensos y descensos</h2><p class="fdSub">${sube} ascensos y ${h.movs.length - sube} descensos.</p><div class="fdList">${h.movs.slice(0, 12).map(m => fila(m[2] < m[1] ? IC.sube : IC.der, `<b>${esc(m[0])}</b>`, `Nivel ${m[1]} → ${m[2]}`)).join('')}</div>
  <h2>Objetivos</h2><div class="fdList">${(h.obj || []).map(o => fila(o[1] ? IC.check : IC.x, `<b>${esc(o[0])}</b>`, `<span class="fdTag ${o[1] ? 'ok' : 'mal'}">${o[1] ? 'Cumplido' : 'No cumplido'}</span>`)).join('') || vacio('No había objetivos para evaluar.')}</div>
  <div class="fdAcc"><button type="button" class="pri" data-pri onclick="MCFedUI.ir('main')">${IC.der}<span>Seguir a ${temp(X.season)}</span></button></div></div>` }

/* ---------- pintar ---------- */
const VISTAS = { pres: vPres, asis: vAsis, main: vMain, sel: vSel, juv: vJuv, infra: vInfra, clubes: vClubes, obj: vObj, rank: vRank, presu: vPresu, hist: vHist, resumen: vResumen };
let ultV = '';
function pintar() { if (!M()) return; REF = []; if (!['pres', 'asis'].includes(V.v) && !F()) V.v = 'pres';
  let el = document.getElementById('mcFed'); const y = el && ultV === V.v + (V.tab[V.v] || '') ? el.scrollTop : 0;
  if (!el) { el = document.createElement('div'); el.id = 'mcFed'; el.className = 'ebPan fdPan'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Modo Federación'); document.body.appendChild(el) }
  let html = ''; try { html = (VISTAS[V.v] || vPres)() } catch (e) { console.error('Federación', e); html = hd('Modo Federación', 'MCFedUI.ir("main")') + vacio('No se pudo mostrar esta pantalla.') }
  const conNav = !['pres', 'asis', 'nuevoClub', 'nuevaDiv', 'nuevaCopa'].includes(V.v) && F();
  const nuevo = ultV !== V.v + (V.tab[V.v] || ''); estilo(el);
  el.className = 'ebPan fdPan' + (conNav ? ' conNav' : '') + ' v-' + V.v; el.innerHTML = `<div class="ebIn fdIn">${html}</div>${conNav ? nav() : ''}`; el.scrollTop = y; ultV = V.v + (V.tab[V.v] || '');
  const mv = window.MCMov, r = el.querySelector('.en-r'), s = el.querySelector('.fdSubs .en-on');
  /* la sub-pestaña activa queda a 70 px del borde, como en diseno/movimiento.js:143 (igual que #enSub en js/fifa/fifa.js) */
  if (s && s.parentNode.scrollWidth > s.parentNode.clientWidth) s.parentNode.scrollLeft = Math.max(0, s.getBoundingClientRect().left - s.parentNode.getBoundingClientRect().left + s.parentNode.scrollLeft + s.parentNode.offsetLeft - 70);
  if (mv) { el.querySelectorAll('.fdNav,.en-r .en-sg').forEach(c => mv.marcador(c)); if (r && nuevo) mv.entrar(r, { escalonado: true }) }
  if (V.v === 'nuevoClub' || V.v === 'club') prevEsc() }
/* las hojas de la capa (css/federacion.css y css/en/federacion.css) se piden al abrir: hasta que lleguen la capa no se ve
   (así no aparece un cuadro sin estilo la primera vez) */
function estilo(el) { const l = [window.FX && FX.css('federacion'), document.querySelector('link[href*="css/federacion.css"]')].filter(x => x && !x.sheet);
  if (!l.length) return; el.style.visibility = 'hidden'; let n = l.length; const listo = () => { if (--n <= 0) el.style.visibility = '' };
  l.forEach(x => { x.addEventListener('load', listo, { once: true }); x.addEventListener('error', listo, { once: true }) }); setTimeout(() => { el.style.visibility = '' }, 3000) }
/* con la capa abierta, la barra de ayuda (#fxHelp, horizontal) obra sobre la federación: Volver, Guardar y Bandeja (Novedades) */
document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('#fxHelp button'), el = document.getElementById('mcFed');
  if (!b || !el || !el.classList.contains('conNav')) return; e.preventDefault(); e.stopImmediatePropagation();
  if (b.classList.contains('vo')) { if (V.v === 'main') MCFedUI.salir(); else MCFedUI.atras() } else if (b.classList.contains('gu')) { M().guardar(F()); aviso('Federación guardada') } else ir('main') }, true);
function prevEsc() { const p = document.getElementById('fdPrev'); if (!p) return; const a = (document.getElementById('fdC1') || {}).value || '#1f4e9a', b = (document.getElementById('fdC2') || {}).value || '#ffffff';
  p.innerHTML = `<svg width="44" height="44" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4 L57 12 V30 C57 45 46 55 32 60 C18 55 7 45 7 30 V12 Z" fill="${a}" stroke="${b}" stroke-width="4"/></svg>` }
function ir(v) { if (v === 'main' || NAV.some(n => n[0] === v)) V.previo = []; else if (V.v !== v) V.previo.push(V.v); V.v = v; if (v !== 'sel') { V.cmp = null } pintar(); const el = document.getElementById('mcFed'); if (el) el.scrollTop = 0 }

window.MCFedUI = {
  abrir(v) { V.v = v === 'asis' ? 'asis' : 'pres'; if (V.v === 'asis') { V.paso = 1; V.f = { pais: null, dur: 10, dif: 'normal', des: 'medio', obj: ['ranking'] }; V.q = '' } V.nube = null; pintar() },
  cerrar() { const e = document.getElementById('mcFed'); if (e) e.remove(); try { M().cerrarActual() } catch (e) { } },
  abierta: () => !!document.getElementById('mcFed'), vista: () => V.v,
  salir() { V.v = 'pres'; pintar() }, atras() { const p = V.previo.pop(); V.v = p || 'main'; pintar() }, ir, tab(k, t) { V.tab[k] = t; if (k === 'sel') V.cmp = null; pintar() },
  /* presentación y asistente */
  nueva() { this.abrir('asis') }, continuar(id) { const X = M().abrir(id); if (!X) { aviso('No se pudo abrir la partida'); return } V.v = 'main'; V.previo = []; pintar() },
  borrar(id) { if (!confirm('¿Borrar esta federación de este dispositivo? No se puede deshacer.')) return; M().borrar(id); pintar() },
  async verNube() { try { V.nube = await M().listaNube() } catch (e) { aviso(e.message); V.nube = [] } pintar() },
  async bajar(id) { try { const X = await M().bajarNube(id); M().abrir(X.id); V.v = 'main'; pintar(); aviso('Federación bajada de la nube') } catch (e) { aviso(e.message) } },
  async subir() { try { const r = await M().subirNube(F().id); aviso('Guardada en la nube (' + r.kb + ' KB)') } catch (e) { aviso(e.message) } },
  buscar(q) { V.q = q; REF = []; const l = document.getElementById('fdPaises'); if (l) { const f = fold(q); l.innerHTML = listaPaises(M().paises().filter(x => !f || fold(x).includes(f) || fold((LEAGUES[x] || {}).nombre).includes(f))) } },
  pais(i) { V.f.pais = REF[i]; const y = (document.getElementById('fdPaises') || {}).scrollTop || 0; pintar(); const l = document.getElementById('fdPaises'); if (l) l.scrollTop = y },
  dur(v) { V.f.dur = +v; pintar() }, dif(v) { V.f.dif = v; pintar() }, des(v) { V.f.des = v; pintar() },
  obj(k) { const l = V.f.obj; const i = l.indexOf(k); if (i >= 0) l.splice(i, 1); else l.push(k); pintar() },
  paso(n) { if (n === 2 && !V.f.pais) return aviso('Elegí una federación'); if (n === 4 && !V.f.obj.length) return aviso('Elegí al menos un objetivo'); V.paso = n; pintar(); const el = document.getElementById('mcFed'); if (el) el.scrollTop = 0 },
  pasoAtras() { if (V.paso > 1) { V.paso--; pintar() } else { V.v = 'pres'; pintar() } },
  async comenzar() { const b = document.querySelector('#mcFed .fdPie .pri'); if (b) { b.disabled = true; b.querySelector('span').textContent = 'Armando la federación…' }
    try { await M().crear(V.f); V.v = 'main'; V.previo = []; V.tab = {}; pintar(); aviso('Federación creada') } catch (e) { aviso(e.message); pintar() } },
  /* temporada y selección */
  avanzar() { const r = M().avanzarFecha(F()); if (r.error) return aviso(r.error); aviso(r.pend ? 'Fecha FIFA de ' + r.fecha.toLowerCase() + ': juega tu selección' : 'Fecha FIFA de ' + r.fecha.toLowerCase() + ' jugada'); pintar() },
  simular() { const r = M().simularPendiente(F()); M().guardar(F()); if (r) aviso(`${r.a} ${r.ga} - ${r.gb} ${r.b}${r.pen ? ` (pen. ${r.pen[0]}-${r.pen[1]})` : ''}`); pintar() },
  jugar() { const ok = M().jugarPendiente(F(), r => { if (r) aviso(`${r.a} ${r.ga} - ${r.gb} ${r.b}${r.pen ? ` (pen. ${r.pen[0]}-${r.pen[1]})` : ''}`); else aviso('El partido no terminó: sigue pendiente'); pintar() }); if (!ok) aviso('No se pudo abrir el partido') },
  simTemp() { const r = M().simularTemporada(F()); if (r.error) return res(r.error); V.v = 'resumen'; pintar() },
  cerrarTemp() { const r = M().cerrarTemporada(F()); if (r.error) return res(r.error); V.v = 'resumen'; pintar() },
  conv(i) { res(M().convocar(F(), REF[i])) }, titular(i) { res(M().titular(F(), REF[i])) }, auto() { const X = F(); X.sel.conv = null; X.sel.once = null; M().guardar(X); pintar() },
  form(f) { F().sel.form = f; M().guardar(F()); pintar() }, estilo(f) { F().sel.estilo = f; M().guardar(F()); pintar() },
  filtro(k, v) { V.filtro[k] = v; V.filtro.n = 60; pintar() }, filtroPos(v) { this.filtro('pos', v) }, filtroOrg(v) { this.filtro('org', v) }, mas() { V.filtro.n += 60; pintar() },
  cat(c) { V.cat = c; pintar() }, convJuv(i) { res(M().convocarJuv(F(), V.cat, REF[i])) },
  verComp(id) { V.cmp = id; V.fase = null; pintar() }, fase(i) { V.fase = i; pintar() },
  /* juvenil, infraestructura, competiciones, clubes */
  academia() { res(M().mejorarAcademia(F())) }, plan(p) { res(M().planJuvenil(F(), p)) }, proyecto(id) { const e = M().iniciarProyecto(F(), id); if (!e) aviso('Proyecto en marcha'); res(e) },
  cal(v) { res(M().politica(F(), 'cal', v)) }, ces() { res(M().politica(F(), 'ces', !F().pol.ces)) }, financiar(k) { const e = M().financiar(F(), k); if (!e) aviso('Proyecto financiado'); res(e) },
  prevEsc, _V: V,
  /* para js/federacion/editor.js (Ligas del País): sus pantallas y acciones se suman acá */
  _ext: { V, VISTAS, T, LIGV, hd, tabs, seg, barra, escudo, fila, vacio, IC, esc, num, plata, temp, ref, deRef: i => REF[i], aviso, res, pintar, ir, F, M, fold }
};
})();
