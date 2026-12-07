/* ===== MODO CARRERA 12.22 · ETAPA C · INTERNACIONAL (selecciones) y SELECCIÓN NACIONAL =====
   Competiciones reales de selecciones con su formato y su calendario, jugadas por las selecciones del juego
   (plantel = los mejores de cada país en la base, fuerza y ranking Elo de js/mc10-mundo.js):
   - Copa Mundial (48: 12 grupos de 4, pasan 2 + los 8 mejores terceros, dieciseisavos, octavos, cuartos, semis,
     tercer puesto y final), años 2030, 2034...  Anfitriones clasificados de oficio (2030: España, Portugal, Marruecos,
     Argentina, Uruguay y Paraguay; 2034: Arabia Saudita).
   - Eurocopa (24: 6 grupos, 2 + 4 terceros, octavos...), Copa América (16: 10 CONMEBOL + 6 CONCACAF, 4 grupos, cuartos,
     semis, tercer puesto y final), Copa Africana (24, con tercer puesto), Copa Asiática (24, en enero), Copa Oro (16) y
     Copa de Naciones de la OFC (8).
   - UEFA Nations League: Ligas A, B, C y D con ascensos y descensos; fase de liga en las fechas FIFA de septiembre,
     octubre y noviembre de los años pares, cuartos de final de ida y vuelta en marzo y Final Four en junio.
   - Eliminatorias al Mundial de las 6 confederaciones (CONMEBOL: todos contra todos a dos ruedas; UEFA: 12 grupos y
     repechaje; CONCACAF, AFC y CAF: grupos; OFC: semifinal y final) y repechaje intercontinental; eliminatorias de la
     Eurocopa. Las demás copas continentales se clasifican por ranking.
   Calendario de cada temporada (agosto a mayo): fechas FIFA de septiembre, octubre, noviembre y marzo (dos partidos),
   enero (Copa Asiática) y junio (al terminar la temporada: fecha FIFA y torneos de verano).
   Lo que se guarda (career.world.int) es compacto: los torneos en curso (equipos por índice) y, al terminar, un resumen
   en career.world.ntHist (el mismo formato de antes). Las convocatorias se llevan a los jugadores: los de tu club se
   pierden el próximo partido (p.conv) y los de la IA de tu liga también (por país, sin guardar nombres).
   SELECCIÓN NACIONAL: a mitad de temporada llegan ofertas para dirigir una selección según tu reputación. Si aceptás:
   convocatoria, once y sus partidos con el v3 (MCPartido, el mismo partido del modo carrera). */
