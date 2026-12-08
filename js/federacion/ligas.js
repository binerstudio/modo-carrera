/* ===== MODO CARRERA 12.24 · MODO FEDERACIÓN · LIGAS DEL PAÍS (motor) =====
   Todo lo de las ligas de la federación, sobre lo que ya existe:
   - Formatos, tablas, desempates, playoffs, ascensos, promedios, promoción, reducido, Apertura/Clausura y tabla anual:
     js/competiciones/formatos.js (MCFormatos). Acá solo se arma el descriptor y se le pasa un simulador propio.
   - Clásicos: js/competiciones/clasicos.js (MCClasicos). Juveniles para completar los cupos: js/etapa-c/cantera.js (MCCantera).
   - Cada partido de liga y copa se simula con la alineación de cada club armada según las reglas de su división
     (cupo de extranjeros en el plantel y en cancha, cantidad de cambios, plantel máximo, juveniles obligatorios,
     amarillas para la suspensión, VAR, sanciones sin público) y con la fuerza del club en la federación.
   - Los cambios de estructura se anotan como pendientes, se confirman (los grandes se votan entre los clubes)
     y se aplican al cerrar la temporada. Las sanciones y la identidad (nombres, colores) rigen en el momento. */
(function () {
'use strict';
const M = () => window.MCFed, FM = () => window.MCFormatos;
const I = () => M()._int;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
const fold = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 };
const rng = seed => { let a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } };
const poisson = (l, R) => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= R() } while (p > L); return k - 1 };
const nombreOk = n => n.length >= 3 && n.length <= 50 && !/[<>"]/.test(n);

/* ---------- catálogos (textos de la interfaz) ---------- */
const TIPOS = { largo: 'Torneo largo', cortos: 'Apertura y Clausura', playoff: 'Liga + playoffs', grupos: 'Grupos + eliminación', fases: 'Fase campeonato y fase descenso' };
const PTS = { '3-1-0': '3-1-0', '2-1-0': '2-1-0', bonus: 'Bonus ofensivo', penales: 'Penales tras empate' };
const DESEMP = { pts: 'Puntos', dg: 'Diferencia de gol', gf: 'Goles a favor', dir: 'Enfrentamiento directo', g: 'Partidos ganados', pp: 'Menos derrotas', nombre: 'Orden alfabético', sorteo: 'Sorteo' };
const TOPE = { no: 'Sin tope', salarial: 'Tope salarial', fairplay: 'Fair play financiero' };
const REPARTO = { merito: 'Por mérito', igualitario: 'Igualitario', mixto: 'Mitad y mitad' };
const SANC = { puntos: 'Quita de puntos', admin: 'Descenso administrativo', publico: 'Partidos sin público' };
const FORMAS = { escudo: 'Escudo', circulo: 'Círculo', hex: 'Hexágono', banda: 'Banda' };
const FMT0 = n => ({ n, tipo: 'largo', ruedas: 2, final: 1, po: 4, grupos: 2, clas: 2, camp: 6, arrastre: 'todo', pts: '3-1-0', des: ['pts', 'dg', 'gf', 'dir', 'nombre'] });
const REG0 = () => ({ extP: 6, extC: 5, cambios: 5, plantel: 30, juv: 0, tope: 'no', var: 1, inv: 1, amar: 5, reserva: 0, juvenil: 0 });
const FR0 = () => ({ bajan: 2, suben: null, por: 'tabla', promN: 3, promo: 0, red: 0, finZ: 0, cerrada: 0 });
/* límites de equipos por zona cuando los ascensos no coinciden con los descensos (el máximo es el del editor de formato) */
const MINZ = 4, MAXZ = 40;
const CAL0 = () => ({ tipo: 'europeo', libres: 1, semana: 0, clasico: 0 });
const PAL = [['#1f4e9a', '#ffffff'], ['#0f6b3a', '#f3c84b'], ['#8a1c1c', '#ffffff'], ['#2b2b2b', '#e0e0e0'], ['#5a2d82', '#ffffff'], ['#0b5c73', '#f0f0f0']];
/* avance de las ligas en cada fecha FIFA (europeo: agosto a mayo; año calendario: febrero a diciembre) */
const RITMO = { europeo: { sep: .1, oct: .24, nov: .4, ene: .55, mar: .74 }, anual: { sep: .2, oct: .32, nov: .45, ene: .45, mar: .6 } };

/* ---------- utilidades del estado ---------- */
const D = (X, id) => X.divs.find(d => d.id === id) || null;
const niveles = X => [...new Set(X.divs.map(d => d.lv))].sort((a, b) => a - b);
const zonas = (X, lv) => X.divs.filter(d => d.lv === lv);
const divDe = (X, n) => X.divs.find(d => d.eq.includes(n)) || null;
const todos = X => X.divs.flatMap(d => d.eq);
/* cuántos suben y bajan en una frontera. suben = directos + reducido + final entre zonas; la promoción es un cruce
   (si gana el de abajo, sube él y baja el de arriba), así que no cambia los tamaños. suben null = automático:
   los directos completan los descensos (como antes de 12.24.4, así las partidas guardadas siguen igual). */
function cuentaFr(X, lv, fr) { fr = fr || X.fr[lv]; const lvs = niveles(X), i = lvs.indexOf(lv), zsN = zonas(X, lv).length, infN = i >= 0 && i < lvs.length - 1 ? zonas(X, lvs[i + 1]).length : 0;
  if (!fr || fr.cerrada || !infN) return { bajan: 0, dir: 0, finZ: 0, red: 0, promo: 0, suben: 0, auto: 1 };
  const bajan = (+fr.bajan || 0) * zsN, finZ = fr.finZ && infN > 1 ? 1 : 0, red = +fr.red >= 2 ? 1 : 0, auto = fr.suben == null || fr.suben === '';
  const dir = auto ? Math.max(0, bajan - finZ - red) : Math.max(0, Math.round(+fr.suben) || 0);
  return { bajan, dir, finZ, red, promo: +fr.promo || 0, suben: dir + finZ + red, auto: auto ? 1 : 0 } }
/* tamaño de cada nivel la temporada siguiente con las reglas actuales (o con cambio = {lv: frontera} para el editor) */
function proyeccion(X, cambio) { const lvs = niveles(X), out = lvs.map(lv => { const zs = zonas(X, lv), antes = zs.reduce((a, d) => a + d.eq.length, 0); return { lv, zonas: zs.length, antes, despues: antes, min: MINZ * zs.length, max: MAXZ * zs.length } });
  lvs.slice(0, -1).forEach((lv, i) => { const c = cuentaFr(X, lv, cambio && cambio[lv] ? cambio[lv] : X.fr[lv]), dl = c.suben - c.bajan; out[i].despues += dl; out[i + 1].despues -= dl });
  out.forEach(o => { const z = o.zonas > 1 ? ` (${o.zonas} zonas: entre ${o.min} y ${o.max})` : ''; o.mal = o.despues < o.min ? `El nivel ${o.lv} quedaría con ${o.despues} equipos: el mínimo es ${MINZ} por zona${z}.` : o.despues > o.max ? `El nivel ${o.lv} quedaría con ${o.despues} equipos: el formato admite hasta ${MAXZ} por zona${z}.` : '' }); return out }
const club = (X, n) => X.club[n] || (X.club[n] = { fin: finInicial(X, n), sanc: [] });
function finInicial(X, n) { let f = 60; try { f = M().fuerzaBase(X, n) } catch (e) { } return r1(clamp(1.5 + (f - 55) * .35, .5, 25)) }
function nuevoId(X, pre) { const ids = [].concat(X.divs.map(d => d.id), (X.copas || []).map(c => c.id), (X.pend || []).map(p => p.d && p.d.id).filter(Boolean)); let i = 0; while (ids.includes(pre + i)) i++; return pre + i }
function ide0(i, sigla) { const p = PAL[i % PAL.length]; return { c1: p[0], c2: p[1], forma: 'escudo', sigla: String(sigla || '').slice(0, 3).toUpperCase(), spon: '' } }
const sigla = n => String(n).split(/\s+/).filter(w => w.length > 2 || /\d/.test(w)).map(w => w[0]).join('').slice(0, 3).toUpperCase() || String(n).slice(0, 2).toUpperCase();

/* valor de mercado de la TV de una división (M€ por temporada) */
function mercado(X, d) { let nv = 60; try { nv = M().nivelMedio(X, d.lv) } catch (e) { } const base = X.base * .12 * Math.pow(.42, d.lv - 1) * Math.max(.35, 1 + (nv - 62) / 30);
  const zs = zonas(X, d.lv).length || 1; return r1(Math.max(.3, base / zs * (1 + (X.rep || 50) / 250) * (d.reg && d.reg.var ? 1.03 : 1) * (X.cal && X.cal.clasico ? 1.04 : 1))) }
function eco0(X, d) { const m = mercado(X, d); return { tv: r1(m * .7), rep: X.pol && X.pol.tv === 'igualitario' ? 'igualitario' : 'merito', premio: r1(Math.max(.2, m * .12)), asc: r1(Math.max(.1, m * .05)), desc: r1(Math.max(0, m * .03)), spon: '', sponM: r1(Math.max(.1, m * .1)) } }

/* ---------- migración / estado inicial ---------- */
/* reglas reales del país (MC_DIVS.reglas) → fronteras de la federación */
function frontera(X, lv, rg) { const f = FR0(); if (!rg) { const n = zonas(X, lv).reduce((a, d) => a + d.eq.length, 0); f.bajan = clamp(Math.round(n / 8), 1, 3); return f }
  /* bajan de las reglas reales; la final entre ganadores de zona, el reducido (el primer playoff de los de abajo) y la promoción (si juegan los de arriba) */
  const r = FM().normRegla(rg), cods = p => p.cruces.filter(Boolean).map(s => String(s));
  f.bajan = Math.max(1, r.bajan || 1);
  (r.playoffs || []).forEach(p => { const c = cods(p); if (c.some(s => r.sup.includes(s.split(':')[0]))) { f.promo = Math.min(3, f.promo + 1); return }
    if (r.inf.length > 1 && c.length >= 2 && c.every(s => s.split(':')[1] === '1') && !f.finZ) { f.finZ = 1; return }
    if (!f.red) f.red = clamp(c.length - c.length % 2, 2, 8) });
  if (r.faseAscenso && !f.red) f.red = clamp((r.faseAscenso.equipos || 4) - (r.faseAscenso.equipos || 4) % 2, 2, 8);
  const tot = f.bajan * (r.sup.length || 1); if (tot < f.finZ + (f.red ? 1 : 0)) f.bajan = Math.ceil((f.finZ + (f.red ? 1 : 0)) / (r.sup.length || 1)); return f }
function inicial(X) { X.v = 2; const R = window.MC_DIVR, P = R && R.paises && R.paises[X.pais], reglas = ((window.MC_DIVS && MC_DIVS.reglas) || []).filter(r => r.pais === X.pais);
  X.divs.forEach((d, i) => { const f = d.fmt || {}; const nf = FMT0(d.eq.length); nf.ruedas = clamp(+f.ruedas || 2, 1, 3);
    if (f.tipo === 'liga-playoff') { nf.tipo = 'playoff'; nf.po = clamp(+f.playoff || 4, 2, 16) }
    /* el formato real del país si los datos lo dicen (Apertura/Clausura, playoff) */
    try { const L = typeof LEAGUES !== 'undefined' ? LEAGUES : window.LEAGUES; const lg = L && L[d.key]; const m = lg && lg.mc10; if (m && m.torneosCortos && !f.tipo) { nf.tipo = 'cortos'; nf.ruedas = 1 } } catch (e) { }
    d.fmt = nf; d.reg = d.reg || REG0(); d.ide = d.ide || ide0(i, sigla(d.n)); d.hist = d.hist || []; delete d.prox });
  X.fr = {}; niveles(X).slice(0, -1).forEach(lv => { const cods = zonas(X, lv).map(d => R && d.key ? R.key2code && R.key2code[d.key] : null).filter(Boolean);
    const rg = reglas.find(r => (r.sup || []).some(c => cods.includes(c))); X.fr[lv] = frontera(X, lv, rg) });
  /* los descensos que traía el formato viejo */
  X.divs.forEach(d => { const b = d.fmt && d._bajan; if (b != null && X.fr[d.lv]) X.fr[d.lv].bajan = b });
  X.divs.forEach(d => d.eco = d.eco || eco0(X, d));
  X.cal = X.cal || CAL0(); X.club = X.club || {}; X.reg = X.reg || []; X.pend = X.pend || []; X.votos = X.votos || []; X.borrados = X.borrados || [];
  X.copas = X.copas || copasIniciales(X); X.cupos = X.cupos || cuposIniciales(X); todos(X).forEach(n => club(X, n)); return X }
function copasIniciales(X) { const c = X.comp || { copa: 1, super: 1, torneos: [] }, out = [];
  out.push({ id: 'c0', n: 'Copa ' + X.pais, tipo: 'copa', niveles: niveles(X).slice(0, 2), fmt: { tipo: 'ko', partidos: 1, final: 1, sede: 'final' }, premio: r1(Math.max(.3, X.base * .02)), ide: ide0(3, 'CP'), hist: [], activo: c.copa ? 1 : 0 });
  out.push({ id: 'c1', n: 'Supercopa ' + X.pais, tipo: 'super', niveles: [1], fmt: { tipo: 'ko', partidos: 1, final: 1, sede: 'neutral' }, premio: r1(Math.max(.1, X.base * .006)), ide: ide0(1, 'SC'), hist: [], activo: c.super ? 1 : 0 });
  (c.torneos || []).forEach((t, i) => out.push({ id: 't' + i, n: t.n, tipo: 'copa', niveles: [], eq: t.eq.slice(), fmt: { tipo: t.desc.tipo === 'grupos-ko' ? 'grupos' : t.desc.tipo === 'liga' ? 'liga' : 'ko', partidos: 1, final: 1, sede: 'local' }, premio: 0, ide: ide0(i + 2, sigla(t.n)), hist: (t.campeones || []).map(x => ({ s: x[0], c: x[1] })), activo: t.activo ? 1 : 0 }));
  return out }
/* cupos internacionales (por defecto, según la confederación; se editan en Cupos) */
function cuposIniciales(X) { let conf = 'UEFA'; try { conf = MC10.confOf(X.pais) || 'UEFA' } catch (e) { } const C = (FM() && FM().CLASIFICACION) || {}, d1 = X.divs.find(d => d.lv === 1), id = d1 ? d1.id : 'd0', out = [];
  const add = (comp, desde, hasta, via, rep, div) => out.push({ id: 'q' + out.length, comp, via: via || 'liga', div: div || id, desde, hasta, rep: rep ? 1 : 0 });
  if (conf === 'CONMEBOL') { const a = (C.CONMEBOL && C.CONMEBOL.lib && C.CONMEBOL.lib[X.pais]) || 2, b = (C.CONMEBOL && C.CONMEBOL.sud && C.CONMEBOL.sud[X.pais]) || 2; add('Copa Libertadores', 1, a); add('Copa Sudamericana', 1, 1, 'copa', 0, 'c0'); add('Copa Sudamericana', a + 1, a + b - 1) }
  else if (conf === 'UEFA') { add('Liga de Campeones', 1, 2); add('Liga Europa', 1, 1, 'copa', 0, 'c0'); add('Liga Europa', 3, 3); add('Liga Conferencia', 4, 7, 'liga', 1) }
  else if (conf === 'CONCACAF') add('Copa de Campeones de la Concacaf', 1, 2);
  else if (conf === 'AFC') { add('Liga de Campeones de Asia', 1, 2); add('Copa de Asia (clubes)', 1, 1, 'copa', 0, 'c0') }
  else if (conf === 'CAF') { add('Liga de Campeones de África', 1, 2); add('Copa Confederación de África', 1, 1, 'copa', 0, 'c0') }
  else add('Liga de Campeones de Oceanía', 1, 1);
  return out }
function migrar(X) { if (!X) return X; if (!X.v || X.v < 2 || !X.fr) { X.divs.forEach(d => { if (d.fmt && d.fmt.bajan != null) d._bajan = d.fmt.bajan }); inicial(X); X.divs.forEach(d => delete d._bajan); X.migrada = 1 }
  X.cal = Object.assign(CAL0(), X.cal); X.club = X.club || {}; X.reg = X.reg || []; X.pend = X.pend || []; X.votos = X.votos || []; X.borrados = X.borrados || []; X.copas = X.copas || []; X.cupos = X.cupos || [];
  X.divs.forEach(d => { d.reg = Object.assign(REG0(), d.reg); d.fmt = Object.assign(FMT0(d.eq.length), d.fmt); d.hist = d.hist || []; d.ide = d.ide || ide0(0, sigla(d.n)); d.eco = d.eco || eco0(X, d) });
  niveles(X).slice(0, -1).forEach(lv => X.fr[lv] = Object.assign(FR0(), X.fr[lv]));
  /* una partida vieja a mitad de temporada: las ligas arrancan acá (se juegan enteras al cerrar) */
  if (!X.divs.some(d => d.S) && !X.fin) iniciar(X);
  return X }

/* ---------- descriptor de MCFormatos de cada división ---------- */
function ajustes(X, eq) { let o = null; eq.forEach(n => { const c = X.club[n]; if (!c) return; c.sanc.forEach(s => { if (s.t === 'puntos' && s.s === X.season) { o = o || {}; o[n] = (o[n] || 0) - Math.abs(+s.v || 0) } }) }); return o }
function descDiv(X, d) { const f = d.fmt, n = d.eq.length, o = { tipo: 'liga', ruedas: clamp(+f.ruedas || 2, 1, 3), desempate: (f.des || []).filter(k => DESEMP[k]) };
  if (!o.desempate.length) o.desempate = ['pts', 'dg', 'gf', 'nombre'];
  if (f.pts === '2-1-0') o.puntos = [2, 1, 0]; else if (f.pts === 'bonus') o.bonus = { dif: 3, pts: 1 }; else if (f.pts === 'penales') o.penalesEmpate = 1;
  if (f.tipo === 'cortos') o.cortos = { final: f.final ? 1 : 0, partidos: 2, ruedas: clamp(+f.ruedas || 1, 1, 2) };
  else if (f.tipo === 'fases' && n >= 6) o.fases2 = { campeonato: clamp(+f.camp || 6, 2, n - 2), arrastre: f.arrastre || 'todo', ruedas: 1 };
  else if (f.tipo === 'playoff') { o.tipo = 'liga-playoff'; o.playoff = { equipos: clamp(+f.po || 4, 2, Math.min(16, n)), partidos: 2, final: 2 } }
  else if (f.tipo === 'grupos' && n >= 4) { o.tipo = 'grupos-ko'; const g = clamp(+f.grupos || 2, 1, Math.floor(n / 2)); o.grupos = { cantidad: g, clasifican: clamp(+f.clas || 2, 1, Math.floor(n / g)), sorteo: false }; o.playoff = { partidos: 2, final: 2 } }
  const aj = ajustes(X, d.eq); if (aj) o.ajustes = aj;
  if (FM().validar(o, n).length) { const b = { tipo: 'liga', ruedas: o.ruedas, desempate: o.desempate }; if (aj) b.ajustes = aj; return b } return o }
function descCopa(X, c, n) { const f = c.fmt || {}, p = +f.partidos === 2 ? 2 : 1, fin = +f.final === 2 ? 2 : 1;
  let o; if (f.tipo === 'liga') o = { tipo: 'liga', ruedas: 1 }; else if (f.tipo === 'grupos' && n >= 8) o = { tipo: 'grupos-ko', ruedas: 1, grupos: { cantidad: Math.max(2, Math.floor(n / 4)), clasifican: 2 }, playoff: { partidos: p, final: fin, neutralFinal: f.sede !== 'local' } };
  else o = { tipo: 'ko', ko: { partidos: p, final: fin, sorteo: true, neutralFinal: f.sede !== 'local' } };
  if (f.sede === 'neutral') o.sede = 'neutral'; return o }
/* fechas estimadas (para repartir la temporada entre las fechas FIFA) */
function estFechas(o, n) { const rr = k => (k - 1 + k % 2); const lg = rr(n) * (o.ruedas || 1);
  if (o.tipo === 'ko') return Math.ceil(Math.log2(Math.max(2, n))) * (o.ko.partidos || 1);
  if (o.cortos) return 2 * rr(n) * o.cortos.ruedas + (o.cortos.final ? 2 : 0);
  if (o.fases2) return lg + Math.max(rr(o.fases2.campeonato), rr(n - o.fases2.campeonato));
  if (o.tipo === 'liga-playoff') return lg + Math.ceil(Math.log2(o.playoff.equipos)) * 2;
  if (o.tipo === 'grupos-ko') return rr(Math.ceil(n / o.grupos.cantidad)) * (o.ruedas || 1) + Math.ceil(Math.log2(o.grupos.cantidad * o.grupos.clasifican)) * 2;
  return lg }

/* ---------- clásicos en una fecha fija (los de MCClasicos que juegan en la misma división) ---------- */
function fijarClasicos(X, S, F) { const k = +X.cal.clasico; if (!k || !F || F.tipo !== 'liga' || F.clas) return; F.clas = 1; const C = window.MCClasicos; if (!C) return;
  const eq = new Set(F.grupos.flat()), pares = []; eq.forEach(n => (C.de(n) || []).forEach(c => { if (eq.has(c.a) && eq.has(c.b) && !pares.some(p => p.nombre === c.nombre)) pares.push(c) }));
  if (!pares.length) return; const por = Math.max(1, Math.round(F.fechas / Math.max(1, S.desc.cortos ? S.desc.cortos.ruedas : (F.f2 ? 1 : S.desc.ruedas || 1))));
  const t = clamp(k - 1, 0, por - 1); const meet = p => { const x = F.fx.find(f => ((f.h === p.a && f.a === p.b) || (f.h === p.b && f.a === p.a))); return x ? x.f % por : -1 };
  const p0 = pares[0], r = meet(p0); if (r < 0 || F.ff > Math.min(r, t)) return;
  if (r !== t) F.fx.forEach(f => { const b = f.f % por, l = f.f - b; if (b === r) f.f = l + t; else if (b === t) f.f = l + r });
  F.clasicos = pares.filter(p => meet(p) === t).map(p => p.nombre); F.fechaClasico = t + 1 }

/* ---------- planteles y alineaciones según las reglas de la división ---------- */
const CACHE = new Map();
function inscriptos(X, n, reg) { const k = X.id + '|' + X.season + '|' + n + '|' + reg.plantel + '|' + reg.extP + '|' + reg.juv; if (CACHE.has(k)) return CACHE.get(k);
  if (CACHE.size > 3000) CACHE.clear();
  let all = M().plantel(X, n).map(p => ({ name: p.name, pos: p.pos, r: +p.rating || 55, age: +p.age || 25, ext: p.nat && p.nat !== X.pais ? 1 : 0 }));
  /* juveniles obligatorios: si el club no tiene, salen de su cantera (los mismos juveniles de la etapa C) */
  const faltan = (reg.juv || 0) - all.filter(p => p.age <= 21).length;
  if (faltan > 0 && window.MCCantera) { try { const c = { id: 'fed|' + n, club: n, country: X.pais, academy: 2, players: all.map(p => ({ name: p.name })), reserva: [], academyPlayers: [] };
    MCCantera.generar(c, X.season).concat(MCCantera.generar(c, X.season + 1)).slice(0, faltan).forEach(p => all.push({ name: p.name, pos: p.pos, r: p.rating, age: Math.min(21, p.age + 2), ext: p.nat && p.nat !== X.pais ? 1 : 0, cant: 1 })) } catch (e) { } }
  const ord = all.slice().sort((a, b) => b.r - a.r), out = [], lim = clamp(+reg.plantel || 30, 18, 40); let ext = 0;
  ord.filter(p => p.age <= 21).slice(0, reg.juv || 0).forEach(p => { if (p.ext && ext >= reg.extP) return; out.push(p); if (p.ext) ext++ });
  const arq = ord.filter(p => p.pos === 'POR' && !out.includes(p) && (!p.ext || ext < reg.extP)).slice(0, 2); arq.forEach(p => { out.push(p); if (p.ext) ext++ });
  for (const p of ord) { if (out.length >= lim) break; if (out.includes(p)) continue; if (p.ext && ext >= reg.extP) continue; out.push(p); if (p.ext) ext++ }
  const libre = once(ord, [], 99).prom, v = { sq: out.sort((a, b) => b.r - a.r), ref: libre, ext, juv: out.filter(p => p.age <= 21).length }; CACHE.set(k, v); return v }
const FORM = [['POR', 1], ['DEF', 4], ['MED', 3], ['DEL', 3]];
function once(sq, fuera, extC) { const xi = [], usado = new Set(fuera || []); let ext = 0;
  FORM.forEach(([pos, k]) => { for (const p of sq) { if (xi.filter(x => x.pos === pos).length >= k) break; if (p.pos !== pos || usado.has(p.name)) continue; if (p.ext && ext >= extC) continue; xi.push(p); usado.add(p.name); if (p.ext) ext++ } });
  for (const p of sq) { if (xi.length >= 11) break; if (usado.has(p.name) || (p.ext && ext >= extC)) continue; xi.push(p); usado.add(p.name); if (p.ext) ext++ }
  const prom = xi.length ? xi.reduce((a, p) => a + p.r, 0) / xi.length - (11 - xi.length) * 4 : 40; return { xi, ext, prom, usado } }

/* ---------- simulador de partidos (se le pasa a MCFormatos) ---------- */
function regDe(X, n) { const d = divDe(X, n); return d ? d.reg : REG0() }
function sancionado(X, n, t) { const c = X.club[n]; return !!(c && c.sanc.some(s => s.t === t && s.s === X.season && (t !== 'publico' || (s.usados || 0) < (+s.v || 1)))) }
function equipoPartido(X, n, ctx, R) { const reg = regDe(X, n), I0 = inscriptos(X, n, reg), d = ctx.d, sus = d && ctx.liga ? ((d.disc = d.disc || { a: {}, s: {} }).s[n] || []) : [];
  const o = once(I0.sq, sus, +reg.extC), banco = I0.sq.filter(p => !o.usado.has(p.name) && !sus.includes(p.name));
  if (d && ctx.liga && sus.length) { d.disc.s[n] = []; ctx.rec.susp += sus.length }
  const k = Math.min(+reg.cambios || 5, banco.length), hechos = Math.max(0, k - (R() < .35 ? 1 : 0) - (R() < .15 ? 1 : 0)), bp = hechos ? banco.slice(0, hechos).reduce((a, p) => a + p.r, 0) / hechos : 0;
  const frescos = hechos * .18 * clamp(1 - (o.prom - bp) / 18, .15, 1);
  let fz = 60; try { fz = M().fuerza(X, n) } catch (e) { }
  return { n, o, banco, hechos, fz: fz + (o.prom - I0.ref) * .9 + frescos, reg } }
function sim(X, ctx) { return function (h, a, R, neutral) {
  const H = equipoPartido(X, h, ctx, R), A = equipoPartido(X, a, ctx, R), rec = ctx.rec;
  let local = neutral ? 0 : 1.5; if (!neutral && sancionado(X, h, 'publico')) { local = .3; const s = X.club[h].sanc.find(s => s.t === 'publico' && s.s === X.season); s.usados = (s.usados || 0) + 1; rec.sinPub++ }
  let dl = H.fz - A.fz + local; if (ctx.fifa) { dl += (H.n === ctx.top ? -.8 : 0) - (A.n === ctx.top ? -.8 : 0) }
  let gh = poisson(clamp(1.32 * Math.exp(dl * .055), .2, 4.2), R), ga = poisson(clamp(1.12 * Math.exp(-dl * .055), .2, 3.8), R);
  /* VAR: algunos goles se anulan; sin VAR, de vez en cuando un gol mal dado */
  const vH = H.reg.var && A.reg.var; if (vH) { for (let i = gh; i > 0; i--) if (R() < .045) { gh--; rec.anul++ } for (let i = ga; i > 0; i--) if (R() < .045) { ga--; rec.anul++ } }
  else if (R() < .05) { if (R() < .5) gh++; else ga++; rec.err++ }
  /* tarjetas, suspensiones y goleadores (solo en la liga) */
  [[H, gh], [A, ga]].forEach(([T, g]) => { rec.pj++; rec.extMax = Math.max(rec.extMax, T.o.ext); rec.extTot += T.o.ext; rec.cambiosMax = Math.max(rec.cambiosMax, T.hechos); rec.cambiosTot += T.hechos;
    if (T.o.ext > (+T.reg.extC)) rec.viol++; if (T.hechos > (+T.reg.cambios)) rec.viol++;
    if (ctx.liga && ctx.d) { const dc = ctx.d.disc, ac = dc.a[T.n] = dc.a[T.n] || {}, am = poisson(1.9, R), lim = clamp(+T.reg.amar || 5, 2, 15);
      for (let i = 0; i < am; i++) { const p = T.o.xi[Math.floor(R() * T.o.xi.length)]; if (!p || p.pos === 'POR' && R() < .7) continue; ac[p.name] = (ac[p.name] || 0) + 1; rec.amar++; if (ac[p.name] % lim === 0) { (dc.s[T.n] = dc.s[T.n] || []).push(p.name); rec.suspAm++ } }
      if (R() < .035) { const p = T.o.xi[1 + Math.floor(R() * Math.max(1, T.o.xi.length - 1))]; if (p) { (dc.s[T.n] = dc.s[T.n] || []).push(p.name); rec.rojas++ } }
      const gol = ctx.d.gol = ctx.d.gol || {}; for (let i = 0; i < g; i++) { const w = T.o.xi.map(p => (p.pos === 'DEL' ? 5 : p.pos === 'MED' ? 2.2 : p.pos === 'DEF' ? .7 : .02) * p.r / 70), t = w.reduce((x, y) => x + y, 0); let q = R() * t, j = 0; while (j < w.length - 1 && (q -= w[j]) > 0) j++; const p = T.o.xi[j]; if (p) { const k = p.name + '|' + T.n; gol[k] = (gol[k] || 0) + 1 } } } });
  return [gh, ga] } }
const REC0 = () => ({ pj: 0, extMax: 0, extTot: 0, cambiosMax: 0, cambiosTot: 0, anul: 0, err: 0, amar: 0, suspAm: 0, susp: 0, rojas: 0, sinPub: 0, viol: 0 });

/* ---------- temporada: armar, avanzar, terminar ---------- */
function iniciar(X) { X.divs.forEach(d => { d.disc = { a: {}, s: {} }; d.gol = {}; d.rec = REC0(); d.S = null; if (d.eq.length < 2) return;
    const o = descDiv(X, d); try { d.S = FM().crear(o, d.eq.slice(), X.id + '|' + X.season + '|' + d.id) } catch (e) { d.S = FM().crear({ tipo: 'liga', ruedas: 2 }, d.eq.slice(), X.id + '|' + X.season + '|' + d.id) }
    d.S.est = estFechas(FM().normalizar(d.S.desc), d.eq.length); fijarClasicos(X, d.S, d.S.fases[0]) });
  (X.copas || []).forEach(c => { c.S = null; c.rec = REC0(); if (!c.activo || c.tipo === 'super') return; const eq = participantes(X, c); if (eq.length < 2) return;
    const o = descCopa(X, c, eq.length); try { c.S = FM().crear(o, eq, X.id + '|' + X.season + '|' + c.id) } catch (e) { c.S = null; return } c.S.est = estFechas(FM().normalizar(o), eq.length) }) }
function participantes(X, c) { if (c.eq && c.eq.length) return c.eq.filter(n => todos(X).includes(n));
  const lvs = c.niveles === 'todas' || !c.niveles || !c.niveles.length ? niveles(X) : c.niveles;
  /* sembrados: por nivel y por la tabla de la temporada anterior */
  return lvs.slice().sort((a, b) => a - b).flatMap(lv => { const zs = zonas(X, lv); const l = zs.map(d => d.ult && d.ult.fin ? d.ult.fin.filter(n => d.eq.includes(n)).concat(d.eq.filter(n => !d.ult.fin.includes(n))) : d.eq.slice()); const out = []; const m = Math.max(0, ...l.map(x => x.length)); for (let i = 0; i < m; i++) l.forEach(x => { if (x[i]) out.push(x[i]) }); return out }) }
function correr(X, S, ctx, hasta) { if (!S) return; let g = 0; const s = sim(X, ctx);
  while (!S.campeon && S.jugadas < hasta && g++ < 600) { const F0 = S.fases[S.fi]; ctx.liga = !!(ctx.d && F0.tipo === 'liga'); ctx.fifa = ctx.libres === 0 && S.jugadas % 4 === 3;
    FM().avanzar(S, { sim: s }); const F1 = S.fases[S.fi]; if (F1 !== F0 && ctx.d) fijarClasicos(X, S, F1) } }
function ctxDe(X, d, c) { let top = null; try { top = d ? d.eq.slice().sort((a, b) => M().fuerza(X, b) - M().fuerza(X, a))[0] : null } catch (e) { } return { d, rec: (d || c).rec = (d || c).rec || REC0(), libres: X.cal.libres, top } }
function avanzar(X, slot) { const fr = (RITMO[X.cal.tipo] || RITMO.europeo)[slot]; if (fr == null) return;
  X.divs.forEach(d => { if (d.S) correr(X, d.S, ctxDe(X, d), Math.round(d.S.est * fr)) });
  (X.copas || []).forEach(c => { if (c.S) correr(X, c.S, ctxDe(X, null, c), Math.round(c.S.est * fr)) }) }

/* tabla de posiciones para mostrar (fase actual) */
function tablasDiv(X, d) { if (!d.S) return []; return FM().tablas(d.S).map(f => ({ nombre: f.nombre, grupos: f.grupos.map((g, gi) => ({ nombre: (d.S.fases.find(x => x.nombre === f.nombre) || {}).nombresG ? d.S.fases.find(x => x.nombre === f.nombre).nombresG[gi] : (f.grupos.length > 1 ? 'Grupo ' + (gi + 1) : ''), filas: g })) })) }
function fixture(X, d) { const S = d.S; if (!S) return []; const out = []; S.fases.forEach(F => { if (F.tipo === 'liga') { for (let f = 0; f < F.fechas; f++) out.push({ fase: F.nombre, fecha: f + 1, clasico: F.fechaClasico === f + 1, partidos: F.fx.filter(x => x.f === f).map(x => ({ h: x.h, a: x.a, gh: x.gh, ga: x.ga, pen: x.pen || null })) }) }
  else F.rondas.forEach(r => out.push({ fase: F.nombre, fecha: r.nombre, partidos: r.cruces.filter(c => !c.bye).flatMap(c => c.partidos.map(p => ({ h: p.h, a: p.a, gh: p.gh, ga: p.ga, pen: p.pen || null }))) })) });
  /* fechas que faltan de la fase actual */
  return out }
function goleadores(d, k) { return Object.entries(d.gol || {}).map(([key, g]) => { const i = key.lastIndexOf('|'); return [key.slice(0, i), key.slice(i + 1), g] }).sort((a, b) => b[2] - a[2] || a[0].localeCompare(b[0])).slice(0, k || 10) }
function promediosDiv(X, d) { const fr = X.fr[d.lv - 0] || null, N = fr ? +fr.promN || 3 : 3; const extra = d.S ? FM().tablaAnual(d.S).map(r => [X.season, d.lv, r.name, r.pts, r.pj]) : [];
  return FM().promedios(X.reg.filter(x => x[1] === d.lv && !(d.S && x[0] === X.season)).map(x => [x[0], x[2], x[3], x[4]]).concat(extra.map(x => [x[0], x[2], x[3], x[4]])), N, X.season, d.eq) }

/* ---------- cierre: ligas, copas, reservas, cupos, economía, ascensos, cambios ---------- */
function cerrarA(X, H) { const s = X.season;
  X.divs.forEach(d => { if (!d.S) { d.ult = null; return } correr(X, d.S, ctxDe(X, d), 1e9); const S = d.S, an = FM().tablaAnual(S), fin = FM().tablaFinal(S), byN = new Map(an.map(r => [r.name, r]));
    const g = goleadores(d, 5), po = S.desc.tipo !== 'liga' || !!S.desc.cortos;
    d.ult = { s, campeon: S.campeon, sub: S.subcampeon, cc: S.campeones || null, fases: S.fases.map(f => f.nombre), fin, t: fin.map(n => { const r = byN.get(n) || {}; return [n, r.pj || 0, r.g || 0, r.e || 0, r.p || 0, r.gf || 0, r.gc || 0, r.pts || 0] }), gol: g, po, rec: d.rec, clasicos: (S.fases.find(f => f.clasicos) || {}).clasicos || [] };
    an.forEach(r => X.reg.push([s, d.lv, r.name, r.pts, r.pj]));
    H.camp.push([d.n, S.campeon, d.lv]); if (S.campeones) { H.cortos = H.cortos || []; H.cortos.push([d.n, S.campeones.apertura, S.campeones.clausura]) } });
  X.reg = X.reg.filter(x => x[0] > s - 6);
  /* copas */
  const d1 = X.divs.filter(d => d.lv === 1 && d.ult)[0];
  (X.copas || []).forEach(c => { if (!c.activo) return; if (c.tipo === 'super') { const cp = X.copas.find(x => x.tipo === 'copa' && x.activo && x.ult && x.ult.s === s); if (!d1) return; const b = cp && cp.ult.campeon !== d1.ult.campeon ? cp.ult.campeon : d1.ult.sub; if (!b) return;
      c.S = FM().crear(descCopa(X, Object.assign({}, c, { fmt: Object.assign({}, c.fmt, { tipo: 'ko' }) }), 2), [d1.ult.campeon, b], X.id + '|' + s + '|' + c.id) }
    if (!c.S) return; correr(X, c.S, ctxDe(X, null, c), 1e9); c.ult = { s, campeon: c.S.campeon, sub: c.S.subcampeon, n: c.S.equipos.length, rec: c.rec }; c.hist.unshift({ s, c: c.S.campeon, sb: c.S.subcampeon, n: c.S.equipos.length }); if (c.hist.length > 60) c.hist.length = 60;
    if (c.premio) I().mov(X, 'Premio ' + c.n, -c.premio); club(X, c.S.campeon).fin += c.premio || 0;
    if (c.tipo === 'super') H.super = { campeon: c.S.campeon, sub: c.S.subcampeon }; else if (!H.copa) H.copa = { campeon: c.S.campeon, sub: c.S.subcampeon, n: c.S.equipos.length, nombre: c.n }; else H.torneos.push([c.n, c.S.campeon]) });
  reservas(X, H); H.cupos = cupos(X); economia(X, H) }
/* ligas de reserva y juveniles conectadas a cada división */
function reservas(X, H) { H.res = []; let juvLigas = 0;
  X.divs.forEach(d => { if (d.eq.length < 4) return; [['reserva', 'Reserva'], ['juvenil', 'Sub-20']].forEach(([k, nom]) => { if (!d.reg[k]) return;
    const fz = n => { let a = 2; try { a = window.MCCantera ? MCCantera.nivelCantera({ club: n, academy: 1 + hash(n) % 3 }).a : 2 } catch (e) { } return M().fuerza(X, n) - (k === 'reserva' ? 8 : 13) + a * .8 + (X.juv.acad - 1) * .4 };
    const S = FM().crear({ tipo: 'liga', ruedas: 1 }, d.eq.slice(), X.id + '|' + X.season + '|' + d.id + k); FM().simularTodo(S, { fuerza: fz });
    H.res.push([d.n + ' · ' + nom, S.campeon]); (d.res = d.res || {})[k] = { s: X.season, campeon: S.campeon }; I().mov(X, 'Liga ' + nom + ' de ' + d.n, -r1(.15 + d.eq.length * .01));
    if (k === 'juvenil') juvLigas++; d.eq.forEach(n => { X.bonClub[n] = r2((X.bonClub[n] || 0) + (k === 'reserva' ? .05 : .04)) }) }) });
  /* las ligas juveniles conectadas desarrollan a los juveniles de la federación */
  X.juv.g = r2(Math.min(2.5, (X.juv.g || 0) * .9 + juvLigas * .12)) }
/* cupos: la primera lista que pide a un club se lo queda; si ya clasificó, el cupo pasa al siguiente */
function cupos(X) { const usados = new Set(), out = [], R = rng(hash(X.id + '|cupos|' + X.season));
  (X.cupos || []).forEach(c => { let orden = []; const d = D(X, c.div), d1 = X.divs.find(x => x.lv === 1);
    if (c.via === 'copa') { const cp = X.copas.find(x => x.id === c.div); orden = (cp && cp.ult && cp.ult.s === X.season ? [cp.ult.campeon] : []).concat(d1 && d1.ult ? d1.ult.fin : []) }
    else if (c.via === 'apertura' || c.via === 'clausura') { const dd = d || d1; orden = (dd && dd.ult && dd.ult.cc ? [dd.ult.cc[c.via]] : []).concat(dd && dd.ult ? dd.ult.fin : []) }
    else orden = d && d.ult ? d.ult.fin : [];
    const k = c.via === 'liga' ? Math.max(1, c.hasta - c.desde + 1) : 1, cand = []; for (let i = c.via === 'liga' ? c.desde - 1 : 0; i < orden.length && cand.length < k; i++) if (!usados.has(orden[i])) cand.push(orden[i]);
    if (c.rep && cand.length >= 2) { const S = FM().crear({ tipo: 'ko', ko: { partidos: 2, final: 2 } }, cand, X.id + '|rep|' + X.season + '|' + c.id); FM().simularTodo(S, { sim: sim(X, { rec: REC0() }) }); usados.add(S.campeon); out.push({ comp: c.comp, clubes: [S.campeon], rep: { parts: cand, ganador: S.campeon } }) }
    else { cand.forEach(n => usados.add(n)); out.push({ comp: c.comp, clubes: cand }) } });
  /* efecto: los que juegan copas internacionales cobran y están contentos; la federación suma prestigio */
  const comps = [...new Set(out.map(o => o.comp))]; out.forEach(o => { const i = comps.indexOf(o.comp); o.clubes.forEach(n => { club(X, n).fin = r1(club(X, n).fin + (i === 0 ? 3 : 1.5)); I().setSat(X, n, M().sat(X, n) + 3) }) });
  return out }
function pesos(n, rep) { const m = [...Array(n)].map((_, i) => n - i), e = m.map(() => 1), sm = m.reduce((a, b) => a + b, 0) || 1, se = n || 1;
  return m.map((w, i) => rep === 'igualitario' ? e[i] / se : rep === 'mixto' ? .5 * e[i] / se + .5 * w / sm : w / sm) }
function economia(X, H) { H.tv = []; let ingTV = 0, gasTV = 0;
  X.divs.forEach(d => { if (!d.ult) return; const e = d.eco, orden = d.ult.fin, w = pesos(orden.length, e.rep);
    orden.forEach((n, i) => { const c = club(X, n), sh = r2(e.tv * w[i]); c.tv = sh; c.ing = sh; c.fin = r1(c.fin + sh) });
    if (d.ult.campeon) { club(X, d.ult.campeon).fin += e.premio; club(X, d.ult.campeon).ing += e.premio; I().mov(X, 'Premio al campeón de ' + d.n, -e.premio) }
    const m = mercado(X, d); ingTV += m; gasTV += e.tv; H.tv.push([d.n, r1(e.tv), e.rep, orden.length ? r2(e.tv * w[0]) : 0, orden.length ? r2(e.tv * w[w.length - 1]) : 0]);
    if (e.spon && e.sponM) I().mov(X, 'Patrocinio ' + e.spon + ' (' + d.n + ')', +e.sponM);
    if (d.reg.var) I().mov(X, 'VAR en ' + d.n, -r1(.25 + d.eq.length * .02));
    /* reparto igualitario: los chicos contentos, los grandes no; por mérito, al revés */
    orden.forEach((n, i) => { const big = i < orden.length / 3; I().setSat(X, n, M().sat(X, n) + (e.rep === 'igualitario' ? (big ? -2 : 3) : e.rep === 'merito' ? (big ? 2 : -1) : 1)) }) });
  I().mov(X, 'Derechos de TV de las ligas', r1(ingTV)); I().mov(X, 'Reparto de TV a los clubes', -r1(gasTV));
  /* gastos de cada club; la plata cambia su fuerza (y los topes la limitan) */
  todos(X).forEach(n => { const c = club(X, n), d = divDe(X, n), f0 = M().fuerzaBase(X, n), gasto = r1(Math.max(.4, (f0 - 50) * .12 + (d ? d.eco.tv / Math.max(1, d.eq.length) * .8 : 0)));
    const antes = c.fin; c.fin = r1(c.fin - gasto); const tope = d ? d.reg.tope : 'no';
    let dl = clamp((c.ing || 0) - gasto, -2, 2) * .25; if (tope === 'salarial') dl *= .4; X.bonClub[n] = r2(clamp((X.bonClub[n] || 0) * (tope === 'salarial' ? .7 : .92) + dl, -6, 6));
    if (tope === 'fairplay' && c.fin < 0) { c.sanc.push({ t: 'puntos', v: 3, s: X.season + 1, por: 'Fair play financiero' }); I().setSat(X, n, M().sat(X, n) - 5); I().aviso(X, `${n} incumplió el fair play financiero: arranca la temporada que viene con 3 puntos menos.`) }
    c.ing = 0; c.prev = antes }) }
/* ascensos y descensos con MCFormatos.ascensos (una regla por frontera) */
function reglas(X, avisar) { const out = [], lvs = niveles(X); const tab = {}, cnt = {}; lvs.forEach(lv => cnt[lv] = zonas(X, lv).reduce((a, d) => a + d.eq.length, 0));
  lvs.forEach((lv, i) => { const zs = zonas(X, lv); zs.forEach(d => { tab[d.id] = d.ult ? d.ult.fin.filter(n => d.eq.includes(n)) : d.eq.slice() });
    /* descenso administrativo: al fondo de la tabla (cuenta dentro de los que bajan) */
    zs.forEach(d => { const adm = tab[d.id].filter(n => sancionado(X, n, 'admin')); if (adm.length) tab[d.id] = tab[d.id].filter(n => !adm.includes(n)).concat(adm) }) });
  lvs.forEach((lv, i) => { const zs = zonas(X, lv), fr = X.fr[lv], inf = i < lvs.length - 1 ? zonas(X, lvs[i + 1]) : []; if (!fr || !inf.length) return;
    /* promedios: los peores promedios bajan (el orden de la tabla se respeta para el resto) */
    if (fr.por === 'promedios' && !fr.cerrada) zs.forEach(d => { const adm = tab[d.id].filter(n => sancionado(X, n, 'admin')); const pr = promediosDiv(X, d).filter(r => !adm.includes(r.name)); const sin = tab[d.id].filter(n => !adm.includes(n)); tab[d.id] = FM().ordenDescenso(sin, pr, Math.max(0, fr.bajan - adm.length)).concat(adm) });
    const c = cuentaFr(X, lv, fr), finZ = c.finZ, red = c.red, lo = lvs[i + 1], zu = zs.length; let dir = c.dir, bz = fr.cerrada ? 0 : +fr.bajan || 0, tot = bz * zu;
    /* ascensos distintos de los descensos: ningún nivel por debajo de 4 equipos por zona ni por encima de 40.
       Si no entra, se recorta lo que lo rompe: los descensos si arriba se queda sin equipos (o abajo se pasa del
       máximo), los ascensos directos si arriba se pasa del máximo (o abajo se queda sin equipos). */
    if (!c.auto && c.suben !== tot) { const zl = inf.length, dMin = Math.max(MINZ * zu - cnt[lv], cnt[lo] - MAXZ * zl), dMax = Math.min(MAXZ * zu - cnt[lv], cnt[lo] - MINZ * zl), b0 = bz, d0 = dir;
      if (dir + finZ + red - tot < dMin) { bz = Math.max(0, Math.floor((dir + finZ + red - dMin) / zu)); tot = bz * zu; if (dir + finZ + red - tot < dMin) dir = Math.max(0, dMin + tot - finZ - red) }
      if (dir + finZ + red - tot > dMax) { dir = Math.max(0, dMax + tot - finZ - red); if (dir + finZ + red - tot > dMax) { bz = Math.ceil((dir + finZ + red - dMax) / zu); tot = bz * zu } }
      if (avisar && (bz !== b0 || dir !== d0)) I().aviso(X, `Entre el nivel ${lv} y el ${lo} ${bz !== b0 ? `bajan ${tot}${zu > 1 ? ' (' + bz + ' por zona)' : ''} en vez de ${b0 * zu}` : ''}${bz !== b0 && dir !== d0 ? ' y ' : ''}${dir !== d0 ? `suben ${dir} directo${dir === 1 ? '' : 's'} en vez de ${d0}` : ''}: así ningún nivel queda con menos de ${MINZ} ni más de ${MAXZ} equipos por zona.`) }
    const net = fr.cerrada ? 0 : dir + finZ + red - tot; cnt[lv] += net; cnt[lo] -= net;
    const sub = {}; inf.forEach((d, k) => sub[d.id] = Math.floor(dir / inf.length) + (k < dir % inf.length ? 1 : 0));
    /* candidatos del reducido y de la promoción: los que siguen, intercalando las zonas */
    const lis = inf.map(d => tab[d.id].slice(sub[d.id] + finZ)), ord = []; for (let j = 0; j < Math.max(0, ...lis.map(l => l.length)); j++) lis.forEach(l => { if (l[j]) ord.push(l[j]) });
    tab['R' + lv] = ord.slice(0, red ? fr.red : 0); tab['P' + lv] = ord.slice(red ? fr.red : 0);
    const rg = { sup: zs.map(d => d.id), inf: inf.map(d => d.id), bajan: bz, suben: 0, subenPorGrupo: sub, pais: X.pais, cerrada: fr.cerrada ? 1 : 0 };
    if (net) rg.libre = 1;
    if (finZ) rg.finalZonas = { partidos: 2, nombre: 'Final por el ascenso' };
    if (red) rg.reducido = { desde: 1, hasta: fr.red, ref: 'R' + lv, partidos: 2, nombre: 'Reducido' };
    if (fr.promo && !fr.cerrada) rg.promocion = { series: clamp(+fr.promo, 1, 3), desde: 1, ref: 'P' + lv, partidos: 2, nombre: 'Promoción' };
    out.push(rg) });
  return { reglas: out, tab } }
function ascensos(X, H) { const { reglas: rs, tab } = reglas(X, 1), movs = [], llaves = []; const lvDe = id => (D(X, id) || {}).lv;
  const len0 = {}; X.divs.forEach(d => len0[d.id] = d.eq.length); const antes = {}; niveles(X).forEach(lv => antes[lv] = zonas(X, lv).reduce((a, d) => a + d.eq.length, 0));
  /* todas las fronteras juntas: cada una decide con las tablas de la temporada (un club que baja no vuelve a bajar) */
  const op = () => ({ sim: sim(X, { rec: REC0() }), semilla: X.id + '|' + X.season });
  let ok = rs.slice(); for (const rg of rs) { try { FM().ascensos(tab, [rg], op()) } catch (e) { ok = ok.filter(x => x !== rg); I().aviso(X, 'No se aplicaron los ascensos entre ' + rg.sup.map(id => D(X, id).n).join(' y ') + ' y la división de abajo: ' + e.message) } }
  if (ok.length) { const r = FM().ascensos(tab, ok, op()); X.divs.forEach(d => { if (r.nuevas[d.id]) d.eq = r.nuevas[d.id].slice() });
    r.mov.forEach(([n, de, a, mot]) => movs.push([n, lvDe(de), lvDe(a), mot])); llaves.push(...r.llaves) }
  /* si subieron más (o menos) de los que bajaron, el tamaño de las divisiones cambia de verdad: el formato, el fixture
     y la tabla de la temporada nueva se arman con la cantidad nueva */
  H.tam = []; niveles(X).forEach(lv => { const zs = zonas(X, lv), ahora = zs.reduce((a, d) => a + d.eq.length, 0); if (ahora === antes[lv]) return;
    /* el cambio se reparte parejo entre las zonas del nivel (tamanos() mueve los clubes para que queden así) */
    let dl = ahora - antes[lv]; const n = zs.map(d => d.fmt.n);
    while (dl) { const j = dl > 0 ? n.indexOf(Math.min(...n)) : n.indexOf(Math.max(...n)); n[j] += dl > 0 ? 1 : -1; dl += dl > 0 ? -1 : 1 }
    zs.forEach((d, j) => d.fmt.n = clamp(n[j], 2, MAXZ));
    H.tam.push([lv, antes[lv], ahora]); I().aviso(X, `El nivel ${lv} pasa de ${antes[lv]} a ${ahora} equipos para la temporada que viene.`) });
  movs.forEach(([n, de, a]) => { I().setSat(X, n, M().sat(X, n) + (a < de ? 6 : -6)); const d = divDe(X, n); if (a < de) { club(X, n).fin += d ? d.eco.asc : 0; if (d) I().mov(X, 'Premio por ascenso: ' + n, -d.eco.asc) } else { const dd = X.divs.find(x => x.lv === de); club(X, n).fin -= dd ? dd.eco.desc : 0 } });
  H.movs = movs; H.llaves = llaves; return movs }
/* historia de cada división (campeón, goleador, quién subió y quién bajó) */
function historia(X, H) { const lvN = n => { const z = divDe(X, n); return z ? z.lv : 99 };
  X.divs.forEach(d => { if (!d.ult || d.ult.s !== X.season) return; const ahora = new Set(d.eq), fueron = d.ult.fin.filter(n => !ahora.has(n));
    d.hist.unshift({ s: X.season, c: d.ult.campeon, sb: d.ult.sub, cc: d.ult.cc, g: d.ult.gol[0] || null, su: fueron.filter(n => lvN(n) < d.lv), ba: fueron.filter(n => lvN(n) > d.lv && lvN(n) < 99) }); if (d.hist.length > 60) d.hist.length = 60 }) }
/* tamaños: cada nivel queda con la suma de sus zonas; lo que falta se completa con los mejores de abajo; la última absorbe */
function tamanos(X, H) { const lvs = niveles(X), extra = [];
  lvs.forEach((lv, i) => { const zs = zonas(X, lv), T = zs.reduce((a, d) => a + d.fmt.n, 0), cnt = zs.reduce((a, d) => a + d.eq.length, 0), ult = i === lvs.length - 1;
    if (ult) { zs.forEach(d => { if (d.fmt.n !== d.eq.length && d.eq.length >= 2) { I().aviso(X, `${d.n} pasa a tener ${d.eq.length} equipos.`); d.fmt.n = d.eq.length } }); return }
    const abajo = zonas(X, lvs[i + 1]);
    if (cnt > T) { let sobran = cnt - T; const ord = zs.map(d => (d.ult ? d.ult.fin.filter(n => d.eq.includes(n)) : []).concat(d.eq.filter(n => !d.ult || !d.ult.fin.includes(n))));
      while (sobran > 0) { const k = ord.reduce((b, l, j) => l.length - zs[j].fmt.n > ord[b].length - zs[b].fmt.n ? j : b, 0), n = ord[k].pop(); if (!n) break; zs[k].eq = zs[k].eq.filter(x => x !== n); const dst = abajo.reduce((b, d) => d.eq.length < b.eq.length ? d : b, abajo[0]); dst.eq.push(n); extra.push([n, lv, lvs[i + 1], 'Reducción de la división']); sobran-- } }
    else if (cnt < T) { let faltan = T - cnt; const cand = []; const l = abajo.map(d => (d.ult ? d.ult.fin.filter(n => d.eq.includes(n)) : []).concat(d.eq.filter(n => !d.ult || !d.ult.fin.includes(n)))); for (let j = 0; j < Math.max(0, ...l.map(x => x.length)); j++) l.forEach(x => { if (x[j]) cand.push(x[j]) });
      for (const n of cand) { if (faltan <= 0) break; if (H.movs.some(m => m[0] === n)) continue; const de = divDe(X, n); de.eq = de.eq.filter(x => x !== n); const dst = zs.reduce((b, d) => d.fmt.n - d.eq.length > b.fmt.n - b.eq.length ? d : b, zs[0]); dst.eq.push(n); extra.push([n, lvs[i + 1], lv, 'Ampliación de la división']); faltan-- } }
    /* entre zonas del mismo nivel, que queden parejas */
    zs.forEach(d => { while (d.eq.length > d.fmt.n) { const dst = zs.find(o => o.eq.length < o.fmt.n); if (!dst) break; dst.eq.push(d.eq.pop()) } }) });
  extra.forEach(m => H.movs.push(m)) }

/* ---------- cambios pendientes y votación ---------- */
const GRANDES = ['div+', 'div-', 'fusion', 'dividir', 'orden', 'fr', 'plantilla', 'real', 'tam', 'reparto'];
function textoDe(X, t, d) { const dv = id => (D(X, id) || {}).n || 'división';
  return t === 'fmt' ? `Formato de ${dv(d.div)}: ${TIPOS[d.fmt.tipo]}` : t === 'tam' ? `${dv(d.div)} pasa a ${d.n} equipos` : t === 'reg' ? `Reglamento de ${dv(d.div)}` : t === 'eco' ? `Economía de ${dv(d.div)}` : t === 'reparto' ? `Reparto de TV de ${dv(d.div)}: ${REPARTO[d.rep].toLowerCase()}`
    : t === 'fr' ? `Ascensos y descensos debajo del nivel ${d.lv}${d.fr.cerrada ? ': liga cerrada' : (() => { const c = cuentaFr(X, d.lv, d.fr); return `: suben ${c.suben}${c.promo ? ' (+' + c.promo + ' por promoción)' : ''} y bajan ${c.bajan}${d.fr.por === 'promedios' ? ' por promedios' : ''}` })()}` : t === 'div+' ? `Nueva división: ${d.n} (nivel ${d.lv})` : t === 'div-' ? `Eliminar ${dv(d.div)}`
    : t === 'fusion' ? `Fusionar ${dv(d.a)} con ${dv(d.b)}` : t === 'dividir' ? `Dividir ${dv(d.div)} en ${d.zonas} zonas` : t === 'orden' ? `${dv(d.div)} ${d.dir < 0 ? 'sube' : 'baja'} un nivel`
    : t === 'club+' ? `${d.n} se suma a ${dv(d.div)}` : t === 'club-' ? `Desafiliar a ${d.n}` : t === 'clubFus' ? `Fusión de ${d.a} y ${d.b}` : t === 'refundar' ? `Refundación de ${d.n}` : t === 'mover' ? `${d.n} pasa a ${dv(d.div)}` : t === 'renClub' ? `${d.n} pasa a llamarse ${d.nuevo}`
    : t === 'copa' ? (d.borrar ? `Eliminar la ${(X.copas.find(c => c.id === d.id) || {}).n || 'copa'}` : `${d.nueva ? 'Nueva copa' : 'Cambios en'}: ${d.copa.n}`) : t === 'cupos' ? 'Cupos a las copas' : t === 'cal' ? 'Calendario' : t === 'plantilla' ? `Aplicar la plantilla «${d.tpl.nombre || 'sin nombre'}»` : t === 'real' ? 'Volver al formato real del país' : t }
function proponer(X, t, d) { if (!X.pend) X.pend = []; /* un cambio del mismo tipo sobre lo mismo reemplaza al anterior */
  const clave = t + '|' + (d.div || d.id || d.lv || d.n || ''); X.pend = X.pend.filter(p => !(p.clave === clave && ['fmt', 'reg', 'eco', 'fr', 'tam', 'reparto', 'cal', 'cupos', 'copa', 'mover'].includes(t)));
  const p = { id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e3), t, d, clave, txt: textoDe(X, t, d), gran: GRANDES.includes(t) ? 1 : 0, est: 'pend', voto: null, s: X.season };
  X.pend.push(p); M().guardar(X); return p }
