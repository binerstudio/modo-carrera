/* MODO CARRERA · MODO FEDERACIÓN (12.24)
   1) Federaciones de distintos niveles y dificultades (Argentina normal/medio, Uruguay principiante/bajo, España
      experto/alto, Paraguay leyenda/medio): 5 temporadas simuladas sin errores, con una gestión mínima (proyectos
      y academias que alcancen). Además Bolivia en leyenda/bajo sin hacer nada: la junta la despide y la partida se cierra. Cada temporada: todas las divisiones con
      la cantidad de equipos de su formato, nadie repetido ni perdido, ascensos = descensos entre niveles. La dificultad y
      el desarrollo cambian el presupuesto, el nivel de los clubes y la exigencia de la junta.
   2) "Modo dios": sacar y agregar equipos, crear un club (colores, escudo genérico, estadio, plantel generado) y una
      división nueva abajo de todo; cambiar un formato (ruedas, equipos, descensos) y ver que la temporada siguiente se
      respeta, con los ascensos y descensos correctos.
   3) Un partido de la selección con el motor v3 (MCPartido, el mismo del modo carrera), con la pantalla de la federación.
   4) Eliminatorias y Mundial 2030 (Brasil, que no es sede): se juegan las fechas FIFA hasta el Mundial.
   5) Los proyectos de infraestructura cambian de verdad el nivel (misma federación con y sin proyecto).
   6) Guardar y cargar (se recarga la página); las carreras guardadas no se tocan.
   7) Ninguna conferencia, celebración ni aviso del modo carrera tapa este modo; ningún botón muerto.
   8) Capturas de cada pantalla en 390, 430, 1280, 1440 y 1920 px, oscuro y claro (tests/out/federacion/), con la
      auditoría de diseño de la etapa B (nada afuera, una fila de pestañas, dorado solo en la acción principal).
   Uso: node tests/federacion.mjs <url>                                                                             */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const DIR = 'tests/out/federacion/'; mkdirSync(DIR, { recursive: true });
const fallas = [], out = {}, errores = [];
const ok = (c, m) => { if (!c) fallas.push(m); return !!c };
const browser = await chromium.launch();
const ORIGEN = new globalThis.URL(URL).origin;
const t0 = Date.now();
async function nueva(vp, modo) {
  const ctx = await browser.newContext({ viewport: vp }); const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(`${vp.width}/${modo}: ${e.message}`)); page.on('dialog', d => d.accept());
  await ctx.route(u => !u.href.startsWith(ORIGEN), r => r.abort());
  await page.addInitScript(m => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; try { if (!sessionStorage.getItem('fd_ini')) { sessionStorage.setItem('fd_ini', '1'); localStorage.clear(); if (m === 'claro') localStorage.setItem('mc_ajustes_v1', JSON.stringify({ modo: 'claro' })) } } catch (e) { } }, modo);
  await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1500);
  await page.evaluate(() => MCFedCargar());   /* el modo se carga al abrirlo (como al tocar FEDERACIÓN en el inicio) */
  return { ctx, page };
}
/* chequeo de una temporada cerrada: tamaños, duplicados, ascensos = descensos */
const CHEQUEO = `window.__chk = (X, antes, H, pedido, bajan) => { const p = [];
  const todos = X.divs.flatMap(d => d.eq); if (new Set(todos).size !== todos.length) p.push('equipos repetidos');
  const prev = new Set(antes); todos.concat(X.libres).forEach(n => prev.delete(n)); if (prev.size) p.push('se perdieron ' + [...prev].slice(0, 3).join(', '));
  X.divs.forEach(d => { if (d.eq.length !== d.fmt.n) p.push(d.n + ': ' + d.eq.length + ' equipos y el formato dice ' + d.fmt.n) });
  const lv = [...new Set(X.divs.map(d => d.lv))].sort((a, b) => a - b), ul = lv[lv.length - 1];
  lv.forEach(l => { const tam = X.divs.filter(d => d.lv === l).reduce((a, d) => a + d.eq.length, 0); if (l !== ul && tam !== pedido[l]) p.push('nivel ' + l + ': ' + tam + ' equipos y se pidieron ' + pedido[l]);
    if (l === ul) return; const baj = H.movs.filter(m => m[1] === l && m[2] > l).length; if (baj < (bajan[l] || 0)) p.push('nivel ' + l + ': bajaron ' + baj + ' y el formato dice ' + bajan[l]) });
  return p };
  window.__antes = X => { const pedido = {}, bajan = {}; X.divs.forEach(d => { pedido[d.lv] = (pedido[d.lv] || 0) + (d.prox || d.fmt).n; bajan[d.lv] = (bajan[d.lv] || 0) + (d.fmt.bajan || 0) }); return { eq: X.divs.flatMap(d => d.eq).concat(X.libres), pedido, bajan } };
  window.__chk2 = (X, A, H) => window.__chk(X, A.eq, H, A.pedido, A.bajan);
  /* gestión mínima de un director: proyectos que alcancen y academias (lo que haría cualquiera que juega) */
  window.__gestion = X => { if (X.pres < 30 && X.juv.plan !== 'bajo') MCFed.planJuvenil(X, 'bajo'); for (const p of ['entrenadores', 'medicina', 'centros', 'scouting', 'car', 'datos', 'estclub']) { if (X.infra.act.length >= 2) break; const P = MCFed.INFRA[p]; if (X.pres > MCFed.costo(X, P.c) / P.d + 25) MCFed.iniciarProyecto(X, p) }
    if (X.juv.acad < 3 && X.pres > MCFed.costo(X, 8 * X.juv.acad) + 30) MCFed.mejorarAcademia(X) }`;

