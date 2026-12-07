/* ===== MODO CARRERA 12.24 · MODO FEDERACIÓN · NÚCLEO =====
   Una partida aparte (no toca las carreras): dirigís la federación de un país con liga en el juego.
   - Guardado propio: localStorage 'mc_fed_<id>' (+ índice 'mc_fed_idx'); con sesión, también en la nube (tabla federaciones).
   - Ligas del país: las divisiones reales del juego (data/divisiones.js y data/mundo/*) copiadas a la partida al crearla.
     Se pueden editar (equipos, clubes nuevos, divisiones, formatos de la etapa 6). Cada temporada se juega con
     MCFormatos (js/competiciones/formatos.js) y la fuerza de cada club; los cambios de formato rigen desde la temporada siguiente.
   - Selección: las competiciones internacionales de la etapa C (MCInter: eliminatorias, copas continentales, Mundial,
     Nations League) y el ranking Elo del juego, sobre una "carrera" interna de la federación que solo existe mientras se
     calcula (career vuelve a ser la de antes en el mismo paso; window.save no hace nada en ese momento). Los partidos
     de tu selección se juegan con MCPartido (el mismo partido del modo carrera) o se simulan.
   - Juveniles, infraestructura, relación con clubes, presupuesto, objetivos, junta, reputación e historial.
   Los nombres de los juveniles y de los planteles de clubes nuevos combinan nombres y apellidos de futbolistas reales
   del país (mismo criterio que la cantera de la etapa C); se revisa que el nombre completo no sea el de un jugador real. */
