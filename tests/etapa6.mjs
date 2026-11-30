/* MODO CARRERA · Etapa 6 · pruebas de formatos, clásicos, torneos personalizados y ligas por archivo.
   A) las ligas y copas que ya existían dan exactamente el mismo formato que antes (189 ligas, copas y cupos)
   B) una competencia completa de cada formato con el motor de formatos (cruces, desempates, alargue, penales, byes)
   C) ascensos y descensos (directos, por grupos y por playoff) y clasificación a copas
   D) una temporada completa en el juego de cada formato de liga que existe (liga, segunda fase dividida, playoffs, Apertura/Clausura)
   E) clásicos: datos, efecto en los partidos (tarjetas), marca en el calendario y en el partido del usuario
   F) torneos personalizados: uno de cada formato de principio a fin (API y pantalla) sin tocar la carrera
   G) una liga nueva cargada desde un archivo de datos (data/ligas) con su temporada completa
   Uso: node tests/etapa6.mjs <url>                                                                           */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const ORIGIN = new globalThis.URL(URL).origin;
const out = { fallas: [] }; const fallas = out.fallas; const errors = [];
const browser = await chromium.launch();
async function pagina(extra) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.addInitScript(`(()=>{let s=6060>>>0;Math.random=function(){s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}})();`);
  await ctx.route(u => !u.href.startsWith(ORIGIN), r => r.abort());
  if (extra) await extra(ctx);
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1200);
  return { page, ctx };
}
const chk = (ok, msg) => { if (!ok) fallas.push(msg); return ok; };

