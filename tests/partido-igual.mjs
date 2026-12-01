/* MODO CARRERA 12.19 · EL PARTIDO DEL TORNEO Y DEL ONLINE ES EL MISMO QUE EL DEL MODO CARRERA
   Se juegan EN VIVO, en un navegador real, tres partidos hasta el final:
     1) carrera: un partido normal del modo carrera (la referencia);
     2) torneo personalizado: creado con el asistente, ▶ del primer partido → JUGAR;
     3) liga online: un partido armado con el núcleo del servidor (mismos equipos, semilla y motor v3 determinista) que se
        abre como lo abre la liga (MCLigas → MCPartido).
   En cada uno se controla:
     - que se monte la MISMA pantalla del partido de la carrera (#match con la cancha 2D canvas.m2d dentro de #m2dHost,
       las 4 cámaras TV / Cenital / Seguimiento / Táctica, pantalla completa, velocidades x1 x2 x4, las pestañas) y el
       menú "¿Cómo querés ver el partido?" con Partido completo / Mejores jugadas / Simular partido;
     - que NO aparezca la vista de puntitos vieja (.zvisor / #mcTor.visorsolo) y que MCVisorV3 ya no exista;
     - que el reloj avance y llegue al 90 (o más) y el partido termine;
     - torneo: que el resultado quede guardado en el torneo; online: que el resultado en vivo sea el del servidor;
     - que la carrera de mentira no deje nada: no hay carrera abierta después y lo guardado queda igual.
   Capturas (tests/out): partido-<carrera|torneo|online>-<tv|cen|seg|tac>.png y la comparación lado a lado
   comparar-partido-<cámara>.png (carrera | torneo | online), más partido-<...>-menu.png y -final.png.
   Uso: node tests/partido-igual.mjs <url de index.html>                                                                */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
mkdirSync('tests/out', { recursive: true });
const fallas = [], errores = [], out = {};
const ok = (c, m) => { if (!c) fallas.push(m) };
const browser = await chromium.launch();
const CAMS = [['tv', 'TV'], ['seg', 'Seguimiento'], ['cen', 'Cenital'], ['tac', 'Táctica']];

