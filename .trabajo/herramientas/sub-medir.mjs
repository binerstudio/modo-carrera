import { chromium } from 'playwright';
const b = await chromium.launch();
const CREAR = `go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); try { MCSorteoVer.cerrar() } catch (e) { }`;
const medir = async (url, prep, sel, selOn) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
  await p.addInitScript(() => { window.MC_MOV_OFF = 1; window.MC_SORTEO_MS = 0 });
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(1200); if (prep) { await p.evaluate(prep); await p.waitForTimeout(1200) }
  const r = await p.evaluate(([sel, selOn]) => { const n = document.querySelector(sel); if (!n) return null; const on = n.querySelector(selOn); const R = e => { const x = e.getBoundingClientRect(); return [Math.round(x.left * 10) / 10, Math.round(x.top * 10) / 10, Math.round(x.width * 10) / 10, Math.round(x.height * 10) / 10] };
    return { fila: R(n), sl: n.scrollLeft, sw: n.scrollWidth, cw: n.clientWidth, on: on ? { t: on.textContent, r: R(on), ol: on.offsetLeft, op: on.offsetParent && (on.offsetParent.id || on.offsetParent.className || on.offsetParent.tagName) } : null, todos: [...n.children].map(a => [a.textContent, Math.round(a.getBoundingClientRect().left * 10) / 10]) } }, [sel, selOn]);
  await ctx.close(); return r };
const J = x => console.log(JSON.stringify(x));
for (const [s, prep] of [['negociacion', `${CREAR}; go('market'); MC12.nego()`], ['plantel', `${CREAR}; go('squad'); MC12.sqView('xi')`], ['tacticas', `${CREAR}; go('tactics')`], ['noticias', `${CREAR}; go('news')`], ['copas', `${CREAR}; go('league'); MC12.lg('cup')`], ['fichajes', `${CREAR}; go('market')`]]) {
  console.log('== ' + s); console.log('MAQUETA'); J(await medir(`http://localhost:8080/diseno/index.html?s=${s}&estatico`, null, '.sub', '.on'));
  console.log('JUEGO'); J(await medir('http://localhost:8080/index.html', prep, '#enSub', '.en-on')) }
await b.close();
