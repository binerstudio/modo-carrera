/* MODO CARRERA · INTEGRACIÓN (datos mundo + etapa 6)
   A) Divisiones con el motor de formatos: para cada país con divisiones de ascenso y para 6 temporadas, la resolución
      nueva (js/competiciones/formatos.js → aplicarRegla) da EXACTAMENTE lo mismo que la anterior (12.11): mismos
      movimientos, misma pertenencia y mismas llaves. También en modo "vista previa" (resumen del cierre).
   B) Catálogo: todas las divisiones aparecen como formato "liga" válido, con su ascenso/descenso, y todas las reglas
      de los datos se convierten al formato de la etapa 6 sin perder playoffs ni cupos.
   C) Torneos personalizados con clubes de las divisiones de ascenso (de todos los continentes), uno de cada formato,
      de principio a fin, sin tocar la carrera guardada; y el buscador del torneo encuentra clubes de ascenso.
   D) Arquero de emergencia: si un club de la IA tiene todos los arqueros lesionados y 11 sanos, ataja uno de campo
      sano (no un lesionado); si no le alcanzan los sanos, recién ahí juega el lesionado de baja más corta.
   Uso: node tests/integracion.mjs <url>                                                                    */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const errors = [], fallas = [], out = {};
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const page = await ctx.newPage();
await page.addInitScript(`(()=>{let s=4242>>>0;Math.random=function(){s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}})();`);
await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
page.on('dialog', d => d.accept());
await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1200);
await page.evaluate(() => window.MC_DIVR && MC_DIVR.listo && MC_DIVR.listo());
await page.evaluate(() => { window.__crear = function (K, club) { go('newcareer'); const c = document.getElementById('country'); if (![...c.options].some(o => o.value === K)) c.add(new Option(K, K)); c.value = K; fillClubs();
  document.getElementById('clubChoice').value = club; document.getElementById('manager').value = 'Prueba integración'; window.MC_IA_NUEVAS = 'v2'; createCareer(); return career } });

/* ---------- A) equivalencia de la resolución de ascensos ---------- */
out.A = await page.evaluate(() => {
  const R = MC_DIVR, K = 'Inglaterra · EFL Championship'; __crear(K, CLUBS[K][3]);
  const paises = Object.keys(R.paises).filter(p => (MC_DIVS.reglas || []).some(r => r.pais === p));
  let casos = 0, movs = 0, llaves = 0, liguillas = 0; const dif = [];
  for (let s = career.season; s < career.season + 6; s++) for (const p of paises) for (const preview of [false, true]) {
    if (preview && p !== R.paisDe(career.country)) continue;
    const a = R.resolverPais(p, career, s, career.league, { preview }), b = R.resolverPaisLegacy(p, career, s, career.league, { preview });
    casos++; movs += a.mov.length; llaves += a.llaves.length; liguillas += a.llaves.filter(x => x.tipo === 'liguilla').length;
    if (JSON.stringify(a) !== JSON.stringify(b) && dif.length < 5) dif.push(`${p} ${s}${preview ? ' (vista previa)' : ''}`);
  }
  return { paises: paises.length, casos, movs, llaves, liguillas, dif };
});
if (out.A.dif.length) fallas.push('A: la resolución nueva no coincide con la anterior en ' + out.A.dif.join(', '));
if (!(out.A.paises > 50 && out.A.movs > 1000 && out.A.llaves > 100 && out.A.liguillas > 0)) fallas.push('A: muy pocos casos comparados ' + JSON.stringify(out.A));

