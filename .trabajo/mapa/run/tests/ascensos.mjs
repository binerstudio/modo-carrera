/* MODO CARRERA 12.24.4 · MODO FEDERACIÓN · ASCENSOS DIRECTOS INDEPENDIENTES DE LOS DESCENSOS
   1) Partidas que ya existen (fronteras sin "suben"): siguen igual (los directos completan los descensos).
   2) 3 temporadas con ascensos ≠ descensos, aprobadas como cualquier cambio (rigen desde la temporada siguiente):
      - España: 1↔2 suben 4 directos + 1 reducido = 5 y bajan 3 (1ª crece 2 por temporada); 3↔4 (2 zonas arriba, 5 abajo)
        suben 5 directos + 1 reducido = 6 y bajan 10 (la 3ª pierde 4 por temporada, 2 por zona).
      - Argentina: 1↔2 suben 2 directos + 1 reducido + 1 final entre zonas = 4 y bajan 2 (2 zonas abajo).
      Cada temporada: cada nivel cambia exactamente lo previsto, cada zona tiene los equipos de su formato, nadie
      repetido ni perdido, subieron y bajaron los que dice la regla, y la temporada nueva se armó con la cantidad nueva
      (tabla, fixture y formato).
   3) Límites: nunca menos de 4 ni más de 40 equipos por zona (Uruguay achicando la 1ª y Chile agrandándola: la regla
      se recorta sola y avisa). En el editor, una regla que rompe el límite no se puede guardar.
   4) Editor (pantalla "Nivel 1 ↔ 2"): "Ascensos directos" arriba de "Descensos", con − / + independiente; resumen
      "Suben: 2 directos + 1 reducido + 1 final = 4 | Bajan: 4"; aviso de cómo cambia cada nivel; guardar crea el cambio
      pendiente. Capturas en 390 y 1280 px, oscuro y claro (tests/out/ascensos/).
   Uso: node tests/ascensos.mjs <url>                                                                               */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const DIR = 'tests/out/ascensos/'; mkdirSync(DIR, { recursive: true });
