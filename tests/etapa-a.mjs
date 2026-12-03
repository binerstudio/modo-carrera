/* MODO CARRERA · ETAPA A del rediseño de la carrera (errores graves y equilibrio) · prueba en el navegador
   1) Valor de mercado: sube y baja en 5 temporadas simuladas (y se mueve con el GRL, la edad y el contrato).
      Migración: una carrera guardada antes de la etapa se abre sin perder nada y queda migrada.
   2) Entrenamiento: nadie llega a 99 ni pasa su potencial entrenando; límite de 3 entrenamientos y 3 recuperaciones por
      fecha (contadores visibles que se renuevan); los botones ya no están en la ficha; especial con video o gemas.
   3) Sorteos: calendarios distintos en 3 carreras nuevas (y en la temporada siguiente) con local y visitante alternados;
      fase liga (Champions), grupos (Libertadores) y copa nacional respetan las reglas; animación del sorteo.
   4) Escudos: ningún club de las 5 grandes ligas sin escudo real; el genérico es un escudo (no un cuadrado con letras).
   5) Tácticas: las camisetas del campo táctico son las del club del usuario.
   6) Tablas: Champions y Libertadores muestran sus tablas y el cuadro; la tabla de liga marca las zonas.
   7) Presupuesto inicial coherente según el club, su liga y la dificultad.
   8) Partido: no se puede salir mientras se juega; panel de Tácticas/Cambios sin salir; sin barras de navegación.
   Uso: node tests/etapa-a.mjs [url] [temporadas]                                                                       */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const URL = process.argv[2] || 'http://localhost:8080/index.html', TEMPORADAS = +(process.argv[3] || 5);
const errors = [], res = {}, ok = {};
const browser = await chromium.launch();
async function pagina(vp) {
  const ctx = await browser.newContext({ viewport: vp || { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED/.test(m.text())) errors.push('console: ' + m.text()); });
  page.on('dialog', d => d.accept());
  await page.addInitScript(() => { window.MC_VIDEO_MS = 0; window.MC_SORTEO_MS = 0; });
  await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1500);
  return { ctx, page };
}
const nueva = (page, pais, club, dif) => page.evaluate(({ pais, club, dif }) => {
  go('newcareer'); const c = document.getElementById('country'); if (![...c.options].some(o => o.value === pais)) c.add(new Option(pais, pais)); c.value = pais; fillClubs();
  document.getElementById('clubChoice').value = club; document.getElementById('manager').value = 'Prueba etapa A';
  if (dif) { const d = document.getElementById('difficulty'); if (d) d.value = dif; }
  window.MC_IA_NUEVAS = 'v2'; createCareer(); return { club: career.club, id: career.id, budget: career.budget, difficulty: career.difficulty };
}, { pais, club, dif });
const t0 = Date.now();
const { page } = await pagina();

/* ---------------- 7) presupuesto inicial ---------------- */
{
  const P = [];
  for (const [pais, club, dif] of [['España', 'Real Madrid'], ['España', 'Málaga'], ['Inglaterra', 'Arsenal'], ['Argentina', 'River Plate'], ['Argentina', 'Platense'], ['Brasil', 'Flamengo'], ['España', 'Real Madrid', 'Experto']]) {
    const r = await nueva(page, pais, club, dif); await page.evaluate(() => { try { MCSorteoVer.cerrar() } catch (e) { } });
    const grl = await page.evaluate(c => +mcTeamGRL(c).toFixed(1), club);
    P.push({ club, pais, dificultad: r.difficulty, grl, presupuesto: r.budget });
  }
  res.presupuesto = P;
  const b = n => P.find(x => x.club === n && x.dificultad !== 'Experto').presupuesto;
  const exp = P.find(x => x.dificultad === 'Experto');
  ok.presupuesto = b('Real Madrid') > b('Málaga') && b('River Plate') > b('Platense') && b('Arsenal') > b('River Plate') && b('Flamengo') > b('Platense') &&
    (exp.dificultad === 'Normal' || exp.presupuesto < b('Real Madrid')) && P.every(x => x.presupuesto > 0 && x.presupuesto < 400);
}

