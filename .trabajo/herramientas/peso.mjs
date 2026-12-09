/* Reparto del peso de arranque, medido igual que tests/carga-movil.mjs (iPhone 13, hasta que se va mc-cargando + 800 ms + mcDB()).
   Uso: node peso.mjs [url] [--todo]   (--todo lista todos los archivos; si no, los de 4 KB o más de css/js/img/fuentes) */
import { chromium, devices } from 'playwright';
const URL_ = process.argv.find(a => /^http/.test(a)) || 'http://localhost:8080/index.html', todo = process.argv.includes('--todo');
const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await ctx.route(u => !u.href.startsWith(new URL(URL_).origin), r => r.abort());
const files = []; let bytes = 0;
p.on('response', async r => { try { const buf = await r.body(); bytes += buf.length; files.push([r.url().replace(/^.*\/\/[^/]+\//, '').split('?')[0], buf.length]) } catch (e) { } });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(URL_, { waitUntil: 'load' });
await p.waitForFunction(() => !document.documentElement.classList.contains('mc-cargando'), null, { timeout: 30000 });
await p.waitForTimeout(800); await p.evaluate(() => mcDB().list.length);
const tipo = f => /^data\//.test(f) ? 'datos' : /\.css$/.test(f) ? 'css' : /\.js$/.test(f) ? 'js' : /\.woff2?$/.test(f) ? 'fuentes' : /\.(webp|png|jpe?g|svg|gif)$/.test(f) ? 'img' : 'otros';
const tot = {}; files.forEach(([f, n]) => { const t = tipo(f); tot[t] = (tot[t] || 0) + n });
const kb = n => (n / 1024).toFixed(1);
console.log('TOTAL ' + kb(bytes) + ' KB · ' + files.length + ' archivos · errores JS: ' + errs.length);
Object.entries(tot).sort((a, c) => c[1] - a[1]).forEach(([t, n]) => console.log('  ' + t.padEnd(8) + kb(n).padStart(8) + ' KB'));
for (const t of ['css', 'img', 'fuentes', 'js']) { console.log('--- ' + t); files.filter(f => tipo(f[0]) === t && (todo || f[1] >= 4096 || t !== 'js')).sort((a, c) => c[1] - a[1]).forEach(([f, n]) => console.log('  ' + kb(n).padStart(7) + '  ' + f)) }
await b.close();