/* ===================== 1) distintas federaciones, 5 temporadas ===================== */
{
  const { ctx, page } = await nueva({ width: 390, height: 844 }, 'oscuro');
  await page.evaluate(CHEQUEO);
  out.feds = [];
  for (const [pais, dif, des] of [['Argentina', 'normal', 'medio'], ['Uruguay', 'principiante', 'bajo'], ['España', 'experto', 'alto'], ['Paraguay', 'leyenda', 'medio']]) {
    const r = await page.evaluate(async ([pais, dif, des]) => { const t = performance.now(); const X = await MCFed.crear({ pais, dif, des, dur: 0, obj: ['ranking', 'divisiones', 'juvenil'] });
      const ini = { pres: X.pres, nivel1: MCFed.nivelMedio(X, 1), junta: X.junta, divs: X.divs.length, clubes: X.divs.reduce((a, d) => a + d.eq.length, 0), ranking: MCFed.tablero(X).ranking }; const temps = [], probs = [];
      for (let k = 0; k < 5; k++) { window.__gestion(X); const A = window.__antes(X);
        const res = MCFed.simularTemporada(X); if (!res || !res.ok) { probs.push('temporada ' + k + ': ' + JSON.stringify(res)); break }
        window.__chk2(X, A, res.hist).forEach(x => probs.push(X.season - 1 + ': ' + x));
        temps.push({ fin: X.fin, s: res.hist.s, campeon: res.hist.camp[0] && res.hist.camp[0][1], movs: res.hist.movs.length, copa: res.hist.copa && res.hist.copa.campeon, rk: res.hist.rk, pres: res.hist.pres, junta: res.hist.junta, nt: res.hist.nt.map(x => x[0] + ' ' + x[1]) }) }
      return { pais, dif, des, ini, temps, probs, fin: X.fin, season: X.season, ms: Math.round(performance.now() - t), kb: Math.round(localStorage.getItem('mc_fed_' + X.id).length / 1024) } }, [pais, dif, des]);
    out.feds.push(r);
    ok(r.temps.length === 5 && !r.probs.length, `1: ${pais} (${dif}/${des}) no simuló 5 temporadas bien: ${r.probs.slice(0, 4).join(' | ')} (${r.temps.length})`);
  }
  const by = Object.fromEntries(out.feds.map(f => [f.pais, f]));
  ok(by.Uruguay.ini.pres > 0 && by.Paraguay.ini.pres > 0, '1: presupuesto inicial no positivo');
  /* consecuencias: sin gestión, en leyenda, a una federación chica la despiden; después no se puede seguir jugando */
  out.despido = await page.evaluate(async () => { const X = await MCFed.crear({ pais: 'Bolivia', dif: 'leyenda', des: 'bajo', dur: 0, obj: ['ranking', 'divisiones', 'juvenil'] }); const j = [X.junta]; let n = 0;
    while (!X.fin && n++ < 10) { MCFed.simularTemporada(X); j.push(X.junta) } return { fin: X.fin, temporadas: n, junta: j, sigue: MCFed.avanzarFecha(X), cierra: MCFed.cerrarTemporada(X), hist: X.hist.length } });
  ok(out.despido.fin === 'despido' && out.despido.temporadas >= 3 && out.despido.sigue.error && out.despido.cierra.error && out.despido.hist === out.despido.temporadas, '1: Bolivia en leyenda sin gestión no terminó despedida (o se pudo seguir): ' + JSON.stringify(out.despido));
  /* misma federación con otra dificultad / desarrollo: cambia presupuesto, nivel y junta */
  out.dificultad = await page.evaluate(async () => { const r = {}; for (const [dif, des] of [['principiante', 'bajo'], ['normal', 'medio'], ['leyenda', 'alto']]) { const X = await MCFed.crear({ pais: 'Argentina', dif, des, obj: ['ranking'] }); r[dif + '/' + des] = { pres: X.pres, nivel1: MCFed.nivelMedio(X, 1), junta: X.junta, e: MCFed.DIF[dif].e } } return r });
  const d = out.dificultad;
  ok(d['principiante/bajo'].pres !== d['normal/medio'].pres && d['normal/medio'].pres !== d['leyenda/alto'].pres, '1: la dificultad y el desarrollo no cambian el presupuesto: ' + JSON.stringify(d));
  ok(d['principiante/bajo'].nivel1 < d['normal/medio'].nivel1 && d['normal/medio'].nivel1 < d['leyenda/alto'].nivel1, '1: el desarrollo inicial no cambia el nivel de los clubes: ' + JSON.stringify(d));
  ok(d['principiante/bajo'].e < d['leyenda/alto'].e && d['principiante/bajo'].junta > d['leyenda/alto'].junta, '1: la dificultad no cambia la exigencia: ' + JSON.stringify(d));
  ok(!(await page.evaluate(() => typeof career !== 'undefined' && career)), '1: el modo federación dejó una carrera abierta');
  await ctx.close();
}