/* ---------------- 3) sorteos: calendarios de liga ---------------- */
{
  const cal = [];
  for (let i = 0; i < 3; i++) {
    await nueva(page, 'España', 'Real Madrid'); await page.waitForTimeout(150);
    cal.push(await page.evaluate(() => {
      const L = career.league, u = L.teams.indexOf(career.club), seq = [];
      L.rounds.forEach(d => d.forEach(f => { if (f[0] === u || f[1] === u) seq.push((f[0] === u ? 'L ' : 'V ') + L.teams[f[0] === u ? f[1] : f[0]]) }));
      /* local/visitante: nunca 3 seguidos iguales para ningún club; cada cruce una vez de local y otra de visitante */
      let malAlt = 0, malIdaVuelta = 0;
      L.teams.forEach((t, i) => { const s = []; L.rounds.forEach(d => d.forEach(f => { if (f[0] === i) s.push('L'); if (f[1] === i) s.push('V') })); if (/LLL|VVV/.test(s.join(''))) malAlt++; });
      const par = new Map(); L.rounds.forEach(d => d.forEach(f => { const k = f[0] + '>' + f[1]; par.set(k, (par.get(k) || 0) + 1) }));
      L.teams.forEach((_, a) => L.teams.forEach((_, b) => { if (a !== b && par.get(a + '>' + b) !== 1) malIdaVuelta++ }));
      return { seq: seq.join(','), primeras: seq.slice(0, 5), fechas: L.rounds.length, malAlt, malIdaVuelta };
    }));
    await page.evaluate(() => { try { MCSorteoVer.cerrar() } catch (e) { } });
  }
  res.calendarios = cal.map(c => ({ primeras5: c.primeras, fechas: c.fechas, clubesConTresSeguidosIguales: c.malAlt, crucesMal: c.malIdaVuelta }));
  ok.calendarios = new Set(cal.map(c => c.seq)).size === 3 && cal.every(c => c.malAlt === 0 && c.malIdaVuelta === 0);
}

