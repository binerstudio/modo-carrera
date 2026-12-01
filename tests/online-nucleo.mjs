/* MODO CARRERA · ETAPA 7 · NÚCLEO DE LAS COMPETENCIAS ONLINE (sin internet: corre en Node con el mismo código del servidor)
   A) Las copias del motor que usa el servidor (supabase/functions/liga-online/juego) son idénticas a las del juego.
   B) Una competencia online completa de cada formato (liga, liga con playoff, grupos + eliminación, eliminación directa
      a dos partidos con alargue y penales) con 2 usuarios y clubes de la IA, jugando como lo hace el servidor:
      los usuarios mandan su alineación, el servidor simula su partido, y al pasar la fecha simula el resto.
      Se controla: fixture completo, cada partido jugado una sola vez, campeón válido y la tabla coherente.
   C) Validación (anti trampa): cada resultado guardado se vuelve a simular con la semilla del servidor y da EXACTAMENTE
      lo mismo; una alineación con jugadores de otro club o con 12 titulares se descarta; con otra semilla el resultado
      cambia (la semilla la pone el servidor y es secreta, así que nadie puede elegir de antemano).
   Uso: node tests/online-nucleo.mjs                                                                                */
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import * as N from '../supabase/functions/liga-online/servidor.js';
const fallas = [], out = {};
const raiz = new URL('..', import.meta.url);
/* ---------- A ---------- */
const pares = [['js/motor/atributos.js', 'atributos.js'], ['js/motor/motor-v2.js', 'motor-v2.js'], ['js/competiciones/formatos.js', 'formatos.js'], ['js/motor/motor-v3.js', 'motor-v3.js']];
out.A = pares.map(([o, c]) => ({ archivo: o, igual: readFileSync(new URL(o, raiz), 'utf8') === readFileSync(new URL('supabase/functions/liga-online/juego/' + c, raiz), 'utf8') }));
out.A.filter(x => !x.igual).forEach(x => fallas.push(`A: la copia del servidor de ${x.archivo} quedó distinta (correr tools/copiar-juego-online.sh)`));

