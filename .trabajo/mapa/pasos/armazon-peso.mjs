import { chromium, devices } from 'playwright';
const URL = 'http://localhost:8080/index.html';
const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage();
await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
const files = []; let bytes = 0;
p.on('response', async r => { try { const buf = await r.body(); bytes += buf.length; files.push([r.url().replace(/^.*\/\/[^/]+\//, '').split('?')[0], buf.length]); } catch (e) { } });
await p.goto(URL, { waitUntil: 'load' }); await p.waitForFunction(() => !document.documentElement.classList.contains('mc-cargando'), null, { timeout: 30000 }); await p.waitForTimeout(800);
const grupos = {}; for (const [f, n] of files) { const g = /\.css$/.test(f) ? 'css' : /^data\//.test(f) ? 'data' : /^js\//.test(f) ? 'js' : /fuentes/.test(f) ? 'fuentes' : /^assets/.test(f) ? 'assets' : 'otros'; grupos[g] = (grupos[g] || 0) + n }
console.log('TOTAL KB', Math.round(bytes / 1024), 'archivos', files.length);
console.log(Object.entries(grupos).map(([g, n]) => g + ' ' + Math.round(n / 1024) + ' KB').join(' · '));
console.log(files.filter(f => !/^(js|data)\//.test(f[0])).sort((a, c) => c[1] - a[1]).map(f => f[0] + ' ' + (f[1] / 1024).toFixed(1)).join('\n'));
console.log('--- js'); console.log(files.filter(f => /^js\//.test(f[0])).sort((a, c) => c[1] - a[1]).map(f => f[0] + ' ' + (f[1] / 1024).toFixed(1)).join(' | '));
await b.close();