/* ---------------- 3) sorteos con reglas ---------------- */
{
  await nueva(page, 'España', 'Real Madrid'); await page.waitForTimeout(400);
  /* animación: aparece en el resumen al crear la carrera y se puede saltar */
  res.animacion = await page.evaluate(async () => {
    const ov = document.getElementById('eaSorteo'), visible = !!(ov && ov.classList.contains('on'));
    const titulo = ov ? ov.querySelector('.es-h b')?.textContent : null;
    ov?.querySelector('.es-skip')?.click(); await new Promise(r => setTimeout(r, 50));
    const listos = ov ? ov.querySelectorAll('.slot.in').length : 0;
    while (MCSorteoVer.abierto()) { ov.querySelector('.es-next').click(); await new Promise(r => setTimeout(r, 30)); }
    return { visible, titulo, ubicadosAlSaltar: listos, cerrado: !MCSorteoVer.abierto() };
  });
  ok.animacion = res.animacion.visible && res.animacion.cerrado;
  res.sorteoChampions = await page.evaluate(() => {
    const k = mcEnsureComps().list.find(x => x.id === 'ucl'), st = k.stages[0], pais = t => mcCountryOf(t);
    const bombo = new Map(); k.sorteo.bombos.forEach((b, i) => b.forEach(t => bombo.set(t, i)));
    const malos = [];
    for (const t of k.teams) {
      const m = st.fx.filter(f => f.h === t || f.a === t), riv = m.map(f => f.h === t ? f.a : f.h);
      if (m.length !== 8) malos.push(t + ': ' + m.length + ' partidos');
      if (new Set(riv).size !== riv.length) malos.push(t + ': rival repetido');
      if (riv.some(r => pais(r) === pais(t))) malos.push(t + ': rival de su país');
      for (let b = 0; b < 4; b++) { const h = m.filter(f => f.h === t && bombo.get(f.a) === b).length, a = m.filter(f => f.a === t && bombo.get(f.h) === b).length; if (h !== 1 || a !== 1) malos.push(t + ': bombo ' + (b + 1) + ' ' + h + 'L/' + a + 'V') }
      const porPais = {}; riv.forEach(r => porPais[pais(r)] = (porPais[pais(r)] || 0) + 1); if (Object.values(porPais).some(v => v > 2)) malos.push(t + ': más de 2 rivales de un país');
    }
    for (let md = 0; md < st.mds; md++) { const ts = st.fx.filter(f => f.md === md).flatMap(f => [f.h, f.a]); if (ts.length !== k.teams.length || new Set(ts).size !== ts.length) malos.push('fecha ' + (md + 1) + ' mal armada') }
    const bomboUno = k.sorteo.bombos[0].map(t => [t, +mcTeamGRL(t).toFixed(1)]), resto = Math.max(...k.sorteo.bombos[3].map(t => mcTeamGRL(t)));
    return { equipos: k.teams.length, partidos: st.fx.length, malos: malos.slice(0, 10), totalMalos: malos.length, bombo1: bomboUno.map(x => x[0]), bombo1MasFuerteQueBombo4: bomboUno.every(x => x[1] >= resto) };
  });
  ok.sorteoChampions = res.sorteoChampions.totalMalos === 0 && res.sorteoChampions.partidos === 144 && res.sorteoChampions.bombo1MasFuerteQueBombo4;
  res.sorteoCopa = await page.evaluate(() => {
    const k = mcEnsureComps().list.find(x => x.kind === 'cup'), st = k.stages[0], cab = new Set(k.sorteo.bombos[0]);
    const pre = !!st.direct; let entreCabezas = 0, grandeLocal = 0;
    st.ties.forEach(t => { if (!pre && cab.has(t.a) && cab.has(t.b)) entreCabezas++; if (mcTeamGRL(t.a) > mcTeamGRL(t.b) + 0.01) grandeLocal++ });
    return { nombre: k.name, equipos: k.teams.length, rondaPrevia: pre, cruces: st.ties.length, entreCabezas, cabezaDeSerieLocal: grandeLocal, directos: (st.direct || []).length };
  });
  ok.sorteoCopa = res.sorteoCopa.entreCabezas === 0 && res.sorteoCopa.cabezaDeSerieLocal === 0;
  await page.evaluate(() => { try { MCSorteoVer.cerrar() } catch (e) { } });
  await nueva(page, 'Argentina', 'River Plate'); await page.evaluate(() => { try { MCSorteoVer.cerrar() } catch (e) { } });
  res.sorteoGrupos = await page.evaluate(() => {
    const out = {};
    for (const id of ['lib', 'sud']) {
      const k = mcEnsureComps().list.find(x => x.id === id), st = k.stages[0], b1 = new Set(k.sorteo.bombos[0]);
      const mismoPais = st.groups.filter(g => new Set(g.map(t => mcCountryOf(t))).size !== g.length).length;
      out[id] = { grupos: st.groups.length, cabezasPorGrupo: st.groups.map(g => g.filter(t => b1.has(t)).length).join(''), gruposConDosDelMismoPais: mismoPais, partidos: st.fx.length };
    }
    /* cruces después de la fase de grupos (sorteo de octavos): primero contra segundo de otro grupo y de otro país */
    const pr = ['A1', 'B1', 'C1', 'D1', 'E1', 'F1', 'G1', 'H1'], sg = ['A2', 'B2', 'C2', 'D2', 'E2', 'F2', 'G2', 'H2'];
    let mal = 0; for (let s = 0; s < 30; s++) { const c = MCSorteo.cruces(pr, sg, MCSorteo.rng(s + 1)); if (c.length !== 8 || c.some(([a, b]) => a[0] === b[0]) || new Set(c.map(x => x[1])).size !== 8) mal++ }
    out.crucesOctavos = { sorteos: 30, mal };
    return out;
  });
  ok.sorteoGrupos = ['lib', 'sud'].every(id => res.sorteoGrupos[id].gruposConDosDelMismoPais === 0 && res.sorteoGrupos[id].cabezasPorGrupo === '1'.repeat(res.sorteoGrupos[id].grupos)) && res.sorteoGrupos.crucesOctavos.mal === 0;
}