/* interés de cada club en un cambio (−50 a +50) */
function interes(X, p, n) { const d = divDe(X, n), lv = d ? d.lv : 9, q = p.d, big = (() => { const zs = d ? d.eq.slice().sort((a, b) => M().fuerzaBase(X, b) - M().fuerzaBase(X, a)) : []; return zs.indexOf(n) < zs.length / 3 })();
  switch (p.t) { case 'fr': if (q.fr.cerrada) return lv <= q.lv ? 30 : -45; if (q.fr.por === 'promedios') return lv === q.lv ? (big ? 20 : -15) : 0; { const mas = q.fr.bajan > (X.fr[q.lv] || {}).bajan || cuentaFr(X, q.lv, q.fr).suben > cuentaFr(X, q.lv).suben; return lv === q.lv + 1 ? (mas ? 20 : -10) : lv === q.lv ? (mas ? -20 : 10) : 0 }
    case 'tam': { const dd = D(X, q.div); if (!dd) return 0; return q.n > dd.fmt.n ? (lv === dd.lv + 1 ? 25 : lv === dd.lv ? -6 : 0) : (lv === dd.lv ? -25 : lv === dd.lv - 1 ? 5 : 0) }
    case 'reparto': { const dd = D(X, q.div); if (!dd || d !== dd) return 0; return q.rep === 'igualitario' ? (big ? -30 : 25) : q.rep === 'merito' ? (big ? 25 : -25) : 5 }
    case 'div-': return d && d.id === q.div ? -45 : 0; case 'fusion': return d && (d.id === q.a || d.id === q.b) ? -12 : 0; case 'dividir': return d && d.id === q.div ? 12 : 0;
    case 'orden': return d && d.id === q.div ? (q.dir < 0 ? 35 : -40) : d && d.lv === D(X, q.div).lv + q.dir ? (q.dir < 0 ? -30 : 30) : 0;
    case 'div+': return lv >= q.lv ? 8 : 0; case 'plantilla': case 'real': return -4 + (hash(n + p.t) % 9); default: return 0 } }