(function () {
'use strict';
const VERSION = 1, BASE = 2026, KP = 'mc_fed_', KI = 'mc_fed_idx', KU = 'mc_fed_ult';
const LS = (() => { try { return window.localStorage } catch (e) { return null } })();
const fold = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 };
const rng = seed => { let a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = v => Math.round(v * 10) / 10;
const DR = () => window.MC_DIVR || null;
const LGS = () => typeof LEAGUES !== 'undefined' ? LEAGUES : (window.LEAGUES || {});
const CLS = () => typeof CLUBS !== 'undefined' ? CLUBS : (window.CLUBS || {});
const ORD = () => typeof LEAGUE_ORDER !== 'undefined' ? LEAGUE_ORDER : (window.LEAGUE_ORDER || []);

/* ---------- opciones del asistente ---------- */
const DUR = [5, 10, 15, 0];                                   /* 0 = infinito */
const DIF = { principiante: { n: 'Principiante', pres: 1.4, e: .6, junta: 75, rojo: 4 }, normal: { n: 'Normal', pres: 1, e: 1, junta: 65, rojo: 3 },
  experto: { n: 'Experto', pres: .75, e: 1.4, junta: 55, rojo: 2 }, leyenda: { n: 'Leyenda', pres: .55, e: 1.8, junta: 45, rojo: 2 } };
const DES = { bajo: { n: 'Bajo', off: -3, sc: 30, pres: .75 }, medio: { n: 'Medio', off: 0, sc: 50, pres: 1 }, alto: { n: 'Alto', off: 2.5, sc: 70, pres: 1.25 } };
const OBJ = { ranking: 'Mejorar el ranking mundial', mundial: 'Clasificar al próximo Mundial', divisiones: 'Potenciar las divisiones locales', juvenil: 'Desarrollar el fútbol juvenil', infra: 'Mejorar la infraestructura' };
const SL = ['sep', 'oct', 'nov', 'ene', 'mar', 'jun'], FR = { sep: .12, oct: .30, nov: .46, ene: .5, mar: .72 };
const MES = { sep: 'Septiembre', oct: 'Octubre', nov: 'Noviembre', ene: 'Enero', mar: 'Marzo', jun: 'Junio' };
/* infraestructura: costo (M€), temporadas y efecto real (fuerza de los clubes, juveniles, ingresos, reputación) */
const INFRA = {
  centros: { n: 'Centros de entrenamiento regionales', c: 36, d: 2, ef: 'Clubes de 1ª y 2ª: +1,5 de nivel', fx: F => { F.bon.l1 += 1.5; F.bon.l2 += 1.5 } },
  estclub: { n: 'Plan de estadios de clubes', c: 30, d: 2, ef: 'Todos los clubes: +1 de nivel y +8 de satisfacción', fx: F => { F.bon.all += 1; satTodos(F, 8) } },
  entrenadores: { n: 'Programa de formación de entrenadores', c: 14, d: 1, ef: 'Todos los clubes: +1 de nivel; juveniles: +1 de progreso', fx: F => { F.bon.all += 1; F.juv.g += 1 } },
  car: { n: 'Centro de alto rendimiento juvenil', c: 26, d: 2, ef: 'Juveniles: +5 de calidad y +1 de progreso', fx: F => { F.juv.q += 5; F.juv.g += 1 } },
  scouting: { n: 'Red nacional de captación', c: 10, d: 1, ef: 'Juveniles: +2 por temporada y +2 de calidad', fx: F => { F.juv.n += 2; F.juv.q += 2 } },
  estadio: { n: 'Estadio nacional', c: 60, d: 3, ef: 'Reputación +8 e ingresos +4 M€ por temporada', fx: F => { F.rep = clamp(F.rep + 8, 0, 100); F.ext.tv += 4 } },
  medicina: { n: 'Centro de medicina deportiva', c: 16, d: 1, ef: 'Todos los clubes: +0,5 de nivel', fx: F => { F.bon.all += .5 } },
  datos: { n: 'Plataforma de TV y datos', c: 18, d: 1, ef: 'Ingresos de TV +3 M€ y patrocinios +5 %', fx: F => { F.ext.tv += 3; F.ext.pat += .05 } }
};
/* proyectos compartidos con los clubes (uno de cada uno por temporada) */
const COMPARTIDOS = {
  fondo: { n: 'Fondo de desarrollo de clubes', c: 8, ef: 'Satisfacción +6 y nivel +0,3 en todos los clubes', fx: F => { satTodos(F, 6); F.bon.all += .3 } },
  canchas: { n: 'Canchas para el ascenso', c: 6, ef: 'Divisiones de ascenso: nivel +0,8 y satisfacción +8', fx: F => { for (let l = 2; l <= 6; l++) F.bon['l' + l] = (F.bon['l' + l] || 0) + .8; satNivel(F, l => l >= 2, 8) } },
  formadores: { n: 'Formadores en las canteras', c: 5, ef: 'Satisfacción +4; juveniles: +1 de calidad', fx: F => { satTodos(F, 4); F.juv.q += 1 } }
};
const CAL = { clubes: 'Priorizar a los clubes', equilibrado: 'Equilibrado', seleccion: 'Priorizar la selección' };
const TV = { merito: 'Por mérito deportivo', igualitario: 'Igualitario' };

/* ---------- países con liga en el juego ---------- */
function paises() { const R = DR(), C = CLS(), M = (window.MC10 && MC10.META) || {};
  return ORD().filter(k => !(R && R.esDiv && R.esDiv(k)) && Array.isArray(C[k]) && C[k].length >= 4 && M[k]).sort((a, b) => a.localeCompare(b, 'es')) }
const flag = p => { try { return window.MC10 ? MC10.flag(p) : '' } catch (e) { return '' } };
async function cargarPais(p) { const R = DR(); if (!R || !R.archivoDe) return; const a = R.archivoDe(p); if (a) try { await R.cargar(a) } catch (e) { } }
/* estructura real: niveles de R.paises (o solo la primera) */
function estructura(p) { const R = DR(), L = LGS(), C = CLS(), out = [], P = R && R.paises && R.paises[p];
  const niveles = P && P.niveles && P.niveles.length ? P.niveles : [[null]];
  const reglas = ((window.MC_DIVS && MC_DIVS.reglas) || []).filter(r => r.pais === p);
  niveles.forEach((cods, i) => { (cods || [null]).forEach(cod => { const key = cod ? (R.code2key[cod] || p) : p, eq = (C[key] || []).slice(); if (eq.length < 2) return;
    const lg = L[key] || {}, rg = reglas.find(r => (r.sup || []).includes(cod)), ult = i === niveles.length - 1;
    const desc = { tipo: 'liga', ruedas: (lg.mc10 && lg.mc10.legs) || 2, n: eq.length, bajan: ult ? 0 : rg ? (rg.bajan || 0) : (i === 0 ? Math.min(3, Math.max(1, Math.round(eq.length / 7))) : 0), poAsc: false, playoff: 4 };
    if (!ult && !desc.bajan) desc.bajan = Math.min(3, Math.max(1, Math.round(eq.length / 8)));
    out.push({ id: 'd' + out.length, n: lg.nombre || String(key).split(' · ').slice(1).join(' · ') || key, lv: i + 1, key, eq, fmt: desc, prox: null, ult: null }) }) });
  return out }

/* ---------- estado ---------- */
let F = null;          /* federación abierta */
const nivelDe = (F, n) => { for (const d of F.divs) if (d.eq.includes(n)) return d.lv; return 0 };
const divDe = (F, n) => F.divs.find(d => d.eq.includes(n)) || null;
const niveles = F => [...new Set(F.divs.map(d => d.lv))].sort((a, b) => a - b);
const todos = F => F.divs.flatMap(d => d.eq);
function fuerzaBase(F, n) { const x = F.nuevos[n]; if (x) return x.f; try { return +window.mcClubStrength(n) || 60 } catch (e) { return 60 } }
function fuerza(F, n, lv) { lv = lv || nivelDe(F, n) || 9; return r1(fuerzaBase(F, n) + F.off + F.bon.all + (F.bon['l' + lv] || 0) + (F.bonClub[n] || 0)) }
function nivelMedio(F, lv) { const eq = F.divs.filter(d => d.lv === (lv || 1)).flatMap(d => d.eq); return eq.length ? r1(eq.reduce((a, n) => a + fuerza(F, n, lv || 1), 0) / eq.length) : 0 }
const sat = (F, n) => F.sat[n] != null ? F.sat[n] : 60;
function setSat(F, n, v) { F.sat[n] = Math.round(clamp(v, 0, 100)) }
function satTodos(F, d) { todos(F).forEach(n => setSat(F, n, sat(F, n) + d)) }
function satNivel(F, f, d) { F.divs.forEach(d0 => { if (f(d0.lv)) d0.eq.forEach(n => setSat(F, n, sat(F, n) + d)) }) }
function satProm(F) { const t = todos(F); return t.length ? Math.round(t.reduce((a, n) => a + sat(F, n), 0) / t.length) : 60 }
function devLabel(sc) { return sc < 40 ? 'Bajo' : sc < 60 ? 'Medio' : sc < 80 ? 'Alto' : 'Muy alto' }
function mov(F, concepto, monto) { F.pres = r1(F.pres + monto); F.mov.unshift([F.season, concepto, r1(monto)]); if (F.mov.length > 240) F.mov.length = 240 }
function aviso(F, t) { F.inbox.unshift(t); if (F.inbox.length > 60) F.inbox.length = 60 }

/* ---------- "carrera" interna de la federación (para MCInter y el ranking del juego) ---------- */
function jugadoresJuv(F) { return F.juv.lista.map((j, i) => ({ id: 9e5 + i, name: j.name, pos: j.pos, rating: Math.round(j.r), potential: j.pot, age: j.age, nat: F.pais, fitness: 95, morale: 75, goals: 0, assists: 0 })) }
function pseudo(F) { return { __fed: 1, id: 'fed-' + F.id, club: '', country: F.pais, season: F.season, round: F.slot, manager: 'Federación', players: jugadoresJuv(F), world: F.mundo, inbox: F.inbox, sel: F.sel, board: F.junta, budget: F.pres } }
function conCar(F, fn) { let prev = null; try { prev = career } catch (e) { } const ps = window.save; window.save = function () { };
  const c = pseudo(F); career = c; try { return fn(c) } finally { career = prev; window.save = ps } }
function ranking(F) { return conCar(F, () => { const r = window.mcNTRanking ? mcNTRanking(null) : [], st = window.mcNTState ? mcNTState() : { pts: {} }; return { pos: r.indexOf(F.pais) + 1, pts: st.pts[F.pais] || 0, n: r.length } }) }

/* ---------- nombres (juveniles y planteles de clubes nuevos) ---------- */
let NOM = null, NOMK = '';
function nombres(p) { if (NOM && NOMK === p) return NOM; const fn = [], ln = [], reales = new Set(); let d = null; try { d = window.mcDB ? mcDB() : null } catch (e) { }
  ((d && d.list) || []).forEach(o => { reales.add(fold(o.name)); if (o.nat !== p) return; const x = String(o.name).replace(/\s*\(.*\)$/, '').split(' '); if (x.length >= 2 && x[0].length > 2 && !/\./.test(x[0])) { fn.push(x[0]); ln.push(x[x.length - 1]) } });
  if (fn.length < 8) { const N = window.MC_DIV_NOMBRES || {}; const k = Object.keys(N)[0]; if (k) { fn.push(...N[k].f); ln.push(...N[k].l) } }
  NOMK = p; return NOM = { fn: [...new Set(fn)], ln: [...new Set(ln)], reales } }
function nombre(F, R, usados) { const N = nombres(F.pais); for (let i = 0; i < 30; i++) { const n = N.fn[Math.floor(R() * N.fn.length)] + ' ' + N.ln[Math.floor(R() * N.ln.length)]; const k = fold(n); if (!N.reales.has(k) && !usados.has(k)) { usados.add(k); return n } }
  return 'Juvenil ' + Math.floor(R() * 9000 + 1000) }
const POS = ['POR', 'DEF', 'DEF', 'DEF', 'MED', 'MED', 'MED', 'DEL', 'DEL'];
/* plantel generado de un club nuevo (siempre igual: semilla = nombre del club) */
function plantelNuevo(F, n) { const x = F.nuevos[n]; if (!x) return null; const R = rng(hash('club|' + n + '|' + F.id)), us = new Set(), out = [], cupo = { POR: 3, DEF: 8, MED: 8, DEL: 6 };
  for (const pos in cupo) for (let i = 0; i < cupo[pos]; i++) { const age = 18 + Math.floor(R() * 16); out.push({ name: nombre(F, R, us), pos, rating: Math.round(clamp(x.f - 4 + R() * 9 - (age < 21 ? 3 : 0), 40, 90)), age }) }
  return out.sort((a, b) => b.rating - a.rating) }
function plantel(F, n) { const p = plantelNuevo(F, n); if (p) return p; let r = []; try { r = window.rosterFor ? rosterFor(n) : [] } catch (e) { }
  return (r || []).map(x => ({ name: x[0], pos: x[1], rating: x[2], age: x[3] })).sort((a, b) => b.rating - a.rating) }

/* ---------- juveniles ---------- */
const PLAN = { bajo: { n: 'Bajo', c: 2, k: 0, q: 0 }, medio: { n: 'Medio', c: 5, k: 2, q: 2 }, alto: { n: 'Alto', c: 9, k: 4, q: 4 } };
function camada(F, R) { const J = F.juv, P = PLAN[J.plan] || PLAN.medio, n = 2 + J.acad + P.k + J.n, us = new Set(J.lista.map(j => fold(j.name))), clubes = F.divs.filter(d => d.lv <= 2).flatMap(d => d.eq), out = [];
  for (let i = 0; i < n; i++) { const r = clamp(46 + F.off * 2 + J.acad * 2 + J.q + P.q + Math.round(R() * 10 - 4), 38, 74); out.push({ name: nombre(F, R, us), pos: POS[Math.floor(R() * POS.length)], age: 16 + Math.floor(R() * 2), r, pot: clamp(Math.round(r + 12 + R() * 18 + J.q / 2), r + 4, 94), club: clubes.length ? clubes[Math.floor(R() * clubes.length)] : '', s: F.season }) }
  return out }
function crecer(F) { const J = F.juv, P = PLAN[J.plan] || PLAN.medio; J.lista.forEach(j => { j.age++; const g = 2.5 + J.g + J.acad * .5 + P.q * .4; j.r = r1(Math.min(j.pot, j.r + g)) });
  const sale = J.lista.filter(j => j.age > 23); J.egresados += sale.length; J.lista = J.lista.filter(j => j.age <= 23); if (J.lista.length > 90) { J.lista.sort((a, b) => b.r - a.r); J.lista.length = 90 } }

/* ---------- objetivos ---------- */
function proxMundial(s) { for (let y = s + 1; y < s + 9; y++) if (y % 4 === 2 && y >= 2030) return y; return null }
function objetivo(F, tipo, plazo) { const e = DIF[F.dif].e, s = F.season, rk = F.rk.length ? F.rk[F.rk.length - 1][1] : 50, hasta = s + (plazo === 'corto' ? 0 : plazo === 'medio' ? 2 : Math.max(4, Math.min(F.dur || 6, 8)) - 1);
  const o = { id: tipo + '|' + plazo + '|' + s, tipo, plazo, desde: s, hasta, ok: null };
  if (tipo === 'ranking') { const d = Math.round((plazo === 'corto' ? 0 : plazo === 'medio' ? 4 : 10) * e); o.meta = Math.max(1, rk - d + (plazo === 'corto' ? Math.round(4 / e) : 0)); o.txt = plazo === 'corto' ? `Terminar la temporada entre los ${o.meta} primeros del ranking mundial` : `Llegar al puesto ${o.meta} del ranking mundial` }
  else if (tipo === 'mundial') { const y = proxMundial(s); o.meta = y; o.hasta = y ? y - 1 : hasta; o.txt = `Clasificar al Mundial ${y}` }
  else if (tipo === 'divisiones') { const base = nivelMedio(F, 1); o.meta = r1(base + (plazo === 'corto' ? .3 : plazo === 'medio' ? 1.2 : 2.5) * e); o.txt = `Nivel medio de la primera división: ${String(o.meta).replace('.', ',')}` }
  else if (tipo === 'juvenil') { o.meta = Math.max(1, Math.round((plazo === 'corto' ? 1 : plazo === 'medio' ? 2 : 4) * e)); o.umbral = plazo === 'corto' ? 62 : 70; o.txt = `Tener ${o.meta} ${o.meta === 1 ? 'juvenil' : 'juveniles'} con ${o.umbral} o más de nivel` }
  else if (tipo === 'infra') { o.meta = Math.max(1, Math.round((plazo === 'corto' ? 1 : plazo === 'medio' ? 2 : 4) * Math.min(e, 1.4))); o.txt = `Terminar ${o.meta} ${o.meta === 1 ? 'proyecto' : 'proyectos'} de infraestructura` }
  else if (tipo === 'presupuesto') { o.meta = 0; o.txt = 'Terminar la temporada sin números rojos' }
  return o }
function avance(F, o) { if (o.tipo === 'ranking') { const r = F.rk.length ? F.rk[F.rk.length - 1][1] : 99; return { v: r, ok: r <= o.meta, p: clamp(Math.round(100 * (1 - (r - o.meta) / Math.max(1, r))), 0, 100), txt: 'Puesto ' + r } }
  if (o.tipo === 'mundial') { const st = F.mundo.int || {}, cl = (st.clas || {})['wc' + o.meta] || [], host = (({ 2030: ['España', 'Portugal', 'Marruecos', 'Argentina', 'Uruguay', 'Paraguay'], 2034: ['Arabia Saudita'] })[o.meta] || []);
    const ok = cl.includes(F.pais) || host.includes(F.pais); return { v: ok ? 1 : 0, ok, p: ok ? 100 : Math.round(100 * clamp((F.season - o.desde) / Math.max(1, o.hasta - o.desde + 1), 0, .9)), txt: ok ? 'Clasificado' : 'Sin clasificar' } }
  if (o.tipo === 'divisiones') { const v = nivelMedio(F, 1); return { v, ok: v >= o.meta, p: clamp(Math.round(100 * v / o.meta), 0, 100), txt: String(v).replace('.', ',') } }
  if (o.tipo === 'juvenil') { const v = F.juv.lista.filter(j => j.r >= o.umbral).length; return { v, ok: v >= o.meta, p: clamp(Math.round(100 * v / o.meta), 0, 100), txt: v + ' de ' + o.meta } }
  if (o.tipo === 'infra') { const v = F.infra.hechos.filter(x => x[1] >= o.desde).length; return { v, ok: v >= o.meta, p: clamp(Math.round(100 * v / o.meta), 0, 100), txt: v + ' de ' + o.meta } }
  if (o.tipo === 'presupuesto') return { v: F.pres, ok: F.pres >= 0, p: F.pres >= 0 ? 100 : 0, txt: F.pres.toFixed(1).replace('.', ',') + ' M€' }
  return { ok: false, p: 0, txt: '' } }
function objetivosTemporada(F, primera) { const elegidos = F.objs.length ? F.objs : ['ranking'];
  F.obj.push(objetivo(F, 'presupuesto', 'corto'));
  elegidos.forEach((t, i) => { if (t !== 'mundial') F.obj.push(objetivo(F, t, 'corto')); if (primera) { F.obj.push(objetivo(F, t, t === 'mundial' ? 'largo' : 'medio')); if (i === 0 && t !== 'mundial') F.obj.push(objetivo(F, t, 'largo')) } });
  /* objetivos de mediano plazo que se cumplieron o vencieron: se renuevan */
  if (!primera) elegidos.forEach(t => { const vivos = F.obj.filter(o => o.tipo === t && o.ok == null && o.plazo !== 'corto'); if (!vivos.length) F.obj.push(objetivo(F, t, t === 'mundial' ? 'largo' : 'medio')) });
  const vistos = new Set(); F.obj = F.obj.filter(o => { if (o.ok == null && vistos.has(o.tipo + o.plazo)) return false; if (o.ok == null) vistos.add(o.tipo + o.plazo); return true }) }

/* ---------- crear / guardar / abrir ---------- */
async function crear(o) {
  o = o || {}; const pais = o.pais; if (!pais || !paises().includes(pais)) throw new Error('Elegí una federación');
  await cargarPais(pais);
  const dif = DIF[o.dif] ? o.dif : 'normal', des = DES[o.des] ? o.des : 'medio', dur = DUR.includes(+o.dur) ? +o.dur : 10;
  const top = (CLS()[pais] || []), sT = top.length ? top.reduce((a, n) => a + (+window.mcClubStrength(n) || 60), 0) / top.length : 65;
  const base = Math.round(clamp(40 + (sT - 60) * 6, 20, 220) * DES[des].pres);
  const N = {
    v: VERSION, id: 'f' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), pais, nombre: 'Federación de ' + pais, creada: Date.now(),
    dur, dif, des, objs: (o.obj || []).filter(x => OBJ[x]).slice(0, 5), season: BASE, t: 0, slot: 0, fin: null,
    divs: estructura(pais), libres: [], nuevos: {}, sat: {}, off: DES[des].off, bon: { all: 0, l1: 0, l2: 0, l3: 0, l4: 0, l5: 0 }, bonClub: {},
    base, pres: r1(base * DIF[dif].pres), mov: [], rojo: 0, congelado: 0, junta: DIF[dif].junta, rep: 50, dev: DES[des].sc,
    juv: { acad: des === 'alto' ? 2 : 1, plan: 'medio', lista: [], q: 0, g: 0, n: 0, egresados: 0 }, infra: { act: [], hechos: [] }, comp: { copa: 1, super: 1, torneos: [] },
    pol: { cal: 'equilibrado', tv: 'merito', ces: 1 }, comp1: {}, ext: { tv: 0, pat: 0 },
    sel: { nat: pais, desde: BASE, conv: null, once: null, form: '4-3-3', estilo: 'Equilibrado', pj: 0, g: 0, e: 0, juv: { u23: null, u20: null, u17: null } },
    mundo: {}, inbox: [], obj: [], hist: [], rk: [], ntVisto: 0, _g: 0
  };
  if (!N.divs.length) throw new Error('Ese país no tiene liga en el juego');
  mov(N, 'Presupuesto inicial', 0);
  const rk = ranking(N); N.rk.push([BASE, rk.pos, rk.pts]); N.rep = clamp(Math.round(100 - (rk.pos - 1) * 1.1) * .6 + clamp((nivelMedio(N, 1) - 55) * 2.2, 0, 100) * .4, 5, 99) | 0;
  N.juv.lista = camada(N, rng(hash(N.id + '|juv0')));
  objetivosTemporada(N, true);
  aviso(N, `Bienvenido a la ${N.nombre}. Temporada ${BASE}/${String(BASE + 1).slice(2)}.`);
  F = N; guardar(N); return N }
function idx() { try { return JSON.parse(LS.getItem(KI) || '[]') || [] } catch (e) { return [] } }
function resumen(X) { return { id: X.id, nombre: X.nombre, pais: X.pais, season: X.season, t: X.t, dif: X.dif, act: Date.now(), fin: X.fin || null } }
function guardar(X) { X = X || F; if (!X || !LS) return false; X._g = (X._g || 0) + 1; const txt = JSON.stringify(X);
  try { LS.setItem(KP + X.id, txt) } catch (e) { return false }
  const l = idx().filter(x => x && x.id !== X.id); l.unshift(resumen(X)); try { LS.setItem(KI, JSON.stringify(l.slice(0, 20))); LS.setItem(KU, X.id) } catch (e) { }
  programarNube(X); return true }
function migrar(X) { if (!X || typeof X !== 'object') return null; X.v = X.v || 1; X.bon = Object.assign({ all: 0, l1: 0, l2: 0, l3: 0, l4: 0, l5: 0 }, X.bon || {}); X.ext = X.ext || { tv: 0, pat: 0 }; X.bonClub = X.bonClub || {}; X.libres = X.libres || []; X.nuevos = X.nuevos || {};
  X.comp = X.comp || { copa: 1, super: 1, torneos: [] }; X.comp1 = X.comp1 || {}; X.pol = X.pol || { cal: 'equilibrado', tv: 'merito', ces: 1 }; X.mundo = X.mundo || {}; X.inbox = X.inbox || []; X.obj = X.obj || []; X.hist = X.hist || []; X.rk = X.rk || [];
  X.sel = X.sel || { nat: X.pais }; X.sel.juv = X.sel.juv || { u23: null, u20: null, u17: null }; return X }
function abrir(id) { if (!LS) return null; let X = null; try { X = JSON.parse(LS.getItem(KP + id) || 'null') } catch (e) { } X = migrar(X); if (X) { F = X; try { LS.setItem(KU, X.id) } catch (e) { } } return X }
function borrar(id) { try { LS.removeItem(KP + id); LS.setItem(KI, JSON.stringify(idx().filter(x => x.id !== id))) } catch (e) { } if (F && F.id === id) F = null }
function ultima() { try { const u = LS.getItem(KU); if (u && LS.getItem(KP + u)) return u } catch (e) { } const l = idx(); return l.length ? l[0].id : null }

/* ---------- nube (tabla federaciones; solo con sesión) ---------- */
const enCuenta = () => { try { return !!(window.MCNube && MCNube.configurado && MCNube.configurado() && MCNube.sesion()) } catch (e) { return false } };
let tNube = null;
function programarNube(X) { if (!enCuenta()) return; clearTimeout(tNube); const id = X.id; tNube = setTimeout(() => { subirNube(id).catch(() => { }) }, 20000) }
async function subirNube(id) { if (!enCuenta()) throw new Error('Iniciá sesión para guardar en la nube'); const raw = LS.getItem(KP + id); if (!raw) throw new Error('Esa partida no está en este dispositivo');
  const X = JSON.parse(raw), z = await MCNube.comprimir(raw);
  const fila = { usuario: MCNube.usuario().id, partida: id, datos: z.datos, formato: z.formato, bytes: raw.length, seq: X._g || 0, version: (window.MCStore && MCStore.APP_VERSION) || '', nombre: X.nombre, pais: X.pais, temporada: X.season, actualizado: new Date().toISOString() };
  await MCNube.rest('federaciones', 'on_conflict=usuario,partida', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(fila) }); return { subida: true, kb: Math.round(z.datos.length / 1024) } }