const fallas = [], out = {}, errores = [], lista = [];
const ok = (c, m, nombre) => { if (nombre) lista.push([nombre, !!c]); if (!c) fallas.push(m); return !!c };
const browser = await chromium.launch();
const ORIGEN = new globalThis.URL(URL).origin;
async function nueva(vp, modo) {
  const ctx = await browser.newContext({ viewport: vp }); const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(`${vp.width}/${modo}: ${e.message}`)); page.on('dialog', d => d.accept());
  await ctx.route(u => !u.href.startsWith(ORIGEN), r => r.abort());
  await page.addInitScript(m => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; try { if (!sessionStorage.getItem('as_ini')) { sessionStorage.setItem('as_ini', '1'); localStorage.clear(); if (m === 'claro') localStorage.setItem('mc_ajustes_v1', JSON.stringify({ modo: 'claro' })) } } catch (e) { } }, modo);
  await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1500);
  await page.evaluate(() => MCFedCargar());
  return { ctx, page };
}
/* ayudas dentro de la página */
const AYUDAS = `
  window.__tam = X => { const L = MCFedLigas; return L.niveles(X).map(lv => L.zonas(X, lv).reduce((a, d) => a + d.eq.length, 0)) };
  window.__zonas = X => { const L = MCFedLigas; return L.niveles(X).map(lv => L.zonas(X, lv).map(d => d.eq.length).join('+')).join(' | ') };
  window.__si = X => { const L = MCFedLigas; X.pend.filter(p => p.est === 'pend').forEach(p => L.votar(X, p.id)); X.pend.filter(p => p.est === 'rech').forEach(p => L.forzar(X, p.id)) };
  /* revisa una temporada cerrada y la nueva que arrancó */
  window.__chkT = (X, antes, eqAntes, H, esperado) => { const L = MCFedLigas, p = [], tam = window.__tam(X);
    const todos = X.divs.flatMap(d => d.eq); if (new Set(todos).size !== todos.length) p.push('equipos repetidos');
    const prev = new Set(eqAntes); todos.concat(X.libres).forEach(n => prev.delete(n)); if (prev.size) p.push('se perdieron ' + [...prev].slice(0, 3).join(', '));
    tam.forEach((t, i) => { if (esperado[i] != null && t !== esperado[i]) p.push('nivel ' + (i + 1) + ': ' + t + ' equipos y se esperaban ' + esperado[i] + ' (antes ' + antes[i] + ')') });
    X.divs.forEach(d => { if (d.eq.length !== d.fmt.n) p.push(d.n + ': ' + d.eq.length + ' equipos y el formato dice ' + d.fmt.n);
      /* la temporada nueva se armó con la cantidad nueva: tabla, fixture y formato */
      const tb = L.tablasDiv(X, d), filas = tb.length ? tb[0].grupos.reduce((a, g) => a + g.filas.length, 0) : 0; if (filas !== d.eq.length) p.push(d.n + ': la tabla tiene ' + filas + ' filas y la división ' + d.eq.length + ' equipos');
      const fx = L.fixture(X, d); if (!fx.length) p.push(d.n + ': sin fixture'); else { const f0 = fx[0].partidos, en = new Set(f0.flatMap(m => [m.h, m.a])); if (f0.length !== Math.floor(d.eq.length / 2) && d.fmt.tipo !== 'grupos') p.push(d.n + ': la fecha 1 tiene ' + f0.length + ' partidos para ' + d.eq.length + ' equipos'); [...en].forEach(n => { if (!d.eq.includes(n)) p.push(d.n + ': ' + n + ' juega y no es de la división') }) }
      const e = MCFormatos.validar(L.descDiv(X, d), d.eq.length); if (e.length) p.push(d.n + ': formato no válido (' + e.join(' ') + ')');
      if (d.eq.length < L.MINZ || d.eq.length > L.MAXZ) p.push(d.n + ': ' + d.eq.length + ' equipos, fuera de ' + L.MINZ + '-' + L.MAXZ) });
    return { p, tam } };
  /* una federación con reglas nuevas aprobadas (rigen desde la temporada siguiente) y 1 + 3 temporadas simuladas */
  window.__tres = async (pais, reglas, esperar) => { const L = MCFedLigas, X = await MCFed.crear({ pais, dif: 'normal', des: 'medio', obj: ['ranking'] }), r = { pais, ini: window.__zonas(X), temps: [], probs: [] };
    Object.keys(reglas).forEach(lv => L.proponer(X, 'fr', { lv: +lv, fr: Object.assign({}, X.fr[lv], reglas[lv]) })); window.__si(X);
    r.texto = X.pend.filter(p => p.t === 'fr').map(p => p.txt);
    /* temporada 0: se juega con las reglas viejas; al cerrar se aplican las nuevas */
    let res = MCFed.simularTemporada(X); r.t0 = { ok: !!(res && res.ok), zonas: window.__zonas(X), fr: Object.keys(reglas).map(lv => JSON.stringify(X.fr[lv])) };
    for (let k = 0; k < 3; k++) { const antes = window.__tam(X), eqAntes = X.divs.flatMap(d => d.eq).concat(X.libres), esp = esperar(antes, k), cuentas = Object.keys(reglas).map(lv => [+lv, L.cuentaFr(X, +lv)]);
      const zAntes = {}; X.divs.forEach(d => zAntes[d.id] = d.eq.length);
      res = MCFed.simularTemporada(X); if (!res || !res.ok) { r.probs.push('temporada ' + k + ': ' + JSON.stringify(res)); break }
      const c = window.__chkT(X, antes, eqAntes, res.hist, esp);
      /* el cambio de un nivel se reparte parejo entre sus zonas (ninguna zona cambia más de 1 que otra) */
      L.niveles(X).forEach(lv => { const dl = L.zonas(X, lv).filter(d => zAntes[d.id] != null).map(d => d.eq.length - zAntes[d.id]); if (dl.length > 1 && Math.max(...dl) - Math.min(...dl) > 1) c.p.push('nivel ' + lv + ': las zonas cambian dispar (' + dl.join(', ') + ')') });
      c.p.forEach(x => r.probs.push((X.season - 1) + ': ' + x));
      const mv = cuentas.map(([lv, cu]) => ({ lv, suben: res.hist.movs.filter(m => m[1] === lv + 1 && m[2] === lv && !/Ampliación|Reducción/.test(m[3])).length, bajan: res.hist.movs.filter(m => m[1] === lv && m[2] === lv + 1 && !/Ampliación|Reducción/.test(m[3])).length, previstos: [cu.suben, cu.bajan, cu.promo] }));
      r.temps.push({ s: res.hist.s, antes, despues: c.tam, esperado: esp, zonas: window.__zonas(X), mv, tam: res.hist.tam || [], avisos: X.inbox.filter(t => /pasa de \\d+ a \\d+ equipos|en vez de/.test(t)).slice(0, 6) }) }
    return r };`;