function votar(X, id) { const p = X.pend.find(x => x.id === id); if (!p) return 'No existe ese cambio'; if (!p.gran) { p.est = 'conf'; M().guardar(X); return null }
  let si = 0, no = 0; const R = rng(hash(X.id + '|voto|' + p.id)), det = [];
  todos(X).forEach(n => { const d = divDe(X, n), w = d && d.lv === 1 ? 2 : 1, v = M().sat(X, n) - 50 + interes(X, p, n) + (R() - .5) * 20 + 8; if (v >= 0) si += w; else no += w; det.push([n, v >= 0 ? 1 : 0]) });
  const ok = si > no; p.voto = { si, no, ok: ok ? 1 : 0, s: X.season }; p.det = det; p.est = ok ? 'conf' : 'rech';
  X.votos.unshift({ s: X.season, txt: p.txt, si, no, ok: ok ? 1 : 0 }); if (X.votos.length > 80) X.votos.length = 80;
  I().aviso(X, `Votación: «${p.txt}» ${ok ? 'aprobado' : 'rechazado'} (${si} a ${no}).`); M().guardar(X); return null }
function forzar(X, id) { const p = X.pend.find(x => x.id === id); if (!p || p.est !== 'rech') return 'Solo se fuerza un cambio rechazado';
  p.est = 'forz'; (p.det || []).forEach(([n, v]) => { if (!v) I().setSat(X, n, M().sat(X, n) - 12) }); todos(X).forEach(n => I().setSat(X, n, M().sat(X, n) - 2)); X.junta = clamp(X.junta - 3, 0, 100); X.forzados = (X.forzados || 0) + 1;
  I().aviso(X, `Forzaste «${p.txt}». Los clubes que votaron en contra quedaron molestos.`); M().guardar(X); return null }
