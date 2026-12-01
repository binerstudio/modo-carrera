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
  await page.goto(URL0, { waitUntil: 'load' }); await page.waitForTimeout(1200);
  await page.evaluate(async ([e, p]) => MCNube.entrar(e, p), [email, PASS]);
  if (url) { await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(1500) }
  return { ctx, page } }
const espera = (pg, f, a, ms) => pg.waitForFunction(f, a, { timeout: ms || 30000 }).catch(() => null);
const clic = async (pg, s) => { await pg.click(s); await pg.waitForTimeout(200) };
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
  /* ---- A juega con "Mejores jugadas": servidor (Deno) vs navegador ---- */
  const t0 = Date.now();
  await espera(pa, () => document.querySelector('#mcLig .lmio .lbtn'), null, 15000); await clic(pa, '#mcLig .lmio .lbtn'); await clic(pa, '#mcLig .lop:has-text("Mejores jugadas")'); await clic(pa, '#mcLig .lbtn.grande');
  await espera(pa, () => document.querySelector('#mcTor.visorsolo') || MCLigas._estado().hoja === 'partido' || /esperando|Alineación enviada/i.test(document.body.textContent), null, 90000);
  out.aJugo = await pa.evaluate(() => ({ visor: !!document.querySelector('#mcTor.visorsolo'), verificado: MCLigas._estado().verificado, hoja: MCLigas._estado().hoja })); out.aJugo.ms = Date.now() - t0;
  await pa.evaluate(() => { try { MCVisorV3.cerrar() } catch (e) { } });
  /* ---- B y C juegan (simular) ---- */
  for (const pg of [pb, pc]) out['juega_' + (pg === pb ? 'B' : 'C')] = await pg.evaluate(async id => { const r = await MCNube.fn('liga-online', { accion: 'jugar', competencia: id, alineacion: {} }); return { estado: r.estado, res: r.partido ? r.partido.gl + '-' + r.partido.gv : null, motor: r.partido && r.partido.equipos && r.partido.equipos.motor } }, L.id);
  /* si A jugaba contra un usuario quedó esperando: ahora vuelve a pedir */
  out.aDeNuevo = await pa.evaluate(async id => { const r = await MCNube.fn('liga-online', { accion: 'jugar', competencia: id, alineacion: {} }); return r.estado }, L.id);
  const ps = await pa.evaluate(async id => MCNube.rest('comp_partidos', 'select=fecha,local,visitante,gl,gv,semilla,equipos,neutral&competencia=eq.' + id), L.id);
  out.partidosJ1 = ps.length; const nu = await pa.evaluate(async () => { const m = await import(new URL('supabase/functions/liga-online/nucleo.js', document.baseURI).href); return !!m });
  out.verificados = await pa.evaluate(async ps => { const m = await import(new URL('supabase/functions/liga-online/nucleo.js', document.baseURI).href); return ps.filter(p => p.equipos && p.equipos.motor === 'v3').map(p => { const r = m.jugarEquiposV3(p.equipos.local, p.equipos.visitante, p.semilla, p.neutral, false); return r.h === p.gl && r.a === p.gv }) }, ps);
  ok(out.verificados.length >= 2 && out.verificados.every(Boolean), 'los partidos v3 del servidor no se re-simulan igual en el navegador: ' + JSON.stringify(out.verificados));
  /* A ve la repetición de su partido de la jornada 1 ("Ver mejores jugadas"): el juego lo re-simula y lo compara */
  await pa.evaluate(() => MCLigas._reintentar()); await pa.waitForTimeout(1500);
  out.repeticion = await pa.evaluate(async () => { const c = MCLigas._datos().liga, mc = MCLigas._datos().miClub, p = c.partidos.find(x => x.fecha === 0 && (x.local === mc || x.visitante === mc));
    MCLigas._verPartido(0, p.local, p.visitante); await new Promise(r => setTimeout(r, 300)); await MCLigas._repetir(); await new Promise(r => setTimeout(r, 1500));
    const r = { visor: !!document.querySelector('#mcTor.visorsolo'), verificado: MCLigas._estado().verificado, res: p.gl + '-' + p.gv }; try { MCVisorV3.cerrar() } catch (e) { } return r });
  ok(out.repeticion.visor && out.repeticion.verificado === true, 'A: la repetición no se verificó en el juego: ' + JSON.stringify(out.repeticion));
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
  await B.ctx.close(); await C.ctx.close();
} catch (e) { fallas.push('excepción: ' + e.message) }
await browser.close();
if (errores.length) fallas.push(errores.length + ' errores de JavaScript: ' + errores.slice(0, 3).join(' | '));
writeFileSync('tests/out/ligas-real.json', JSON.stringify({ fallas, out }, null, 1));
console.log(JSON.stringify(out, null, 1).slice(0, 6000));
if (fallas.length) { console.log('\nFALLAS:\n- ' + fallas.join('\n- ')); process.exit(1) }
console.log('\nOK: ligas online contra el Supabase real');
