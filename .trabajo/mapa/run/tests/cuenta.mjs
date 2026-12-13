/* MODO CARRERA · PANTALLAS DE CUENTA (12.17)
   Corre en el CI sin cuentas reales: el servidor de Supabase se SIMULA dentro de la prueba (auth, tablas y Storage en
   memoria, y cada pedido ve solo lo del usuario del token, como el RLS). Las reglas de acceso reales se prueban contra
   el Supabase de verdad en supabase/tests/rls.sql y tests/cuenta-real.mjs (a mano).
   A) Sin cuenta: la persona abre Iniciar sesión, el engranaje abre Ajustes, y no se hace ningún pedido a internet.
   B) Desbloquear un logro jugando (sin cuenta): primer partido → cartelito "Logro desbloqueado".
   C) Crear cuenta (usuario único, mail de confirmación), iniciar sesión, cerrar sesión con confirmación, volver a entrar,
      recuperar contraseña (se manda el pedido), Google/Apple "Próximamente".
   D) Mi cuenta y Mi perfil: cambiar foto (sube a Storage, carpeta propia), país, usuario y correo (pedido de cambio).
   E) Guardado en la nube: sincronización automática, subir, renombrar, descargar (aparece en el dispositivo), conflicto
      (pregunta cuál conservar) y borrar.
   F) Estadísticas: con una partida de prueba de resultados conocidos, cada número coincide.
   G) Logros: pantallas, categorías y que se suben a la cuenta.
   H) Ajustes: cada uno se guarda y se aplica (dificultad, velocidad, estilo, tema, modo, texto, sonido, idioma, región)
      y se guarda en la cuenta.
   I) Ningún botón muerto en las pantallas de cuenta. J) Privacidad: cambiar contraseña y borrar la cuenta.
   K) Capturas de cada pantalla al lado de su referencia (tests/out/comparar-cuenta-*.png).
   Uso: node tests/cuenta.mjs <url>                                                                               */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const SUPA = 'https://jeccovucmdjnyokhhpzb.supabase.co';
const fallas = [], out = {}, errores = [];
const ok = (c, m) => { if (!c) fallas.push(m) };
mkdirSync('tests/out', { recursive: true });
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAHklEQVR4nGP4z8BAEhoVPapgVMGoglEFowpGFQwqBQDyXH+R+6uQbQAAAABJRU5ErkJggg==', 'base64');