function retirar(X, id) { X.pend = X.pend.filter(p => p.id !== id); M().guardar(X); return null }
function confirmarTodo(X) { X.pend.filter(p => p.est === 'pend').forEach(p => votar(X, p.id)); return null }
/* aplicar los cambios confirmados (al cerrar la temporada, después de los ascensos) */
function aplicarPend(X, H) { const hechos = [];
  X.pend.filter(p => p.est === 'conf' || p.est === 'forz').forEach(p => { try { const e = aplicar(X, p.t, p.d); if (e) I().aviso(X, `No se aplicó «${p.txt}»: ${e}`); else hechos.push(p.txt) } catch (er) { I().aviso(X, `No se aplicó «${p.txt}»: ${er.message}`) } });
  X.pend = X.pend.filter(p => p.est === 'pend' || p.est === 'rech'); H.cambios = hechos; compactar(X); return hechos }
function compactar(X) { niveles(X).forEach((lv, i) => zonas(X, lv).forEach(d => d.lv = i + 1)); const lvs = niveles(X), fr = {}; lvs.slice(0, -1).forEach(lv => fr[lv] = Object.assign(FR0(), X.fr[lv] || X.fr[lv + 1] || {})); X.fr = fr; X.divs.sort((a, b) => a.lv - b.lv) }
function aplicar(X, t, d) { const dv = D(X, d.div);
  switch (t) {
    case 'fmt': if (!dv) return 'la división ya no existe'; dv.fmt = Object.assign({}, dv.fmt, d.fmt, { n: dv.fmt.n }); return null;
    case 'tam': if (!dv) return 'la división ya no existe'; dv.fmt.n = clamp(+d.n, 2, 40); return null;
    case 'reg': if (!dv) return 'la división ya no existe'; dv.reg = Object.assign(REG0(), d.reg); return null;
    case 'eco': if (!dv) return 'la división ya no existe'; dv.eco = Object.assign({}, dv.eco, d.eco); return null;
    case 'reparto': if (!dv) return 'la división ya no existe'; dv.eco.rep = d.rep; return null;
    case 'fr': if (!X.fr[d.lv]) return 'ese nivel ya no tiene divisiones abajo'; X.fr[d.lv] = Object.assign(FR0(), d.fr); return null;
    case 'cal': X.cal = Object.assign(CAL0(), d.cal); return null;
    case 'cupos': X.cupos = d.cupos.map(c => Object.assign({}, c)); return null;
    case 'copa': if (d.borrar) { X.copas = X.copas.filter(c => c.id !== d.id); return null } { const c = X.copas.find(x => x.id === d.id); if (c) Object.assign(c, d.copa, { hist: c.hist }); else X.copas.push(Object.assign({ hist: [], activo: 1 }, d.copa, { id: d.id })) } return null;
    case 'div+': { if (!d.zona) { const fr = {}; Object.keys(X.fr).forEach(k => { fr[+k >= d.lv ? +k + 1 : +k] = X.fr[k] }); fr[d.lv] = fr[d.lv] || FR0(); if (d.lv > 1) fr[d.lv - 1] = fr[d.lv - 1] || FR0(); X.fr = fr; X.divs.forEach(x => { if (x.lv >= d.lv) x.lv++ }) }
      const nd = { id: d.id, n: d.n, lv: d.lv, key: null, eq: [], fmt: FMT0(clamp(+d.equipos || 10, 2, 40)), reg: REG0(), ide: ide0(X.divs.length, sigla(d.n)), hist: [], nueva: X.season + 1 }; nd.eco = eco0(X, nd); X.divs.push(nd);
      /* la división nueva al fondo se llena con los clubes sin división y clubes amateurs nuevos */
      const ul = Math.max(...niveles(X)); if (d.lv === ul) { const lib = X.libres.splice(0, nd.fmt.n); nd.eq.push(...lib); let k = 0; while (nd.eq.length < nd.fmt.n && k++ < 80) { const n = amateur(X, k); if (n) nd.eq.push(n) } }
      return null }
    case 'div-': { if (!dv) return 'la división ya no existe'; if (X.divs.length <= 1) return 'tiene que quedar una división'; const zs = zonas(X, dv.lv).filter(x => x !== dv), lvs = niveles(X);
      const dst = zs.length ? zs : zonas(X, lvs[lvs.indexOf(dv.lv) + 1] || lvs[lvs.indexOf(dv.lv) - 1]); dv.eq.forEach((n, i) => { const z = dst[i % dst.length]; z.eq.push(n); z.fmt.n++ }); X.divs = X.divs.filter(x => x !== dv); compactar(X); return null }
    case 'fusion': { const a = D(X, d.a), b = D(X, d.b); if (!a || !b) return 'una de las divisiones ya no existe'; a.eq.push(...b.eq.filter(n => !a.eq.includes(n))); a.fmt.n = a.eq.length; a.lv = Math.min(a.lv, b.lv); X.divs = X.divs.filter(x => x !== b); compactar(X); return null }
    case 'dividir': { if (!dv) return 'la división ya no existe'; const z = clamp(+d.zonas || 2, 2, 4), eq = dv.eq.slice().sort((x, y) => M().fuerzaBase(X, y) - M().fuerzaBase(X, x)), grupos = [...Array(z)].map(() => []);
      eq.forEach((n, i) => { const v = Math.floor(i / z), k = i % z; grupos[v % 2 ? z - 1 - k : k].push(n) });
      const nombres = d.nombres && d.nombres.length ? d.nombres : [...Array(z)].map((_, i) => dv.n + ' · Zona ' + 'ABCD'[i]); dv.eq = grupos[0]; dv.fmt.n = grupos[0].length; const base = dv.n; dv.n = nombres[0];
      for (let i = 1; i < z; i++) { const nd = JSON.parse(JSON.stringify(Object.assign({}, dv, { S: null, ult: null, gol: null, disc: null, rec: null }))); nd.id = nuevoId(X, 'd'); nd.n = nombres[i]; nd.eq = grupos[i]; nd.fmt.n = grupos[i].length; nd.hist = []; nd.ide = ide0(X.divs.length + i, sigla(base) + 'ABCD'[i]); X.divs.push(nd) } return null }
    case 'orden': { if (!dv) return 'la división ya no existe'; const lvs = niveles(X), i = lvs.indexOf(dv.lv), j = i + d.dir; if (j < 0 || j >= lvs.length) return 'no hay nivel para moverla'; const a = lvs[i], b = lvs[j];
      X.divs.forEach(x => { if (x.lv === a) x.lv = b; else if (x.lv === b) x.lv = a }); return null }
    case 'club+': case 'mover': { if (!dv) return 'la división ya no existe'; const de = divDe(X, d.n); if (de === dv) return null; if (de) { de.eq = de.eq.filter(x => x !== d.n); I().setSat(X, d.n, M().sat(X, d.n) + (dv.lv < de.lv ? 15 : -20)) } X.libres = X.libres.filter(x => x !== d.n); dv.eq.push(d.n); return null }
    case 'club-': { const de = divDe(X, d.n); if (de) de.eq = de.eq.filter(x => x !== d.n); X.libres = X.libres.filter(x => x !== d.n); X.borrados.push([d.n, X.season]); return null }
    case 'clubFus': { const a = divDe(X, d.a), b = divDe(X, d.b); if (!a && !X.libres.includes(d.a)) return 'el club ya no existe'; if (b) b.eq = b.eq.filter(x => x !== d.b); X.libres = X.libres.filter(x => x !== d.b);
      X.bonClub[d.a] = r2((X.bonClub[d.a] || 0) + clamp((M().fuerzaBase(X, d.b) - M().fuerzaBase(X, d.a)) * .3, 0, 3) + .8); club(X, d.a).fin = r1(club(X, d.a).fin + club(X, d.b).fin); I().setSat(X, d.a, Math.max(M().sat(X, d.a), M().sat(X, d.b))); X.borrados.push([d.b, X.season, 'fusión con ' + d.a]); return null }
    case 'refundar': { const de = divDe(X, d.n); if (de) de.eq = de.eq.filter(x => x !== d.n); const ul = zonas(X, Math.max(...niveles(X))), dst = ul.reduce((b, z) => z.eq.length < b.eq.length ? z : b, ul[0]);
      const ref = dst.eq.length ? dst.eq.reduce((a, m) => a + M().fuerzaBase(X, m), 0) / dst.eq.length - 1 : 55; const old = X.nuevos[d.n] || {};
      X.nuevos[d.n] = { f: r1(ref), s: X.season + 1, ciudad: old.ciudad || '', est: old.est || '', cap: old.cap || 3000, col: old.col || ['#1f4e9a', '#ffffff'], gen: 1, refundado: X.season + 1 };
      X.bonClub[d.n] = 0; X.club[d.n] = { fin: 1, sanc: [] }; I().setSat(X, d.n, 55); dst.eq.push(d.n); return null }
    case 'renClub': { const n = d.n, m = d.nuevo; if (!X.nuevos[n]) return 'solo se renombran los clubes de la federación'; X.divs.forEach(x => x.eq = x.eq.map(y => y === n ? m : y)); X.libres = X.libres.map(y => y === n ? m : y);
      X.nuevos[m] = X.nuevos[n]; delete X.nuevos[n]; [X.sat, X.club, X.bonClub].forEach(o => { if (o[n] != null) { o[m] = o[n]; delete o[n] } }); X.reg.forEach(r => { if (r[2] === n) r[2] = m }); return null }
    case 'plantilla': return aplicarPlantilla(X, d.tpl);
    case 'real': return aplicarPlantilla(X, plantillaReal(X));
  } return 'cambio desconocido' }