/* ---------- B) catálogo y conversión de reglas ---------- */
out.B = await page.evaluate(() => {
  const F = MCFormatos, R = MC_DIVR, cat = F.catalogo(); const malas = [], sinAsc = [], sinReglaEnDatos = [];
  let divs = 0; for (const k in R.byKey) { divs++; const d = cat.ligas[k]; if (!d || d.origen !== 'division' || F.validar(d, (CLUBS[k] || []).length).length) malas.push(k);
    const dv = R.byKey[k]; if (dv.lv > 1 && !d.ascenso && (MC_DIVS.reglas || []).some(r => r.inf.includes(dv.c))) sinAsc.push(k); if (dv.lv > 1 && !d.ascenso) sinReglaEnDatos.push(k) }
  const raw = MC_DIVS.reglas || []; let perdidas = 0;
  raw.forEach((r, i) => { const n = cat.reglas[i]; if (!n || n.playoffs.length !== (r.po || []).length || n.bajan !== (r.bajan || 0) || (r.liguilla && !n.faseAscenso) || n.playoffs.some((p, j) => p.cruces.join() !== r.po[j].s.join())) perdidas++ });
  /* motor autónomo con fase de ascenso y "mejor tercero" (formato de los datos, sin el juego) */
  const T = { A1: ['a1', 'a2', 'a3', 'a4'], B1: ['b1', 'b2', 'b3', 'b4'], B2: ['c1', 'c2', 'c3', 'c4'] };
  const r1 = F.ascensos(T, [{ sup: ['A1'], inf: ['B1', 'B2'], bajan: 2, suben: 1, po: [] }], { semilla: 'x' });
  const okMov = r1.mov.length === 4 && r1.nuevas.A1.includes('b1') && r1.nuevas.A1.includes('c1') && !r1.nuevas.A1.includes('a4');
  return { divisiones: divs, malas: malas.slice(0, 5), nMalas: malas.length, sinAsc: sinAsc.slice(0, 5), nSinAsc: sinAsc.length, reglas: raw.length, perdidas, okMov, sinReglaEnDatos };
});
if (out.B.nMalas) fallas.push('B: divisiones sin formato válido: ' + out.B.malas.join(', '));
if (out.B.nSinAsc) fallas.push('B: divisiones de abajo sin regla de ascenso en el catálogo: ' + out.B.sinAsc.join(', '));
if (out.B.perdidas) fallas.push(`B: ${out.B.perdidas} reglas perdieron datos al convertirse`);
if (!out.B.okMov) fallas.push('B: el motor autónomo de ascensos dio un resultado incorrecto');

/* ---------- C) torneos personalizados con clubes de ascenso ---------- */
out.C = await page.evaluate(async () => {
  await MCTorneos.listo(); try { save() } catch (e) {}
  const antes = localStorage.getItem('modo_carrera_41');
  const R = MC_DIVR, codes = ['ENG3', 'ARG2A', 'JPN2', 'PER2', 'POL2', 'TUN2A', 'BRA3', 'ESP2'];
  const pool = []; codes.forEach(c => { const k = R.code2key[c]; (CLUBS[k] || []).slice(0, 4).forEach(n => pool.push(n)) });
  const fmts = [{ tipo: 'liga', n: 8, ruedas: 2 }, { tipo: 'liga-playoff', n: 8, ruedas: 1, playoff: 4 }, { tipo: 'grupos-ko', n: 16, grupos: 4, clasifican: 2, koPartidos: 2, finalPartidos: 1 }, { tipo: 'ko', n: 16, koPartidos: 1, finalPartidos: 1, alargue: true }];
  const res = fmts.map((f, i) => { const eq = pool.filter((_, j) => (j + i) % 2 === 0 || f.n > 8).slice(0, f.n);
    try { const T = MCTorneos.crear(Object.assign({ nombre: 'Ascenso ' + f.tipo, equipos: eq, premios: ['Copa'] }, f)); MCTorneos.simularTodo(T.id); const U = MCTorneos.obtener(T.id);
      return { tipo: f.tipo, equipos: eq.length, campeon: U.estado.campeon || null, ok: !!U.estado.campeon && eq.includes(U.estado.campeon) } } catch (e) { return { tipo: f.tipo, error: e.message } } });
  const despues = localStorage.getItem('modo_carrera_41');
  MCTorneos.abrir(); await new Promise(r => setTimeout(r, 300)); document.querySelector('#mcTor') && MCTorneos._nuevo && MCTorneos._nuevo();
  const club = (CLUBS[R.code2key.JPN2] || [])[2] || '';
  let encontrado = false; try { MCTorneos._q(club); encontrado = !!document.querySelector('#mcTor') && document.querySelector('#mcTor').textContent.includes(club) } catch (e) {}
  MCTorneos.cerrar(); res.forEach(x => { }); MCTorneos.leer().lista.filter(t => /^Ascenso /.test(t.nombre)).forEach(t => MCTorneos.borrar(t.id));
  return { res, carreraIntacta: antes === despues, pool: pool.length, buscador: { club, encontrado } };
});
out.C.res.forEach(r => { if (!r.ok) fallas.push(`C: torneo ${r.tipo} con clubes de ascenso no terminó bien (${r.error || 'sin campeón'})`) });
if (!out.C.carreraIntacta) fallas.push('C: el torneo personalizado modificó la carrera guardada');
if (out.C.pool < 32) fallas.push('C: no se cargaron los clubes de ascenso (' + out.C.pool + ')');
if (!out.C.buscador.encontrado) fallas.push('C: el buscador del torneo no encuentra el club de ascenso ' + out.C.buscador.club);