/* ===================== 1) partidas que ya existen ===================== */
{
  const { ctx, page } = await nueva({ width: 390, height: 844 }, 'oscuro'); await page.evaluate(AYUDAS);
  out.viejas = await page.evaluate(async () => { const L = MCFedLigas, r = {};
    for (const pais of ['Argentina', 'España']) { const X = await MCFed.crear({ pais, dif: 'normal', des: 'medio', obj: ['ranking'] });
      /* una frontera guardada antes de 12.24.4 no tiene "suben" */
      const vieja = JSON.parse(JSON.stringify(X)); Object.values(vieja.fr).forEach(f => delete f.suben); L.migrar(vieja);
      const lvs = L.niveles(vieja).slice(0, -1);
      r[pais] = { auto: lvs.every(lv => vieja.fr[lv].suben == null && L.cuentaFr(vieja, lv).auto === 1), iguales: lvs.every(lv => { const f = vieja.fr[lv], c = L.cuentaFr(vieja, lv), z = L.zonas(vieja, lv).length, infZ = L.zonas(vieja, lv + 1).length, fz = f.finZ && infZ > 1 ? 1 : 0, rd = f.red >= 2 ? 1 : 0; return c.dir === Math.max(0, f.bajan * z - fz - rd) && c.suben === c.bajan }),
        antes: window.__zonas(vieja) };
      const res = MCFed.simularTemporada(vieja); r[pais].despues = window.__zonas(vieja); r[pais].ok = !!(res && res.ok); r[pais].tam = res.hist.tam || [] }
    return r });
  for (const [p, v] of Object.entries(out.viejas)) ok(v.ok && v.auto && v.iguales && v.antes === v.despues && !v.tam.length, `1: ${p}: una partida vieja cambió (${JSON.stringify(v)})`, `Partida vieja de ${p}: ascensos automáticos = descensos, tamaños iguales (${v.despues})`);
  await ctx.close();
}

/* ===================== 2) 3 temporadas con ascensos ≠ descensos ===================== */
{
  const { ctx, page } = await nueva({ width: 390, height: 844 }, 'oscuro'); await page.evaluate(AYUDAS);
  /* España: 20 | 22 | 20+20 | 18×5 */
  out.espana = await page.evaluate(() => window.__tres('España', { 1: { suben: 4, bajan: 3, red: 4 }, 3: { suben: 5, bajan: 5, red: 4 } },
    (a) => [a[0] + 2, a[1] - 2, a[2] - 4, a[3] + 4]));
  /* Argentina: 30 | 18+18 | …: 2 directos + reducido + final = 4, bajan 2 */
  out.argentina = await page.evaluate(() => window.__tres('Argentina', { 1: { suben: 2, bajan: 2, red: 8, finZ: 1 } },
    (a) => [a[0] + 2, a[1] - 2, a[2], a[3]]));
  for (const r of [out.espana, out.argentina]) {
    ok(r.t0.ok && r.temps.length === 3 && !r.probs.length, `2: ${r.pais}: ${r.probs.slice(0, 5).join(' | ')} (${r.temps.length} temporadas)`, `${r.pais}: 3 temporadas con ascensos ≠ descensos sin errores (${r.ini} → ${r.temps.map(t => t.zonas).join(' → ')})`);
    r.temps.forEach((t, k) => {
      ok(t.despues.every((n, i) => n === t.esperado[i]), `2: ${r.pais} temporada ${k + 1}: tamaños ${t.despues} y se esperaban ${t.esperado}`, `${r.pais} temporada ${k + 1}: los niveles pasan de ${t.antes.join('/')} a ${t.despues.join('/')} (esperado ${t.esperado.join('/')})`);
      t.mv.forEach(m => ok(m.suben >= m.previstos[0] && m.suben <= m.previstos[0] + m.previstos[2] && m.bajan >= m.previstos[1] && m.bajan <= m.previstos[1] + m.previstos[2] && m.suben - m.bajan === m.previstos[0] - m.previstos[1],
        `2: ${r.pais} temporada ${k + 1} nivel ${m.lv}↔${m.lv + 1}: subieron ${m.suben} y bajaron ${m.bajan}, la regla dice ${m.previstos[0]} y ${m.previstos[1]}`, `${r.pais} temporada ${k + 1}, ${m.lv}↔${m.lv + 1}: subieron ${m.suben} y bajaron ${m.bajan} (regla: ${m.previstos[0]} y ${m.previstos[1]})`));
      ok(t.tam.length && t.avisos.some(a => /pasa de \d+ a \d+ equipos/.test(a)), `2: ${r.pais} temporada ${k + 1}: no avisó el cambio de tamaño`, `${r.pais} temporada ${k + 1}: aviso en la bandeja («${t.avisos[0] || ''}»)`);
    });
  }
  ok(/suben 5 y bajan 3/.test(out.espana.texto.join(' ')) && /suben 4 y bajan 2/.test(out.argentina.texto.join(' ')), '2: el texto del cambio pendiente no dice cuántos suben y bajan: ' + out.espana.texto.concat(out.argentina.texto).join(' | '), `Texto del cambio pendiente: «${out.argentina.texto[0]}»`);
  await ctx.close();
}