/* ---------- Supabase simulado (cada pedido ve solo lo de su usuario, como el RLS) ---------- */
const S = { users: [], perfiles: [], guardados: [], logros: [], ajustes: [], archivos: {}, pedidos: [], recover: [], cambiosEmail: [] };
const uid = () => 'u' + Math.random().toString(16).slice(2, 10) + '-0000-4000-8000-' + Math.random().toString(16).slice(2, 14).padEnd(12, '0');
const tok = u => 'tok-' + u.id;
const userDe = h => { const a = (h.authorization || '').replace('Bearer ', ''); return S.users.find(u => tok(u) === a) || null };
const json = (route, code, d) => route.fulfill({ status: code, contentType: 'application/json', body: d === undefined ? '' : JSON.stringify(d) });
const filtro = (q, rows) => { for (const [k, v] of q) { if (['select', 'order', 'on_conflict'].includes(k)) continue; const m = /^eq\.(.*)$/.exec(v); if (m) rows = rows.filter(r => String(r[k]) === decodeURIComponent(m[1])) } return rows };
const sesion = u => ({ access_token: tok(u), refresh_token: 'r-' + u.id, expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: u.id, email: u.email, created_at: u.creado, user_metadata: { usuario: u.usuario } } });
async function supa(route) {
  const req = route.request(), u = new globalThis.URL(req.url()), p = u.pathname, q = [...u.searchParams.entries()], h = req.headers(), m = req.method();
  let body = null; try { body = req.postDataJSON() } catch (e) { body = req.postData() }
  S.pedidos.push(m + ' ' + p);
  const yo = userDe(h);
  if (p === '/auth/v1/settings') return json(route, 200, { external: { email: true, google: false, apple: false } });
  if (p === '/auth/v1/signup') { if (S.users.some(x => x.email === body.email)) return json(route, 400, { msg: 'User already registered' });
    const nu = { id: uid(), email: body.email, pass: body.password, usuario: body.data && body.data.usuario, confirmado: false, creado: new Date().toISOString() }; S.users.push(nu); return json(route, 200, { id: nu.id, email: nu.email }) }
  if (p === '/auth/v1/token') { const g = u.searchParams.get('grant_type');
    if (g === 'password') { const x = S.users.find(v => v.email === body.email && v.pass === body.password); if (!x) return json(route, 400, { error_description: 'Invalid login credentials' }); if (!x.confirmado) return json(route, 400, { error_description: 'Email not confirmed' }); return json(route, 200, sesion(x)) }
    const x = S.users.find(v => 'r-' + v.id === body.refresh_token); return x ? json(route, 200, sesion(x)) : json(route, 400, { error_description: 'Invalid Refresh Token' }) }
  if (p === '/auth/v1/logout') return json(route, 204);
  if (p === '/auth/v1/recover') { S.recover.push(body.email); return json(route, 200, {}) }
  if (p === '/auth/v1/user') { if (!yo) return json(route, 401, { msg: 'JWT expired' }); if (m === 'PUT') { if (body.password) yo.pass = body.password; if (body.email) S.cambiosEmail.push([yo.id, body.email]) } return json(route, 200, { id: yo.id, email: yo.email, created_at: yo.creado, user_metadata: { usuario: yo.usuario } }) }
  if (p === '/rest/v1/rpc/usuario_libre') return json(route, 200, !S.perfiles.some(x => x.usuario === body.p_usuario));
  if (!yo && p.startsWith('/rest/v1/')) return json(route, 401, { message: 'JWT' });
  if (p === '/rest/v1/rpc/mis_estadisticas_online') return json(route, 200, { competencias: 0, partidas: 0, victorias: 0, empates: 0, derrotas: 0, goles: 0, titulos: 0, amigos: 0 });
  if (p === '/rest/v1/rpc/borrar_mi_cuenta') { const id = yo.id; ['perfiles', 'guardados', 'logros', 'ajustes'].forEach(t => { S[t] = S[t].filter(r => (r.id || r.usuario) !== id) }); S.users = S.users.filter(x => x.id !== id); S.borrada = id; return json(route, 200, null) }
  const tabla = { perfiles: 'perfiles', guardados: 'guardados', logros: 'logros', cuenta_ajustes: 'ajustes', amistades: null }[p.replace('/rest/v1/', '')];
  if (p === '/rest/v1/amistades') return json(route, 200, []);
  if (tabla) { const due = r => (r.id || r.usuario) === yo.id;
    if (m === 'GET') { let rows = S[tabla].filter(r => tabla === 'perfiles' ? true : due(r)); rows = filtro(q, rows); return json(route, 200, rows) }
    if (m === 'POST') { const L = Array.isArray(body) ? body : [body]; const res = [];
      for (const r of L) { if ((r.id || r.usuario) !== yo.id) return json(route, 403, { message: 'new row violates row-level security policy' });
        if (tabla === 'perfiles' && S.perfiles.some(x => x.usuario === r.usuario && x.id !== yo.id)) return json(route, 409, { message: 'duplicate key value violates unique constraint "perfiles_usuario_key"' });
        const k = tabla === 'guardados' ? x => x.usuario === r.usuario && x.carrera === r.carrera : tabla === 'logros' ? x => x.usuario === r.usuario && x.logro === r.logro : x => (x.id || x.usuario) === (r.id || r.usuario);
        const i = S[tabla].findIndex(k), row = Object.assign({}, i >= 0 ? S[tabla][i] : {}, r, tabla === 'guardados' ? { actualizado: new Date().toISOString() } : {}, tabla === 'perfiles' && i < 0 ? { creado: new Date().toISOString() } : {});
        if (i >= 0) { if (!/ignore-duplicates/.test(h.prefer || '')) S[tabla][i] = row } else S[tabla].push(row); res.push(row) }
      return json(route, 201, res) }
    if (m === 'PATCH') { const rows = filtro(q, S[tabla].filter(due)); if (tabla === 'perfiles' && body.usuario && S.perfiles.some(x => x.usuario === body.usuario && x.id !== yo.id)) return json(route, 409, { message: 'duplicate key value violates unique constraint "perfiles_usuario_key"' });
      rows.forEach(r => Object.assign(r, body)); return json(route, 200, rows) }
    if (m === 'DELETE') { const rows = filtro(q, S[tabla].filter(due)); S[tabla] = S[tabla].filter(r => !rows.includes(r)); return json(route, 204) } }
  const st = /^\/storage\/v1\/object\/(public\/)?avatares\/(.+)$/.exec(p);
  if (st) { const ruta = decodeURIComponent(st[2]);
    if (st[1]) return S.archivos[ruta] ? route.fulfill({ status: 200, contentType: 'image/png', body: PNG }) : route.fulfill({ status: 404 });
    if (!yo || ruta.split('/')[0] !== yo.id) return json(route, 403, { message: 'new row violates row-level security policy' });
    if (m === 'POST') { S.archivos[ruta] = { tipo: h['content-type'], bytes: (req.postDataBuffer() || []).length }; return json(route, 200, { Key: 'avatares/' + ruta }) }
    if (m === 'DELETE') { delete S.archivos[ruta]; return json(route, 200, {}) } }
  return json(route, 404, { message: 'no simulado: ' + m + ' ' + p });
}
const browser = await chromium.launch();
async function nueva(vp, conSupa) {
  const ctx = await browser.newContext({ viewport: vp || { width: 393, height: 852 } }); const page = await ctx.newPage(); const afuera = [];
  page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
  await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => { afuera.push(r.request().url()); if (conSupa && r.request().url().startsWith(SUPA)) return supa(r); return r.abort() });
  await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1500);
  return { ctx, page, afuera };
}
const txt = (pg) => pg.evaluate(() => (document.getElementById('mcCta') || {}).textContent || '');
const pant = (pg) => pg.evaluate(() => (document.getElementById('mcCta') || {}).className || '');
const crearCarrera = (pg, partidos) => pg.evaluate(n => { go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate';
  document.getElementById('manager').value = 'Prueba'; window.MC_IA_NUEVAS = 'v2'; createCareer(); for (let i = 0; i < n; i++) { openMatch(); mcSimEnd(); match.finished = true } save(); go('home');
  return { id: career.id, club: career.club, historia: career.history.map(h => [h.result, h.h, h.a]) } }, partidos);

