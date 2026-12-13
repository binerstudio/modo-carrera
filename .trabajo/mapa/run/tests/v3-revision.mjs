/* MODO CARRERA 12.19 · REVISIÓN DE UN PARTIDO v3 DE PUNTA A PUNTA (lo que se ve en la cancha)
   Simula partidos completos con la cinta (lo mismo que dibuja el 2D) y mide, cuadro por cuadro (5 por segundo):
   - saltos: un jugador que se mueve más de 2,6 m en 0,2 s (más de 13 m/s: más rápido que un velocista);
   - superposición: dos jugadores a menos de 0,45 m durante más de 1 s (se ven uno encima del otro);
   - pelota al pie: el que la tiene (dueño) y la pelota a ras del piso a más de 1,2 m durante más de 1 s;
   - pelota que salta: la pelota se mueve más de 8 m en 0,2 s (más de 40 m/s);
   - arqueros: el arquero a más de 35 m de su arco con la pelota en juego en su mitad;
   - festejos: después de un gol, cuánto tardan en volver a armarse para el saque del medio y si alguien sale de la cancha.
   Escribe tests/out/v3-revision.json y falla solo con errores claros (saltos, pelota que salta, superposiciones largas).
   Uso: node tests/v3-revision.mjs [partidos]                                                                      */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import vm from 'node:vm';
