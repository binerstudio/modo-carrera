import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 900, height: 420 }, deviceScaleFactor: 2 })).newPage();
await p.goto('http://localhost:8080/index.html', { waitUntil: 'load' }); await p.waitForTimeout(1200);
await p.evaluate(() => { document.documentElement.classList.remove('mc-cargando'); const d = document.createElement('div'); d.id = 'prueba'; d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#050807;padding:20px;display:grid;gap:14px;align-content:start;color:#fff;font:12px sans-serif';
  const fila = (t, h) => `<div style="display:flex;align-items:center;gap:16px"><span style="width:230px;color:#999">${t}</span>${h}</div>`;
  d.innerHTML = ['logo-horizontal-blanco', 'logo-horizontal-oscuro', 'logo-horizontal', 'logo-horizontal-negro'].map(n => fila(n + '.svg (25 px)', `<img src="assets/marca/${n}.svg" style="height:25px;${/negro|^logo-horizontal$/.test(n) ? 'background:#ddd' : ''}">`)).join('')
    + fila('MCMarca simbolo 25 + nombre sub', `<span style="display:inline-flex;align-items:center;gap:7px">${MCMarca.simbolo({ px: 25 })}${MCMarca.nombre({ alto: 11, sub: true })}</span>`)
    + fila('MCMarca.logo({px:25,sub:true})', MCMarca.logo({ px: 25, sub: true }))
    + fila('juego hoy (22 + nombre 10)', `<span style="display:inline-flex;align-items:center;gap:7px">${MCMarca.simbolo({ px: 22 })}${MCMarca.nombre({ alto: 10 })}</span>`);
  document.body.appendChild(d) });
await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/claude-0/s/798034065334/scratchpad/rev-logos.png' });
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#prueba img')].map(i => [i.src.split('/').pop(), i.naturalWidth, i.naturalHeight, Math.round(i.getBoundingClientRect().width * 10) / 10]))));
await b.close();