/* club amateur nuevo para llenar una división (nombre genérico con una ciudad del país; nunca el de un club real) */
function amateur(X, k) { const R = window.MC_DIVR, ciudades = []; try { R.club.forEach((v, key) => { if (v && v.ciudad && todos(X).includes(key)) ciudades.push(v.ciudad) }) } catch (e) { }
  const pre = ['Atlético', 'Deportivo', 'Sportivo', 'Juventud', 'Unión Vecinal', 'Social y Deportivo', 'Club Barrio', 'Estrella'], C = ciudades.length ? [...new Set(ciudades)] : ['Norte', 'Sur', 'Este', 'Oeste', 'Centro'];
  for (let i = 0; i < 40; i++) { const n = pre[(k + i) % pre.length] + ' ' + C[(k * 7 + i * 3) % C.length]; const r = M().crearClub(X, { n, ciudad: C[(k * 7 + i * 3) % C.length], amateur: 1 }); if (r && r.ok) { X.libres = X.libres.filter(x => x !== n); return n } } return null }

/* ---------- plantillas ---------- */
function plantilla(X, nombre) { return { tipo: 'mc-federacion-plantilla', v: 1, nombre: String(nombre || 'Plantilla de ' + X.pais).slice(0, 60), pais: X.pais,
  divs: X.divs.map(d => ({ n: d.n, lv: d.lv, fmt: Object.assign({}, d.fmt), reg: Object.assign({}, d.reg), eco: Object.assign({}, d.eco), ide: Object.assign({}, d.ide) })),
  fr: JSON.parse(JSON.stringify(X.fr)), cal: Object.assign({}, X.cal), cupos: X.cupos.map(c => Object.assign({}, c)),
  copas: X.copas.map(c => ({ id: c.id, n: c.n, tipo: c.tipo, niveles: c.niveles, fmt: Object.assign({}, c.fmt), premio: c.premio, ide: Object.assign({}, c.ide), activo: c.activo })) } }