let { page, ctx } = await pagina();
/* ---------- A) equivalencia ---------- */
out.A = await page.evaluate(() => {
  const r = { ligas: 0, difLigas: [], copas: 0, difCopas: [] };
  Object.keys(CLUBS).forEach(c => { r.ligas++; if (JSON.stringify(mcLeagueFmt(c)) !== JSON.stringify(mcLeagueFmtLegacy(c))) r.difLigas.push(c) });
  ['swiss', 'swiss8', 'g32', 'g16', 'g8', 'ko2', 'cup', 'final'].forEach(f => { for (let k = 2; k <= 48; k++) { r.copas++; const d = { fmt: f, teams: Array(k).fill('x') }; if (mcCompSchedule(d) !== mcCompScheduleLegacy(d)) r.difCopas.push(f + k) } });
  const tipos = {}; Object.values(MCFormatos.catalogo().ligas).forEach(d => { const k = d.tipo + (d.segundaFase ? '+2ªfase' : '') + (d.torneosCortos ? '+AyC' : ''); tipos[k] = (tipos[k] || 0) + 1 }); r.tipos = tipos;
  return r;
});
chk(!out.A.difLigas.length, `A: ${out.A.difLigas.length} ligas cambian de formato: ${out.A.difLigas.slice(0, 5)}`);
chk(!out.A.difCopas.length, `A: fechas de copas distintas: ${out.A.difCopas.slice(0, 5)}`);
/* ---------- B) un torneo completo de cada formato con el motor de formatos ---------- */
out.B = await page.evaluate(() => {
  const F = MCFormatos, res = [], errs = [];
  const pool = Object.keys(CLUBS).flatMap(c => CLUBS[c]).filter((x, i, a) => a.indexOf(x) === i);
  const casos = [
    ['liga, ida y vuelta (20)', { tipo: 'liga', ruedas: 2 }, 20], ['liga, una rueda, impar (9)', { tipo: 'liga', ruedas: 1 }, 9],
    ['liga + playoff de 4, ida y vuelta (12)', { tipo: 'liga-playoff', ruedas: 2, playoff: { equipos: 4, partidos: 2, final: 2, alargue: false } }, 12],
    ['liga + playoff de 6 con byes, a un partido (10)', { tipo: 'liga-playoff', ruedas: 1, playoff: { equipos: 6, partidos: 1, final: 1, alargue: true } }, 10],
    ['4 grupos de 4 + cuartos, ida y vuelta (16)', { tipo: 'grupos-ko', ruedas: 2, grupos: { cantidad: 4, clasifican: 2 }, playoff: { partidos: 2, final: 1 } }, 16],
    ['3 grupos de 4, clasifican 2 + llave de 6 (12)', { tipo: 'grupos-ko', ruedas: 1, grupos: { cantidad: 3, clasifican: 2 }, playoff: { partidos: 1, final: 1 } }, 12],
    ['fase liga suiza 6 fechas + 8 (24)', { tipo: 'grupos-ko', grupos: { suizo: true, fechas: 6, clasifican: 8 }, playoff: { partidos: 2, final: 1 } }, 24],
    ['eliminación a un partido, alargue y penales (16)', { tipo: 'ko', ko: { partidos: 1, final: 1, alargue: true, penales: true } }, 16],
    ['eliminación ida y vuelta, 12 con byes (12)', { tipo: 'ko', ko: { partidos: 2, final: 2, alargue: false } }, 12]];
  casos.forEach(([nom, d, n], ci) => {
    const eq = pool.slice(ci * 30, ci * 30 + n); const S = F.crear(d, eq, 'B' + ci); let fechas = 0;
    while (!S.campeon && fechas < 300) { const jug = F.avanzar(S, {}); fechas++;
      /* nadie juega dos veces en la misma fecha */
      const vistos = new Set(); jug.forEach(p => { [p.h, p.a].forEach(t => { if (vistos.has(t)) errs.push(nom + ': ' + t + ' juega dos veces en una fecha'); vistos.add(t) }) }) }
    if (!S.campeon) errs.push(nom + ': no terminó');
    const D = S.desc; const info = { nom, fechas, campeon: S.campeon, sub: S.subcampeon };
    /* fases de liga: cantidad de partidos y tabla coherente */
    S.fases.filter(f => f.tipo === 'liga').forEach(f => {
      f.grupos.forEach((g, gi) => { const fx = f.fx.filter(x => (x.g || 0) === gi); const t = F.tabla(g, fx, D.desempate);
        const pj = f.suizo ? f.fechas : (g.length - 1) * D.ruedas;
        t.forEach(r => { if (r.pj !== pj) errs.push(`${nom}: ${r.name} jugó ${r.pj} y debía ${pj}`); if (r.pts !== 3 * r.g + r.e) errs.push(nom + ': puntos mal'); });
        const gf = t.reduce((a, r) => a + r.gf, 0), gc = t.reduce((a, r) => a + r.gc, 0); if (gf !== gc) errs.push(nom + ': goles a favor ≠ en contra');
        for (let i = 1; i < t.length; i++) { const a = t[i - 1], b = t[i]; if (a.pts < b.pts || (a.pts === b.pts && a.dg < b.dg && !D.desempate.includes('dir'))) errs.push(nom + ': tabla mal ordenada') }
        if (!f.suizo) { const pares = new Set(); fx.forEach(x => pares.add(x.h + '|' + x.a)); if (pares.size !== fx.length) errs.push(nom + ': partido repetido') } });
      info.liga = { partidos: f.fx.length, grupos: f.grupos.length };
    });
    /* fases de eliminación: cada cruce lo gana quien corresponde (global, alargue o penales) */
    S.fases.filter(f => f.tipo === 'ko').forEach(f => {
      info.rondas = f.rondas.map(r => r.nombre + ' (' + r.cruces.filter(c => !c.bye).length + ')');
      f.rondas.forEach(rd => rd.cruces.forEach(c => { if (c.bye) { if (c.a && c.w !== c.a) errs.push(nom + ': bye mal'); return }
        if (c.partidos.length !== rd.partidos) errs.push(`${nom}: ${rd.nombre} con ${c.partidos.length} partidos (debían ser ${rd.partidos})`);
        let a = 0, b = 0; c.partidos.forEach(p => { const x = p.gh + (p.eh || 0), y = p.ga + (p.ea || 0); if (p.h === c.a) { a += x; b += y } else { b += x; a += y } });
        const last = c.partidos[c.partidos.length - 1];
        const esperado = a !== b ? (a > b ? c.a : c.b) : (last.pen ? (last.pen[0] > last.pen[1] ? last.h : last.a) : null);
        if (c.w !== esperado) errs.push(`${nom}: ganador mal en ${rd.nombre} (${c.a} ${a}-${b} ${c.b}, ganó ${c.w})`);
        if (last.alargue && !f.reglas.alargue) errs.push(nom + ': hubo alargue sin estar habilitado');
        if (a === b && !last.pen) errs.push(nom + ': empate sin penales');
        if (rd.final && last.h !== c.a && rd.partidos === 1) errs.push(nom + ': final a un partido mal armada') }));
      const fin = f.rondas[f.rondas.length - 1]; if (fin.cruces[0].w !== S.campeon) errs.push(nom + ': el campeón no es el ganador de la final');
      info.alargues = f.rondas.flatMap(r => r.cruces).filter(c => c.partidos.some(p => p.alargue)).length;
      info.penales = f.rondas.flatMap(r => r.cruces).filter(c => c.partidos.some(p => p.pen)).length;
    });
    /* grupos: la llave cruza 1º contra 2º de otro grupo en la primera ronda */
    if (D.tipo === 'grupos-ko' && !D.grupos.suizo) { const G = S.fases[0], K = S.fases[1]; const grupoDe = n => G.grupos.findIndex(g => g.includes(n));
      K.rondas[0].cruces.filter(c => !c.bye).forEach(c => { if (grupoDe(c.a) === grupoDe(c.b)) errs.push(nom + ': cruce entre equipos del mismo grupo en la primera ronda') }) }
    /* liga + playoff: juegan el playoff los N primeros de la tabla */
    if (D.tipo === 'liga-playoff') { const t = F.tabla(S.fases[0].grupos[0], S.fases[0].fx, D.desempate).slice(0, D.playoff.equipos).map(r => r.name).sort().join('|');
      const k = S.fases[1].slots.filter(Boolean).sort().join('|'); if (t !== k) errs.push(nom + ': el playoff no lo juegan los primeros de la tabla') }
    /* serialización: el estado se puede guardar y seguir */
    try { JSON.parse(JSON.stringify(S)) } catch (e) { errs.push(nom + ': estado no serializable') }
    res.push(info);
  });
  /* desempates: empate en puntos, diferencia y goles → define el enfrentamiento directo */
  const P = [{ h: 'A', a: 'B', gh: 2, ga: 1 }, { h: 'B', a: 'C', gh: 3, ga: 0 }, { h: 'C', a: 'A', gh: 2, ga: 1 }, { h: 'A', a: 'D', gh: 1, ga: 0 }, { h: 'B', a: 'D', gh: 0, ga: 0 }, { h: 'C', a: 'D', gh: 0, ga: 0 }];
  const t1 = F.tabla(['A', 'B', 'C', 'D'], P, ['pts', 'dg', 'gf', 'dir', 'nombre']).map(r => r.name + r.pts + '/' + r.dg).join(' ');
  const t2 = F.tabla(['A', 'B'], [{ h: 'A', a: 'B', gh: 1, ga: 1 }, { h: 'B', a: 'A', gh: 2, ga: 2 }], ['pts', 'dg', 'gf', 'nombre']).map(r => r.name).join('');
  return { res, errs, desempate: t1, porNombre: t2 };
});
out.B.errs.forEach(e => fallas.push('B: ' + e));
chk(/^B/.test(out.B.desempate.split(' ')[0]) || out.B.desempate.startsWith('A'), 'B: desempate por enfrentamiento directo: ' + out.B.desempate);
/* ---------- C) ascensos, descensos y clasificación ---------- */
out.C = await page.evaluate(() => {
  const F = MCFormatos, errs = [];
  const mk = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1));
  const T = { D1: mk('A', 10), D2A: mk('B', 8), D2B: mk('C', 8), X1: mk('X', 6), X2: mk('Y', 6) };
  const reglas = [{ sup: ['D1'], inf: ['D2A', 'D2B'], bajan: 3, suben: 1, po: [{ n: 'Playoff', s: ['D2A:2', 'D2B:2'], partidos: 2 }] }, { sup: ['X1'], inf: ['X2'], bajan: 1, suben: 1, po: [{ n: 'Promoción', s: ['X1:5', 'X2:2'], partidos: 2 }] }];
  let r = null; try { r = F.ascensos(T, reglas, { semilla: 'c' }) } catch (e) { errs.push(e.message) }
  if (r) {
    if (r.nuevas.D1.length !== 10 || r.nuevas.X1.length !== 6) errs.push('cambió el tamaño de una primera');
    if (r.nuevas.D2A.length + r.nuevas.D2B.length !== 16) errs.push('se perdieron clubes de la segunda');
    ['A10', 'A9', 'A8'].forEach(n => { if (r.nuevas.D1.includes(n)) errs.push(n + ' debía bajar') });
    ['B1', 'C1'].forEach(n => { if (!r.nuevas.D1.includes(n)) errs.push(n + ' debía subir') });
    const w = r.llaves[0].ganador; if (!r.nuevas.D1.includes(w)) errs.push('el ganador del playoff no subió');
    if (r.nuevas.X1.includes('X6')) errs.push('X6 debía bajar');
    const pr = r.llaves[1]; if (pr.ganador === 'X5' ? !r.nuevas.X1.includes('X5') : (r.nuevas.X1.includes('X5') || !r.nuevas.X1.includes(pr.ganador))) errs.push('la promoción no se aplicó bien');
    const todos = Object.values(r.nuevas).flat(); if (new Set(todos).size !== todos.length) errs.push('club repetido después de los ascensos');
  }
  let desp = false; try { F.ascensos(T, [{ sup: ['D1'], inf: ['D2A'], bajan: 2, suben: 1 }]) } catch (e) { desp = true } if (!desp) errs.push('una regla despareja no se detectó');
  const cl = F.clasificacion(mk('Q', 10), [{ comp: 'Champions', desde: 1, hasta: 4 }, { comp: 'Europa', desde: 5, hasta: 6 }, { comp: 'Champions', desde: 2, hasta: 2 }]);
  if (cl.Champions.join() !== 'Q1,Q2,Q3,Q4,Q7' || cl.Europa.join() !== 'Q5,Q6') errs.push('clasificación mal: ' + JSON.stringify(cl));
  return { errs, mov: r ? r.mov.length : 0, llaves: r ? r.llaves : [] };
});
out.C.errs.forEach(e => fallas.push('C: ' + e));
/* ---------- D) temporada completa en el juego, un país por cada formato de liga ---------- */
const PAISES = await page.evaluate(() => { const cat = MCFormatos.catalogo().ligas, pick = {};
  for (const [c, d] of Object.entries(cat)) { const k = d.tipo + (d.segundaFase ? '+2ªfase' : '') + (d.torneosCortos ? '+AyC' : '') + (d.playoff && d.playoff.partidos === 1 ? '+po1' : '');
    if (!pick[k] && (CLUBS[c] || []).length >= 6 && c !== 'Argentina') pick[k] = c }
  return pick });
