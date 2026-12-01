/* ===== MODO CARRERA · ETAPA 7 · NÚCLEO DE LAS COMPETENCIAS ONLINE =====
   Lo usa la función del servidor (supabase/functions/liga-online/index.ts, vía servidor.js), las pruebas
   (tests/online-nucleo.mjs) y el juego para verificar resultados (js/online/online.js).
   El servidor es la única autoridad: los resultados salen de acá, con el MISMO motor de partidos del juego
   (js/motor/motor-v2.js, copiado en ./juego) y el MISMO motor de formatos (js/competiciones/formatos.js).
   Todo es determinista: la semilla la pone el servidor al empezar la competencia y cada partido usa
   semilla|fecha|local|visitante, así que un partido se puede volver a simular y da exactamente lo mismo.
   Lo que manda cada usuario son solo sus decisiones (once, suplentes y táctica); nunca un resultado. */
/* No importa nada: usa los motores que ya estén cargados (globalThis.MCMotor y MCFormatos). En el servidor los carga
   ./servidor.js; en el juego ya están en la página (así el juego puede volver a simular un partido y verificarlo). */
const F = () => globalThis.MCFormatos;
/* simularBase: el motor sin los agregados del juego (p. ej. el de clásicos), que son propios de la carrera */
const M = () => ({ simular: (globalThis.MCMotor.simularBase || globalThis.MCMotor.simular) });
export const VERSION = 3;
const ROLES = ['POR', 'LI', 'DFC', 'DFC', 'LD', 'MCD', 'MC', 'MC', 'EI', 'DC', 'ED'];
const POS = ['POR', 'DEF', 'MED', 'DEL'];
export const ESTILOS = {
  Equilibrado: { mentality: 50, width: 50, depth: 50, pressing: 50, rhythm: 50 }, Ofensivo: { mentality: 68, width: 60, depth: 62, pressing: 58, rhythm: 62 },
  Defensivo: { mentality: 32, width: 45, depth: 35, pressing: 42, rhythm: 42 }, 'Posesión': { mentality: 56, width: 55, depth: 55, pressing: 55, rhythm: 40 },
  Contraataque: { mentality: 42, width: 50, depth: 38, pressing: 45, rhythm: 60 }, 'Presión alta': { mentality: 60, width: 52, depth: 66, pressing: 82, rhythm: 62 }
};
export const FORMACIONES = ['4-3-3', '4-4-2', '4-2-3-1', '3-5-2', '5-3-2'];

