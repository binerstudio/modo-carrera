/* MODO CARRERA · ETAPA 7 · ONLINE DE PUNTA A PUNTA CONTRA EL SUPABASE REAL (solo a mano: usa internet y dos cuentas)
   Dos navegadores (usuario A y usuario B) y un tercero que hace de "otro dispositivo" de A:
   1) Cuenta: A y B entran por la pantalla ☁️ Online; el perfil (nombre de usuario) se crea solo.
   2) Amigos: A busca a B por nombre de usuario y le manda solicitud; B la acepta.
   3) Nube: A sube su carrera (comprimida); en el "otro dispositivo" la baja y es la misma; después la siguen en los dos
      y aparece la pregunta de cuál conservar; se elige la de la nube y queda igual a la de la nube.
   4) Liga online: A la crea con el formulario de torneos (4 clubes, una rueda), B entra con el código y elige club, A la
      empieza; los dos juegan cada fecha (uno lo mira en vivo, el otro simula) hasta el campeón. Cada partido se verifica
      en el juego (misma semilla y equipos = mismo resultado). Mercado: B le compra a la IA y le hace una oferta a A.
   5) Trampa: B intenta escribir un resultado, cambiar el estado de la liga o su presupuesto (todo rechazado), y mandar
      una alineación con jugadores de A (el servidor la descarta y usa la automática).
   6) Torneo online (eliminación directa, 4 clubes, a un partido) de principio a fin entre A y B.
   Al final borra todo lo que creó (competencias, guardados en la nube y amistades).
   Uso: MC_E2E_A=email MC_E2E_B=email MC_E2E_PASS=contraseña node tests/online-real.mjs <url>                   */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const A_EM = process.env.MC_E2E_A, B_EM = process.env.MC_E2E_B, PASS = process.env.MC_E2E_PASS;