/* planteles de prueba: datos genéricos (no son jugadores reales), 20 por club */
const POS = ['POR', 'DEF', 'DEF', 'DEF', 'DEF', 'MED', 'MED', 'MED', 'DEL', 'DEL', 'DEL', 'POR', 'DEF', 'DEF', 'MED', 'MED', 'DEL', 'DEL', 'MED', 'DEF'];
function planteles(equipos) { let id = 1; const J = []; equipos.forEach((c, k) => POS.forEach((p, i) => J.push({ id: id++, club: c, nombre: `${c} ${i + 1}`, pos: p, grl: 58 + ((k * 5 + i * 3) % 24), edad: 20 + (i % 13), valor: 1 }))); return J }
/* el flujo del servidor (index.ts) sin base de datos */
function competencia(nombre, formato, n, humanos, semilla) {
  const equipos = Array.from({ length: n }, (_, i) => `Club ${String.fromCharCode(65 + i)}`); const J = planteles(equipos);
  const S = N.iniciar({ formato, equipos, semilla }); const guardados = [];
  /* semilla de cada partido: sale de un secreto del servidor (acá uno fijo de prueba) */
  const sd = (f, h, a, x) => `secreto-${semilla}|${f}|${h}|${a}${x || ''}`; let fecha = 0, partidosUsuario = 0, esperas = 0;
  while (!S.campeon && fecha < 300) {
    const ps = N.partidosDeFecha(S); const jugados = {}, alineaciones = {};
    humanos.forEach((club, u) => { const mio = J.filter(j => j.club === club);
      /* el usuario 0 elige su once (los 11 de mejor GRL con su táctica); el 1 manda una alineación "tramposa" a veces */
      if (u === 0) alineaciones[club] = { once: mio.slice().sort((a, b) => b.grl - a.grl).slice(0, 11).map(j => j.id), banco: [], tactica: { estilo: 'Ofensivo', formacion: '4-4-2' } };
      else alineaciones[club] = fecha % 3 === 0 ? { once: J.filter(j => j.club !== club).slice(0, 11).map(j => j.id) } : fecha % 3 === 1 ? { once: mio.slice(0, 12).map(j => j.id) } : null });
    ps.filter(p => humanos.includes(p.h) || humanos.includes(p.a)).forEach(p => {
      /* rival humano sin alineación: espera (el servidor devuelve "esperando"); el otro la manda y recién ahí se simula */
      if (humanos.includes(p.h) && humanos.includes(p.a)) esperas++;
      const r = N.simularPartido({ semilla: sd(fecha, p.h, p.a), local: p.h, visitante: p.a, neutral: N.neutral(S), jugadores: J, alineaciones });
      jugados[N.clave(p.h, p.a)] = { gl: r.gl, gv: r.gv }; guardados.push({ fecha, local: p.h, visitante: p.a, semilla: sd(fecha, p.h, p.a), ...r, alineaciones: structuredClone(alineaciones) }); partidosUsuario++ });
    const { hechos, nuevos } = N.avanzar(S, { jugadores: J, alineaciones, jugados, semillaDe: (h, a, x) => sd(fecha, h, a, x) });
    nuevos.forEach(p => guardados.push({ fecha, ...p, alineaciones: structuredClone(alineaciones) }));
    /* cada partido de la fecha anunciado se jugó, y con el resultado guardado */
    const anunciados = new Set(ps.map(p => N.clave(p.h, p.a)));
    hechos.forEach(h => { if (!anunciados.has(N.clave(h.h, h.a))) fallas.push(`${nombre}: se jugó ${h.h}-${h.a} sin estar anunciado en la fecha ${fecha}`);
      const g = guardados.find(x => x.fecha === fecha && x.local === h.h && x.visitante === h.a); if (!g || g.gl !== h.gh || g.gv !== h.ga) fallas.push(`${nombre}: el resultado de ${h.h}-${h.a} no coincide con el guardado`) });
    if (hechos.length !== anunciados.size) fallas.push(`${nombre}: fecha ${fecha}: anunciados ${anunciados.size}, jugados ${hechos.length}`);
    fecha++;
  }
  /* C: volver a simular cada partido guardado con la semilla del servidor da exactamente lo mismo */
  /* dos verificaciones: con los datos de la competencia, y con lo que se publica del partido (equipos + semilla) */
  let distintos = 0; guardados.forEach(g => { const r = N.simularPartido({ semilla: g.semilla, local: g.local, visitante: g.visitante, neutral: g.neutral, jugadores: J, alineaciones: g.alineaciones });
    const v = N.jugarEquipos(JSON.parse(JSON.stringify(g.equipos.local)), JSON.parse(JSON.stringify(g.equipos.visitante)), g.semilla, g.neutral);
    if (r.gl !== g.gl || r.gv !== g.gv || JSON.stringify(r.eventos) !== JSON.stringify(g.eventos) || v.gl !== g.gl || v.gv !== g.gv || JSON.stringify(v.eventos) !== JSON.stringify(g.eventos)) distintos++ });
  let otraSemilla = 0; guardados.slice(0, 40).forEach(g => { const r = N.simularPartido({ semilla: g.semilla + 'x', local: g.local, visitante: g.visitante, neutral: g.neutral, jugadores: J, alineaciones: g.alineaciones }); if (r.gl !== g.gl || r.gv !== g.gv) otraSemilla++ });
  const goles = guardados.reduce((a, g) => a + g.gl + g.gv, 0), relatoOk = guardados.every(g => g.eventos.filter(e => e.t === 'gol').length === g.gl + g.gv);
  const tablas = N.tablas(S); const pj = tablas.length ? tablas[0].grupos.flat().reduce((a, r) => a + r.pj, 0) : 0;
  return { nombre, equipos: n, fechas: fecha, partidos: guardados.length, partidosUsuario, esperas, campeon: S.campeon, campeonValido: equipos.includes(S.campeon), distintos, otraSemilla, golesPorPartido: +(goles / Math.max(1, guardados.length)).toFixed(2), relatoOk, pjTabla: pj };
}
const casos = [
  ['Liga ida y vuelta (8)', { tipo: 'liga', ruedas: 2 }, 8],
  ['Liga con playoff de 4 (10)', { tipo: 'liga-playoff', ruedas: 1, playoff: { equipos: 4, partidos: 2, final: 1, alargue: true } }, 10],
  ['Grupos + eliminación (16)', { tipo: 'grupos-ko', ruedas: 1, grupos: { cantidad: 4, clasifican: 2 }, playoff: { partidos: 1, final: 1, alargue: true, neutralFinal: true } }, 16],
  ['Eliminación directa ida y vuelta (12)', { tipo: 'ko', ko: { partidos: 2, final: 1, alargue: true, penales: true } }, 12]
];
out.B = casos.map(([nom, f, n]) => { try { return competencia(nom, f, n, ['Club A', 'Club C'], 'semilla-prueba-' + n) } catch (e) { fallas.push(`B: ${nom}: ${e.message}`); return { nombre: nom, error: e.message } } });
out.B.forEach(r => { if (r.error) return;
  if (!r.campeonValido) fallas.push(`B: ${r.nombre}: campeón inválido (${r.campeon})`);
  if (!(r.partidosUsuario > 0)) fallas.push(`B: ${r.nombre}: los usuarios no jugaron`);
  if (r.distintos) fallas.push(`C: ${r.nombre}: ${r.distintos} partidos dan distinto al volver a simularlos`);
  if (!(r.otraSemilla > 10)) fallas.push(`C: ${r.nombre}: con otra semilla casi no cambian los resultados (${r.otraSemilla}/40)`);
  if (!r.relatoOk) fallas.push(`B: ${r.nombre}: el relato no tiene todos los goles`);
  if (!(r.golesPorPartido > 1.5 && r.golesPorPartido < 4)) fallas.push(`B: ${r.nombre}: goles por partido fuera de rango (${r.golesPorPartido})`) });