/* ---------------- 6) tablas de Champions y Libertadores; zonas de la liga ---------------- */
{
  mkdirSync('tests/out', { recursive: true });
  await page.evaluate(() => { MC12.lg('cup'); MC12.cupSel('lib') }); await page.waitForTimeout(400);
  const lib = await page.evaluate(() => ({ titulo: document.querySelector('.cp2 h1')?.textContent, tablas: document.querySelectorAll('.ea-copa .ea-grs table').length, filas: document.querySelectorAll('.ea-copa .ea-grs table tr td.cl').length, cuadro: !!document.querySelector('.ea-copa .ea-cuadro'), sinFaseKO: /no tiene fase eliminatoria/.test(document.getElementById('league').innerText) }));
  await page.screenshot({ path: 'tests/out/etapa-a-libertadores.png', fullPage: true });
  await page.evaluate(() => MC12.lg('table')); await page.waitForTimeout(300);
  const zonasArg = await page.evaluate(() => [...new Set([...document.querySelectorAll('#league tr[class*=" z-"]')].map(tr => (tr.className.match(/ z-(\w+)/) || [])[1]))]);
  await nueva(page, 'España', 'Real Madrid'); await page.evaluate(() => { try { MCSorteoVer.cerrar() } catch (e) { } });
  await page.evaluate(() => { MC12.lg('cup'); MC12.cupSel('ucl') }); await page.waitForTimeout(400);
  const ucl = await page.evaluate(() => ({ titulo: document.querySelector('.cp2 h1')?.textContent, tablas: document.querySelectorAll('.ea-copa .ea-ct table').length, filas: document.querySelectorAll('.ea-copa .ea-ct table tr td.cl').length, zonas: [...new Set([...document.querySelectorAll('.ea-copa td.ps')].map(td => td.className.replace('ps', '').trim()))], cuadro: !!document.querySelector('.ea-copa .ea-cuadro'), sinFaseKO: /no tiene fase eliminatoria/.test(document.getElementById('league').innerText) }));
  await page.screenshot({ path: 'tests/out/etapa-a-champions.png', fullPage: true });
  await page.evaluate(() => MC12.lg('table')); await page.waitForTimeout(300);
  const zonasEsp = await page.evaluate(() => ({ zonas: [...new Set([...document.querySelectorAll('#league tr[class*=" z-"]')].map(tr => (tr.className.match(/ z-(\w+)/) || [])[1]))], referencias: document.querySelector('#league .rf')?.innerText.replace(/\s*\n\s*/g, ' · '), cabecera: document.querySelector('#league .hdr .clb')?.innerText.replace(/\s*\n\s*/g, ' · '), nombreLiga: String(MC12.lgName(career.country)) }));
  await page.screenshot({ path: 'tests/out/etapa-a-tabla-liga.png', fullPage: true });
  res.tablas = { champions: ucl, libertadores: lib, zonasArgentina: zonasArg, ligaEspaña: zonasEsp };
  ok.tablas = ucl.tablas === 1 && ucl.filas === 36 && ucl.cuadro && !ucl.sinFaseKO && lib.tablas === 8 && lib.filas === 32 && lib.cuadro && !lib.sinFaseKO &&
    ['ucl', 'uel', 'uecl', 'rel'].every(z => zonasEsp.zonas.includes(z)) && ['lib', 'sud'].every(z => zonasArg.includes(z)) && (zonasEsp.cabecera || '').includes(zonasEsp.nombreLiga);
}

/* ---------------- 5) camisetas del club en el campo táctico ---------------- */
{
  const cam = [];
  for (const [pais, club] of [['España', 'Real Madrid'], ['Argentina', 'Boca Juniors'], ['Italia', 'Inter']]) {
    await nueva(page, pais, club); await page.evaluate(() => { try { MCSorteoVer.cerrar() } catch (e) { } go('tactics') }); await page.waitForTimeout(250);
    cam.push(await page.evaluate(() => {
      const k = MCCamisetas.titular(career.club), svgs = document.querySelectorAll('#m12T .tk svg'), svg = svgs[1], arq = svgs[0];
      const fills = svg ? [...svg.querySelectorAll('path,rect')].map(e => (e.getAttribute('fill') || '').toLowerCase()) : [];
      return { club: career.club, kit: k.c1 + '/' + k.c2 + ' ' + k.d, arqueroDistinto: !!arq && arq.outerHTML.replace(/eak\d+/g, '') !== svg.outerHTML.replace(/eak\d+|>\d+</g, '').replace(/>\d+</g, ''), camisetaDelClub: !!svg && svg.classList.contains('ea-cam') && fills.includes(String(k.c1).toLowerCase()), bandaRiver: fills.includes('#d3212f') && !/d3212f/i.test(k.c1 + k.c2) };
    }));
    if (club === 'Boca Juniors') await page.screenshot({ path: 'tests/out/etapa-a-tacticas.png' });
  }
  res.camisetas = cam;
  ok.camisetas = cam.every(c => c.camisetaDelClub && !c.bandaRiver);
}

