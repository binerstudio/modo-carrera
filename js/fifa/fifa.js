/* ===== MODO CARRERA 13.0 · DISEÑO "ESTADIO" (base FIFA 15) =====
   Solo presentación: todas las acciones llaman a funciones que ya existían (go, openMatch, save, MCInicio, MC12…).
   - FX: íconos, camiseta en SVG (colores de js/partido2d/camisetas.js), figura de jugador (foto del pack o camiseta),
     escudo, estado (gemas, nivel, notificaciones) y helpers que usan el inicio, la previa y las demás pantallas.
   - Pestañas de la carrera: nav.nav muestra CENTRAL / PLANTEL / FICHAJES / OFICINA / TEMPORADA (la activa en amarillo)
     y una fila corta de sub-secciones de esa pestaña.
   - CENTRAL (#fxHub en la página dashboard): barra del último correo con LEER, panel AVANZAR con el mes y los días de
     la semana (partido, entrenamiento, mercado), "Para seguir de cerca", red de fichajes con el mapa, noticias y tablas.
   - Barra inferior de ayuda: Volver / Guardar / Bandeja. */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CAR = () => { try { return typeof career !== 'undefined' ? career : null } catch (e) { return null } };
const toast = m => { try { window.xToast ? xToast(m) : alert(m) } catch (e) { } };
const badge = (n, z) => { try { return window.clubBadge ? clubBadge(n, z) : '' } catch (e) { return '' } };
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0 };
const LG = (k) => { try { return (LEAGUES[k] && LEAGUES[k].nombre) || k } catch (e) { return k } };
document.body.classList.add('fx');

/* ---------- íconos (línea fina, todos iguales) ---------- */
const L = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  mail: L('<rect x="3" y="5.5" width="18" height="13" rx="1"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>'),
  gema: L('<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 16M15 4l-3 16"/>'),
  campana: L('<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 004 0"/>'),
  atras: L('<path d="M15 5l-7 7 7 7"/>'), guardar: L('<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h8V4M8 20v-6h8v6"/>'),
  pelota: L('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5l3.6 2.6-1.4 4.2H9.8L8.4 10.1z"/><path d="M12 3.5v4M15.6 10.1l4.3-1.3M14.2 14.3l2.6 3.6M9.8 14.3l-2.6 3.6M8.4 10.1L4.1 8.8"/>'),
  cono: L('<path d="M10 4h4l4.5 14h-13z"/><path d="M8.4 10h7.2M7.2 14h9.6M4 20h16"/>'),
  canje: L('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'), copa: L('<path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8.5 20h7M10 17h4"/>'),
  descanso: L('<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>'), der: L('<path d="M9 6l6 6-6 6"/>'),
  persona: L('<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1-3.8 4-5.8 7.5-5.8s6.5 2 7.5 5.8"/>'),
  ajustes: L('<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>')
};

/* ---------- camiseta en SVG (los colores de cada club; si no figura, el genérico estable) ---------- */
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
/* figura de un jugador: foto del pack (si el usuario cargó una) o su camiseta */
function cara(nombre) { try { return window.MCPack && MCPack.cara ? MCPack.cara(nombre) : null } catch (e) { return null } }
function figura(nombre, club, num) { const u = nombre && cara(nombre); return u ? `<img src="${esc(u)}" alt="">` : camiseta(club, { num }) }

