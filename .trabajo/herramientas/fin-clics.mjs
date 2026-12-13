import { chromium } from 'playwright';
const [w, h] = (process.argv[2] || '1280x720').split('x').map(Number);
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: w <= 600 });
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERROR JS:', e.message)); p.on('dialog', d => { console.log('DIALOGO:', d.message()); d.accept() });
await p.addInitScript(() => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; window.MC_MOV_OFF = 1 });
await p.goto('http://localhost:8080/index.html'); await p.waitForTimeout(1200);
await p.evaluate(async () => { go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); await new Promise(r => setTimeout(r, 800)); try { closeModal() } catch (e) { } document.querySelectorAll('.x-toast,.ctoast').forEach(e => e.remove()) });
const est = () => p.evaluate(() => ({ b: career.budget, s: career.stadium, a: career.academy, t: career.training, pg: document.querySelector('.page.active').id }));
const r = [];
await p.evaluate(() => go('board')); await p.waitForTimeout(300);
for (const [t, n] of [['stadium', 'Estadio'], ['academy', 'Academia'], ['training', 'Entreno']]) {
  const a = await est(); await p.click(`#enOf button[onclick*="upgrade('${t}')"]`); await p.waitForTimeout(200); const d = await est();
  const txt = await p.evaluate(() => document.querySelector('#enOf .en-c3').innerText.replace(/\s+/g, ' '));
  r.push(`${n}: caja ${a.b}→${d.b}, nivel ${t} ${a[t[0]]}→${d[t[0]]} · ${txt}`);
}
await p.click('#enOf .en-bal .en-lk'); await p.waitForTimeout(300);
r.push('Compromisos: hoja abierta=' + await p.evaluate(() => document.getElementById('modal').classList.contains('open') + ' · ' + document.getElementById('sheet').innerText.slice(0, 80).replace(/\s+/g, ' ')));
await p.screenshot({ path: `../cap/oficina-comp-${w}.png` });
await p.evaluate(() => closeModal()); await p.waitForTimeout(200);
if (w > 600) { await p.click('#enOf .en-hx .en-lk'); await p.waitForTimeout(300); r.push('Contratos: ' + JSON.stringify(await est()) + ' tab=' + await p.evaluate(() => { try { return marketTab } catch (e) { return '?' } })); }
await p.evaluate(() => go('board')); await p.waitForTimeout(200);
/* sub-pestañas */
for (const s of ['Noticias', 'Ajustes', 'Finanzas']) { await p.click(`#enSub >> text=${s}`); await p.waitForTimeout(250); r.push('sub ' + s + ': ' + (await est()).pg) }
console.log(r.join('\n')); await b.close();
