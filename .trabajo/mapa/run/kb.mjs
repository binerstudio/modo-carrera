import { chromium, devices } from 'playwright';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
const files = []; let bytes = 0;
p.on('response', async r => { try { const buf = await r.body(); bytes += buf.length; files.push([r.url().replace(/^.*\/\/[^/]+\//, ''), buf.length, r.fromServiceWorker()]); } catch (e) { files.push([r.url(), -1, 'ERR ' + e.message.slice(0, 40)]) } });
await p.goto(URL, { waitUntil: 'load' });
await p.waitForFunction(() => !document.documentElement.classList.contains('mc-cargando'), null, { timeout: 30000 });
await p.waitForTimeout(800);
await p.evaluate(() => { const d = mcDB(); return d.list.length });
console.log('KB', Math.round(bytes / 1024), 'archivos', files.length);
const g = {}; for (const [u, n] of files) { const k = u.split('?')[0].split('/').slice(0, 2).join('/').replace(/\/[^/]*\.[a-z0-9]+$/, '/*'); g[k] = (g[k] || 0) + n }
console.log(Object.entries(g).sort((a, c) => c[1] - a[1]).map(([k, n]) => k + ' ' + (n / 1024).toFixed(1)).join('\n'));
console.log('--- todos');
console.log(files.sort((a, c) => c[1] - a[1]).map(f => f[0].split('?')[0] + ' ' + (f[1] / 1024).toFixed(1) + (f[2] ? ' [' + f[2] + ']' : '')).join('\n'));
console.log('viewport', JSON.stringify(p.viewportSize()), 'sw', await p.evaluate(() => !!navigator.serviceWorker.controller));
await b.close();