async function nueva() {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 } }); const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
  await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
  await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1500);
  await page.evaluate(() => { localStorage.removeItem('mc_torneos_v1'); localStorage.setItem('mc_ver_partido', JSON.stringify({ modo: 'completo', min: 3, tipos: ['goles', 'penales', 'peligro', 'atajadas'] })); localStorage.setItem('mc_cam', 'tv') });
  return { ctx, page };
}
/* lo que tiene la pantalla del partido (para comparar que sea la misma en los tres) */
const pantalla = page => page.evaluate(() => {
  const M = document.getElementById('m12M'), host = document.getElementById('m2dHost'), cv = host && host.querySelector('canvas.m2d');
  const txt = s => [...(M ? M.querySelectorAll(s) : [])].map(b => (b.textContent || '').trim()).filter(Boolean);
  return { pagina: (document.querySelector('.page.active') || {}).id, m12M: !!M, host: !!host, lienzo: cv ? { w: cv.clientWidth, h: cv.clientHeight } : null,
    camaras: [...document.querySelectorAll('#m12M [data-c]')].map(b => b.dataset.c), pantallaCompleta: !!document.querySelector('#m12M [data-fs]'),
    velocidades: txt('button').filter(t => /^x[124]$/.test(t)), pestanas: txt('.tbs button').slice(0, 6),
    v3: !!(window.MC2D && MC2D.estado && MC2D.estado().v3), puntitos: !!document.querySelector('.zvisor, #mcTor.visorsolo'), visorViejo: typeof window.MCVisorV3 !== 'undefined' };
});
const minuto = page => page.evaluate(() => ({ min: match ? match.minute : null, lbl: match ? String(match.lbl || '') : '', fase: match ? match.phase : null, fin: !!(match && (match.done || match.phase === 'done')), h: match && match.h, a: match && match.a }));
/* el menú del modo carrera: se elige Partido completo (3 minutos) y JUGAR */
async function menuYJugar(page, nom) {
  await page.waitForSelector('#sheet .vp #vpJugar', { timeout: 15000 });
  const menu = await page.evaluate(() => [...document.querySelectorAll('#sheet .vp-op > b')].map(b => b.textContent.trim()));
  out[nom].menu = menu; ok(menu.length === 3 && /Partido completo/.test(menu[0]) && /Mejores jugadas/.test(menu[1]) && /Simular partido/.test(menu[2]), nom + ': el menú no es Partido completo / Mejores jugadas / Simular: ' + JSON.stringify(menu));
  await page.screenshot({ path: `tests/out/partido-${nom}-menu.png` });
  await page.click('#sheet .vp-op[data-m="completo"]'); await page.$eval('#vpRango', e => { e.value = '3'; e.dispatchEvent(new Event('input')) });
  await page.click('#vpJugar');
}
/* juega en vivo: mide que el reloj avance, saca las 4 cámaras y sigue (a x4) hasta el final */
async function jugarEnVivo(page, nom) {
  const O = out[nom]; O.reloj = [];
  /* el reloj tiene que moverse solo (en el video quedaba clavado en 1') */
  const t0 = Date.now(); let m0 = (await minuto(page)).min;
  while (Date.now() - t0 < 120000) { await page.waitForTimeout(3000); const m = await minuto(page); O.reloj.push(m.min); if (m.min >= 20) break }
  ok(O.reloj.length && O.reloj[O.reloj.length - 1] > (m0 || 0) && O.reloj[O.reloj.length - 1] >= 5, nom + ': el reloj no avanza: ' + JSON.stringify(O.reloj));
  O.pantalla = await pantalla(page);
  for (const [k] of CAMS) {
    await page.click(`#m12M [data-c="${k}"]`); await page.waitForTimeout(1600);
    O['cam_' + k] = await page.evaluate(k => !!document.querySelector(`#m12M [data-c="${k}"].on`), k); ok(O['cam_' + k], nom + ': no se activó la cámara ' + k);
    const el = await page.$('#m12M'); await el.screenshot({ path: `tests/out/partido-${nom}-${k}.png` });
  }
  await page.click('#m12M [data-c="tv"]');
  await page.evaluate(() => { const b = [...document.querySelectorAll('#m12M button')].find(x => x.textContent.trim() === 'x4'); if (b) b.click() });
  const t1 = Date.now(); let fin = null;
  while (Date.now() - t1 < 900000) { await page.waitForTimeout(5000); const m = await minuto(page); O.reloj.push(m.min); if (m.fin) { fin = m; break } }
  O.fin = fin; ok(fin && fin.min >= 90, nom + ': el partido no terminó o el minuto no llegó al 90: ' + JSON.stringify(fin || O.reloj.slice(-5)));
  await page.waitForTimeout(1200); await page.screenshot({ path: `tests/out/partido-${nom}-final.png` });
  return fin;
}

/* ---------- 1) carrera ---------- */
{ const { ctx, page } = await nueva(); out.carrera = {};
  await page.evaluate(() => { go('newcareer'); const c = document.getElementById('country'); c.value = 'España'; fillClubs(); document.getElementById('clubChoice').value = 'Sevilla';
    document.getElementById('manager').value = 'Prueba'; createCareer(); openMatch(); go('match'); mcVerPartido() });
  await menuYJugar(page, 'carrera'); await jugarEnVivo(page, 'carrera'); await ctx.close() }