/* ---------- A) sin cuenta ---------- */
const A = out.A = {};
const P0 = await nueva(); const p0 = P0.page;
await p0.click('#miH .usr'); A.persona = await pant(p0); A.login = /JUEGA\s*ONLINE/.test(await txt(p0));
await p0.click('#mcCta .cat'); await p0.click('#miH .cfg'); A.engranaje = await pant(p0);
ok(A.persona === 'cv-login' && A.login && A.engranaje === 'cv-ajustes', 'A: sin sesión la persona o el engranaje no abren lo suyo: ' + JSON.stringify(A));
await p0.evaluate(() => MCCuenta.cerrar());
/* ---------- B) logro jugando ---------- */
const B = out.B = {};
B.antes = await p0.evaluate(() => Object.keys(MCDatos.obtenidos()));
await p0.waitForTimeout(3000);   // la revisión del inicio (silenciosa) ya pasó
const car0 = await crearCarrera(p0, 1); B.historia = car0.historia;
await p0.waitForSelector('.mcLogroToast', { timeout: 8000 }).catch(() => { });
B.cartel = await p0.evaluate(() => [...document.querySelectorAll('.mcLogroToast')].map(t => t.textContent).join(' | '));
B.despues = await p0.evaluate(() => Object.keys(MCDatos.obtenidos()));
ok(!B.antes.includes('primer_partido') && B.despues.includes('primer_partido') && /Debut|logros/.test(B.cartel), 'B: jugar el primer partido no desbloqueó el logro con su cartel: ' + JSON.stringify(B));
A.pedidosSinCuenta = P0.afuera.filter(u => /supabase\.co/.test(u)); ok(!A.pedidosSinCuenta.length, 'A: sin cuenta se hicieron pedidos a internet: ' + A.pedidosSinCuenta.join(' '));
await P0.ctx.close();

/* ---------- C) crear cuenta, entrar, salir, recuperar ---------- */
const C = out.C = {};
const P = await nueva(null, true); const pg = P.page;
await pg.click('#miH .usr'); await pg.click('#mcCta .ctabs2 button:has-text("Crear Cuenta")');
await pg.fill('#mcCta #cUsr', 'manager'); await pg.fill('#mcCta #cEm', 'manager@modocarrera.com'); await pg.fill('#mcCta #cPw', 'clave123');
await pg.click('#mcCta .cbtn:has-text("Crear Cuenta")'); await pg.waitForSelector('#mcCta .cmsg');
C.registro = await pg.textContent('#mcCta .cmsg'); C.usuarioCreado = S.users.map(u => u.usuario);
ok(/Te mandamos un mail/.test(C.registro) && C.usuarioCreado.includes('manager'), 'C: crear cuenta no funcionó: ' + C.registro);
/* usuario repetido */
await pg.click('#mcCta .ctabs2 button:has-text("Crear Cuenta")'); S.perfiles.push({ id: 'otro', usuario: 'ocupado' });
await pg.fill('#mcCta #cUsr', 'ocupado'); await pg.fill('#mcCta #cEm', 'otro@x.com'); await pg.fill('#mcCta #cPw', 'clave123'); await pg.click('#mcCta .cbtn:has-text("Crear Cuenta")'); await pg.waitForTimeout(400);
C.repetido = await pg.textContent('#mcCta .cmsg'); ok(/ya está en uso/.test(C.repetido), 'C: dejó usar un nombre de usuario ocupado');
await pg.click('#mcCta .ctabs2 button:has-text("Iniciar Sesión")');
/* sin confirmar el mail no entra */
await pg.fill('#mcCta #cEm', 'manager@modocarrera.com'); await pg.fill('#mcCta #cPw', 'clave123'); await pg.click('#mcCta .cbtn:has-text("Iniciar Sesión")'); await pg.waitForTimeout(400);
C.sinConfirmar = await pg.textContent('#mcCta .cmsg'); ok(/confirmaste/.test(C.sinConfirmar), 'C: entró sin confirmar el mail');
S.users[0].confirmado = true;
/* ojo de la contraseña y "Recordarme" */
await pg.click('#mcCta .cin .ojo'); C.ojo = await pg.$eval('#mcCta #cPw', i => i.type); ok(C.ojo === 'text', 'C: el ojo no muestra la contraseña');
await pg.click('#mcCta .cbtn:has-text("Iniciar Sesión")'); await pg.waitForFunction(() => (document.getElementById('mcCta') || {}).className === 'cv-cuenta', null, { timeout: 10000 }).catch(() => { });
C.entro = await pant(pg); C.nombre = await pg.textContent('#mcCta .cnom b').catch(() => '');
ok(C.entro === 'cv-cuenta' && C.nombre === 'manager', 'C: iniciar sesión no abrió Mi cuenta: ' + JSON.stringify([C.entro, C.nombre]));
C.perfilCreado = S.perfiles.some(x => x.usuario === 'manager'); ok(C.perfilCreado, 'C: no se creó el perfil al entrar');
await pg.waitForTimeout(600); C.logrosSubidos = S.logros.filter(l => l.usuario === S.users[0].id).map(l => l.logro);
ok(C.logrosSubidos.includes('cuenta'), 'C: los logros no se subieron a la cuenta: ' + C.logrosSubidos);
/* cerrar sesión con confirmación */
await pg.click('#mcCta .cbtn2:has-text("Cerrar Sesión")'); C.confirma = /¿Cerrar sesión\?/.test(await txt(pg));
await pg.click('#mcCta .chj button.ok'); await pg.waitForTimeout(300); C.salio = await pant(pg); C.sinSesion = await pg.evaluate(() => !MCNube.sesion());
ok(C.confirma && C.salio === 'cv-login' && C.sinSesion, 'C: cerrar sesión no funcionó: ' + JSON.stringify([C.confirma, C.salio]));
/* recuperar contraseña */
await pg.fill('#mcCta #cEm', 'manager@modocarrera.com'); await pg.click('#mcCta .crec > button'); await pg.waitForTimeout(300);
C.recuperar = S.recover.slice(); ok(C.recuperar.includes('manager@modocarrera.com') && /te llegó un mail/.test(await txt(pg)), 'C: no se mandó el pedido de recuperación');
/* Google y Apple: próximamente (no están activados en el servidor) */
C.prox = await pg.$$eval('#mcCta .cprov em', L => L.map(x => x.textContent)); await pg.click('#mcCta .cprov >> nth=0'); await pg.waitForTimeout(300);
C.provToast = await pg.evaluate(() => [...document.querySelectorAll('.ctoast')].map(t => t.textContent).join()); ok(C.prox.length === 2 && /próximamente/i.test(C.provToast), 'C: Google/Apple no dicen "Próximamente"');
/* volver a entrar (con Recordarme) */
await pg.fill('#mcCta #cPw', 'clave123'); await pg.click('#mcCta .cbtn:has-text("Iniciar Sesión")'); await pg.waitForFunction(() => (document.getElementById('mcCta') || {}).className === 'cv-cuenta', null, { timeout: 10000 });
C.recordar = await pg.evaluate(() => !!localStorage.getItem('mc_nube_sesion')); ok(C.recordar, 'C: "Recordarme" no guardó la sesión');
const yo = S.users[0];