/* ---------- D) arquero de emergencia ---------- */
out.D = await page.evaluate(() => {
  const fold = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const L = career.league; const club = L.teams.find(t => t !== career.club && rosterFor(t).length >= 18); const rows = rosterFor(club);
  const w = mcWorld(); w.estIA = { s: career.season, t: 3, c: {} };
  const gks = rows.filter(r => r[1] === 'POR'); w.estIA.c[club] = {}; gks.forEach(r => { w.estIA.c[club][fold(r[0])] = [80, 4, 3] });
  const st = mcIAEstado(club), xi = mcIAPlantel(club, rosterFor(club)).slice(0, 11);
  const r1 = { club, arqueros: gks.length, lesEnOnce: xi.filter(r => (st[fold(r[0])] || {}).l > 0).length, por: xi.filter(r => r[1] === 'POR').length, emergencia: xi.filter(r => r.emergencia).map(r => r[0]),
    original: (rosterFor(club).find(r => xi.some(x => x.emergencia && x[0] === r[0])) || [])[1] };
  /* un partido de la IA con el arquero de emergencia (motor v2) */
  const otro = L.teams.find(t => t !== career.club && t !== club); let sim = null; try { sim = mcSimV2(club, otro) } catch (e) { sim = 'error ' + e.message }
  /* sin sanos suficientes: todos lesionados menos 9 → juegan los 9 sanos + los de baja más corta */
  w.estIA.c[club] = {}; rows.slice(9).forEach((r, i) => { w.estIA.c[club][fold(r[0])] = [80, 2 + (i % 5), 3] });
  const st2 = mcIAEstado(club), xi2 = mcIAPlantel(club, rosterFor(club)).slice(0, 11);
  const r2 = { sanos: rows.length - Object.keys(st2).filter(k => st2[k].l > 0).length, lesEnOnce: xi2.filter(r => (st2[fold(r[0])] || {}).l > 0).length, por: xi2.filter(r => r[1] === 'POR').length, once: xi2.length };
  w.estIA = { s: career.season, t: 0, c: {} };
  return { r1, sim: Array.isArray(sim) ? sim : String(sim), r2 };
});
const D = out.D;
if (D.r1.lesEnOnce) fallas.push(`D: con 11 sanos jugó un arquero lesionado (${D.r1.club})`);
if (D.r1.por !== 1 || D.r1.emergencia.length !== 1 || D.r1.original === 'POR') fallas.push('D: no se armó el arquero de emergencia ' + JSON.stringify(D.r1));
if (!Array.isArray(D.sim)) fallas.push('D: el partido de la IA con arquero de emergencia falló: ' + D.sim);
if (D.r2.once !== 11 || D.r2.por < 1 || D.r2.lesEnOnce !== 11 - D.r2.sanos) fallas.push('D: sin sanos suficientes no completó el once con los de baja más corta ' + JSON.stringify(D.r2));

await browser.close();
if (errors.length) fallas.push(`${errors.length} errores de JavaScript: ${errors.slice(0, 3).join(' | ')}`);
out.fallas = fallas; out.ok = !fallas.length;
mkdirSync('tests/out', { recursive: true }); writeFileSync('tests/out/integracion.json', JSON.stringify(out, null, 1));
console.log(`INTEGRACIÓN · ${out.ok ? 'OK' : 'FALLÓ'}`);
console.log(`A) ascensos con el motor de formatos: ${out.A.paises} países × 6 temporadas = ${out.A.casos} casos, ${out.A.movs} movimientos, ${out.A.llaves} llaves (${out.A.liguillas} fases de ascenso) · diferencias con la versión anterior: ${out.A.dif.length}`);
console.log(`B) catálogo: ${out.B.divisiones} divisiones con formato válido (${out.B.nMalas} malas, ${out.B.nSinAsc} sin ascenso) · ${out.B.reglas} reglas convertidas (${out.B.perdidas} con datos perdidos) · sin ascensos en los datos (a propósito): ${out.B.sinReglaEnDatos.join(', ') || 'ninguna'} · motor autónomo ${out.B.okMov ? 'OK' : 'MAL'}`);
console.log(`C) torneos con clubes de ascenso: ${out.C.res.map(r => `${r.tipo} ${r.equipos} equipos → ${r.campeon || r.error}`).join(' · ')} · carrera intacta ${out.C.carreraIntacta} · buscador encuentra "${out.C.buscador.club}": ${out.C.buscador.encontrado}`);
console.log(`D) arquero de emergencia en ${D.r1.club}: ${D.r1.arqueros} arqueros lesionados → ataja ${D.r1.emergencia.join(', ')} (${D.r1.original}) · lesionados en el once ${D.r1.lesEnOnce} · partido v2 ${JSON.stringify(D.sim)} · con ${D.r2.sanos} sanos: ${D.r2.lesEnOnce} lesionados completan el once`);
fallas.forEach(f => console.log('FALLA:', f));
process.exit(out.ok ? 0 : 1);