function exportar(X, nombre) { return JSON.stringify(plantilla(X, nombre), null, 1) }
function validarPlantilla(t) { if (!t || t.tipo !== 'mc-federacion-plantilla' || !Array.isArray(t.divs) || !t.divs.length) return 'No es una plantilla de ligas del Modo Federación';
  if (t.divs.length > 30) return 'Demasiadas divisiones'; for (const d of t.divs) { if (!nombreOk(String(d.n || '')) || !(+d.lv >= 1 && +d.lv <= 12) || !d.fmt || !(+d.fmt.n >= 2 && +d.fmt.n <= 40)) return 'Hay una división con datos no válidos: ' + String(d.n || '').slice(0, 30) } return null }
function importar(X, txt) { let t; try { t = typeof txt === 'string' ? JSON.parse(txt) : txt } catch (e) { return { error: 'El archivo no es JSON válido' } } const e = validarPlantilla(t); if (e) return { error: e };
  return { ok: true, p: proponer(X, 'plantilla', { tpl: t }) } }
/* reparte los clubes actuales en la estructura de la plantilla (por nivel y tabla) */
function aplicarPlantilla(X, t) { const e = validarPlantilla(t); if (e) return e; const ord = [];
  niveles(X).forEach(lv => { const zs = zonas(X, lv), l = zs.map(d => (d.ult ? d.ult.fin.filter(n => d.eq.includes(n)) : []).concat(d.eq.filter(n => !d.ult || !d.ult.fin.includes(n)))); for (let j = 0; j < Math.max(0, ...l.map(x => x.length)); j++) l.forEach(x => { if (x[j]) ord.push(x[j]) }) });
  ord.push(...X.libres.splice(0));
  const tds = t.divs.slice().sort((a, b) => a.lv - b.lv), nuevas = tds.map((d, i) => { const nd = { id: 'd' + i, n: d.n, lv: +d.lv, key: null, eq: [], fmt: Object.assign(FMT0(+d.fmt.n), d.fmt), reg: Object.assign(REG0(), d.reg), ide: Object.assign(ide0(i, sigla(d.n)), d.ide), hist: [] }; const viejo = X.divs.find(x => x.n === d.n); if (viejo) nd.hist = viejo.hist; nd.eco = Object.assign(eco0(X, nd), d.eco); return nd });
  const lvs = [...new Set(nuevas.map(d => d.lv))].sort((a, b) => a - b); let k = 0;
  lvs.forEach((lv, i) => { const zs = nuevas.filter(d => d.lv === lv), T = zs.reduce((a, d) => a + d.fmt.n, 0), ult = i === lvs.length - 1, toma = ult ? ord.slice(k) : ord.slice(k, k + T); k += toma.length;
    const srt = toma.slice().sort((a, b) => M().fuerzaBase(X, b) - M().fuerzaBase(X, a)); srt.forEach((n, j) => { const v = Math.floor(j / zs.length), q = j % zs.length; zs[v % 2 ? zs.length - 1 - q : q].eq.push(n) }) });
  nuevas.forEach(d => { if (d.eq.length !== d.fmt.n && d.eq.length >= 2) d.fmt.n = d.eq.length }); X.divs = nuevas.filter(d => d.eq.length >= 2 || nuevas.length === 1);
  /* las que quedaron vacías no se juegan (no hay clubes): se avisa */
  if (X.divs.length < nuevas.length) I().aviso(X, 'Algunas divisiones de la plantilla quedaron sin clubes y no se arman.');
  compactar(X); Object.keys(t.fr || {}).forEach(k => { if (X.fr[k]) X.fr[k] = Object.assign(FR0(), t.fr[k]) });
  if (t.cal) X.cal = Object.assign(CAL0(), t.cal); if (Array.isArray(t.cupos)) X.cupos = t.cupos.map(c => Object.assign({}, c)).filter(c => X.divs.some(d => d.id === c.div) || X.copas.some(x => x.id === c.div));
  if (Array.isArray(t.copas) && t.copas.length) X.copas = t.copas.map(c => Object.assign({ hist: (X.copas.find(x => x.n === c.n) || {}).hist || [] }, c)); return null }