/* ---------- D) Mi cuenta y perfil ---------- */
const Dd = out.D = {};
await pg.click('#mcCta .cfila:has-text("Perfil")'); Dd.perfil = await pant(pg);
const fc = pg.waitForEvent('filechooser'); await pg.click('#mcCta .cav .lap'); const ch = await fc; await ch.setFiles({ name: 'yo.png', mimeType: 'image/png', buffer: PNG });
await pg.waitForFunction(() => !!document.querySelector('#mcCta .cav img'), null, { timeout: 10000 }).catch(() => { });
Dd.archivos = Object.keys(S.archivos); Dd.avatar = (S.perfiles.find(x => x.id === yo.id) || {}).avatar; Dd.img = await pg.$eval('#mcCta .cav img', i => i.src).catch(() => '');
ok(Dd.archivos.length === 1 && Dd.archivos[0].startsWith(yo.id + '/') && Dd.avatar === 'avatares/' + Dd.archivos[0] && Dd.img.includes('/storage/v1/object/public/avatares/'), 'D: la foto no se subió a la carpeta propia: ' + JSON.stringify(Dd));
await pg.selectOption('#mcCta .cpais select', 'Uruguay'); await pg.waitForTimeout(300); Dd.pais = (S.perfiles.find(x => x.id === yo.id) || {}).pais; ok(Dd.pais === 'Uruguay', 'D: el país no se guardó');
await pg.click('#mcCta .cdat button >> nth=1'); await pg.fill('#mcCta #cNUs', 'manager_10'); await pg.click('#mcCta .chj button.ok'); await pg.waitForTimeout(400);
Dd.usuario = (S.perfiles.find(x => x.id === yo.id) || {}).usuario; ok(Dd.usuario === 'manager_10', 'D: el nombre de usuario no cambió');
await pg.click('#mcCta .cdat button >> nth=0'); await pg.fill('#mcCta #cNEm', 'nuevo@modocarrera.com'); await pg.click('#mcCta .chj button.ok'); await pg.waitForTimeout(400);
Dd.email = S.cambiosEmail.slice(); ok(Dd.email.some(x => x[1] === 'nuevo@modocarrera.com'), 'D: no se pidió el cambio de correo');
await pg.click('#mcCta .cat');

