/* MODO CARRERA · LIGAS ONLINE CONTRA EL SUPABASE REAL (a mano; 3 cuentas de prueba ya confirmadas, misma contraseña)
   Variables: MC_LR_A, MC_LR_B, MC_LR_C (emails) y MC_LR_PASS.
   A crea la liga con el asistente (pantallas), B se une con el link de invitación eligiendo club, C se une con el código
   y elige club después (el club con dueño no se puede elegir). A empieza la liga; B la tiene abierta y le llega por
   tiempo real. A juega su partido con "Mejores jugadas": lo resuelve la función del servidor (Deno, v3) y el navegador
   lo vuelve a simular IGUAL. B y C juegan → la jornada avanza sola. Mercado: oferta B→A aceptada y otra rechazada.
   Seguridad: B no puede editar la liga de A, escribir resultados ni jugadores, responder ofertas ajenas, leer secretos
   ni borrar la liga. Deja la liga creada (para probar el tick a mano) y escribe su id en tests/out/ligas-real.json.
   Uso: MC_LR_A=... MC_LR_B=... MC_LR_C=... MC_LR_PASS=... node tests/ligas-real.mjs <url>                         */
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
const URL0 = process.argv[2] || 'http://localhost:8080/index.html';
const EA = process.env.MC_LR_A, EB = process.env.MC_LR_B, EC = process.env.MC_LR_C, PASS = process.env.MC_LR_PASS;
if (!EA || !EB || !EC || !PASS) { console.log('LIGAS REAL · SALTEADA (faltan MC_LR_A/B/C o MC_LR_PASS)'); process.exit(0) }
const fallas = [], out = {}, errores = []; const ok = (c, m) => { if (!c) fallas.push(m); return !!c };
mkdirSync('tests/out', { recursive: true });
const browser = await chromium.launch();
async function nueva(email, url) { const ctx = await browser.newContext({ viewport: { width: 393, height: 852 } }); const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(email + ': ' + e.message)); page.on('dialog', d => d.accept());
  await page.addInitScript(() => { window.__compartido = []; Object.defineProperty(navigator, 'share', { value: d => { window.__compartido.push(d); return Promise.resolve() }, configurable: true }) });
  await page.goto(URL0, { waitUntil: 'load' }); await page.evaluate(() => window.MCLigas && MCLigas.cargar && MCLigas.cargar()).catch(() => null); await page.waitForTimeout(1200);
  await page.evaluate(async ([e, p]) => MCNube.entrar(e, p), [email, PASS]);
  if (url) { await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(1500) }
  return { ctx, page } }