/* ===================== 2) modo dios ===================== */
{
  const { ctx, page } = await nueva({ width: 390, height: 844 }, 'oscuro');
  await page.evaluate(CHEQUEO);
  out.dios = await page.evaluate(async () => {
    const X = await MCFed.crear({ pais: 'Argentina', dif: 'normal', des: 'medio', obj: ['divisiones'] }), r = {};
    const d1 = X.divs.find(d => d.lv === 1), d2 = X.divs.find(d => d.lv === 2), ult = Math.max(...X.divs.map(d => d.lv));
    /* sacar y agregar */
    const sac = d1.eq[d1.eq.length - 1]; r.quitar = MCFed.quitarEquipo(X, sac); r.sacadoLibre = X.libres.includes(sac) && !d1.eq.includes(sac);
    r.agregar = MCFed.agregarEquipo(X, sac, d2.id); r.agregado = d2.eq.includes(sac) && !X.libres.includes(sac);
    r.devolver = MCFed.agregarEquipo(X, sac, d1.id);
    /* club nuevo en la 1ª: colores, estadio y plantel generado */
    const c = MCFed.crearClub(X, { n: 'Atlético Pampa Nueva', c1: '#0b6e4f', c2: '#f2f2f2', est: 'Estadio del Bosque', cap: 15000, ciudad: 'Junín', div: d1.id });
    const pl = MCFed.plantel(X, 'Atlético Pampa Nueva'); r.club = { ok: c.ok, enDiv: d1.eq.includes('Atlético Pampa Nueva'), datos: X.nuevos['Atlético Pampa Nueva'], plantel: pl.length, pos: [...new Set(pl.map(p => p.pos))].sort(), fuerza: MCFed.fuerza(X, 'Atlético Pampa Nueva') };
    r.repetido = MCFed.crearClub(X, { n: 'River Plate', div: d1.id }).error || null;
    /* división nueva abajo de todo con 3 clubes nuevos y 3 sacados de la última */
    const ud = X.divs.filter(d => d.lv === ult); const mov3 = ud[0].eq.slice(-3); mov3.forEach(n => MCFed.quitarEquipo(X, n));
    ['Deportivo Laguna Azul', 'Sportivo Cerro Chato', 'Unión de los Médanos'].forEach(n => MCFed.crearClub(X, { n, div: '' }));
    const nd = MCFed.crearDivision(X, { n: 'Liga Regional del Sur', lv: ult + 1, equipos: 6, eq: X.libres.slice() }); const ND = X.divs.find(d => d.id === nd.id);
    r.division = { ok: nd.ok, lv: ND && ND.lv, eq: ND && ND.eq.length, sup: X.divs.filter(d => d.lv === ult).map(d => (d.prox || d.fmt).bajan) };
    /* cambio de formato en la 1ª: 20 equipos, una rueda, bajan 4 (rige la temporada siguiente) */
    const f0 = Object.assign({}, d1.fmt); r.formato = MCFed.cambiarFormato(X, d1.id, { n: 20, ruedas: 1, bajan: 4 }); r.formatoAhora = Object.assign({}, d1.fmt); r.prox = Object.assign({}, d1.prox);
    /* 2ª: 2 ascensos menos para que la 1ª baje a 20 (lo que falta lo llenan los descensos) */
    const tam1 = d1.eq.length;
    /* temporada 1: se juega con el formato viejo */
    const A1 = window.__antes(X);
    const s1 = MCFed.simularTemporada(X); r.t1 = { ok: s1.ok, pj: d1.ult && d1.ult.t[0][1], equiposJugaron: d1.ult && d1.ult.t.length, eqAntes: tam1, ruedasViejas: f0.ruedas, probs: window.__chk2(X, A1, s1.hist), regional: ND.eq.length, regionalFmt: ND.fmt.n,
      bajan1: s1.hist.movs.filter(m => m[1] === 1 && m[2] === 2).length, suben1: s1.hist.movs.filter(m => m[1] === 2 && m[2] === 1).length, tamNuevo: d1.eq.length, fmtNuevo: Object.assign({}, d1.fmt),
      nuevaDivJugo: ND.ult && ND.ult.t.length, nuevaDivMovs: s1.hist.movs.filter(m => m[1] === ult + 1 || m[2] === ult + 1).length, clubNuevo: X.divs.find(d => d.eq.includes('Atlético Pampa Nueva')) ? X.divs.find(d => d.eq.includes('Atlético Pampa Nueva')).lv : null };
    /* temporada 2: se juega con el formato nuevo (20 equipos, una rueda → 19 partidos, bajan 4) */
    const A2 = window.__antes(X);
    const s2 = MCFed.simularTemporada(X); const tb = d1.ult.t, bajaron = s2.hist.movs.filter(m => m[1] === 1 && m[2] === 2).map(m => m[0]);
    r.t2 = { ok: s2.ok, equipos: tb.length, pj: tb[0][1], todosPj: tb.every(x => x[1] === 19), bajaron, ultimosTabla: tb.slice(-4).map(x => x[0]), suben: s2.hist.movs.filter(m => m[1] === 2 && m[2] === 1).map(m => m[0]), probs: window.__chk2(X, A2, s2.hist), tamDespues: d1.eq.length };
    MCFed.guardar(X); return r });
  const D = out.dios;
  ok(!D.quitar && D.sacadoLibre && !D.agregar && D.agregado && !D.devolver, '2: sacar/agregar equipos no funcionó: ' + JSON.stringify(D).slice(0, 300));
  ok(D.club.ok && D.club.enDiv && D.club.datos.col[0] === '#0b6e4f' && D.club.datos.est === 'Estadio del Bosque' && D.club.plantel >= 18 && D.club.pos.length === 4, '2: el club nuevo no quedó bien: ' + JSON.stringify(D.club));
  ok(!!D.repetido, '2: dejó crear un club con el nombre de uno real');
  ok(D.division.ok && D.division.eq === 6 && D.division.sup.every(b => b >= 1), '2: la división nueva no quedó bien: ' + JSON.stringify(D.division));
  ok(!D.formato && D.formatoAhora.n !== 20 && D.prox.n === 20 && D.prox.ruedas === 1 && D.prox.bajan === 4, '2: el cambio de formato no quedó para la temporada siguiente: ' + JSON.stringify([D.formato, D.formatoAhora, D.prox]));
  ok(D.t1.ok && !D.t1.probs.length && D.t1.equiposJugaron === D.t1.eqAntes && D.t1.tamNuevo === 20 && D.t1.fmtNuevo.n === 20 && D.t1.bajan1 === D.t1.eqAntes - 20 + D.t1.suben1 && D.t1.nuevaDivJugo === 6 && D.t1.nuevaDivMovs > 0, '2: la temporada 1 (formato viejo) no quedó bien: ' + JSON.stringify(D.t1));
  ok(D.t2.ok && !D.t2.probs.length && D.t2.equipos === 20 && D.t2.todosPj && D.t2.bajaron.length === 4 && D.t2.bajaron.every(n => D.t2.ultimosTabla.includes(n)) && D.t2.suben.length === 4 && D.t2.tamDespues === 20, '2: el formato nuevo no se respetó en la temporada 2: ' + JSON.stringify(D.t2));
  await ctx.close();
}