/* ---------- E) nube ---------- */
const E = out.E = {};
await pg.evaluate(() => MCCuenta.cerrar()); const car = await crearCarrera(pg, 3); E.carrera = car.id;
await pg.evaluate(() => MCCuenta.abrir('nube')); await pg.waitForTimeout(400);
E.auto0 = await pg.evaluate(() => MCNube.auto()); await pg.click('#mcCta .csync .csw'); E.auto1 = await pg.evaluate(() => MCNube.auto()); await pg.click('#mcCta .csync .csw');
ok(E.auto0 && !E.auto1 && await pg.evaluate(() => MCNube.auto()), 'E: el interruptor de sincronización no cambia');
await pg.click('#mcCta .cbtn:has-text("Subir Partida")'); await pg.click(`#mcCta .chj button:has-text("River Plate")`); await pg.waitForTimeout(800);
E.subida = S.guardados.filter(g => g.usuario === yo.id).map(g => g.carrera); ok(E.subida.includes(car.id), 'E: la partida no se subió');
E.lista = await pg.$$eval('#mcCta .cpart', L => L.length); ok(E.lista >= 1, 'E: la lista de la nube no muestra la partida');
E.logroNube = await pg.evaluate(() => !!MCDatos.obtenidos().nube); ok(E.logroNube, 'E: subir a la nube no dio el logro');
await pg.click('#mcCta .cpart .pm'); await pg.click('#mcCta .chj button:has-text("Renombrar")'); await pg.fill('#mcCta #cRen', 'Mi River'); await pg.click('#mcCta .chj button.ok'); await pg.waitForTimeout(500);
E.renombre = (S.guardados.find(g => g.carrera === car.id) || {}).nombre; ok(E.renombre === 'Mi River', 'E: renombrar no funcionó');
/* descargar: se borra del dispositivo y vuelve desde la nube */
const antes = await pg.evaluate(id => JSON.parse(localStorage.getItem('mc_career_v7_' + id)).history.length, car.id);
await pg.evaluate(id => { localStorage.removeItem('mc_career_v7_' + id); localStorage.setItem('mc_index_v7', JSON.stringify(JSON.parse(localStorage.getItem('mc_index_v7')).filter(x => x.id !== id))); if (career && career.id === id) career = null; MCCuenta.abrir('nube') }, car.id); await pg.waitForTimeout(400);
await pg.click('#mcCta .cbtn2:has-text("Descargar Partida")'); await pg.click('#mcCta .chj button:has-text("Mi River")'); await pg.waitForTimeout(800);
E.bajada = await pg.evaluate(id => { const c = JSON.parse(localStorage.getItem('mc_career_v7_' + id) || 'null'); return c ? { partidos: c.history.length, indice: JSON.parse(localStorage.getItem('mc_index_v7')).some(x => x.id === id) } : null }, car.id);
ok(E.bajada && E.bajada.partidos === antes && E.bajada.indice, 'E: descargar no trajo la partida al dispositivo: ' + JSON.stringify(E.bajada));
/* conflicto: cambia acá y en la nube → pregunta cuál conservar */
await pg.evaluate(id => { const c = JSON.parse(localStorage.getItem('mc_career_v7_' + id)); c._guardado = (c._guardado || 0) + 5; c.saveName = 'Cambio local'; localStorage.setItem('mc_career_v7_' + id, JSON.stringify(c)) }, car.id);
const g = S.guardados.find(x => x.carrera === car.id); g.seq += 9; g.actualizado = new Date(Date.now() + 1000).toISOString();
await pg.evaluate(() => MCCuenta.abrir('nube')); await pg.waitForTimeout(500);
await pg.click('#mcCta .cpart .pm'); await pg.click('#mcCta .chj button:has-text("Descargar")'); await pg.waitForTimeout(500);
E.conflicto = await pg.evaluate(() => (document.getElementById('mcNubeConf') || {}).textContent || ''); ok(/Cuál querés conservar|cuál querés conservar/.test(E.conflicto) || /dos versiones/.test(E.conflicto), 'E: el conflicto no preguntó cuál conservar');
await pg.click('#mcNubeConf button[data-a="luego"]').catch(() => { });
await pg.click('#mcCta .cpart .pm'); await pg.click('#mcCta .chj button:has-text("Borrar de la nube")'); await pg.click('#mcCta .chj button.rojo'); await pg.waitForTimeout(500);
E.borrada = !S.guardados.some(x => x.carrera === car.id) && await pg.evaluate(id => !!localStorage.getItem('mc_career_v7_' + id), car.id); ok(E.borrada, 'E: borrar de la nube falló o tocó la copia local');

/* ---------- F) estadísticas con una partida de prueba ---------- */
const F = out.F = {};
/* carrera de prueba: 6 partidos conocidos y una temporada terminada (campeón de liga y de una copa nacional) */
await pg.evaluate(() => { const c = { id: 'cprueba00001', club: 'Club Prueba', country: 'Argentina', season: 2027, saveName: 'Prueba stats', players: [], transferHistory: [],
  history: [['W', 3, 0, 2026], ['W', 5, 0, 2026], ['D', 1, 1, 2026], ['L', 0, 2, 2026], ['W', 2, 1, 2027], ['W', 1, 0, 2027]].map(([r, h, a, s]) => ({ result: r, h, a, season: s, opp: 'Rival' })),
  world: { hist: [{ season: 2026, country: 'Argentina', club: 'Club Prueba', pos: 1, league: 'Club Prueba', cups: { 'Copa Argentina': 'Club Prueba' }, cont: { lib: 'Otro' } }] } };
  localStorage.setItem('mc_career_v7_' + c.id, JSON.stringify(c)); const i = JSON.parse(localStorage.getItem('mc_index_v7')); i.push({ id: c.id, club: c.club }); localStorage.setItem('mc_index_v7', JSON.stringify(i)) });
/* lo esperado se calcula acá, a mano, con los datos guardados de TODAS las carreras del dispositivo */
const esperado = await pg.evaluate(() => { const ids = JSON.parse(localStorage.getItem('mc_index_v7')).map(x => x.id); let w = 0, d = 0, l = 0, pj = 0, ligas = 0, copas = 0, temps = 0, mayor = null, racha = 0;
  ids.forEach(id => { const c = JSON.parse(localStorage.getItem('mc_career_v7_' + id) || 'null'); if (!c) return; let r = 0;
    (c.history || []).forEach(h => { pj++; if (h.result === 'W') { w++; r++; racha = Math.max(racha, r); if (!mayor || h.h - h.a > mayor[0] - mayor[1]) mayor = [h.h, h.a] } else { r = 0; if (h.result === 'D') d++; else l++ } });
    ((c.world || {}).hist || []).forEach(e => { temps++; if (e.league === e.club) ligas++; Object.values(e.cups || {}).forEach(x => { if (x === e.club) copas++ }) }) });
  return { pj, w, d, l, ef: Math.round(100 * (3 * w + d) / (3 * pj)), ligas, copas, temps, mayor: mayor.join(' - '), racha } });
await pg.evaluate(() => MCCuenta.abrir('stats')); await pg.waitForTimeout(500); await pg.click('#mcCta .ctab4 button:has-text("Modo Carrera")');
F.pantalla = await pg.evaluate(() => { const n = s => [...document.querySelectorAll(s)].map(x => x.textContent.trim()); const t4 = n('#mcCta .c4t b'), c4 = n('#mcCta .c4 b'), pi = n('#mcCta .cperf .pi b'), rec = n('#mcCta .c3.rec b');
  return { w: +t4[0], d: +t4[1], l: +t4[2], ef: parseInt(t4[3]), pj: +pi[1], temps: +pi[2], ligas: +c4[0], copas: +c4[1], mayor: rec[0], racha: parseInt(rec[1]), grafico: !!document.querySelector('#mcCta svg.cgraf') } });
