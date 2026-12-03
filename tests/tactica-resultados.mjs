/* MODO CARRERA · Etapa A · la táctica cambia los RESULTADOS del motor v3 (sin navegador)
   El mismo equipo contra el mismo rival, con las mismas semillas (local y visitante alternados), cambiando solo una cosa
   de la táctica. Cada serie juega N partidos (500 por defecto) y se comparan goles a favor, goles en contra, puntos y
   tiros. Los partidos corren en paralelo (un hilo por núcleo) con el mismo motor que usa el juego (js/motor/motor-v3.js).
   Comparaciones:
     1) Formación: 3-4-3 (ofensiva) contra 5-3-2 (defensiva): más goles y más puntos con el 3-4-3.
     2) Estilo + mentalidad: "Ofensivo" con mentalidad muy ofensiva contra "Defensivo" con mentalidad muy defensiva:
        el ofensivo remata mucho más y el resultado cambia (en un sentido u otro, según el rival).
     3) Instrucciones del equipo: Presión Alta + Línea Adelantada contra Bloque Bajo: más goles y más puntos.
   Para que una comparación pase, la diferencia tiene que ser real (más de 3 errores estándar) y en el sentido esperado.
   Uso: node tests/tactica-resultados.mjs [partidosPorSerie] [hilos]                                                     */
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';

const EQUIPO = 'Real Madrid', RIVAL = 'Barcelona';
const SERIES = {
  f343: { formation: '3-4-3' },
  f532: { formation: '5-3-2' },
  ofensivo: { style: 'Ofensivo', mentality: 80 },
  defensivo: { style: 'Defensivo', mentality: 20 },
  presion: { style: 'Equilibrado', pressing: 80, depth: 80 },
  bloqueBajo: { style: 'Equilibrado', pressing: 25, depth: 25 },
};

function cargar() {
  const ctx = { window: {} }; vm.createContext(ctx);
  for (const f of ['data/jugadores.js', 'data/mundo.js', 'js/motor/atributos.js', 'js/motor/motor-v3.js']) vm.runInContext(readFileSync(f, 'utf8'), ctx);
  const W = ctx.window.MC_WORLD, P = ctx.window.MC_PLAYERS, M = ctx.window.MCMotorV3;
  /* planteles por club: igual que tests/motor-v3.mjs (base del mundo y, si el club está en la base curada, esa) */
  const byClub = new Map();
  for (const r of W.rows) { const c = W.clubs[r[6]]; if (!c) continue; if (!byClub.has(c[0])) byClub.set(c[0], []); byClub.get(c[0]).push(r); }
  const pr = new Map();
  for (const r of P.rows) { const k = P.clubs[r[6]]; if (!pr.has(k)) pr.set(k, []); pr.get(k).push(r); }
  for (const [k, rows] of pr) byClub.set(k, rows);
  const GL = { arq: 'POR', def: 'DEF', med: 'MED', atq: 'DEL' };
  function equipo(name, tac) {
    tac = Object.assign({ formation: '4-3-3' }, tac || {});
    const rows = byClub.get(name).slice().sort((a, b) => b[2] - a[2]);
    const roles = M.rolesDe(tac.formation), used = new Set(), xi = [];
    const avg = rows.reduce((a, r) => a + r[2], 0) / rows.length; let k = 0;
    for (const rol of roles) {
      const g = rol === 'POR' ? 'POR' : GL[M.LINEA_ROL[rol]];
      const r = rows.find(x => !used.has(x) && x[1] === g) || rows.find(x => !used.has(x) && x[1] !== 'POR') || [name + ' relleno ' + (++k), g, Math.round(avg - 6), 25];
      used.add(r); xi.push({ name: r[0], pos: r[1], grl: r[2], age: r[3], role: rol });
    }
    const resto = rows.filter(r => !used.has(r)), gk = resto.find(r => r[1] === 'POR');
    const banco = (gk ? [gk] : []).concat(resto.filter(r => r !== gk)).slice(0, 9).map(r => ({ name: r[0], pos: r[1], grl: r[2], age: r[3] }));
    return { name, players: xi.concat(banco), tac };
  }
  return { M, equipo, byClub };
}