/* ===================== 3) partido de la selección con el v3 · 7) paneles de la carrera ===================== */
{
  const { ctx, page } = await nueva({ width: 390, height: 844 }, 'oscuro');
  /* una carrera guardada de antes: no se tiene que tocar */
  await page.evaluate(() => { go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); try { MCSorteoVer.cerrar() } catch (e) { } save && save() });
  await page.waitForTimeout(500); await page.evaluate(() => go('home')); await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(1500);   /* la app guarda al ir al inicio y migra al abrir: se mide después de eso */
  const fotoCarrera = () => page.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/career|index/i.test(k) && !/^mc_fed/.test(k)) o[k] = localStorage.getItem(k) } return o });
  const carreraAntes = await fotoCarrera();
  await page.evaluate(() => go('home'));
  /* desde el inicio: modo FEDERACIÓN → NUEVA → asistente → Comenzar proyecto */
  await page.click('#miH .md.federacion'); await page.click('#miH .bts .b2'); await page.waitForSelector('#mcFed');
  await page.fill('#fdQ', 'urug');   /* Uruguay: en 2026/27 no juega (Copa América 2028, Eliminatorias desde 2027): hay que pasar de temporada */ await page.click('#fdPaises .fdRow'); await page.click('#mcFed .fdPie .pri');
  await page.click('#mcFed .fdPie .pri'); await page.click('#mcFed .fdPie .pri');
  await page.click('#mcFed .fdPie .pri'); await page.waitForSelector('#mcFed.v-main', { timeout: 30000 });
  out.asistente = await page.evaluate(() => { const X = MCFed.actual(); return { pais: X.pais, dif: X.dif, des: X.des, dur: X.dur, objs: X.objs } });
  ok(out.asistente.pais === 'Uruguay' && out.asistente.dur === 10, '3: el asistente no creó la federación: ' + JSON.stringify(out.asistente));
  /* avanzar fechas FIFA hasta que juegue la selección */
  let pend = null; for (let i = 0; i < 16 && !pend; i++) { await page.click('#mcFed .fdAgenda .pri'); await page.waitForTimeout(60); if (await page.evaluate(() => MCFedUI.vista() === 'resumen')) await page.click('#mcFed .fdAcc .pri'); pend = await page.evaluate(() => MCFed.pendiente(MCFed.actual())) }
  ok(!!pend, '3: en 2 temporadas no hubo partido de la selección');
  if (pend) {
    const r0 = await page.evaluate(() => ({ elo: MCFed.conCar(MCFed.actual(), () => mcNTState().pts[MCFed.actual().pais]) }));
    await page.click('#mcFed .fdAgenda .pri');   /* Jugar partido */
    await page.waitForTimeout(2600);
    const previa = await page.evaluate(() => ({ pagina: document.body.dataset.page, v3: !!(window.match && match.v3 || document.querySelector('#v3Cancha, canvas')), fedOculto: getComputedStyle(document.getElementById('mcFed')).display === 'none', prensa: !!document.getElementById('mdPrensa'), cel: !!document.getElementById('mdCel'), aparte: typeof career !== 'undefined' && !!career && !!career.__aparte, local: match && match.home, visita: match && match.away, motor: match && (match.motor || match.engine || (match.v3 ? 'v3' : '')) }));
    await page.evaluate(() => mcSimEnd()); await page.waitForFunction(() => MCPartido.estado() && MCPartido.estado().res, null, { timeout: 60000 }); await page.waitForTimeout(2600);
    const fin = await page.evaluate(() => ({ prensa: !!document.getElementById('mdPrensa'), cel: !!document.getElementById('mdCel'), aviso: !!document.getElementById('ndAviso'), flash: !!document.querySelector('.mdFlash'), res: MCPartido.estado().res }));
    let volver = true; try { await page.click('#mcPartBarra button', { timeout: 5000 }) } catch (e) { volver = false }
    await page.waitForTimeout(800);
    const despues = await page.evaluate(() => { const X = MCFed.actual(); const pp = MCFed.pendiente(X); return { ultimo: X.ultimo, pend: !!pp, pendRef: pp ? pp.c + pp.si + pp.ref : null, pendVs: pp ? pp.a + '-' + pp.b : null, fedVisible: !!document.getElementById('mcFed') && getComputedStyle(document.getElementById('mcFed')).display !== 'none', career: typeof career !== 'undefined' && career ? career.club || '(fed)' : null, pj: X.sel.pj, elo: MCFed.conCar(X, () => mcNTState().pts[X.pais]), hist: (MCFed.conCar(X, () => (MCInter.estado().comps || []).flatMap(c => c.st.flatMap(S => S.k === 'g' ? S.fx.filter(f => f[3] != null && [c.teams[f[1]], c.teams[f[2]]].includes(X.pais)) : []))).length) } });
    out.partido = { pend, previa, fin, volver, despues, eloAntes: r0.elo };
    ok(previa.pagina === 'match' && previa.fedOculto && previa.aparte, '3: el partido de la selección no se abrió con el partido del modo carrera: ' + JSON.stringify(previa));
    ok(fin.res && fin.res.v3, '3: el partido no se jugó con el v3: ' + JSON.stringify(fin.res));
    ok(!previa.prensa && !previa.cel && !fin.prensa && !fin.cel && !fin.aviso && !fin.flash, '7: un panel del modo carrera tapó el partido de la federación: ' + JSON.stringify([previa, fin]));
    ok(volver && despues.ultimo && despues.ultimo.v3 && despues.ultimo.a === pend.a && despues.ultimo.b === pend.b && (!despues.pend || despues.pendRef !== pend.c + pend.si + pend.ref) && despues.fedVisible && despues.career === 'River Plate' && despues.elo !== r0.elo, '3: el resultado del v3 no volvió a la federación: ' + JSON.stringify(despues));
  }
  /* 7) en la federación no aparece nada de la carrera (se recorren pantallas y se espera) */
  await page.evaluate(() => { MCFedUI.ir('main'); window.mdOtroPanel && mdOtroPanel() }); await page.waitForTimeout(4500);
  out.panelesCarrera = await page.evaluate(() => ({ prensa: !!document.getElementById('mdPrensa'), cel: !!document.getElementById('mdCel'), aviso: !!document.getElementById('ndAviso'), sorteo: !!document.querySelector('#mcSorteo,.sorteoVer'), enCarrera: window.mdEnCarrera ? mdEnCarrera() : null }));
  ok(!out.panelesCarrera.prensa && !out.panelesCarrera.cel && !out.panelesCarrera.aviso && !out.panelesCarrera.sorteo && out.panelesCarrera.enCarrera === false, '7: hay un panel del modo carrera en la federación: ' + JSON.stringify(out.panelesCarrera));
  /* 6) guardar y cargar: se recarga la página y se abre de nuevo (presentación → Continuar) */
  const firma = await page.evaluate(() => { const X = MCFed.actual(); MCFed.guardar(X); return { id: X.id, season: X.season, slot: X.slot, pres: X.pres, divs: X.divs.map(d => d.eq.length).join(','), ultimo: JSON.stringify(X.ultimo || null), juv: X.juv.lista.length } });
  await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(1500);
  await page.click('#miH .md.federacion'); await page.click('#miH .bts .b1'); await page.waitForSelector('#mcFed');
  const pres = await page.evaluate(() => document.getElementById('mcFed').textContent);
  await page.click('#mcFed .fdAcc .pri'); await page.waitForSelector('#mcFed.v-main');
  const cargada = await page.evaluate(() => { const X = MCFed.actual(); return { id: X.id, season: X.season, slot: X.slot, pres: X.pres, divs: X.divs.map(d => d.eq.length).join(','), ultimo: JSON.stringify(X.ultimo || null), juv: X.juv.lista.length } });
  const carreraDespues = await fotoCarrera();
  out.guardado = { firma, cargada, continuar: /Continuar/.test(pres) && /Nueva federación/.test(pres) };
  ok(out.guardado.continuar, '6: la presentación con partida guardada no muestra Continuar y Nueva');
  ok(JSON.stringify(firma) === JSON.stringify(cargada), '6: la federación cargada no es igual a la guardada: ' + JSON.stringify(out.guardado));
  /* se ignoran solo dos campos que la app cambia sola cada vez que abre o guarda la carrera, con o sin federación:
     world.mv (contador del mercado de la IA, sube al abrir) y updated (hora de guardado del índice) */
  const norm = v => String(v || '').replace(/"mv":\d+/g, '"mv":0').replace(/"updated":\d+/g, '"updated":0');
  const difCarrera = Object.keys({ ...carreraAntes, ...carreraDespues }).filter(k => norm(carreraAntes[k]) !== norm(carreraDespues[k]));
  out.guardado.difCarrera = difCarrera.map(k => { const x = carreraAntes[k] || '', y = carreraDespues[k] || ''; let i = 0; while (i < x.length && x[i] === y[i]) i++; return [k, x.slice(Math.max(0, i - 60), i + 80), y.slice(Math.max(0, i - 60), i + 80)] }); out.guardado.carreras = Object.keys(carreraAntes);
  ok(Object.keys(carreraAntes).length >= 2 && !difCarrera.length, '6: el modo federación tocó una carrera guardada: ' + difCarrera.join(', '));
  /* nube: subir y bajar con la tabla "federaciones" (servidor simulado en memoria con las mismas reglas: una fila por
     usuario y partida; la tabla real con RLS está en supabase/migrations/20261207120000_modo_federacion.sql) */
  out.nube = await page.evaluate(async () => { const N = window.MCNube, orig = { configurado: N.configurado, sesion: N.sesion, usuario: N.usuario, rest: N.rest }, tabla = new Map(), llamadas = [];
    N.configurado = () => true; N.sesion = () => ({ access_token: 'x' }); N.usuario = () => ({ id: 'u1' });
    N.rest = async (t, q, o) => { llamadas.push([t, q, (o && o.method) || 'GET']); if (t !== 'federaciones') throw new Error('tabla ' + t);
      if (o && o.method === 'POST') { const f = JSON.parse(o.body); tabla.set(f.usuario + '|' + f.partida, f); return null }
      const m = /partida=eq\.([^&]+)/.exec(q || ''); const l = [...tabla.values()].filter(f => !m || f.partida === decodeURIComponent(m[1])); return l };
    try { const X = MCFed.actual(), id = X.id, firma = JSON.stringify(X); const sub = await MCFed.subirNube(id); const lista = await MCFed.listaNube();
      MCFed.borrar(id); const local = !!localStorage.getItem('mc_fed_' + id); const B = await MCFed.bajarNube(id); const ab = MCFed.abrir(id);
      const fila = tabla.get('u1|' + id); return { sub, lista: lista.map(x => x.nombre), comprimido: fila.formato, kb: Math.round(fila.datos.length / 1024), crudo: Math.round(fila.bytes / 1024), borradaLocal: !local, igual: JSON.stringify(ab) === firma, llamadas: llamadas.map(x => x.join(' ')) } }
    finally { Object.assign(N, orig) } });
  ok(out.nube.sub && out.nube.sub.subida && out.nube.borradaLocal && out.nube.igual && out.nube.lista.length === 1, '6: subir y bajar de la nube no devolvió la misma federación: ' + JSON.stringify(out.nube));
  /* la carrera se sigue abriendo */
  out.carreraAbre = await page.evaluate(() => { MCFedUI.cerrar(); try { go('saves'); const b = document.querySelector('#page-saves button, .page.active button'); return !!b } catch (e) { return false } });
  /* 7) ningún botón muerto: se toca cada botón de cada pantalla (sobre una copia que se restaura) */
  out.botones = await page.evaluate(async () => {
    const X0 = MCFed.actual() || MCFed.abrir(MCFed.ultima()); const id = X0.id, copia = localStorage.getItem('mc_fed_' + id), muertos = [], vistos = {}; let n = 0;
    const firma = () => { const el = document.getElementById('mcFed'); return (el ? el.innerHTML.length + '|' + el.className + '|' + el.innerHTML.slice(0, 4000) : 'x') + '|' + (document.getElementById('fdAviso') || {}).textContent + '|' + document.body.dataset.page + '|' + localStorage.getItem('mc_fed_' + id) };
    const VISTAS = [['main'], ['sel', 'conv'], ['sel', 'once'], ['sel', 'part'], ['sel', 'juv'], ['sel', 'tor'], ['ligas'], ['div', 'tabla'], ['div', 'eq'], ['div', 'fmt'], ['club'], ['nuevoClub'], ['nuevaDiv'], ['libres'], ['juv'], ['infra'], ['comp'], ['clubes'], ['obj'], ['rank'], ['presu'], ['hist']];
    const preparar = ([v, t]) => { localStorage.setItem('mc_fed_' + id, copia); MCFed.abrir(id); document.querySelectorAll('#fdAviso').forEach(x => x.remove()); MCFedUI._V.previo = ['main'];
      if (v === 'div') { MCFedUI._V.div = MCFed.actual().divs[0].id; MCFedUI._V.tab.div = t } else if (t) MCFedUI._V.tab[v] = t; if (v === 'club') MCFedUI._V.club = MCFed.actual().divs[0].eq[0]; MCFedUI._V.cmp = null; MCFedUI.ir(v) };
    for (const vt of VISTAS) { preparar(vt); const total = document.querySelectorAll('#mcFed button').length; vistos[vt.join('.')] = total;
      for (let i = 0; i < total; i++) { preparar(vt); const b = document.querySelectorAll('#mcFed button')[i]; if (!b) continue; if (b.disabled) continue; const txt = (b.textContent || b.getAttribute('aria-label') || '').trim().slice(0, 30);
        if (/Jugar partido|Salir/.test(txt) || b.getAttribute('aria-label') === 'Salir') continue;
        if (b.getAttribute('aria-selected') === 'true' || b.getAttribute('aria-current') === 'page' || b.getAttribute('aria-pressed') === 'true' && b.closest('.fdSeg')) continue;   /* la pestaña o la opción en la que ya estás */ /* el partido se prueba en 3; Salir vuelve a la presentación (se mira aparte) */
        const a = firma(); b.click(); await new Promise(r => setTimeout(r, 30)); n++; if (firma() === a) muertos.push(vt.join('.') + ': ' + txt) } }
    localStorage.setItem('mc_fed_' + id, copia); MCFed.abrir(id);
    /* Salir y la X de la presentación */
    MCFedUI.ir('main'); document.querySelector('#mcFed .fdTop .bk').click(); const salir = MCFedUI.vista() === 'pres'; MCFedUI.abrir(); document.querySelector('#mcFed .ebHd .bk').click(); const cerrar = !document.getElementById('mcFed');
    return { n, muertos, vistos, salir, cerrar } });
  ok(!out.botones.muertos.length, '7: botones que no hacen nada: ' + out.botones.muertos.slice(0, 10).join(' | '));
  ok(out.botones.salir && out.botones.cerrar, '7: Salir o cerrar no funcionan: ' + JSON.stringify(out.botones));
  await ctx.close();
}