async function listaNube() { if (!enCuenta()) return []; return (await MCNube.rest('federaciones', 'select=partida,nombre,pais,temporada,seq,actualizado&order=actualizado.desc')) || [] }
async function bajarNube(id) { const r = await MCNube.rest('federaciones', 'select=*&partida=eq.' + encodeURIComponent(id)); const row = r && r[0]; if (!row) throw new Error('Esa partida no está en la nube');
  const X = migrar(JSON.parse(await MCNube.descomprimir(row.formato, row.datos))); if (!X || !X.pais || !X.divs) throw new Error('El guardado de la nube no es una federación');
  try { LS.setItem(KP + X.id, JSON.stringify(X)); const l = idx().filter(x => x.id !== X.id); l.unshift(resumen(X)); LS.setItem(KI, JSON.stringify(l)) } catch (e) { throw new Error('No hay lugar en este dispositivo') } return X }

/* ---------- selección: fechas FIFA (MCInter) ---------- */
const pendiente = X => conCar(X || F, () => window.MCInter ? MCInter.pendiente() : null);
function avanzarFecha(X) { X = X || F; if (X.fin) return { error: 'La partida terminó' }; if (pendiente(X)) return { error: 'Jugá o simulá el partido pendiente de la selección' };
  if (X.slot >= SL.length) return { cierre: true }; const sl = SL[X.slot];
  conCar(X, c => { c.round = X.slot; if (sl === 'jun') MCInter.finTemporada(c); else MCInter.tick(c, FR[sl]) });
  X.slot++; const p = pendiente(X); guardar(X); return { fecha: MES[sl], pend: p } }