F.esperado = esperado;
ok(['w', 'd', 'l', 'ef', 'pj', 'temps', 'ligas', 'copas', 'mayor', 'racha'].every(k => String(F.pantalla[k]) === String(esperado[k])) && F.pantalla.grafico, 'F: las estadísticas no coinciden con las partidas: ' + JSON.stringify(F));
await pg.click('#mcCta .ctab4 button:has-text("General")'); await pg.click('#mcCta .ctab4 button:has-text("Online")'); await pg.click('#mcCta .ctab4 button:has-text("Logros")');
F.tabLogros = /Obtenidos/.test(await txt(pg)); ok(F.tabLogros, 'F: la pestaña Logros de estadísticas no abrió');

/* ---------- G) logros ---------- */
const G = out.G = {};
await pg.evaluate(() => MCDatos.revisar()); await pg.waitForTimeout(800);
G.obtenidos = await pg.evaluate(() => Object.keys(MCDatos.obtenidos()));
ok(['campeon_liga', 'copa_nacional', 'goleada', 'primer_partido', 'cuenta', 'nube'].every(k => G.obtenidos.includes(k)), 'G: no se desbloquearon los logros que corresponden a las partidas: ' + G.obtenidos);
await pg.waitForTimeout(500); G.enCuenta = S.logros.filter(l => l.usuario === yo.id).map(l => l.logro); ok(G.obtenidos.every(k => G.enCuenta.includes(k)), 'G: los logros no quedaron en la cuenta');
await pg.evaluate(() => MCCuenta.abrir('logros')); await pg.waitForTimeout(300);
for (const t of ['Modo Carrera', 'Online', 'Especiales', 'Todos']) await pg.click(`#mcCta .ctab4 button:has-text("${t}")`);
await pg.click('#mcCta .ccat >> nth=0'); G.lista = await pg.$$eval('#mcCta .clist .cl', L => L.length); ok(G.lista > 5, 'G: la categoría no muestra sus logros');
G.progreso = await pg.textContent('#mcCta .cprog p'); ok(new RegExp('^' + (G.obtenidos.filter(x => x !== 'leyenda').length) + ' ').test(G.progreso.trim()), 'G: el progreso no coincide: ' + G.progreso);

/* ---------- H) ajustes ---------- */
const H = out.H = {};
await pg.evaluate(() => MCCuenta.abrir('ajustes'));
const opcion = async (fila, texto) => { await pg.click(`#mcCta .cfila:has-text("${fila}")`); await pg.click(`#mcCta .chj button:has-text("${texto}")`); await pg.waitForTimeout(150) };
await pg.evaluate(() => { const c = JSON.parse(localStorage.getItem('mc_career_v7_cprueba00001')); mcActivate && 0 });
await opcion('Dificultad', 'Difícil'); H.dif = await pg.evaluate(() => [MCCuenta.ajustes().dificultad, (document.getElementById('difficulty') || {}).value]);
await opcion('Velocidad de simulación', 'x4'); H.vel = await pg.evaluate(() => { const c = career; return MCCuenta.ajustes().velocidad });
await opcion('Estilo de simulación', 'Mejores jugadas'); H.estilo = await pg.evaluate(() => JSON.parse(localStorage.getItem('mc_ver_partido')).modo);
await pg.click('#mcCta .ctem button >> nth=1'); H.tema = await pg.evaluate(() => [document.documentElement.dataset.tema, getComputedStyle(document.getElementById('mcCta')).getPropertyValue('--oro2').trim()]);
await opcion('Modo', 'Claro'); H.claro = await pg.evaluate(() => { const m = getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number); return [document.documentElement.classList.contains('mc-claro'), getComputedStyle(document.documentElement).filter, (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255] });   // Etapa B: paleta clara propia, sin invertir colores
await opcion('Modo', 'Oscuro'); await pg.click('#mcCta .ctem button >> nth=0');
await opcion('Tamaño de texto', 'Grande'); H.texto = await pg.evaluate(() => [document.documentElement.dataset.texto, getComputedStyle(document.body).zoom]); await opcion('Tamaño de texto', 'Medio');
await pg.click('#mcCta .cfila:has-text("Música") .csw'); H.musica = await pg.evaluate(() => MCCuenta.ajustes().musica);
await pg.click('#mcCta .cfila:has-text("Efectos") .csw'); H.efectos = await pg.evaluate(() => MCCuenta.ajustes().efectos);
await opcion('Idioma', 'English'); H.idioma = await pg.evaluate(() => currentLang()); await pg.evaluate(() => { MCCuenta._aj('idioma', 'es') }); H.idioma2 = await pg.evaluate(() => currentLang());
await pg.selectOption('#mcCta .cpais2 select', 'Chile'); H.region = await pg.evaluate(() => MCCuenta.ajustes().region);
/* velocidad: el partido nuevo arranca en x4; estilo: el menú del partido arranca en Mejores jugadas */
H.partido = await pg.evaluate(() => { MCCuenta.cerrar(); if (!career) mcActivate(JSON.parse(localStorage.getItem('mc_index_v7'))[0].id, false); openMatch(); const v = matchSpeed; mcSimEnd(); match.finished = true; save(); return v });
await pg.waitForTimeout(600); H.enCuenta = (S.ajustes.find(a => a.usuario === yo.id) || {}).ajustes || {};
ok(H.dif[0] === 'Difícil' && H.dif[1] === 'Difícil', 'H: dificultad no se aplicó: ' + H.dif);
ok(H.vel === 4 && H.partido === 4, 'H: velocidad no se aplicó al partido: ' + [H.vel, H.partido]);
ok(H.estilo === 'mejores', 'H: estilo de simulación no se aplicó');
ok(H.tema[0] === 'grafito' && H.tema[1] === '#b9c2d0', 'H: el tema no cambió el acento: ' + H.tema);
ok(H.claro[0] && !/invert/.test(H.claro[1]) && H.claro[2] > .85, 'H: el modo claro no se aplicó (paleta clara propia, sin invertir): ' + JSON.stringify(H.claro));
ok(H.texto[0] === 'grande' && +H.texto[1] > 1, 'H: el tamaño de texto no se aplicó: ' + H.texto);
ok(H.musica === false && H.efectos === false, 'H: sonido no guarda');
ok(H.idioma === 'en' && H.idioma2 === 'es', 'H: el idioma no cambió: ' + [H.idioma, H.idioma2]);
ok(H.region === 'Chile', 'H: región no guarda');
ok(H.enCuenta.dificultad === 'Difícil' && H.enCuenta.estilo === 'mejores' && H.enCuenta.region === 'Chile', 'H: los ajustes no se guardaron en la cuenta: ' + JSON.stringify(H.enCuenta));
await pg.reload({ waitUntil: 'load' }); await pg.waitForFunction(() => !!(window.MCCuenta && window.MCNube), null, { timeout: 30000 }); await pg.waitForTimeout(800);   // espera la carga completa (en el CI tarda más)
H.persisten = await pg.evaluate(() => ({ tema: document.documentElement.dataset.tema, region: MCCuenta.ajustes().region, sesion: !!MCNube.sesion() }));
ok(H.persisten.region === 'Chile' && H.persisten.sesion, 'H: los ajustes o la sesión no quedaron guardados al recargar: ' + JSON.stringify(H.persisten));

