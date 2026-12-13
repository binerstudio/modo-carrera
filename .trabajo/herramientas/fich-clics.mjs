/* clics reales en el mercado (h y v): node fich-clics.mjs */
import { chromium } from 'playwright';
const b = await chromium.launch(), out = [];
for (const [w, h] of [[1280, 720], [390, 844]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: w <= 600 });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.addInitScript(() => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; window.MC_MOV_OFF = 1 });
  await p.goto('http://localhost:8080/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const e = ms => new Promise(r => setTimeout(r, ms)); go('newcareer'); document.getElementById('country').value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); for (let i = 0; i < 10; i++) { try { MCSorteoVer.cerrar() } catch (x) { } await e(120) } document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ndAviso').forEach(x => x.remove()); try { closeModal() } catch (x) { } });
  await p.click('nav.nav [data-go="market"]'); await p.waitForTimeout(400);
  const L = async () => p.evaluate(() => ({ n: document.querySelectorAll('#enMk .en-lr').length, prim: (document.querySelector('#enMk .en-lr .en-nm') || {}).textContent, cnt: (document.querySelector('#enMk .en-ts') || {}).textContent, vis: !document.getElementById('enMk').hidden }));
  const r = { tam: w + 'x' + h, inicio: await L() };
  await p.fill('#enMk .en-bus input', 'messi'); await p.waitForTimeout(600); r.buscar = await L();
  r.focoBuscador = await p.evaluate(() => document.activeElement && document.activeElement.matches('#enMk .en-bus input'));
  await p.fill('#enMk .en-bus input', ''); await p.waitForTimeout(600); r.limpio = await L();
  await p.click('#enMk .en-fb'); await p.waitForTimeout(300); r.filtrosAbiertos = await p.evaluate(() => ({ panel: !document.querySelector('#enMk .en-mkf').hidden, ctrls: document.querySelectorAll('#enMk .en-mkf input,#enMk .en-mkf select').length, pos: document.querySelector('#enMk .en-fpos').getClientRects().length > 0 }));
  await p.selectOption('#enMk .en-fpos select', 'POR'); await p.waitForTimeout(400); r.pos = await p.evaluate(() => [...document.querySelectorAll('#enMk .en-lr .en-pos')].slice(0, 5).map(x => x.textContent).join(','));
  await p.selectOption('#enMk .en-flg select', 'España'); await p.waitForTimeout(400); r.liga = await L();
  await p.selectOption('#enMk .en-fed select', '15-21'); await p.waitForTimeout(400); r.edad = await p.evaluate(() => [...document.querySelectorAll('#enMk .en-lr .en-ed')].slice(0, 5).map(x => x.textContent).join(',') + ' · panel ' + [...document.querySelectorAll('#enMk .en-mkf .rg input')].map(x => x.value).join('-'));
  await p.selectOption('#enMk .en-mkf label:first-child select', { index: 3 }); await p.waitForTimeout(400); r.nacionalidad = await L();
  await p.fill('#enMk .en-mkf input[type=search]', 'barc'); await p.waitForTimeout(600); r.equipo = { ...(await L()), foco: await p.evaluate(() => !!document.activeElement && document.activeElement.matches('#enMk .en-mkf input[type=search]')) };
  await p.click('#enMk .en-mkf .en-lk'); await p.waitForTimeout(400); r.limpiar = { ...(await L()), pos: await p.evaluate(() => document.querySelector('#enMk .en-fpos span').textContent), edad: await p.evaluate(() => document.querySelector('#enMk .en-fed span').textContent) };
  await p.click('#enMk .en-mkf label.ck >> nth=1'); await p.waitForTimeout(400); r.libres = await L();
  await p.click('#enMk .en-mkf label.ck >> nth=1'); await p.waitForTimeout(400);
  await p.selectOption('#enMk .en-mkf .sl select >> nth=-1', 'pot'); await p.waitForTimeout(400); r.orden = await L();
  await p.click('#enMk .en-fb'); await p.waitForTimeout(300); r.filtrosCerrados = await p.evaluate(() => document.querySelector('#enMk .en-mkf').hidden);
  if (w > 600) { await p.click('#enMk .en-lr .en-st >> nth=0'); await p.waitForTimeout(300); r.fav = await p.evaluate(() => [document.querySelectorAll('#enMk .en-st.en-on').length, JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.startsWith('mc12_seguimiento_'))) || '[]').length]); }
  await p.click('#enMk .en-mas'); await p.waitForTimeout(400); r.mas = await L();
  await p.click(w > 600 ? '#enMk .en-lr .en-btn >> nth=0' : '#enMk .en-lr >> nth=0'); await p.waitForTimeout(400); r.fichar = await p.evaluate(() => ({ m12N: !!document.getElementById('m12N') && document.getElementById('m12N').getClientRects().length > 0, pagina: document.querySelector('.page.active').id, enMk: !document.getElementById('enMk').hidden }));
  await p.evaluate(() => MC12.k2Tab('buy')); await p.waitForTimeout(300);
  await p.click('#enSub >> text=Lista de deseos'); await p.waitForTimeout(400); r.deseos = { ...(await L()), titulo: await p.evaluate(() => document.querySelector('#enMk .en-tt').textContent) };
  await p.screenshot({ path: `../cap/fich-deseos-${w}.png` });
  for (const t of ['Ventas', 'Ofertas', 'Historial']) { await p.click(`#enSub >> text=${t}`); await p.waitForTimeout(400); r[t] = await p.evaluate(() => ({ enMk: document.getElementById('enMk').hidden ? 'oculto' : 'visible', viejo: getComputedStyle(document.getElementById('m12K2')).display })); await p.screenshot({ path: `../cap/fich-${t}-${w}.png` }) }
  await p.click('#enSub >> text=Mercado'); await p.waitForTimeout(400); r.vuelta = await L();
  r.errores = errs; out.push(r); await ctx.close();
}
console.log(JSON.stringify(out, null, 1)); await b.close();