/* ===================== 4) Eliminatorias y Mundial 2030 · 5) proyectos ===================== */
{
  const { ctx, page } = await nueva({ width: 390, height: 844 }, 'oscuro');
  out.mundial = await page.evaluate(async () => {
    const X = await MCFed.crear({ pais: 'Brasil', dif: 'normal', des: 'medio', dur: 0, obj: ['mundial'] }); const vistos = new Set(), mios = [];
    for (let k = 0; k < 4; k++) { for (let i = 0; i < 6; i++) { MCFed.simularPendientes(X); MCFed.calendario(X).forEach(c => { if (c.ga != null) { const key = c.k + c.a + c.b; if (!vistos.has(key)) { vistos.add(key); mios.push([c.comp, c.fase, c.a, c.ga, c.gb, c.b]) } } }); MCFed.avanzarFecha(X) }
      MCFed.simularPendientes(X); MCFed.calendario(X).forEach(c => { if (c.ga != null) { const key = c.k + c.a + c.b; if (!vistos.has(key)) { vistos.add(key); mios.push([c.comp, c.fase, c.a, c.ga, c.gb, c.b]) } } }); MCFed.cerrarTemporada(X) }
    const nh = X.mundo.ntHist || [], wc = nh.find(r => /Mundial/.test(r.name) && /2030/.test(r.name)), elim = mios.filter(m => /Eliminatoria/i.test(m[0]));
    return { season: X.season, elim: elim.length, ejElim: elim.slice(0, 2), mundial: wc ? { name: wc.name, champ: wc.champ, runner: wc.runner, equipos: (wc.teams || []).length, brasil: (wc.teams || []).includes('Brasil') } : null, enMundial: mios.filter(m => /Mundial/.test(m[0])).slice(0, 8), titulos: X.hist.flatMap(h => h.nt), copas: nh.slice(0, 8).map(r => r.name + ': ' + r.champ) } });
  const W = out.mundial;
  ok(W.elim >= 10, '4: Brasil no jugó las Eliminatorias: ' + JSON.stringify(W).slice(0, 300));
  ok(W.mundial && W.mundial.champ && W.mundial.equipos >= 32, '4: no se jugó el Mundial 2030: ' + JSON.stringify(W).slice(0, 300));
  ok(!W.mundial || !W.mundial.brasil || W.enMundial.length >= 3, '4: Brasil clasificó al Mundial pero no jugó: ' + JSON.stringify(W.enMundial));
  /* 5) proyectos: la misma federación con y sin proyectos (Centros regionales + formación de entrenadores + medicina) */
  out.proyectos = await page.evaluate(async () => {
    const A = await MCFed.crear({ pais: 'Argentina', dif: 'principiante', des: 'medio', dur: 0, obj: ['infra'] }); const copia = JSON.stringify(A);
    const B = JSON.parse(copia); B.id = A.id; /* mismas semillas */
    const ini = { A: MCFed.nivelMedio(A, 1), lv2: MCFed.nivelMedio(A, 2), juvQ: A.juv.q };
    const e = ['centros', 'entrenadores', 'car'].map(p => MCFed.iniciarProyecto(A, p));
    const club = A.divs[0].eq[0], fzA0 = MCFed.fuerza(A, club);
    MCFed.simularTemporada(A); MCFed.simularTemporada(B); MCFed.simularTemporada(A); MCFed.simularTemporada(B);
    const fA = MCFed.fuerza(A, club), fB = MCFed.fuerza(B, club);
    const juvA = A.juv.lista.slice().sort((x, y) => y.r - x.r).slice(0, 5).reduce((a, j) => a + j.r, 0) / 5, juvB = B.juv.lista.slice().sort((x, y) => y.r - x.r).slice(0, 5).reduce((a, j) => a + j.r, 0) / 5;
    MCFed.borrar(A.id);
    return { errores: e, hechos: A.infra.hechos.map(h => h[0]), club, fzA0, fA, fB, nivel1: [MCFed.nivelMedio(A, 1), MCFed.nivelMedio(B, 1)], bonA: A.bon, bonB: B.bon, juv: [Math.round(juvA * 10) / 10, Math.round(juvB * 10) / 10], q: [A.juv.q, B.juv.q], presA: A.pres, presB: B.pres, ini } });
  const P = out.proyectos;
  ok(P.errores.every(x => !x) && P.hechos.length === 3, '5: los proyectos no se completaron: ' + JSON.stringify(P));
  ok(P.fA > P.fB && P.nivel1[0] > P.nivel1[1], '5: los proyectos no subieron el nivel de los clubes: ' + JSON.stringify(P));
  ok(P.q[0] > P.q[1], '5: el centro de alto rendimiento no mejoró a los juveniles: ' + JSON.stringify(P.q));
  ok(P.presA < P.presB, '5: los proyectos no costaron plata');
  await ctx.close();
}