/* ---------------- 8) partido: no se sale; panel de tácticas y cambios; sin barras ---------------- */
{
  await nueva(page, 'España', 'Real Madrid'); await page.evaluate(() => { try { MCSorteoVer.cerrar() } catch (e) { } openMatch(); mcMainAction() }); await page.waitForTimeout(700);
  const enJuego = await page.evaluate(() => {
    const intentos = ['dashboard', 'squad', 'league', 'market', 'tactics', 'training'].map(id => { go(id); return [...document.querySelectorAll('.page.active')].map(p => p.id).join(',') });
    let navClick = 'sin botones'; const b = document.querySelector('.nav button[data-go]'); if (b) { b.click(); navClick = [...document.querySelectorAll('.page.active')].map(p => p.id).join(',') }
    const ev = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(ev);
    return { fase: match.phase, pantallas: intentos, clickBarra: navClick, avisoAlCerrar: ev.defaultPrevented, barraOculta: getComputedStyle(document.querySelector('.nav')).display === 'none', botonTacticas: !!document.querySelector('#eaMatchBar .ea-mt'), panelAbiertoAlPedirTacticas: MCPartidoPanel.abierto() };
  });
  await page.screenshot({ path: 'tests/out/etapa-a-partido.png' });
  const panel = await page.evaluate(() => {
    MCPartidoPanel.cerrar(); MCPartidoPanel.abrir(); const pausa = matchPaused, en = document.querySelector('#match.active') != null;
    MCPartidoPanel.set('formation', '3-4-3'); MCPartidoPanel.ins('pressing', 80);
    const subs = document.querySelector('#eaPanel .ea-sb') != null; MCPartidoPanel.cerrar();
    return { pausadoAlAbrir: pausa, sigueEnElPartido: en, formacion: career.formation, presion: career.pressing, botonCambios: subs, reanuda: !matchPaused };
  });
  const fin = await page.evaluate(async () => { MCPartidoPanel.simular(); await new Promise(r => setTimeout(r, 600)); const done = match.done; go('squad'); return { terminado: done, pantalla: [...document.querySelectorAll('.page.active')].map(p => p.id).join(','), barraVisible: getComputedStyle(document.querySelector('.nav')).display !== 'none', botonera: !!document.getElementById('eaMatchBar') } });
  res.partido = { enJuego, panel, despues: fin };
  ok.partido = enJuego.pantallas.every(p => p === 'match') && enJuego.clickBarra !== 'squad' && enJuego.avisoAlCerrar && enJuego.barraOculta && enJuego.botonTacticas &&
    panel.pausadoAlAbrir && panel.sigueEnElPartido && panel.formacion === '3-4-3' && panel.presion === 80 && panel.reanuda && fin.terminado && fin.pantalla === 'squad' && fin.barraVisible && !fin.botonera;
}