/* ===================== 3) límites (4 a 40 por zona) ===================== */
{
  const { ctx, page } = await nueva({ width: 390, height: 844 }, 'oscuro'); await page.evaluate(AYUDAS);
  /* Uruguay 16 | 14: no sube nadie y bajan 6 → la 1ª pierde 6 por temporada (16 → 10 → 4 → 4: ahí se recortan los descensos) */
  out.uruguay = await page.evaluate(() => window.__tres('Uruguay', { 1: { suben: 0, bajan: 6, red: 0, promo: 0 } }, (a) => { const d = Math.min(6, a[0] - 4); return [a[0] - d, a[1] + d] }));
  /* Chile 16 | 16: suben 12 directos y no baja nadie → la 2ª no puede quedar con menos de 4 (16 → 28 → 28: se recortan los ascensos) */
  out.chile = await page.evaluate(() => window.__tres('Chile', { 1: { suben: 12, bajan: 0, red: 0, promo: 0 } }, (a) => { const d = Math.min(12, a[1] - 4, 40 - a[0]); return [a[0] + d, a[1] - d] }));
  for (const r of [out.uruguay, out.chile]) {
    ok(r.temps.length === 3 && !r.probs.length, `3: ${r.pais}: ${r.probs.slice(0, 5).join(' | ')}`, `${r.pais}: límites respetados en 3 temporadas (${r.ini} → ${r.temps.map(t => t.zonas).join(' → ')})`);
    const recorte = r.temps.flatMap(t => t.avisos).find(a => /en vez de/.test(a));
    ok(!!recorte, `3: ${r.pais}: no avisó que recortó la regla`, `${r.pais}: la regla se recorta sola y avisa («${recorte || ''}»)`);
  }
  /* el editor no deja guardar una regla que rompe el límite */
  out.editorLimite = await page.evaluate(async () => { const L = MCFedLigas, X = await MCFed.crear({ pais: 'Chile', dif: 'normal', des: 'medio', obj: ['ranking'] }); MCFed.guardar(X);
    MCFedUI.abrir && MCFedUI.abrir(); MCFedUI._V.lv = 1; MCFedUI._V.ed = {}; MCFedUI.ir('fr');
    const k = 'fr:1'; MCFedUI.edSet(k, 'suben', 13); MCFedUI.edSet(k, 'bajan', 0);
    const el = document.getElementById('mcFed'), al = el.querySelector('[data-limite]'), b = el.querySelector('[data-pri]'); return { alerta: al ? al.textContent : '', deshabilitado: !!(b && b.disabled), proy: L.proyeccion(X, { 1: Object.assign({}, X.fr[1], { suben: 13, bajan: 0 }) }).map(o => o.mal).filter(Boolean) } });
  await page.waitForTimeout(200); await page.screenshot({ path: `${DIR}390-oscuro-limite.png` });
  { const el = await page.$('#mcFed .fdResFr'); if (el) { await el.scrollIntoViewIfNeeded(); await page.screenshot({ path: `${DIR}390-oscuro-limite-resumen.png` }) } }
  ok(/mínimo es 4/.test(out.editorLimite.alerta) && out.editorLimite.deshabilitado, '3: el editor deja guardar una regla que deja un nivel con menos de 4: ' + JSON.stringify(out.editorLimite), `Editor: regla que deja la 2ª de Chile con menos de 4 equipos → «${out.editorLimite.alerta}» y no se puede guardar`);
  await ctx.close();
}

