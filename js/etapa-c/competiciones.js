/* ===== MODO CARRERA 12.22 · ETAPA C · calendario y otras ligas =====
   1) CALENDARIO: se pueden marcar varias fechas pendientes (marcar una marca también las anteriores, porque los
      partidos se juegan en orden) y simularlas de una. Tocar un partido abre los datos del rival (posición, forma,
      goleadores, GRL) con "Simular hasta esta fecha".
   2) OTRAS LIGAS Y COMPETICIONES: tablas, resultados y estadísticas de cualquier liga del juego y de las copas.
      Las ligas que no son la tuya se simulan igual que en el resto del juego (mcFinalTable: mismo sorteo, misma
      semilla, mismo motor), así que la tabla coincide con la que ya mostraba Mundo › Ligas. Nada de esto se guarda:
      se calcula al abrir (la partida no crece). */
(function () {
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CAR = () => { try { return typeof career !== 'undefined' ? career : null } catch (e) { return null } };
const LGS = () => { try { return LEAGUES } catch (e) { return window.LEAGUES || {} } };
const lgName = k => (LGS()[k] && LGS()[k].nombre) || k;
const badge = (n, z) => { try { return window.clubBadge ? clubBadge(n, z) : '' } catch (e) { return '' } };
const L = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { atras: L('<path d="M15 18l-6-6 6-6"/>'), check: L('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), play: L('<path d="M7 5l12 7-12 7z"/>'), mundo: L('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>'), x: L('<path d="M6 6l12 12M18 6L6 18"/>') };
const fold = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const T10 = () => window.MC10L || {};

/* ------------------------------------------------------------------ simulación de otras ligas */
const frac = c => { const Lg = c && c.league; return Lg ? Math.min(1, c.round / Math.max(1, Lg.total || Lg.rounds.length)) : 0 };
const fracR = c => Math.round(frac(c) * 20) / 20;      /* el mismo redondeo que usa Mundo › Ligas */
const CACHE = new Map();
/* resultados fecha por fecha: mismo orden de sorteo, misma semilla y mismo simScore que mcFinalTable */
function ligaSim(pais, season, fr) {
  const c = CAR(); if (!c) return null; const T = T10(); if (!T.rr || !T.simScore) return null;
  const key = c.id + '|' + pais + '|' + season + '|' + fr + '|' + ((c.world && c.world.mv) || 0); if (CACHE.has(key)) return CACHE.get(key);
  const teams = (window.mcTeamsOf ? mcTeamsOf(pais, season) : (window.CLUBS || {})[pais] || []).slice(); if (teams.length < 2) return null;
  const R = T.rng(T.hash(pais + season + c.id)), f = window.mcLeagueFmt(pais), days = T.rr(teams, teams[0], f.apcl ? f.legs * 2 : f.legs, 0);
  const lim = Math.round(days.length * (fr == null ? 1 : fr));
  const fechas = days.map((d, i) => d.map(([h, a]) => { if (i >= lim) return [h, a, null, null]; const s = T.simScore(h, a, R); return [h, a, s[0], s[1]] }));
  const M = new Map(teams.map(t => [t, { name: t, pj: 0, pts: 0, gf: 0, gc: 0, g: 0, e: 0, p: 0, forma: [] }]));
  fechas.forEach(d => d.forEach(([h, a, x, y]) => { if (x == null) return; const H = M.get(h), A = M.get(a); H.pj++; A.pj++; H.gf += x; H.gc += y; A.gf += y; A.gc += x;
    if (x > y) { H.pts += 3; H.g++; A.p++; H.forma.push('W'); A.forma.push('L') } else if (x < y) { A.pts += 3; A.g++; H.p++; H.forma.push('L'); A.forma.push('W') } else { H.pts++; A.pts++; H.e++; A.e++; H.forma.push('D'); A.forma.push('D') } }));
  const tabla = [...M.values()].map(r => ({ ...r, dg: r.gf - r.gc })).sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf);
  const out = { pais, teams, fechas, jugadas: lim, tabla }; if (CACHE.size > 40) CACHE.clear(); CACHE.set(key, out); return out;
}
/* goleadores y asistidores: los goles de cada club (de su tabla) se reparten entre su plantel según puesto y nivel */
const PG = { DEL: 6, MED: 2.4, DEF: .7, POR: 0 }, PA = { DEL: 2.6, MED: 4, DEF: 1.3, POR: .1 };
function plantel(club) { const c = CAR(); if (c && club === c.club) return (c.players || []).map(p => [p.name, p.pos, p.rating]); try { return window.rosterFor ? rosterFor(club) || [] : [] } catch (e) { return [] } }
function reparto(club, goles, season, sal) {
  const T = T10(), sq = plantel(club).slice(0, 23), R = T.rng(T.hash('gol|' + club + '|' + season + '|' + sal)); if (!sq.length || !goles) return [];
  const w = sq.map(p => (sal === 'a' ? PA : PG)[p[1]] * Math.pow(Math.max(40, +p[2] || 60) / 70, 4)), tot = w.reduce((a, b) => a + b, 0) || 1, n = new Array(sq.length).fill(0);
  for (let g = 0; g < goles; g++) { let r = R() * tot, i = 0; while (i < w.length - 1 && (r -= w[i]) > 0) i++; n[i]++ }
  return sq.map((p, i) => [p[0], club, n[i]]).filter(x => x[2] > 0);
}
function statsLiga(sim, season) {
  const g = [], a = []; sim.tabla.forEach(r => { g.push(...reparto(r.name, r.gf, season, 'g')); a.push(...reparto(r.name, Math.round(r.gf * .72), season, 'a')) });
  const ord = x => x.sort((p, q) => q[2] - p[2]).slice(0, 15); return { g: ord(g), a: ord(a) };
}

/* ------------------------------------------------------------------ 1) CALENDARIO */
let SEL = null;                        /* índice (en MC12.calEvents()) de la última fecha marcada */
const evs = () => { try { return window.MC12 && MC12.calEvents ? MC12.calEvents() : [] } catch (e) { return [] } };
const igual = (a, b) => a && b && a.key === b.key && a.sub === b.sub && a.opp === b.opp && +a.d === +b.d;
function render() { try { if (window.renderLeague) renderLeague() } catch (e) { } }
function pendientesHasta(i) { const E = evs(); return E.slice(0, i + 1).filter(e => !e.played).length }
function barra() {
  const E = evs(); if (SEL == null || !E[SEL] || E[SEL].played) { SEL = null; return '' }
  const n = pendientesHasta(SEL);
  return `<div class="ecSel" role="region" aria-label="Fechas marcadas"><span><b>${n}</b> ${n === 1 ? 'fecha marcada' : 'fechas marcadas'}</span><button class="sec" onclick="MCCal.limpiar()">Cancelar</button><button class="pri" data-pri onclick="MCCal.simular(${SEL})">${IC.play}Simular ${n} ${n === 1 ? 'fecha' : 'fechas'}</button></div>`;
}
function marcada(i) { const E = evs(); return SEL != null && i <= SEL && E[i] && !E[i].played }
function sel(i) { const E = evs(); if (!E[i] || E[i].played) return; SEL = (SEL != null && i === SEL) ? (() => { for (let k = i - 1; k >= 0; k--) if (!E[k].played) return k; return null })() : i; render() }
let corriendo = false;
/* simula partidos del usuario (los mismos pasos que "Simular" en la pantalla del partido) hasta jugar la fecha i */
function simularHasta(i, opt) {
  const c = CAR(); if (!c || corriendo) return 0; const E = evs(), obj = E[i]; if (!obj || obj.played) return 0;
  corriendo = true; let n = 0, tope = pendientesHasta(i) + 6;
  try {
    cerrarRival();
    while (n < tope) {
      if (window.mcSeasonOver && mcSeasonOver()) break;
      const ya = evs().find(e => igual(e, obj)); if (!ya || ya.played) break;
      if (typeof match !== 'undefined' && match && !match.done && !match.finished && match.phase !== 'pre') { if (window.mcSimEnd) mcSimEnd(); match.finished = true }
      openMatch(); if (typeof match === 'undefined' || !match || match.done) break;
      mcSimEnd(); match.finished = true; n++;
      (c.players || []).forEach(p => { p.fitness = Math.min(100, (+p.fitness || 0) + 12) });   /* lo mismo que "Siguiente fecha" */
    }
  } catch (e) { console.warn('MCCal simular', e) }
  corriendo = false; SEL = null;
  try { if (window.save) save() } catch (e) { }
  if (opt && opt.sinPantalla) return n;
  if (window.mcSeasonOver && mcSeasonOver()) { try { match = null } catch (e) { } go('league'); if (window.mcSeasonEndModal) mcSeasonEndModal(); return n }
  try { if (window.MC12 && MC12.lg) MC12.lg('calendar'); else go('league') } catch (e) { }
  aviso(`${n} ${n === 1 ? 'partido simulado' : 'partidos simulados'}.`);
  return n;
}
function aviso(t) { const o = document.getElementById('ecAviso'); if (o) o.remove(); const d = document.createElement('div'); d.id = 'ecAviso'; d.className = 'ecAviso'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600) }

/* datos de un rival: posición, forma, goleadores, GRL */
function datosRival(club) {
  const c = CAR(), w = c.world || {}, propia = c.league && c.league.teams && c.league.teams.includes(club);
  let pos = null, de = null, forma = [], gol = [], liga = null;
  if (propia) {
    const t = window.mcTable ? mcTable(c.league) : []; const i = t.findIndex(r => r.name === club); pos = i >= 0 ? i + 1 : null; de = t.length; liga = lgName(c.country);
    const ti = c.league.teams.indexOf(club); (c.league.rounds || []).forEach(d => (d || []).forEach(f => { if (f[2] == null || (f[0] !== ti && f[1] !== ti)) return; const a = f[0] === ti ? f[2] : f[3], b = f[0] === ti ? f[3] : f[2]; forma.push(a > b ? 'W' : a < b ? 'L' : 'D') }));
    const B = ((w.stats || {})[c.season] || {}).liga; if (B && B.g) gol = Object.entries(B.g).filter(x => x[1][0] === club).map(x => [x[0], x[1][1]]).sort((a, b) => b[1] - a[1]).slice(0, 3);
  } else {
    const pais = window.mcCountryOf ? mcCountryOf(club) : null; if (pais) { const s = ligaSim(pais, c.season, fracR(c)); if (s) { const i = s.tabla.findIndex(r => r.name === club); if (i >= 0) { pos = i + 1; de = s.tabla.length; forma = s.tabla[i].forma; liga = lgName(pais); gol = reparto(club, s.tabla[i].gf, c.season, 'g').sort((a, b) => b[2] - a[2]).slice(0, 3).map(x => [x[0], x[2]]) } } }
  }
  let grl = null; try { grl = Math.round(window.mcTeamGRL(club)) } catch (e) { }
  return { pos, de, liga, forma: forma.slice(-5), gol, grl };
}
function rival(i) {
  const E = evs(), e = E[i]; if (!e) return; const c = CAR(), d = datosRival(e.opp); let mio = null; try { mio = Math.round(window.mcTeamGRL(c.club)) } catch (x) { }
  const fecha = e.d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
  const F = d.forma.length ? d.forma.map(r => `<i class="ecF ${r}">${r === 'W' ? 'G' : r === 'L' ? 'P' : 'E'}</i>`).join('') : '<span class="nd">Sin partidos</span>';
  const G = d.gol.length ? d.gol.map(g => `<li><span>${esc(g[0])}</span><b>${g[1]}</b></li>`).join('') : '<li class="nd">Todavía sin goles</li>';
  cerrarRival();
  const el = document.createElement('div'); el.id = 'ecRival'; el.className = 'ecHoja'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Rival');
  el.innerHTML = `<div class="ecFondo" onclick="MCCal.cerrar()"></div><div class="ecCaja">
   <header><div>${badge(e.opp, 44)}</div><div class="tt"><small>${esc(e.comp)} · ${esc(e.sub)}</small><b>${esc(e.opp)}</b><span>${esc(fecha)} · ${e.home ? 'Local' : 'Visitante'}</span></div><button class="x" onclick="MCCal.cerrar()" aria-label="Cerrar">${IC.x}</button></header>
   ${e.played ? `<p class="res">Resultado: <b>${e.gf} - ${e.ga}</b></p>` : ''}
   <div class="kp"><div><small>Posición</small><b>${d.pos ? d.pos + 'º' : '—'}</b><span>${d.pos ? 'de ' + d.de + ' · ' + esc(d.liga) : ''}</span></div><div><small>GRL</small><b>${d.grl != null ? d.grl : '—'}</b><span>${mio != null ? 'Tu equipo: ' + mio : ''}</span></div></div>
   <h3>Forma</h3><div class="fo">${F}</div>
   <h3>Goleadores</h3><ul class="go">${G}</ul>
   ${e.played ? '' : `<button class="pri" data-pri onclick="MCCal.simular(${i})">${IC.play}Simular hasta esta fecha</button><button class="sec" onclick="MCCal.cerrar()">Cerrar</button>`}</div>`;
  document.body.appendChild(el);
}
function cerrarRival() { const e = document.getElementById('ecRival'); if (e) e.remove() }
window.MCCal = { marcada, sel, barra, limpiar() { SEL = null; render() }, simular: i => simularHasta(i), simularHasta, rival, cerrar: cerrarRival, datosRival, hasta: () => SEL };

/* ------------------------------------------------------------------ 2) OTRAS LIGAS Y COMPETICIONES */
const OL = { k: null, tab: 'tabla', f: null, reg: null };
const REGS = ['Sudamérica', 'Europa', 'Norteamérica', 'Asia', 'África', 'Oceanía'];
function copas() { const w = (CAR() || {}).world || {}; try { if (window.mcEnsureComps) mcEnsureComps() } catch (e) { } return ((w.comps && w.comps.list) || []) }
function selector(c) {
  const lg = LGS(), ks = Object.keys(lg).filter(k => { try { return (window.CLUBS && CLUBS[k] && CLUBS[k].length) || (window.mcTeamsOf && mcTeamsOf(k).length) } catch (e) { return false } });
  const grp = REGS.map(r => { const xs = ks.filter(k => (lg[k].reg || '') === r).sort((a, b) => (a.includes(' · ') - b.includes(' · ')) || a.localeCompare(b, 'es')); return xs.length ? `<optgroup label="Ligas · ${r}">${xs.map(k => `<option value="L:${esc(k)}"${OL.k === 'L:' + k ? ' selected' : ''}>${esc(k === c.country ? lgName(k) + ' (tu liga)' : (k.includes(' · ') ? k : lgName(k)))}</option>`).join('')}</optgroup>` : '' }).join('');
  const cp = copas(); const cgrp = cp.length ? `<optgroup label="Copas">${cp.map(x => `<option value="C:${esc(x.id)}"${OL.k === 'C:' + x.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>` : '';
  return `<label class="ecSl"><span>Liga o competición</span><select onchange="MCOtras.ver(this.value)">${grp}${cgrp}</select></label>`;
}
const tablaHTML = (rows, club, zonas) => `<div class="tw"><table class="ebT ecT"><thead><tr><th>#</th><th class="cl">Equipo</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>DG</th><th>Pts</th></tr></thead><tbody>${rows.map((r, i) => `<tr class="${r.name === club ? 'yo' : ''}"><td>${i + 1}</td><td class="cl">${badge(r.name, 18)}<span>${esc(r.name)}</span></td><td>${r.pj}</td><td>${r.g}</td><td>${r.e}</td><td>${r.p}</td><td>${r.dg > 0 ? '+' : ''}${r.dg}</td><td><b>${r.pts}</b></td></tr>`).join('')}</tbody></table></div>`;
const fila = (h, a, x, y, club) => `<div class="ecFx${h === club || a === club ? ' yo' : ''}"><span class="h">${esc(h)}${badge(h, 20)}</span><b class="${x == null ? 'p' : ''}">${x == null ? 'vs' : x + ' - ' + y}</b><span class="a">${badge(a, 20)}${esc(a)}</span></div>`;
const ranking = (titulo, xs, club) => `<h2>${titulo}</h2>${xs.length ? `<ol class="ecRk">${xs.map((x, i) => `<li class="${x[1] === club ? 'yo' : ''}"><i>${i + 1}</i><span><b>${esc(x[0])}</b><small>${esc(x[1])}</small></span><em>${x[2]}</em></li>`).join('')}</ol>` : '<p class="vacio">Todavía no hay datos.</p>'}`;
function ligaPropia(c) {
  const Lg = c.league, t = window.mcTable ? mcTable(Lg) : [], n = Lg.rounds.length; let last = 0; Lg.rounds.forEach((d, r) => { if (d.some(f => f[2] != null)) last = r });
  const B = ((c.world.stats || {})[c.season] || {}).liga || { g: {}, a: {} }, top = o => Object.entries(o || {}).sort((a, b) => b[1][1] - a[1][1]).slice(0, 15).map(x => [x[0], x[1][0], x[1][1]]);
  return { tabla: t, fechas: Lg.rounds.map(d => d.map(f => [Lg.teams[f[0]], Lg.teams[f[1]], f[2], f[3]])), jugadas: last + 1, st: { g: top(B.g), a: top(B.a) }, n };
}
function vistaLiga(c, k) {
  const propia = k === c.country; let D;
  if (propia) D = ligaPropia(c); else { const s = ligaSim(k, c.season, fracR(c)); if (!s) return '<p class="vacio">Esta liga no tiene equipos cargados.</p>'; D = { tabla: s.tabla, fechas: s.fechas, jugadas: s.jugadas, st: null, n: s.fechas.length } }
  const tabs = [['tabla', 'Tabla'], ['res', 'Resultados'], ['est', 'Estadísticas']];
  let h = `<div class="ecTabs" role="tablist">${tabs.map(t => `<button role="tab" class="${OL.tab === t[0] ? 'on' : ''}" onclick="MCOtras.tab('${t[0]}')">${t[1]}</button>`).join('')}</div>`;
  if (OL.tab === 'tabla') h += `<p class="ecNota">${esc(lgName(k))} · ${D.jugadas >= D.n ? 'tabla final' : 'después de la fecha ' + D.jugadas + ' de ' + D.n}</p>` + tablaHTML(D.tabla, c.club);
  else if (OL.tab === 'res') { if (OL.f == null || OL.f >= D.n) OL.f = Math.max(0, Math.min(D.n - 1, D.jugadas - 1)); const r = OL.f;
    h += `<div class="ecNav"><button onclick="MCOtras.fecha(-1)" aria-label="Fecha anterior" ${r <= 0 ? 'disabled' : ''}>${IC.atras}</button><b>Fecha ${r + 1} de ${D.n}</b><button class="sig" onclick="MCOtras.fecha(1)" aria-label="Fecha siguiente" ${r >= D.n - 1 ? 'disabled' : ''}>${IC.atras}</button></div><div class="ecFxs">${(D.fechas[r] || []).map(f => fila(f[0], f[1], f[2], f[3], c.club)).join('')}</div>` }
  else { const st = D.st || statsLiga({ tabla: D.tabla }, c.season); h += ranking('Goleadores', st.g, c.club) + ranking('Asistencias', st.a, c.club) }
  return h;
}
function vistaCopa(c, id) {
  const cp = copas().find(x => x.id === id); if (!cp) return '<p class="vacio">No se encontró la competición.</p>';
  const grp = (cp.stages || []).filter(s => s.type === 'grp'), ko = (cp.stages || []).filter(s => s.type === 'ko');
  const tabs = [grp.length ? ['grupos', cp.stages.some(s => s.swiss) ? 'Fase liga' : 'Grupos'] : null, ['cuadro', 'Eliminatorias'], ['est', 'Estadísticas']].filter(Boolean);
  if (!tabs.some(t => t[0] === OL.tab)) OL.tab = tabs[0][0];
  let h = `<div class="ecTabs" role="tablist">${tabs.map(t => `<button role="tab" class="${OL.tab === t[0] ? 'on' : ''}" onclick="MCOtras.tab('${t[0]}')">${t[1]}</button>`).join('')}</div>`;
  if (cp.champ) h += `<div class="ebCard camp">${badge(cp.champ, 40)}<div><small>Campeón</small><b>${esc(cp.champ)}</b></div></div>`;
  if (OL.tab === 'grupos') grp.forEach(st => (st.groups || []).forEach((g, gi) => { const t = window.mcGrpTable ? mcGrpTable(st, gi) : []; h += `<h2>${esc(st.swiss ? (st.name || 'Fase liga') : (st.name || 'Grupo') + ' · ' + String.fromCharCode(65 + gi))}</h2>` + tablaHTML(t, c.club) }));
  else if (OL.tab === 'cuadro') { if (!ko.length) h += '<p class="vacio">Las eliminatorias todavía no empezaron.</p>';
    ko.slice().reverse().forEach(st => { h += `<h2>${esc(st.name || 'Eliminatoria')}</h2><div class="ecFxs">${(st.ties || []).filter(t => t && t.a).map(t => { const lg = (t.legs || []).filter(l => Array.isArray(l) && l[2] != null);
      if (!lg.length) return fila(t.a, t.b || '—', null, null, c.club); const ga = lg.reduce((s, l) => s + (l[0] === t.a ? l[2] : l[3]), 0), gb = lg.reduce((s, l) => s + (l[0] === t.a ? l[3] : l[2]), 0);
      return `<div class="ecFx${t.a === c.club || t.b === c.club ? ' yo' : ''}"><span class="h${t.w === t.a ? ' w' : ''}">${esc(t.a)}${badge(t.a, 20)}</span><b>${ga} - ${gb}</b><span class="a${t.w === t.b ? ' w' : ''}">${badge(t.b, 20)}${esc(t.b)}</span></div>` }).join('')}</div>` }) }
  else { const B = (((c.world.stats || {})[c.season] || {}).otras || {})[cp.id] || ((c.world.stats || {})[c.season] || {})[cp.id]; const top = o => Object.entries(o || {}).sort((a, b) => b[1][1] - a[1][1]).slice(0, 15).map(x => [x[0], x[1][0], x[1][1]]);
    if (B && B.g) h += ranking('Goleadores', top(B.g), c.club) + ranking('Asistencias', top(B.a), c.club);
    else { /* goles de cada club en la copa (de sus partidos) repartidos en su plantel, como en las ligas */
      const gf = new Map(); (cp.stages || []).forEach(st => { (st.fx || []).forEach(f => { if (f.gh == null) return; gf.set(f.h, (gf.get(f.h) || 0) + f.gh); gf.set(f.a, (gf.get(f.a) || 0) + f.ga) }); (st.ties || []).forEach(t => (t.legs || []).forEach(l => { if (!Array.isArray(l) || l[2] == null) return; gf.set(l[0], (gf.get(l[0]) || 0) + l[2]); gf.set(l[1], (gf.get(l[1]) || 0) + l[3]) })) });
      const st = statsLiga({ tabla: [...gf].map(([name, g]) => ({ name, gf: g })) }, c.season + cp.id); h += ranking('Goleadores', st.g, c.club) + ranking('Asistencias', st.a, c.club) } }
  return h;
}
function otras() {
  const c = CAR(); if (!c) return; if (!OL.k) OL.k = 'L:' + c.country;
  const body = OL.k.startsWith('C:') ? vistaCopa(c, OL.k.slice(2)) : vistaLiga(c, OL.k.slice(2));
  let el = document.getElementById('ecOtras'); const y = el ? el.scrollTop : 0; if (el) el.remove();
  el = document.createElement('div'); el.id = 'ecOtras'; el.className = 'ebPan'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Otras ligas y competiciones');
  el.innerHTML = `<div class="ebIn"><header class="ebHd"><button class="bk" onclick="MCOtras.cerrar()" aria-label="Volver">${IC.atras}</button><h1>Ligas y competiciones</h1><span></span></header><div class="ebBody">${selector(c)}${body}</div></div>`;
  document.body.appendChild(el); el.scrollTop = y;
}
window.MCOtras = { abrir(k) { OL.k = k || OL.k; OL.f = null; otras() }, ver(k) { OL.k = k; OL.f = null; OL.tab = 'tabla'; otras() }, tab(t) { OL.tab = t; otras() }, fecha(d) { OL.f = (OL.f || 0) + d; otras() }, cerrar() { const e = document.getElementById('ecOtras'); if (e) e.remove() }, ligaSim, statsLiga, reparto };

/* al cambiar de pantalla se cierran */
(function () { const o = window.go; if (typeof o !== 'function' || o.__ec) return; const w = function () { try { if (!corriendo) { cerrarRival(); MCOtras.cerrar() } } catch (e) { } return o.apply(this, arguments) }; w.__ec = 1; window.go = w })();
})();