/* ===================== 8) pantallas y capturas ===================== */
const revisar = pg => pg.evaluate(() => {
  const W = document.documentElement.clientWidth, vis = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > .05 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < W };
  const rgb = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0] / 255, g: v[1] / 255, b: v[2] / 255, a: v.length > 3 ? v[3] : 1 } };
  const oro = s => { const c = rgb(s); if (!c || c.a < .5) return false; const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b), k = mx - mn, l = (mx + mn) / 2; if (k < .3 || l < .32 || l > .9) return false; let h = mx === c.r ? ((c.g - c.b) / k) % 6 : mx === c.g ? (c.b - c.r) / k + 2 : (c.r - c.g) / k + 4; h *= 60; if (h < 0) h += 360; return h >= 36 && h <= 58 };
  const raiz = [...document.querySelectorAll('.ebPan')].filter(vis).pop() || document.body;
  const todos = [...raiz.querySelectorAll('*')].filter(vis);
  const scrollX = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return true } return false };
  const fuera = todos.filter(e => { const r = e.getBoundingClientRect(); return r.right > W + 1 && !scrollX(e) }).map(e => e.tagName + '.' + (typeof e.className === 'string' ? e.className.split(' ')[0] : ''));
  const filas = todos.filter(e => e.getAttribute('role') === 'tablist'); const anid = filas.filter(f => !filas.some(g => g !== f && g.contains(f)));
  const PRI = '[data-pri], .eb-pri, .m12-cta, .pp, .gold, .btn.primary, .mdCel';
  const dorados = todos.filter(e => { const c = getComputedStyle(e); if (e.closest(PRI)) return false; if (e.closest('canvas,svg,.badge-wrap,.club-badge,.m12-av,.flag,img,.ecFlag')) return false;
    return oro(c.backgroundColor) || /gradient/.test(c.backgroundImage) && (c.backgroundImage.match(/rgba?\([^)]+\)/g) || []).some(oro) }).map(e => e.tagName + '.' + (typeof e.className === 'string' ? e.className.split(' ').slice(0, 2).join('.') : ''));
  const rayas = todos.filter(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (e.closest(PRI)) return false; const fina = (r.height <= 4 && r.width >= 24) || (r.width <= 4 && r.height >= 24); if (fina && oro(c.backgroundColor)) return true;
    return ['Top', 'Bottom', 'Left', 'Right'].some(s => parseFloat(c['border' + s + 'Width']) >= 1 && oro(c['border' + s + 'Color'])) && !e.matches('button,a,input,select,[role=tab]') }).map(e => e.tagName + '.' + (typeof e.className === 'string' ? e.className.split(' ')[0] : ''));
  const chicos = todos.filter(e => e.children.length === 0 && (e.textContent || '').trim() && parseFloat(getComputedStyle(e).fontSize) < 10 && !e.closest('svg')).map(e => e.tagName + ':' + e.textContent.trim().slice(0, 12));
  return { fuera: fuera.slice(0, 6), nFuera: fuera.length, ancho: document.documentElement.scrollWidth > W + 1, filas: anid.length, dorados: dorados.slice(0, 8), nDorados: dorados.length, rayas: rayas.slice(0, 6), chicos: chicos.slice(0, 4) } });
