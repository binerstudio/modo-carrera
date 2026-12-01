// ===== MODO CARRERA · ETAPA 7 · FUNCIÓN DEL SERVIDOR: LIGAS Y TORNEOS ONLINE =====
// Es la ÚNICA que escribe resultados, tablas y el avance de las fechas (con la clave de servicio, que vive solo acá,
// en el servidor de Supabase: nunca en el juego). Cada pedido trae la sesión del usuario y se controla que sea miembro.
// Acciones (POST JSON {accion, competencia, ...}):
//   iniciar  → el creador empieza: el servidor pone la semilla secreta y arma el fixture con el motor de formatos.
//   jugar    → el usuario manda SU alineación (once, suplentes, táctica) para su partido de la fecha. Si el rival es de la
//              IA o ya mandó la suya, el servidor simula el partido con el motor del juego y devuelve resultado y relato.
//              Nadie manda un resultado: así nadie puede hacer trampa con el suyo.
//   avanzar  → pasa de fecha cuando todos los partidos de usuarios están jugados o se venció el plazo; o antes, si lo
//              pide el administrador (horario "lo define el anfitrión") o si votó la mayoría (horario "por votación").
//   tick     → (sin sesión; lo llama pg_cron cada 5 minutos) avanza las ligas con el plazo vencido. Solo hace lo que
//              las reglas ya dicen, así que no necesita permisos de nadie.
// 12.18: el partido de cada usuario se juega con el motor v3 (la cancha); los de la IA y los que nadie jugó a tiempo,
// con el v2 (rápido). El plazo de cada jornada sale de las reglas de la liga (hora UTC y frecuencia).
import { createClient } from 'npm:@supabase/supabase-js@2';
// El núcleo y los motores del juego (los mismos archivos de este repo) se importan de jsDelivr FIJADOS A UN COMMIT:
// ese contenido no se puede cambiar, y Supabase lo empaqueta al publicar la función. Para actualizarlo: subir los
// cambios, poner acá el commit nuevo y volver a publicar. Con la CLI de Supabase se puede usar: import * as N from './servidor.js';
import * as N from 'https://cdn.jsdelivr.net/gh/binerstudio/modo-carrera@375314a/supabase/functions/liga-online/servidor.js';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const resp = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

