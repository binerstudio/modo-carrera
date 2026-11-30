/* MODO CARRERA · CUENTA CONTRA EL SUPABASE REAL (a mano; usa una cuenta de prueba ya confirmada)
   Variables: MC_CR_EMAIL, MC_CR_PASS (cuenta A) y MC_CR_EMAIL_B (cuenta B, misma contraseña).
   Entra por la pantalla, sube una foto a Storage (y se ve por su dirección pública), cambia el país, sube y baja una
   partida, sube logros y ajustes a la cuenta, cierra sesión y vuelve a entrar; con la cuenta B comprueba que no ve
   nada de A (partidas, logros, ajustes) ni puede subir una foto en la carpeta de A. Al final borra lo que creó.
   Uso: MC_CR_EMAIL=... MC_CR_PASS=... MC_CR_EMAIL_B=... node tests/cuenta-real.mjs <url>                        */
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const EM = process.env.MC_CR_EMAIL, EMB = process.env.MC_CR_EMAIL_B, PASS = process.env.MC_CR_PASS;
if (!EM || !PASS || !EMB) { console.log('CUENTA REAL · SALTEADA (faltan MC_CR_EMAIL, MC_CR_EMAIL_B o MC_CR_PASS)'); process.exit(0) }
const fallas = [], out = {}; const ok = (c, m) => { if (!c) fallas.push(m) };
mkdirSync('tests/out', { recursive: true });
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAHklEQVR4nGP4z8BAEhoVPapgVMGoglEFowpGFQwqBQDyXH+R+6uQbQAAAABJRU5ErkJggg==', 'base64');
const browser = await chromium.launch(); const errores = [];
async function nueva() { const ctx = await browser.newContext({ viewport: { width: 393, height: 852 } }); const page = await ctx.newPage(); page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
  await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1500); return { ctx, page } }
async function entrar(pg, em) { await pg.click('#miH .usr'); await pg.fill('#mcCta #cEm', em); await pg.fill('#mcCta #cPw', PASS); await pg.click('#mcCta .cbtn:has-text("Iniciar Sesión")');
  await pg.waitForFunction(() => (document.getElementById('mcCta') || {}).className === 'cv-cuenta', null, { timeout: 30000 }) }