/* ---------- K) capturas al lado de la referencia (antes de borrar la cuenta) ---------- */
const K = out.K = {}; const caps = {};
const cap = async (k, p, prep) => { await pg.evaluate(p => { MCCuenta.cerrar(); MCCuenta.abrir(p) }, p); if (prep) await prep(); await pg.waitForTimeout(400); await pg.screenshot({ path: `tests/out/cuenta-${k}-${p}.png` }); caps[k] = `cuenta-${k}-${p}.png` };
await cap('02', 'cuenta'); await cap('03', 'perfil'); await cap('04', 'nube', async () => { await pg.evaluate(id => MCNube.subir(id, { forzar: true }), E.carrera).catch(() => { }); await pg.evaluate(() => MCCuenta.abrir('nube')) });
await cap('05', 'stats'); await cap('06', 'logros'); await cap('07', 'ajustes'); await cap('08', 'acerca');

/* ---------- I) ningún botón muerto ---------- */
const I = out.I = { pantallas: {}, muertos: [] };
let evento = ''; pg.on('filechooser', fc => { evento = 'archivo'; fc.setFiles({ name: 'yo.png', mimeType: 'image/png', buffer: PNG }).catch(() => { }) });
const firma = () => pg.evaluate(() => { const el = document.getElementById('mcCta'), t = (el ? el.innerHTML : 'X') + document.querySelectorAll('.ctoast,#mcNubeConf,.page.active,#mcOn').length + ((document.querySelector('.page.active') || {}).id || ''); let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return h });
async function barrer(nombre, ir, sel) { sel = sel || '#mcCta .cw button, #mcCta .cw label.cpais, #mcCta .cw label.cpais2'; await ir(); const n = await pg.$$eval(sel, L => L.length); const R = { botones: 0, vivos: 0 };
  for (let i = 0; i < n; i++) { await ir(); const el = (await pg.$$(sel))[i]; if (!el) continue; const inf = await el.evaluate(e => ({ txt: (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40), vis: !!(e.offsetWidth || e.offsetHeight), tag: e.tagName, on: e.classList.contains('on') }));
    if (!inf.vis || inf.on) continue; if (/Cerrar Sesión|Cerrar sesión/.test(inf.txt) && nombre !== 'Mi cuenta') { } R.botones++;
    if (inf.tag === 'LABEL') { R.vivos++; continue }   // selector de país/región: se prueba en D y H
    const a = await firma(); evento = ''; try { await el.click({ timeout: 3000 }) } catch (e) { I.muertos.push(nombre + ': ' + inf.txt + ' (no se pudo tocar)'); continue }
    await pg.waitForTimeout(250); let b = await firma(); if (a === b && !evento) { await pg.waitForTimeout(600); b = await firma() }
    if (a !== b || evento) R.vivos++; else I.muertos.push(nombre + ': "' + inf.txt + '"');
    await pg.evaluate(() => { document.querySelectorAll('#mcNubeConf').forEach(x => x.remove()); try { MCOnline.cerrar() } catch (e) { } if (!document.querySelector('#home.active')) go('home') }) }
  I.pantallas[nombre] = R }