/* ---------- ilustraciones de los mosaicos (SVG propios, sin texto) ---------- */
const ART = {
  copa: `<svg viewBox="0 0 120 140" aria-hidden="true"><defs><linearGradient id="fxCopa" x1="0" x2="1"><stop offset="0" stop-color="#9aa39f"/><stop offset=".45" stop-color="#f5f5f0"/><stop offset="1" stop-color="#7c8682"/></linearGradient></defs>
   <path d="M30 10h60v28c0 22-13 38-30 40-17-2-30-18-30-40z" fill="url(#fxCopa)"/><path d="M30 18H14c0 18 8 28 20 30M90 18h16c0 18-8 28-20 30" fill="none" stroke="url(#fxCopa)" stroke-width="7"/>
   <path d="M53 78h14v22H53z" fill="url(#fxCopa)"/><path d="M38 100h44l6 14H32z" fill="url(#fxCopa)"/><rect x="26" y="114" width="68" height="18" rx="2" fill="#0E3B2E" stroke="#f5f5f0" stroke-opacity=".5"/></svg>`,
  red: `<svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="56" fill="none" stroke="#f5f5f0" stroke-opacity=".75" stroke-width="3"/><ellipse cx="70" cy="70" rx="24" ry="56" fill="none" stroke="#f5f5f0" stroke-opacity=".55" stroke-width="3"/><path d="M14 70h112M22 42h96M22 98h96" stroke="#f5f5f0" stroke-opacity=".45" stroke-width="3"/>
   <g fill="#F2C230"><circle cx="36" cy="44" r="6"/><circle cx="104" cy="58" r="6"/><circle cx="62" cy="104" r="6"/></g><path d="M36 44L104 58 62 104z" fill="none" stroke="#F2C230" stroke-width="2" stroke-dasharray="4 4"/></svg>`,
  fed: `<svg viewBox="0 0 140 140" aria-hidden="true"><path d="M18 52L70 22l52 30z" fill="#f5f5f0" fill-opacity=".85"/><g fill="#f5f5f0" fill-opacity=".7"><rect x="28" y="58" width="10" height="46"/><rect x="50" y="58" width="10" height="46"/><rect x="80" y="58" width="10" height="46"/><rect x="102" y="58" width="10" height="46"/></g><rect x="16" y="106" width="108" height="10" fill="#f5f5f0" fill-opacity=".85"/><rect x="10" y="118" width="120" height="8" fill="#f5f5f0" fill-opacity=".6"/><circle cx="70" cy="40" r="6" fill="#F2C230"/></svg>`,
  pelota: `<svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="54" fill="#f5f5f0"/><path d="M70 40l22 16-8 26H56l-8-26z" fill="#0E3B2E"/><path d="M70 16v24M92 56l26-8M84 82l16 22M56 82l-16 22M48 56l-26-8" stroke="#0E3B2E" stroke-width="4"/><circle cx="70" cy="70" r="54" fill="none" stroke="#0E3B2E" stroke-opacity=".3" stroke-width="2"/></svg>`,
  pizarra: `<svg viewBox="0 0 150 120" aria-hidden="true"><rect x="8" y="8" width="134" height="92" rx="3" fill="#13503e" stroke="#f5f5f0" stroke-opacity=".8" stroke-width="3"/><path d="M75 8v92M8 54h134" stroke="#f5f5f0" stroke-opacity=".45" stroke-width="2"/><circle cx="75" cy="54" r="14" fill="none" stroke="#f5f5f0" stroke-opacity=".45" stroke-width="2"/>
   <g stroke="#F2C230" stroke-width="4" stroke-linecap="round"><path d="M30 30l8 8M38 30l-8 8M104 70l8 8M112 70l-8 8"/></g><g fill="#f5f5f0"><circle cx="40" cy="74" r="6"/><circle cx="58" cy="34" r="6"/><circle cx="96" cy="40" r="6"/></g><path d="M44 70 Q70 50 90 44" fill="none" stroke="#f5f5f0" stroke-width="2.5" stroke-dasharray="5 5"/><path d="M60 112h30" stroke="#f5f5f0" stroke-opacity=".6" stroke-width="5"/></svg>`,
  calendario: `<svg viewBox="0 0 140 130" aria-hidden="true"><rect x="14" y="20" width="112" height="100" rx="3" fill="#f5f5f0" fill-opacity=".9"/><rect x="14" y="20" width="112" height="24" fill="#F2C230"/><g fill="#0E3B2E" fill-opacity=".55">${[0, 1, 2, 3, 4].map(c => [0, 1, 2].map(r => `<rect x="${24 + c * 20}" y="${54 + r * 20}" width="12" height="12"/>`).join('')).join('')}</g><path d="M40 12v18M100 12v18" stroke="#f5f5f0" stroke-width="6" stroke-linecap="round"/></svg>`,
  billetes: `<svg viewBox="0 0 150 110" aria-hidden="true"><rect x="18" y="26" width="118" height="62" rx="3" fill="#2f7d55" transform="rotate(-8 77 57)"/><rect x="12" y="34" width="118" height="62" rx="3" fill="#3f9a69" stroke="#f5f5f0" stroke-opacity=".5"/><circle cx="71" cy="65" r="16" fill="none" stroke="#f5f5f0" stroke-width="3"/><path d="M71 55v20M65 60c0-3 12-3 12 0s-12 4-12 8 12 4 12 0" fill="none" stroke="#f5f5f0" stroke-width="2.5"/></svg>`,
  diario: `<svg viewBox="0 0 150 120" aria-hidden="true"><rect x="22" y="12" width="110" height="96" rx="2" fill="#f5f5f0" fill-opacity=".92"/><rect x="32" y="22" width="90" height="12" fill="#0E3B2E"/><rect x="32" y="42" width="40" height="34" fill="#13503e"/><g fill="#0E3B2E" fill-opacity=".45"><rect x="78" y="42" width="44" height="5"/><rect x="78" y="52" width="44" height="5"/><rect x="78" y="62" width="34" height="5"/><rect x="32" y="84" width="90" height="5"/><rect x="32" y="94" width="70" height="5"/></g></svg>`,
  escudo: `<svg viewBox="0 0 120 140" aria-hidden="true"><path d="M60 8l44 16v38c0 32-20 56-44 70-24-14-44-38-44-70V24z" fill="#f5f5f0" fill-opacity=".9"/><path d="M60 20l32 12v30c0 24-14 42-32 54z" fill="#0E3B2E" fill-opacity=".7"/><path d="M42 66l12 12 24-26" fill="none" stroke="#F2C230" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  cantera: `<svg viewBox="0 0 150 120" aria-hidden="true"><path d="M75 102V58" stroke="#f5f5f0" stroke-width="6" stroke-linecap="round"/><path d="M75 70C52 70 40 54 40 34c22 0 35 14 35 36zM75 60c0-24 14-40 38-40 0 24-14 40-38 40z" fill="#58c48a"/><rect x="40" y="100" width="70" height="10" rx="2" fill="#f5f5f0" fill-opacity=".7"/></svg>`,
  mundo: '', ajustes: ''
};
ART.mundo = ART.red;
ART.ajustes = `<svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="20" fill="none" stroke="#f5f5f0" stroke-width="8"/><path d="M70 20v18M70 102v18M20 70h18M102 70h18M35 35l13 13M92 92l13 13M35 105l13-13M92 48l13-13" stroke="#f5f5f0" stroke-width="10" stroke-linecap="round"/><circle cx="70" cy="70" r="6" fill="#F2C230"/></svg>`;

/* ---------- estado: gemas, nivel (logros), notificaciones ---------- */
function gemas() { try { return window.MCGemas ? MCGemas.saldo() : 0 } catch (e) { return 0 } }
function nivel() { try { const l = window.MCDatos ? MCDatos.lista() : []; const g = l.filter(x => x.fecha).length; return { n: 1 + g, g, t: l.length || 1 } } catch (e) { return { n: 1, g: 0, t: 1 } } }
const KN = 'mc_fx_leidas';
function sinLeer() { const c = CAR(); if (!c) return 0; const n = (c.inbox || []).length; let v = {}; try { v = JSON.parse(localStorage.getItem(KN)) || {} } catch (e) { } const k = c.id || c.club; return Math.max(0, Math.min(9, n - (+v[k] || 0))) }
function leidas() { const c = CAR(); if (!c) return; let v = {}; try { v = JSON.parse(localStorage.getItem(KN)) || {} } catch (e) { } v[c.id || c.club] = (c.inbox || []).length; try { localStorage.setItem(KN, JSON.stringify(v)) } catch (e) { } }
function bandeja() { const c = CAR(); if (!c) { toast('Cargá o creá una partida'); return } leidas(); go('news'); pintarEstado() }

/* ---------- pestañas de la carrera ---------- */
const TABS = { dashboard: 'CENTRAL', squad: 'PLANTEL', market: 'FICHAJES', board: 'OFICINA', m12cal: 'TEMPORADA' };
const DE = { dashboard: 'dashboard', squad: 'squad', tactics: 'squad', player: 'squad', players: 'squad', advanced: 'squad', market: 'market', negos: 'market', board: 'board', news: 'board', more: 'board', backup: 'board', league: 'm12cal', world: 'm12cal', match: 'dashboard' };
const SUB = {
  market: [['market', 'Mercado'], ['negos', 'Negociaciones']],
  board: [['board', 'Finanzas'], ['news', 'Noticias'], ['more', 'Ajustes']]
};
const activa = () => (document.querySelector('.page.active') || {}).id || '';
function tabs() {
  const n = document.querySelector('nav.nav'); if (!n) return;
  for (const k in TABS) { const b = n.querySelector(`[data-go="${k}"]`); if (b) { b.setAttribute('data-fx', TABS[k]); if (b.tagName === 'A' && !b.__fx) { b.__fx = 1; b.addEventListener('click', e => { if (!CAR()) { e.stopImmediatePropagation(); MCInicio.sinCarrera() } }, true) } } }
  const id = activa(), t = DE[id]; n.querySelectorAll('[data-go]').forEach(b => b.classList.toggle('fx-on', b.getAttribute('data-go') === t));
  sub(id, t);
}
function ligaTab() { try { return (document.querySelector('#league .tabs button.active,#league [data-tab].active') || {}).dataset || {} } catch (e) { return {} } }
function sub(id, t) {
  const pg = $(id); document.querySelectorAll('#fxSub').forEach(x => { if (x.parentNode !== pg) x.remove() });
  const S = SUB[t]; if (!pg || !S || id === 'match') { const x = $('fxSub'); if (x) x.remove(); return }
  let el = $('fxSub'); if (!el) { el = document.createElement('div'); el.id = 'fxSub'; pg.insertBefore(el, pg.firstChild) }
  let on = id; if (t === 'm12cal' && id === 'league') { on = (window.MC12 && MC12._lgTab) || ligaTab().tab || 'cal' }
  el.innerHTML = S.map(([k, l]) => `<button class="${k === on || (on === 'calendar' && k === 'cal') ? 'on' : ''}" onclick="FX.subir('${k}')">${l}</button>`).join('');
}
function subir(k) { if (k === 'cal') return MC12.leagueTab('calendar'); if (k === 'table' || k === 'cup') return MC12.leagueTab(k); go(k) }

/* ---------- barra de arriba: notificaciones ---------- */
function pintarEstado() {
  const h = document.querySelector('body>header'); if (h && !$('fxNot')) { const b = document.createElement('button'); b.id = 'fxNot'; b.className = 'x-chip'; b.type = 'button'; b.setAttribute('aria-label', 'Bandeja de entrada'); b.onclick = bandeja; h.appendChild(b) }
  const b = $('fxNot'); if (b) { const n = sinLeer(); b.innerHTML = IC.campana + (n ? `<span class="fx-glob">${n}</span>` : ''); b.style.position = 'relative' }
}

/* ---------- barra de ayuda ---------- */
let hist = [];
function ayuda() {
  if ($('fxHelp')) return; const el = document.createElement('div'); el.id = 'fxHelp';
  el.innerHTML = `<div class="in"><button class="vo" onclick="FX.volver()"><span class="fx-key">B</span>Volver</button><button class="gu" onclick="FX.guardar()"><span class="fx-key">X</span>Guardar</button><button class="ba" onclick="FX.bandeja()"><span class="fx-key">Y</span>Bandeja de entrada</button><span class="sp"></span><span class="vr">MODO CARRERA</span></div>`;
  document.body.appendChild(el);
}
function volver() {
  const panel = document.querySelector('.ebPan,#mcCta,#mcTor,#mcOn,#miPanel'); if (panel) { try { MCCuenta.cerrar() } catch (e) { } try { MCTitulos.cerrar() } catch (e) { } return }
  hist.pop(); const p = hist.pop(); go(p && (CAR() || ['home', 'newcareer', 'saves', 'more', 'players', 'backup'].includes(p)) ? p : 'home') }
function guardar() { const c = CAR(); if (!c) { toast('No hay una partida abierta para guardar'); return } try { save(); toast('Partida guardada') } catch (e) { toast('No se pudo guardar') } }

/* ---------- CENTRAL ---------- */
const DIA = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'], MES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
function proximo() {
  const c = CAR(); if (!c || !window.MC12) return null; let ev = [];
  try { ev = (MC12.calEvents ? MC12.calEvents(c) : []) || [] } catch (e) { ev = [] }
  ev = ev.filter(e => e && e.d).sort((a, b) => a.d - b.d); const nx = ev.find(e => !e.played);
  let cur = null; try { cur = MC12.current && MC12.current() } catch (e) { }
  return { ev, nx, cur };
}
function ventana(c) { return true }
function dias(P, c) {
  /* hoy, entrenamiento, mercado, entrenamiento, PARTIDO (el próximo de verdad) y descanso */
  const base = P && P.nx ? new Date(P.nx.d) : new Date(c.season, 7, 1); const d0 = new Date(base); d0.setDate(d0.getDate() - 3);
  const T = ['e', 'm', 'e', 'p', 'd'], out = [];
  for (let i = 0; i < 5; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i); out.push({ d, tipo: T[i], par: i === 3 && P ? P.nx : null }) }
  return out;
}
function seguir(c) {
  /* el mejor jugador joven (hasta 27 años) de los demás clubes de tu liga: sale de los planteles de la partida */
  let best = null;
  try { const li = MC12.leagueInfo(); const teams = ((li && li.L && li.L.teams) || []).filter(t => t !== c.club);
    teams.forEach(t => (window.rosterFor ? rosterFor(t) : []).forEach(r => { if (r && r[2] && (+r[3] || 30) <= 27 && (!best || r[2] > best.p.rating)) best = { p: { name: r[0], pos: r[1], rating: r[2], age: r[3] }, club: t } })) } catch (e) { }
  return best;
}
function mercadoTop(c) { const tr = (c.transferHistory || []).slice(-3).reverse(); return tr }
function hub() {
  const pg = $('dashboard'), c = CAR(); if (!pg || !c) return;
  let el = $('fxHub'); if (!el) { el = document.createElement('div'); el.id = 'fxHub'; pg.appendChild(el) }
  const P = proximo(), D = dias(P, c), msg = (c.inbox || [])[0], nl = sinLeer();
  const ev = { p: IC.pelota, e: IC.cono, m: IC.canje, d: IC.descanso };
  const evT = { p: 'Partido', e: 'Entrenamiento', m: 'Mercado', d: 'Descanso' };
  const li = (() => { try { return MC12.leagueInfo() } catch (e) { return null } })();
  /* tabla: tu equipo con 3 arriba y 3 abajo */
  let filas = ''; try { const T = li && li.t;
    if (T && T.length) { const ui = Math.max(0, li.pos); const a = Math.max(0, Math.min(T.length - 7, ui - 3));
      filas = T.slice(a, a + 7).map((r, i) => `<tr class="${r.name === c.club ? 'yo' : ''}"><td class="n">${a + i + 1}</td><td class="c"><span class="cl">${badge(r.name, 18)}<span>${esc(r.name)}</span></span></td><td>${r.pj}</td><td><b>${r.pts}</b></td></tr>`).join('') } } catch (e) { filas = '' }
  if (!filas) { const tb = document.querySelector('#m12DashTable table'); if (tb) filas = [...tb.querySelectorAll('tr')].slice(1, 8).map(tr => { const td = tr.querySelectorAll('td'); return `<tr class="${tr.classList.contains('you') ? 'yo' : ''}"><td class="n">${td[0] ? td[0].textContent : ''}</td><td class="c"><span class="cl">${td[1] ? td[1].innerHTML : ''}</span></td><td>${td[2] ? td[2].textContent : ''}</td><td><b>${td[4] ? td[4].textContent : ''}</b></td></tr>` }).join('') }
  const S = seguir(c); let ojo;
  if (S) { const p = S.p; ojo = `<div class="fx-panel fx-tile ojo" onclick="FX.verJugador('${esc(String(p.name).replace(/'/g, ''))}')" role="button" tabindex="0"><div class="fx-tx"><span class="fx-mini">Para seguir de cerca</span><h2 class="fx-h2" style="margin-top:6px">${esc(p.name)} – ${esc(S.club)}</h2></div>
     <div class="fx-art">${figura(p.name, S.club, p.num || '')}</div><div class="sts"><div><b>${p.rating}</b><small>Media</small></div><div><b>${esc(p.pos || '')}</b><small>Posición</small></div><div><b>${p.age || '—'}</b><small>Edad</small></div></div>
     <div class="dt">${esc(diaLargo(P && P.nx ? P.nx.d : new Date(c.season, 7, 1)))}</div><div class="fx-dots"><i class="on"></i><i></i><i></i><i></i><i></i></div></div>` }
  else ojo = `<div class="fx-panel fx-tile ojo" onclick="go('market')" role="button" tabindex="0"><div class="fx-tx"><span class="fx-mini">Para seguir de cerca</span><h2 class="fx-h2" style="margin-top:6px">Mercado de pases</h2><p class="fx-sub">Buscá jugadores para reforzar el plantel.</p></div><div class="fx-art">${camiseta(c.club, { num: 10 })}</div></div>`;
  const tr = mercadoTop(c), nNuevos = (c.transferHistory || []).length;
  let news = []; try { news = (MC12.news ? MC12.news() : []).slice(0, 3) } catch (e) { news = [] }
  if (!news.length) news = (c.inbox || []).slice(0, 3).map(t => ({ title: t }));
  const mesTxt = (() => { const d = D[0].d; return MES[d.getMonth()] + ' ' + d.getFullYear() })();
  el.innerHTML = `
  <div class="fx-panel mail" onclick="FX.bandeja()" role="button" tabindex="0">${IC.mail}<div class="t"><b>${esc(c.club)} · Bandeja de entrada${nl ? ` (${nl})` : ''}</b><small>${esc(String(msg || 'Sin mensajes nuevos').replace(/^[^\wÁÉÍÓÚáéíóúÑñ¡¿]+/, ''))}</small></div><span class="ler"><span class="fx-key">Y</span>Leer</span></div>
  <button class="fx-panel av" onclick="FX.avanzar()"><div class="hd"><span class="fx-key">A</span><b>Avanzar</b><span>${mesTxt}</span></div>
   <div class="dias">${D.map(x => `<div class="dia" title="${evT[x.tipo]}${x.par ? ' · ' + esc(x.par.comp || '') : ''}"><b>${DIA[x.d.getDay()]}</b><small>${x.d.getDate()}</small><span class="ev ${x.tipo === 'p' ? 'p' : ''}">${ev[x.tipo]}</span></div>`).join('')}</div></button>
  ${ojo}
  <div class="fx-panel red" onclick="go('market')" role="button" tabindex="0"><h2 class="fx-h2">Red mundial de fichajes</h2>
   <svg class="mapa" viewBox="0 0 200 110" aria-hidden="true">${mapa()}</svg>
   <div class="cnt"><span><i></i>${nNuevos} Movimientos</span><span><i class="b"></i>${(c.negos || c.offers || []).length || 0} Ofertas</span></div>
   <div class="lst">${tr.length ? tr.map(t => `<div class="jr"><span class="ph">${figura(t.name || t.player, t.to || c.club)}</span><div><b>${esc(t.name || t.player || '')}</b><small><i></i>${esc(t.pos || '')} ${esc(t.from ? '· ' + t.from : '')}</small></div></div>`).join('')
     : `<p class="fx-sub" style="max-width:60%">El mercado ${ventana(c) ? 'está abierto' : 'abre en el próximo libro de pases'}. Tus ojeadores siguen a los mejores jugadores de cada liga.</p>`}</div></div>
  <div class="fx-panel not"><h2 class="fx-h2">Noticias</h2><div style="margin-top:8px">${news.map(n => `<div class="it" onclick="go('news')">${esc(String(n.title || n.tit || '').replace(/^[^\wÁÉÍÓÚáéíóúÑñ¡¿]+/, ''))}</div>`).join('')}</div></div>
  <div class="fx-panel tab" onclick="MC12.leagueTab('table')" role="button" tabindex="0"><h2 class="fx-h2">Tablas</h2><table class="fx-tbl"><tr><th class="n"></th><th class="c"></th><th>PJ</th><th>PTS</th></tr>${filas}</table><div class="fx-dots"><i class="on"></i><i></i><i></i></div></div>
  <div class="q">
   <button class="fx-panel fx-tile" onclick="go('tactics')"><div class="fx-tx"><h2>Tácticas</h2><p>Formación y plan de juego</p></div><div class="fx-art">${ART.pizarra}</div></button>
   <button class="fx-panel fx-tile" onclick="MC12.leagueTab('calendar')"><div class="fx-tx"><h2>Calendario</h2><p>Partidos y resultados</p></div><div class="fx-art">${ART.calendario}</div></button>
   <button class="fx-panel fx-tile" onclick="go('board')"><div class="fx-tx"><h2>Finanzas</h2><p>${esc(window.mcMoney ? mcMoney(c.budget) : '$' + c.budget + 'M')} · Directiva ${+c.board || 0}%</p></div><div class="fx-art">${ART.billetes}</div></button>
   <button class="fx-panel fx-tile" onclick="go('advanced')"><div class="fx-tx"><h2>Academia</h2><p>Juveniles y cantera</p></div><div class="fx-art">${ART.cantera}</div></button>
  </div>`;
  el.querySelectorAll('.fx-tile h2').forEach(h => h.classList.add('fx-h2'));
}
function diaLargo(d) { try { const s = d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); return s.charAt(0).toUpperCase() + s.slice(1) } catch (e) { return '' } }
/* mapa del mundo simplificado: puntos (sin texto) */
function mapa() {
  const R = ['....######.......########...', '..##########....###########.', '..#########....#############', '...#######.....############.', '....####........##########..', '.....###.........######.....', '.....####........####....##.', '......###.........##.....###', '.......##................##.', '.......#....................'];
  let s = ''; R.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '#') s += `<circle class="pt" cx="${8 + x * 6.8}" cy="${8 + y * 10}" r="2.2"/>` })); return s }
function avanzar() { try { if (window.MC12 && MC12.current && !MC12.current()) { toast('No hay partidos pendientes esta temporada'); return } openMatch() } catch (e) { try { openMatch() } catch (e2) { } } }
function verJugador(n) { try { if (window.mcFichaJugador && mcFichaJugador(n)) return } catch (e) { } go('market') }

/* ---------- enganches ---------- */
/* ---------- CSS por área y fondo («Estadio de noche») ----------
   El inicio abre solo con css/fifa.css. Lo de cada área está en css/en/<área>.css y se pide con FX.css('<área>'):
   agrega la hoja una sola vez, con data-tema="fijo" y la misma versión que css/fifa.css, siempre en el mismo orden
   (después de css/fifa.css y antes de css/movimiento.css), así no cambia qué regla gana según por dónde se entró. */
const AREAS = ['carrera', 'central', 'plantel', 'partido', 'noticias', 'fichajes', 'oficina', 'temporada', 'nuevacarrera', 'torneos', 'cuenta', 'federacion'];
const DE_CARRERA = AREAS.slice(0, 8);
function css(area) {
  area = String(area || '').toLowerCase(); if (!/^[a-z0-9-]+$/.test(area) || area === 'inicio') return null;   /* el inicio va en css/fifa.css */
  let l = document.getElementById('en-css-' + area); if (l) return l;
  const base = document.querySelector('link[href*="css/fifa.css"]'), v = base ? (base.getAttribute('href').split('?')[1] || '') : '';
  l = document.createElement('link'); l.id = 'en-css-' + area; l.rel = 'stylesheet'; l.setAttribute('data-tema', 'fijo'); l.href = 'css/en/' + area + '.css' + (v ? '?' + v : '');
  let ant = base; const n = AREAS.indexOf(area);
  AREAS.forEach((a, i) => { if (n < 0 || i < n) { const x = document.getElementById('en-css-' + a); if (x) ant = x } });
  if (ant && ant.parentNode) ant.parentNode.insertBefore(l, ant.nextSibling); else document.head.appendChild(l);
  return l;
}
/* al salir del inicio entra todo lo de la carrera de una vez (lo común de la carrera + sus 7 áreas) */
function cssCarrera() { DE_CARRERA.forEach(css) }
/* con el juego ya a la vista y quieto se adelantan todas las hojas, de a una, para que entrar a un área no espere a la red */
function cssReposo() {
  const cola = AREAS.slice(), ocio = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 4000 }) : f => setTimeout(f, 600);
  const paso = () => { let a; while ((a = cola.shift()) && document.getElementById('en-css-' + a)); if (!a) return; css(a); setTimeout(() => ocio(paso), 250) };
  const visto = () => { if (document.documentElement.classList.contains('mc-cargando')) return setTimeout(visto, 500); setTimeout(() => ocio(paso), 5000) };
  if (document.readyState === 'complete') visto(); else window.addEventListener('load', visto, { once: true });
}
/* fondo de la pantalla: FX.fondo('previa' | 'victoria' | 'derrota') cambia la foto de body.fx::before; FX.fondo() vuelve al general */
function fondo(nombre) {
  const b = document.body; if (!b) return;
  if (nombre === 'previa' || nombre === 'victoria' || nombre === 'derrota') b.setAttribute('data-en-fondo', nombre); else b.removeAttribute('data-en-fondo');
}
function despues(id) {
  if (id && id !== 'home') cssCarrera();
  if (id === 'newcareer') css('nuevacarrera');
  if (id !== 'match' && document.body.hasAttribute('data-en-fondo')) fondo();   /* los fondos especiales son del partido: al salir vuelve el general */
  try { if (!hist.length || hist[hist.length - 1] !== id) hist.push(id); if (hist.length > 30) hist.shift() } catch (e) { }
  document.body.classList.toggle('fx-sinbarra', !CAR() && id !== 'home');
  try { tabs() } catch (e) { console.warn('FX tabs', e) }
  try { pintarEstado() } catch (e) { }
  if (id === 'dashboard') try { hub() } catch (e) { console.warn('FX hub', e) }
}
const oGo = window.go;
if (typeof oGo === 'function' && !oGo.__fx) { const w = function (id) { const r = oGo.apply(this, arguments); try { despues(activa() || id) } catch (e) { } return r }; w.__fx = 1; window.go = w }
if (window.MC12 && MC12.leagueTab && !MC12.leagueTab.__fx) { const o = MC12.leagueTab; MC12.leagueTab = function (t) { MC12._lgTab = t === 'calendar' ? 'cal' : t; const r = o.apply(this, arguments); try { tabs() } catch (e) { } return r }; MC12.leagueTab.__fx = 1 }

window.FX = { css, cssCarrera, fondo, IC, ART, camiseta, figura, cara, badge, esc, gemas, nivel, sinLeer, bandeja, leidas, volver, guardar, avanzar, verJugador, hub, tabs, subir, pintarEstado, diaLargo, proximo };
const listo = () => { ayuda(); try { despues(activa()) } catch (e) { } try { cssReposo() } catch (e) { } };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(listo, 0)); else setTimeout(listo, 0);
})();