/* ---------------- 2) entrenamiento ---------------- */
{
  await nueva(page, 'Argentina', 'River Plate'); await page.evaluate(() => { try { MCSorteoVer.cerrar() } catch (e) { } });
  res.entrenamiento = await page.evaluate(async () => {
    const out = {};
    /* la ficha ya no tiene Entrenar ni Recuperar */
    MC12.openPlayer12 ? MC12.openPlayer12(0) : openPlayer(0); await new Promise(r => setTimeout(r, 100));
    const btns = [...document.querySelectorAll('#player button')].map(b => b.textContent.trim());
    out.fichaBotones = btns.filter(t => /entren|recuper/i.test(t));
    out.fichaSinBotonesViejos = !btns.some(t => /^(Entrenar|Recuperar)$/i.test(t));
    /* límite de 3 por fecha */
    career.round = 5; const e0 = MCEntreno.estado();
    const ent = career.players.map((p, i) => i).filter(i => !career.players[i].injury && career.players[i].rating < career.players[i].potential);
    const r = []; for (let k = 0; k < 4; k++) r.push(MCEntreno.entrenar(ent[k]).ok);
    career.players.slice(0, 4).forEach(p => p.fitness = 40);
    const rr = []; for (let k = 0; k < 4; k++) rr.push(MCEntreno.recuperar(k).ok);
    go('training'); await new Promise(r => setTimeout(r, 100));
    out.contadoresAgotados = { entrenar: document.getElementById('eaCntEnt')?.textContent, recuperar: document.getElementById('eaCntRec')?.textContent };
    out.entrenarCuatro = r; out.recuperarCuatro = rr;
    out.mismoJugadorDosVeces = MCEntreno.entrenar(ent[0]).ok; // ya usó los 3
    career.round = 6; go('training'); await new Promise(r => setTimeout(r, 50));
    out.contadoresNuevaFecha = { entrenar: document.getElementById('eaCntEnt')?.textContent, recuperar: document.getElementById('eaCntRec')?.textContent };
    out.tieneSeccionRecuperar = !!document.querySelector('.ea-tabs');
    /* recuperación especial: energía al 100% o lesión más corta (no curada) */
    const p0 = career.players[1]; p0.fitness = 55; p0.injury = null;
    out.especialEnergia = [MCEntreno.recuperarEspecial(1, 'gemas').ok, p0.fitness];
    const p1 = career.players[2]; p1.injury = 'Desgarro'; p1.injWeeks = 6;
    out.especialLesion = [MCEntreno.recuperarEspecial(2, 'video').ok, p1.injury, p1.injWeeks];
    out.videoRepetido = MCEntreno.recuperarEspecial(3, 'video').ok;
    p1.injury = null; p1.injWeeks = 0;
    /* nadie llega a 99 ni pasa su potencial: 400 fechas entrenando a 3 por fecha + especiales con gemas y video */
    const pot = new Map(career.players.map(p => [p.id, p.potential || p.rating]));
    const ini = new Map(career.players.map(p => [p.id, p.rating]));
    career.players[0].potential = 90; pot.set(career.players[0].id, 90);
    career.gemas = 100000; let pasados = 0, sesiones = 0, especiales = 0, maxR = 0;
    for (let f = 0; f < 400; f++) {
      career.round = 100 + f; career.players.forEach(p => { p.fitness = 100; p.injury = null; p.injWeeks = 0 });
      const orden = career.players.map((p, i) => i).sort(() => Math.random() - .5);
      for (const i of orden.slice(0, 6)) { if (MCEntreno.entrenar(i).ok) sesiones++; if (MCEntreno.entrenarEspecial(i, f % 2 ? 'gemas' : 'video').ok) especiales++ }
      career.players.forEach(p => { if (p.rating > pot.get(p.id)) pasados++; maxR = Math.max(maxR, p.rating) });
    }
    out.entrenarMasivo = { fechas: 400, sesiones, especiales, sesionesPorFechaMax: 3, jugadoresQuePasaronSuPotencial: pasados, grlMaximo: maxR, con99: career.players.filter(p => p.rating >= 99).length, potencialMaximo: Math.max(...pot.values()), llegaronAlPotencial: career.players.filter(p => p.rating === pot.get(p.id)).length, plantel: career.players.length };
    out.sesionesPromedioPorFecha = +(sesiones / 400).toFixed(2);
    /* mejora gradual: un juvenil con margen gana un poco por sesión, no un punto entero */
    const j = career.players.find(p => p.age <= 21) || career.players[0];
    out.mejoraPorSesion = { juvenil: MCEntreno.mejoraDe(career, { rating: 70, potential: 85, age: 19 }), veterano: MCEntreno.mejoraDe(career, { rating: 80, potential: 82, age: 32 }) };
    return out;
  });
  const E = res.entrenamiento;
  ok.entrenamiento = E.fichaSinBotonesViejos && E.entrenarCuatro.join() === 'true,true,true,false' && E.recuperarCuatro.join() === 'true,true,true,false' && E.mismoJugadorDosVeces === false &&
    E.contadoresAgotados.entrenar === '0/3' && E.contadoresAgotados.recuperar === '0/3' && E.contadoresNuevaFecha.entrenar === '3/3' && E.contadoresNuevaFecha.recuperar === '3/3' &&
    E.especialEnergia[0] && E.especialEnergia[1] === 100 && E.especialLesion[0] && E.especialLesion[1] && E.especialLesion[2] === 3 && E.videoRepetido === false &&
    E.entrenarMasivo.jugadoresQuePasaronSuPotencial === 0 && E.entrenarMasivo.con99 === 0 && E.sesionesPromedioPorFecha <= 3 &&
    E.mejoraPorSesion.juvenil < 1 && E.mejoraPorSesion.veterano < E.mejoraPorSesion.juvenil;
}

