import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 400, height: 200 }, deviceScaleFactor: 10 })).newPage();
await p.goto('http://localhost:8080/index.html', { waitUntil: 'load' }); await p.waitForTimeout(1200);
const html = process.argv[2] || '';
await p.evaluate(html => { document.documentElement.classList.remove('mc-cargando'); const d = document.createElement('div'); d.id = 'prueba'; d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#000';
  d.innerHTML = `<div style="position:absolute;left:20px;top:20px;height:25px;width:100px"><img src="assets/marca/logo-horizontal-blanco.svg" style="height:25px;display:block"></div>
   <div id="mio" style="position:absolute;left:20px;top:80px;height:25px;display:flex;align-items:center">${html || ''}</div>`;
  document.body.appendChild(d) }, html ? await p.evaluate(h => eval(h), html) : '');
await p.waitForTimeout(400);
await p.screenshot({ path: '/tmp/claude-0/s/798034065334/scratchpad/rev-logo-geo.png', clip: { x: 0, y: 0, width: 400, height: 140 } });
await b.close();