if (!isMainThread) {
  const { M, equipo } = cargar();
  const out = [];
  for (const { serie, i } of workerData.tareas) {
    const tac = SERIES[serie], loc = i % 2 === 0;
    const yo = equipo(EQUIPO, tac), el = equipo(RIVAL, {});
    const r = M.simular(loc ? yo : el, loc ? el : yo, { semilla: 'tactica-' + i, cinta: false });
    const e = loc ? 0 : 1, gf = loc ? r.h : r.a, gc = loc ? r.a : r.h;
    const s = r.stats || {};
    out.push({ serie, i, gf, gc, tiros: s.remates ? s.remates[e] : null, tirosRival: s.remates ? s.remates[1 - e] : null });
  }
  parentPort.postMessage(out);
} else {
  const N = +(process.argv[2] || 500), H = Math.max(1, Math.min(+(process.argv[3] || os.cpus().length), 16));
  const dir = process.cwd();
  { const { byClub } = cargar(); if (!byClub.has(EQUIPO) || !byClub.has(RIVAL)) { console.log('FALLÓ: no están los planteles de la prueba'); process.exit(1); } }
  const tareas = [];
  for (const serie of Object.keys(SERIES)) for (let i = 0; i < N; i++) tareas.push({ serie, i });
  const t0 = Date.now();
  const partes = [...Array(H)].map((_, h) => tareas.filter((_, k) => k % H === h));
  const res = (await Promise.all(partes.map(t => new Promise((ok, mal) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { tareas: t, dir } });
    w.on('message', ok); w.on('error', mal);
  })))).flat();
  const est = {};
  for (const serie of Object.keys(SERIES)) {
    const L = res.filter(x => x.serie === serie), n = L.length;
    const m = k => L.reduce((a, x) => a + (x[k] || 0), 0) / n;
    const sd = k => { const mu = m(k); return Math.sqrt(L.reduce((a, x) => a + ((x[k] || 0) - mu) ** 2, 0) / Math.max(1, n - 1)); };
    const pts = L.map(x => (x.gf > x.gc ? 3 : x.gf === x.gc ? 1 : 0));
    const mp = pts.reduce((a, b) => a + b, 0) / n, sp = Math.sqrt(pts.reduce((a, b) => a + (b - mp) ** 2, 0) / Math.max(1, n - 1));
    est[serie] = { partidos: n, golesFavor: +m('gf').toFixed(3), golesContra: +m('gc').toFixed(3), puntos: +mp.toFixed(3), tiros: +m('tiros').toFixed(2), tirosRival: +m('tirosRival').toFixed(2),
      victorias: L.filter(x => x.gf > x.gc).length, empates: L.filter(x => x.gf === x.gc).length, derrotas: L.filter(x => x.gf < x.gc).length,
      _sd: { gf: sd('gf'), gc: sd('gc'), pts: sp, tiros: sd('tiros'), tirosRival: sd('tirosRival') } };
  }
  /* diferencia "real": más de 3 errores estándar (prueba z de dos muestras) */
  const z = (a, b, k, ks) => { const A = est[a], B = est[b]; const se = Math.sqrt(A._sd[ks] ** 2 / A.partidos + B._sd[ks] ** 2 / B.partidos) || 1e-9; return (A[k] - B[k]) / se; };
  const pruebas = [];
  const P = (nombre, a, b, k, ks) => { const zz = z(a, b, k, ks); pruebas.push({ prueba: nombre, [a]: est[a][k], [b]: est[b][k], z: +zz.toFixed(2), ok: zz > 3 }); };
  P('Formación 3-4-3 contra 5-3-2: más goles a favor', 'f343', 'f532', 'golesFavor', 'gf');
  P('Formación 3-4-3 contra 5-3-2: más puntos', 'f343', 'f532', 'puntos', 'pts');
  P('Ofensivo (muy ofensiva) contra Defensivo (muy defensiva): más tiros propios', 'ofensivo', 'defensivo', 'tiros', 'tiros');
  P('Presión alta + línea adelantada contra bloque bajo: más goles a favor', 'presion', 'bloqueBajo', 'golesFavor', 'gf');
  P('Presión alta + línea adelantada contra bloque bajo: más puntos', 'presion', 'bloqueBajo', 'puntos', 'pts');
  /* al menos una comparación por cada tipo de decisión tiene que cambiar el RESULTADO (goles o puntos) */
  const resultado = [['Formación', 'f343', 'f532'], ['Estilo y mentalidad', 'ofensivo', 'defensivo'], ['Instrucciones', 'presion', 'bloqueBajo']].map(([t, a, b]) => {
    const zs = [['golesFavor', 'gf'], ['golesContra', 'gc'], ['puntos', 'pts']].map(([k, ks]) => ({ k, z: +Math.abs(z(a, b, k, ks)).toFixed(2), [a]: est[a][k], [b]: est[b][k] }));
    const mejor = zs.sort((x, y) => y.z - x.z)[0];
    return { decision: t, ok: mejor.z > 3, ...mejor };
  });
  resultado.forEach(r => pruebas.push({ prueba: `${r.decision}: cambia el resultado (${r.k})`, z: r.z, ok: r.ok, ...r }));
  Object.values(est).forEach(e => delete e._sd);
  const fallas = pruebas.filter(p => !p.ok).map(p => p.prueba);
  const out = { partidosPorSerie: N, hilos: H, equipo: EQUIPO, rival: RIVAL, segundos: Math.round((Date.now() - t0) / 1000), series: est, pruebas, fallas };
  mkdirSync('tests/out', { recursive: true });
  writeFileSync('tests/out/tactica-resultados.json', JSON.stringify(out, null, 1));
  console.log(`Táctica y resultados · ${N} partidos por serie (${Object.keys(SERIES).length * N} en total, ${H} hilos, ${out.segundos} s) · ${EQUIPO} contra ${RIVAL}`);
  for (const [k, e] of Object.entries(est)) console.log(`  ${k.padEnd(11)} GF ${e.golesFavor} · GC ${e.golesContra} · pts ${e.puntos} · tiros ${e.tiros}-${e.tirosRival} · ${e.victorias}G ${e.empates}E ${e.derrotas}P`);
  for (const p of pruebas) console.log(p.ok ? '  ✔' : '  ✘', p.prueba, 'z=' + p.z);
  console.log(fallas.length ? 'FALLÓ: ' + fallas.join(' · ') : 'OK');
  process.exit(fallas.length ? 1 : 0);
}