/* ---------------- 4) escudos ---------------- */
{
  res.escudos = await page.evaluate(async () => {
    const grandes = ['España', 'Inglaterra', 'Italia', 'Alemania', 'Francia'], sin = [], rotos = [];
    const clubs = grandes.flatMap(p => (CLUBS[p] || []).map(c => [p, c]));
    const box = document.createElement('div'); document.body.appendChild(box);
    for (const [p, c] of clubs) {
      const h = clubBadge(c, 40); box.innerHTML = h; const im = box.querySelector('img');
      const src = im ? im.getAttribute('src') : '';
      if (!im || /club-badge-fallback/.test(h) || /^data:/.test(src) || /^https?:/.test(src)) { sin.push(p + ': ' + c); continue }
      const okImg = await new Promise(r => { const t = new Image(); t.onload = () => r(t.naturalWidth > 0); t.onerror = () => r(false); t.src = im.src });
      if (!okImg) rotos.push(p + ': ' + c + ' (' + src + ')');
    }
    box.innerHTML = clubBadge('Club Inventado de Prueba', 40);
    const gen = box.querySelector('img.club-badge-gen'), genOk = !!gen && /^data:image\/svg/.test(gen.getAttribute('src')) && !box.querySelector('.club-badge-fallback');
    box.remove();
    return { clubes: clubs.length, sinEscudo: sin, noCargan: rotos, genericoEsEscudo: genOk, iniciales: MCEscudo.iniciales('Racing de Santander') };
  });
  ok.escudos = res.escudos.clubes >= 90 && res.escudos.sinEscudo.length === 0 && res.escudos.noCargan.length === 0 && res.escudos.genericoEsEscudo;
}

/* ---------------- 1) valor de mercado: migración ---------------- */
{
  await nueva(page, 'Inglaterra', 'Arsenal'); await page.evaluate(() => { try { MCSorteoVer.cerrar() } catch (e) { } });
  res.migracion = await page.evaluate(() => {
    /* se guarda la carrera como estaba antes de la etapa A (sin los campos nuevos) y se vuelve a abrir */
    const c = JSON.parse(JSON.stringify(career)); delete c.etapaA; delete c.gemas; delete c.gemasW; delete c.entreno; delete c.sorteoVisto; delete c.presupuestoInicial;
    c.players.forEach(p => { delete p.vAnc; delete p.vFir; delete p.entP });
    const antes = c.players.map(p => p.value), budget = c.budget;
    const m = mcMigrateCareer(JSON.parse(JSON.stringify(c)));
    return { migrada: m.etapaA === 1, valoresIguales: m.players.every((p, i) => p.value === antes[i]), anclados: m.players.every(p => p.vAnc > 0 && p.vFir), presupuestoIgual: m.budget === budget, gemas: m.gemas, jugadores: m.players.length };
  });
  ok.migracion = res.migracion.migrada && res.migracion.valoresIguales && res.migracion.anclados && res.migracion.presupuestoIgual && res.migracion.gemas > 0;
}