const abrirP = p => pg.evaluate(p => { MCCuenta.cerrar(); MCCuenta.abrir(p) }, p).then(() => pg.waitForTimeout(250));
for (const [n, p] of [['Mi cuenta', 'cuenta'], ['Mi perfil', 'perfil'], ['Nube', 'nube'], ['Estadísticas', 'stats'], ['Logros', 'logros'], ['Ajustes', 'ajustes'], ['Acerca de', 'acerca'], ['Privacidad', 'privacidad']]) await barrer(n, () => abrirP(p));
for (const d of ['novedades', 'manual', 'faq', 'contacto', 'terminos', 'privacidad']) await barrer('Texto ' + d, async () => { await abrirP('acerca'); await pg.evaluate(d => MCCuenta._texto(d), d) });
I.total = Object.values(I.pantallas).reduce((s, r) => s + r.botones, 0); ok(!I.muertos.length, `I: ${I.muertos.length} botones muertos: ${I.muertos.slice(0, 6).join(' · ')}`);

/* ---------- J) privacidad: contraseña y borrar la cuenta ---------- */
const Jj = out.J = {};
await abrirP('privacidad'); await pg.fill('#mcCta #cPw1', 'nueva456'); await pg.fill('#mcCta #cPw2', 'nueva456'); await pg.click('#mcCta .cbtn:has-text("Guardar contraseña")'); await pg.waitForTimeout(400);
Jj.clave = yo.pass; ok(Jj.clave === 'nueva456', 'J: no se cambió la contraseña');
await pg.click('#mcCta .cbtn2:has-text("Borrar mi cuenta")'); await pg.fill('#mcCta #cBor', 'BORRAR'); await pg.click('#mcCta .chj button.rojo'); await pg.waitForTimeout(800);
Jj.borrada = S.borrada === yo.id && !S.users.some(u => u.id === yo.id) && !Object.keys(S.archivos).length; Jj.pantalla = await pant(pg); Jj.sinSesion = await pg.evaluate(() => !MCNube.sesion());
ok(Jj.borrada && Jj.pantalla === 'cv-login' && Jj.sinSesion, 'J: borrar la cuenta no funcionó: ' + JSON.stringify(Jj));
Jj.carrerasLocales = await pg.evaluate(() => JSON.parse(localStorage.getItem('mc_index_v7')).length); ok(Jj.carrerasLocales >= 2, 'J: borrar la cuenta tocó las carreras del dispositivo');
await cap('01', 'login');
await P.ctx.close();

/* referencia | juego */
const comp = await (await browser.newContext({ viewport: { width: 820, height: 870 } })).newPage();
for (let k = 1; k <= 8; k++) { const n = String(k).padStart(2, '0'); if (!caps[n]) continue;
  const a = readFileSync(`tests/referencias/cuenta-${n}.jpg`).toString('base64'), b = readFileSync('tests/out/' + caps[n]).toString('base64');
  await comp.setContent(`<body style="margin:0;background:#111;display:flex;gap:10px;padding:10px;font:14px sans-serif;color:#fff;align-items:flex-start"><div><div>Referencia · cuenta-${n}.jpg</div><img src="data:image/jpeg;base64,${a}" style="width:393px"></div><div><div>Juego · ${caps[n]}</div><img src="data:image/png;base64,${b}" style="width:393px"></div></body>`);
  await comp.waitForTimeout(100); await comp.screenshot({ path: `tests/out/comparar-cuenta-${n}.png`, fullPage: true }) }
K.comparadas = Object.keys(caps).length; ok(K.comparadas === 8, 'K: faltan capturas: ' + K.comparadas);

await browser.close();
if (errores.length) fallas.push(errores.length + ' errores de JavaScript: ' + errores.slice(0, 3).join(' | '));
out.fallas = fallas; out.ok = !fallas.length;
writeFileSync('tests/out/cuenta.json', JSON.stringify(out, null, 1));
console.log(`CUENTA · ${out.ok ? 'OK' : 'FALLÓ'}`);
console.log(`A) sin cuenta: persona → ${A.persona}, engranaje → ${A.engranaje}, pedidos a internet ${A.pedidosSinCuenta.length}`);
console.log(`B) logro jugando: «${B.cartel}»`);
console.log(`C) crear «${(C.registro || '').slice(0, 60)}…» · sin confirmar «${C.sinConfirmar}» · entrar ${C.entro} (${C.nombre}) · salir ${C.salio} · recuperar ${C.recuperar} · Google/Apple ${C.prox}`);
console.log(`D) foto ${Dd.archivos} · país ${Dd.pais} · usuario ${Dd.usuario} · correo ${JSON.stringify(Dd.email)}`);
console.log(`E) nube: subida ${E.subida.length} · renombre ${E.renombre} · bajada ${JSON.stringify(E.bajada)} · conflicto ${!!E.conflicto} · borrada ${E.borrada}`);
console.log(`F) estadísticas pantalla ${JSON.stringify(F.pantalla)} · esperado ${JSON.stringify(F.esperado)}`);
console.log(`G) logros ${G.obtenidos.length} (${G.obtenidos.join(', ')}) · en la cuenta ${G.enCuenta.length}`);
console.log(`H) ajustes ${JSON.stringify({ dif: H.dif, vel: H.partido, estilo: H.estilo, tema: H.tema, claro: H.claro && H.claro[0], texto: H.texto, idioma: [H.idioma, H.idioma2], region: H.region })}`);
console.log(`I) botones: ${I.total} probados (${Object.entries(I.pantallas).map(([k, r]) => k + ' ' + r.vivos + '/' + r.botones).join(' · ')}) · muertos ${I.muertos.length}`);
console.log(`J) contraseña cambiada ${Jj.clave === 'nueva456'} · cuenta borrada ${Jj.borrada} · carreras del dispositivo intactas ${Jj.carrerasLocales}`);
console.log(`K) ${K.comparadas} comparaciones (tests/out/comparar-cuenta-*.png)`);
fallas.forEach(x => console.log('FALLA:', x));
process.exit(out.ok ? 0 : 1);
