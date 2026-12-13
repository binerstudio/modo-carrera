/* MODO CARRERA · MODO FEDERACIÓN (12.24)
   1) Federaciones de distintos niveles y dificultades (Argentina normal/medio, Uruguay principiante/bajo, España
      experto/alto, Paraguay leyenda/medio): 5 temporadas simuladas sin errores, con una gestión mínima (proyectos
      y academias que alcancen). Además Bolivia en leyenda/bajo sin hacer nada: la junta la despide y la partida se cierra. Cada temporada: todas las divisiones con
      la cantidad de equipos de su formato, nadie repetido ni perdido, ascensos = descensos entre niveles. La dificultad y
      el desarrollo cambian el presupuesto, el nivel de los clubes y la exigencia de la junta.
   2) Editor de ligas del país: crear un club y una división, dividir en zonas, desafiliar; Apertura y Clausura con final,
      descenso por promedios con promoción, liga cerrada, playoffs, copa con todas las divisiones en cancha neutral,
      cupos, cupo de extranjeros y cambios, quita de puntos, reparto de TV, exportar/importar una plantilla y una
      votación que rechaza un cambio (y forzarlo). Todo rige la temporada siguiente y se verifica jugando.
   3) Un partido de la selección con el motor v3 (MCPartido, el mismo del modo carrera), con la pantalla de la federación.
   4) Eliminatorias y Mundial 2030 (Brasil, que no es sede): se juegan las fechas FIFA hasta el Mundial.
   5) Los proyectos de infraestructura cambian de verdad el nivel (misma federación con y sin proyecto).
   6) Guardar y cargar (se recarga la página); las carreras guardadas no se tocan; una partida de la versión anterior se migra.
   7) Ninguna conferencia, celebración ni aviso del modo carrera tapa este modo; ningún botón muerto.
   8) Capturas de cada pantalla en 390, 430, 1280, 1440 y 1920 px, oscuro y claro (tests/out/federacion/), con la
      auditoría de diseño de la etapa B (nada afuera, una fila de pestañas, dorado solo en la acción principal).
   Uso: node tests/federacion.mjs <url>                                                                             */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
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
  window.__antes = X => { const pedido = {}, bajan = {}; X.divs.forEach(d => { pedido[d.lv] = (pedido[d.lv] || 0) + d.fmt.n }); Object.keys(X.fr || {}).forEach(lv => { const f = X.fr[lv]; bajan[lv] = f.cerrada ? 0 : f.bajan * X.divs.filter(d => d.lv === +lv).length }); return { eq: X.divs.flatMap(d => d.eq).concat(X.libres), pedido, bajan } };
  /* confirmar los cambios pendientes: se votan los grandes y, si la votación los rechaza, se fuerzan (menos el que se pida) */
  window.__si = (X, salvo) => { const L = MCFedLigas; X.pend.filter(p => p.est === 'pend').forEach(p => L.votar(X, p.id)); X.pend.filter(p => p.est === 'rech' && p.id !== salvo).forEach(p => L.forzar(X, p.id)) };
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