/* ===================== 4) editor «Nivel 1 ↔ 2» (capturas) ===================== */
out.editor = {};
for (const [w, h] of [[390, 844], [1280, 800]]) for (const modo of ['oscuro', 'claro']) {
  const { ctx, page } = await nueva({ width: w, height: h }, modo); await page.evaluate(AYUDAS); const r = out.editor[`${w}-${modo}`] = {};
  await page.evaluate(async () => { const X = await MCFed.crear({ pais: 'Argentina', dif: 'normal', des: 'medio', obj: ['ranking'] }); MCFed.guardar(X); MCFedUI.abrir && MCFedUI.abrir(); MCFedUI._V.ed = {}; MCFedUI._V.lv = 1; MCFedUI.ir('fr') });
  await page.waitForTimeout(300);
  const leer = () => page.evaluate(() => { const el = document.getElementById('mcFed'), campos = [...el.querySelectorAll('.fdCampo')].map(c => (c.querySelector('.et b') || {}).textContent || '');
    const t = el.querySelector('[data-tamanos]'), b = el.querySelector('[data-pri]'), de = document.documentElement;
    return { campos, resumen: (el.querySelector('[data-resumen]') || {}).textContent || '', tamanos: t ? t.innerText : '', guardar: b ? !b.disabled : false, ancho: de.scrollWidth > innerWidth + 1,
      fuera: [...el.querySelectorAll('.fdCard *')].filter(x => { const q = x.getBoundingClientRect(); return q.width && (q.right > innerWidth + 1 || q.left < -1) }).length } });
  const mas = async (et) => { await page.evaluate(et => { const c = [...document.querySelectorAll('#mcFed .fdCampo')].find(x => ((x.querySelector('.et b') || {}).textContent || '').startsWith(et)); c.querySelector('button[aria-label="Más"]').click() }, et); await page.waitForTimeout(150) };
  const foto = async n => { await page.evaluate(() => { document.querySelectorAll('#fdAviso').forEach(x => x.remove()); const el = document.getElementById('mcFed'); if (el) el.scrollTop = 0 }); await page.screenshot({ path: `${DIR}${w}-${modo}-${n}.png`, fullPage: false });
    const el = await page.$('#mcFed .fdResFr'); if (el) { await el.scrollIntoViewIfNeeded(); await page.screenshot({ path: `${DIR}${w}-${modo}-${n}-resumen.png` }) } };
  r.ini = await leer(); await foto('1-inicial');
  await mas('Ascensos directos'); await mas('Ascensos directos'); r.suben2 = await leer(); await foto('2-suben-mas-que-bajan');
  await mas('Descensos'); await mas('Descensos'); r.iguales = await leer(); await foto('3-suben-4-bajan-4');
  /* vuelve a 2 descensos y lo guarda (queda pendiente para la temporada siguiente) */
  await page.evaluate(() => { const c = [...document.querySelectorAll('#mcFed .fdCampo')].find(x => (x.querySelector('.et b') || {}).textContent.startsWith('Descensos')); c.querySelector('button[aria-label="Menos"]').click() }); await page.waitForTimeout(120);
  await page.evaluate(() => { const c = [...document.querySelectorAll('#mcFed .fdCampo')].find(x => (x.querySelector('.et b') || {}).textContent.startsWith('Descensos')); c.querySelector('button[aria-label="Menos"]').click() }); await page.waitForTimeout(120);
  await page.evaluate(() => document.querySelector('#mcFed [data-pri]').click()); await page.waitForTimeout(250);
  r.pend = await page.evaluate(() => { const X = MCFed.actual(); return (X.pend || []).filter(p => p.t === 'fr').map(p => ({ txt: p.txt, suben: p.d.fr.suben, bajan: p.d.fr.bajan })) });
  await page.evaluate(() => MCFedUI.ir('pend')); await page.waitForTimeout(250); await foto('4-cambios-pendientes');
  await page.evaluate(() => { MCFedUI.tab('ligas', 'pir'); MCFedUI.ir('ligas') }); await page.waitForTimeout(250); await foto('5-piramide');
  r.pir = await page.evaluate(() => [...document.querySelectorAll('#mcFed .fdFr small')].map(x => x.textContent));
  const k = `${w}/${modo}`;
  ok(r.ini.campos.findIndex(c => c.startsWith('Ascensos directos')) >= 0 && r.ini.campos.findIndex(c => c.startsWith('Ascensos directos')) < r.ini.campos.findIndex(c => c.startsWith('Descensos')), `4: ${k}: "Ascensos directos" no está arriba de "Descensos" (${r.ini.campos.join(', ')})`, `${k}: «Ascensos directos» arriba de «Descensos»`);
  ok(r.ini.resumen === 'Suben: 0 directos + 1 reducido + 1 final = 2 | Bajan: 2' && !r.ini.guardar && !r.ini.tamanos, `4: ${k}: estado inicial «${r.ini.resumen}» guardar=${r.ini.guardar}`, `${k}: inicial «${r.ini.resumen}», sin aviso de tamaños`);
  ok(r.suben2.resumen === 'Suben: 2 directos + 1 reducido + 1 final = 4 | Bajan: 2' && /Nivel 1 pasa de 30 a 32 equipos/.test(r.suben2.tamanos) && /Nivel 2 \(2 zonas\) pasa de 36 a 34 equipos/.test(r.suben2.tamanos) && r.suben2.guardar, `4: ${k}: con 2 directos «${r.suben2.resumen}» / «${r.suben2.tamanos}»`, `${k}: + + en ascensos → «${r.suben2.resumen}» y «Nivel 1 pasa de 30 a 32 equipos / Nivel 2 (2 zonas) pasa de 36 a 34»`);
  ok(r.iguales.resumen === 'Suben: 2 directos + 1 reducido + 1 final = 4 | Bajan: 4' && !r.iguales.tamanos, `4: ${k}: con descensos 4 «${r.iguales.resumen}» / «${r.iguales.tamanos}»`, `${k}: + + en descensos (independiente) → «${r.iguales.resumen}», sin cambio de tamaños`);
  ok(r.pend.length === 1 && r.pend[0].suben === 2 && r.pend[0].bajan === 2 && /suben 4 y bajan 2/.test(r.pend[0].txt), `4: ${k}: guardar no creó el cambio pendiente: ${JSON.stringify(r.pend)}`, `${k}: guardar → pendiente «${r.pend[0] && r.pend[0].txt}»`);
  ok(![r.ini, r.suben2, r.iguales].some(x => x.ancho || x.fuera), `4: ${k}: algo se sale del ancho`, `${k}: nada se sale del ancho`);
  ok(r.pir.some(t => /^Suben: .* \| Bajan: /.test(t)), `4: ${k}: la pirámide no muestra el resumen (${r.pir.join(' / ')})`, `${k}: la pirámide muestra «${r.pir[0]}»`);
  await ctx.close();
}

ok(!errores.length, 'errores de JS: ' + errores.slice(0, 5).join(' | '), 'Sin errores de JavaScript');
await browser.close();
out.lista = lista; out.fallas = fallas;
writeFileSync(DIR + 'resultado.json', JSON.stringify(out, null, 1));
for (const [n, b] of lista) console.log((b ? '✓ ' : '✗ ') + n);
for (const p of [out.espana, out.argentina, out.uruguay, out.chile]) console.log(`${p.pais}: ${p.ini} → ${p.t0.zonas} (rige la regla) → ${p.temps.map(t => t.zonas).join(' → ')}`);
if (fallas.length) { console.log('\nFALLAS:\n' + fallas.join('\n')); process.exit(1) }
console.log(`\n✓ ascensos: ${lista.length} pruebas OK`);