// semilla de un partido: SHA-256 del secreto de la competencia (no lo ve nadie) con la fecha y los dos clubes
async function semillaPartido(secreto: string, fecha: number, h: string, a: string, extra = '') {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${secreto}|${fecha}|${h}|${a}${extra}`)));
  return [...d].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function secretoDe(id: string) {
  const r = ok(await db.from('comp_secretos').select('secreto').eq('competencia', id).maybeSingle()) as { secreto: string } | null;
  if (!r) throw new Falla('a la competencia le falta su secreto', 500); return r.secreto;
}
const filaPartido = (id: string, fecha: number, p: Record<string, any>) => ({ competencia: id, fecha, local: p.local, visitante: p.visitante, gl: p.gl, gv: p.gv,
  eventos: p.eventos, stats: p.stats, semilla: p.semilla, equipos: p.equipos, neutral: !!p.neutral });

class Falla extends Error { constructor(m: string, public status = 400) { super(m) } }
const ok = <T>(r: { data: T; error: unknown }) => { if (r.error) throw new Falla((r.error as { message: string }).message, 500); return r.data };

async function cargar(id: string) {
  const comp = ok(await db.from('competencias').select('*').eq('id', id).maybeSingle());
  if (!comp) throw new Falla('no existe la competencia', 404);
  const miembros = (ok(await db.from('comp_miembros').select('usuario, club, listo, voto').eq('competencia', id)) as { usuario: string; club: string; listo: boolean; voto: boolean }[]).filter(m => m.club);
  const jugadores = (ok(await db.from('comp_jugadores').select('id, club, nombre, pos, grl, edad, valor').eq('competencia', id)) as Record<string, unknown>[])
    .map(j => ({ ...j, id: Number(j.id) }));
  return { comp, miembros, jugadores };
}
async function deLaFecha(id: string, fecha: number, miembros: { usuario: string; club: string }[]) {
  const ps = ok(await db.from('comp_partidos').select('local, visitante, gl, gv').eq('competencia', id).eq('fecha', fecha)) as { local: string; visitante: string; gl: number; gv: number }[];
  const al = ok(await db.from('comp_alineaciones').select('usuario, datos').eq('competencia', id).eq('fecha', fecha)) as { usuario: string; datos: unknown }[];
  const clubDe = new Map(miembros.map(m => [m.usuario, m.club]));
  const alineaciones: Record<string, unknown> = {}; al.forEach(a => { const c = clubDe.get(a.usuario); if (c) alineaciones[c] = a.datos });
  const jugados: Record<string, { gl: number; gv: number }> = {}; ps.forEach(p => { jugados[N.clave(p.local, p.visitante)] = { gl: p.gl, gv: p.gv } });
  return { jugados, alineaciones };
}

async function iniciar(yo: string, id: string) {
  // los que todavía no eligieron club reciben uno libre al azar
  const sin = ok(await db.from('comp_miembros').select('usuario').eq('competencia', id).is('club', null)) as { usuario: string }[];
  if (sin.length) { const c0 = ok(await db.from('competencias').select('equipos').eq('id', id).single()) as { equipos: string[] };
    const tomados = new Set((ok(await db.from('comp_miembros').select('club').eq('competencia', id)) as { club: string }[]).map(x => x.club));
    const libres = c0.equipos.filter(c => !tomados.has(c)).sort(() => Math.random() - .5);
    for (const m of sin) { const c = libres.shift(); if (c) ok(await db.from('comp_miembros').update({ club: c }).eq('competencia', id).eq('usuario', m.usuario)) } }
  const { comp, jugadores } = await cargar(id);
  if (comp.creador !== yo) throw new Falla('solo el creador puede empezar', 403);
  if (comp.estado !== 'abierta') throw new Falla('la competencia ya empezó');
  const equipos = comp.equipos as string[];
  const err = N.validarFormato(comp.formato, equipos.length); if (err.length) throw new Falla('formato inválido: ' + err.join(' '));
  for (const c of equipos) if (jugadores.filter(j => j.club === c).length < 11) throw new Falla(c + ' no tiene 11 jugadores');
  // semilla pública (sorteos y desempates del formato) y secreto (semillas de los partidos: no sale del servidor)
  const semilla = crypto.randomUUID(), secreto = crypto.randomUUID() + crypto.randomUUID();
  const S = N.iniciar({ formato: comp.formato, equipos, semilla });
  ok(await db.from('comp_secretos').upsert({ competencia: id, secreto }));
  const lim = plazo(comp);
  const abierto = N.mercadoAbierto(comp.reglas, 0, N.totalFechas(S));
  const r = ok(await db.from('competencias').update({ estado: 'en_juego', semilla, estado_juego: S, fecha: 0, fecha_limite: lim, mercado_abierto: abierto, actualizado: new Date().toISOString() })
    .eq('id', id).eq('estado', 'abierta').select('id'));
  if (!(r as unknown[]).length) throw new Falla('otro pedido ya la empezó', 409);
  return { estado: 'en_juego', fecha: 0, fecha_limite: lim };
}

// plazo de la jornada según las reglas (horario fijo: hora UTC y frecuencia; anfitrión o votación: sin plazo).
// Las ligas viejas (sin reglas) siguen con su plazo en horas.
function plazo(comp: Record<string, any>) {
  const r = comp.reglas || {}; if (!r.horario) return new Date(Date.now() + comp.plazo_horas * 3600e3).toISOString();
  const t = N.plazoSiguiente(r, Date.now()); return t ? new Date(t).toISOString() : null;
}
async function avanzarFecha(id: string, forzado: boolean, yo: string | null = null) {
  const { comp, miembros, jugadores } = await cargar(id);
  if (comp.estado !== 'en_juego') return { avanzo: false, motivo: 'la competencia no está en juego' };
  if (comp.pausada) return { avanzo: false, motivo: 'la liga está pausada' };
  // forzar: el administrador (cuando el horario lo define él) o la mayoría de los participantes (votación)
  if (forzado) { const h = (comp.reglas || {}).horario, votos = miembros.filter(m => m.voto).length;   // 12.19: el voto va aparte de "mandé la alineación"
    const okAdmin = yo && comp.creador === yo, okVotos = h === 'votacion' && votos * 2 > miembros.length;
    if (!okAdmin && !okVotos) forzado = false }
  const S = comp.estado_juego, fecha = comp.fecha as number;
  const { jugados, alineaciones } = await deLaFecha(id, fecha, miembros);
  const humanos = new Set(miembros.map(m => m.club));
  const pendientes = N.partidosDeFecha(S).filter((p: { h: string; a: string }) => (humanos.has(p.h) || humanos.has(p.a)) && !jugados[N.clave(p.h, p.a)]);
  const vencido = comp.fecha_limite && Date.now() >= Date.parse(comp.fecha_limite);
  if (pendientes.length && !vencido && !forzado) return { avanzo: false, motivo: 'faltan partidos de usuarios', faltan: pendientes };
  const secreto = await secretoDe(id), sem = new Map<string, string>();
  for (const p of N.partidosDeFecha(S)) for (const x of ['', '|alargue']) sem.set(N.clave(p.h, p.a) + x, await semillaPartido(secreto, fecha, p.h, p.a, x));
  const semillaDe = (h: string, a: string, x: string) => { const s = sem.get(N.clave(h, a) + x); if (!s) throw new Falla('partido sin semilla ' + h + '-' + a, 500); return s };
  const { nuevos } = N.avanzar(S, { jugadores, alineaciones, jugados, semillaDe });
  if (nuevos.length) ok(await db.from('comp_partidos').upsert(nuevos.map((p: Record<string, any>) => filaPartido(id, fecha, p)),
    { onConflict: 'competencia,fecha,local,visitante', ignoreDuplicates: true }));
  let fin = !!S.campeon, upd: Record<string, any> = { estado_juego: S, fecha: fecha + 1, estado: fin ? 'terminada' : 'en_juego', actualizado: new Date().toISOString() };
  // varias temporadas: al terminar una, empieza la siguiente con los mismos clubes, planteles y presupuestos
  const temps = +((comp.reglas || {}).temporadas || 1);
  if (fin && comp.temporada_n < temps) {
    const semilla = crypto.randomUUID(); const S2 = N.iniciar({ formato: comp.formato, equipos: comp.equipos, semilla });
    ok(await db.from('comp_secretos').upsert({ competencia: id, secreto: crypto.randomUUID() + crypto.randomUUID() }));
    upd = { ...upd, estado: 'en_juego', estado_juego: S2, semilla, fecha: 0, temporada_n: comp.temporada_n + 1, temporada: comp.temporada ? comp.temporada + 1 : null };
    // los partidos de la temporada anterior se guardan con la fecha corrida (no se pisan con los nuevos)
    ok(await db.rpc('correr_fechas', { p_comp: id, p_desde: 1000 * comp.temporada_n }));
    fin = false;
  }
  upd.fecha_limite = fin ? null : plazo(comp);
  if (!fin) upd.mercado_abierto = N.mercadoAbierto(comp.reglas, upd.fecha, N.totalFechas(upd.estado_juego));
  const r = ok(await db.from('competencias').update(upd).eq('id', id).eq('fecha', fecha).select('id'));
  if (!(r as unknown[]).length) return { avanzo: false, motivo: 'otro pedido ya pasó la fecha' };
  ok(await db.from('comp_miembros').update({ listo: false, voto: false }).eq('competencia', id));
  return { avanzo: true, fecha: upd.fecha, campeon: S.campeon || null, porPlazo: !!(pendientes.length && vencido), forzado, temporada: upd.temporada_n || comp.temporada_n };
}

async function jugar(yo: string, id: string, alineacion: unknown) {
  const { comp, miembros, jugadores } = await cargar(id);
  if (comp.estado !== 'en_juego') throw new Falla('la competencia no está en juego');
  if (comp.pausada) throw new Falla('la liga está pausada');
  const yoM = miembros.find(m => m.usuario === yo); if (!yoM) throw new Falla('no jugás esta competencia', 403);
  const S = comp.estado_juego, fecha = comp.fecha as number;
  const p = N.partidosDeFecha(S).find((x: { h: string; a: string }) => x.h === yoM.club || x.a === yoM.club);
  if (!p) return { estado: 'sin_partido', motivo: 'tu club no juega esta fecha' };
  const ya = ok(await db.from('comp_partidos').select('*').eq('competencia', id).eq('fecha', fecha).eq('local', p.h).eq('visitante', p.a).maybeSingle());
  if (ya) return { estado: 'jugado', partido: ya };
  // la alineación se valida contra el plantel del club (ids propios, 11 distintos); si no cierra, va la automática
  const propios = jugadores.filter(j => j.club === yoM.club);
  const datos = N.validarAlineacion(alineacion, propios);
  ok(await db.from('comp_alineaciones').upsert({ competencia: id, fecha, usuario: yo, datos, actualizado: new Date().toISOString() }));
  ok(await db.from('comp_miembros').update({ listo: true }).eq('competencia', id).eq('usuario', yo));
  const rival = p.h === yoM.club ? p.a : p.h, rivalM = miembros.find(m => m.club === rival);
  const { alineaciones } = await deLaFecha(id, fecha, miembros);
  if (rivalM && !alineaciones[rival]) return { estado: 'esperando', rival, motivo: 'tu rival todavía no mandó su alineación' };
  const semilla = await semillaPartido(await secretoDe(id), fecha, p.h, p.a);
  // el partido del usuario: motor v3 (la cancha). El juego lo vuelve a simular con la misma semilla para mostrarlo.
  const r = N.simularPartidoV3({ semilla, local: p.h, visitante: p.a, neutral: N.neutral(S), jugadores, alineaciones });
  const fila = filaPartido(id, fecha, { local: p.h, visitante: p.a, semilla, ...r });
  ok(await db.from('comp_partidos').upsert(fila, { onConflict: 'competencia,fecha,local,visitante', ignoreDuplicates: true }));
  const guardado = ok(await db.from('comp_partidos').select('*').eq('competencia', id).eq('fecha', fecha).eq('local', p.h).eq('visitante', p.a).single());
  const av = await avanzarFecha(id, false);
  return { estado: 'jugado', partido: guardado, avance: av };
}

// ligas con el plazo vencido (lo llama pg_cron): avanza cada una; los partidos que nadie jugó se simulan
async function tick() {
  const L = ok(await db.from('competencias').select('id').eq('estado', 'en_juego').eq('pausada', false).lt('fecha_limite', new Date().toISOString()).limit(10)) as { id: string }[];
  const out = []; for (const c of L) { try { out.push({ id: c.id, ...(await avanzarFecha(c.id, false)) }) } catch (e) { out.push({ id: c.id, error: (e as Error).message }) } }
  return { revisadas: L.length, resultados: out };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    if (req.method !== 'POST') throw new Falla('usar POST', 405);
    const body = await req.json().catch(() => ({}));
    // el tick no necesita sesión: solo aplica los plazos vencidos que ya fijaron las reglas
    if (body.accion === 'tick') return resp(await tick());
    const jwt = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const u = await db.auth.getUser(jwt); if (u.error || !u.data.user) throw new Falla('sesión inválida', 401);
    const yo = u.data.user.id;
    // huella de los motores que tiene cargados el servidor (el juego calcula la misma con los suyos y las compara)
    if (body.accion === 'huella') return resp({ version: N.VERSION, huella: N.huellaMotores(), motor: (globalThis as any).MCMotor.VERSION });
    const id = String(body.competencia || ''); if (!/^[0-9a-f-]{36}$/.test(id)) throw new Falla('falta la competencia');
    const esMiembro = ok(await db.from('comp_miembros').select('usuario').eq('competencia', id).eq('usuario', yo).maybeSingle());
    if (!esMiembro) throw new Falla('no jugás esta competencia', 403);
    if (body.accion === 'iniciar') return resp(await iniciar(yo, id));
    if (body.accion === 'jugar') return resp(await jugar(yo, id, body.alineacion));
    if (body.accion === 'avanzar') return resp(await avanzarFecha(id, !!body.forzar, yo));
    throw new Falla('acción desconocida');
  } catch (e) {
    const f = e instanceof Falla ? e : new Falla(String((e as Error)?.message || e), 500);
    return resp({ error: f.message }, f.status);
  }
});