function plantillaReal(X) { const Y = Object.assign({}, X, { divs: M().estructura(X.pais), fr: null, copas: null, cupos: null, cal: null, comp: { copa: 1, super: 1, torneos: [] } });
  inicial(Y); const t = plantilla(Y, 'Formato real de ' + X.pais); t.divs.forEach((d, i) => d.fmt.n = Y.divs[i].eq.length); return t }

/* ---------- edición inmediata: identidad, sanciones, clubes ---------- */
function identidad(X, tipo, id, o) { const obj = tipo === 'copa' ? X.copas.find(c => c.id === id) : D(X, id); if (!obj) return 'No existe';
  if (o.n != null) { const n = String(o.n).trim(); if (!nombreOk(n)) return 'Nombre no válido'; obj.n = n }
  obj.ide = Object.assign({}, obj.ide); ['c1', 'c2'].forEach(k => { if (o[k] != null && /^#[0-9a-f]{6}$/i.test(o[k])) obj.ide[k] = o[k] }); if (o.forma && FORMAS[o.forma]) obj.ide.forma = o.forma;
  if (o.sigla != null) obj.ide.sigla = String(o.sigla).replace(/[^\wÁÉÍÓÚÑáéíóúñ]/g, '').slice(0, 4).toUpperCase();
  if (o.spon != null) { const s = String(o.spon).trim().slice(0, 40); if (/[<>"]/.test(s)) return 'Nombre comercial no válido'; obj.ide.spon = s; if (tipo !== 'copa') obj.eco.spon = s }
  M().guardar(X); return null }
function sancionar(X, n, t, v) { if (!SANC[t]) return 'Sanción desconocida'; if (!todos(X).includes(n)) return 'Ese club no juega en ninguna división'; const c = club(X, n), s = { t, v: t === 'puntos' ? clamp(Math.round(+v || 3), 1, 30) : t === 'publico' ? clamp(Math.round(+v || 2), 1, 10) : 1, s: X.season };
  c.sanc.push(s); I().setSat(X, n, M().sat(X, n) - (t === 'admin' ? 30 : t === 'puntos' ? 10 : 6));
  /* la quita de puntos rige ya: se actualiza la tabla de esta temporada */
  if (t === 'puntos') { const d = divDe(X, n); if (d && d.S) d.S.desc.ajustes = ajustes(X, d.eq) }
  I().aviso(X, `Sanción a ${n}: ${t === 'puntos' ? 'quita de ' + s.v + ' puntos' : t === 'publico' ? s.v + ' partidos sin público' : 'descenso administrativo al terminar la temporada'}.`); M().guardar(X); return null }
function quitarSancion(X, n, i) { const c = X.club[n]; if (!c || !c.sanc[i]) return 'No existe'; const s = c.sanc.splice(i, 1)[0]; if (s.t === 'puntos') { const d = divDe(X, n); if (d && d.S) d.S.desc.ajustes = ajustes(X, d.eq) } I().setSat(X, n, M().sat(X, n) + 4); M().guardar(X); return null }
function editarClub(X, n, o) { const x = X.nuevos[n]; if (!x) { /* de los clubes reales solo se cambian los colores que muestra la federación */ X.colores = X.colores || {}; if (o.c1 || o.c2) X.colores[n] = [o.c1 || '#1f4e9a', o.c2 || '#ffffff']; M().guardar(X); return null }
  if (o.ciudad != null) x.ciudad = String(o.ciudad).replace(/[<>"]/g, '').slice(0, 40); if (o.est != null) x.est = String(o.est).replace(/[<>"]/g, '').slice(0, 50); if (o.cap != null) x.cap = clamp(Math.round(+o.cap || 5000), 500, 120000);
  if (o.c1 && /^#[0-9a-f]{6}$/i.test(o.c1)) x.col = [o.c1, x.col[1]]; if (o.c2 && /^#[0-9a-f]{6}$/i.test(o.c2)) x.col = [x.col[0], o.c2];
  if (o.nuevo && o.nuevo !== n) { const m = String(o.nuevo).trim().replace(/\s+/g, ' '); if (m.length < 3 || m.length > 40 || /[<>"]/.test(m)) return 'Nombre no válido'; if (todos(X).concat(X.libres).some(y => fold(y) === fold(m))) return 'Ya hay un club con ese nombre'; proponer(X, 'renClub', { n, nuevo: m }) }
  M().guardar(X); return null }

/* ---------- validación de la estructura (para el editor) ---------- */
function revisar(X) { const out = [], lvs = niveles(X);
  lvs.slice(0, -1).forEach((lv, i) => { const fr = X.fr[lv]; if (!fr || fr.cerrada) return; const inf = zonas(X, lvs[i + 1]), c = cuentaFr(X, lv, fr), tot = c.bajan, finZ = c.finZ, red = c.red;
    if (c.auto && tot < finZ + red) out.push(`Nivel ${lv}: bajan ${tot} pero el reducido y la final entre zonas dan ${finZ + red} ascensos. Subí los descensos.`);
    if (fr.red && fr.red > inf.reduce((a, d) => a + d.eq.length, 0) - c.dir - finZ) out.push(`Nivel ${lv + 1}: no hay equipos suficientes para el reducido.`) });
  proyeccion(X).forEach(o => { if (o.mal) out.push(o.mal) });
  X.divs.forEach(d => { const e = FM().validar(descDiv(X, d), d.eq.length); if (e.length) out.push(d.n + ': ' + e.join(' ')) }); return out }

window.MCFedLigas = { TIPOS, PTS, DESEMP, TOPE, REPARTO, SANC, FORMAS, REG0, FR0, CAL0, FMT0, RITMO,
  migrar, inicial, iniciar, avanzar, cerrarA, ascensos, cuentaFr, proyeccion, MINZ, MAXZ, historia, tamanos, aplicarPend, reglas, mercado, eco0, descDiv, descCopa, participantes, tablasDiv, fixture, goleadores, promediosDiv,
  proponer, votar, forzar, retirar, confirmarTodo, aplicar, textoDe, interes, plantilla, exportar, importar, validarPlantilla, plantillaReal, identidad, sancionar, quitarSancion, editarClub, revisar,
  inscriptos, once, pesos, niveles, zonas, divDe, todos, club, nuevoId, _cache: CACHE };
})();