/* ---------- 2) torneo personalizado ---------- */
{ const { ctx, page } = await nueva(); const O = out.torneo = {};
  const k0 = await page.evaluate(() => Object.keys(localStorage).sort());
  await page.evaluate(() => MCTorneos.abrir({ nuevo: true })); await page.waitForSelector('#mcTor .pasos');
  await page.fill('#mcTor #tNom', 'Copa de Prueba'); await page.click('#mcTor .tp >> nth=0');
  await page.click('#mcTor .nav2 .sig'); await page.click('#mcTor .bt2 button:has-text("Al azar")'); await page.click('#mcTor .nav2 .sig'); await page.click('#mcTor .nav2 .sig');
  await page.click('#mcTor .sig.fin'); await page.waitForTimeout(400);
  const fila = await page.$('#mcTor .zfx:has(.zpl)'); O.par = await fila.evaluate(f => [...f.querySelectorAll('.e b')].map(b => b.textContent));
  await (await fila.$('.zpl')).click(); await page.waitForSelector('#mcTor .zsim:has-text("JUGAR")');
  O.previaSinModos = await page.evaluate(() => !document.querySelector('#mcTor .zvo'));
  await page.click('#mcTor .zsim:has-text("JUGAR")');
  await page.waitForFunction(() => window.MCPartido && MCPartido.activo() && document.getElementById('m2dHost'), null, { timeout: 20000 });
  O.estado = await page.evaluate(() => MCPartido.estado()); O.titulo = await page.evaluate(() => (document.querySelector('#m12M .cp') || {}).textContent || '');
  ok(/Copa de Prueba/.test(O.titulo), 'torneo: el partido no muestra el nombre del torneo: ' + O.titulo);
  await menuYJugar(page, 'torneo'); const fin = await jugarEnVivo(page, 'torneo');
  await page.waitForFunction(() => MCPartido.estado() && MCPartido.estado().res, null, { timeout: 10000 }).catch(() => { });
  O.res = await page.evaluate(() => { const r = MCPartido.estado() && MCPartido.estado().res; return r && { gl: r.gl, gv: r.gv, minuto: r.minuto, v3: r.v3 && [r.v3.h, r.v3.a] } });
  await page.click('#mcPartBarra button'); await page.waitForTimeout(800);
  O.guardado = await page.evaluate(par => { const T = MCTorneos.obtener(MCTorneos._int.V().id), d = T && T.pre && T.pre[par[0] + '|' + par[1]]; return d ? { m: d.m, gh: d.gh, ga: d.ga, vivo: d.vivo } : null }, O.par);
  O.vuelta = await page.evaluate(() => ({ torneo: !!document.getElementById('mcTor') && getComputedStyle(document.getElementById('mcTor')).display !== 'none', resumen: !!document.querySelector('#mcTor .zsc2'), career: typeof career !== 'undefined' ? career : 'x', match: typeof match !== 'undefined' ? match : 'x', barra: !!document.getElementById('mcPartBarra') }));
  ok(O.res && O.guardado && O.guardado.m === 'v3' && O.guardado.vivo === 1 && O.guardado.gh === O.res.gl && O.guardado.ga === O.res.gv, 'torneo: el resultado no quedó guardado: ' + JSON.stringify({ res: O.res, g: O.guardado }));
  ok(O.vuelta.torneo && O.vuelta.resumen && O.vuelta.career === null && O.vuelta.match === null && !O.vuelta.barra, 'torneo: no volvió bien al torneo: ' + JSON.stringify(O.vuelta));
  const k1 = await page.evaluate(() => Object.keys(localStorage).sort()); O.clavesNuevas = k1.filter(k => !k0.includes(k));
  ok(O.clavesNuevas.every(k => /^mc_torneos_v1$|^mc_ver_partido$|^mc_cam$|^mc_tor/.test(k)), 'torneo: la carrera de mentira dejó cosas guardadas: ' + JSON.stringify(O.clavesNuevas));
  await page.screenshot({ path: 'tests/out/partido-torneo-vuelta.png' }); await ctx.close() }