const PANTALLAS = [
  ['01-presentacion', () => MCFedUI.abrir()],
  ['02-asistente-1', () => { MCFedUI.abrir('asis'); MCFedUI.buscar('ar'); MCFedUI._V.f.pais = 'Argentina'; MCFedUI.paso(1) }],
  ['03-asistente-2', () => MCFedUI.paso(2)],
  ['04-asistente-3', () => { MCFedUI.obj('mundial'); MCFedUI.paso(3) }],
  ['05-asistente-4', () => MCFedUI.paso(4)],
  ['06-principal', () => MCFedUI.ir('main')],
  ['07-seleccion-convocatoria', () => { MCFedUI.tab('sel', 'conv'); MCFedUI.ir('sel') }],
  ['08-seleccion-alineacion', () => MCFedUI.tab('sel', 'once')],
  ['09-seleccion-partidos', () => MCFedUI.tab('sel', 'part')],
  ['10-seleccion-juveniles', () => MCFedUI.tab('sel', 'juv')],
  ['11-seleccion-torneos', () => MCFedUI.tab('sel', 'tor')],
  ['12-eliminatorias', () => { const c = MCFed.competiciones(MCFed.actual()).vivas.find(x => /Eliminatoria/i.test(x.name)) || MCFed.competiciones(MCFed.actual()).vivas[0]; if (c) MCFedUI.verComp(c.id) }],
  ['13-ligas', () => MCFedUI.ir('ligas')],
  ['14-division-tabla', () => { MCFedUI.div(MCFed.actual().divs[0].id); MCFedUI.tab('div', 'tabla') }],
  ['15-division-equipos', () => MCFedUI.tab('div', 'eq')],
  ['16-division-formato', () => MCFedUI.tab('div', 'fmt')],
  ['17-club', () => { MCFedUI._V.club = MCFed.actual().divs[0].ult ? MCFed.actual().divs[0].ult.t[0][0] : MCFed.actual().divs[0].eq[0]; MCFedUI.ir('club') }],
  ['18-nuevo-club', () => MCFedUI.ir('nuevoClub')],
  ['19-nueva-division', () => MCFedUI.ir('nuevaDiv')],
  ['20-juvenil', () => MCFedUI.ir('juv')],
  ['21-infraestructura', () => MCFedUI.ir('infra')],
  ['22-competiciones', () => MCFedUI.ir('comp')],
  ['23-clubes', () => MCFedUI.ir('clubes')],
  ['24-objetivos', () => MCFedUI.ir('obj')],
  ['25-ranking', () => MCFedUI.ir('rank')],
  ['26-presupuesto', () => MCFedUI.ir('presu')],
  ['27-historial', () => MCFedUI.ir('hist')],
  ['28-temporada-cerrada', () => MCFedUI.ir('resumen')]
];
out.pantallas = {};
for (const [w, h] of (process.env.FD_ANCHOS ? JSON.parse(process.env.FD_ANCHOS) : [[390, 844], [430, 932], [1280, 800], [1440, 900], [1920, 1080]])) for (const modo of ['oscuro', 'claro']) {
  const { ctx, page } = await nueva({ width: w, height: h }, modo); const r = out.pantallas[`${w}-${modo}`] = {};
  /* una federación con 2 temporadas jugadas, un club creado y un proyecto en marcha, parada en la fecha de octubre */
  await page.evaluate(async () => { const X = await MCFed.crear({ pais: 'Argentina', dif: 'normal', des: 'medio', obj: ['ranking', 'mundial', 'juvenil'] }); MCFed.simularTemporada(X); MCFed.simularTemporada(X);
    MCFed.crearClub(X, { n: 'Atlético Pampa Nueva', c1: '#0b6e4f', c2: '#f2f2f2', div: X.divs[0].id }); MCFed.iniciarProyecto(X, 'entrenadores'); MCFed.crearTorneo(X, { n: 'Copa de la Liga', tipo: 'ko', eq: X.divs[0].eq.slice(0, 16) });
    MCFed.avanzarFecha(X); MCFed.simularPendientes(X); MCFed.avanzarFecha(X); MCFed.guardar(X) });
  for (const [n, fn] of PANTALLAS) {
    try { await page.evaluate(fn) } catch (e) { ok(false, `${w}/${modo} ${n}: no se pudo abrir (${e.message.slice(0, 120)})`) }
    await page.waitForTimeout(250); await page.evaluate(() => { document.querySelectorAll('#fdAviso').forEach(x => x.remove()); const el = document.getElementById('mcFed'); if (el) el.scrollTop = 0 });
    const v = await revisar(page); v.falla = await page.evaluate(() => /No se pudo mostrar/.test((document.getElementById('mcFed') || {}).textContent || '')); r[n] = v;
    await page.screenshot({ path: `${DIR}${w}-${modo}-${n}.png` });
    ok(!v.falla, `${w}/${modo} ${n}: la pantalla no se pudo mostrar`);
    ok(!v.ancho && !v.nFuera, `${w}/${modo} ${n}: se sale del ancho (${v.nFuera}: ${v.fuera.join(',')})`);
    ok(v.filas <= 1, `${w}/${modo} ${n}: ${v.filas} filas de pestañas`);
    ok(v.nDorados <= 2, `${w}/${modo} ${n}: dorado fuera de la acción principal (${v.nDorados}: ${v.dorados.join(',')})`);
    ok(!v.rayas.length, `${w}/${modo} ${n}: rayas amarillas (${v.rayas.join(',')})`);
    ok(!v.chicos.length, `${w}/${modo} ${n}: texto diminuto (${v.chicos.join(',')})`);
  }
  if (w === 1280 && modo === 'oscuro') out.inicio = await page.evaluate(() => { MCFedUI.cerrar(); go('home'); document.querySelector('#miH .md.federacion').click(); return { pronto: /próximamente/i.test(document.querySelector('#miH').textContent), titulo: document.querySelector('#miH h1').textContent } });
  if (w === 1280 && modo === 'oscuro') await page.screenshot({ path: `${DIR}${w}-${modo}-00-inicio-modo.png` });
  await ctx.close();
}
if (out.inicio) ok(!out.inicio.pronto && /Federación/.test(out.inicio.titulo), '8: el modo Federación del inicio sigue diciendo "Próximamente": ' + JSON.stringify(out.inicio));
await browser.close();
if (errores.length) fallas.push(`${errores.length} errores de JavaScript: ${errores.slice(0, 5).join(' | ')}`);
out.fallas = fallas; out.errores = errores.slice(0, 20); out.ok = !fallas.length; out.segundos = Math.round((Date.now() - t0) / 1000);
mkdirSync('tests/out', { recursive: true }); writeFileSync('tests/out/federacion.json', JSON.stringify(out, null, 1));
console.log(`MODO FEDERACIÓN · ${out.ok ? 'OK' : 'FALLÓ'} · ${out.segundos}s`);
out.feds.forEach(f => console.log(`1) ${f.pais} ${f.dif}/${f.des}: ${f.temps.length} temporadas en ${f.ms} ms · ${f.ini.divs} divisiones, ${f.ini.clubes} clubes · presupuesto ${f.ini.pres} · nivel 1ª ${f.ini.nivel1} · campeones ${f.temps.map(t => t.campeon).join(', ')} · ascensos/descensos ${f.temps.map(t => t.movs).join('/')} · ranking ${f.ini.ranking}→${f.temps.map(t => t.rk).join('→')} · ${f.kb} KB${f.probs.length ? ' · PROBLEMAS ' + f.probs.length : ''}`));
console.log(`1) Bolivia leyenda/bajo sin gestión: ${out.despido.fin} tras ${out.despido.temporadas} temporadas (junta ${out.despido.junta.join('→')}) · después: ${out.despido.sigue.error}`);
console.log(`1) dificultad/desarrollo (Argentina): ${Object.entries(out.dificultad).map(([k, v]) => `${k}: ${v.pres} M€, nivel ${v.nivel1}, junta ${v.junta}%`).join(' · ')}`);
const D = out.dios; console.log(`2) modo dios: sacar/agregar ok · club nuevo con plantel de ${D.club.plantel} (nivel ${D.club.fuerza}) · división nueva nivel ${D.division.lv} con ${D.division.eq} · 1ª ${D.t1.eqAntes}→20 equipos, ida y vuelta→una rueda, bajan 4: temporada 1 jugó ${D.t1.equiposJugaron} (${D.t1.pj} PJ), bajaron ${D.t1.bajan1} y subieron ${D.t1.suben1}; temporada 2 jugó ${D.t2.equipos} (${D.t2.pj} PJ), bajaron ${D.t2.bajaron.join(', ')} (últimos: ${D.t2.ultimosTabla.join(', ')}), subieron ${D.t2.suben.join(', ')}`);
if (out.partido) console.log(`3) partido v3 de la selección: ${out.partido.pend.a} ${out.partido.despues.ultimo ? out.partido.despues.ultimo.ga + '-' + out.partido.despues.ultimo.gb : '?'} ${out.partido.pend.b} (${out.partido.pend.c}) · v3 ${out.partido.fin.res && out.partido.fin.res.v3 ? 'sí' : 'NO'} · Elo ${out.partido.eloAntes}→${out.partido.despues.elo} · volvió a la federación ${out.partido.despues.fedVisible ? 'sí' : 'NO'}`);
console.log(`4) Brasil: ${out.mundial.elim} partidos de Eliminatorias (ej. ${out.mundial.ejElim.map(e => e.join(' ')).join(' / ')}) · ${out.mundial.mundial ? out.mundial.mundial.name + ': campeón ' + out.mundial.mundial.champ + ', ' + out.mundial.mundial.equipos + ' selecciones, Brasil ' + (out.mundial.mundial.brasil ? 'jugó ' + out.mundial.enMundial.length + ' partidos' : 'no clasificó') : 'SIN MUNDIAL'}`);
console.log(`5) proyectos: ${out.proyectos.hechos.join(', ')} · ${out.proyectos.club} ${out.proyectos.fzA0}→${out.proyectos.fA} (sin proyectos ${out.proyectos.fB}) · nivel 1ª ${out.proyectos.nivel1.join(' vs ')} · juveniles top5 ${out.proyectos.juv.join(' vs ')} · saldo ${out.proyectos.presA} vs ${out.proyectos.presB}`);
console.log(`6) guardar y cargar: igual ${JSON.stringify(out.guardado.firma) === JSON.stringify(out.guardado.cargada) ? 'sí' : 'NO'} · Continuar/Nueva ${out.guardado.continuar ? 'sí' : 'NO'} · carrera guardada intacta ${out.guardado.difCarrera.length ? 'cambió ' + out.guardado.difCarrera.map(d => d[0]).join(',') : 'sí'}`);
console.log(`6) nube: subida ${out.nube.kb} KB (${out.nube.comprimido}, ${out.nube.crudo} KB sin comprimir) · borrada del dispositivo y bajada igual ${out.nube.igual ? 'sí' : 'NO'}`);
console.log(`7) paneles de la carrera en la federación: ${JSON.stringify(out.panelesCarrera)} · botones tocados ${out.botones.n}, muertos ${out.botones.muertos.length}`);
console.log(`8) pantallas: ${PANTALLAS.length} × 5 anchos × 2 modos → ${DIR}`);
fallas.forEach(f => console.log('FALLA: ' + f));
process.exit(out.ok ? 0 : 1);
