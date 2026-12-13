import { chromium, devices } from 'playwright';
const URL = 'http://localhost:8080/index.html';
const b = await chromium.launch();
async function medir(nombre, cambiar) {
  const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage();
  await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
  if (cambiar) await p.route('**/index.html', async route => { const r = await route.fetch(); let t = await r.text(); t = cambiar(t); await route.fulfill({ response: r, body: t }) });
  const files = []; let bytes = 0; const errs = []; p.on('pageerror', e => errs.push(e.message));
  p.on('response', async r => { try { const buf = await r.body(); bytes += buf.length; files.push([r.url().replace(/^.*\/\/[^/]+\//, '').split('?')[0], buf.length]); } catch (e) { } });
  const t0 = Date.now(); await p.goto(URL, { waitUntil: 'load' }); await p.waitForFunction(() => !document.documentElement.classList.contains('mc-cargando'), null, { timeout: 30000 }); const tv = Date.now() - t0; await p.waitForTimeout(800);
  const usados = await p.evaluate(() => { const m = {}; const vis = e => { const r = e.getBoundingClientRect(); return r.width && r.height };
    document.querySelectorAll('body *').forEach(e => { if (!vis(e) || !e.childNodes.length || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; const c = getComputedStyle(e); const k = c.fontWeight + (c.fontStyle === 'italic' ? 'i' : ''); (m[k] = m[k] || []).push((e.id ? '#' + e.id : '') + '.' + String(e.className).split(' ')[0] + (e.closest('.page') ? '@' + e.closest('.page').id : '')) }); const o = {}; for (const k in m) o[k] = m[k].length + ': ' + [...new Set(m[k])].slice(0, 6).join(' '); return o });
  console.log('==', nombre, 'KB', Math.round(bytes / 1024), 'visible ms', tv, 'errores', errs.length);
  console.log(' fuentes:', files.filter(f => /fuentes\/.*woff2/.test(f[0])).map(f => f[0].replace(/.*barlow-sc-/, '').replace('.woff2', '')).join(' '));
  console.log(' ligas/escudos:', files.filter(f => /assets\/(ligas|escudos)/.test(f[0])).length, ' usados al final:', JSON.stringify(usados));
  await ctx.close();
}
await medir('actual');
await medir('sin layout mientras carga (body>* display:none)', t => t.replace('html.mc-cargando body{visibility:hidden}', 'html.mc-cargando body{visibility:hidden}html.mc-cargando body>*{display:none!important}'));
await b.close();