/* ===================== 2) editor de ligas del país ===================== */
/* 2a) Argentina: crear un club y una división, dividir la 1ª en zonas, desafiliar un club; una votación que rechaza un
       cambio (la liga cerrada) y forzar un cambio rechazado (baja la relación); todo rige la temporada siguiente */
{
  const { ctx, page } = await nueva({ width: 390, height: 844 }, 'oscuro');
  await page.evaluate(CHEQUEO);
  out.dios = await page.evaluate(async () => { const L = MCFedLigas, r = {};
    const X = await MCFed.crear({ pais: 'Argentina', dif: 'normal', des: 'medio', obj: ['divisiones'] });
    const d1 = X.divs.find(d => d.lv === 1), lvs0 = L.niveles(X), ult = lvs0[lvs0.length - 1], N = 'Atlético Pampa Nueva', antes = L.todos(X).slice();
    const c = MCFed.crearClub(X, { n: N, c1: '#0b6e4f', c2: '#f2f2f2', est: 'Estadio del Bosque', cap: 15000, ciudad: 'Junín', div: d1.id }); const pl = MCFed.plantel(X, N);
    r.club = { ok: c.ok, yaJuega: !!L.divDe(X, N), pend: X.pend.some(p => p.t === 'club+' && p.d.n === N && p.d.div === d1.id), datos: X.nuevos[N], plantel: pl.length, pos: [...new Set(pl.map(p => p.pos))].sort(), fuerza: MCFed.fuerza(X, N) };
    r.repetido = MCFed.crearClub(X, { n: 'River Plate', div: d1.id }).error || null;
    const sac = d1.eq[d1.eq.length - 1]; r.quitar = MCFed.quitarEquipo(X, sac); r.sacadoSigue = d1.eq.includes(sac);
    const nd = MCFed.crearDivision(X, { n: 'Liga Regional del Sur', lv: ult + 1, equipos: 8 }); r.nd = nd;
    L.proponer(X, 'dividir', { div: d1.id, zonas: 2 });
    r.antesDeCerrar = { divs: X.divs.length, n1: L.zonas(X, 1).length, pend: X.pend.map(p => p.txt) };
    /* la liga cerrada: los clubes de abajo votan en contra */
    const pR = L.proponer(X, 'fr', { lv: 1, fr: Object.assign({}, X.fr[1], { cerrada: 1 }) }); L.votar(X, pR.id); r.voto = { est: pR.est, voto: pR.voto };
    window.__si(X, pR.id); r.estados = X.pend.map(p => [p.t, p.est, p.voto ? p.voto.si + '-' + p.voto.no : '']);
    /* forzar el rechazado (sobre una copia): baja la relación con los clubes y con la junta */
    const Y = JSON.parse(JSON.stringify(X)), prom = Z => { const v = L.todos(Z).map(n => MCFed.sat(Z, n)); return Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10 };
    const f0 = { sat: prom(Y), junta: Y.junta }; const ef = L.forzar(Y, pR.id); r.forzar = { error: ef, antes: f0, despues: { sat: prom(Y), junta: Y.junta }, est: Y.pend.find(p => p.id === pR.id).est };
    MCFed.guardar(X);
    /* temporada 1 */
    const s1 = MCFed.simularTemporada(X), H = s1.hist, ND = X.divs.find(d => d.n === 'Liga Regional del Sur'), lvsF = L.niveles(X), todos = L.todos(X);
    const fxOk = X.divs.every(d => { const vis = new Set(L.fixture(X, d).flatMap(f => f.partidos.flatMap(p => [p.h, p.a]))); return d.S && d.eq.every(n => vis.has(n)) });
    const tbOk = X.divs.every(d => { const t = L.tablasDiv(X, d)[0]; return t && t.grupos.reduce((a, g) => a + g.filas.length, 0) === d.eq.length });
    r.t1 = { ok: s1.ok, cambios: H.cambios, clubLv: (L.divDe(X, N) || {}).lv, sacado: !L.divDe(X, sac) && X.borrados.some(b => b[0] === sac), nueva: ND ? { lv: ND.lv, eq: ND.eq.length, ultima: ND.lv === lvsF[lvsF.length - 1] } : null,
      zonas1: L.zonas(X, 1).map(d => d.n + ' ' + d.eq.length), cerrada: X.fr[1].cerrada, rechSigue: X.pend.some(p => p.id === pR.id && p.est === 'rech'), repetidos: todos.length - new Set(todos).size,
      perdidos: antes.filter(n => n !== sac && !todos.includes(n)), tamanos: X.divs.filter(d => d.eq.length !== d.fmt.n).map(d => d.n), fxOk, tbOk, frs: Object.keys(X.fr).length === lvsF.length - 1 };
    /* temporada 2: la división nueva y las zonas se juegan, con ascensos y descensos */
    const s2 = MCFed.simularTemporada(X), ND2 = X.divs.find(d => d.n === 'Liga Regional del Sur') || ND;
    r.t2 = { ok: s2.ok, nuevaJugo: ND.ult && ND.ult.t.length, nuevaMovs: s2.hist.movs.filter(m => m[1] === ND.lv || m[2] === ND.lv).length, zonas: L.zonas(X, 1).map(d => d.ult ? d.n + ': ' + d.ult.campeon + ' (' + d.ult.t.length + ')' : d.n + ': -'),
      pjZona: L.zonas(X, 1).map(d => d.ult ? d.ult.t[0][1] : 0), repetidos: L.todos(X).length - new Set(L.todos(X)).size, tamanos: X.divs.filter(d => d.eq.length !== d.fmt.n).map(d => d.n), clubLv: (L.divDe(X, N) || {}).lv };
    MCFed.guardar(X); return r });
  const D = out.dios;
  ok(D.club.ok && !D.club.yaJuega && D.club.pend && D.club.datos.col[0] === '#0b6e4f' && D.club.datos.est === 'Estadio del Bosque' && D.club.plantel >= 18 && D.club.pos.length === 4, '2: el club nuevo no quedó bien (o entró sin esperar a la temporada siguiente): ' + JSON.stringify(D.club));
  ok(!!D.repetido, '2: dejó crear un club con el nombre de uno real');
  ok(!D.quitar && D.sacadoSigue && D.nd.ok && D.antesDeCerrar.n1 === 1, '2: los cambios estructurales se aplicaron antes de terminar la temporada: ' + JSON.stringify(D.antesDeCerrar));
  ok(D.voto.est === 'rech' && D.voto.voto && D.voto.voto.no > D.voto.voto.si, '2: la votación de la liga cerrada no la rechazó: ' + JSON.stringify(D.voto));
  ok(!D.forzar.error && D.forzar.est === 'forz' && D.forzar.despues.sat < D.forzar.antes.sat && D.forzar.despues.junta < D.forzar.antes.junta, '2: forzar un cambio rechazado no bajó la relación: ' + JSON.stringify(D.forzar));
  ok(D.t1.ok && D.t1.clubLv === 1 && D.t1.sacado && D.t1.nueva && D.t1.nueva.eq === 8 && D.t1.nueva.ultima && D.t1.zonas1.length === 2 && !D.t1.cerrada && D.t1.rechSigue, '2: los cambios no se aplicaron al cerrar la temporada: ' + JSON.stringify(D.t1));
  ok(!D.t1.repetidos && !D.t1.perdidos.length && !D.t1.tamanos.length && D.t1.fxOk && D.t1.tbOk && D.t1.frs, '2: la temporada siguiente quedó mal armada (fixture, tablas o tamaños): ' + JSON.stringify(D.t1));
  ok(D.t2.ok && D.t2.nuevaJugo === 8 && D.t2.nuevaMovs >= 2 && D.t2.zonas.length === 2 && D.t2.pjZona.every(x => x >= 14) && !D.t2.repetidos && !D.t2.tamanos.length, '2: la división nueva o las zonas no se jugaron bien: ' + JSON.stringify(D.t2));
  await ctx.close();
}
/* 2b) Uruguay, 5 temporadas cambiando el formato: Apertura y Clausura con final, descenso por promedios con promoción,
       una división nueva, la copa con todas las divisiones en cancha neutral, cupo de extranjeros y cambios; después
       liga cerrada entre 2ª y 3ª y playoffs en la 2ª; una quita de puntos. Se mira fixture, tablas, ascensos y cupos. */
{
  const { ctx, page } = await nueva({ width: 390, height: 844 }, 'oscuro');
  await page.evaluate(CHEQUEO);
  out.formatos = await page.evaluate(async () => { const L = MCFedLigas, FM = MCFormatos, r = { temps: [] };
    const X = await MCFed.crear({ pais: 'Uruguay', dif: 'normal', des: 'medio', obj: ['ranking'] }); const d1 = X.divs.find(d => d.lv === 1), d2 = X.divs.find(d => d.lv === 2);
    r.ini = X.divs.map(d => d.n + ' ' + d.eq.length + ' ' + d.fmt.tipo);
    const chk = (s, H) => { const t = L.todos(X), p = []; if (t.length !== new Set(t).size) p.push('repetidos'); X.divs.forEach(d => { if (d.eq.length !== d.fmt.n) p.push(d.n + ' tamaño') });
      L.niveles(X).slice(0, -1).forEach(lv => { const fr = X.fr[lv]; if (!fr) p.push('sin frontera ' + lv) }); if (!X.divs.every(d => d.S)) p.push('división sin temporada'); return p };
    L.proponer(X, 'fmt', { div: d1.id, fmt: { tipo: 'cortos', final: 1, ruedas: 1 } });
    L.proponer(X, 'reg', { div: d1.id, reg: Object.assign({}, d1.reg, { extC: 3, cambios: 3 }) });
    L.proponer(X, 'fr', { lv: 1, fr: Object.assign({}, X.fr[1], { por: 'promedios', promN: 3, bajan: 2, promo: 1, red: 0, finZ: 0, cerrada: 0 }) });
    MCFed.crearDivision(X, { n: 'Segunda Amateur', lv: 3, equipos: 10 });
    const c0 = X.copas.find(c => c.tipo === 'copa'); L.proponer(X, 'copa', { id: c0.id, copa: { n: c0.n, tipo: 'copa', niveles: 'todas', fmt: { tipo: 'ko', partidos: 1, final: 1, sede: 'neutral' }, premio: c0.premio, ide: c0.ide, activo: 1 } });
    window.__si(X);
    /* temporada 1 (formato real): los cambios rigen desde la 2 */
    let s = MCFed.simularTemporada(X); r.temps.push({ s: s.hist.s, ok: s.ok, probs: chk(), cambios: s.hist.cambios, movs: s.hist.movs.length });
    const D1 = X.divs.find(d => d.lv === 1); const fx = L.fixture(X, D1), ap = fx.filter(f => f.fase === 'Apertura');
    r.fx = { fases: D1.S.fases.map(f => f.nombre), cortos: D1.S.desc.cortos || null, fechasAp: ap.length, n: D1.eq.length, porFecha: ap.every(f => f.partidos.length === D1.eq.length / 2 && new Set(f.partidos.flatMap(p => [p.h, p.a])).size === D1.eq.length), divs: X.divs.map(d => d.n + ' ' + d.lv + ' ' + d.eq.length),
      copa: X.copas.find(c => c.id === c0.id).S ? X.copas.find(c => c.id === c0.id).S.equipos.length : 0, total: L.todos(X).length, sede: (X.copas.find(c => c.id === c0.id).S || { desc: {} }).desc.sede };
    /* quita de puntos: rige ya en la tabla */
    const vict = D1.eq[0], fila = () => (L.tablasDiv(X, D1)[0].grupos.flatMap(g => g.filas).find(f => f.name === vict) || {}).pts; const p0 = fila(); L.sancionar(X, vict, 'puntos', 6); r.sancion = { antes: p0, despues: fila() };
    /* temporada 2: Apertura/Clausura, promedios, promoción, copa de todas las divisiones, reglas */
    s = MCFed.simularTemporada(X); const H = s.hist, D1b = X.divs.find(d => d.n === D1.n) || D1;
    const reg1 = X.reg.filter(x => x[1] === 1 && x[0] <= H.s).map(x => [x[0], x[2], x[3], x[4]]), pr = FM.promedios(reg1, 3, H.s, D1.ult.fin), peores = FM.ordenDescenso(D1.ult.fin, pr, 2).slice(-2);
    const bajaron = H.movs.filter(m => m[1] === 1 && m[2] === 2).map(m => m[0]), subieron = H.movs.filter(m => m[1] === 2 && m[2] === 1).map(m => m[0]);
    r.t2 = { ok: s.ok, probs: chk(), cortos: H.cortos, cc: D1.ult.cc, campeon: D1.ult.campeon, fases: D1.ult.fases, final: D1.ult.fases.includes('Final'), peores, ultimosTabla: D1.ult.fin.slice(-2), bajaron, subieron, llaves: H.llaves.map(k => k.nombre + ': ' + (k.ganador || k.w || '')), promo: H.llaves.filter(k => /Promoci/.test(k.nombre)).length,
      copa: H.copa, total: L.todos(X).length, rec1: D1.ult.rec, rec2: X.divs.find(d => d.lv === 2).ult.rec, cupos: H.cupos, fin1: D1.ult.fin.slice(0, 6) };
    /* liga cerrada entre 2ª y 3ª y playoffs en la 2ª (rigen desde la 3) */
    const d2b = X.divs.find(d => d.lv === 2); L.proponer(X, 'fr', { lv: 2, fr: Object.assign({}, X.fr[2], { cerrada: 1 }) }); L.proponer(X, 'fmt', { div: d2b.id, fmt: { tipo: 'playoff', po: 4 } }); window.__si(X);
    s = MCFed.simularTemporada(X); r.temps.push({ s: s.hist.s, ok: s.ok, probs: chk(), cambios: s.hist.cambios, movs: s.hist.movs.length });
    s = MCFed.simularTemporada(X); const H4 = s.hist, d2c = X.divs.find(d => d.lv === 2);
    r.t4 = { ok: s.ok, probs: chk(), cerrada: X.fr[2].cerrada, movs23: H4.movs.filter(m => (m[1] === 2 && m[2] === 3 || m[1] === 3 && m[2] === 2) && !/Reducci|Ampliaci/.test(m[3] || '')).length, movs12: H4.movs.filter(m => m[1] === 1 && m[2] === 2).length,
      po: d2c.ult.po, fases2: d2c.ult.fases, campeon2: d2c.ult.campeon, primero2: d2c.ult.t[0][0] };
    s = MCFed.simularTemporada(X); r.temps.push({ s: s.hist.s, ok: s.ok, probs: chk(), movs: s.hist.movs.length });
    r.season = X.season; return r });
  const R = out.formatos;
  ok(R.temps.every(t => t.ok && !t.probs.length) && R.t2.ok && R.t4.ok && !R.t2.probs.length && !R.t4.probs.length && R.season >= 2031, '2: Uruguay no jugó 5 temporadas sin errores: ' + JSON.stringify([R.temps, R.t2.probs, R.t4.probs]));
  ok(R.fx.fases[0] === 'Apertura' && R.fx.cortos && R.fx.cortos.final && R.fx.fechasAp === R.fx.n - 1 && R.fx.porFecha && R.fx.divs.length === 3, '2: el fixture de la temporada siguiente no es Apertura/Clausura de una rueda o falta la división nueva: ' + JSON.stringify(R.fx));
  ok(R.fx.copa === R.fx.total && R.fx.sede === 'neutral' && R.t2.copa && R.t2.copa.n === R.t2.total, '2: la copa no tiene a todas las divisiones en cancha neutral: ' + JSON.stringify([R.fx, R.t2.copa]));
  ok(R.t2.cortos && R.t2.cc && R.t2.cc.apertura && R.t2.cc.clausura && (R.t2.cc.apertura === R.t2.cc.clausura ? R.t2.campeon === R.t2.cc.apertura : R.t2.final), '2: Apertura/Clausura con final no se jugó bien: ' + JSON.stringify([R.t2.cc, R.t2.fases, R.t2.campeon]));
  ok(R.t2.peores.every(n => R.t2.bajaron.includes(n)) && R.t2.bajaron.length >= 2 && R.t2.bajaron.length <= 3 && R.t2.subieron.length === R.t2.bajaron.length, '2: el descenso por promedios no bajó a los peores promedios: ' + JSON.stringify([R.t2.peores, R.t2.bajaron, R.t2.subieron]));
  ok(R.t2.promo === 1, '2: no se jugó la promoción: ' + JSON.stringify(R.t2.llaves));
  ok(R.t2.rec1.pj > 100 && R.t2.rec1.extMax <= 3 && R.t2.rec1.cambiosMax <= 3 && !R.t2.rec1.viol && R.t2.rec2.cambiosMax > 3, '2: el cupo de extranjeros o de cambios no se respetó: ' + JSON.stringify([R.t2.rec1, R.t2.rec2]));
  ok(R.t2.cupos.length >= 2 && R.t2.cupos.every(c => c.clubes.length >= 1) && R.t2.cupos[0].clubes[0] === (R.t2.cupos[0].rep ? R.t2.cupos[0].clubes[0] : R.t2.fin1[0]), '2: los cupos no salen de la tabla: ' + JSON.stringify([R.t2.cupos, R.t2.fin1]));
  ok(R.sancion.despues === R.sancion.antes - 6, '2: la quita de puntos no se ve en la tabla: ' + JSON.stringify(R.sancion));
  ok(R.t4.cerrada && R.t4.movs23 === 0 && R.t4.movs12 >= 2, '2: la liga cerrada dejó subir o bajar: ' + JSON.stringify(R.t4));
  ok(R.t4.po && R.t4.fases2.length >= 2, '2: la 2ª no jugó playoffs: ' + JSON.stringify(R.t4));
  await ctx.close();
}
/* 2c) Chile: el reparto de la TV cambia las finanzas; exportar e importar una plantilla */
{
  const { ctx, page } = await nueva({ width: 390, height: 844 }, 'oscuro');
  await page.evaluate(CHEQUEO);
  out.tv = await page.evaluate(async () => { const L = MCFedLigas, r = {};
    const X = await MCFed.crear({ pais: 'Chile', dif: 'normal', des: 'medio', obj: ['ranking'] }), Y = JSON.parse(JSON.stringify(X));
    const d = X.divs.find(x => x.lv === 1); r.rep0 = d.eco.rep; L.aplicar(X, 'reparto', { div: d.id, rep: 'merito' }); L.aplicar(Y, 'reparto', { div: d.id, rep: 'igualitario' });
    const f0 = Object.fromEntries(d.eq.map(n => [n, L.club(X, n).fin]));
    MCFed.simularTemporada(X); const dX = X.divs.find(x => x.id === d.id), fin = dX.ult.fin, pri = fin[0], ult = fin[fin.length - 1];
    MCFed.simularTemporada(Y); const dY = Y.divs.find(x => x.id === d.id);
    r.merito = { pri, ult, tvPri: L.club(X, pri).tv, tvUlt: L.club(X, ult).tv, finUlt: L.club(X, ult).fin, finUlt0: f0[ult] };
    r.igual = { mismoOrden: JSON.stringify(dY.ult.fin) === JSON.stringify(fin), tvPri: L.club(Y, pri).tv, tvUlt: L.club(Y, ult).tv, finUlt: L.club(Y, ult).fin, finPri: L.club(Y, pri).fin, finPriM: L.club(X, pri).fin };
    /* plantilla: Chile con la 1ª en fase campeonato/descenso, 3 descensos y otro nombre → se exporta → otra partida la importa */
    L.aplicar(X, 'fmt', { div: d.id, fmt: { tipo: 'fases', camp: 6, arrastre: 'mitad' } }); L.aplicar(X, 'fr', { lv: 1, fr: Object.assign({}, X.fr[1], { bajan: 3 }) }); L.identidad(X, 'div', d.id, { n: 'Liga Austral', c1: '#003399', forma: Object.keys(L.FORMAS)[1] });
    const txt = L.exportar(X, 'Chile con fases'); r.plantillaKB = Math.round(txt.length / 1024 * 10) / 10;
    const Z = await MCFed.crear({ pais: 'Chile', dif: 'normal', des: 'medio', obj: ['ranking'] }); r.malo = [L.importar(Z, 'no es json').error, L.importar(Z, '{"tipo":"otra"}').error];
    const im = L.importar(Z, txt); window.__si(Z); r.importar = { ok: im.ok, gran: im.p && im.p.gran, est: Z.pend.find(p => p.id === im.p.id).est, divsAntes: Z.divs.map(x => x.n) };
    const sZ = MCFed.simularTemporada(Z), z1 = Z.divs.find(x => x.lv === 1);
    r.importada = { ok: sZ.ok, cambios: sZ.hist.cambios, n: z1.n, tipo: z1.fmt.tipo, c1: z1.ide.c1, bajan: Z.fr[1].bajan, divs: Z.divs.map(x => x.n + ' ' + x.eq.length) };
    const sZ2 = MCFed.simularTemporada(Z); r.importada.fases = Z.divs.find(x => x.n === 'Liga Austral').ult.fases; r.importada.bajaron = sZ2.hist.movs.filter(m => m[1] === 1 && m[2] === 2).length;
    r.importada.jugo = (Z.divs.find(x => x.lv === 1).ult || {}).po; r.importada.ok2 = sZ2.ok;
    return r });
  const T = out.tv;
  ok(T.merito.tvPri > T.merito.tvUlt && T.igual.mismoOrden && Math.abs(T.igual.tvPri - T.igual.tvUlt) < .01 && T.igual.tvUlt > T.merito.tvUlt && T.igual.finUlt > T.merito.finUlt, '2: el reparto de la TV no cambió las finanzas de los clubes: ' + JSON.stringify(T));
  ok(T.malo.every(Boolean) && T.importar.ok && T.importar.gran && ['conf', 'forz'].includes(T.importar.est), '2: importar una plantilla no quedó como cambio pendiente: ' + JSON.stringify([T.malo, T.importar]));
  ok(T.importada.ok && T.importada.n === 'Liga Austral' && T.importada.tipo === 'fases' && T.importada.c1 === '#003399' && T.importada.bajan === 3 && T.importada.ok2 && T.importada.bajaron >= 3 && T.importada.fases.includes('Segunda fase'), '2: la plantilla importada no se aplicó o no se jugó: ' + JSON.stringify(T.importada));
  /* una partida guardada con la versión anterior del modo (sin editor de ligas) se abre, se migra y se sigue jugando */
  const V1 = JSON.parse(readFileSync('tests/referencias/federacion-v1.json', 'utf8'));
  out.migracion = await page.evaluate(v1 => { const L = MCFedLigas, viejo = JSON.parse(v1.v); localStorage.setItem(v1.k, v1.v); const X = MCFed.abrir(viejo.id);
    const r = { v: viejo.v, season: X.season, slot: X.slot, mismos: JSON.stringify(viejo.divs.map(d => d.eq)) === JSON.stringify(X.divs.map(d => d.eq)), fr: Object.keys(X.fr).length, ligas: X.divs.every(d => d.S), copas: X.copas.length, cupos: X.cupos.length, pres: X.pres === viejo.pres, hist: X.hist.length === viejo.hist.length };
    const a = MCFed.simularTemporada(X), b = MCFed.simularTemporada(X); const t = L.todos(X); r.sim = [a.ok, b.ok, a.hist.movs.length, b.hist.movs.length]; r.repetidos = t.length - new Set(t).size; r.seasonDespues = X.season; return r }, V1);
  ok(out.migracion.v === 1 && out.migracion.mismos && out.migracion.fr >= 1 && out.migracion.ligas && out.migracion.copas >= 1 && out.migracion.cupos >= 1 && out.migracion.pres && out.migracion.hist && out.migracion.sim[0] && out.migracion.sim[1] && !out.migracion.repetidos, '6: la partida de la versión anterior no se migró o no se sigue jugando: ' + JSON.stringify(out.migracion));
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
    const X0 = MCFed.actual() || MCFed.abrir(MCFed.ultima()); MCFedLigas.proponer(X0, 'fr', { lv: 1, fr: Object.assign({}, X0.fr[1], { bajan: 3 }) }); MCFedLigas.proponer(X0, 'dividir', { div: X0.divs[1].id, zonas: 2 }); MCFed.guardar(X0);
    const id = X0.id, copia = localStorage.getItem('mc_fed_' + id), muertos = [], vistos = {}; let n = 0;
    const firma = () => { const el = document.getElementById('mcFed'); return (el ? el.innerHTML.length + '|' + el.className + '|' + el.innerHTML.slice(0, 4000) : 'x') + '|' + (document.getElementById('fdAviso') || {}).textContent + '|' + document.body.dataset.page + '|' + localStorage.getItem('mc_fed_' + id) };
    const VISTAS = [['main'], ['sel', 'conv'], ['sel', 'once'], ['sel', 'part'], ['sel', 'juv'], ['sel', 'tor'], ['ligas', 'pir'], ['ligas', 'copas'], ['ligas', 'cupos'], ['ligas', 'cal'], ['ligas', 'plant'], ['fr'],
      ['div', 'tabla'], ['div', 'fx'], ['div', 'eq'], ['div', 'fmt'], ['div', 'reg'], ['div', 'eco'], ['div', 'ide'], ['div', 'hist'], ['club'], ['nuevoClub'], ['nuevaDiv'], ['libres'], ['copa'], ['pend'], ['juv'], ['infra'], ['comp'], ['clubes'], ['obj'], ['rank'], ['presu'], ['hist']];
    const preparar = ([v, t]) => { localStorage.setItem('mc_fed_' + id, copia); MCFed.abrir(id); document.querySelectorAll('#fdAviso').forEach(x => x.remove()); MCFedUI._V.previo = ['main'];
      if (v === 'div') { MCFedUI._V.div = MCFed.actual().divs[0].id; MCFedUI._V.tab.div = t } else if (t) MCFedUI._V.tab[v] = t; if (v === 'club') MCFedUI._V.club = MCFed.actual().divs[0].eq[0]; if (v === 'fr') MCFedUI._V.lv = 1; if (v === 'copa') MCFedUI._V.copa = MCFed.actual().copas[0].id; MCFedUI._V.ed = {}; MCFedUI._V.cmp = null; MCFedUI.ir(v) };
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
  /* 13.0 (estadio): el amarillo #F2C230 es el acento único (pestaña activa, AVANZAR, puntos del carrusel, estado elegido);
     lo que no puede haber es otro dorado (degradés de oro, ocres) fuera de la acción principal */
  const acento = s => { const c = rgb(s); return !!c && Math.abs(c.r * 255 - 242) <= 8 && Math.abs(c.g * 255 - 194) <= 8 && Math.abs(c.b * 255 - 48) <= 10 }, oroOtro = s => oro(s) && !acento(s);
  const raiz = [...document.querySelectorAll('.ebPan')].filter(vis).pop() || document.body;
  const todos = [...raiz.querySelectorAll('*')].filter(vis);
  const scrollX = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return true } return false };
  const fuera = todos.filter(e => { const r = e.getBoundingClientRect(); return r.right > W + 1 && !scrollX(e) }).map(e => e.tagName + '.' + (typeof e.className === 'string' ? e.className.split(' ')[0] : ''));
  const filas = todos.filter(e => e.getAttribute('role') === 'tablist'); const anid = filas.filter(f => !filas.some(g => g !== f && g.contains(f)));
  const PRI = '[data-pri], .eb-pri, .m12-cta, .pp, .gold, .btn.primary, .mdCel';
  const dorados = todos.filter(e => { const c = getComputedStyle(e); if (e.closest(PRI)) return false; if (e.closest('canvas,svg,.badge-wrap,.club-badge,.m12-av,.flag,img,.ecFlag')) return false;
    return oroOtro(c.backgroundColor) || /gradient/.test(c.backgroundImage) && (c.backgroundImage.match(/rgba?\([^)]+\)/g) || []).some(oroOtro) }).map(e => e.tagName + '.' + (typeof e.className === 'string' ? e.className.split(' ').slice(0, 2).join('.') : ''));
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
  ['13-ligas-piramide', () => { MCFedUI.tab('ligas', 'pir'); MCFedUI.ir('ligas') }],
  ['14-ligas-copas', () => MCFedUI.tab('ligas', 'copas')],
  ['15-ligas-cupos', () => MCFedUI.tab('ligas', 'cupos')],
  ['16-ligas-calendario', () => MCFedUI.tab('ligas', 'cal')],
  ['17-ligas-plantillas', () => MCFedUI.tab('ligas', 'plant')],
  ['18-ascensos-descensos', () => { MCFedUI._V.lv = 1; MCFedUI.ir('fr') }],
  ['19-division-tabla', () => { MCFedUI.div(MCFed.actual().divs[0].id); MCFedUI.tab('div', 'tabla') }],
  ['20-division-fixture', () => MCFedUI.tab('div', 'fx')],
  ['21-division-clubes', () => MCFedUI.tab('div', 'eq')],
  ['22-division-formato', () => MCFedUI.tab('div', 'fmt')],
  ['23-division-reglas', () => MCFedUI.tab('div', 'reg')],
  ['24-division-economia', () => MCFedUI.tab('div', 'eco')],
  ['25-division-identidad', () => MCFedUI.tab('div', 'ide')],
  ['26-division-historia', () => MCFedUI.tab('div', 'hist')],
  ['27-club', () => { MCFedUI._V.club = MCFed.actual().divs[0].ult ? MCFed.actual().divs[0].ult.t[0][0] : MCFed.actual().divs[0].eq[0]; MCFedUI.ir('club') }],
  ['28-nuevo-club', () => MCFedUI.ir('nuevoClub')],
  ['29-nueva-division', () => MCFedUI.ir('nuevaDiv')],
  ['30-copa', () => { MCFedUI._V.copa = MCFed.actual().copas[0].id; MCFedUI.ir('copa') }],
  ['31-cambios-pendientes', () => MCFedUI.ir('pend')],
  ['32-juvenil', () => MCFedUI.ir('juv')],
  ['33-infraestructura', () => MCFedUI.ir('infra')],
  ['34-competiciones', () => MCFedUI.ir('comp')],
  ['35-clubes', () => MCFedUI.ir('clubes')],
  ['36-objetivos', () => MCFedUI.ir('obj')],
  ['37-ranking', () => MCFedUI.ir('rank')],
  ['38-presupuesto', () => MCFedUI.ir('presu')],
  ['39-historial', () => MCFedUI.ir('hist')],
  ['40-temporada-cerrada', () => MCFedUI.ir('resumen')]
];
out.pantallas = {};
for (const [w, h] of (process.env.FD_ANCHOS ? JSON.parse(process.env.FD_ANCHOS) : [[390, 844], [430, 932], [1280, 800], [1440, 900], [1920, 1080]])) for (const modo of ['oscuro', 'claro']) {
  const { ctx, page } = await nueva({ width: w, height: h }, modo); const r = out.pantallas[`${w}-${modo}`] = {};
  /* una federación con 2 temporadas jugadas, un club creado y un proyecto en marcha, parada en la fecha de octubre */
  await page.evaluate(async () => { const X = await MCFed.crear({ pais: 'Argentina', dif: 'normal', des: 'medio', obj: ['ranking', 'mundial', 'juvenil'] }); MCFed.simularTemporada(X); MCFed.simularTemporada(X);
    MCFed.crearClub(X, { n: 'Atlético Pampa Nueva', c1: '#0b6e4f', c2: '#f2f2f2', div: X.divs[0].id }); MCFed.iniciarProyecto(X, 'entrenadores');
    MCFedLigas.proponer(X, 'fr', { lv: 1, fr: Object.assign({}, X.fr[1], { por: 'promedios' }) }); MCFedLigas.proponer(X, 'reparto', { div: X.divs[0].id, rep: 'igualitario' }); MCFedLigas.votar(X, X.pend[X.pend.length - 1].id);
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
const D = out.dios, R = out.formatos, T = out.tv;
console.log(`2) Argentina: club nuevo con plantel de ${D.club.plantel} (nivel ${D.club.fuerza}) queda pendiente y entra en la 1ª la temporada siguiente · división nueva nivel ${D.t1.nueva && D.t1.nueva.lv} con ${D.t1.nueva && D.t1.nueva.eq} clubes · 1ª dividida en ${D.t1.zonas1.join(' / ')} · votación liga cerrada: ${D.voto.est} (${D.voto.voto.si} a ${D.voto.voto.no}) · forzar: relación ${D.forzar.antes.sat}→${D.forzar.despues.sat}, junta ${D.forzar.antes.junta}→${D.forzar.despues.junta} · temporada 2: ${D.t2.zonas.join(' · ')}, la nueva jugó con ${D.t2.nuevaJugo} y tuvo ${D.t2.nuevaMovs} ascensos/descensos`);
console.log(`2) Uruguay 5 temporadas: Apertura ${R.t2.cc.apertura}, Clausura ${R.t2.cc.clausura}, campeón ${R.t2.campeon} (${R.t2.fases.join(' → ')}) · promedios: peores ${R.t2.peores.join(', ')} → bajaron ${R.t2.bajaron.join(', ')}; subieron ${R.t2.subieron.join(', ')} · ${R.t2.llaves.join(' · ')} · copa de todas las divisiones: ${R.t2.copa.n} clubes, campeón ${R.t2.copa.campeon} · extranjeros máx ${R.t2.rec1.extMax}/3, cambios máx ${R.t2.rec1.cambiosMax}/3 (2ª: ${R.t2.rec2.cambiosMax}/5) · cupos ${R.t2.cupos.map(c => c.comp + ': ' + c.clubes.join(', ')).join(' · ')} · quita de 6 puntos ${R.sancion.antes}→${R.sancion.despues} · liga cerrada 2ª/3ª: ${R.t4.movs23} movimientos · playoffs 2ª: ${R.t4.fases2.join(' → ')}, campeón ${R.t4.campeon2} (1º de la tabla ${R.t4.primero2})`);
console.log(`2) Chile TV: por mérito ${T.merito.pri} ${T.merito.tvPri} M€ y ${T.merito.ult} ${T.merito.tvUlt} M€ · igualitario ${T.igual.tvPri}/${T.igual.tvUlt} M€ · caja del último ${T.merito.finUlt} vs ${T.igual.finUlt} M€ · plantilla ${T.plantillaKB} KB importada: ${T.importada.divs.join(', ')}, ${T.importada.fases.join(' → ')}, bajaron ${T.importada.bajaron}`);
console.log(`6) partida de la versión anterior: migrada ${out.migracion.mismos ? 'con los mismos clubes' : 'CAMBIÓ'} · ${out.migracion.fr} fronteras, ${out.migracion.copas} copas, ${out.migracion.cupos} cupos · 2 temporadas más ${out.migracion.sim.slice(0, 2).every(Boolean) ? 'ok' : 'FALLÓ'}`);
if (out.partido) console.log(`3) partido v3 de la selección: ${out.partido.pend.a} ${out.partido.despues.ultimo ? out.partido.despues.ultimo.ga + '-' + out.partido.despues.ultimo.gb : '?'} ${out.partido.pend.b} (${out.partido.pend.c}) · v3 ${out.partido.fin.res && out.partido.fin.res.v3 ? 'sí' : 'NO'} · Elo ${out.partido.eloAntes}→${out.partido.despues.elo} · volvió a la federación ${out.partido.despues.fedVisible ? 'sí' : 'NO'}`);
console.log(`4) Brasil: ${out.mundial.elim} partidos de Eliminatorias (ej. ${out.mundial.ejElim.map(e => e.join(' ')).join(' / ')}) · ${out.mundial.mundial ? out.mundial.mundial.name + ': campeón ' + out.mundial.mundial.champ + ', ' + out.mundial.mundial.equipos + ' selecciones, Brasil ' + (out.mundial.mundial.brasil ? 'jugó ' + out.mundial.enMundial.length + ' partidos' : 'no clasificó') : 'SIN MUNDIAL'}`);
console.log(`5) proyectos: ${out.proyectos.hechos.join(', ')} · ${out.proyectos.club} ${out.proyectos.fzA0}→${out.proyectos.fA} (sin proyectos ${out.proyectos.fB}) · nivel 1ª ${out.proyectos.nivel1.join(' vs ')} · juveniles top5 ${out.proyectos.juv.join(' vs ')} · saldo ${out.proyectos.presA} vs ${out.proyectos.presB}`);
console.log(`6) guardar y cargar: igual ${JSON.stringify(out.guardado.firma) === JSON.stringify(out.guardado.cargada) ? 'sí' : 'NO'} · Continuar/Nueva ${out.guardado.continuar ? 'sí' : 'NO'} · carrera guardada intacta ${out.guardado.difCarrera.length ? 'cambió ' + out.guardado.difCarrera.map(d => d[0]).join(',') : 'sí'}`);
console.log(`6) nube: subida ${out.nube.kb} KB (${out.nube.comprimido}, ${out.nube.crudo} KB sin comprimir) · borrada del dispositivo y bajada igual ${out.nube.igual ? 'sí' : 'NO'}`);
console.log(`7) paneles de la carrera en la federación: ${JSON.stringify(out.panelesCarrera)} · botones tocados ${out.botones.n}, muertos ${out.botones.muertos.length}`);
console.log(`8) pantallas: ${PANTALLAS.length} × 5 anchos × 2 modos → ${DIR}`);
fallas.forEach(f => console.log('FALLA: ' + f));
process.exit(out.ok ? 0 : 1);