/* ---------- 3) liga online ---------- */
{ const { ctx, page } = await nueva(); const O = out.online = {};
  O.srv = await page.evaluate(async () => { await MCLigas.cargar(); const m = await import(new URL('supabase/functions/liga-online/nucleo.js', document.baseURI).href);
    const js = []; let id = 1; for (const c of ['Betis', 'Sevilla']) rosterFor(c).forEach(r => js.push({ id: id++, club: c, nombre: r[0], pos: r[1], grl: r[2], edad: r[3] }));
    const semilla = 'partido-igual|1|Betis|Sevilla';
    const P = m.simularPartidoV3({ semilla, local: 'Betis', visitante: 'Sevilla', neutral: false, jugadores: js, alineaciones: {} });
    window.__P = Object.assign({ local: 'Betis', visitante: 'Sevilla', semilla, fecha: 0 }, P); return { gl: P.gl, gv: P.gv } });
  await page.evaluate(() => MCLigas._verPartidoV3(window.__P));
  await page.waitForFunction(() => window.MCPartido && MCPartido.activo() && document.getElementById('m2dHost'), null, { timeout: 20000 });
  O.estado = await page.evaluate(() => MCPartido.estado());
  ok(O.estado && O.estado.forzado, 'online: el partido no se abrió con los datos del servidor: ' + JSON.stringify(O.estado));
  await menuYJugar(page, 'online'); const fin = await jugarEnVivo(page, 'online');
  O.vivo = fin && { gl: fin.h, gv: fin.a };
  ok(O.vivo && O.vivo.gl === O.srv.gl && O.vivo.gv === O.srv.gv, 'online: el resultado en vivo no es el del servidor: ' + JSON.stringify({ vivo: O.vivo, srv: O.srv }));
  await page.click('#mcPartBarra button'); await page.waitForTimeout(800);
  O.vuelta = await page.evaluate(() => ({ verificado: MCLigas._estado().verificado, hoja: MCLigas._estado().hoja, career: typeof career !== 'undefined' ? career : 'x' }));
  ok(O.vuelta.verificado === true && O.vuelta.hoja === 'partido' && O.vuelta.career === null, 'online: al volver no quedó verificado: ' + JSON.stringify(O.vuelta));
  await ctx.close() }

/* ---------- la misma pantalla en los tres ---------- */
const P = n => out[n].pantalla || {};
for (const n of ['carrera', 'torneo', 'online']) {
  const p = P(n); ok(p.pagina === 'match' && p.m12M && p.host && p.lienzo && p.lienzo.w > 200 && p.v3, n + ': no se montó la pantalla del partido de la carrera: ' + JSON.stringify(p));
  ok(!p.puntitos && !p.visorViejo, n + ': sigue la vista de puntitos: ' + JSON.stringify(p));
  ok(JSON.stringify(p.camaras) === JSON.stringify(['tv', 'cen', 'seg', 'tac']) && p.pantallaCompleta, n + ': faltan cámaras o pantalla completa: ' + JSON.stringify(p.camaras));
  if (n !== 'carrera') { const c = P('carrera'); for (const k of ['camaras', 'velocidades', 'pestanas', 'lienzo']) ok(JSON.stringify(p[k]) === JSON.stringify(c[k]), n + ': ' + k + ' distinto del modo carrera: ' + JSON.stringify([p[k], c[k]])) }
}
/* comparación lado a lado (carrera | torneo | online) por cámara */
{ const ctx = await browser.newContext({ viewport: { width: 1240, height: 700 } }); const page = await ctx.newPage();
  for (const [k, t] of CAMS) {
    const img = n => 'data:image/png;base64,' + readFileSync(`tests/out/partido-${n}-${k}.png`).toString('base64');
    await page.setContent(`<body style="margin:0;background:#0b1220;font:600 18px system-ui;color:#fff"><div style="display:flex;gap:10px;padding:10px">${['carrera', 'torneo', 'online'].map(n => `<div style="flex:1"><div style="padding:6px 0;color:#f3c84b">${n === 'carrera' ? 'Modo carrera' : n === 'torneo' ? 'Torneo personalizado' : 'Liga online'} · cámara ${t}</div><img src="${img(n)}" style="width:100%"></div>`).join('')}</div></body>`);
    await page.screenshot({ path: `tests/out/comparar-partido-${k}.png`, fullPage: true });
  }
  await ctx.close() }

await browser.close();
const errs = errores.filter(e => !/net::|Failed to fetch|NetworkError|Load failed/i.test(e));
ok(!errs.length, 'errores de la página: ' + errs.slice(0, 5).join(' | '));
writeFileSync('tests/out/partido-igual.json', JSON.stringify({ out, fallas, errores: errs }, null, 1));
console.log(JSON.stringify({ carrera: out.carrera && out.carrera.fin, torneo: out.torneo && { fin: out.torneo.fin, res: out.torneo.res, guardado: out.torneo.guardado }, online: out.online && { srv: out.online.srv, vivo: out.online.vivo, vuelta: out.online.vuelta } }));
if (fallas.length) { console.log('FALLAS:\n- ' + fallas.join('\n- ')); process.exit(1) }
console.log('OK: el partido del torneo y del online es el mismo componente que el del modo carrera, en vivo hasta el final');