export function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
export function rngDe(s) { let a = hash(s) >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

/* once automático: 1 arquero, 4 defensores, 3 medios y 3 delanteros (los mejores por GRL), después el banco */
export function alineacionAuto(jugs) {
  const g = p => jugs.filter(x => x.pos === p).sort((a, b) => b.grl - a.grl || String(a.nombre).localeCompare(String(b.nombre)));
  const need = { POR: 1, DEF: 4, MED: 3, DEL: 3 }, xi = [], used = new Set();
  POS.forEach(k => g(k).slice(0, need[k]).forEach(x => { xi.push(x); used.add(x) }));
  const rest = jugs.filter(x => !used.has(x)).sort((a, b) => b.grl - a.grl || String(a.nombre).localeCompare(String(b.nombre)));
  while (xi.length < 11 && rest.length) { const x = rest.shift(); xi.push(x); used.add(x) }
  const banco = []; const gk = rest.find(x => x.pos === 'POR'); if (gk) banco.push(gk); rest.forEach(x => { if (banco.length < 7 && !banco.includes(x)) banco.push(x) });
  return { once: xi.map(x => x.id), banco: banco.map(x => x.id), tactica: { estilo: 'Equilibrado', formacion: '4-3-3' } };
}
/* lo que manda el usuario se valida contra su plantel: ids de su club, 11 distintos, banco de hasta 7, táctica conocida.
   Si algo no cierra, se usa el once automático (nunca un dato del usuario que no corresponda). */
export function validarAlineacion(alin, jugsClub) {
  const auto = alineacionAuto(jugsClub); if (!alin || typeof alin !== 'object') return { ...auto, auto: true };
  const ids = new Set(jugsClub.map(j => j.id)), once = [...new Set((alin.once || []).map(Number))].filter(i => ids.has(i));
  if (once.length !== 11) return { ...auto, auto: true, motivo: 'el once no tiene 11 jugadores de tu plantel' };
  const banco = [...new Set((alin.banco || []).map(Number))].filter(i => ids.has(i) && !once.includes(i)).slice(0, 7);
  const t = alin.tactica || {}; const tactica = { estilo: ESTILOS[t.estilo] ? t.estilo : 'Equilibrado', formacion: FORMACIONES.includes(t.formacion) ? t.formacion : '4-3-3' };
  return { once, banco, tactica, auto: false };
}
export function equipo(club, jugadores, alin) {
  const js = jugadores.filter(j => j.club === club); const a = validarAlineacion(alin, js); const byId = new Map(js.map(j => [j.id, j]));
  const lista = a.once.map(i => byId.get(i)).concat(a.banco.map(i => byId.get(i))).filter(Boolean);
  return {
    name: club, dt: 70, tac: Object.assign({ style: a.tactica.estilo, formation: a.tactica.formacion }, ESTILOS[a.tactica.estilo]),
    players: lista.map((j, i) => ({ name: j.nombre, pos: j.pos, grl: +j.grl || 60, age: +j.edad || 26, role: i < 11 ? ROLES[i] : null }))
  };
}
export function fuerza(club, jugadores) { const js = jugadores.filter(j => j.club === club); const a = alineacionAuto(js); const m = new Map(js.map(j => [j.id, j]));
  const g = a.once.map(i => +m.get(i).grl || 60); return g.length ? g.reduce((x, y) => x + y, 0) / g.length : 60 }

/* un partido: mismo motor v2 del juego. semilla = la semilla DE ESE PARTIDO (el servidor la saca de un secreto que nadie
   ve; se publica recién después de jugado, junto con los dos equipos, para que cualquiera pueda verificarlo).
   Devuelve resultado, relato, estadísticas y los equipos exactos que jugaron. */
export function simularPartido({ semilla, local, visitante, neutral, jugadores, alineaciones }) {
  const H = equipo(local, jugadores, (alineaciones || {})[local]), A = equipo(visitante, jugadores, (alineaciones || {})[visitante]);
  if (H.players.length < 11 || A.players.length < 11) throw new Error('un club no tiene 11 jugadores');
  return jugarEquipos(H, A, semilla, neutral);
}
/* volver a jugar un partido con los equipos guardados y su semilla (verificación): tiene que dar exactamente lo mismo */
export function jugarEquipos(H, A, semilla, neutral) {
  const eventos = []; const r = M().simular(H, A, { rng: rngDe(semilla), neutral: !!neutral, eventos });
  return { gl: r.h, gv: r.a, eventos: eventos.slice(0, 120), stats: { remates: r.shots, alArco: r.on, corners: r.corners, amarillas: r.yellows, rojas: r.reds, posesion: r.pos, xg: r.xg }, equipos: { local: H, visitante: A }, neutral: !!neutral };
}

/* 12.18 · el partido de cada usuario se juega con el motor v3 (la cancha), con la semilla de ese partido. El servidor lo
   resuelve sin cinta; el juego lo vuelve a simular CON cinta para mostrarlo (partido completo o mejores jugadas) y da
   exactamente el mismo resultado (el v3 es determinista). */
export function equipoV3(club, jugadores, alin) {
  const js = jugadores.filter(j => j.club === club); const a = validarAlineacion(alin, js); const byId = new Map(js.map(j => [j.id, j]));
  const lista = a.once.map(i => byId.get(i)).concat(a.banco.map(i => byId.get(i))).filter(Boolean);
  return { name: club, tac: Object.assign({ style: a.tactica.estilo, formation: a.tactica.formacion }, ESTILOS[a.tactica.estilo]),
    players: lista.map(j => ({ name: j.nombre, pos: j.pos, grl: +j.grl || 60, age: +j.edad || 26 })) };
}
export function jugarEquiposV3(H, A, semilla, neutral, cinta) {
  const V3 = globalThis.MCMotorV3; if (!V3) throw new Error('falta el motor v3');
  return V3.simular(H, A, { semilla, neutral: !!neutral, cinta: !!cinta, cintaCada: 2, det: true });   // det: igual en el servidor y en cualquier navegador
}
export function resumenV3(r) {
  const ev = []; (r.eventos || []).forEach(e => {
    const m = e.anadido ? e.min + '+' + e.anadido : String(e.min), s = e.equipo === 0 ? 'o' : 'r';
    if (e.tipo === 'gol') ev.push({ t: 'gol', m: e.min, mt: m, s, j: e.enContra ? (e.jugador || '') + ' (e.c.)' : e.jugador, as: e.asistencia || null });
    else if (e.tipo === 'amarilla' || e.tipo === 'roja') ev.push({ t: e.tipo, m: e.min, mt: m, s, j: e.jugador });
    else if (e.tipo === 'cambio') ev.push({ t: 'cambio', m: e.min, mt: m, s, j: e.entra, sale: e.sale });
    else if (e.tipo === 'lesion') ev.push({ t: 'lesion', m: e.min, mt: m, s, j: e.jugador });
  });
  const st = r.stats; return { gl: r.h, gv: r.a, eventos: ev.slice(0, 120),
    stats: { motor: 'v3', posesion: st.posesion[0], remates: st.remates, alArco: st.alArco, corners: st.corners, faltas: st.faltas, amarillas: st.amarillas, rojas: st.rojas, xg: st.xg } };
}
export function simularPartidoV3({ semilla, local, visitante, neutral, jugadores, alineaciones }) {
  const H = equipoV3(local, jugadores, (alineaciones || {})[local]), A = equipoV3(visitante, jugadores, (alineaciones || {})[visitante]);
  if (H.players.length < 11 || A.players.length < 11) throw new Error('un club no tiene 11 jugadores');
  return Object.assign(resumenV3(jugarEquiposV3(H, A, semilla, neutral, false)), { equipos: { local: H, visitante: A, motor: 'v3' }, neutral: !!neutral });
}
/* cantidad total de jornadas (para la ventana de fichajes "según calendario") */
export function totalFechas(S) { const c = JSON.parse(JSON.stringify(S)); let k = 0; while (!c.campeon && k < 400) { F().avanzar(c, { sim: () => [1, 0] }); k++ } return k + (S.jugadas || 0) }
/* ventana de fichajes: siempre, cerrada o según calendario (las 3 primeras jornadas y 3 en la mitad de la temporada) */
export function mercadoAbierto(reglas, fecha, total) { const v = (reglas || {}).ventana || 'calendario'; if (v === 'siempre') return true; if (v === 'cerrada') return false;
  const mid = Math.floor(total / 2); return fecha < 3 || Math.abs(fecha - mid) <= 1 }
/* plazo de la jornada según el horario: fijo (a la hora UTC elegida, cada N horas), anfitrión o votación (sin plazo) */
export function plazoSiguiente(reglas, desde) { const r = reglas || {}, h = r.horario || 'fijo'; if (h !== 'fijo') return null;
  const f = [12, 24, 48, 72].includes(+r.frecuencia) ? +r.frecuencia : 24, hora = Math.min(23, Math.max(0, +r.hora || 0));
  const d = new Date(desde); const base = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), hora);
  let t = base - 864e5 * 3; const minimo = desde + Math.min(f, 12) * 3600e3;   // al menos 12 h (o la frecuencia) para jugar
  while (t < minimo) t += f * 3600e3; return t }