(function () {
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CAR = () => { try { return typeof career !== 'undefined' ? career : null } catch (e) { return null } };
const fold = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const hash = s => window.mcHash ? mcHash(String(s)) : 1;
const rng = seed => window.mcRng ? mcRng(seed) : Math.random;
const flag = n => { try { return window.MC12 && MC12.flag ? MC12.flag(n) || '' : '' } catch (e) { return '' } };
const confOf = n => { try { return MC10.confOf(n) } catch (e) { return '—' } };
const L = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { atras: L('<path d="M15 18l-6-6 6-6"/>'), check: L('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), play: L('<path d="M7 5l12 7-12 7z"/>'), sim: L('<path d="M5 5l7 7-7 7M13 5l7 7-7 7"/>') };

/* ------------------------------------------------------------------ calendario */
const SL = ['sep', 'oct', 'nov', 'ene', 'mar', 'jun'];
const FR = { sep: .12, oct: .30, nov: .46, ene: .5, mar: .72 };           /* fracción de la temporada de tu liga */
const MES = { sep: 'Septiembre', oct: 'Octubre', nov: 'Noviembre', ene: 'Enero', mar: 'Marzo', jun: 'Junio' };
const K = (s, sl) => s + ':' + sl;
const IX = k => { const [s, sl] = String(k).split(':'); return +s * 10 + SL.indexOf(sl) };
const kTxt = k => { const [s, sl] = String(k).split(':'); return MES[sl] + ' ' + (sl === 'sep' || sl === 'oct' || sl === 'nov' ? s : +s + 1) };
const dos = ks => ks.flatMap(k => [k, k]);                                 /* dos partidos por fecha FIFA */

/* ------------------------------------------------------------------ estado */
function I() { const c = CAR(), w = c.world || (c.world = {}); if (!w.int || w.int.v !== 1) w.int = { v: 1, comps: [], nl: null, pend: null, conv: null, vs: null, listo: [], of: null }; return w.int }
let NAC = null, NACK = '';
function naciones(conf) {
  const c = CAR(), k = c.id + '|' + c.season + '|' + ((c.world && c.world.mv) || 0); if (NACK !== k) { NAC = {}; NACK = k }
  const kk = conf || '*'; if (NAC[kk]) return NAC[kk];
  return NAC[kk] = (window.mcNTRanking ? mcNTRanking(conf || null) : []).filter(n => { try { return mcNTSquad(n).length >= 11 } catch (e) { return false } });
}
const pts = () => (window.mcNTState && mcNTState() || { pts: {} }).pts;
const sim = (a, b, R, ko) => window.mcNTSim ? mcNTSim(a, b, R, ko) : { g: [Math.floor(R() * 3), Math.floor(R() * 3)], pen: ko ? [5, 4] : null };
/* el resultado de tu selección actualiza el ranking igual que mcNTSim */
function elo(a, b, ga, gb, pen, ko) { const P = pts(); if (P[a] == null || P[b] == null) return; const ea = 1 / (1 + Math.pow(10, (P[b] - P[a]) / 400)), res = ga > gb ? 1 : ga < gb ? 0 : pen ? (pen[0] > pen[1] ? .75 : .25) : .5, Kf = ko ? 40 : 30;
  P[a] = Math.round(P[a] + Kf * (res - ea)); P[b] = Math.round(P[b] - Kf * (res - ea)) }
const sel = () => { const c = CAR(); return c && c.sel && c.sel.nat ? c.sel : null };

/* ------------------------------------------------------------------ formatos */
const KO = n => n >= 32 ? 'Dieciseisavos de final' : n >= 16 ? 'Octavos de final' : n >= 8 ? 'Cuartos de final' : n >= 4 ? 'Semifinales' : 'Final';
const HOST = { wc: { 2030: ['España', 'Portugal', 'Marruecos', 'Argentina', 'Uruguay', 'Paraguay'], 2034: ['Arabia Saudita'] }, euro: { 2028: ['Inglaterra', 'Irlanda'], 2032: ['Italia', 'Turquía'] }, afcon: { 2027: ['Kenia', 'Uganda', 'Tanzania'] }, asia: { 2027: ['Arabia Saudita'] } };
const TOR = {
  wc: { n: 48, g: 12, top: 2, ter: 8, p3: 1, nom: y => 'Copa Mundial de la FIFA ' + y, conf: { UEFA: 16, CAF: 9, AFC: 8, CONMEBOL: 6, CONCACAF: 6, OFC: 1 }, extra: 2 },
  euro: { n: 24, g: 6, top: 2, ter: 4, p3: 0, nom: y => 'Eurocopa ' + y, conf: { UEFA: 24 } },
  ca: { n: 16, g: 4, top: 2, ter: 0, p3: 1, nom: y => 'Copa América ' + y, conf: { CONMEBOL: 10, CONCACAF: 6 } },
  afcon: { n: 24, g: 6, top: 2, ter: 4, p3: 1, nom: y => 'Copa Africana de Naciones ' + y, conf: { CAF: 24 } },
  asia: { n: 24, g: 6, top: 2, ter: 4, p3: 0, nom: y => 'Copa Asiática ' + y, conf: { AFC: 24 } },
  gold: { n: 16, g: 4, top: 2, ter: 0, p3: 0, nom: y => 'Copa Oro de la CONCACAF ' + y, conf: { CONCACAF: 16 } },
  ofc: { n: 8, g: 2, top: 2, ter: 0, p3: 0, nom: y => 'Copa de Naciones de la OFC ' + y, conf: { OFC: 8 } }
};
/* torneos cuya fase final se juega al terminar la temporada s (junio del año s+1) o en enero de s+1 (Asiática) */
function torneosDe(s) { const y = s + 1, T = [];
  if (y % 4 === 2 && y >= 2030) T.push('wc'); if (y % 4 === 0) T.push('euro', 'ca', 'ofc'); if (y % 2 === 1) T.push('afcon', 'gold'); if (y % 4 === 3) T.push('asia'); return T.map(t => ({ t, y, at: K(s, t === 'asia' ? 'ene' : 'jun') })) }

/* ------------------------------------------------------------------ armado de estructuras */
function circulo(n, ida) { const t = [...Array(n).keys()]; if (n % 2) t.push(-1); const m = t.length, R = [];
  for (let r = 0; r < m - 1; r++) { const d = []; for (let i = 0; i < m / 2; i++) { const a = t[i], b = t[m - 1 - i]; if (a >= 0 && b >= 0) d.push(r % 2 ? [b, a] : [a, b]) } R.push(d); t.splice(1, 0, t.pop()) }
  return ida ? R.concat(R.map(d => d.map(([a, b]) => [b, a]))) : R }
/* sorteo por bombos (ranking) en ng grupos, sin repetir confederación cuando se puede (Mundial) */
function sorteo(equipos, ng, R, porConf) { const P = pts(), ord = equipos.slice().sort((a, b) => (P[b] || 0) - (P[a] || 0)), G = [...Array(ng)].map(() => []);
  for (let b = 0; b * ng < ord.length; b++) { const bombo = ord.slice(b * ng, (b + 1) * ng); for (let i = bombo.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [bombo[i], bombo[j]] = [bombo[j], bombo[i]] }
    const libre = (g, t) => !porConf || (confOf(t) === 'UEFA' ? g.filter(x => confOf(x) === 'UEFA').length < 2 : !g.some(x => confOf(x) === confOf(t)));
    bombo.forEach(t => { let gi = G.findIndex(g => g.length === b && libre(g, t));
      if (gi < 0) gi = G.findIndex(g => g.length === b); if (gi < 0) gi = G.reduce((m, g, k) => g.length < G[m].length ? k : m, 0); G[gi].push(t) }) }
  return G.filter(g => g.length) }
/* una fase de grupos: fixture [grupo, local, visitante, gl, gv, ronda] con equipos por índice de comp.teams */
function faseGrupos(cp, grupos, ida, md, nom) { const idx = t => { let i = cp.teams.indexOf(t); if (i < 0) { cp.teams.push(t); i = cp.teams.length - 1 } return i };
  const g = grupos.map(gr => gr.map(idx)), fx = []; g.forEach((gr, gi) => circulo(gr.length, ida).forEach((d, r) => d.forEach(([a, b]) => fx.push([gi, gr[a], gr[b], null, null, r])))); return { k: 'g', n: nom || 'Fase de grupos', g, fx, md } }
function llave(cp, pares, at, nom, ida, p3) { const idx = t => { let i = cp.teams.indexOf(t); if (i < 0) { cp.teams.push(t); i = cp.teams.length - 1 } return i };
  return { k: 'k', n: nom, at, ida: ida ? 1 : 0, t: pares.map(([a, b]) => [idx(a), idx(b), null, null, null, null, null, null]), p3: p3 ? 1 : 0 } }

function tabla(cp, st, gi) { const M = new Map(st.g[gi].map(i => [i, { i, n: cp.teams[i], pj: 0, pts: 0, gf: 0, gc: 0, g: 0, e: 0, p: 0 }]));
  st.fx.forEach(f => { if (f[0] !== gi || f[3] == null) return; const H = M.get(f[1]), A = M.get(f[2]); H.pj++; A.pj++; H.gf += f[3]; H.gc += f[4]; A.gf += f[4]; A.gc += f[3];
    if (f[3] > f[4]) { H.pts += 3; H.g++; A.p++ } else if (f[3] < f[4]) { A.pts += 3; A.g++; H.p++ } else { H.pts++; A.pts++; H.e++; A.e++ } });
  const P = pts(); return [...M.values()].map(r => ({ ...r, dg: r.gf - r.gc })).sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf || (P[b.n] || 0) - (P[a.n] || 0)) }
const orden = (a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf;
/* clasificados de una fase de grupos: los "top" de cada grupo y los mejores "ter" siguientes, con su lugar */
function clasificados(cp, st, top, ter) { const T = st.g.map((_, gi) => tabla(cp, st, gi)), q = [];
  for (let p = 0; p < top; p++) T.forEach((t, gi) => { if (t[p]) q.push({ ...t[p], lugar: p, gi }) });
  if (ter) T.map((t, gi) => t[top] && { ...t[top], lugar: top, gi }).filter(Boolean).sort(orden).slice(0, ter).forEach(x => q.push(x));
  return q }
/* cruces: el mejor contra el peor, evitando a los del mismo grupo */
function cruces(q) { const s = q.slice().sort((a, b) => a.lugar - b.lugar || orden(a, b)), out = [];
  while (s.length) { const a = s.shift(); let j = s.length - 1; while (j > 0 && s[j].gi === a.gi) j--; const b = s.splice(j, 1)[0]; if (b) out.push([a.n, b.n]) }
  return out }
/* lista de mérito de una eliminatoria: primeros de grupo, luego segundos... (CONMEBOL: la tabla) */
function merito(cp, st) { const T = st.g.map((_, gi) => tabla(cp, st, gi)), out = []; const max = Math.max(...T.map(t => t.length));
  for (let p = 0; p < max; p++) T.map(t => t[p]).filter(Boolean).sort(orden).forEach(r => out.push(r.n)); return out }

/* ------------------------------------------------------------------ creación de competiciones */
function nuevoTorneo(t, y, at) { const F = TOR[t], c = CAR(), R = rng(hash('tor|' + t + y + c.id)), cp = { id: t + y, t, y, name: F.nom(y), teams: [], st: [], at, tipo: 'final' };
  const hosts = ((HOST[t] || {})[y] || []).filter(h => naciones(confOf(h)).includes(h)), q = hosts.slice();
  /* del Mundial: los clasificados de las eliminatorias, si se jugaron en esta carrera */
  const el = t === 'wc' ? (I().clas || {})['wc' + y] : t === 'euro' ? (I().clas || {})['euro' + y] : null;
  if (el) el.forEach(n => { if (!q.includes(n)) q.push(n) });
  for (const cf in F.conf) { const ya = q.filter(n => confOf(n) === cf).length, faltan = F.conf[cf] - ya; if (faltan > 0) naciones(cf).filter(n => !q.includes(n)).slice(0, faltan).forEach(n => q.push(n)) }
  if (F.extra) naciones(null).filter(n => !q.includes(n)).slice(0, Math.max(0, F.n - q.length)).forEach(n => q.push(n));
  const eq = q.slice(0, F.n); if (eq.length < 4) return null;
  const ng = Math.min(F.g, Math.floor(eq.length / 3)) || 1; cp.st.push(faseGrupos(cp, sorteo(eq, ng, R, t === 'wc'), false, [at, at, at], 'Fase de grupos'));
  cp.F = { top: F.top, ter: F.ter, p3: F.p3 }; return cp }
/* UEFA Nations League (edición que empieza en la temporada s, par) */
function nuevaNL(s) { const c = CAR(), R = rng(hash('nl|' + s + c.id)), U = naciones('UEFA'); if (U.length < 8) return null; const st = I();
  if (!st.nl || !['A', 'B', 'C', 'D'].every(k => Array.isArray(st.nl[k]))) st.nl = { A: U.slice(0, 16), B: U.slice(16, 32), C: U.slice(32, 48), D: U.slice(48) };
  /* los países que ya no existen en la base salen; los nuevos entran a la D */
  ['A', 'B', 'C', 'D'].forEach(k => st.nl[k] = st.nl[k].filter(n => U.includes(n))); U.forEach(n => { if (!['A', 'B', 'C', 'D'].some(k => st.nl[k].includes(n))) st.nl.D.push(n) });
  const cp = { id: 'nl' + s, t: 'nl', y: s + 1, name: 'UEFA Nations League ' + s + '-' + String(s + 1).slice(-2), teams: [], st: [], tipo: 'nl', at: K(s, 'jun') };
  const md = dos([K(s, 'sep'), K(s, 'oct'), K(s, 'nov')]);
  ['A', 'B', 'C', 'D'].forEach(k => { const L = st.nl[k]; if (L.length < 3) return; const ng = Math.max(1, Math.round(L.length / 4)); cp.st.push(Object.assign(faseGrupos(cp, sorteo(L, ng, R), true, md, 'Liga ' + k), { liga: k })) });
  return cp }
/* eliminatorias al Mundial y a la Eurocopa */
function nuevaElim(tipo, y) { const c = CAR(), R = rng(hash('el|' + tipo + y + c.id)), cp = { id: 'el' + tipo + y, t: 'el', y, teams: [], st: [], tipo: 'elim', dest: (tipo === 'euro' ? 'euro' : 'wc') + y, conf: {} };
  const host = (HOST[tipo === 'euro' ? 'euro' : 'wc'] || {})[y] || [], fuera = n => host.includes(n);
  if (tipo === 'euro') { cp.name = 'Eliminatorias de la Eurocopa ' + y; const U = naciones('UEFA').filter(n => !fuera(n)); const md = dos([K(y - 2, 'mar'), K(y - 2, 'jun'), K(y - 1, 'sep'), K(y - 1, 'oct'), K(y - 1, 'nov')]);
    cp.st.push(Object.assign(faseGrupos(cp, sorteo(U, 12, R), true, md, 'UEFA · Grupos'), { cf: 'UEFA', cupo: 24 - host.length, ganan: 'grupos' })); return cp }
  cp.name = 'Eliminatorias al Mundial ' + y; const F = TOR.wc;
  const W = { CONMEBOL: dos([K(y - 3, 'sep'), K(y - 3, 'oct'), K(y - 3, 'nov'), K(y - 3, 'mar'), K(y - 3, 'jun'), K(y - 2, 'sep'), K(y - 2, 'oct'), K(y - 2, 'nov'), K(y - 2, 'mar')]),
    UEFA: dos([K(y - 2, 'mar'), K(y - 2, 'jun'), K(y - 1, 'sep'), K(y - 1, 'oct'), K(y - 1, 'nov')]), AFC: dos([K(y - 2, 'sep'), K(y - 2, 'oct'), K(y - 2, 'nov'), K(y - 2, 'mar'), K(y - 2, 'jun')]),
    CAF: dos([K(y - 2, 'sep'), K(y - 2, 'oct'), K(y - 2, 'nov'), K(y - 2, 'mar'), K(y - 2, 'jun')]), CONCACAF: dos([K(y - 1, 'sep'), K(y - 1, 'oct'), K(y - 1, 'nov')]) };
  const GR = { CONMEBOL: 1, UEFA: 12, AFC: 3, CAF: 9, CONCACAF: 3 }, TOP = { AFC: 18, CONCACAF: 12 }, REP = { AFC: 1, CAF: 1, CONCACAF: 2, CONMEBOL: 1, OFC: 1 };
  Object.keys(GR).forEach(cf => { let N = naciones(cf).filter(n => !fuera(n)); if (TOP[cf]) N = N.slice(0, TOP[cf]); if (N.length < 3) return;
    const cupo = Math.max(0, F.conf[cf] - host.filter(h => confOf(h) === cf).length); cp.conf[cf] = cupo;
    cp.st.push(Object.assign(faseGrupos(cp, GR[cf] === 1 ? [N] : sorteo(N, Math.min(GR[cf], Math.floor(N.length / 3)), R), true, W[cf], cf + (GR[cf] === 1 ? ' · Todos contra todos' : ' · Grupos')), { cf, cupo, rep: REP[cf] || 0 })) });
  const O = naciones('OFC').filter(n => !fuera(n)).slice(0, 4); if (O.length >= 2) { cp.conf.OFC = 1; cp.st.push(Object.assign(llave(cp, O.length >= 4 ? [[O[0], O[3]], [O[1], O[2]]] : [[O[0], O[1]]], K(y - 2, 'mar'), 'OFC · Semifinales'), { cf: 'OFC', cupo: 1, rep: 1 })) }
  return cp }
/* qué competiciones arrancan (o se juegan) en la temporada s */
function asegurar(s, k) { const st = I(), ya = new Set(st.comps.map(c => c.id).concat(st.listo || []));
  const add = cp => { if (cp && !ya.has(cp.id)) { st.comps.push(cp); ya.add(cp.id) } };
  if (s % 2 === 0 && !ya.has('nl' + s)) add(nuevaNL(s));
  /* eliminatorias: CONMEBOL arranca 3 temporadas antes del Mundial; la Euro, 2 antes */
  for (let y = s + 1; y <= s + 4; y++) { if (y % 4 === 2 && y >= 2030 && s >= y - 3 && !ya.has('elwc' + y)) add(nuevaElim('wc', y)); if (y % 4 === 0 && s >= y - 2 && !ya.has('eleuro' + y)) add(nuevaElim('euro', y)) }
  if (k) torneosDe(s).forEach(x => { if (!ya.has(x.t + x.y) && IX(k) >= IX(x.at)) { const cp = nuevoTorneo(x.t, x.y, x.at); if (cp) { cp.pre = 1; add(cp) } } });
}

/* ------------------------------------------------------------------ jugar */
const mia = (cp, a, b) => { const S = sel(); return S && (cp.teams[a] === S.nat || cp.teams[b] === S.nat) };
/* juega un partido; si es de tu selección queda pendiente (lo jugás vos) */
function partido(cp, si, ref, a, b, ko, R, k) { const st = I();
  if (mia(cp, a, b) && !st.auto) { if (!st.pend) st.pend = { c: cp.id, si, ref, a: cp.teams[a], b: cp.teams[b], ko: ko ? 1 : 0, k, r: (CAR() || {}).round || 0 }; return null }
  return sim(cp.teams[a], cp.teams[b], R, ko) }
function pendDe(cp) { const p = I().pend; return p && p.c === cp.id }
/* avanza una competición todo lo que se pueda hasta la fecha k (incluida) */
function avanzar(cp, k, R) { let prog = true, n = 0;
  while (prog && n++ < 40) { prog = false; const si = cp.st.length - 1, st = cp.st[si]; if (!st || cp.champ) break;
    if (cp.tipo === 'final' || cp.tipo === 'nl') { /* las fases de grupos de NL viven juntas: se juegan todas */ }
    const fases = cp.tipo === 'nl' || cp.tipo === 'elim' ? cp.st.map((x, i) => [x, i]).filter(([x]) => !x.fin) : [[st, si]];
    for (const [S, i] of fases) { if (S.k === 'g') { const fx = S.fx.filter(f => f[3] == null).sort((x, y) => x[5] - y[5]);
        for (const f of fx) { const at = S.md[Math.min(f[5], S.md.length - 1)]; if (IX(at) > IX(k)) break; if (pendDe(cp)) break;
          const r = partido(cp, i, S.fx.indexOf(f), f[1], f[2], false, R, at); if (!r) continue; f[3] = r.g[0]; f[4] = r.g[1]; prog = true }
        if (S.fx.every(f => f[3] != null) && !S.fin) { S.fin = 1; prog = true; siguiente(cp, i, k, R) } }
      else if (S.k === 'k' && IX(S.at) <= IX(k) && !S.fin) { for (let j = 0; j < S.t.length; j++) { const t = S.t[j]; if (pendDe(cp)) break;
          if (t[2] == null) { const r = partido(cp, i, j * 10, t[0], t[1], !S.ida, R, S.at); if (!r) continue; t[2] = r.g[0]; t[3] = r.g[1]; if (!S.ida && r.pen) { t[6] = r.pen[0]; t[7] = r.pen[1] } prog = true }
          if (S.ida && t[4] == null && t[2] != null) { const r = partido(cp, i, j * 10 + 1, t[1], t[0], false, R, S.at); if (!r) continue; t[4] = r.g[1]; t[5] = r.g[0];
            const ga = t[2] + t[4], gb = t[3] + t[5]; if (ga === gb) { const x = 3 + Math.floor(R() * 3), y = 3 + Math.floor(R() * 3); t[6] = x === y ? x + 1 : x; t[7] = y } prog = true } }
        if (S.t.every(t => t[2] != null && (!S.ida || t[4] != null))) { S.fin = 1; prog = true; siguiente(cp, i, k, R) } } }
    if (cp.champ) break }
}
const gana = (S, t) => { const ga = t[2] + (S.ida ? t[4] : 0), gb = t[3] + (S.ida ? t[5] : 0); return ga > gb ? t[0] : ga < gb ? t[1] : (t[6] || 0) > (t[7] || 0) ? t[0] : t[1] };
const pierde = (S, t) => gana(S, t) === t[0] ? t[1] : t[0];
/* qué viene después de una fase terminada */
function siguiente(cp, si, k, R) { const S = cp.st[si];
  if (cp.tipo === 'final') {
    if (S.k === 'g') { const q = clasificados(cp, S, cp.F.top, cp.F.ter); cp.st.push(llave(cp, cruces(q), cp.at, KO(q.length))); return }
    const w = S.t.map(t => cp.teams[gana(S, t)]);
    if (S.n === 'Final' || S.p3f) { const f = S.t[0]; cp.champ = cp.teams[gana(S, f)]; cp.runner = cp.teams[pierde(S, f)]; cp.fin = [cp.teams[f[0]], cp.teams[f[1]], f[2], f[3], f[6] != null ? [f[6], f[7]] : null];
      if (S.t[1]) cp.tercero = cp.teams[gana(S, S.t[1])]; return }
    if (w.length === 2) { const pares = [[w[0], w[1]]]; if (cp.F.p3) pares.push(S.t.map(t => cp.teams[pierde(S, t)])); const st = llave(cp, pares, cp.at, 'Final'); st.p3f = cp.F.p3 ? 1 : 0; cp.st.push(st); return }
    const pares = []; for (let i = 0; i < w.length; i += 2) pares.push([w[i], w[i + 1]]); cp.st.push(llave(cp, pares, cp.at, KO(w.length))); return }
  if (cp.tipo === 'nl') {
    if (S.k === 'g' && cp.st.filter(x => x.k === 'g').every(x => x.fin)) { const A = cp.st.find(x => x.liga === 'A'); if (!A) { cerrarNL(cp); return }
      const T = A.g.map((_, gi) => tabla(cp, A, gi)), pares = T.length >= 4 ? [[T[0][0].n, T[1][1].n], [T[1][0].n, T[0][1].n], [T[2][0].n, T[3][1].n], [T[3][0].n, T[2][1].n]] : T.map(t => [t[0].n, t[1].n]);
      cp.st.push(llave(cp, pares, K(cp.y - 1, 'mar'), 'Cuartos de final', true)); return }
    if (S.k === 'k' && S.n === 'Cuartos de final') { const w = S.t.map(t => cp.teams[gana(S, t)]); cp.st.push(llave(cp, [[w[0], w[1]], [w[2], w[3]]], K(cp.y - 1, 'jun'), 'Semifinales')); return }
    if (S.k === 'k' && S.n === 'Semifinales') { const st = llave(cp, [S.t.map(t => cp.teams[gana(S, t)]), S.t.map(t => cp.teams[pierde(S, t)])], K(cp.y - 1, 'jun'), 'Final'); st.p3f = 1; cp.st.push(st); return }
    if (S.k === 'k' && S.n === 'Final') { const f = S.t[0]; cp.champ = cp.teams[gana(S, f)]; cp.runner = cp.teams[pierde(S, f)]; cp.fin = [cp.teams[f[0]], cp.teams[f[1]], f[2], f[3], f[6] != null ? [f[6], f[7]] : null]; if (S.t[1]) cp.tercero = cp.teams[gana(S, S.t[1])]; cerrarNL(cp) }
    return }
  if (cp.tipo === 'elim') {
    if (S.k === 'k' && S.n === 'OFC · Semifinales' && S.t.length > 1) { const st = llave(cp, [S.t.map(t => cp.teams[gana(S, t)])], S.at, 'OFC · Final'); Object.assign(st, { cf: 'OFC', cupo: 1, rep: 1 }); cp.st.push(st); return }
    if (cp.st.some(x => !x.fin)) return;
    if (!cp.rpHecho) { cp.rpHecho = 1; repechajes(cp, R); if (cp.st.some(x => !x.fin)) return }
    cerrarElim(cp) }
}
/* repechajes: UEFA (caminos de 4 con semifinal y final) e intercontinental (6 equipos, 2 cupos) */
function repechajes(cp, R) { const y = cp.y, inter = [];
  if (cp.dest.startsWith('euro')) return;
  cp.st.filter(x => x.k === 'g').forEach(S => { const m = merito(cp, S), n1 = S.cf === 'UEFA' ? Math.min(S.g.length, S.cupo) : S.cupo;
    S.dir = m.slice(0, n1); if (S.cf === 'UEFA') { const caminos = Math.max(0, S.cupo - n1), cand = m.slice(S.g.length, S.g.length + caminos * 4); S.dir = m.slice(0, n1);
      for (let p = 0; p < caminos; p++) { const g = cand.slice(p * 4, p * 4 + 4); if (g.length === 4) { const st = llave(cp, [[g[0], g[3]], [g[1], g[2]]], K(y - 1, 'mar'), 'UEFA · Repechaje, camino ' + (p + 1)); st.rp = 'uefa'; st.cf = 'UEFA'; cp.st.push(st) } } }
    else if (S.rep) m.slice(n1, n1 + S.rep).forEach(n => inter.push(n)) });
  const ofc = cp.st.filter(x => x.cf === 'OFC').pop(); if (ofc && ofc.fin) inter.push(cp.teams[pierde(ofc, ofc.t[0])]);
  if (inter.length >= 4) { const P = pts(), s = inter.slice(0, 6).sort((a, b) => (P[b] || 0) - (P[a] || 0)); const st = llave(cp, s.length >= 6 ? [[s[2], s[5]], [s[3], s[4]]] : [[s[0], s[3]], [s[1], s[2]]], K(y - 1, 'mar'), 'Repechaje intercontinental · Semifinales'); st.rp = 'int'; st.semi = s.length >= 6 ? [s[0], s[1]] : null; cp.st.push(st) } }
function cerrarElim(cp) { /* clasificados: directos de cada confederación + ganadores de los repechajes */
  const st = I(); if (cp.done) return; const out = [];
  cp.st.forEach(S => { if (S.k === 'g') { if (cp.dest.startsWith('euro')) { const m = merito(cp, S); out.push(...m.slice(0, S.cupo)) } else out.push(...(S.dir || merito(cp, S).slice(0, S.cupo))) }
    if (S.k === 'k' && S.cf === 'OFC' && S === cp.st.filter(x => x.cf === 'OFC').pop()) out.push(cp.teams[gana(S, S.t[0])]);
    /* repechaje UEFA: las dos semifinales del camino y la final (a partido único) */
    if (S.k === 'k' && S.rp === 'uefa') { const w = S.t.map(t => cp.teams[gana(S, t)]); if (!S.fw) { const r = sim(w[0], w[1], rng(hash('rpu|' + cp.id + S.n)), true); S.fw = r.g[0] > r.g[1] || (r.g[0] === r.g[1] && r.pen && r.pen[0] > r.pen[1]) ? w[0] : w[1]; S.ff = [w[0], w[1], r.g[0], r.g[1]] } out.push(S.fw) } });
  /* intercontinental: los ganadores de las semis contra los dos cabezas de serie (se define acá, a partido único) */
  const ri = cp.st.find(S => S.rp === 'int'); if (ri && ri.fin) { const R = rng(hash('rpi|' + cp.id + (CAR() || {}).id)), w = ri.t.map(t => cp.teams[gana(ri, t)]);
    if (ri.semi) ri.semi.forEach((s, i) => { const r = sim(s, w[i], R, true); out.push(r.g[0] > r.g[1] || (r.g[0] === r.g[1] && r.pen && r.pen[0] > r.pen[1]) ? s : w[i]) }); else w.forEach(x => out.push(x)) }
  st.clas = st.clas || {}; st.clas[cp.dest] = [...new Set(out)]; cp.done = 1; cp.champ = cp.champ || '—' }
function cerrarNL(cp) { const st = I(), N = st.nl; if (!N || cp.ascDesc) return; cp.ascDesc = 1; const sube = { B: 'A', C: 'B', D: 'C' }, baja = { A: 'B', B: 'C', C: 'D' };
  const mov = []; cp.st.filter(S => S.k === 'g' && S.liga).forEach(S => S.g.forEach((_, gi) => { const t = tabla(cp, S, gi); if (sube[S.liga] && t[0]) mov.push([t[0].n, S.liga, sube[S.liga]]); if (baja[S.liga] && t.length >= 4) mov.push([t[t.length - 1].n, S.liga, baja[S.liga]]) }));
  mov.forEach(([n, de, a]) => { N[de] = N[de].filter(x => x !== n); N[a].push(n) }); cp.mov = mov.length }

/* ------------------------------------------------------------------ fechas */
/* juega todas las competiciones hasta la fecha k (y lleva las convocatorias) */
function fecha(k) { const c = CAR(), st = I(); asegurar(c.season, k);
  st.comps.forEach(cp => avanzar(cp, k, rng(hash(cp.id + '|' + k + '|' + c.id))));
  /* terminadas: al historial */
  const hechas = []; st.comps = st.comps.filter(cp => { if (!(cp.champ || cp.done) || pendDe(cp)) return true; archivar(cp); hechas.push(cp); return false });
  return hechas }
function resumen(cp) { return cp.tipo === 'elim' ? null : { id: cp.t, name: cp.name, year: cp.y, teams: cp.teams.slice(), champ: cp.champ, runner: cp.runner, final: cp.fin, tercero: cp.tercero || null, ec: 1 } }
function archivar(cp) { const c = CAR(), w = c.world, st = I(); st.listo = (st.listo || []).concat(cp.id).slice(-40); const r = resumen(cp); if (!r) { c.inbox.unshift(`🌍 ${cp.name}: terminaron. Clasificados: ${(st.clas[cp.dest] || []).length}.`); return }
  w.ntHist = w.ntHist || []; w.ntHist.unshift(r); if (w.ntHist.length > 30) w.ntHist.length = 30;
  if (!st.mudo) c.inbox.unshift(`🏆 ${r.name}: campeón ${r.champ}${r.final ? ` (final ${r.final[2]}-${r.final[3]}${r.final[4] ? ' pen. ' + r.final[4][0] + '-' + r.final[4][1] : ''} ante ${r.runner})` : ''}.`);
  /* temporada del historial a la que pertenece (se jugó al terminarla) */
  const h = (w.hist || []).find(x => x && x.season === c.season - (cp.at && +cp.at.split(':')[0] < c.season ? 1 : 0)); if (h && Array.isArray(h.nt) && !h.nt.some(x => x.name === r.name)) h.nt.push({ name: r.name, champ: r.champ, runner: r.runner }) }
/* convocatorias: los jugadores de las selecciones que juegan en la fecha se pierden el próximo partido de su club */
function convocar(k, partidos) { const c = CAR(), st = I(), nat = new Set();
  st.comps.forEach(cp => cp.st.forEach(S => { if (S.k === 'g') S.fx.forEach(f => { if (S.md[Math.min(f[5], S.md.length - 1)] === k) { nat.add(cp.teams[f[1]]); nat.add(cp.teams[f[2]]) } });
    else if (S.at === k) S.t.forEach(t => { nat.add(cp.teams[t[0]]); nat.add(cp.teams[t[1]]) }) }));
  if (!nat.size) return []; const N = [...nat], llamados = [];
  (c.players || []).forEach(p => { if (!p.nat || !nat.has(p.nat) || p.loan === 'fuera') return; let sq = []; try { sq = mcNTSquad(p.nat) } catch (e) { } if (sq.some(x => fold(x.name) === fold(p.name))) { p.conv = p.nat; p.convN = partidos || 1; p.caps = (p.caps || 0) + (partidos > 1 ? 4 : 2); llamados.push(p) } });
  st.conv = { hasta: c.round + (partidos || 1), nat: N };
  return llamados }
/* en las fechas de la temporada (tick tras cada fecha de tu liga) */
function tick(c, fr) { const st = I(); if (!st.vs || st.vs.s !== c.season) st.vs = { s: c.season, d: [] };
  /* tu partido pendiente de una fecha anterior: si seguiste jugando con el club, se simula */
  let n = 0; while (st.pend && st.pend.r !== c.round && n++ < 30) { autoMio('Se simuló el partido de tu selección (no lo jugaste a tiempo):'); if (st.pend) st.pend.r = -1 }
  for (const sl of ['sep', 'oct', 'nov', 'ene', 'mar']) { if (fr >= FR[sl] && !st.vs.d.includes(sl)) { st.vs.d.push(sl); const k = K(c.season, sl);
      const ll = convocar(k, sl === 'ene' ? 3 : 1); fecha(k);
      const S = sel(); if (ll.length) c.inbox.unshift(`📣 Fecha FIFA de ${MES[sl].toLowerCase()}: ${ll.length === 1 ? 'convocado' : 'convocados'} ${ll.map(p => p.name + ' (' + p.nat + ')').join(', ')}. ${ll.length === 1 ? 'Se pierde' : 'Se pierden'} el próximo partido.`);
      if (S && st.pend) c.inbox.unshift(`🌍 Tu selección (${S.nat}) juega: ${st.pend.a} vs ${st.pend.b}. Jugalo en Internacional › Mi selección.`) } }
  if (fr >= .5 && !(st.of && st.of.s === c.season)) ofertas(c) }
/* al terminar la temporada: fecha de junio y torneos de verano */
function finTemporada(c) { const st = I(); const k = K(c.season, 'jun'); const antes = (c.world.ntHist || []).length; st.mudo = 1; try { fecha(k) } finally { st.mudo = 0 }
  const nuevos = (c.world.ntHist || []).slice(0, (c.world.ntHist || []).length - antes);
  if (st.of && st.of.s === c.season) st.of.l = [];
  return nuevos }
/* antes de la temporada nueva: lo que quedó pendiente de tu selección se simula y se cierra todo lo de junio */
/* (mcSeasonEnd corre dentro de mcNewSeason: la fecha de junio y los torneos se juegan ahí; si tu selección tiene un
   partido pendiente, lo podés jugar antes del primer partido de la temporada nueva; si no, se simula) */
function antesDeNueva(c) { const st = I(); (c.players || []).forEach(p => { delete p.conv; delete p.convN }); st.conv = null }

/* ------------------------------------------------------------------ tu selección */
function compDe(id) { return I().comps.find(c => c.id === id) }
function ponerResultado(ga, gb, pen) { const st = I(), p = st.pend; if (!p) return false; const cp = compDe(p.c); if (!cp) { st.pend = null; return false } const S = cp.st[p.si];
  if (S.k === 'g') { const f = S.fx[p.ref]; f[3] = ga; f[4] = gb }
  else { const t = S.t[Math.floor(p.ref / 10)], vuelta = p.ref % 10 === 1; if (!vuelta) { t[2] = ga; t[3] = gb; if (p.ko && ga === gb && pen) { t[6] = pen[0]; t[7] = pen[1] } } else { t[4] = gb; t[5] = ga; if (t[2] + t[4] === t[3] + t[5]) { const x = pen || [4, 3]; t[6] = x[1]; t[7] = x[0] } } }
  elo(p.a, p.b, ga, gb, pen, !!p.ko); const S2 = sel(); if (S2) { S2.pj = (S2.pj || 0) + 1; const yo = p.a === S2.nat, gf = yo ? ga : gb, gc = yo ? gb : ga; if (gf > gc) S2.g = (S2.g || 0) + 1; else if (gf === gc) S2.e = (S2.e || 0) + 1 }
  const k = p.k; st.pend = null; fecha(k); return true }
function autoMio(msg) { const st = I(), p = st.pend; if (!p) return; const R = rng(hash('auto|' + p.c + p.ref + (CAR() || {}).id)); st.auto = 1; const r = sim(p.a, p.b, R, !!p.ko); st.auto = 0;
  /* sim ya actualizó el ranking: se escribe el resultado sin volver a sumar */
  const cp = compDe(p.c); if (cp) { const S = cp.st[p.si]; if (S.k === 'g') { S.fx[p.ref][3] = r.g[0]; S.fx[p.ref][4] = r.g[1] } else { const t = S.t[Math.floor(p.ref / 10)]; if (p.ref % 10 === 1) { t[4] = r.g[1]; t[5] = r.g[0]; if (t[2] + t[4] === t[3] + t[5]) { t[6] = 4; t[7] = 3 } } else { t[2] = r.g[0]; t[3] = r.g[1]; if (r.pen) { t[6] = r.pen[0]; t[7] = r.pen[1] } } } }
  const S2 = sel(); if (S2) { S2.pj = (S2.pj || 0) + 1; const yo = p.a === S2.nat, gf = yo ? r.g[0] : r.g[1], gc = yo ? r.g[1] : r.g[0]; if (gf > gc) S2.g = (S2.g || 0) + 1; else if (gf === gc) S2.e = (S2.e || 0) + 1 }
  const k = p.k; st.pend = null; if (msg) (CAR().inbox || []).unshift(`🌍 ${msg} ${p.a} ${r.g[0]}-${r.g[1]} ${p.b}.`); fecha(k); return r }
/* convocatoria: 26 de la nacionalidad (por defecto, los mejores por puesto) */
function pool(nat) { const c = CAR(), d = window.mcDB ? mcDB() : { list: [] }, mine = new Set((c.players || []).map(p => fold(p.name))), out = [], seen = new Set();
  (c.players || []).forEach(p => { if (p.nat === nat) { seen.add(fold(p.name)); out.push({ name: p.name, pos: p.pos, rating: p.rating, age: p.age, club: c.club }) } });
  d.list.forEach(o => { if (o.nat !== nat) return; const k = fold(o.name); if (seen.has(k) || mine.has(k)) return; seen.add(k); out.push({ name: o.name, pos: o.pos, rating: o.rating, age: o.age, club: o.club }) });
  return out.sort((a, b) => b.rating - a.rating) }
function convocados(S) { const P = pool(S.nat), by = new Map(P.map(p => [fold(p.name), p]));
  if (Array.isArray(S.conv) && S.conv.length) { const l = S.conv.map(n => by.get(fold(n))).filter(Boolean); if (l.length >= 11) return l }
  return (window.mcNTSquad ? mcNTSquad(S.nat) : P.slice(0, 26)).map(x => by.get(fold(x.name)) || x) }
function onceDe(S) { const cv = convocados(S), by = new Map(cv.map(p => [fold(p.name), p]));
  if (Array.isArray(S.once) && S.once.length === 11) { const o = S.once.map(n => by.get(fold(n))).filter(Boolean); if (o.length === 11 && o.some(p => p.pos === 'POR')) return o }
  const ord = window.mcOrderXI ? mcOrderXI(cv.map(p => [p.name, p.pos, p.rating, p])).map(x => x[3]) : cv; return ord.slice(0, 11) }
const jug = p => ({ name: p.name, pos: p.pos, grl: p.rating, age: p.age });
function jugarMio() { const st = I(), p = st.pend, S = sel(); if (!p || !S) return false;
  const yoLocal = p.a === S.nat, rival = yoLocal ? p.b : p.a, once = onceDe(S), resto = convocados(S).filter(x => !once.some(o => fold(o.name) === fold(x.name))), mios = once.concat(resto).map(jug);
  const suyos = (window.mcNTSquad ? mcNTSquad(rival) : []).map(x => ({ name: x.name, pos: x.pos, grl: x.rating, age: x.age }));
  const cp = compDe(p.c), tit = cp ? cp.name : 'Selección', tac = { formation: S.form || '4-3-3', style: S.estilo || 'balanced' };
  if (!window.MCPartido) { autoMio(''); return false }
  const ok = MCPartido.jugar({ local: p.a, visitante: p.b, propio: yoLocal ? 'local' : 'visitante', plantel: { local: yoLocal ? mios : suyos, visitante: yoLocal ? suyos : mios }, tactica: yoLocal ? { local: tac } : { visitante: tac },
    neutral: cp && cp.tipo === 'final', titulo: tit, competicion: tit, volver: 'Volver a Internacional',
    alTerminar: res => { if (!res || !res.v3) { aviso('El partido no terminó: sigue pendiente.'); abrir('sel'); return } let pen = null; if (p.ko && res.gl === res.gv) { const R = rng(hash('pen|' + p.c + p.ref)); const x = 3 + Math.floor(R() * 3), y = 3 + Math.floor(R() * 3); pen = [x === y ? x + 1 : x, y] }
      ultimo = { a: p.a, b: p.b, ga: res.gl, gb: res.gv, pen, v3: true }; ponerResultado(res.gl, res.gv, pen); try { save() } catch (e) { } aviso(`${p.a} ${res.gl} - ${res.gv} ${p.b}${pen ? ` (pen. ${pen[0]}-${pen[1]})` : ''}`); abrir('sel') } });
  if (ok) setTimeout(() => { try { window.mcVerPartido && mcVerPartido() } catch (e) { } }, 150);
  return ok }
let ultimo = null;
/* reputación: nivel del club, títulos y confianza de la directiva */
function reputacion(c) { let r = 60; try { r = window.mcClubStrength ? mcClubStrength(c.club) : 60 } catch (e) { }
  const tit = (c.world && c.world.hist || []).filter(h => h && h.league && String(h.league).includes(c.club)).length; return Math.round(r + tit * 2 + ((+c.board || 50) - 50) / 6) }
function ofertas(c, forzar) { const st = I(); st.of = { s: c.season, l: [] }; if (sel() && !forzar) return st.of.l;
  const rep = reputacion(c), R = rng(hash('ofsel|' + c.season + c.id)), rk = naciones(null), [a, b] = rep >= 84 ? [0, 12] : rep >= 78 ? [6, 26] : rep >= 72 ? [18, 45] : rep >= 66 ? [35, 80] : [60, 140];
  const cand = rk.slice(a, b).filter(n => !(sel() && sel().nat === n)); for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]] }
  st.of.l = cand.slice(0, 2); st.of.rep = rep;
  if (st.of.l.length) c.inbox.unshift(`📨 Ofertas para dirigir una selección: ${st.of.l.join(' y ')}. Respondé en Internacional › Mi selección.`); return st.of.l }
function aceptar(nat) { const c = CAR(), st = I(); if (!st.of || !st.of.l.includes(nat)) return false; c.sel = { nat, desde: c.season, conv: null, once: null, form: '4-3-3', pj: 0, g: 0, e: 0 }; st.of.l = [];
  c.inbox.unshift(`🌍 Sos el nuevo entrenador de ${nat}. Armá la convocatoria en Internacional › Mi selección.`); try { save() } catch (e) { } return true }
function renunciar() { const c = CAR(); if (!c.sel) return; const n = c.sel.nat; if (I().pend) autoMio(''); c.sel = null; c.inbox.unshift(`Dejaste de dirigir a ${n}.`); try { save() } catch (e) { } }

/* ------------------------------------------------------------------ pantalla Internacional */
const V = { tab: 'comp', cid: null, fase: null };
const bandera = n => `<span class="ecFlag">${flag(n)}</span>`;
function filaR(h, a, x, y, pen, yo) { return `<div class="ecFx${yo ? ' yo' : ''}"><span class="h">${esc(h)} ${bandera(h)}</span><b class="${x == null ? 'p' : ''}">${x == null ? 'vs' : x + ' - ' + y}${pen ? `<small style="display:block;font-size:11px;color:var(--eb-tx2)">pen. ${pen[0]}-${pen[1]}</small>` : ''}</b><span class="a">${bandera(a)} ${esc(a)}</span></div>` }
function tablaG(cp, S, gi, yo) { const t = tabla(cp, S, gi); return `<div class="tw"><table class="ebT ecT"><thead><tr><th>#</th><th class="cl">Selección</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>DG</th><th>Pts</th></tr></thead><tbody>${t.map((r, i) => `<tr class="${r.n === yo ? 'yo' : ''}"><td>${i + 1}</td><td class="cl">${bandera(r.n)}<span>${esc(r.n)}</span></td><td>${r.pj}</td><td>${r.g}</td><td>${r.e}</td><td>${r.p}</td><td>${r.dg > 0 ? '+' : ''}${r.dg}</td><td><b>${r.pts}</b></td></tr>`).join('')}</tbody></table></div>` }
function vistaComp(cp) { const yo = (sel() || {}).nat, out = [];
  if (cp.champ && cp.champ !== '—') out.push(`<div class="ebCard camp"><span class="ecFlag">${flag(cp.champ)}</span><div><small>Campeón</small><b>${esc(cp.champ)}</b></div></div>`);
  const fases = cp.st.map((S, i) => [S, i]); if (V.fase == null || !cp.st[V.fase]) V.fase = Math.max(0, cp.st.findIndex(S => !S.fin)); if (V.fase < 0) V.fase = cp.st.length - 1;
  out.push(`<div class="ecTabs" role="tablist">${fases.map(([S, i]) => `<button role="tab" class="${V.fase === i ? 'on' : ''}" onclick="MCInter.fase(${i})">${esc(S.n)}</button>`).join('')}</div>`);
  const S = cp.st[V.fase] || cp.st[0];
  if (S.k === 'g') { const pr = S.md.length ? `<p class="ecNota">${S.md[0] === S.md[S.md.length - 1] ? kTxt(S.md[0]) : kTxt(S.md[0]) + ' a ' + kTxt(S.md[S.md.length - 1])} · ${S.md.length > 3 ? 'ida y vuelta' : 'una rueda'}</p>` : '';
    out.push(pr + S.g.map((_, gi) => `<h2>${S.g.length > 1 ? 'Grupo ' + String.fromCharCode(65 + gi) : esc(S.n)}</h2>` + tablaG(cp, S, gi, yo)).join(''));
    const r = S.fx.filter(f => f[3] != null).slice(-12).reverse(); if (r.length) out.push(`<h2>Últimos resultados</h2><div class="ecFxs">${r.map(f => filaR(cp.teams[f[1]], cp.teams[f[2]], f[3], f[4], null, cp.teams[f[1]] === yo || cp.teams[f[2]] === yo)).join('')}</div>`);
    const prox = S.fx.filter(f => f[3] == null).slice(0, 8); if (prox.length) out.push(`<h2>Próximos partidos · ${kTxt(S.md[Math.min(prox[0][5], S.md.length - 1)])}</h2><div class="ecFxs">${prox.map(f => filaR(cp.teams[f[1]], cp.teams[f[2]], null, null, null, cp.teams[f[1]] === yo || cp.teams[f[2]] === yo)).join('')}</div>`) }
  else { out.push(`<p class="ecNota">${kTxt(S.at)}${S.ida ? ' · ida y vuelta' : ''}</p><div class="ecFxs">${S.t.map((t, j) => { const n = cp.teams;
      if (S.ida) return filaR(n[t[0]], n[t[1]], t[2] == null ? null : t[2] + (t[4] || 0), t[2] == null ? null : t[3] + (t[5] || 0), t[6] != null ? [t[6], t[7]] : null, n[t[0]] === yo || n[t[1]] === yo);
      return (S.p3f && j === 1 ? '<div class="ecNota" style="padding:6px 10px 0">Tercer puesto</div>' : '') + filaR(n[t[0]], n[t[1]], t[2], t[3], t[6] != null ? [t[6], t[7]] : null, n[t[0]] === yo || n[t[1]] === yo) }).join('')}</div>`) }
  if (cp.tipo === 'elim' && I().clas && I().clas[cp.dest]) out.push(`<h2>Clasificados</h2><p class="ecNota">${I().clas[cp.dest].map(esc).join(', ')}</p>`);
  return out.join('') }
function listaComps() { const st = I(), c = CAR(); asegurar(c.season); const act = st.comps.slice().sort((a, b) => (a.tipo === 'final' ? 0 : 1) - (b.tipo === 'final' ? 0 : 1) || a.y - b.y);
  const hist = (c.world.ntHist || []).slice(0, 12);
  const prox = []; for (let s = c.season; s <= c.season + 3; s++) torneosDe(s).forEach(x => prox.push(x));
  return `<h2>En juego</h2><div class="ecLst">${act.map(cp => { const S = cp.st.find(x => !x.fin) || cp.st[cp.st.length - 1]; const cuando = S ? (S.k === 'g' ? kTxt(S.md[Math.min((S.fx.find(f => f[3] == null) || [0, 0, 0, 0, 0, S.md.length - 1])[5], S.md.length - 1)]) : kTxt(S.at)) : '';
      return `<button class="ecIt" onclick="MCInter.ver('${esc(cp.id)}')"><div class="t"><b>${esc(cp.name)}</b><small>${esc(S ? S.n : '')} · ${esc(cuando)}</small></div>${cp.champ && cp.champ !== '—' ? `<span class="tag ok">${esc(cp.champ)}</span>` : ''}</button>` }).join('') || '<p class="vacio">No hay competiciones en juego.</p>'}</div>
   <h2>Próximos torneos</h2><div class="ecLst">${prox.filter(x => !st.comps.some(cp => cp.id === x.t + x.y) && !(st.listo || []).includes(x.t + x.y)).map(x => `<div class="ecIt"><div class="t"><b>${esc(TOR[x.t].nom(x.y))}</b><small>${kTxt(x.at)} · ${TOR[x.t].n} selecciones</small></div></div>`).join('')}</div>
   ${hist.length ? `<h2>Campeones</h2><div class="ecLst">${hist.map(h => `<div class="ecIt"><span class="ecFlag">${flag(h.champ)}</span><div class="t"><b>${esc(h.name)}</b><small>${esc(h.champ)}${h.runner ? ' · final ante ' + esc(h.runner) : ''}</small></div></div>`).join('')}</div>` : ''}` }
function vistaRanking() { const P = pts(), cf = V.cf || ''; const r = naciones(cf || null).slice(0, 60);
  return `<label class="ecSl"><span>Confederación</span><select onchange="MCInter.conf(this.value)">${['', 'UEFA', 'CONMEBOL', 'CONCACAF', 'AFC', 'CAF', 'OFC'].map(x => `<option value="${x}"${x === cf ? ' selected' : ''}>${x || 'Mundial'}</option>`).join('')}</select></label>
   <ol class="ecRk">${r.map((n, i) => `<li class="${(sel() || {}).nat === n ? 'yo' : ''}"><i>${i + 1}</i><span class="ecFlag">${flag(n)}</span><span><b>${esc(n)}</b><small>${esc(confOf(n))}</small></span><em>${P[n] || ''}</em></li>`).join('')}</ol>` }
function vistaSel() { const c = CAR(), st = I(), S = sel();
  if (!S) { const of = st.of && st.of.s === c.season ? st.of.l : [];
    return `<div class="ecKpi"><div><small>Tu reputación</small><b>${reputacion(c)}</b></div><div><small>Ofertas</small><b>${of.length}</b></div></div>
     ${of.length ? `<div class="ecLst">${of.map(n => `<div class="ecIt"><span class="ecFlag">${flag(n)}</span><div class="t"><b>${esc(n)}</b><small>${esc(confOf(n))} · ${naciones(null).indexOf(n) + 1}º del ranking</small></div><button class="ecBtn" style="width:auto;margin:0;padding:0 14px;height:38px" onclick="MCInter.aceptar('${esc(n)}')">Aceptar</button></div>`).join('')}</div><button class="ecBtn" onclick="MCInter.rechazar()">Rechazar ofertas</button>`
      : '<p class="vacio">Las federaciones ofrecen el cargo a mitad de temporada, según tu reputación (nivel del club, títulos y confianza de la directiva).</p>'}` }
  const cv = convocados(S), once = onceDe(S), p = st.pend, cp = p && compDe(p.c);
  const prox = []; st.comps.forEach(x => x.st.forEach(Sx => { if (Sx.k === 'g') Sx.fx.forEach(f => { if (f[3] == null && (x.teams[f[1]] === S.nat || x.teams[f[2]] === S.nat)) prox.push([Sx.md[Math.min(f[5], Sx.md.length - 1)], x.name, x.teams[f[1]], x.teams[f[2]]]) }); else if (!Sx.fin) Sx.t.forEach(t => { if (t[2] == null && (x.teams[t[0]] === S.nat || x.teams[t[1]] === S.nat)) prox.push([Sx.at, x.name, x.teams[t[0]], x.teams[t[1]]]) }) }));
  prox.sort((a, b) => IX(a[0]) - IX(b[0]));
  let h = `<div class="ebCard camp"><span class="ecFlag" style="font-size:30px">${flag(S.nat)}</span><div><small>Seleccionador desde ${S.desde}</small><b>${esc(S.nat)}</b></div></div>
   <div class="ecKpi"><div><small>Ranking</small><b>${naciones(null).indexOf(S.nat) + 1}º</b></div><div><small>Partidos</small><b>${S.pj || 0}</b></div><div><small>Ganados</small><b>${S.g || 0}</b></div></div>`;
  if (p) h += `<h2>Próximo partido · ${esc(cp ? cp.name : '')}</h2><div class="ecFxs">${filaR(p.a, p.b, null, null, null, true)}</div><button class="ecBtn pri" data-pri onclick="MCInter.jugar()">${IC.play}Jugar partido</button><button class="ecBtn" onclick="MCInter.simular()">${IC.sim}Simular</button>`;
  else if (prox.length) h += `<h2>Próximos partidos</h2><div class="ecFxs">${prox.slice(0, 4).map(x => `<div class="ecNota" style="padding:8px 10px 0">${esc(x[1])} · ${kTxt(x[0])}</div>` + filaR(x[2], x[3], null, null, null, true)).join('')}</div>`;
  else h += `<p class="vacio">Tu selección no tiene partidos programados.</p>`;
  if (ultimo) h += `<p class="ecNota" style="margin-top:10px">Último: ${esc(ultimo.a)} ${ultimo.ga}-${ultimo.gb} ${esc(ultimo.b)}${ultimo.pen ? ` (pen. ${ultimo.pen[0]}-${ultimo.pen[1]})` : ''}</p>`;
  const P = pool(S.nat).slice(0, 60), enC = new Set(cv.map(x => fold(x.name))), enO = new Set(once.map(x => fold(x.name)));
  h += `<h2>Once titular</h2><div class="ecBox">${once.map((x, i) => `<div class="ecJug"><i style="font-style:normal;color:var(--eb-tx2)">${i + 1}</i><div class="n"><b>${esc(x.name)}</b><small>${esc(x.club || '')}</small></div><span class="ps">${esc(x.pos)}</span><span class="gr">${x.rating}</span><span></span></div>`).join('')}</div>
   <label class="ecSl" style="margin-top:12px"><span>Formación</span><select onchange="MCInter.form(this.value)">${['4-3-3', '4-4-2', '4-2-3-1', '3-5-2', '5-3-2', '4-1-4-1', '3-4-3'].map(f => `<option${f === (S.form || '4-3-3') ? ' selected' : ''}>${f}</option>`).join('')}</select></label>
   <h2>Convocatoria · ${cv.length} de 26</h2><p class="ecNota">Marcá a los convocados. "Once" lo pone de titular.</p><div class="ecBox">${P.map(x => { const k = fold(x.name), on = enC.has(k);
     return `<div class="ecJug"><button class="ck${on ? ' on' : ''}" onclick="MCInter.conv(${esc(JSON.stringify(x.name))})" aria-label="Convocar" aria-pressed="${on}">${IC.check}</button><div class="n"><b>${esc(x.name)}</b><small>${esc(x.club || '')} · ${x.age} años</small></div><span class="ps">${esc(x.pos)}</span><span class="gr">${x.rating}</span>${on ? `<button class="ac" onclick="MCInter.titular(${esc(JSON.stringify(x.name))})">${enO.has(k) ? 'Once ✓' : 'Once'}</button>` : '<span></span>'}</div>` }).join('')}</div>
   <button class="ecBtn" onclick="MCInter.auto()">Convocatoria automática</button><button class="ecBtn" onclick="if(confirm('¿Dejar la selección?'))MCInter.renunciar()">Dejar la selección</button>`;
  return h }
function abrir(tab) { const c = CAR(); if (!c) return; if (tab) V.tab = tab; asegurar(c.season);
  let body = ''; const T = [['comp', 'Competiciones'], ['sel', 'Mi selección'], ['rank', 'Ranking']];
  if (V.tab === 'comp') { const cp = V.cid && (compDe(V.cid)); body = cp ? `<button class="ecBtn" style="margin:0 0 12px" onclick="MCInter.ver(null)">${IC.atras}Todas las competiciones</button><h2 style="margin-top:0">${esc(cp.name)}</h2>` + vistaComp(cp) : listaComps() }
  else if (V.tab === 'sel') body = vistaSel(); else body = vistaRanking();
  let el = document.getElementById('ecInter'); const y = el ? el.scrollTop : 0; if (el) el.remove();
  el = document.createElement('div'); el.id = 'ecInter'; el.className = 'ebPan'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Internacional');
  el.innerHTML = `<div class="ebIn"><header class="ebHd"><button class="bk" onclick="MCInter.cerrar()" aria-label="Volver">${IC.atras}</button><h1>Internacional</h1><span></span></header><div class="ebBody"><div class="ecTabs" role="tablist">${T.map(t => `<button role="tab" class="${V.tab === t[0] ? 'on' : ''}" onclick="MCInter.abrir('${t[0]}')">${t[1]}${t[0] === 'sel' && I().pend ? ' ·' : ''}</button>`).join('')}</div>${body.replace('<div class="ecTabs"', '<div class="ecTabs ecSub"').replace('role="tablist"', 'role="group"')}</div></div>`;
  document.body.appendChild(el); el.scrollTop = y }
function aviso(t) { const o = document.getElementById('ecAviso'); if (o) o.remove(); const d = document.createElement('div'); d.id = 'ecAviso'; d.className = 'ecAviso'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600) }
function cerrar() { const e = document.getElementById('ecInter'); if (e) e.remove() }