/* simular el partido pendiente (el ranking se actualiza una sola vez, al poner el resultado) */
function simularPendiente(X) { X = X || F; return conCar(X, () => { const p = MCInter.pendiente(); if (!p) return null; const st = mcNTState(), a0 = st.pts[p.a], b0 = st.pts[p.b];
    const R = rng(hash('fedsim|' + X.id + '|' + p.c + '|' + p.ref + '|' + X.season)); const r = mcNTSim(p.a, p.b, R, !!p.ko); st.pts[p.a] = a0; st.pts[p.b] = b0;
    MCInter.resultado(r.g[0], r.g[1], r.pen); X.ultimo = { a: p.a, b: p.b, ga: r.g[0], gb: r.g[1], pen: r.pen, c: p.c, sim: 1 }; return X.ultimo }) }
function simularPendientes(X) { X = X || F; let n = 0; while (pendiente(X) && n++ < 40) simularPendiente(X); guardar(X); return n }
/* jugar el partido pendiente con el partido del modo carrera (MCPartido, v3) */
function jugarPendiente(X, alTerminar) { X = X || F; if (!window.MCPartido) return false;
  const dat = conCar(X, c => { const p = MCInter.pendiente(); if (!p) return null; const S = c.sel, yoL = p.a === S.nat, rival = yoL ? p.b : p.a, once = MCInter.onceDe(S), conv = MCInter.convocados(S);
    const j = x => ({ name: x.name, pos: x.pos, grl: x.rating, age: x.age }), mios = once.concat(conv.filter(x => !once.some(o => fold(o.name) === fold(x.name)))).map(j);
    const suyos = (window.mcNTSquad ? mcNTSquad(rival) : []).map(j); const cp = (MCInter.estado().comps || []).find(x => x.id === p.c); return { p, yoL, mios, suyos, tit: cp ? cp.name : 'Selección', fin: cp && cp.tipo === 'final' } });
  if (!dat) return false; const { p, yoL } = dat, tac = { formation: X.sel.form || '4-3-3', style: X.sel.estilo || 'Equilibrado' };
  let prev = null; try { prev = career } catch (e) { } const ps = window.save; const c = pseudo(X); career = c; window.save = function () { };
  const volver = () => { career = prev; window.save = ps };
  let ok = false;
  try { ok = MCPartido.jugar({ local: p.a, visitante: p.b, propio: yoL ? 'local' : 'visitante', plantel: { local: yoL ? dat.mios : dat.suyos, visitante: yoL ? dat.suyos : dat.mios }, tactica: yoL ? { local: tac } : { visitante: tac },
      neutral: !!dat.fin, titulo: dat.tit, competicion: dat.tit, volver: 'Volver a la federación',
      alTerminar: res => { let r = null; try { if (res && res.v3) { let pen = null; if (p.ko && res.gl === res.gv) { const R = rng(hash('pen|' + p.c + p.ref + X.id)); const x = 3 + Math.floor(R() * 3), y = 3 + Math.floor(R() * 3); pen = [x === y ? x + 1 : x, y] }
            MCInter.resultado(res.gl, res.gv, pen); r = X.ultimo = { a: p.a, b: p.b, ga: res.gl, gb: res.gv, pen, c: p.c, v3: 1 } } } catch (e) { console.warn('federación: resultado', e) } finally { volver(); guardar(X) }
        try { alTerminar && alTerminar(r) } catch (e) { } } }) } catch (e) { console.warn('federación: partido', e) }
  if (!ok) volver(); else setTimeout(() => { try { window.mcVerPartido && mcVerPartido() } catch (e) { } }, 150);
  return ok }
