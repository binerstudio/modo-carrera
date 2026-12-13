/* la hoja del plantel con el dedo (toques de verdad por CDP), con movimiento: node plantel-tactil.mjs <ancho> <alto> */
import { chromium } from 'playwright';
const [w, h] = process.argv.slice(2).map(Number);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'no-preference', hasTouch: true, isMobile: true });
const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p);
const errores = []; p.on('pageerror', e => errores.push(e.message)); p.on('dialog', d => d.accept());
await ctx.route(u => !u.href.startsWith('http://localhost:8080'), r => r.abort());
await p.addInitScript(() => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; window.MC_MOV_OFF = 0 });
await p.goto('http://localhost:8080/index.html', { waitUntil: 'load' }); await p.waitForTimeout(1500);
await p.addStyleTag({ content: '.ctoast,.mcLogroToast,.x-toast,#ndAviso{display:none!important}' });
await p.evaluate(async () => { const esperar = ms => new Promise(r => setTimeout(r, ms)); go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); for (let i = 0; i < 10; i++) { try { MCSorteoVer.cerrar() } catch (e) { } await esperar(120) } });
const R = {}, ev = (f, a) => p.evaluate(f, a), esperar = ms => p.waitForTimeout(ms);
const toque = async (tipo, x, y) => cdp.send('Input.dispatchTouchEvent', { type: tipo, touchPoints: tipo === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
const arrastre = async (x, y0, y1, pasos, ms) => { await toque('touchStart', x, y0); for (let i = 1; i <= pasos; i++) { await toque('touchMove', x, Math.round(y0 + (y1 - y0) * i / pasos)); await esperar(ms / pasos) } };
const hoja = () => ev(() => { const fi = document.querySelector('#enPl .en-fi'), s = getComputedStyle(fi), r = fi.getBoundingClientRect(); return { abierta: document.body.classList.contains('fx-hoja'), vis: s.visibility, y: Math.round(new DOMMatrix(s.transform).f), top: Math.round(r.top), alto: Math.round(r.height), sc: Math.round(fi.scrollTop), scMax: fi.scrollHeight - fi.clientHeight, pag: Math.round(scrollY) } });
try {
  await ev(() => { go('squad'); MC12.sqView('xi') }); await esperar(900);
  const c = await ev(() => { const r = [...document.querySelectorAll('#enPl .en-cards .en-card')].sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top))[0].getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)] });
  await p.touchscreen.tap(c[0], c[1]); await esperar(800); const a = await hoja();
  R['toque en una carta: sube la hoja'] = a.abierta && a.vis === 'visible' && a.y === 0 ? `OK (hoja de ${a.alto}px, arriba en ${a.top}; contenido desliza ${a.scMax}px)` : 'FALLA ' + JSON.stringify(a);
  const x = Math.round(w / 2);
  if (a.scMax > 4) {  /* la hoja no entra entera: hacia arriba desliza su contenido (y no la página de atrás) */
    await arrastre(x, a.top + a.alto - 120, a.top + 60, 6, 300); await toque('touchEnd'); await esperar(500); const s1 = await hoja();
    R['dedo hacia arriba: desliza el contenido de la hoja'] = s1.abierta && s1.sc > 4 && s1.y === 0 && s1.pag === a.pag ? `OK (bajó ${s1.sc}px; la página de atrás no se movió)` : 'FALLA ' + JSON.stringify(s1);
    await arrastre(x, a.top + 80, a.top + a.alto - 80, 6, 300); await toque('touchEnd'); await esperar(500); const s2 = await hoja();
    R['dedo hacia abajo con el contenido corrido: vuelve arriba, no cierra'] = s2.abierta && s2.sc < s1.sc ? `OK (quedó en ${s2.sc}px)` : 'FALLA ' + JSON.stringify(s2);
    await ev(() => { document.querySelector('#enPl .en-fi').scrollTop = 0 }); await esperar(100);
  }
  await arrastre(x, a.top + 30, a.top + 80, 5, 600); const d1 = await hoja(); await toque('touchEnd'); await esperar(600); const d2 = await hoja();
  R['arrastre corto y lento: sigue al dedo y vuelve'] = d1.y > 20 && d2.abierta && d2.y === 0 ? `OK (bajó ${d1.y}px y volvió)` : 'FALLA ' + JSON.stringify([d1, d2]);
  await arrastre(x, a.top + 30, a.top + 230, 6, 250); const d3 = await hoja(); await toque('touchEnd'); await esperar(90); const d4 = await hoja(); await esperar(600); const d5 = await hoja();
  R['arrastre largo: cierra deslizando'] = d3.y > 120 && !d4.abierta && d4.vis === 'visible' && !d5.abierta && d5.vis === 'hidden' ? `OK (soltada en ${d3.y}px; a los 90 ms va por ${d4.y}px; al final oculta)` : 'FALLA ' + JSON.stringify([d3, d4, d5]);
  await p.touchscreen.tap(c[0], c[1]); await esperar(800);
  await arrastre(x, a.top + 30, a.top + 75, 2, 60); await toque('touchEnd'); await esperar(600); const g = await hoja();
  R['gesto rápido hacia abajo: cierra'] = !g.abierta && g.vis === 'hidden' ? 'OK' : 'FALLA ' + JSON.stringify(g);
  /* con la hoja cerrada la página desliza como siempre */
  const p0 = await ev(() => scrollY); await arrastre(x, Math.round(h * .7), Math.round(h * .3), 6, 300); await toque('touchEnd'); await esperar(500); const p1 = await ev(() => scrollY);
  R['hoja cerrada: la página desliza'] = p1 > p0 + 20 || await ev(() => document.documentElement.scrollHeight <= innerHeight + 2) ? `OK (${p0} → ${p1})` : `FALLA (${p0} → ${p1})`;
} catch (e) { R.ERROR = String(e.message || e).split('\n').slice(0, 3).join(' | ').slice(0, 400) }
console.log(JSON.stringify({ R, errores }, null, 1));
await b.close();