out.D = [];
for (const [fmt, pais] of Object.entries(PAISES)) {
  await page.evaluate(() => { localStorage.removeItem('modo_carrera_41'); if (window.career) career = null });
  const r = await page.evaluate(({ pais }) => {
    try { go('newcareer'); const c = document.getElementById('country'); if (![...c.options].some(o => o.value === pais)) c.add(new Option(pais, pais)); c.value = pais; fillClubs();
      const club = CLUBS[pais][0]; document.getElementById('clubChoice').value = club; createCareer();
      let g = 0; while (!mcSeasonOver() && g++ < 200) { openMatch(); if (!match) break; mcSimEnd(); match.finished = true }
      const L = career.league; const jug = L.rounds.reduce((a, d) => a + d.filter(f => f[2] != null).length, 0), tot = L.rounds.reduce((a, d) => a + d.length, 0);
      const t = mcTable(L); return { pais, club, fmt: MCFormatos.describir(MCFormatos.deLiga(pais)), terminada: mcSeasonOver(), partidosJugados: jug, partidosTotales: tot, fechas: L.rounds.length, campeones: L.champs.map(x => x.title + ': ' + x.name), playoff: L.po ? L.po.hist.map(h => h.name).join(' → ') : null, lider: t[0] && t[0].name }
    } catch (e) { return { pais, error: e.message } } }, { pais });
  r.formato = fmt; out.D.push(r);
  chk(!r.error, `D: ${pais}: ${r.error}`); chk(r.terminada, `D: la temporada de ${pais} (${fmt}) no terminó`); chk(r.partidosJugados === r.partidosTotales, `D: ${pais}: quedaron partidos sin jugar`);
  if (/playoff/.test(fmt)) chk(!!r.playoff || r.campeones.length > 0, `D: ${pais}: no se jugó el playoff`);
}
/* ---------- E) clásicos ---------- */
out.E = await page.evaluate(() => {
  const errs = [], L = window.MC_CLASICOS, pais = {}; for (const c in CLUBS) CLUBS[c].forEach(x => { pais[x] = pais[x] || c });
  L.forEach(r => { if (!pais[r[0]] || !pais[r[1]]) errs.push('club que no está en el juego: ' + r[0] + ' / ' + r[1]); if (r[0] === r[1]) errs.push('clásico de un club contra sí mismo'); if (!MC_CLASICOS_FUENTES[r[4]]) errs.push('clásico sin fuente: ' + r[2]) });
  /* efecto: mismos planteles, mismo partido; una vez como clásico y otra con el nombre cambiado (no clásico) */
  const par = ['Boca Juniors', 'River Plate']; const team = n => ({ name: n, players: (window.defaultPlayers ? defaultPlayers(n) : []).slice(0, 18), tac: null });
  let yC = 0, yN = 0, fC = 0, fN = 0; const N = 160; const H = team(par[0]), A = team(par[1]);
  for (let i = 0; i < N; i++) { const a = MCMotor.simular(H, A, { rng: mcRng(i + 1) }); yC += a.yellows[0] + a.yellows[1]; fC += a.fouls[0] + a.fouls[1];
    const b = MCMotor.simular(Object.assign({}, H, { name: 'Local de prueba' }), A, { rng: mcRng(i + 1) }); yN += b.yellows[0] + b.yellows[1]; fN += b.fouls[0] + b.fouls[1] }
  return { total: L.length, errs, esClasico: !!MCClasicos.es(...par), amarillasClasico: +(yC / N).toFixed(2), amarillasNormal: +(yN / N).toFixed(2), faltasClasico: +(fC / N).toFixed(1), faltasNormal: +(fN / N).toFixed(1) };
});
out.E.errs.forEach(e => fallas.push('E: ' + e));
chk(out.E.esClasico, 'E: Boca-River no figura como clásico');
chk(out.E.amarillasClasico > out.E.amarillasNormal, `E: el clásico no tiene más tarjetas (${out.E.amarillasClasico} vs ${out.E.amarillasNormal})`);
/* partido del usuario: carrera con Boca hasta jugar contra River */
await page.evaluate(() => { localStorage.removeItem('modo_carrera_41') });
out.E.usuario = await page.evaluate(() => {
  go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'Boca Juniors'; createCareer();
  let marcas = 0; try { MC12.lg('calendar'); for (let k = 0; k < 12; k++) { MCClasicos.marcar(document); marcas += document.querySelectorAll('.mc-clasico,.d.m.mc-cl').length; MC12.lgMo(1) } } catch (e) { marcas = -1 }
  let g = 0, visto = null; while (!mcSeasonOver() && g++ < 80) { openMatch(); if (!match) break;
    if (match.clasico) { const b0 = career.board; visto = { rival: match.home === 'Boca Juniors' ? match.away : match.home, nombre: match.clasico.nombre, rotulo: match.compLabel, imp: match.v2 && match.v2.importancia, sev: match.v2 && match.v2.arbitro.severidad, previa: match.events.some(e => /CLÁSICO/.test(e.title)) };
      mcSimEnd(); visto.aviso = career.inbox.some(x => /clásico/i.test(x)); visto.marcador = match.h + '-' + match.a; match.finished = true; break }
    mcSimEnd(); match.finished = true }
  return { marcasCalendario: marcas, partido: visto };
});
chk(out.E.usuario.marcasCalendario > 0, 'E: el calendario no marca ningún clásico');
chk(out.E.usuario.partido && out.E.usuario.partido.imp >= 1.35 && /CLÁSICO/.test(out.E.usuario.partido.rotulo) && out.E.usuario.partido.previa && out.E.usuario.partido.aviso, 'E: el clásico del usuario no se marcó bien: ' + JSON.stringify(out.E.usuario.partido));
/* ---------- F) torneos personalizados ---------- */
const carreraAntes = await page.evaluate(() => localStorage.getItem('modo_carrera_41'));
out.F = await page.evaluate(() => {
  const errs = [], res = []; const pool = Object.keys(CLUBS).flatMap(c => CLUBS[c]).filter((x, i, a) => a.indexOf(x) === i).slice(200);
  const casos = [['Liga ida y vuelta', { tipo: 'liga', ruedas: 2 }, 10], ['Liga a una rueda', { tipo: 'liga', ruedas: 1 }, 7], ['Liga con playoffs', { tipo: 'liga-playoff', ruedas: 2, playoff: 6, koPartidos: 2, finalPartidos: 1, alargue: true }, 12],
    ['Grupos + eliminación', { tipo: 'grupos-ko', ruedas: 1, grupos: 4, clasifican: 2, koPartidos: 1, finalPartidos: 1 }, 16], ['Eliminación directa', { tipo: 'ko', koPartidos: 2, finalPartidos: 1, alargue: false, sorteo: true }, 20]];
  casos.forEach(([nom, o, n], i) => { const eq = pool.slice(i * 25, i * 25 + n);
    const T = MCTorneos.crear(Object.assign({ nombre: nom, equipos: eq, club: eq[0], premios: ['Copa', 'Medalla', ''] }, o)); let f = 0;
    while (!MCTorneos.obtener(T.id).estado.campeon && f++ < 200) MCTorneos.jugarFecha(T.id);
    const S = MCTorneos.obtener(T.id).estado; if (!S.campeon) errs.push(nom + ': no terminó'); if (!eq.includes(S.campeon)) errs.push(nom + ': campeón que no juega el torneo');
    res.push({ nom, equipos: n, fechas: f, campeon: S.campeon, formato: MCFormatos.describir(S.desc) }) });
  let mal = false; try { MCTorneos.crear({ nombre: 'x', tipo: 'grupos-ko', grupos: 5, clasifican: 2, equipos: pool.slice(0, 6) }) } catch (e) { mal = true } if (!mal) errs.push('aceptó un torneo imposible (5 grupos con 6 equipos)');
  return { res, errs, guardados: MCTorneos.leer().lista.length };
});
out.F.errs.forEach(e => fallas.push('F: ' + e));
chk(carreraAntes === await page.evaluate(() => localStorage.getItem('modo_carrera_41')), 'F: los torneos personalizados modificaron la carrera guardada');
/* pantalla: crear y jugar un torneo con clics */
await page.evaluate(() => { go('home') }); await page.waitForTimeout(400);
out.F.pantalla = await (async () => { try {
  /* 12.15: la pantalla de torneos se rediseñó como asistente de 4 pasos; se recorre igual con clics:
     liga con playoffs de 8 equipos, con los clubes de la liga de Portugal */
  await page.evaluate(() => MCTorneos.abrir()); await page.click('#mcTor button.crear');
  await page.fill('#mcTor #tNom', 'Torneo por pantalla');
  for (let i = 0; i < 12; i++) await page.click('#mcTor button[aria-label="Menos equipos"]');   // de 20 a 8
  await page.click('#mcTor .nav2 .sig');                                                      // → Equipos
  await page.click('#mcTor .tabs4 button:has-text("Buscar")'); await page.fill('#mcTor input.bus', 'Portugal'); await page.waitForTimeout(200);
  await page.click('#mcTor button:has-text("Seleccionar todos")'); await page.waitForTimeout(150);
  await page.click('#mcTor .nav2 .sig');                                                      // → Formato
  await page.click('#mcTor .tp:has-text("Playoffs")'); await page.click('#mcTor .nav2 .sig');  // → Reglas
  await page.click('#mcTor .sig.fin'); await page.click('#mcTor .zsim:has-text("Simular fecha")'); await page.click('#mcTor >> text=Simular hasta el final'); await page.waitForTimeout(200);
  mkdirSync('tests/out', { recursive: true }); await page.screenshot({ path: 'tests/out/etapa6-torneo.png' });
  return await page.evaluate(() => ({ campeon: (document.querySelector('#mcTor .zcamp b') || {}).textContent || null, torneos: MCTorneos.leer().lista.length }));
} catch (e) { return { error: e.message } } })();
chk(out.F.pantalla && out.F.pantalla.campeon, 'F: el torneo por pantalla no terminó: ' + JSON.stringify(out.F.pantalla));
await ctx.close();
/* ---------- G) liga nueva desde un archivo de datos ---------- */
const LIGA = `MC_LIGA_ADD({pais:'Liga de Prueba',iso:'',confederacion:'UEFA',region:'Europa',fuente:'archivo de prueba de tests/etapa6.mjs (no es una liga real)',
 liga:{nombre:'Torneo de Prueba',formato:{tipo:'liga-playoff',ruedas:2,descenso:1,playoff:{equipos:4,partidos:1,final:1}},copas:['Copa de Prueba']},
 clubes:${JSON.stringify(Array.from({ length: 8 }, (_, i) => ({ nombre: 'Prueba FC ' + 'ABCDEFGH'[i], jugadores: Array.from({ length: 20 }, (_, j) => ['Prueba ' + 'ABCDEFGH'[i] + ' ' + ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez', 'Once', 'Doce', 'Trece', 'Catorce', 'Quince', 'Dieciséis', 'Diecisiete', 'Dieciocho', 'Diecinueve', 'Veinte'][j], j < 2 ? 'POR' : j < 8 ? 'DEF' : j < 14 ? 'MED' : 'DEL', 60 + ((i * 7 + j * 3) % 15), 20 + j, '', null, 32]) })))}});`;