/* ---------------- 1) valor de mercado: 5 temporadas simuladas ---------------- */
{
  await nueva(page, 'Escocia', 'Celtic'); await page.evaluate(() => { try { MCSorteoVer.cerrar() } catch (e) { } });
  const foto = () => page.evaluate(() => ({ season: career.season, j: career.players.map(p => ({ id: p.id, n: p.name, r: p.rating, a: p.age, v: p.value, c: p.contract, pot: p.potential })) }));
  const fotos = [await foto()];
  for (let t = 0; t < TEMPORADAS; t++) {
    await page.evaluate(() => { let g = 0; while (!mcSeasonOver() && g++ < 160) { openMatch(); if (!match) break; mcSimEnd(); match.finished = true } });
    await page.evaluate(async () => { await mcNewSeason(); try { MCSorteoVer.cerrar() } catch (e) { } });
    await page.waitForTimeout(200);
    fotos.push(await foto());
  }
  /* también al cambiar el GRL en medio de la temporada (entrenamiento especial) */
  const alSubir = await page.evaluate(() => { const i = career.players.findIndex(p => p.rating < (p.potential || 0) && !p.injury); if (i < 0) return null; const p = career.players[i], v0 = p.value, r0 = p.rating; career.gemas = 99; const r = MCEntreno.entrenarEspecial(i, 'gemas'); return { jugador: p.name, grl: r0 + ' → ' + p.rating, valor: v0 + ' → ' + p.value, ok: r.ok && p.value > v0 } });
  let sube = 0, baja = 0, igual = 0, subeGRLyValor = 0, subeGRL = 0, viejoBaja = 0, viejos = 0, absurdos = 0;
  const ejemplos = { sube: [], baja: [] };
  for (let s = 1; s < fotos.length; s++) {
    const A = new Map(fotos[s - 1].j.map(p => [p.id + p.n, p]));
    for (const p of fotos[s].j) {
      if (!Number.isFinite(p.v) || p.v <= 0 || p.v > 300) absurdos++;
      const q = A.get(p.id + p.n); if (!q) continue;
      if (p.v > q.v) sube++; else if (p.v < q.v) baja++; else igual++;
      if (p.r - q.r >= 2 && p.a <= 27) { subeGRL++; if (p.v > q.v) subeGRLyValor++ }
      if (p.a >= 31 && p.r <= q.r) { viejos++; if (p.v < q.v) viejoBaja++ }
      if (p.v > q.v && ejemplos.sube.length < 4) ejemplos.sube.push(`${p.n} (${fotos[s].season}): GRL ${q.r}→${p.r}, ${q.a}→${p.a} años, ${q.v}→${p.v} M`);
      if (p.v < q.v && ejemplos.baja.length < 4) ejemplos.baja.push(`${p.n} (${fotos[s].season}): GRL ${q.r}→${p.r}, ${q.a}→${p.a} años, ${q.v}→${p.v} M`);
    }
  }
  /* un mismo jugador a lo largo de las 5 temporadas */
  const id0 = fotos[0].j.find(p => fotos.every(f => f.j.some(x => x.id === p.id && x.n === p.n)));
  const trayectoria = id0 ? fotos.map(f => { const x = f.j.find(y => y.id === id0.id && y.n === id0.n); return `${f.season}: GRL ${x.r}, ${x.a} años, ${x.v} M` }) : [];
  res.valorMercado = { temporadas: fotos.length - 1, cambios: { sube, baja, igual }, subeGRL: `${subeGRLyValor}/${subeGRL} con +2 de GRL (hasta 27 años) subieron de valor`, veteranos: `${viejoBaja}/${viejos} de 31+ años sin mejorar bajaron de valor`, absurdos, alSubirGRL: alSubir, ejemplos, trayectoria };
  ok.valorMercado = fotos.length - 1 === TEMPORADAS && sube > 0 && baja > 0 && absurdos === 0 && (subeGRL === 0 || subeGRLyValor / subeGRL >= 0.8) && viejos > 0 && viejoBaja / viejos >= 0.8 && alSubir && alSubir.ok;
}

res.erroresJS = errors.slice(0, 10);
ok.sinErrores = errors.length === 0;
res.segundos = Math.round((Date.now() - t0) / 1000);
res.ok = ok;
const fallas = Object.keys(ok).filter(k => !ok[k]);
res.fallas = fallas;
writeFileSync('tests/out/etapa-a.json', JSON.stringify(res, null, 1));
console.log(JSON.stringify(res, null, 1));
console.log(fallas.length ? 'FALLÓ: ' + fallas.join(', ') : `OK · etapa A (${res.segundos} s)`);
await browser.close();
process.exit(fallas.length ? 1 : 0);
