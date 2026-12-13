/* sonda: cómo llega el final del partido según el modo (simular / mejores / completo) con el movimiento prendido */
import { chromium } from 'playwright';
const URL = process.argv[2] || 'http://localhost:8080/index.html', modo = process.argv[3] || 'simular';
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }); const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
await p.addInitScript(() => { window.MC_VIDEO_MS = 0; window.MC_SORTEO_MS = 0; window.MC_MOV_OFF = 0 });
await p.goto(URL, { waitUntil: 'load' });
await p.waitForFunction(() => !document.documentElement.classList.contains('mc-cargando'), null, { timeout: 30000 });
await p.evaluate(() => { go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; document.getElementById('manager').value = 'Sonda'; createCareer(); try { MCSorteoVer.cerrar() } catch (e) { } });
await p.waitForTimeout(1500);
await p.evaluate(() => { try { MCSorteoVer.cerrar() } catch (e) { } go('dashboard'); openMatch() });
await p.waitForTimeout(1200);
await p.evaluate(() => {
  window.__log = []; const t0 = performance.now(); let ult = '';
  const mira = () => { const f = document.getElementById('fxFin'), m = match, T = window.MC2D; const s = JSON.stringify({ fin: !!f, cls: f ? f.className : '', done: !!m.done, fase: m.phase, et: T && T.etiqueta ? String(T.etiqueta(m) || '') : '-', mar: T && T.marcador ? String(T.marcador(m)) : '-', res: [m.h, m.a] + '', anims: document.getAnimations().filter(a => { try { return isFinite(a.effect.getComputedTiming().endTime) && a.playState === 'running' } catch (e) { return false } }).map(a => (a.animationName || a.transitionProperty || 'waapi') + '@' + ((a.effect.target || {}).id || String((a.effect.target || {}).className).slice(0, 30) || (a.effect.target || {}).nodeName)).join(' ') });
    if (s !== ult) { ult = s; window.__log.push(Math.round(performance.now() - t0) + ' ' + s) } requestAnimationFrame(mira) }; mira();
});
await p.evaluate(modo => { if (modo === 'directo') { mcSimEnd() } else mcJugarPartido({ modo, min: 3 }) }, modo);
const espera = modo === 'completo' ? 240000 : modo === 'mejores' ? 200000 : 3000;
const t = Date.now();
while (Date.now() - t < espera) { await p.waitForTimeout(500); const fin = await p.evaluate(() => !!document.getElementById('fxFin') && !document.getAnimations().some(a => a.playState === 'running' && isFinite(a.effect.getComputedTiming().endTime))); if (fin && Date.now() - t > 2500) break; if (modo === 'completo') await p.evaluate(() => { try { if (match.phase === 'ht') mcMainAction() } catch (e) { } }) }
console.log((await p.evaluate(() => window.__log)).join('\n'));
console.log('errores:', errs.join(' | ') || 'ninguno');
await p.screenshot({ path: process.argv[4] || '/tmp/claude-0/s/798034065334/scratchpad/sonda-final-' + modo + '.png' });
await b.close();