/* partidos de tu selección en la temporada (para el calendario de fechas FIFA) */
function calendario(X) { X = X || F; return conCar(X, () => { const st = MCInter.estado(), out = [], yo = X.pais, s = X.season;
  const add = (cp, k, a, b, ga, gb, fase) => { if (a !== yo && b !== yo) return; const [ss, sl] = String(k || '').split(':'); if (+ss !== s) return; out.push({ k, sl, comp: cp.name, a, b, ga, gb, fase }) };
  (st.comps || []).forEach(cp => cp.st.forEach(S => { if (S.k === 'g') S.fx.forEach(f => add(cp, S.md[Math.min(f[5], S.md.length - 1)], cp.teams[f[1]], cp.teams[f[2]], f[3], f[4], S.n));
    else S.t.forEach(t => add(cp, S.at, cp.teams[t[0]], cp.teams[t[1]], t[2], t[3], S.n)) }));
  return out.sort((x, y) => SL.indexOf(x.sl) - SL.indexOf(y.sl)) }) }
function competiciones(X) { X = X || F; return conCar(X, () => { const st = MCInter.estado(); return { vivas: (st.comps || []).map(cp => ({ id: cp.id, name: cp.name, tipo: cp.tipo, champ: cp.champ || null, yo: cp.teams.includes(X.pais) })), hechas: (X.mundo.ntHist || []).slice(0, 30) } }) }
function vistaComp(X, id, fase, fn) { X = X || F; return conCar(X, () => { const cp = (MCInter.estado().comps || []).find(x => x.id === id); return cp && MCInter.vista ? MCInter.vista(cp, fase, fn) : '' }) }
/* convocatoria y once (mismas reglas que la selección de la etapa C) */
function convocados(X) { X = X || F; return conCar(X, () => MCInter.convocados(X.sel)) }
function onceDe(X) { X = X || F; return conCar(X, () => MCInter.onceDe(X.sel)) }
function pool(X, edad) { X = X || F; const J = new Map(X.juv.lista.map(j => [fold(j.name), j])); return conCar(X, () => MCInter.pool(X.pais)).filter(p => !edad || p.age <= edad).map(p => { const j = J.get(fold(p.name)); return j ? Object.assign({}, p, { club: j.club, juvenil: 1 }) : p }) }
function convocar(X, n) { X = X || F; const l = convocados(X).map(x => x.name); const i = l.findIndex(x => fold(x) === fold(n)); if (i >= 0) { if (l.length <= 18) return 'Mínimo 18 convocados'; l.splice(i, 1); if (X.sel.once) X.sel.once = X.sel.once.filter(x => fold(x) !== fold(n)) } else { if (l.length >= 26) return 'Máximo 26 convocados'; l.push(n) } X.sel.conv = l; guardar(X); return null }
function titular(X, n) { X = X || F; const cv = convocados(X), p = cv.find(x => fold(x.name) === fold(n)); if (!p) return 'Primero convocalo'; let o = onceDe(X).map(x => x.name); if (o.some(x => fold(x) === fold(n))) return 'Ya es titular';
  const j = o.map((x, k) => [cv.find(y => fold(y.name) === fold(x)), k]).filter(([x]) => x && x.pos === p.pos).sort((a, b) => a[0].rating - b[0].rating)[0]; o[j ? j[1] : o.length - 1] = p.name; X.sel.once = o; guardar(X); return null }
/* selecciones juveniles: los mejores del país por edad (base del juego + juveniles de la federación) */
const CAT = { u23: { n: 'Sub-23', e: 23 }, u20: { n: 'Sub-20', e: 20 }, u17: { n: 'Sub-17', e: 17 } };
function juvenilSel(X, cat) { X = X || F; const C = CAT[cat]; if (!C) return []; const P = pool(X, C.e), by = new Map(P.map(p => [fold(p.name), p])), elegidos = X.sel.juv[cat];
  if (Array.isArray(elegidos) && elegidos.length >= 11) { const l = elegidos.map(n => by.get(fold(n))).filter(Boolean); if (l.length >= 11) return l }
  const need = { POR: 2, DEF: 7, MED: 7, DEL: 5 }, out = []; for (const k in need) P.filter(p => p.pos === k).slice(0, need[k]).forEach(p => out.push(p)); P.forEach(p => { if (out.length < 21 && !out.includes(p)) out.push(p) }); return out }
function convocarJuv(X, cat, n) { X = X || F; const l = juvenilSel(X, cat).map(p => p.name); const i = l.findIndex(x => fold(x) === fold(n)); if (i >= 0) { if (l.length <= 16) return 'Mínimo 16'; l.splice(i, 1) } else { if (l.length >= 23) return 'Máximo 23'; l.push(n) } X.sel.juv[cat] = l; guardar(X); return null }
const fuerzaJuv = (X, cat) => { const l = juvenilSel(X, cat).slice().sort((a, b) => b.rating - a.rating).slice(0, 11); return l.length ? l.reduce((a, p) => a + p.rating, 0) / l.length : 50 };

