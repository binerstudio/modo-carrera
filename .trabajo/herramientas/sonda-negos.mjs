import { chromium } from 'playwright';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const b = await chromium.launch();
for (const vp of [{ width: 1280, height: 720 }, { width: 390, height: 844 }]) {
  const ctx = await b.newContext({ viewport: vp }); const p = await ctx.newPage();
  await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
  await p.addInitScript(() => { window.MC_VIDEO_MS = 0; window.MC_SORTEO_MS = 0 });
  await p.goto(URL, { waitUntil: 'load' }); await p.waitForFunction(() => !document.documentElement.classList.contains('mc-cargando'), null, { timeout: 30000 });
  await p.evaluate(() => { go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); try { MCSorteoVer.cerrar() } catch (e) { } });
  await p.waitForTimeout(1200);
  const r = await p.evaluate(async () => {
    try { MCSorteoVer.cerrar() } catch (e) { }
    go('market'); await new Promise(r => setTimeout(r, 400));
    const fichar = [...document.querySelectorAll('#market button,#market [onclick]')].filter(x => x.getClientRects().length && /MC12\.nego\(/.test(x.getAttribute('onclick') || ''))[0];
    const o = { hayFichar: !!fichar, onclick: fichar && fichar.getAttribute('onclick') };
    if (fichar) fichar.click(); else MC12.nego();
    await new Promise(r => setTimeout(r, 500));
    const vis = x => x.getClientRects().length > 0;
    o.pagina = (document.querySelector('.page.active') || {}).id;
    o.raices = ['enNg', 'enNo', 'm12N'].map(i => i + ':' + (document.getElementById(i) && vis(document.getElementById(i)) ? 'visible' : 'no'));
    o.pestañasNego = [...document.querySelectorAll('[onclick*="negoTab"]')].filter(vis).map(x => x.textContent.trim());
    o.enSub = [...document.querySelectorAll('#enSub button')].filter(vis).map(x => x.textContent.trim() + (x.classList.contains('en-on') ? '*' : ''));
    return o;
  });
  console.log(vp.width + 'x' + vp.height, JSON.stringify(r));
  await p.screenshot({ path: `/tmp/claude-0/s/798034065334/scratchpad/sonda-negos-${vp.width}.png` });
  await ctx.close();
}
await b.close();