/* ---------- la competencia (estado del motor de formatos) ---------- */
export function iniciar({ formato, equipos, semilla }) { return F().crear(formato, equipos, semilla) }
export function partidosDeFecha(S) { return F().partidosProximos(S) }
export const clave = (h, a) => h + '\u0001' + a;
/* ¿la fecha que viene se juega en cancha neutral? (final a un partido con "final en cancha neutral") — misma regla que avanzar() */
export function neutral(S) { if (S.campeon) return false; const Fz = S.fases[S.fi]; if (Fz.tipo !== 'ko') return false;
  const fin = Fz.ri < 0 ? Fz.slots.length === 2 : Fz.rondas[Fz.ri].final; const tot = fin ? Fz.reglas.final : Fz.reglas.partidos;
  return !!(fin && Fz.reglas.neutralFinal && tot === 1) }
export function faseActual(S) { const p = F().proximaFecha(S); return p ? { fase: p.fase, fecha: p.fecha, de: p.de } : null }
/* juega la fecha. jugados: {clave(h,a): {gl,gv}} = los que ya simuló el servidor cuando cada usuario jugó su partido.
   semillaDe(h, a, extra) da la semilla de cada partido (extra = '|alargue' para el alargue de un cruce).
   Devuelve los partidos nuevos (los de la IA y los que nadie jugó) para guardarlos con su relato. */