/* ---------- edición de ligas ("modo dios") ---------- */
function validarNombre(X, n) { n = String(n || '').trim().replace(/\s+/g, ' '); if (n.length < 3 || n.length > 40) return 'El nombre tiene que tener entre 3 y 40 letras'; if (/[<>"]/.test(n)) return 'El nombre tiene caracteres no válidos';
  const k = fold(n); if (todos(X).concat(X.libres).some(x => fold(x) === k) || Object.values(CLS()).some(l => l.some(x => fold(x) === k))) return 'Ya existe un club con ese nombre'; return null }
function crearClub(X, o) { X = X || F; o = o || {}; const e = validarNombre(X, o.n); if (e) return { error: e }; const n = String(o.n).trim().replace(/\s+/g, ' ');
  const d = X.divs.find(x => x.id === o.div) || null, lv = d ? d.lv : Math.max(...niveles(X));
  const ref = X.divs.filter(x => x.lv === lv).flatMap(x => x.eq), f = ref.length ? ref.reduce((a, m) => a + fuerzaBase(X, m), 0) / ref.length - 2 : 58;
  const col = [/^#[0-9a-f]{6}$/i.test(o.c1) ? o.c1 : '#1f4e9a', /^#[0-9a-f]{6}$/i.test(o.c2) ? o.c2 : '#ffffff'];
  X.nuevos[n] = { f: r1(clamp(+o.f || f, 40, 85)), col, est: String(o.est || ('Estadio ' + n)).slice(0, 50), cap: clamp(Math.round(+o.cap || 8000), 500, 120000), ciudad: String(o.ciudad || '').slice(0, 40), s: X.season };
  if (d) d.eq.push(n); else X.libres.push(n); setSat(X, n, 70); aviso(X, `Se fundó ${n}${d ? ' en ' + d.n : ''}.`); guardar(X); return { ok: true, n } }
function quitarEquipo(X, n) { X = X || F; const d = divDe(X, n); if (!d) return 'Ese club no juega en ninguna división'; d.eq = d.eq.filter(x => x !== n); if (!X.libres.includes(n)) X.libres.push(n); setSat(X, n, sat(X, n) - 25); guardar(X); return null }
function agregarEquipo(X, n, divId) { X = X || F; const d = X.divs.find(x => x.id === divId); if (!d) return 'Elegí una división'; if (d.eq.includes(n)) return 'Ya está en esa división';
  const de = divDe(X, n); if (de) { de.eq = de.eq.filter(x => x !== n); setSat(X, n, sat(X, n) + (d.lv < de.lv ? 15 : -20)) } else setSat(X, n, sat(X, n) + 10);
  X.libres = X.libres.filter(x => x !== n); d.eq.push(n); guardar(X); return null }
const moverEquipo = agregarEquipo;
function crearDivision(X, o) { X = X || F; o = o || {}; const n = String(o.n || '').trim(); if (n.length < 3 || n.length > 50 || /[<>"]/.test(n)) return { error: 'Nombre de división no válido' };
  const lv = clamp(Math.round(+o.lv || (Math.max(...niveles(X)) + 1)), 1, 9); const id = 'd' + (Math.max(-1, ...X.divs.map(d => +String(d.id).slice(1) || 0)) + 1);
  const eq = (o.eq || []).filter(m => X.libres.includes(m)); X.libres = X.libres.filter(m => !eq.includes(m));
  X.divs.push({ id, n, lv, key: null, eq, fmt: { tipo: 'liga', ruedas: 2, n: Math.max(eq.length, +o.equipos || eq.length || 10), bajan: 0, poAsc: false, playoff: 4 }, prox: null, ult: null, nueva: X.season });
  /* la división de arriba ahora tiene a quién mandar descensos */
  const sup = X.divs.filter(d => d.lv === lv - 1); sup.forEach(d => { if (!d.fmt.bajan) (d.prox = d.prox || Object.assign({}, d.fmt)).bajan = 2 });
  X.divs.sort((a, b) => a.lv - b.lv); guardar(X); return { ok: true, id } }
function borrarDivision(X, id) { X = X || F; const d = X.divs.find(x => x.id === id); if (!d) return 'No existe esa división'; if (X.divs.length <= 1) return 'Tiene que quedar al menos una división';
  X.libres.push(...d.eq.filter(n => !X.libres.includes(n))); X.divs = X.divs.filter(x => x !== d);
  /* se compactan los niveles (sin huecos) */
  niveles(X).forEach((lv, i) => X.divs.filter(x => x.lv === lv).forEach(x => x.lv = i + 1)); const ul = Math.max(...niveles(X)); X.divs.filter(x => x.lv === ul).forEach(x => { x.fmt.bajan = 0; if (x.prox) x.prox.bajan = 0 });
  guardar(X); return null }
function renombrarDivision(X, id, n) { X = X || F; const d = X.divs.find(x => x.id === id); n = String(n || '').trim(); if (!d || n.length < 3 || n.length > 50 || /[<>"]/.test(n)) return 'Nombre no válido'; d.n = n; guardar(X); return null }
/* formato para la temporada siguiente: tipo (liga / liga + playoff), ruedas, equipos, ascensos/descensos, playoff de ascenso */
function descDe(fmt) { const d = { tipo: fmt.tipo === 'liga-playoff' ? 'liga-playoff' : 'liga', ruedas: clamp(+fmt.ruedas || 2, 1, 4) }; if (d.tipo === 'liga-playoff') d.playoff = { equipos: clamp(+fmt.playoff || 4, 2, 16), partidos: 2, final: 1 }; return d }
function cambiarFormato(X, id, f) { X = X || F; const d = X.divs.find(x => x.id === id); if (!d) return 'No existe esa división'; const nv = Object.assign({}, d.prox || d.fmt, f || {});
  nv.n = clamp(Math.round(+nv.n || d.eq.length), 2, 40); nv.ruedas = clamp(Math.round(+nv.ruedas || 2), 1, 4); nv.bajan = clamp(Math.round(+nv.bajan || 0), 0, Math.floor(nv.n / 2)); nv.playoff = clamp(Math.round(+nv.playoff || 4), 2, Math.min(16, nv.n)); nv.poAsc = !!nv.poAsc; nv.tipo = nv.tipo === 'liga-playoff' ? 'liga-playoff' : 'liga';
  const ult = d.lv === Math.max(...niveles(X)); if (ult) nv.bajan = 0;
  const err = window.MCFormatos ? MCFormatos.validar(descDe(nv), nv.n) : []; if (err.length) return err.join(' ');
  if (nv.n < d.eq.length) satNivel(X, l => l === d.lv, -3);
  d.prox = nv; guardar(X); return null }

/* ---------- infraestructura, juveniles, clubes, competiciones ---------- */
const costo = (X, c) => r1(c * ({ principiante: .8, normal: 1, experto: 1.2, leyenda: 1.4 })[X.dif]);
function iniciarProyecto(X, id) { X = X || F; const P = INFRA[id]; if (!P) return 'Proyecto desconocido'; if (X.infra.hechos.some(h => h[0] === id) || X.infra.act.some(a => a.id === id)) return 'Ese proyecto ya se hizo o está en marcha';
  if (X.infra.act.length >= 3) return 'Como mucho 3 proyectos a la vez'; const c = costo(X, P.c), cuota = r1(c / P.d); if (X.pres < cuota) return 'No alcanza el presupuesto para la primera cuota (' + cuota + ' M€)';
  mov(X, P.n + ' (cuota 1 de ' + P.d + ')', -cuota); X.infra.act.push({ id, ini: X.season, fin: X.season + P.d - 1, pag: 1, c }); aviso(X, `Comenzó: ${P.n}.`); guardar(X); return null }
function mejorarAcademia(X) { X = X || F; if (X.juv.acad >= 5) return 'Las academias ya están al máximo'; const c = costo(X, 8 * X.juv.acad); if (X.pres < c) return 'No alcanza el presupuesto (' + c + ' M€)'; mov(X, 'Academias nivel ' + (X.juv.acad + 1), -c); X.juv.acad++; guardar(X); return null }
function planJuvenil(X, p) { X = X || F; if (!PLAN[p]) return 'Plan desconocido'; X.juv.plan = p; guardar(X); return null }
function politica(X, k, v) { X = X || F; if (k === 'cal' && CAL[v]) X.pol.cal = v; else if (k === 'tv' && TV[v]) X.pol.tv = v; else if (k === 'ces') X.pol.ces = v ? 1 : 0; else return 'Opción desconocida'; guardar(X); return null }
function financiar(X, id) { X = X || F; const P = COMPARTIDOS[id]; if (!P) return 'Proyecto desconocido'; X.comp1[X.season] = X.comp1[X.season] || []; if (X.comp1[X.season].includes(id)) return 'Ya se financió esta temporada';
  const c = costo(X, P.c); if (X.pres < c) return 'No alcanza el presupuesto (' + c + ' M€)'; mov(X, P.n, -c); P.fx(X); X.comp1[X.season].push(id); guardar(X); return null }
function crearTorneo(X, o) { X = X || F; o = o || {}; const n = String(o.n || '').trim(); if (n.length < 3 || n.length > 50 || /[<>"]/.test(n)) return { error: 'Nombre no válido' };
  const eq = [...new Set((o.eq || []).filter(m => todos(X).includes(m)))]; const desc = { tipo: ['liga', 'ko', 'grupos-ko'].includes(o.tipo) ? o.tipo : 'ko', ruedas: o.tipo === 'liga' ? 1 : 1 };
  if (desc.tipo === 'grupos-ko') desc.grupos = { cantidad: Math.max(2, Math.floor(eq.length / 4)), clasifican: 2 }; if (desc.tipo === 'ko') desc.ko = { partidos: 1, final: 1 };
  const err = MCFormatos.validar(desc, eq.length); if (err.length) return { error: err.join(' ') };
  const t = { id: 't' + Date.now().toString(36), n, desc, eq, activo: 1, campeones: [] }; X.comp.torneos.push(t); guardar(X); return { ok: true, id: t.id } }
function editarTorneo(X, id, o) { X = X || F; const t = X.comp.torneos.find(x => x.id === id); if (!t) return 'No existe ese torneo'; if (o.n != null) { const n = String(o.n).trim(); if (n.length < 3 || n.length > 50 || /[<>"]/.test(n)) return 'Nombre no válido'; t.n = n }
  if (o.activo != null) t.activo = o.activo ? 1 : 0; if (o.borrar) X.comp.torneos = X.comp.torneos.filter(x => x !== t); guardar(X); return null }

/* ---------- cierre de temporada ---------- */
function interleave(lists) { const out = [], m = Math.max(0, ...lists.map(l => l.length)); for (let i = 0; i < m; i++) lists.forEach(l => { if (l[i] != null) out.push(l[i]) }); return out }
function jugarLigas(X, R) { const fz = n => fuerza(X, n), res = {};
  X.divs.forEach(d => { if (d.eq.length < 2) { d.ult = null; res[d.id] = d.eq.slice(); return } let S;
    try { S = MCFormatos.crear(descDe(d.fmt), d.eq, X.id + '|' + X.season + '|' + d.id) } catch (e) { S = MCFormatos.crear({ tipo: 'liga', ruedas: 2 }, d.eq, X.id + '|' + X.season + '|' + d.id) }
    MCFormatos.simularTodo(S, { fuerza: fz }); const tb = MCFormatos.tablas(S)[0].grupos[0];
    d.ult = { s: X.season, campeon: S.campeon, sub: S.subcampeon, t: tb.map(r => [r.name, r.pj, r.g, r.e, r.p, r.gf, r.gc, r.pts]), po: d.fmt.tipo === 'liga-playoff' };
    res[d.id] = tb.map(r => r.name) });
  return res }
/* ascensos y descensos (de arriba hacia abajo): bajan los últimos de cada división; suben los mejores de la de abajo
   (intercalando grupos) los que hagan falta para llegar a la cantidad de equipos de la temporada siguiente. */
function ascensos(X, orden, R) { const lvs = niveles(X), listas = lvs.map(lv => { const ds = X.divs.filter(d => d.lv === lv); return interleave(ds.map(d => orden[d.id] || d.eq.slice())) });
  const T = lvs.map(lv => X.divs.filter(d => d.lv === lv).reduce((a, d) => a + ((d.prox || d.fmt).n || d.eq.length), 0));
  const B = lvs.map(lv => X.divs.filter(d => d.lv === lv).reduce((a, d) => a + (d.fmt.bajan || 0), 0));
  const llaves = [];
  /* playoff de ascenso: el último cupo de ascenso lo define una llave de 4 entre los que siguen en la tabla */
  for (let i = 1; i < lvs.length; i++) { const k = Math.max(0, T[i - 1] - (listas[i - 1].length - B[i - 1])); const usa = X.divs.some(d => d.lv === lvs[i] && d.fmt.poAsc);
    if (usa && k >= 1 && listas[i].length >= k + 3) { const cand = listas[i].slice(k - 1, k + 3); try { const S = MCFormatos.crear({ tipo: 'ko', ko: { partidos: 2, final: 1 } }, cand, X.id + '|po|' + X.season + '|' + i); MCFormatos.simularTodo(S, { fuerza: n => fuerza(X, n) });
        const g = S.campeon; listas[i].splice(k - 1, 4, g, ...cand.filter(x => x !== g)); llaves.push({ lv: lvs[i], equipos: cand, ganador: g }) } catch (e) { } } }
  const nuevo = [], movs = []; let entran = [];
  for (let i = 0; i < lvs.length; i++) { const propio = listas[i], ult = i === lvs.length - 1;
    if (ult) { nuevo[i] = entran.concat(propio); break }
    let quedan = propio.slice(0, Math.max(0, propio.length - B[i])), bajan = propio.slice(Math.max(0, propio.length - B[i]));
    let lista = entran.concat(quedan);
    if (lista.length > T[i]) { const extra = Math.min(lista.length - T[i], quedan.length); bajan = quedan.splice(quedan.length - extra, extra).concat(bajan); lista = entran.concat(quedan) }
    const falta = Math.max(0, T[i] - lista.length), suben = listas[i + 1].slice(0, falta); listas[i + 1] = listas[i + 1].slice(suben.length);
    suben.forEach(n => movs.push([n, lvs[i + 1], lvs[i]])); bajan.forEach(n => movs.push([n, lvs[i], lvs[i + 1]]));
    nuevo[i] = lista.concat(suben); entran = bajan }
  /* reparto en las divisiones de cada nivel: cada club se queda en su grupo; los nuevos van a donde faltan */
  lvs.forEach((lv, i) => { const ds = X.divs.filter(d => d.lv === lv), set = nuevo[i] || [], tgt = ds.map(d => (d.prox || d.fmt).n || d.eq.length);
    const nuevaEq = ds.map(d => d.eq.filter(n => set.includes(n))); const llegan = set.filter(n => !ds.some(d => d.eq.includes(n)));
    llegan.forEach(n => { let j = 0, best = -1e9; nuevaEq.forEach((l, k) => { const def = tgt[k] - l.length; if (def > best) { best = def; j = k } }); nuevaEq[j].push(n) });
    ds.forEach((d, k) => d.eq = nuevaEq[k]) });
  movs.forEach(([n, de, a]) => setSat(X, n, sat(X, n) + (a < de ? 6 : -6)));
  return { movs, llaves } }
function copaNacional(X) { const t = X.divs.filter(d => d.lv <= 2).sort((a, b) => a.lv - b.lv).flatMap(d => d.ult ? d.ult.t.map(r => r[0]) : d.eq); if (t.length < 4) return null;
  let n = 2; while (n * 2 <= Math.min(64, t.length)) n *= 2; const eq = t.slice(0, n); const S = MCFormatos.crear({ tipo: 'ko', ko: { partidos: 1, final: 1, sorteo: true } }, eq, X.id + '|copa|' + X.season);
  MCFormatos.simularTodo(S, { fuerza: m => fuerza(X, m) }); return { campeon: S.campeon, sub: S.subcampeon, n } }
function supercopa(X, liga, copa) { if (!liga) return null; const b = copa && copa.campeon !== liga.campeon ? copa.campeon : liga.sub; if (!b) return null;
  const S = MCFormatos.crear({ tipo: 'ko', ko: { partidos: 1, final: 1 } }, [liga.campeon, b], X.id + '|super|' + X.season); MCFormatos.simularTodo(S, { fuerza: m => fuerza(X, m) }); return { campeon: S.campeon, sub: S.subcampeon } }
function torneosJuveniles(X, R) { const y = X.season + 1, out = []; const cats = []; if (y % 2 === 1) cats.push(['u20', 'Mundial Sub-20 ' + y], ['u17', 'Mundial Sub-17 ' + y]); if (y % 4 === 0) cats.push(['u23', 'Torneo olímpico Sub-23 ' + y]);
  if (!cats.length) return out; const rk = conCar(X, () => window.mcNTRanking ? mcNTRanking(null) : []).filter(n => n !== X.pais).slice(0, 15);
  cats.forEach(([cat, nom]) => { const mio = fuerzaJuv(X, cat) + (X.pol.ces ? 1 : -1); const riv = rk.map((n, i) => [n, 68 - i * .6 - (cat === 'u17' ? 8 : cat === 'u20' ? 5 : 2) + R() * 4]);
    const eq = [[X.pais, mio]].concat(riv).slice(0, 16); const fz = new Map(eq); const S = MCFormatos.crear({ tipo: 'ko', ko: { partidos: 1, final: 1, sorteo: true } }, eq.map(e => e[0]), X.id + '|' + cat + '|' + y);
    MCFormatos.simularTodo(S, { fuerza: n => fz.get(n) || 60 }); let ronda = 'Octavos de final'; S.fases.forEach(f => (f.rondas || []).forEach(r => { if ((r.cruces || []).some(c => c.a === X.pais || c.b === X.pais)) ronda = r.nombre || ronda }));
    out.push({ cat, n: nom, campeon: S.campeon, yo: S.campeon === X.pais ? 'Campeón' : S.subcampeon === X.pais ? 'Subcampeón' : ronda, fz: r1(mio) }) });
  return out }
function cerrarTemporada(X) { X = X || F; if (X.fin) return { error: 'La partida terminó' }; if (X.slot < SL.length) return { error: 'Faltan fechas FIFA por jugar' }; if (pendiente(X)) return { error: 'Jugá o simulá el partido pendiente' };
  const s = X.season, R = rng(hash(X.id + '|cierre|' + s)), H = { s, camp: [], movs: [], llaves: [], copa: null, super: null, torneos: [], juv: [], sel: null, nt: [], obj: [], pres: 0, rk: 0, rep: 0, junta: 0, dev: 0, nivel1: nivelMedio(X, 1) };
  /* 1) ligas, copa, supercopa, torneos de la federación */
  const orden = jugarLigas(X, R); X.divs.forEach(d => { if (d.ult) H.camp.push([d.n, d.ult.campeon, d.lv]) });
  const d1 = X.divs.filter(d => d.lv === 1 && d.ult)[0], liga = d1 ? { campeon: d1.ult.campeon, sub: d1.ult.sub } : null;
  if (X.comp.copa) H.copa = copaNacional(X); if (X.comp.super) H.super = supercopa(X, liga, H.copa);
  X.comp.torneos.filter(t => t.activo).forEach(t => { const eq = t.eq.filter(n => todos(X).includes(n)); if (MCFormatos.validar(t.desc, eq.length).length) return; const S = MCFormatos.crear(t.desc, eq, X.id + '|' + t.id + '|' + s); MCFormatos.simularTodo(S, { fuerza: n => fuerza(X, n) });
    t.campeones.unshift([s, S.campeon]); H.torneos.push([t.n, S.campeon]) });
  /* 2) selecciones: títulos y premios */
  const nh = X.mundo.ntHist || [], nuevos = nh.slice(0, Math.max(0, nh.length - (X.ntVisto || 0))); X.ntVisto = nh.length; let premio = 0;
  nuevos.forEach(r => { if (!r || !(r.teams || []).includes(X.pais)) return; const wc = /Mundial/i.test(r.name); premio += wc ? 9 : 4; if (r.champ === X.pais) { premio += wc ? 30 : 12; H.nt.push(['Campeón', r.name]) } else if (r.runner === X.pais) { premio += wc ? 14 : 6; H.nt.push(['Subcampeón', r.name]) } else H.nt.push(['Participó', r.name]) });
  H.sel = { pj: X.sel.pj || 0, g: X.sel.g || 0, e: X.sel.e || 0 }; H.juv = torneosJuveniles(X, R); H.juv.forEach(j => { if (j.yo === 'Campeón') premio += 3 });
  /* 3) ascensos y descensos + formatos nuevos */
  const A = ascensos(X, orden, R); H.movs = A.movs; H.llaves = A.llaves; X.divs.forEach(d => { if (d.prox) { d.fmt = d.prox; d.prox = null } });
  const ul = Math.max(...niveles(X)); X.divs.forEach(d => { if (d.lv === ul) d.fmt.bajan = 0;
    /* si una división quedó con otra cantidad (la última absorbe lo que sobra cuando se achican las de arriba), el formato pasa a la cantidad real */
    if (d.eq.length !== d.fmt.n && d.eq.length >= 2) { aviso(X, `${d.n} pasa a tener ${d.eq.length} equipos por los ascensos y descensos.`); d.fmt.n = d.eq.length } });
  /* 4) infraestructura */
  const listos = []; X.infra.act = X.infra.act.filter(a => { const P = INFRA[a.id]; if (X.congelado) { a.fin++; return true } if (a.pag < P.d) { const cu = r1(a.c / P.d); mov(X, P.n + ` (cuota ${a.pag + 1} de ${P.d})`, -cu); a.pag++ }
    if (s >= a.fin) { P.fx(X); X.infra.hechos.push([a.id, s]); X.dev = clamp(X.dev + 6, 0, 100); listos.push(P.n); return false } return true });
  X.congelado = 0; listos.forEach(n => aviso(X, `Terminó: ${n}.`));
  /* 5) juveniles */
  crecer(X); const cam = camada(X, R); X.juv.lista = X.juv.lista.concat(cam); H.juvNuevos = cam.length; mov(X, 'Plan juvenil ' + PLAN[X.juv.plan].n.toLowerCase(), -PLAN[X.juv.plan].c); mov(X, 'Academias (nivel ' + X.juv.acad + ')', -r1(X.juv.acad * 2.5));
  /* 6) clubes: calendario y reparto de TV */
  satTodos(X, X.pol.cal === 'clubes' ? 4 : X.pol.cal === 'seleccion' ? -4 : 0); if (X.pol.tv === 'igualitario') { satNivel(X, l => l === 1, -3); satNivel(X, l => l >= 2, 5) } else { satNivel(X, l => l === 1, 3); satNivel(X, l => l >= 2, -2) }
  if (!X.pol.ces) satTodos(X, 1); const sp = satProm(X);
  /* 7) presupuesto */
  const rk = ranking(X), lv1 = nivelMedio(X, 1), B0 = X.base;
  const pat = r1(B0 * .22 * (.6 + X.rep / 100) * (1 + X.ext.pat)), tv = r1(B0 * .25 * (1 + (lv1 - 65) / 40) + X.ext.tv), cuotas = r1(B0 * .08 * (sp / 60)), sue = r1(B0 * .5);
  mov(X, 'Patrocinios', pat); mov(X, 'Derechos de TV', tv); mov(X, 'Cuotas de los clubes', cuotas); if (premio) mov(X, 'Premios de las selecciones', premio); mov(X, 'Sueldos y estructura', -sue);
  /* 8) ranking, reputación y desarrollo */
  X.rk.push([s + 1, rk.pos, rk.pts]); const tit = H.nt.filter(x => x[0] === 'Campeón').length;
  const meta = clamp(100 - (rk.pos - 1) * 1.1, 5, 100) * .6 + clamp((lv1 - 55) * 2.2, 0, 100) * .3 + tit * 6 + (X.pol.cal === 'seleccion' ? 2 : 0);
  X.rep = Math.round(clamp(X.rep * .6 + meta * .4, 1, 100)); X.dev = Math.round(clamp(X.dev + (lv1 - H.nivel1) * 4 + (X.juv.lista.filter(j => j.r >= 68).length > 2 ? 1 : 0), 0, 100));
  /* 9) objetivos y junta */
  const e = DIF[X.dif].e; let dj = 0; X.obj.forEach(o => { if (o.ok != null || o.hasta > s) return; const a = avance(X, o); o.ok = !!a.ok; o.fin = a.txt; H.obj.push([o.txt, o.ok, o.plazo]); dj += o.ok ? (o.plazo === 'corto' ? 3 : 8) / e : -(o.plazo === 'corto' ? 4 : 10) * e });
  if (X.pres < 0) { X.rojo++; dj -= 12; X.rep = Math.max(1, X.rep - 4); satTodos(X, -5); X.congelado = 1; aviso(X, 'Números rojos: la junta está preocupada y los proyectos quedan frenados una temporada.') } else X.rojo = 0;
  if (sp < 40) dj -= 5; else if (sp > 70) dj += 2; /* la junta no cambia más de 12 puntos por temporada: siempre hay margen para corregir */ X.junta = Math.round(clamp(X.junta + clamp(dj, -12, 12), 0, 100));
  H.pres = X.pres; H.rk = rk.pos; H.rep = X.rep; H.junta = X.junta; H.dev = X.dev; H.sat = sp; H.nivel1F = lv1; X.hist.unshift(H); if (X.hist.length > 60) X.hist.length = 60;
  aviso(X, `Temporada ${s}/${String(s + 1).slice(2)} cerrada. Campeón de liga: ${liga ? liga.campeon : '—'}. Ranking mundial: ${rk.pos}º.`);
  /* 10) fin o temporada nueva */
  X.t++; if (X.junta <= 8 || X.rojo >= DIF[X.dif].rojo) X.fin = 'despido'; else if (X.dur && X.t >= X.dur) X.fin = 'cumplido';
  conCar(X, c => { try { MCInter.antesDeNueva(c) } catch (e) { } }); X.season = s + 1; X.slot = 0; X.sel.pj = 0; X.sel.g = 0; X.sel.e = 0;
  if (!X.fin) objetivosTemporada(X, false); X.obj = X.obj.filter(o => o.ok == null || o.hasta >= X.season - 6);
  guardar(X); return { ok: true, hist: H } }
/* toda la temporada de una (los partidos de la selección se simulan) */
function simularTemporada(X) { X = X || F; let n = 0; while (!X.fin && X.slot < SL.length && n++ < 20) { simularPendientes(X); const r = avanzarFecha(X); if (r.error && !pendiente(X)) return r } simularPendientes(X); return cerrarTemporada(X) }

/* ---------- resumen para la pantalla principal ---------- */
function tablero(X) { X = X || F; const rk = X.rk.length ? X.rk[X.rk.length - 1] : [X.season, 0, 0]; return { nombre: X.nombre, pais: X.pais, flag: flag(X.pais), temporada: X.season, t: X.t + 1, dur: X.dur, ranking: rk[1], reputacion: X.rep, estrellas: Math.round(X.rep / 20 * 2) / 2,
    desarrollo: devLabel(X.dev), dev: X.dev, presupuesto: X.pres, junta: X.junta, satisfaccion: satProm(X), nivel1: nivelMedio(X, 1), fecha: X.slot < SL.length ? MES[SL[X.slot]] : 'Cierre de temporada', pend: pendiente(X), fin: X.fin } }

window.MCFed = {
  VERSION, BASE, DUR, DIF, DES, OBJ, INFRA, COMPARTIDOS, CAL, TV, PLAN, CAT, SL, MES,
  paises, flag, estructura, crear, guardar, abrir, borrar, ultima, lista: idx, actual: () => F, cerrarActual() { F = null },
  subirNube, listaNube, bajarNube, enCuenta,
  fuerza, fuerzaBase, nivelMedio, nivelDe, divDe, niveles, todos, sat, satProm, plantel, devLabel, ranking, tablero, avance, costo,
  pendiente, avanzarFecha, simularPendiente, simularPendientes, jugarPendiente, calendario, competiciones, vistaComp, convocados, onceDe, pool, convocar, titular, juvenilSel, convocarJuv, fuerzaJuv,
  crearClub, quitarEquipo, agregarEquipo, moverEquipo, crearDivision, borrarDivision, renombrarDivision, cambiarFormato, descDe,
  iniciarProyecto, mejorarAcademia, planJuvenil, politica, financiar, crearTorneo, editarTorneo,
  cerrarTemporada, simularTemporada, conCar, _ascensos: ascensos
};
})();