const A = await nueva(), pa = A.page;
try {
  await entrar(pa, EM); out.entro = true;
  out.usuario = await pa.textContent('#mcCta .cnom b');
  /* foto */
  await pa.click('#mcCta .cfila:has-text("Perfil")'); const fc = pa.waitForEvent('filechooser'); await pa.click('#mcCta .cav .lap'); await (await fc).setFiles({ name: 'yo.png', mimeType: 'image/png', buffer: PNG });
  await pa.waitForFunction(() => !!document.querySelector('#mcCta .cav img'), null, { timeout: 30000 });
  out.foto = await pa.$eval('#mcCta .cav img', i => i.src); out.fotoPublica = await pa.evaluate(async u => (await fetch(u)).status, out.foto);
  ok(out.fotoPublica === 200 && /\/avatares\//.test(out.foto), 'la foto no se subió o no se ve: ' + out.foto);
  await pa.selectOption('#mcCta .cpais select', 'Uruguay'); await pa.waitForTimeout(1500); out.pais = await pa.evaluate(async () => (await MCNube.miPerfil(true)).pais); ok(out.pais === 'Uruguay', 'el país no se guardó');
  /* partida: subir y bajar */
  out.carrera = await pa.evaluate(() => { MCCuenta.cerrar(); go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); openMatch(); mcSimEnd(); match.finished = true; save(); go('home'); return career.id });
  await pa.evaluate(() => MCCuenta.abrir('nube')); await pa.waitForTimeout(1500);
  await pa.click('#mcCta .cbtn:has-text("Subir Partida")'); await pa.click('#mcCta .chj button:has-text("River Plate")'); await pa.waitForFunction(id => [...document.querySelectorAll('#mcCta .cpart')].length > 0, out.carrera, { timeout: 30000 });
  out.enNube = await pa.evaluate(async id => (await MCNube.enLaNube()).some(r => r.carrera === id), out.carrera); ok(out.enNube, 'la partida no quedó en la nube');
  out.bajada = await pa.evaluate(async id => { localStorage.removeItem('mc_career_v7_' + id); career = null; await MCNube.bajar(id); return !!localStorage.getItem('mc_career_v7_' + id) }, out.carrera); ok(out.bajada, 'no se pudo bajar la partida');
  /* logros y ajustes en la cuenta */
  await pa.evaluate(() => MCCuenta.abrir('ajustes')); await pa.click('#mcCta .cfila:has-text("Dificultad")'); await pa.click('#mcCta .chj button:has-text("Experto")'); await pa.waitForTimeout(2500);
  out.ajustes = await pa.evaluate(async () => (await MCNube.ajustesNube() || {}).ajustes || {}); ok(out.ajustes.dificultad === 'Experto', 'los ajustes no llegaron a la cuenta');
  out.logros = await pa.evaluate(async () => (await MCNube.logrosNube()).map(x => x.logro)); ok(out.logros.includes('cuenta') && out.logros.includes('primer_partido'), 'los logros no llegaron a la cuenta: ' + out.logros);
  out.stats = await pa.evaluate(async () => MCNube.estadisticasOnline()); ok(out.stats && out.stats.partidas != null, 'estadísticas online no responden');
  /* salir y volver a entrar */
  await pa.evaluate(() => MCCuenta.abrir('cuenta')); await pa.click('#mcCta .cbtn2:has-text("Cerrar Sesión")'); await pa.click('#mcCta .chj button.ok'); await pa.waitForTimeout(1500);
  out.salio = await pa.evaluate(() => !MCNube.sesion()); await pa.evaluate(() => MCCuenta.cerrar()); await entrar(pa, EM); out.volvio = true; ok(out.salio, 'no cerró sesión');
  /* B no ve nada de A */
  const B = await nueva(), pb = B.page; await entrar(pb, EMB);
  const idA = await pa.evaluate(() => MCNube.sesion().user.id);
  out.B = await pb.evaluate(async idA => { const r = {}; const q = (t, c) => MCNube.rest(t, 'select=*&' + c + '=eq.' + idA);   /* B pide explícitamente las filas de A: tienen que venir vacías */
    r.guardados = (await q('guardados', 'usuario')).length; r.logros = (await q('logros', 'usuario')).length; r.ajustes = (await q('cuenta_ajustes', 'usuario')).length; r.propios = (await MCNube.logrosNube()).map(x => x.logro);
    const s = MCNube.sesion(), C = MCNube.config; const res = await fetch(C.url + '/storage/v1/object/avatares/' + idA + '/intruso.png', { method: 'POST', headers: { apikey: C.clave, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'image/png' }, body: new Blob([new Uint8Array([1, 2, 3])]) });
    r.subirEnCarpetaAjena = res.status; return r }, idA);
  ok(out.B.guardados === 0 && out.B.logros === 0 && out.B.ajustes === 0 && !out.B.propios.includes('nube') && out.B.subirEnCarpetaAjena >= 400, 'B ve o toca datos de A: ' + JSON.stringify(out.B));
  await B.ctx.close();
  /* limpieza: lo que creó la prueba */
  await pa.evaluate(async id => { await MCNube.borrarNube(id); const p = await MCNube.miPerfil(true); if (p.avatar) await MCNube.borrarArchivo(p.avatar); await MCNube.actualizarPerfil({ avatar: null, pais: null }) }, out.carrera);
} catch (e) { fallas.push('error: ' + e.message) }
await browser.close();
if (errores.length) fallas.push(errores.length + ' errores de JavaScript: ' + errores.slice(0, 3).join(' | '));
out.fallas = fallas; out.ok = !fallas.length; writeFileSync('tests/out/cuenta-real.json', JSON.stringify(out, null, 1));
console.log(`CUENTA REAL (Supabase) · ${out.ok ? 'OK' : 'FALLÓ'}`); console.log(JSON.stringify(out, null, 1).slice(0, 1500)); fallas.forEach(x => console.log('FALLA:', x));
process.exit(out.ok ? 0 : 1);