export function avanzar(S, { jugadores, alineaciones, jugados, semillaDe }) {
  const nuevos = [], vistos = new Set(), fz = n => fuerza(n, jugadores);
  const sim = (h, a, R, neutral) => {
    const k = clave(h, a);
    if (!vistos.has(k)) { vistos.add(k); const j = jugados && jugados[k]; if (j) return [j.gl, j.gv];
      const p = simularPartido({ semilla: semillaDe(h, a, ''), local: h, visitante: a, neutral, jugadores, alineaciones }); nuevos.push({ local: h, visitante: a, semilla: semillaDe(h, a, ''), ...p }); return [p.gl, p.gv] }
    /* segunda llamada en la misma fecha = alargue de un cruce: otra simulación con su propia semilla */
    const p = simularPartido({ semilla: semillaDe(h, a, '|alargue'), local: h, visitante: a, neutral, jugadores, alineaciones }); return [p.gl, p.gv];
  };
  const hechos = F().avanzar(S, { sim, fuerza: fz });
  return { S, hechos, nuevos };
}
/* huella de los motores cargados (texto de las funciones principales): el servidor y el juego tienen que dar la misma */
export function huellaMotores() { const Mo = globalThis.MCMotor, Fo = F();
  const V3 = globalThis.MCMotorV3 || {};
  return hash([Mo.simularBase || Mo.simular, Mo.minutoBase || Mo.minuto, Mo.preparar, Fo.crear, Fo.avanzar, Fo.tabla, Fo.partidosProximos].map(String).join('\n') + '|v3:' + (V3.VERSION || '-') + String(V3.simular || '')).toString(16) }
export function tablas(S) { return F().tablas(S) }
export function describir(d) { return F().describir(d) }
export function validarFormato(d, n) { return F().validar(d, n) }

/* planteles que carga el creador: se controla que sean razonables (no se aceptan datos inventados para hacer trampa) */
export function validarPlanteles(equipos, planteles) {
  const err = []; const set = new Set(equipos); let n = 0;
  if (!Array.isArray(planteles)) return ['faltan los planteles'];
  const porClub = new Map(); planteles.forEach(p => { if (!set.has(p.club)) { err.push('club desconocido ' + p.club); return } porClub.set(p.club, (porClub.get(p.club) || 0) + 1); n++;
    if (!POS.includes(p.pos)) err.push('posición inválida ' + p.nombre); if (!(p.grl >= 30 && p.grl <= 99)) err.push('GRL fuera de rango ' + p.nombre);
    if (!(p.edad >= 14 && p.edad <= 50)) err.push('edad fuera de rango ' + p.nombre); if (!(p.valor >= 0 && p.valor <= 250)) err.push('valor fuera de rango ' + p.nombre) });
  equipos.forEach(c => { const k = porClub.get(c) || 0; if (k < 14 || k > 40) err.push(`${c}: ${k} jugadores (se piden entre 14 y 40)`) });
  return err.slice(0, 10);
}