if (!A_EM || !B_EM || !PASS) { console.log('ONLINE REAL · SALTEADA: faltan MC_E2E_A, MC_E2E_B y MC_E2E_PASS'); process.exit(0) }
const fallas = [], out = {}, errores = [];
const ok = (c, m) => { if (!c) fallas.push(m) };
const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined;
const browser = await chromium.launch(proxy ? { proxy } : {});
async function nuevo(nombre) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(nombre + ': ' + e.message));
  page.on('dialog', d => d.accept());
  await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1500);
  await page.evaluate(() => window.MC_DIVR && MC_DIVR.listo && MC_DIVR.listo());
  return { ctx, page };
}
const espera = (p, fn, ms) => p.waitForFunction(fn, null, { timeout: ms || 30000 });
async function entrar(p, email) {
  await p.click('#miH .usr'); await p.waitForSelector('#mcCta #cEm');   // 12.17: pantalla Iniciar sesión (ícono de persona del inicio)
  await p.fill('#mcCta #cEm', email); await p.fill('#mcCta #cPw', PASS); await p.click('#mcCta .cbtn:has-text("Iniciar Sesión")');
  /* espera Mi cuenta (el perfil se crea justo después de entrar) */
  await espera(p, () => window.MCNube.sesion() && document.getElementById('mcCta') && document.getElementById('mcCta').className === 'cv-cuenta');
  await p.evaluate(() => MCCuenta.cerrar());
  return p.evaluate(async () => (await MCNube.miPerfil(true)) || null);
}
const A = await nuevo('A'), B = await nuevo('B');
try {
  /* ---------- 1) cuentas ---------- */
  const pa = await entrar(A.page, A_EM), pb = await entrar(B.page, B_EM);
  out.cuentas = { a: pa && pa.usuario, b: pb && pb.usuario }; ok(pa && pb, 'no se creó el perfil al entrar');

  /* ---------- 2) amigos ---------- */
  await A.page.click('#mcOn .tabs button:has-text("Amigos")'); await A.page.waitForSelector('#mcOn #onBus');
  await A.page.fill('#mcOn #onBus', pb.usuario.slice(0, 8)); await A.page.click('#mcOn button:has-text("Buscar")');
  await espera(A.page, u => document.querySelector('#mcOn').textContent.includes('@' + 'prueba'), 15000).catch(() => null);
  await A.page.click(`#mcOn .li:has-text("@${pb.usuario}") button:has-text("Agregar")`);
  await espera(A.page, () => /Solicitud enviada|Ahora son amigos/.test(document.querySelector('#mcOn').textContent));
  await B.page.click('#mcOn .tabs button:has-text("Amigos")'); await espera(B.page, () => /Solicitudes que te mandaron/.test(document.querySelector('#mcOn').textContent));
  await B.page.click('#mcOn button:has-text("Aceptar")'); await espera(B.page, () => /Ahora son amigos/.test(document.querySelector('#mcOn').textContent));
  out.amigos = await A.page.evaluate(async () => (await MCNube.rest('amistades', 'select=estado')).map(x => x.estado));
  ok(out.amigos.length === 1 && out.amigos[0] === 'aceptada', 'la amistad no quedó aceptada: ' + JSON.stringify(out.amigos));

  /* ---------- 3) nube ---------- */
  await A.page.evaluate(() => MCOnline.cerrar());
  const crearCarrera = p => p.evaluate(() => { go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate';
    document.getElementById('manager').value = 'Prueba online'; window.MC_IA_NUEVAS = 'v2'; createCareer(); for (let i = 0; i < 2; i++) { openMatch(); mcSimEnd(); match.finished = true } save(); return { id: career.id, round: career.round, seq: career._guardado } });
  const car = await crearCarrera(A.page);
  const sub = await A.page.evaluate(id => MCNube.subir(id, { forzar: true }), car.id);
  out.nube = { subida: sub }; ok(sub.subida && sub.comprimidoKB < sub.originalKB / 2, 'la carrera no se subió comprimida: ' + JSON.stringify(sub));
  const A2 = await nuevo('A2'); await entrar(A2.page, A_EM); await A2.page.evaluate(() => MCOnline._tab('nube'));
  await espera(A2.page, () => /Solo en la nube/.test(document.querySelector('#mcOn').textContent) && /Bajar a este dispositivo/.test(document.querySelector('#mcOn').textContent));
  await A2.page.click('#mcOn button:has-text("Bajar a este dispositivo")'); await espera(A2.page, () => /Bajada:/.test(document.querySelector('#mcOn').textContent));
  const enA2 = await A2.page.evaluate(id => { const c = JSON.parse(localStorage.getItem('mc_career_v7_' + id)); return { club: c.club, round: c.round, season: c.season } }, car.id);
  out.nube.bajada = enA2; ok(enA2.club === 'River Plate' && enA2.round === car.round, 'la carrera bajada no es la misma: ' + JSON.stringify(enA2));
  /* conflicto: se sigue en los dos dispositivos */
  await A2.page.evaluate(id => { MCOnline.cerrar(); mcActivate(id, false); openMatch(); mcSimEnd(); match.finished = true; save() }, car.id);
  await A.page.evaluate(id => { openMatch(); mcSimEnd(); match.finished = true; openMatch(); mcSimEnd(); match.finished = true; save(); return MCNube.subir(id, { forzar: true }) }, car.id);
  const sinc = await A2.page.evaluate(id => MCNube.sincronizar(id), car.id);
  ok(sinc && sinc.conflicto, 'no se detectó el conflicto: ' + JSON.stringify(sinc));
  await A2.page.waitForSelector('#mcNubeConf'); await A2.page.click('#mcNubeConf button[data-a="nube"]'); await A2.page.waitForTimeout(2500);
  const tras = await A2.page.evaluate(id => { const c = JSON.parse(localStorage.getItem('mc_career_v7_' + id)); return { round: c.round, activa: career && career.round, respaldo: !!localStorage.getItem('mc_nube_respaldo_' + id) } }, car.id);
  const enA = await A.page.evaluate(() => career.round);
  out.nube.conflicto = { tras, enA }; ok(tras.round === enA && tras.activa === enA && tras.respaldo, 'al elegir la nube no quedó igual a la nube: ' + JSON.stringify(out.nube.conflicto));
  await A2.ctx.close();

  /* ---------- 4) liga online ---------- */
  const crear = (p, tipo, desc) => p.evaluate(async ([tipo, desc]) => { const f = { nombre: 'Prueba ' + tipo, onlineTipo: tipo, equipos: ['River Plate', 'Boca Juniors', 'Racing Club', 'Independiente'], club: 'River Plate', plazo: 24, presupuesto: 30, premios: ['Copa de prueba'] };
    const r = await MCOnline.crear(f, desc); return r }, [tipo, desc]);
  const liga = await crear(A.page, 'liga', { tipo: 'liga', ruedas: 1 });
  ok(liga && /^[A-Z0-9]{6}$/.test(liga.codigo), 'no se creó la liga: ' + JSON.stringify(liga));
  async function unirB(cod) {
    await B.page.evaluate(() => MCOnline._tab('online')); await B.page.waitForSelector('#mcOn #onCod'); await B.page.fill('#mcOn #onCod', cod); await B.page.click('#mcOn button:has-text("Buscar")');
    await B.page.waitForSelector('#mcOn #onClub'); await B.page.selectOption('#mcOn #onClub', 'Boca Juniors'); await B.page.click('#mcOn button:has-text("Entrar con ese club")');
    await espera(B.page, () => /Adentro/.test(document.querySelector('#mcOn').textContent));
  }
  await unirB(liga.codigo);
  await A.page.evaluate(id => MCOnline.abrir('online', { comp: id }), liga.id); await A.page.waitForSelector('#mcOn button:has-text("EMPEZAR")');
  await A.page.click('#mcOn button:has-text("EMPEZAR")'); await espera(A.page, () => /Empezó/.test(document.querySelector('#mcOn').textContent));
  async function jugarTodo(compId, vivoA) {
    const res = { fechas: 0, jugados: 0, verificados: 0, malos: 0 };
    for (let g = 0; g < 12; g++) {
      for (const [P, vivo] of [[A.page, vivoA], [B.page, false]]) {
        const r = await P.evaluate(async ([id, vivo]) => { if (!MCOnline._datos().c || MCOnline._datos().c.id !== id) await MCOnline._comp(id); else await MCOnline._comp(id);
          const D = MCOnline._datos(); if (D.c.estado !== 'en_juego') return { fin: true, campeon: D.c.estado_juego && D.c.estado_juego.campeon };
          await MCOnline._jugar(vivo); const rel = document.getElementById('mcOnRel'); if (rel) rel.remove(); return { msg: document.querySelector('#mcOn').textContent.slice(0, 400) } }, [compId, vivo]);
        if (r.fin) return Object.assign(res, { campeon: r.campeon });
      }
      res.fechas++;
      /* si alguno quedó libre o la fecha no pasó sola, se pide pasar de fecha (el servidor decide) */
      await A.page.evaluate(async id => { const D = MCOnline._datos(); if (D.c && D.c.estado === 'en_juego') await MCNube.fn('liga-online', { accion: 'avanzar', competencia: id }) }, compId);
    }
    return res;
  }
  const jl = await jugarTodo(liga.id, true);
  const verL = await A.page.evaluate(async id => { await MCOnline._comp(id); const D = MCOnline._datos(); const out = { partidos: D.ps.length, verificados: 0, malos: [] };
    for (const p of D.ps) { const v = await MCOnline.verificar(p.local, p.visitante, p.fecha); if (v && v.ok) out.verificados++; else out.malos.push(p.local + '-' + p.visitante) }
    const t = MCFormatos.tablas(D.c.estado_juego)[0].grupos[0]; out.tabla = t.map(r => r.name + ' ' + r.pts); out.pj = t.reduce((a, r) => a + r.pj, 0); out.estado = D.c.estado; out.campeon = D.c.estado_juego.campeon; return out }, liga.id);
  out.liga = { codigo: liga.codigo, ...jl, ...verL };
  ok(verL.estado === 'terminada' && verL.campeon, 'la liga online no terminó: ' + JSON.stringify(verL));
  ok(verL.partidos === 6 && verL.pj === 12, 'la liga de 4 a una rueda no tiene 6 partidos: ' + verL.partidos);
  ok(verL.verificados === verL.partidos, 'partidos que no se pudieron verificar: ' + verL.malos.join(', '));

  /* ---------- 5) trampas (B) y mercado ---------- */
  const trampa = await B.page.evaluate(async id => {
    const r = {}; const intento = async (k, f) => { try { await f(); r[k] = 'PASÓ' } catch (e) { r[k] = 'rechazado' } };
    await intento('resultado', () => MCNube.rest('comp_partidos', '', { method: 'POST', body: JSON.stringify({ competencia: id, fecha: 99, local: 'Boca Juniors', visitante: 'River Plate', gl: 9, gv: 0 }) }));
    await intento('estado', () => MCNube.rest('competencias', 'id=eq.' + id, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ estado: 'en_juego' }) }).then(x => { if (!x || !x.length) throw new Error('0 filas') }));
    await intento('presupuesto', () => MCNube.rest('comp_miembros', 'competencia=eq.' + id, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ presupuesto: 999 }) }).then(x => { if (!x || !x.length) throw new Error('0 filas') }));
    await intento('secreto', () => MCNube.rest('comp_secretos', 'select=*').then(x => { if (!x || !x.length) throw new Error('0 filas') }));
    return r }, liga.id);
  out.trampa = trampa; Object.entries(trampa).forEach(([k, v]) => ok(v === 'rechazado', 'trampa que pasó: ' + k));
  const torneo = await crear(A.page, 'torneo', { tipo: 'ko', ko: { partidos: 1, final: 1, alargue: true, penales: true, neutralFinal: true } });
  await unirB(torneo.codigo);
  const mk = await B.page.evaluate(async id => { await MCOnline._comp(id); const D = MCOnline._datos(); const ia = D.js.filter(j => j.club === 'Racing Club').sort((a, b) => a.valor - b.valor)[0];
    const r1 = await MCNube.rpc('ofertar', { p_comp: id, p_jugador: ia.id, p_monto: ia.valor }); const deA = D.js.filter(j => j.club === 'River Plate').sort((a, b) => a.valor - b.valor)[0];
    const r2 = await MCNube.rpc('ofertar', { p_comp: id, p_jugador: deA.id, p_monto: Math.max(0.5, deA.valor) }); return { ia: r1.estado, aA: r2.estado, ofertaId: r2.id, jugador: deA.nombre } }, torneo.id);
  const resp = await A.page.evaluate(async ([id, of]) => { await MCOnline._comp(id); return MCNube.rpc('responder_oferta', { p_oferta: of, p_acepta: true }) }, [torneo.id, mk.ofertaId]);
  out.mercado = { ...mk, respuesta: resp }; ok(mk.ia === 'aceptada' && mk.aA === 'pendiente' && resp === 'aceptada', 'el mercado no funcionó: ' + JSON.stringify(out.mercado));
  /* alineación tramposa: B manda los jugadores de A como su once */
  await A.page.evaluate(id => MCOnline._comp(id), torneo.id); await A.page.click('#mcOn button:has-text("EMPEZAR")'); await espera(A.page, () => /Empezó/.test(document.querySelector('#mcOn').textContent));
  const alinT = await B.page.evaluate(async id => { await MCOnline._comp(id); const D = MCOnline._datos(); const ajenos = D.js.filter(j => j.club === 'River Plate').slice(0, 11).map(j => j.id);
    const r = await MCNube.fn('liga-online', { accion: 'jugar', competencia: id, alineacion: { once: ajenos, tactica: { estilo: 'Ofensivo', formacion: '4-3-3' } } });
    const mia = await MCNube.rest('comp_alineaciones', 'select=datos&competencia=eq.' + id); return { estado: r.estado, auto: mia[0] && mia[0].datos.auto } }, torneo.id);
  out.alineacionTramposa = alinT; ok(alinT.auto === true, 'el servidor aceptó una alineación con jugadores ajenos');

  /* ---------- 6) torneo online hasta el campeón ---------- */
  const jt = await jugarTodo(torneo.id, false);
  const verT = await A.page.evaluate(async id => { await MCOnline._comp(id); const D = MCOnline._datos(); let v = 0; for (const p of D.ps) { const x = await MCOnline.verificar(p.local, p.visitante, p.fecha); if (x && x.ok) v++ }
    return { estado: D.c.estado, campeon: D.c.estado_juego.campeon, partidos: D.ps.length, verificados: v } }, torneo.id);
  out.torneo = { codigo: torneo.codigo, ...jt, ...verT };
  ok(verT.estado === 'terminada' && ['River Plate', 'Boca Juniors', 'Racing Club', 'Independiente'].includes(verT.campeon), 'el torneo online no terminó: ' + JSON.stringify(verT));
  ok(verT.partidos === 3 && verT.verificados === 3, 'el torneo de 4 a un partido no tiene 3 partidos verificados: ' + JSON.stringify(verT));
  out.huella = await A.page.evaluate(async () => { const h = await MCNube.fn('liga-online', { accion: 'huella' }); return { servidor: h.huella, juego: (await import(new URL('supabase/functions/liga-online/nucleo.js', document.baseURI).href)).huellaMotores() } });
  ok(out.huella.servidor === out.huella.juego, 'la huella del motor del servidor no es la del juego');
  await A.page.screenshot({ path: 'tests/out/online-real-a.png' }); await B.page.screenshot({ path: 'tests/out/online-real-b.png' });
} catch (e) { fallas.push('error: ' + (e && e.message || e).slice(0, 400)) }
finally {
  /* limpieza: competencias (las borra el creador), guardados en la nube y amistades */
  try { out.limpieza = await A.page.evaluate(async () => { const n = { comps: 0, nube: 0, amigos: 0 };
    for (const c of await MCNube.rest('competencias', 'select=id&creador=eq.' + MCNube.sesion().user.id)) { await MCNube.rpc('salir_competencia', { p_comp: c.id }).catch(() => null); n.comps++ }
    for (const g of await MCNube.enLaNube()) { await MCNube.borrarNube(g.carrera); n.nube++ }
    for (const a of await MCNube.rest('amistades', 'select=de,para')) { await MCNube.rest('amistades', 'de=eq.' + a.de + '&para=eq.' + a.para, { method: 'DELETE' }); n.amigos++ } return n }) } catch (e) { out.limpieza = 'falló: ' + e.message }
  await browser.close();
}
if (errores.length) fallas.push(errores.length + ' errores de JavaScript: ' + errores.slice(0, 3).join(' | '));
out.fallas = fallas; out.ok = !fallas.length;
mkdirSync('tests/out', { recursive: true }); writeFileSync('tests/out/online-real.json', JSON.stringify(out, null, 1));
console.log(`ONLINE REAL (Supabase) · ${out.ok ? 'OK' : 'FALLÓ'}`);
console.log(JSON.stringify(out, null, 1).slice(0, 4000));
fallas.forEach(f => console.log('FALLA:', f));
process.exit(out.ok ? 0 : 1);