const espera = (pg, f, a, ms) => pg.waitForFunction(f, a, { timeout: ms || 30000 }).catch(() => null);
const clic = async (pg, s) => { await pg.click(s); await pg.waitForTimeout(200) };
const R0 = (pg, f, a) => pg.evaluate(async ([f, a]) => { try { return await MCNube.rpc(f, a) } catch (e) { return { ERROR: e.message } } }, [f, a]);
const err = (pg, f, a) => pg.evaluate(async ([f, a]) => { try { const r = await (new Function('a', 'return (' + f + ')(a)'))(a); return 'pasó: ' + JSON.stringify(r).slice(0, 80) } catch (e) { return e.message } }, [f.toString(), a]);
const A = await nueva(EA), pa = A.page;
try {
  /* ---- A crea la liga con el asistente ---- */
  await pa.evaluate(() => MCLigas.abrir('crear')); await pa.fill('#lNom', 'Prueba real ' + Date.now().toString(36)); await pa.fill('#lDesc', 'Liga de prueba automática (se borra sola).');
  await clic(pa, '#mcLig .lnav .lbtn'); await pa.selectOption('#mcLig .lfld:nth-child(2) select', '6'); await pa.waitForTimeout(150); await clic(pa, '#mcLig .lflechas .oro');
  const eq = await pa.evaluate(() => MCLigas._estado().f.equipos.slice()); await pa.selectOption('#mcLig .lfld.tu select', eq[0]); await pa.waitForTimeout(150);
  await clic(pa, '#mcLig .lnav .lbtn'); await clic(pa, '#mcLig .lop:has-text("Solo ida")'); await clic(pa, '#mcLig .lnav .lbtn'); await clic(pa, '#mcLig .lnav .lbtn'); await clic(pa, '#mcLig .lbtn.grande');
  await espera(pa, () => MCLigas._estado().p === 'creada' && MCLigas._datos().liga, null, 60000);
  const L = await pa.evaluate(() => { const c = MCLigas._datos().liga; return { id: c.id, codigo: c.codigo, equipos: c.equipos, reglas: c.reglas, jugadores: c.jugadores.length, miClub: MCLigas._datos().miClub } });
  out.liga = { id: L.id, codigo: L.codigo, jugadores: L.jugadores, club: L.miClub, reglas: L.reglas };
  ok(/^[A-Z0-9]{7}$/.test(L.codigo) && L.jugadores >= 6 * 14 && L.miClub === eq[0] && L.reglas.hora === 20, 'crear la liga: ' + JSON.stringify(out.liga));
  await clic(pa, '#mcLig .linv2 .lbtn'); out.compartido = await pa.evaluate(() => window.__compartido[0]); ok(out.compartido && out.compartido.url.endsWith('?unirse=' + L.codigo), 'compartir');
  /* ---- B: link de invitación, elige club ---- */
  const B = await nueva(EB, URL0 + '?unirse=' + L.codigo), pb = B.page;
  await espera(pb, () => window.MCLigas && MCLigas._datos().ver);
  out.bLink = await pb.evaluate(() => ({ p: MCLigas._estado().p, cod: MCLigas._estado().codigo, tomado: [...document.querySelectorAll('#mcLig .lclubs .n')].map(x => x.textContent) }));
  ok(out.bLink.p === 'unirse' && out.bLink.cod === L.codigo && !out.bLink.tomado.includes(eq[0]), 'B: el link no abrió Unirse o se ofrece el club de A: ' + JSON.stringify(out.bLink));
  await pb.click(`#mcLig .lclubs button:has-text("${eq[1]}")`); await clic(pb, '#mcLig .lbtn.grande'); await espera(pb, () => MCLigas._estado().p === 'liga' && MCLigas._datos().miClub);
  out.bClub = await pb.evaluate(() => MCLigas._datos().miClub); ok(out.bClub === eq[1], 'B no quedó con ' + eq[1]);
  /* ---- C: código, sin club, después elige; el de A no ---- */
  const C = await nueva(EC), pc = C.page;
  out.cUnion = await pc.evaluate(async c => MCNube.rpc('unirse_liga', { p_codigo: c }), L.codigo);
  out.cRepetido = await err(pc, a => MCNube.rpc('elegir_club', { p_comp: a[0], p_club: a[1] }), [L.id, eq[0]]);
  out.cElige = await pc.evaluate(async a => MCNube.rpc('elegir_club', { p_comp: a[0], p_club: a[1] }), [L.id, eq[2]]);
  ok(out.cUnion.id === L.id && !out.cUnion.club && /ya lo eligió otro/.test(out.cRepetido) && out.cElige === eq[2], 'C: unirse/elegir: ' + JSON.stringify([out.cUnion, out.cRepetido, out.cElige]));
  /* ---- tiempo real: B con la liga abierta ---- */
  await pb.evaluate(() => MCLigas._tab('resumen')); await espera(pb, () => MCLigas._rt() && MCLigas._rt().unido, null, 15000);
  /* ---- A empieza ---- */
  await pa.evaluate(id => { MCLigas.abrir('principal'); MCLigas._abrirLiga(id) }, L.id); await espera(pa, () => MCLigas._datos().liga && MCLigas._datos().liga.miembros.length === 3);
  await clic(pa, '#mcLig .laviso .lbtn:has-text("Empezar liga")'); await espera(pa, () => MCLigas._datos().liga && MCLigas._datos().liga.estado === 'en_juego', null, 30000);
  await espera(pb, () => MCLigas._datos().liga && MCLigas._datos().liga.estado === 'en_juego', null, 20000);
  out.rtB = await pb.evaluate(() => ({ rt: MCLigas._rt(), estado: MCLigas._datos().liga.estado }));
  ok(out.rtB.rt && out.rtB.rt.unido && out.rtB.rt.eventos > 0 && out.rtB.estado === 'en_juego', 'tiempo real: a B no le llegó el inicio: ' + JSON.stringify(out.rtB));
  out.plazo = await pa.evaluate(() => MCLigas._datos().liga.fecha_limite); ok(out.plazo && new Date(out.plazo).getUTCHours() === 20, 'plazo de la jornada: ' + out.plazo);
  /* ---- A juega EN VIVO, en la pantalla del partido del modo carrera (MCPartido): servidor (Deno) vs navegador ---- */
  const t0 = Date.now();
  await espera(pa, () => document.querySelector('#mcLig .lmio .lbtn'), null, 15000); await clic(pa, '#mcLig .lmio .lbtn'); await clic(pa, '#mcLig .lbtn.grande');
  await espera(pa, () => (window.MCPartido && MCPartido.activo() && document.querySelector('#sheet .vp #vpJugar')) || MCLigas._estado().hoja === 'partido' || /esperando|Alineación enviada/i.test(document.body.textContent), null, 90000);
  out.aJugo = await pa.evaluate(() => ({ partido: !!(window.MCPartido && MCPartido.activo()), forzado: !!(MCPartido.estado() && MCPartido.estado().forzado), cancha: !!document.querySelector('#m2dHost canvas.m2d') })); out.aJugo.ms = Date.now() - t0;
  if (out.aJugo.partido) {
    await pa.click('#sheet .vp-op[data-m="completo"]'); await pa.$eval('#vpRango', e => { e.value = '3'; e.dispatchEvent(new Event('input')) }); await pa.click('#vpJugar');
    await pa.waitForTimeout(15000); out.aJugo.min15s = await pa.evaluate(() => match.minute); await pa.screenshot({ path: 'tests/out/ligas-real-partido.png' });
    await pa.evaluate(() => { const b = [...document.querySelectorAll('#m12M button')].find(x => x.textContent.trim() === 'x4'); if (b) b.click() });
    await espera(pa, () => MCPartido.estado() && MCPartido.estado().res, null, 900000);
    out.aJugo.fin = await pa.evaluate(() => { const r = MCPartido.estado().res; return { min: r.minuto, gl: r.gl, gv: r.gv } });
    await pa.click('#mcPartBarra button'); await espera(pa, () => !MCPartido.activo(), null, 15000) }
  Object.assign(out.aJugo, await pa.evaluate(() => ({ verificado: MCLigas._estado().verificado, hoja: MCLigas._estado().hoja })));
  ok(!out.aJugo.partido || (out.aJugo.forzado && out.aJugo.cancha && out.aJugo.min15s > 0 && out.aJugo.fin.min >= 90 && out.aJugo.verificado === true), 'A: el partido en vivo no llegó al 90 o no dio lo del servidor: ' + JSON.stringify(out.aJugo));
  /* ---- B y C juegan (simular) ---- */
  for (const pg of [pb, pc]) out['juega_' + (pg === pb ? 'B' : 'C')] = await pg.evaluate(async id => { const r = await MCNube.fn('liga-online', { accion: 'jugar', competencia: id, alineacion: {} }); return { estado: r.estado, res: r.partido ? r.partido.gl + '-' + r.partido.gv : null, motor: r.partido && r.partido.equipos && r.partido.equipos.motor } }, L.id);
  /* si A jugaba contra un usuario quedó esperando: ahora vuelve a pedir */
  out.aDeNuevo = await pa.evaluate(async id => { const r = await MCNube.fn('liga-online', { accion: 'jugar', competencia: id, alineacion: {} }); return r.estado }, L.id);
  const ps = await pa.evaluate(async id => MCNube.rest('comp_partidos', 'select=fecha,local,visitante,gl,gv,semilla,equipos,neutral&competencia=eq.' + id), L.id);
  out.partidosJ1 = ps.length; const nu = await pa.evaluate(async () => { const m = await import(new URL('supabase/functions/liga-online/nucleo.js', document.baseURI).href); return !!m });
  out.verificados = await pa.evaluate(async ps => { const m = await import(new URL('supabase/functions/liga-online/nucleo.js', document.baseURI).href); return ps.filter(p => p.equipos && p.equipos.motor === 'v3').map(p => { const r = m.jugarEquiposV3(p.equipos.local, p.equipos.visitante, p.semilla, p.neutral, false); return r.h === p.gl && r.a === p.gv }) }, ps);
  ok(out.verificados.length >= 2 && out.verificados.every(Boolean), 'los partidos v3 del servidor no se re-simulan igual en el navegador: ' + JSON.stringify(out.verificados));
  /* A vuelve a ver su partido de la jornada 1 ("Ver el partido"): se abre la pantalla del partido; simulado da lo mismo */
  await pa.evaluate(() => MCLigas._reintentar()); await pa.waitForTimeout(1500);
  await pa.evaluate(async () => { const c = MCLigas._datos().liga, mc = MCLigas._datos().miClub, p = c.partidos.find(x => x.fecha === 0 && (x.local === mc || x.visitante === mc));
    MCLigas._verPartido(0, p.local, p.visitante); await new Promise(r => setTimeout(r, 300)); MCLigas._repetir() });
  await espera(pa, () => window.MCPartido && MCPartido.activo() && document.querySelector('#sheet .vp #vpJugar'), null, 20000);
  /* en vivo (Partido completo, 3 min, después a x4) hasta el final */
  await pa.click('#sheet .vp-op[data-m="completo"]'); await pa.$eval('#vpRango', e => { e.value = '3'; e.dispatchEvent(new Event('input')) }); await pa.click('#vpJugar');
  await pa.waitForTimeout(15000); const min15 = await pa.evaluate(() => match.minute); await pa.screenshot({ path: 'tests/out/ligas-real-partido.png' });
  await pa.evaluate(() => { const b = [...document.querySelectorAll('#m12M button')].find(x => x.textContent.trim() === 'x4'); if (b) b.click() });
  await espera(pa, () => MCPartido.estado() && MCPartido.estado().res, null, 900000); await pa.screenshot({ path: 'tests/out/ligas-real-final.png' });
  await pa.click('#mcPartBarra button'); await espera(pa, () => !MCPartido.activo(), null, 15000);
  out.repeticion = await pa.evaluate(() => ({ verificado: MCLigas._estado().verificado, vivo: MCLigas._estado().ultimoVivo, puntitos: !!document.querySelector('.zvisor, #mcTor.visorsolo') })); out.repeticion.min15s = min15;
  ok(out.repeticion.verificado === true && !out.repeticion.puntitos && out.repeticion.min15s > 0 && out.repeticion.vivo && out.repeticion.vivo.minuto >= 90, 'A: la repetición no dio lo del servidor: ' + JSON.stringify(out.repeticion));
  await espera(pa, () => MCLigas._datos().liga.fecha === 1, null, 20000); await pa.evaluate(() => MCLigas._reintentar()); await pa.waitForTimeout(1500);
  out.fecha = await pa.evaluate(() => MCLigas._datos().liga.fecha); ok(out.fecha === 1 && out.partidosJ1 === 3, 'la jornada no avanzó sola: ' + JSON.stringify([out.fecha, out.partidosJ1]));
  /* ---- mercado ---- */
  const js = await pb.evaluate(async a => MCNube.rest('comp_jugadores', 'select=id,club,nombre,valor&competencia=eq.' + a[0] + '&club=eq.' + encodeURIComponent(a[1]) + '&order=grl.asc'), [L.id, eq[0]]);
  const o1 = await pb.evaluate(async a => MCNube.rpc('ofertar', { p_comp: a[0], p_jugador: a[1].id, p_monto: a[1].valor }), [L.id, js[0]]);
  const o2 = await pb.evaluate(async a => MCNube.rpc('ofertar', { p_comp: a[0], p_jugador: a[1].id, p_monto: a[1].valor }), [L.id, js[1]]);
  out.ofertas = [o1.estado, o2.estado, await pa.evaluate(async id => MCNube.rpc('responder_oferta', { p_oferta: id, p_acepta: true }), o1.id), await pa.evaluate(async id => MCNube.rpc('responder_oferta', { p_oferta: id, p_acepta: false }), o2.id)];
  const dueños = await pa.evaluate(async a => MCNube.rest('comp_jugadores', 'select=id,club&id=in.(' + a.join(',') + ')'), [js[0].id, js[1].id]);
  out.dueños = dueños.map(x => x.club);
  ok(out.ofertas.join() === 'pendiente,pendiente,aceptada,rechazada' && dueños.find(x => x.id === js[0].id).club === eq[1] && dueños.find(x => x.id === js[1].id).club === eq[0], 'mercado: ' + JSON.stringify([out.ofertas, out.dueños]));
  /* ---- seguridad (RLS y validación del servidor) ---- */
  const o3 = await pc.evaluate(async a => MCNube.rpc('ofertar', { p_comp: a[0], p_jugador: a[1].id, p_monto: a[1].valor }), [L.id, js[2]]);
  out.seg = {
    editar: await err(pb, a => MCNube.rpc('editar_liga', { p_comp: a, p: { nombre: 'hackeada' } }), L.id),
    resultado: await err(pb, a => MCNube.rest('comp_partidos', '', { method: 'POST', body: JSON.stringify({ competencia: a, fecha: 1, local: 'X', visitante: 'Y', gl: 9, gv: 0 }) }), L.id),
    cambiarResultado: await err(pb, a => MCNube.rest('comp_partidos', 'competencia=eq.' + a, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ gl: 9 }) }), L.id),
    jugadores: await err(pb, a => MCNube.rest('comp_jugadores', 'competencia=eq.' + a, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ grl: 99 }) }), L.id),
    presupuesto: await err(pb, a => MCNube.rest('comp_miembros', 'competencia=eq.' + a, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ presupuesto: 999 }) }), L.id),
    estadoLiga: await err(pb, a => MCNube.rest('competencias', 'id=eq.' + a, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ fecha: 30 }) }), L.id),
    secretos: await err(pb, a => MCNube.rest('comp_secretos', 'select=*&competencia=eq.' + a), L.id),
    responderAjena: await err(pb, a => MCNube.rpc('responder_oferta', { p_oferta: a, p_acepta: true }), o3.id),
    borrar: await err(pb, a => MCNube.rpc('borrar_liga', { p_comp: a }), L.id),
    avanzarSinPermiso: await err(pb, a => MCNube.fn('liga-online', { accion: 'avanzar', competencia: a, forzar: true }), L.id),
    actividadFalsa: await err(pb, a => MCNube.rest('comp_actividad', '', { method: 'POST', body: JSON.stringify({ competencia: a, tipo: 'fin', texto: 'gané' }) }), L.id)
  };
  const s = out.seg, mal = x => /^pasó/.test(x) && !/^pasó: \[\]$/.test(x);
  out.seg.ok = { editar: !mal(s.editar), resultado: !mal(s.resultado), cambiarResultado: !mal(s.cambiarResultado), jugadores: !mal(s.jugadores), presupuesto: !mal(s.presupuesto), estadoLiga: !mal(s.estadoLiga), secretos: !mal(s.secretos), responderAjena: !mal(s.responderAjena), borrar: !mal(s.borrar), avanzar: /"avanzo":false|faltan/.test(s.avanzarSinPermiso) || !mal(s.avanzarSinPermiso), actividad: !mal(s.actividadFalsa) };
  ok(Object.values(out.seg.ok).every(Boolean), 'seguridad: ' + JSON.stringify(out.seg));
  const sigue = await pa.evaluate(async id => (await MCNube.rest('competencias', 'select=nombre,fecha&id=eq.' + id))[0], L.id); ok(!/hackeada/.test(sigue.nombre) && sigue.fecha === 1, 'la liga cambió: ' + JSON.stringify(sigue));
  /* ---- 12.19: jornadas 2 y 3, cada participante juega SU partido desde su pantalla; la tabla se actualiza para todos ---- */
  out.jornadas = [];
  for (const f of [1, 2]) { const reg = { jornada: f + 1, jugaron: [] };
    for (const [n, pg] of [['A', pa], ['B', pb], ['C', pc]]) {
      await pg.evaluate(id => { MCLigas.abrir('principal'); MCLigas._abrirLiga(id) }, L.id); await espera(pg, f => MCLigas._datos().liga && MCLigas._datos().liga.fecha === f, f, 30000);
      await pg.evaluate(() => MCLigas._hoja(null)); const hay = await pg.evaluate(() => !!document.querySelector('#mcLig .lmio .lbtn')); if (!hay) { reg.jugaron.push(n + ':sin partido o ya jugado'); continue }
      await pg.click('#mcLig .lmio .lbtn'); await espera(pg, () => document.querySelector('#mcLig.lv-previa .lbtn.grande'), null, 30000);
      await pg.evaluate(() => { MCLigas._estado().ver = { modo: 'simular', min: 3 } }); await pg.click('#mcLig .lbtn.grande');
      { await pg.waitForFunction(() => !!(window.MCPartido && MCPartido.activo() && document.querySelector('#sheet .vp #vpJugar')) || /Alineación enviada/.test(document.body.textContent), null, { timeout: 30000 }).catch(() => null);
        const hay = await pg.evaluate(() => !!(window.MCPartido && MCPartido.activo()));
        if (hay) { await pg.click('#sheet .vp-op[data-m="simular"]'); await pg.click('#vpJugar'); await espera(pg, () => MCPartido.estado() && MCPartido.estado().res, null, 60000); await pg.click('#mcPartBarra button'); await espera(pg, () => !MCPartido.activo(), null, 15000) } }
      await espera(pg, () => !document.querySelector('#mcLig .lcarga') && MCLigas._estado().p === 'liga', null, 90000);
      reg.jugaron.push(n + ':' + await pg.evaluate(() => /Alineación enviada/.test([...document.querySelectorAll('.ctoast')].map(x => x.textContent).join(' ')) ? 'esperando' : 'jugado')) }
    await espera(pa, f => { MCLigas._reintentar(); return MCLigas._datos().liga && MCLigas._datos().liga.fecha === f + 1 }, f, 60000);
    reg.tablas = [];
    for (const pg of [pa, pb, pc]) { await pg.evaluate(() => MCLigas._reintentar()); await pg.waitForTimeout(2500); reg.tablas.push(await pg.evaluate(() => { const c = MCLigas._datos().liga, t = MCFormatos.tablas(c.estado_juego)[0].grupos[0]; return { fecha: c.fecha, pj: t.reduce((a, r) => a + r.pj, 0) } })) }
    out.jornadas.push(reg);
    ok(reg.jugaron.every(x => /jugado|esperando/.test(x)) && reg.tablas.every(t => t.fecha === f + 1 && t.pj === 6 * (f + 1)), 'jornada ' + (f + 1) + ': ' + JSON.stringify(reg)) }
  /* ---- 12.19: mercado nuevo contra el servidor real ---- */
  const MR = out.mercado = {};
  const jA2 = await pa.evaluate(async a => MCNube.rest('comp_jugadores', 'select=id,club,nombre,valor&competencia=eq.' + a[0] + '&club=eq.' + encodeURIComponent(a[1]) + '&order=grl.asc'), [L.id, eq[0]]);
  await R0(pa, 'editar_liga', { p_comp: L.id, p: { reglas: { ventana: 'siempre' } } });
  const of = await R0(pb, 'ofertar', { p_comp: L.id, p_jugador: jA2[0].id, p_monto: +(jA2[0].valor * 0.7).toFixed(2), p_tipo: 'compra' });
  MR.sinTurno = await R0(pb, 'contraofertar', { p_oferta: of.id, p_monto: 1 });
  MR.contra = await R0(pa, 'contraofertar', { p_oferta: of.id, p_monto: +(jA2[0].valor * 1.1).toFixed(2) });
  MR.acepta = await R0(pb, 'responder_oferta', { p_oferta: of.id, p_acepta: true });
  ok(/no te toca/.test(MR.sinTurno.ERROR || '') && MR.contra.turno === 'comprador' && MR.acepta === 'aceptada', 'mercado: contraoferta entre usuarios: ' + JSON.stringify(MR));
  MR.venta = await R0(pa, 'poner_en_venta', { p_jugador: jA2[1].id, p_venta: jA2[1].valor, p_prestamo: null }); MR.ofertasIA = await R0(pa, 'pedir_ofertas', { p_jugador: jA2[1].id });
  MR.vendido = Array.isArray(MR.ofertasIA) && MR.ofertasIA.length ? await R0(pa, 'responder_oferta', { p_oferta: MR.ofertasIA[0].id, p_acepta: true }) : 'sin ofertas';
  ok(MR.vendido === 'aceptada', 'mercado: venta a la IA: ' + JSON.stringify(MR.ofertasIA).slice(0, 200));
  MR.mundo = await pb.evaluate(async id => { await MC_DIVR.cargarTodo(); const h = s => { let x = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) } return (x >>> 0).toString(36) }; const out = [];
    for (const k of ['España', 'Brasil']) { const c = CLUBS[k][5]; window.__mcNoCareer = true; const r = rosterFor(c); window.__mcNoCareer = false; const x = r.filter(y => +y[5] <= 2).pop() || r[r.length - 1]; let monto = +(x[5] * 1.2).toFixed(2), res = null;
      for (let i = 0; i < 6; i++) { try { res = await MCNube.rpc('fichar_mundo', { p_comp: id, p_clave: h(c + '|' + x[0]) + h(x[0] + '|' + c), p_monto: monto }) } catch (e) { res = { estado: 'error', motivo: e.message } }
        if (res.estado === 'contraoferta') { await MCNube.rpc('responder_oferta', { p_oferta: res.id, p_acepta: true }); res.estado = 'aceptada'; break } if (res.estado === 'aceptada' || res.estado === 'error') break; monto = +(monto * 1.3).toFixed(2) }
      out.push({ liga: k, club: c, jugador: x[0], estado: res.estado, motivo: res.motivo }) } return out }, L.id);
  ok(MR.mundo.every(x => x.estado === 'aceptada'), 'mercado: compras en el mundo: ' + JSON.stringify(MR.mundo));
  await B.ctx.close(); await C.ctx.close();
} catch (e) { fallas.push('excepción: ' + e.message) }
await browser.close();
if (errores.length) fallas.push(errores.length + ' errores de JavaScript: ' + errores.slice(0, 3).join(' | '));
writeFileSync('tests/out/ligas-real.json', JSON.stringify({ fallas, out }, null, 1));
console.log(JSON.stringify(out, null, 1).slice(0, 6000));
if (fallas.length) { console.log('\nFALLAS:\n- ' + fallas.join('\n- ')); process.exit(1) }
console.log('\nOK: ligas online contra el Supabase real');
