import { chromium } from 'playwright';
const b = await chromium.launch();
const CREAR = `go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); try { MCSorteoVer.cerrar() } catch (e) { }`;
for (const [vp, prep, sel] of [[[1280, 720], `go('newcareer')`, '#enTopI .top .logo'], [[1280, 720], '', '#miH .top .logo'], [[1280, 720], CREAR, 'body>header .m12-logo'], [[390, 844], CREAR, 'body>header .m12-logo'], [[390, 844], '', '#miH .top .logo']]) {
  const ctx = await b.newContext({ viewport: { width: vp[0], height: vp[1] } }); const p = await ctx.newPage();
  await p.addInitScript(() => { window.MC_MOV_OFF = 1; window.MC_SORTEO_MS = 0 });
  await p.goto('http://localhost:8080/index.html', { waitUntil: 'load' }); await p.waitForTimeout(1200); if (prep) { await p.evaluate(prep); await p.waitForTimeout(1200) }
  const r = await p.evaluate(sel => { const R = e => { if (!e) return null; const x = e.getBoundingClientRect(); return [Math.round(x.left * 10) / 10, Math.round(x.top * 10) / 10, Math.round(x.width * 10) / 10, Math.round(x.height * 10) / 10] }; const L = document.querySelector(sel); if (!L) return null;
    const sim = L.querySelector('.mc-sim'), nom = L.querySelector('.mc-nom'), tit = L.querySelector('.mc-tit'), sub = L.querySelector('.mc-sub');
    return { logo: R(L), sim: R(sim), nom: nom && getComputedStyle(nom).display !== 'none' ? R(nom) : 'oculto', tit: tit && tit.checkVisibility() ? R(tit) : 'oculto', sub: sub && sub.checkVisibility() ? R(sub) : (sub ? 'oculto' : 'NO HAY'), c: sim && getComputedStyle(sim.querySelectorAll('path')[1]).fill, anillo: sim && getComputedStyle(sim.querySelectorAll('path')[0]).fill } }, sel);
  console.log(vp.join('x'), sel, JSON.stringify(r)); await ctx.close() }
await b.close();