const liga = out.B[0]; if (liga && liga.pjTabla !== 8 * 14) fallas.push(`B: la tabla de la liga no suma 14 partidos por club (${liga.pjTabla})`);
/* C: alineaciones inválidas */
const J = planteles(['X', 'Y']); const mio = J.filter(j => j.club === 'X');
const v1 = N.validarAlineacion({ once: J.filter(j => j.club === 'Y').slice(0, 11).map(j => j.id) }, mio), v2 = N.validarAlineacion({ once: mio.slice(0, 12).map(j => j.id).concat([999]) }, mio), v3 = N.validarAlineacion({ once: mio.slice(0, 11).map(j => j.id), tactica: { estilo: 'Hackeo', formacion: '1-1-8' } }, mio);
out.C = { ajenos: v1.auto, doce: v2.auto, tacticaRara: v3.tactica };
if (!v1.auto) fallas.push('C: se aceptó un once con jugadores de otro club');
if (!v2.auto) fallas.push('C: se aceptó un once de 12');
if (v3.tactica.estilo !== 'Equilibrado' || v3.tactica.formacion !== '4-3-3') fallas.push('C: se aceptó una táctica inexistente');
const pv = N.validarPlanteles(['X', 'Y'], J.concat([{ club: 'X', nombre: 'Trucho', pos: 'DEL', grl: 120, edad: 25, valor: 1 }]));
if (!pv.length) fallas.push('C: se aceptó un plantel con GRL 120');

out.fallas = fallas; out.ok = !fallas.length;
mkdirSync('tests/out', { recursive: true }); writeFileSync('tests/out/online-nucleo.json', JSON.stringify(out, null, 1));
console.log(`NÚCLEO ONLINE · ${out.ok ? 'OK' : 'FALLÓ'}`);
console.log(`A) copias del motor en el servidor: ${out.A.map(x => x.archivo + (x.igual ? ' =' : ' DISTINTA')).join(' · ')}`);
out.B.forEach(r => console.log(`B) ${r.nombre}: ${r.error || `${r.fechas} fechas, ${r.partidos} partidos (${r.partidosUsuario} de usuarios, ${r.esperas} entre usuarios), ${r.golesPorPartido} goles/p · campeón ${r.campeon} · re-simulados distintos ${r.distintos} · con otra semilla cambian ${r.otraSemilla}/40`}`));
console.log(`C) once con jugadores ajenos → automático ${out.C.ajenos} · once de 12 → automático ${out.C.doce} · táctica inexistente → ${JSON.stringify(out.C.tacticaRara)} · plantel con GRL 120 rechazado ${pv.length > 0}`);
fallas.forEach(f => console.log('FALLA:', f));
process.exit(out.ok ? 0 : 1);