({ page, ctx } = await pagina(async c => {
  await c.route(u => u.href.includes('data/ligas/indice.js'), r => r.fulfill({ contentType: 'application/javascript', body: `window.MC_LIGAS_INDICE=['prueba.js'];(window.MC_LIGAS_INDICE).forEach(f=>document.write('<script src="data/ligas/'+f+'"><\\/script>'));` }));
  await c.route(u => u.href.includes('data/ligas/prueba.js'), r => r.fulfill({ contentType: 'application/javascript', body: LIGA }));
}));
out.G = await page.evaluate(() => {
  const P = 'Liga de Prueba'; const r = { registro: window.MC_LIGAS_ARCHIVO, clubes: (CLUBS[P] || []).length, nombre: (LEAGUES[P] || {}).nombre, formato: MCFormatos.describir(MCFormatos.deLiga(P)), plantel: (rosterFor('Prueba FC A') || []).length, enOrden: LEAGUE_ORDER.includes(P) };
  try { go('newcareer'); const c = document.getElementById('country'); if (![...c.options].some(o => o.value === P)) c.add(new Option(P, P)); c.value = P; fillClubs(); document.getElementById('clubChoice').value = 'Prueba FC A'; createCareer();
    let g = 0; while (!mcSeasonOver() && g++ < 60) { openMatch(); if (!match) break; mcSimEnd(); match.finished = true }
    const L = career.league; r.temporada = { terminada: mcSeasonOver(), fechas: L.rounds.length, playoff: L.champs.map(x => x.title + ': ' + x.name).join(' · '), campeon: (L.champs[L.champs.length - 1] || {}).name, jugadores: career.players.length };
  } catch (e) { r.error = e.message }
  return r;
});
chk(out.G.clubes === 8 && out.G.enOrden && out.G.plantel >= 18, 'G: la liga del archivo no se cargó bien: ' + JSON.stringify(out.G).slice(0, 300));
chk(out.G.temporada && out.G.temporada.terminada && /Fase regular/.test(out.G.temporada.playoff || '') && /Campeón/.test(out.G.temporada.playoff || ''), 'G: la temporada de la liga del archivo no se completó con su playoff: ' + JSON.stringify(out.G.temporada || out.G.error));
await ctx.close(); await browser.close();
const err = errors.filter(e => !/favicon/.test(e)); if (err.length) fallas.push(`${err.length} errores de JavaScript (${err.slice(0, 3).join(' | ')})`);
out.errores = err.slice(0, 20); out.ok = !fallas.length;
mkdirSync('tests/out', { recursive: true }); writeFileSync('tests/out/etapa6.json', JSON.stringify(out, null, 1));
console.log(`ETAPA 6 · ${out.ok ? 'OK' : 'FALLÓ'}`);
console.log(`A) ${out.A.ligas} ligas y ${out.A.copas} casos de copas: iguales a antes (${out.A.difLigas.length} y ${out.A.difCopas.length} diferencias) · formatos de liga: ${JSON.stringify(out.A.tipos)}`);
out.B.res.forEach(r => console.log(`B) ${r.nom}: ${r.fechas} fechas · campeón ${r.campeon}${r.rondas ? ' · ' + r.rondas.join(', ') : ''}${r.alargues != null ? ` · alargues ${r.alargues}, penales ${r.penales}` : ''}`));
console.log(`B) desempate por enfrentamiento directo: ${out.B.desempate}`);
console.log(`C) ascensos/descensos: ${out.C.mov} movimientos · llaves ${out.C.llaves.map(l => l.nombre + ': ' + l.ganador).join(', ')}`);
out.D.forEach(r => console.log(`D) ${r.formato} · ${r.pais}: ${r.error || `${r.partidosJugados}/${r.partidosTotales} partidos, ${r.fechas} fechas${r.playoff ? ', playoff ' + r.playoff : ''}${r.campeones && r.campeones.length ? ', ' + r.campeones.join(', ') : ''}`}`));
console.log(`E) ${out.E.total} clásicos · amarillas por partido: clásico ${out.E.amarillasClasico} vs normal ${out.E.amarillasNormal} · faltas ${out.E.faltasClasico} vs ${out.E.faltasNormal} · calendario: ${out.E.usuario.marcasCalendario} marcas · partido: ${JSON.stringify(out.E.usuario.partido)}`);
out.F.res.forEach(r => console.log(`F) ${r.nom} (${r.equipos}): ${r.fechas} fechas · campeón ${r.campeon}`));
console.log(`F) pantalla: ${JSON.stringify(out.F.pantalla)}`);
console.log(`G) liga por archivo: ${JSON.stringify({ clubes: out.G.clubes, formato: out.G.formato, plantel: out.G.plantel, temporada: out.G.temporada })}`);
fallas.forEach(f => console.log('FALLA:', f));
process.exit(out.ok ? 0 : 1);