globalThis.window = globalThis;
for (const f of ['js/motor/atributos.js', 'js/motor/motor-v3.js']) vm.runInThisContext(readFileSync(f, 'utf8'), { filename: f });
const V3 = globalThis.MCMotorV3, N = +process.argv[2] || 6;
mkdirSync('tests/out', { recursive: true });
const POS = ['POR', 'DEF', 'DEF', 'DEF', 'DEF', 'MED', 'MED', 'MED', 'DEL', 'DEL', 'DEL', 'POR', 'DEF', 'MED', 'DEL', 'MED', 'DEF', 'DEL'];
const eq = (n, b) => ({ name: n, tac: Object.assign({ style: 'Equilibrado', formation: '4-3-3' }), players: POS.map((p, i) => ({ name: n + ' ' + (i + 1), pos: p, grl: b + ((i * 7) % 9), age: 20 + (i % 12) })) });
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const R = { partidos: [], total: {} }, sum = (k, v) => { R.total[k] = (R.total[k] || 0) + v };
const ej = {};   // primeros ejemplos de cada problema
for (let k = 0; k < N; k++) {
  const r = V3.simular(eq('Local', 68 + (k % 3) * 3), eq('Visita', 66 + (k % 4) * 2), { semilla: 'rev' + k, cinta: true, cintaCada: 2 });
  const c = r.cinta, F = c.frames, m = { semilla: 'rev' + k, res: r.h + '-' + r.a, cuadros: F, saltos: 0, pelotaSalta: 0, superpos: 0, pieLejos: 0, arqueroLejos: 0, festejos: [] };
  let prev = null, juntos = new Map(), lejos = 0;
  /* lado de cada arquero en cada tiempo: promedio de su x en el tiempo (el entretiempo es el salto de reloj más grande) */
  /* el entretiempo: el cuadro en que los dos equipos cambian de lado (casi todos se mueven decenas de metros de golpe);
     el 2D lo muestra con un corte y un fundido, así que no cuenta como salto */
  let mitad = c.t[Math.floor(F / 2)]; { let pv = V3.cuadro(c, 0); for (let i = 1; i < F; i++) { const q = V3.cuadro(c, i); let n = 0; q.jugadores.forEach((p, j) => { const a = pv.jugadores[j]; if (p && a && Math.hypot(p[0] - a[0], p[1] - a[1]) > 20) n++ }); if (n >= 15) { mitad = q.t; break } pv = q } }
  m.entretiempo = +(mitad / V3.TPS / 60).toFixed(1);
  const lado = new Map(); for (const g of [0, 11]) for (const h of [1, 2]) { let sx = 0, n = 0; for (let i = 0; i < F; i += 25) { const q = V3.cuadro(c, i); if ((q.t < mitad) === (h === 1) && q.jugadores[g]) { sx += q.jugadores[g][0]; n++ } } lado.set(g + '|' + h, n ? sx / n : 0) }
  const goles = (r.eventos || []).filter(e => e.tipo === 'gol').map(e => e.t != null ? e.t : null);
  for (let i = 0; i < F; i++) { const q = V3.cuadro(c, i), J = q.jugadores, b = q.pelota;
    if (prev && q.t - prev.t <= c.cada * 1.01 && q.t !== mitad) {
      if (b.enJuego && prev.pelota.enJuego) J.forEach((p, j) => { const a = prev.jugadores[j]; if (!a || !p || Math.abs(p[0]) > 200 || Math.abs(a[0]) > 200) return; const d = d2(p, a); if (d > 2.6) { m.saltos++; ej.salto = ej.salto || { semilla: m.semilla, t: q.t, jugador: j, metros: +d.toFixed(2) } } });
      const db = Math.hypot(b.x - prev.pelota.x, b.y - prev.pelota.y); if (db > 8 && b.enJuego && prev.pelota.enJuego) { m.pelotaSalta++; ej.pelota = ej.pelota || { semilla: m.semilla, t: q.t, metros: +db.toFixed(2) } } }
    /* superposición entre jugadores en la cancha */
    for (let a = 0; a < J.length; a++) for (let z = a + 1; z < J.length; z++) { const pa = J[a], pz = J[z]; if (!pa || !pz || pa[0] < -1 || pz[0] < -1 || pa[0] > 106 || pz[0] > 106) continue; const key = a * 100 + z;
      if (d2(pa, pz) < 0.45) { const n = (juntos.get(key) || 0) + 1; juntos.set(key, n); if (n === 6) { m.superpos++; ej.superpos = ej.superpos || { semilla: m.semilla, t: q.t, a, z } } } else juntos.delete(key) }
    /* pelota al pie */
    if (b.enJuego && b.dueno >= 0 && b.z < 0.5 && J[b.dueno]) { if (d2(J[b.dueno], [b.x, b.y]) > 1.2) { lejos++; if (lejos === 6) { m.pieLejos++; ej.pie = ej.pie || { semilla: m.semilla, t: q.t, jugador: b.dueno, metros: +d2(J[b.dueno], [b.x, b.y]).toFixed(2) } } } else lejos = 0 } else lejos = 0;
    /* arqueros (0 local, 11 visitante; el local ataca hacia x = 105) */
    /* arquero lejos de su arco con la pelota en su mitad (el lado de cada arquero sale de dónde está su arco en ese tiempo) */
    if (b.enJuego) for (const g of [0, 11]) { const p = J[g]; if (!p) continue; const ladoIzq = (lado.get(g + '|' + (q.t < mitad ? 1 : 2)) || 0) < 52.5, arcoX = ladoIzq ? 0 : 105;
      if (Math.abs(b.x - arcoX) < 52.5 && Math.abs(p[0] - arcoX) > 35) { m.arqueroLejos++; ej.arquero = ej.arquero || { semilla: m.semilla, t: q.t, arquero: g, metros: +Math.abs(p[0] - arcoX).toFixed(1) } } }
    prev = q }
  /* festejos: desde cada gol hasta que la pelota vuelve a estar en juego */
  for (const ev of (r.eventos || []).filter(e => e.tipo === 'gol')) { const t0 = (ev.min * 60 + (ev.seg || 0)) * V3.TPS; let ini = null, vuelta = null, afuera = 0;
    for (let i = 0; i < F; i++) { const q = V3.cuadro(c, i); if (q.t < t0) continue; if (ini == null) ini = q.t; if (q.jugadores.some(p => p && p[0] > -1 && (p[0] < -6 || p[0] > 111 || p[1] < -6 || p[1] > 74))) afuera++;
      if (q.t > t0 + 10 * V3.TPS && q.pelota.enJuego) { vuelta = q.t; break } }
    m.festejos.push({ min: ev.min, segundosHastaSaque: vuelta != null && ini != null ? +((vuelta - ini) / V3.TPS).toFixed(1) : null, cuadrosConAlguienFuera: afuera }) }
  ['saltos', 'pelotaSalta', 'superpos', 'pieLejos', 'arqueroLejos'].forEach(k2 => sum(k2, m[k2])); sum('cuadros', F);
  R.partidos.push(m);
}
R.ejemplos = ej;
writeFileSync('tests/out/v3-revision.json', JSON.stringify(R, null, 1));
console.log('partidos:', R.partidos.map(p => p.res).join(' · '));
console.log('totales en', N, 'partidos (' + R.total.cuadros + ' cuadros):', JSON.stringify(R.total));
console.log('festejos:', JSON.stringify(R.partidos.flatMap(p => p.festejos)).slice(0, 400));
console.log('ejemplos:', JSON.stringify(ej));
const fallas = [];
if (R.total.saltos) fallas.push('jugadores que saltan: ' + R.total.saltos);
if (R.total.pelotaSalta) fallas.push('pelota que salta: ' + R.total.pelotaSalta);
if (R.total.superpos > N * 2) fallas.push('superposiciones largas: ' + R.total.superpos);
if (fallas.length) { console.log('FALLAS:\n- ' + fallas.join('\n- ')); process.exit(1) }
console.log('OK: revisión del partido v3');