window.MCInter = {
  on: () => !!CAR(), tick, finTemporada, antesDeNueva, fecha, asegurar, torneosDe, nuevoTorneo, nuevaNL, nuevaElim, avanzar, tabla, estado: I, naciones, reputacion, ofertas, aceptar, renunciar, convocados, onceDe, pool,
  pendiente: () => I().pend, jugar: jugarMio,
  /* vista de una competición para otras pantallas (modo Federación): fn = función a la que llaman las pestañas de fase */
  vista(cp, fase, fn) { V.fase = fase == null ? null : fase; return vistaComp(cp).replace(/MCInter\.fase\(/g, (fn || 'MCInter.fase') + '(') }, simular() { const r = autoMio('Partido simulado:'); try { save() } catch (e) { } abrir('sel'); return r }, resultado: ponerResultado,
  abrir(t) { if (t) V.cid = V.tab === t ? V.cid : null; abrir(t) }, cerrar, ver(id) { V.cid = id; V.fase = null; abrir('comp') }, fase(i) { V.fase = i; abrir() }, conf(x) { V.cf = x; abrir() },
  aceptar(n) { const r = aceptar(n); abrir('sel'); return r }, rechazar() { const st = I(); if (st.of) st.of.l = []; abrir('sel') }, renunciar() { renunciar(); abrir('sel') },
  conv(n) { const S = sel(); if (!S) return; const l = convocados(S).map(x => x.name); const i = l.findIndex(x => fold(x) === fold(n)); if (i >= 0) { if (l.length <= 18) { aviso('Mínimo 18 convocados.'); return } l.splice(i, 1); if (S.once) S.once = S.once.filter(x => fold(x) !== fold(n)) } else { if (l.length >= 26) { aviso('Máximo 26 convocados.'); return } l.push(n) } S.conv = l; NACK = ''; try { save() } catch (e) { } abrir() },
  titular(n) { const S = sel(); if (!S) return; let o = onceDe(S).map(x => x.name); const i = o.findIndex(x => fold(x) === fold(n)); if (i >= 0) { aviso('Ya es titular: tocá a otro para reemplazarlo.'); return } const cv = convocados(S), p = cv.find(x => fold(x.name) === fold(n)); if (!p) return;
    const j = o.map((x, k) => [cv.find(y => fold(y.name) === fold(x)), k]).filter(([x]) => x && x.pos === p.pos).sort((a, b) => a[0].rating - b[0].rating)[0]; o[j ? j[1] : o.length - 1] = p.name; S.once = o; try { save() } catch (e) { } abrir() },
  form(f) { const S = sel(); if (S) { S.form = f; try { save() } catch (e) { } } }, auto() { const S = sel(); if (S) { S.conv = null; S.once = null; NACK = ''; try { save() } catch (e) { } abrir() } },
  /* para pruebas: juega una fase final completa con el formato real (no se guarda) */
  torneoCompleto(t, y) { const st = I(), bk = JSON.stringify({ c: st.comps, l: st.listo, p: st.pend, h: (CAR().world.ntHist || []).length }); const cp = nuevoTorneo(t, y, K(y - 1, t === 'asia' ? 'ene' : 'jun')); if (!cp) return null; const S0 = CAR().sel; CAR().sel = null;
    avanzar(cp, cp.at, rng(hash('prueba' + t + y))); CAR().sel = S0; return cp }
};

/* ---------- enganches con el ciclo de la temporada (js/mc10-mundo.js llama a MCInter.tick / finTemporada) ---------- */
/* los convocados de la IA de tu liga se pierden el próximo partido (por país; se calcula, no se guarda la lista) */
(function () { const o = window.mcIAPlantel; if (typeof o !== 'function' || o.__ec) return; let MAP = null, MK = '';
  const w = function (club, rows) { const c = CAR(); try { const st = c && c.world && c.world.int; if (st && st.conv && c.round < st.conv.hasta && Array.isArray(rows) && rows.length > 11 && club !== c.club) {
      const k = st.conv.nat.join(',') + '|' + c.season + '|' + ((c.world && c.world.mv) || 0); if (MK !== k) { MK = k; MAP = new Set(); st.conv.nat.forEach(n => { try { mcNTSquad(n).forEach(x => { if (x.club !== c.club) MAP.add(fold(x.name)) }) } catch (e) { } }) }
      const fuera = rows.filter(r => MAP.has(fold(r[0]))); if (fuera.length) { const quedan = rows.filter(r => !MAP.has(fold(r[0]))); if (quedan.length >= 11 && quedan.some(r => r[1] === 'POR')) rows = quedan } } } catch (e) { }
    return o.call(this, club, rows) }; w.__ec = 1; window.mcIAPlantel = w })();
/* antes de la temporada nueva se cierra lo pendiente */
(function () { const o = window.mcNewSeason; if (typeof o !== 'function' || o.__ec) return; const w = function () { const c = CAR(); try { if (c && c.world && c.world.int) antesDeNueva(c) } catch (e) { console.warn('MCInter nueva', e) } return o.apply(this, arguments) }; w.__ec = 1; window.mcNewSeason = w })();
(function () { const o = window.go; if (typeof o !== 'function' || o.__eci) return; const w = function () { try { if (!(window.MCPartido && MCPartido.activo())) cerrar() } catch (e) { } return o.apply(this, arguments) }; w.__eci = 1; window.go = w })();
})();
