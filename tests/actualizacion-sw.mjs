/* MODO CARRERA · ACTUALIZACIÓN AUTOMÁTICA (service worker, 12.16.2)
   Se sirve una copia del juego desde una carpeta temporal y se abre. Después se "publica" una versión nueva (cambia
   VERSION en sw.js y la versión de index.html) y se controla:
   A) en el inicio, sin hacer nada, la página se recarga sola con la versión nueva (al volver a la pestaña);
   B) en otra pantalla (no se corta lo que estás haciendo) aparece "Hay una versión nueva" y ACTUALIZAR la carga.
   Las carreras guardadas no se tocan (localStorage igual antes y después).
   Uso: node tests/actualizacion-sw.mjs                                                                            */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { cpSync, mkdtempSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { tmpdir } from 'node:os';
const fallas = [], out = {}; const ok = (c, m) => { if (!c) fallas.push(m) };
const dir = mkdtempSync(join(tmpdir(), 'mc-sw-'));
for (const x of ['index.html', 'sw.js', 'manifest.webmanifest', 'js', 'css', 'data', 'assets']) if (existsSync(x)) cpSync(x, join(dir, x), { recursive: true });
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = join(dir, p);
  if (!existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end() }
  /* como un hosting común: deja que el navegador guarde en caché (el juego tiene que actualizarse igual) */
  r.writeHead(200, { 'Content-Type': TIPOS[extname(f)] || 'application/octet-stream', 'Cache-Control': 'max-age=3600' }); r.end(readFileSync(f)) });
await new Promise(res => srv.listen(8093, res));
const URL = 'http://localhost:8093/index.html';
const publicar = n => { const sw = join(dir, 'sw.js'); writeFileSync(sw, readFileSync(sw, 'utf8').replace(/const VERSION='[^']*'/, `const VERSION='mc-prueba-${n}'`));
  const ix = join(dir, 'index.html'); writeFileSync(ix, readFileSync(ix, 'utf8').replace(/<title>[^<]*<\/title>/, `<title>MODO CARRERA prueba ${n}</title>`)) };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const page = await ctx.newPage();
const errores = []; page.on('pageerror', e => errores.push(e.message));
await page.goto(URL); await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 30000 }).catch(() => { });
if (!(await page.evaluate(() => !!navigator.serviceWorker.controller))) { await page.reload(); await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 30000 }) }
await page.waitForTimeout(1200);
await page.evaluate(() => { localStorage.setItem('mc_prueba_guardado', 'carrera-intacta') });
const titulo = () => page.evaluate(() => document.title);
out.inicial = await titulo();
/* A) en el inicio: se publica, el usuario vuelve a la pestaña y la página se recarga sola */
publicar(1); await page.evaluate(() => { window.__sinRecargar = 1 });
await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
await page.waitForFunction(() => !window.__sinRecargar && /prueba 1/.test(document.title), null, { timeout: 30000 }).catch(() => { });
out.A = { titulo: await titulo(), recargo: await page.evaluate(() => !window.__sinRecargar), cache: await page.evaluate(async () => (await caches.keys()).filter(k => k.startsWith('mc-'))) };
ok(/prueba 1/.test(out.A.titulo) && out.A.recargo && out.A.cache.join() === 'mc-prueba-1', 'A: en el inicio no se actualizó solo: ' + JSON.stringify(out.A));
/* B) en otra pantalla: aviso con botón (no recarga sola) */
await page.waitForTimeout(800); await page.evaluate(() => { go('more'); window.__sinRecargar = 1 });
publicar(2); await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
await page.waitForSelector('#mcNueva button', { timeout: 30000 }).catch(() => { });
out.B = { aviso: await page.evaluate(() => (document.getElementById('mcNueva') || {}).textContent || null), sigue: await page.evaluate(() => !!window.__sinRecargar) };
ok(out.B.aviso && /versión nueva/.test(out.B.aviso) && out.B.sigue, 'B: fuera del inicio no apareció el aviso (o recargó sin preguntar): ' + JSON.stringify(out.B));
if (out.B.aviso) { await Promise.all([page.waitForEvent('load', { timeout: 30000 }).catch(() => { }), page.click('#mcNueva button')]); await page.waitForTimeout(800) }
out.B.titulo = await titulo(); ok(/prueba 2/.test(out.B.titulo), 'B: ACTUALIZAR no cargó la versión nueva: ' + out.B.titulo);
out.guardado = await page.evaluate(() => localStorage.getItem('mc_prueba_guardado')); ok(out.guardado === 'carrera-intacta', 'los datos guardados cambiaron con la actualización');
await browser.close(); srv.close();
if (errores.length) fallas.push(errores.length + ' errores de JavaScript: ' + errores.slice(0, 3).join(' | '));
out.fallas = fallas; out.ok = !fallas.length; writeFileSync('tests/out/actualizacion-sw.json', JSON.stringify(out, null, 1));
console.log(`ACTUALIZACIÓN AUTOMÁTICA · ${out.ok ? 'OK' : 'FALLÓ'}`);
console.log(`A) en el inicio: «${out.inicial}» → «${out.A.titulo}» recargó sola ${out.A.recargo} · caché ${out.A.cache}`);
console.log(`B) en otra pantalla: aviso «${out.B.aviso}» → ACTUALIZAR → «${out.B.titulo}» · datos guardados intactos ${out.guardado === 'carrera-intacta'}`);
fallas.forEach(x => console.log('FALLA:', x));
process.exit(out.ok ? 0 : 1);
