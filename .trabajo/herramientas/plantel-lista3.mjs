/* ¿qué reglas del bloque HEREDADO (ya borrado) tocaban la vista de lista? Se inyecta el CSS viejo con fx-sq puesto y se compara la caja de cada elemento */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const viejo = readFileSync(new URL('../cap/plantel-css-viejo.txt', import.meta.url), 'utf8');
const [w, h] = process.argv.slice(2).map(Number);
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }), p = await ctx.newPage();
p.on('pageerror', e => console.log('ERROR JS:', e.message));
await ctx.route(u => !u.href.startsWith('http://localhost:8080'), r => r.abort());
await p.addInitScript(() => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; window.MC_MOV_OFF = 1 });
await p.goto('http://localhost:8080/index.html', { waitUntil: 'load' }); await p.waitForTimeout(1500);
const r = await p.evaluate(async viejo => {
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); for (let i = 0; i < 10; i++) { try { MCSorteoVer.cerrar() } catch (e) { } await esperar(120) }
  go('squad'); MC12.sqView('list'); await esperar(500);
  const Q = document.getElementById('m12Q'), todos = () => [Q, ...Q.querySelectorAll('*')];
  const foto = () => todos().map(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), s.color, s.backgroundColor, s.borderTopColor, s.font, s.display, s.borderRadius].join('|') });
  const a = foto();
  Q.classList.add('fx-sq'); const st = document.createElement('style'); st.textContent = viejo; document.head.appendChild(st); await esperar(200);
  const d = foto(), E = todos(), dif = [];
  for (let i = 0; i < E.length; i++) if (a[i] !== d[i]) dif.push((E[i].tagName + '.' + String(E[i].className.baseVal ?? E[i].className)).slice(0, 40) + '\n   ahora: ' + a[i] + '\n   13.0:  ' + d[i]);
  return { n: E.length, distintos: dif.length, primeros: dif.slice(0, 14) };
}, viejo);
console.log(JSON.stringify(r, null, 1).replace(/\\n/g, '\n'));
await b.close();
