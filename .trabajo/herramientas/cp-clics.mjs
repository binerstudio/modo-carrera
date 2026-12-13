import { chromium } from 'playwright';
const b = await chromium.launch(); const out = {};
for (const [w, h] of [[1280, 720], [390, 844]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: w < 600 }); const p = await ctx.newPage();
  await ctx.route(u => !u.href.startsWith('http://localhost:8080'), r => r.abort());
  await p.addInitScript(() => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; window.MC_MOV_OFF = 1 });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('dialog', d => d.accept());
  await p.goto('http://localhost:8080/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const esperar = ms => new Promise(r => setTimeout(r, ms)); go('newcareer'); await esperar(300); document.getElementById('country').value = 'Argentina'; fillClubs(); await esperar(100); const s = document.getElementById('clubChoice'); s.value = [...s.options].find(o => /River Plate/.test(o.text)).value; createCareer(); await esperar(800); try { MCSorteoVer.cerrar() } catch (e) { } });
  const abrir = id => p.evaluate(id => { closeModal && (() => { try { closeModal() } catch (e) { } })(); go('league'); MC12.lg('cup'); MC12.cupSel(id); FXP.copaFoco(null); scrollTo(0, 0) }, id);
  const r = {};
  await abrir('cup0'); await p.waitForTimeout(300);
  const sel = w < 600 ? '#enCp .en-cpsg>button:not(.en-on)' : '#enCp .en-ct:not(.en-on)';
  await p.locator(sel).first().click(); await p.waitForTimeout(300); r.otra = await p.evaluate(() => document.querySelector('#m12L .cp2 h1').textContent + ' / ' + (document.querySelector('#enCp .en-on') || {}).textContent);
  await abrir('cup0'); await p.waitForTimeout(300); await p.locator('#enCp .en-stg span[role=button]').first().click(); await p.waitForTimeout(300); r.ronda = await p.evaluate(() => document.querySelector('#enCp .en-cpgh')?.textContent + ' n=' + document.querySelectorAll('#enCp .en-cpg .en-bm2').length);
  if (await p.locator('#enCp .en-cpgh .en-lk').count()) { await p.locator('#enCp .en-cpgh .en-lk').click(); await p.waitForTimeout(300); r.volverCuadro = await p.evaluate(() => document.querySelectorAll('#enCp .en-bk2 .en-bc2').length) }
  if (w < 600) { await abrir('cup0'); await p.waitForTimeout(300); await p.locator('#enCp .en-vb').click(); await p.waitForTimeout(300); r.vb = await p.evaluate(() => document.querySelector('#enCp .en-cpgh')?.textContent) }
  await abrir('lib'); await p.waitForTimeout(300); await p.locator('#enCp .ea-vsort').click(); await p.waitForTimeout(500); r.sorteo = await p.evaluate(() => [...document.querySelectorAll('body>*')].filter(e => getComputedStyle(e).position === 'fixed' && e.offsetHeight > 200).map(e => e.id || e.className).join(','));
  await p.evaluate(() => { try { MCSorteoVer.cerrar() } catch (e) { } try { closeModal() } catch (e) { } });
  await abrir('lib'); await p.waitForTimeout(300); r.btn = await p.locator('#enCp .en-nx .en-btn').textContent(); await p.locator('#enCp .en-nx .en-btn').click(); await p.waitForTimeout(600); r.previa = await p.evaluate(() => (document.querySelector('.page.active') || {}).id + ' ' + document.body.className);
  out[w] = r; await ctx.close();
}
console.log(JSON.stringify(out, null, 1)); await b.close();
