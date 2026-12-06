/* ===== MODO CARRERA 12.21 · ETAPA B · pantallas sobrias =====
   - Mis títulos (vitrina): títulos ganados en el modo carrera (todas las carreras guardadas en este dispositivo),
     en torneos personalizados y online (lo que devolvió el servidor la última vez que se abrieron las ligas).
   Solo lee datos que el juego ya guarda: no inventa títulos. */
(function () {
'use strict';
const LS = window.localStorage;
const J = (k, d) => { try { const v = JSON.parse(LS.getItem(k)); return v == null ? d : v } catch (e) { return d } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CAR = () => { try { return typeof career !== 'undefined' ? career : null } catch (e) { return null } };
const LGS = () => { try { return LEAGUES } catch (e) { return window.LEAGUES || {} } };
const lgName = c => (LGS()[c] && LGS()[c].nombre) || c;
const temp = s => s == null ? '' : `${s}/${String(+s + 1).slice(-2)}`;
const badge = (n, z) => { try { return window.clubBadge ? clubBadge(n, z) : '' } catch (e) { return '' } };
const L = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  atras: L('<path d="M15 5l-7 7 7 7"/>'), cerrar: L('<path d="M6 6l12 12M18 6L6 18"/>'),
  copa: L('<path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8.5 20h7M10 17h4"/>'),
  der: L('<path d="M9 6l6 6-6 6"/>'), abajo: L('<path d="M6 9l6 6 6-6"/>')
};
window.MCEB = window.MCEB || {}; MCEB.IC = IC; MCEB.L = L; MCEB.esc = esc; MCEB.temp = temp;

/* ================= MIS TÍTULOS ================= */
const CONT = { ucl: 'UEFA Champions League', uel: 'UEFA Europa League', uecl: 'UEFA Conference League', lib: 'Copa Libertadores', sud: 'Copa Sudamericana', acle: 'AFC Champions League Elite', acl2: 'AFC Champions League Two',
  aclc: 'AFC Challenge League', cafcl: 'CAF Champions League', cafcc: 'CAF Confederation Cup', ccc: 'CONCACAF Champions Cup', cacc: 'Concacaf Central American Cup', cacb: 'Concacaf Caribbean Cup', ofccl: 'OFC Champions League' };
function carreras() {
  const idx = J('mc_index_v7', []), out = [];
  (Array.isArray(idx) ? idx : []).forEach(m => { let c = null;
    try { const cur = CAR(); if (cur && m && cur.id === m.id) c = cur; else if (m) c = JSON.parse(LS.getItem('mc_career_v7_' + m.id)) } catch (e) { c = null }
    if (c && c.club) out.push(c) });
  const cur = CAR(); if (cur && cur.club && !out.some(x => x === cur || (x.id && x.id === cur.id))) out.push(cur);
  return out;
}
/* cada título: {grupo, comp, club, temporada} */
function titulos() {
  const T = [];
  carreras().forEach(c => {
    ((c.world && c.world.hist) || []).forEach(e => { const club = e.club || c.club, s = e.season;
      String(e.league || '').split(' · ').forEach(part => { const m = part.match(/^([^:]*):\s*(.*)$/); const nom = (m ? m[2] : part).trim(), tt = m ? m[1].trim() : '';
        if (nom && nom === club) T.push({ grupo: 'carrera', comp: lgName(e.country) + (tt ? ' · ' + tt : ''), club, temporada: s }) });
      Object.entries(e.cups || {}).forEach(([n, ch]) => { if (ch === club) T.push({ grupo: 'carrera', comp: n, club, temporada: s }) });
      Object.entries(e.cont || {}).forEach(([id, ch]) => { if (ch === club) T.push({ grupo: 'carrera', comp: CONT[id] || id.toUpperCase(), club, temporada: s }) });
    });
  });
  (J('mc_torneos_v1', { lista: [] }).lista || []).forEach(t => { if (t && t.club && t.estado && t.estado.campeon === t.club) T.push({ grupo: 'torneos', comp: t.nombre || 'Torneo', club: t.club, temporada: t.temporada || (t.creado ? new Date(t.creado).getFullYear() : null), anio: true }) });
  (J('mc_titulos_online_v1', []) || []).forEach(t => { if (t && t.comp && t.club) T.push({ grupo: 'online', comp: t.comp, club: t.club, temporada: t.temporada, txt: t.temporadaTxt }) });
  return T;
}
/* agrupa por copa + club: cantidad y temporadas */
function agrupar(T) { const M = new Map();
  T.forEach(t => { const k = t.grupo + '|' + t.comp + '|' + t.club; const o = M.get(k) || { grupo: t.grupo, comp: t.comp, club: t.club, temporadas: [] };
    o.temporadas.push(t.txt || (t.anio ? String(t.temporada || '') : temp(t.temporada))); M.set(k, o) });
  return [...M.values()].sort((a, b) => b.temporadas.length - a.temporadas.length || a.comp.localeCompare(b.comp)) }
const onlineServidor = () => +(J('mc_cuenta_online_v1', {}).titulos || 0);
function total() { return titulos().length }
function abrir() {
  cerrar(); const T = titulos(), G = agrupar(T);
  const n = g => T.filter(t => t.grupo === g).length, srv = onlineServidor();
  const nOn = Math.max(n('online'), srv);
  const sec = (g, titulo, vacio) => { const L2 = G.filter(x => x.grupo === g);
    return `<section class="sec"><h2>${titulo}</h2>${L2.length ? L2.map(x => `<div class="fila"><span class="cp">${IC.copa}</span><span class="tx"><b>${esc(x.comp)}</b><small>${badge(x.club, 16)}${esc(x.club)} · ${esc(x.temporadas.filter(Boolean).join(', ') || '—')}</small></span><span class="n">×${x.temporadas.length}</span></div>`).join('')
      : `<p class="vacio">${vacio}</p>`}</section>` };
  const el = document.createElement('div'); el.id = 'ebTit'; el.className = 'ebPan'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Mis títulos');
  el.innerHTML = `<div class="ebIn"><header class="ebHd"><button class="bk" onclick="MCTitulos.cerrar()" aria-label="Volver">${IC.atras}</button><h1>Mis títulos</h1><span></span></header>
   <div class="res"><div><b>${n('carrera')}</b><small>Carrera</small></div><div><b>${n('torneos')}</b><small>Torneos</small></div><div><b>${nOn}</b><small>Online</small></div></div>
   ${sec('carrera', 'Modo carrera', 'Todavía no ganaste títulos en el modo carrera. Se suman al terminar cada temporada.')}
   ${sec('torneos', 'Torneos personalizados', 'Ningún torneo ganado con tu equipo.')}
   ${sec('online', 'Online', srv && !n('online') ? `El servidor registra ${srv} ${srv === 1 ? 'título' : 'títulos'}. Abrí tus ligas online para ver el detalle.` : 'Todavía no ganaste títulos online.')}
  </div>`;
  document.body.appendChild(el); el.addEventListener('click', e => { if (e.target === el) cerrar() });
}
function cerrar() { const e = document.getElementById('ebTit'); if (e) e.remove() }
/* las ligas online guardan acá sus títulos cuando se abren (js/online/ligas.js) */
function guardarOnline(lista) { try { LS.setItem('mc_titulos_online_v1', JSON.stringify(lista.slice(0, 200))) } catch (e) { } }
window.MCTitulos = { titulos, agrupar, total, abrir, cerrar, guardarOnline };

/* ================= SEGUIMIENTO DE CAJA Y CONFIANZA (desde la 12.21) =================
   Cada vez que se guarda la carrera se anota cuánto subió o bajó la caja (ingresos / gastos de la temporada) y la
   confianza de la directiva después de cada fecha. Es lo que muestran el menú del club, Finanzas y Directiva.
   Las carreras de antes empiezan a anotar desde ahora (no se inventan temporadas pasadas). */
function seguir(c) {
  if (!c || !c.club) return; const s = c.season, b = +c.budget || 0;
  const F = c.ebFin = c.ebFin || { v: 1, t: {} };
  if (F.s === s && F.club === c.club && typeof F.ult === 'number') { const t = F.t[s] = F.t[s] || { ing: 0, gas: 0, ini: F.ult }; const d = Math.round((b - F.ult) * 100) / 100; if (d > 0) t.ing = Math.round((t.ing + d) * 100) / 100; else if (d < 0) t.gas = Math.round((t.gas - d) * 100) / 100; t.fin = b }
  else { F.t[s] = F.t[s] || { ing: 0, gas: 0, ini: b, fin: b } }
  F.s = s; F.ult = b; F.club = c.club;
  const ks = Object.keys(F.t).map(Number).sort((a, b2) => a - b2); while (ks.length > 30) delete F.t[ks.shift()];
  const D = c.ebDir = c.ebDir || {}; const L = D[s] = D[s] || []; const r = c.round || 0;
  if (!L.length || L[L.length - 1][0] !== r) L.push([r, +c.board || 0]); else L[L.length - 1][1] = +c.board || 0;
  const kd = Object.keys(D).map(Number).sort((a, b2) => a - b2); while (kd.length > 30) delete D[kd.shift()];
}
/* carrera nueva: se empieza a anotar con el presupuesto ya asignado */
(function () { const o = window.createCareer; if (typeof o !== 'function' || o.__eb) return; const w = function () { const r = o.apply(this, arguments); try { const c = CAR(); if (c) { c.ebFin = null; c.ebDir = null; seguir(c); if (window.save) save() } } catch (e) { } return r }; w.__eb = 1; window.createCareer = w })();
(function () { const o = window.save; if (typeof o !== 'function' || o.__eb) return; const w = function () { try { seguir(CAR()) } catch (e) { console.warn('EB seguir', e) } return o.apply(this, arguments) }; w.__eb = 1; window.save = w })();

/* ================= MENÚ DEL CLUB (tocar el club arriba) ================= */
const money = v => { try { return window.mcMoney ? mcMoney(v) : '$' + v + 'M' } catch (e) { return '$' + v + 'M' } };
const masa = c => (c.players || []).reduce((a, p) => a + (+p.wage || 0), 0);
/* margen salarial: el mismo que usa la negociación (wageBudget o, si no hay, el 18 % de la caja) */
const margen = c => +c.wageBudget > 0 ? [+c.wageBudget, false] : [Math.max(5, (+c.budget || 0) * .18), true];
const presSueldos = c => { const [mg, est] = margen(c); return [masa(c) + mg, est] };
const plata = v => { const r = Math.round(Math.abs(v) * 10) / 10; return r === 0 ? money(0).replace(/\s*mil$/, '').replace(/0[.,]?0*/, '0') : (v < 0 ? '−' : '') + money(r) };
const nivel = b => b >= 70 ? 'Alta' : b >= 45 ? 'Media' : 'Baja';
function posicion(c) { try { const L = c.league; if (!L || !window.mcTable) return null; const t = mcTable(L); const i = t.findIndex(r => r.name === c.club); return i >= 0 ? [i + 1, t.length] : null } catch (e) { return null } }
/* puesto esperado: el club ordenado por la media de sus 16 mejores jugadores entre los de su liga */
function esperado(c) {
  try { const L = c.league; const teams = (L && L.teams) || []; if (!teams.length) return null; let db = []; try { db = mcDB().list } catch (e) { }
    const por = new Map(); db.forEach(p => { if (teams.includes(p.club)) { const a = por.get(p.club) || []; a.push(+p.rating || 0); por.set(p.club, a) } });
    por.set(c.club, (c.players || []).map(p => +p.rating || 0));
    const media = a => { const x = a.slice().sort((m, n) => n - m).slice(0, 16); return x.length ? x.reduce((m, n) => m + n, 0) / x.length : 0 };
    const orden = teams.map(t => [t, media(por.get(t) || [])]).sort((a, b) => b[1] - a[1]); const i = orden.findIndex(x => x[0] === c.club); return i >= 0 ? i + 1 : null } catch (e) { return null } }
function objetivos(c) {
  const O = [], e = esperado(c), pos = posicion(c), n = pos ? pos[1] : 20;
  if (e) { const meta = e <= 2 ? 1 : Math.min(n, e + 2); const txt = meta === 1 ? 'Pelear el título' : meta <= 4 ? `Terminar entre los ${meta} primeros` : meta >= n - 3 ? 'Evitar el descenso' : `Terminar entre los ${meta} primeros`;
    const lim = meta >= n - 3 ? n - 3 : meta; let est = 'Sin empezar'; if (pos && (c.round || 0) > 0) est = pos[0] <= lim ? 'En camino' : pos[0] <= lim + 3 ? 'Ajustado' : 'En riesgo';
    O.push([txt, pos && c.round ? `Hoy: ${pos[0]}º de ${pos[1]}` : 'La liga no empezó', est]) }
  const [ps] = presSueldos(c), m = masa(c); O.push(['No pasar el presupuesto de sueldos', `Masa salarial ${plata(m)} de ${plata(ps)}`, m <= ps ? 'En camino' : 'En riesgo']);
  O.push(['Terminar la temporada con caja positiva', `Caja: ${money(c.budget)}`, (+c.budget || 0) >= 0 ? 'En camino' : 'En riesgo']);
  return O;
}
function menuClub(ancla) {
  const c = CAR(); if (!c) return false; cerrarMenu();
  const r = ancla.getBoundingClientRect(); const m = document.createElement('div'); m.id = 'ebClubMenu'; m.setAttribute('role', 'menu');
  m.style.top = Math.round(r.bottom + 8) + 'px'; m.style.left = Math.max(8, Math.round(r.left)) + 'px';
  const pos = posicion(c);
  m.innerHTML = `<div class="mh">${badge(c.club, 34)}<div><b>${esc(c.club)}</b><small>${esc(c.country)} · ${esc(c.manager || 'DT')}</small></div></div>
   <button role="menuitem" class="mi" data-k="dir" onclick="MCClub.directiva()"><span class="t"><b>Confianza de la directiva</b><small>${nivel(c.board)} · ${pos && c.round ? pos[0] + 'º en la liga' : 'Objetivos e historial'}</small></span><span class="v">${c.board}%</span>${IC.der}</button>
   <button role="menuitem" class="mi" data-k="fin" onclick="MCClub.finanzas()"><span class="t"><b>Finanzas</b><small>Ingresos, gastos y presupuestos</small></span><span class="v">${money(c.budget)}</span>${IC.der}</button>
   ${window.MCCantera ? `<button role="menuitem" class="mi" data-k="can" onclick="MCClub.cerrarMenu();MCCantera.abrir()"><span class="t"><b>Reserva y juveniles</b><small>Reserva, cantera y cedidos</small></span><span class="v">${(c.academyPlayers || []).length + (c.reserva || []).length}</span>${IC.der}</button>` : ''}
   ${window.MCInter ? `<button role="menuitem" class="mi" data-k="int" onclick="MCClub.cerrarMenu();MCInter.abrir()"><span class="t"><b>Internacional</b><small>${c.sel && c.sel.nat ? 'Seleccionador de ' + esc(c.sel.nat) : 'Selecciones y torneos'}</small></span>${IC.der}</button>` : ''}
   <button role="menuitem" class="mi sec" onclick="MCClub.cerrarMenu();go('dashboard')"><span class="t"><b>Ir a Mi Carrera</b></span>${IC.der}</button>`;
  document.body.appendChild(m);
  const w = m.getBoundingClientRect(); if (w.right > innerWidth - 8) m.style.left = Math.max(8, innerWidth - 8 - w.width) + 'px';
  setTimeout(() => document.addEventListener('click', fuera, true), 0); return true;
}
function fuera(e) { const m = document.getElementById('ebClubMenu'); if (m && !m.contains(e.target)) { cerrarMenu(); if (e.target.closest && e.target.closest('header .x-club')) e.stopPropagation() } }
function cerrarMenu() { const m = document.getElementById('ebClubMenu'); if (m) m.remove(); document.removeEventListener('click', fuera, true) }
function panel(id, titulo, html) { cerrarMenu(); cerrarPanel(); const el = document.createElement('div'); el.id = id; el.className = 'ebPan ebClubP'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', titulo);
  el.innerHTML = `<div class="ebIn"><header class="ebHd"><button class="bk" onclick="MCClub.cerrar()" aria-label="Volver">${IC.atras}</button><h1>${esc(titulo)}</h1><span></span></header>${html}</div>`; document.body.appendChild(el); return el }
function cerrarPanel() { document.querySelectorAll('.ebClubP').forEach(e => e.remove()) }
/* gráfico simple de líneas (confianza por fecha) */
function linea(pts, alto) { if (pts.length < 2) return ''; const W = 320, H = alto || 90, xs = pts.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs) || 1;
  const X = x => 8 + (x - x0) / Math.max(1, x1 - x0) * (W - 16), Y = v => H - 8 - v / 100 * (H - 16);
  return `<svg class="eb-ln" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Confianza por fecha"><line x1="8" x2="${W - 8}" y1="${Y(50)}" y2="${Y(50)}" class="g"/><polyline points="${pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}" class="l"/></svg>` }
function directiva() {
  const c = CAR(); if (!c) return; seguir(c);
  const O = objetivos(c), D = c.ebDir || {}, ks = Object.keys(D).map(Number).sort((a, b) => b - a);
  const cls = e => e === 'En camino' ? 'ok' : e === 'En riesgo' ? 'bad' : e === 'Ajustado' ? 'mid' : '';
  panel('ebDir', 'Confianza de la directiva', `
   <div class="ebCard conf"><div class="cn"><b>${c.board}%</b><small>Confianza ${nivel(c.board).toLowerCase()}</small></div><div class="br"><i style="width:${Math.max(0, Math.min(100, c.board))}%"></i></div>
    <p>${c.board >= 70 ? 'La directiva respalda el proyecto.' : c.board >= 45 ? 'La directiva sigue de cerca los resultados.' : 'La directiva exige una reacción.'}</p></div>
   <h2>Objetivos de la temporada ${temp(c.season)}</h2>
   <div class="lista">${O.map(o => `<div class="obj"><div><b>${esc(o[0])}</b><small>${esc(o[1])}</small></div><span class="est ${cls(o[2])}">${esc(o[2])}</span></div>`).join('')}</div>
   <h2>Historial</h2>
   ${ks.length ? ks.map(s => { const L = D[s] || [], fin = L.length ? L[L.length - 1][1] : c.board; return `<div class="ebCard hist"><div class="hh"><b>${temp(s)}</b><span>${s === c.season ? 'En curso · ' : ''}${fin}%</span></div>${linea(L)}${L.length < 2 ? '<small class="nota">Se completa fecha a fecha.</small>' : ''}</div>` }).join('') : '<p class="vacio">El historial se completa fecha a fecha.</p>'}
  `);
}
function finanzas() {
  const c = CAR(); if (!c) return; seguir(c);
  const F = c.ebFin || { t: {} }, ks = Object.keys(F.t).map(Number).sort((a, b) => a - b), t = F.t[c.season] || { ing: 0, gas: 0 };
  const [ps, est] = presSueldos(c), m = masa(c), r1 = v => Math.round(v * 10) / 10;
  const mx = Math.max(1, ...ks.map(k => Math.max(F.t[k].ing || 0, F.t[k].gas || 0)));
  const barras = ks.map(k => { const x = F.t[k]; return `<div class="bc"><div class="bb"><i class="in" style="height:${Math.round((x.ing || 0) / mx * 100)}%" title="Ingresos ${money(r1(x.ing || 0))}"></i><i class="ga" style="height:${Math.round((x.gas || 0) / mx * 100)}%" title="Gastos ${money(r1(x.gas || 0))}"></i></div><small>${temp(k)}</small></div>` }).join('');
  panel('ebFin', 'Finanzas', `
   <div class="kpi"><div><small>Presupuesto de fichajes</small><b>${money(c.budget)}</b></div><div><small>Presupuesto de sueldos${est ? ' (estimado)' : ''}</small><b>${plata(ps)}</b></div>
    <div><small>Masa salarial</small><b>${plata(m)}</b></div><div><small>Margen salarial</small><b class="${ps - m >= 0 ? '' : 'neg'}">${plata(ps - m)}</b></div></div>
   <h2>Temporada ${temp(c.season)}</h2>
   <div class="kpi dos"><div><small>Ingresos</small><b class="pos">+${plata(t.ing || 0)}</b></div><div><small>Gastos</small><b class="neg">−${plata(t.gas || 0)}</b></div></div>
   <h2>Por temporada</h2>
   <div class="ebCard graf">${ks.length ? `<div class="bars">${barras}</div><div class="ley"><span><i class="in"></i>Ingresos</span><span><i class="ga"></i>Gastos</span></div>` : '<p class="nota">Se completa a medida que se juega.</p>'}
    <p class="nota">Movimientos de caja anotados desde la versión 12.21.</p></div>
   <button class="ebBtn" onclick="MCClub.cerrar();go('board')">Ver detalle e infraestructura</button>
  `);
}
/* el club de arriba abre el menú (sin carrera sigue yendo a crear una) */
document.addEventListener('click', e => { const ch = e.target.closest && e.target.closest('header .x-club'); if (!ch || !CAR()) return;
  e.stopPropagation(); e.preventDefault(); if (document.getElementById('ebClubMenu')) cerrarMenu(); else menuClub(ch) }, true);
window.MCClub = { menu: () => { const ch = document.querySelector('header .x-club'); return ch ? menuClub(ch) : false }, cerrarMenu, directiva, finanzas, cerrar: cerrarPanel, objetivos, seguir };

/* ================= TEMPORADAS PASADAS =================
   Al cerrar cada temporada se guarda, junto al historial que ya existía (career.world.hist), lo que faltaba para
   mostrarla después: goleadores y asistidores de la liga y, de cada copa, el campeón, el finalista y las tablas
   de grupos / fase liga. Las temporadas de carreras anteriores a la 12.21 muestran lo que ya tenían
   (tabla final de la liga, campeones de copas y torneos internacionales y el goleador). */
const W = () => { const c = CAR(); return c && c.world ? c.world : null };
function archivar(c) {
  const w = c && c.world; if (!w || !w.hist) return; const s = c.season, e = w.hist.find(h => h && h.season === s); if (!e) return;
  const B = (w.stats && w.stats[s] && w.stats[s].liga) || { g: {}, a: {} };
  const top = (o, n) => Object.entries(o || {}).sort((a, b) => (b[1][1] || 0) - (a[1][1] || 0)).slice(0, n).map(x => [x[0], x[1][0], x[1][1]]);
  /* tablas solo de las competiciones que jugó tu club (si no, la partida crece mucho por temporada) */
  const juega = cp => (cp.stages || []).some(st => (st.groups || []).some(g => (g || []).includes(c.club)) || (st.ties || []).some(t => t && (t.a === c.club || t.b === c.club)) || (st.teams || []).includes(c.club));
  const comps = ((w.comps && w.comps.list) || []).map(cp => { let runner = null, final = null; const mia = juega(cp);
    try { const st = cp.stages[cp.stages.length - 1]; if (st && st.type === 'ko' && st.ties && st.ties.length === 1) { const t = st.ties[0]; runner = t.w === t.a ? t.b : t.a; final = (t.legs || []).filter(l => Array.isArray(l) && l[2] != null).map(l => [l[0], l[1], l[2], l[3], l[4] || null]) } } catch (x) { }
    const tablas = []; if (mia) try { (cp.stages || []).filter(st => st.type === 'grp').forEach(st => (st.groups || []).forEach((g, gi) => { const t = window.mcGrpTable ? mcGrpTable(st, gi) : []; tablas.push({ n: st.swiss ? (st.name || 'Fase liga') : 'Grupo ' + String.fromCharCode(65 + gi), t: t.map(r => [r.name, r.pts, r.pj, r.gf, r.gc]) }) })) } catch (x) { }
    return mia ? { id: cp.id, name: cp.name, kind: cp.kind, champ: cp.champ || null, runner, final, tablas, mia: 1 } : { id: cp.id, name: cp.name, kind: cp.kind, champ: cp.champ || null, runner, final } });
  e.eb = { v: 1, gol: top(B.g, 10), asi: top(B.a, 10), comps };
  /* 12.22: lo de temporadas ya archivadas no se vuelve a leer -> fuera de la partida (que no crezca sin fin) */
  if (w.stats) Object.keys(w.stats).forEach(k => { if (+k < s) delete w.stats[k] });
  if (Array.isArray(c.inbox) && c.inbox.length > 250) c.inbox.length = 250;
}
(function () { const o = window.mcSeasonEnd; if (typeof o !== 'function' || o.__eb) return; const w = function (c) { const r = o.apply(this, arguments); try { archivar(c) } catch (x) { console.warn('EB archivo', x) } return r }; w.__eb = 1; window.mcSeasonEnd = w })();

let TS = { s: null, tab: 'liga' };
function filaT(r, i, club) { return `<tr class="${r[0] === club ? 'yo' : ''}"><td>${i + 1}</td><td class="cl">${badge(r[0], 18)}<span>${esc(r[0])}</span></td><td>${r[2] != null ? r[2] : ''}</td><td>${r[3] != null && r[4] != null ? (r[3] - r[4] > 0 ? '+' : '') + (r[3] - r[4]) : ''}</td><td><b>${r[1]}</b></td></tr>` }
const tabla = (rows, club) => `<div class="tw"><table class="ebT"><thead><tr><th>#</th><th class="cl">Equipo</th><th>PJ</th><th>DG</th><th>Pts</th></tr></thead><tbody>${rows.map((r, i) => filaT(r, i, club)).join('')}</tbody></table></div>`;
const campeon = (n, sub) => `<div class="ebCard camp">${badge(n, 40)}<div><small>${esc(sub || 'Campeón')}</small><b>${esc(n || '—')}</b></div></div>`;
function vistaTemporada(c, e) {
  const club = e.club || c.club, eb = e.eb || {};
  if (TS.tab === 'liga') {
    const champs = String(e.league || '').split(' · ').filter(Boolean);
    const gol = eb.gol && eb.gol.length ? eb.gol : (e.top && e.top.g ? [e.top.g] : []);
    return `${champs.map(x => { const m = x.match(/^([^:]*):\s*(.*)$/); return campeon(m ? m[2] : x, m ? 'Campeón · ' + m[1] : 'Campeón · ' + lgName(e.country)) }).join('')}
     ${e.pos ? `<p class="mio">${esc(club)} terminó ${e.pos}º</p>` : ''}
     <h2>Tabla final</h2>${e.table && e.table.length ? tabla(e.table, club) : '<p class="vacio">Sin tabla guardada.</p>'}
     <h2>Goleadores</h2>${gol.length ? `<div class="ebCard lst">${gol.map((g, i) => `<div class="gl"><span class="n">${i + 1}</span><span class="t"><b>${esc(g[0])}</b><small>${esc(g[1] || '')}</small></span><b>${g[2]}</b></div>`).join('')}</div>` : '<p class="vacio">Sin goleadores guardados.</p>'}
     ${eb.asi && eb.asi.length ? `<h2>Asistidores</h2><div class="ebCard lst">${eb.asi.slice(0, 5).map((g, i) => `<div class="gl"><span class="n">${i + 1}</span><span class="t"><b>${esc(g[0])}</b><small>${esc(g[1] || '')}</small></span><b>${g[2]}</b></div>`).join('')}</div>` : ''}`;
  }
  const kind = TS.tab === 'copa' ? 'cup' : 'cont';
  let L = (eb.comps || []).filter(x => x.kind === kind);
  if (!L.length) L = Object.entries(kind === 'cup' ? (e.cups || {}) : (e.cont || {})).map(([k, v]) => ({ name: kind === 'cup' ? k : (CONT[k] || k.toUpperCase()), champ: v, tablas: [] }));
  if (!L.length) return `<p class="vacio">${kind === 'cup' ? 'No hubo copas nacionales guardadas esa temporada.' : 'No hubo torneos internacionales guardados esa temporada.'}</p>`;
  const tarjeta = x => { const t = (x.tablas || []); const mio = t.filter(g => g.t.some(r => r[0] === club));
    return `<section class="cp"><h2>${esc(x.name)}</h2>${campeon(x.champ, 'Campeón')}${x.runner ? `<p class="mio">${x.final && x.final.length ? 'Final: ' + x.final.map(f => `${esc(f[0])} ${f[2]}-${f[3]} ${esc(f[1])}${f[4] ? ` (pen. ${f[4][0]}-${f[4][1]})` : ''}`).join(' · ') : `Finalista: ${esc(x.runner)}`}</p>` : ''}
     ${t.length ? `<details class="tb"><summary>Tablas (${t.length})</summary>${(mio.length ? mio.concat(t.filter(g => !mio.includes(g))) : t).map(g => `<h3>${esc(g.n)}</h3>${tabla(g.t, club)}`).join('')}</details>` : ''}</section>` };
  const esMia = x => x.mia || !(eb.comps && eb.comps.length) || x.champ === club || x.runner === club || (x.tablas || []).some(g => g.t.some(r => r[0] === club)) || (x.final || []).some(f => f[0] === club || f[1] === club);
  const mias = L.filter(esMia), otras = L.filter(x => !esMia(x));
  return (mias.length ? mias.map(tarjeta).join('') : '') + (otras.length ? `<details class="tb otras"${mias.length ? '' : ' open'}><summary>${mias.length ? 'Otras competiciones' : 'Competiciones'} (${otras.length})</summary><div class="ebCard lst">${otras.map(x => `<div class="gl otra"><span class="t"><small>${esc(x.name)}</small><b>${esc(x.champ || '—')}</b></span></div>`).join('')}</div></details>` : '');
}
function temporadas() {
  const c = CAR(); if (!c) return; const w = c.world || {}; const H = (w.hist || []).filter(h => h && h.season != null).sort((a, b) => b.season - a.season);
  if (TS.s == null || (TS.s !== c.season && !H.some(h => h.season === TS.s))) TS.s = H.length ? H[0].season : c.season;
  const opts = [[c.season, temp(c.season) + ' (en curso)']].concat(H.filter(h => h.season !== c.season).map(h => [h.season, temp(h.season)]));
  const e = H.find(h => h.season === TS.s);
  const cuerpo = TS.s === c.season && !e ? `<div class="ebCard curso"><p>La temporada ${temp(c.season)} está en curso.</p><div class="bt2"><button class="ebBtn" onclick="MCTemporadas.cerrar();MC12.lg('table')">Ver tabla</button><button class="ebBtn" onclick="MCTemporadas.cerrar();MC12.lg('cup')">Ver copas</button></div></div>${H.length ? '' : '<p class="vacio">Las temporadas terminadas aparecen acá con su tabla final, campeones y goleadores.</p>'}`
    : `<div class="tabs1" role="tablist">${[['liga', 'Liga'], ['copa', 'Copa'], ['int', 'Internacional']].map(t => `<button role="tab" class="${TS.tab === t[0] ? 'on' : ''}" aria-selected="${TS.tab === t[0]}" onclick="MCTemporadas.tab('${t[0]}')">${t[1]}</button>`).join('')}</div>${vistaTemporada(c, e)}`;
  const html = `<label class="selT"><span>Temporada</span><select id="ebTsel" onchange="MCTemporadas.ver(+this.value)">${opts.map(o => `<option value="${o[0]}"${o[0] === TS.s ? ' selected' : ''}>${o[1]}</option>`).join('')}</select>${IC.abajo}</label>${cuerpo}`;
  let el = document.getElementById('ebTemp');
  if (el) { el.querySelector('.ebBody').innerHTML = html; return }
  cerrarMenu(); el = document.createElement('div'); el.id = 'ebTemp'; el.className = 'ebPan'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Temporadas');
  el.innerHTML = `<div class="ebIn"><header class="ebHd"><button class="bk" onclick="MCTemporadas.cerrar()" aria-label="Volver">${IC.atras}</button><h1>Temporadas</h1><span></span></header><div class="ebBody">${html}</div></div>`;
  document.body.appendChild(el);
}
window.MCTemporadas = { abrir() { TS.s = null; TS.tab = 'liga'; temporadas() }, ver(s) { TS.s = s; temporadas() }, tab(t) { TS.tab = t; temporadas() }, cerrar() { const e = document.getElementById('ebTemp'); if (e) e.remove() }, archivar };

/* al salir de una pantalla se cierran los paneles y la ficha vuelve a Resumen */
(function () { const o = window.go; if (typeof o !== 'function' || o.__eb) return; const w = function (id) { try { cerrarMenu(); cerrarPanel(); MCTemporadas.cerrar(); MCTitulos.cerrar(); if (id !== 'player' && window.MC12) MC12._fiTab = 'res' } catch (e) { } return o.apply(this, arguments) }; w.__eb = 1; window.go = w })();
})();
