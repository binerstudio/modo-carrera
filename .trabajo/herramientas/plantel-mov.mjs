/* plantel CON movimiento: la hoja sube animada, se arrastra y se cierra; las barras crecen; nada queda a medio camino.
   node plantel-mov.mjs <ancho> <alto> */
import { chromium } from 'playwright';
const [w, h] = process.argv.slice(2).map(Number);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'no-preference', hasTouch: w <= 600 || h <= 500 });
const p = await ctx.newPage();
const errores = []; p.on('pageerror', e => errores.push(e.message)); p.on('dialog', d => d.accept());
await ctx.route(u => !u.href.startsWith('http://localhost:8080'), r => r.abort());
await p.addInitScript(l => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; window.MC_MOV_OFF = 0; window.__limpiar = l }, !!process.env.LIMPIAR);
await p.goto('http://localhost:8080/index.html', { waitUntil: 'load' }); await p.waitForTimeout(1500);
await p.addStyleTag({ content: '.ctoast,.mcLogroToast,.x-toast,#ndAviso{display:none!important}' });
await p.evaluate(async () => { const esperar = ms => new Promise(r => setTimeout(r, ms)); go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); for (let i = 0; i < 10; i++) { try { MCSorteoVer.cerrar() } catch (e) { } await esperar(120) } });
const R = {}, ev = (f, a) => p.evaluate(f, a), esperar = ms => p.waitForTimeout(ms), vert = w <= 600;
R.mov = await ev(() => ({ claseMov: document.documentElement.classList.contains('mc-mov'), on: !!(window.MCMov && MCMov.on()) }));
await ev(() => { go('squad'); MC12.sqView('xi') }); await esperar(900);
const hoja = () => ev(() => { const fi = document.querySelector('#enPl .en-fi'), s = getComputedStyle(fi), r = fi.getBoundingClientRect(); return { abierta: document.body.classList.contains('fx-hoja'), vis: s.visibility, y: Math.round(new DOMMatrix(s.transform).f), top: Math.round(r.top), alto: Math.round(r.height), inline: fi.getAttribute('style') || '' } });
const barras = () => ev(() => [...document.querySelectorAll('#enPl .en-at u')].map(u => +new DOMMatrix(getComputedStyle(u).transform).a.toFixed(2)).join(' '));
R['entrada: nada queda transparente ni corrido'] = await ev(() => { const mal = []; document.querySelectorAll('#enPl, #enPl .en-pbar, #enPl .en-pitch, #enPl .en-subs, #enPl .en-cards .en-card').forEach(e => { const s = getComputedStyle(e); if (+s.opacity < .99) mal.push(e.className + ' opacidad ' + s.opacity) }); return mal.length ? 'FALLA ' + mal.slice(0, 4).join(' · ') : 'OK' });
try {
if (vert) {
  R['cerrada al entrar'] = await hoja();
  await p.locator('#enPl .en-cards .en-card[data-i="6"]').click(); await esperar(90); const a1 = await hoja(), b1 = await barras(); await esperar(900); const a2 = await hoja(), b2 = await barras();
  R['sube animada'] = a1.abierta && a1.vis === 'visible' && a1.y > 4 && a2.y === 0 ? `OK (a los 90 ms va por ${a1.y}px de ${a1.alto}; al final 0)` : 'FALLA ' + JSON.stringify([a1, a2]);
  R['barras: crecen al subir la hoja'] = `a los 90 ms: ${b1} · al final: ${b2}`;
  /* arrastre con el mouse desde el tirador: poco (vuelve) y mucho (cierra) */
  const gx = Math.round(w / 2), gy = a2.top + 14;
  await p.mouse.move(gx, gy); await p.mouse.down(); await p.mouse.move(gx, gy + 20, { steps: 3 }); await esperar(350); await p.mouse.move(gx, gy + 60, { steps: 4 }); await esperar(450); const d1 = await hoja(); await p.mouse.up(); await esperar(600); const d2 = await hoja();
  R['arrastre corto: sigue al dedo y vuelve'] = d1.y > 30 && d2.abierta && d2.y === 0 && !/transform/.test(d2.inline) ? `OK (bajó ${d1.y}px y volvió)` : 'FALLA ' + JSON.stringify([d1, d2]);
  R['texto seleccionado por el arrastre'] = await ev(() => { const t = String(getSelection()); if (window.__limpiar) getSelection().removeAllRanges(); return t.slice(0, 60) || '(nada)' });
  await p.mouse.move(gx, gy); await p.mouse.down(); await p.mouse.move(gx, gy + 30, { steps: 3 }); await p.mouse.move(gx, gy + 220, { steps: 6 }); const d3 = await hoja(); await p.mouse.up(); await esperar(80); const d4 = await hoja(); await esperar(700); const d5 = await hoja();
  R['arrastre largo: cierra deslizando (no desaparece de golpe)'] = d3.y > 150 && !d4.abierta && d4.vis === 'visible' && d4.y > d3.y - 5 && !d5.abierta && d5.vis === 'hidden' ? `OK (soltada en ${d3.y}px; a los 80 ms va por ${d4.y}px y se ve; al final oculta)` : 'FALLA ' + JSON.stringify([d3, d4, d5]);
  R['después de cerrar no queda estilo en línea'] = d5.inline.replace(/\s/g, '') === '' ? 'OK' : 'queda: ' + d5.inline;
  /* la ✕ y el velo, con movimiento */
  await p.locator('#enPl .en-cards .en-card[data-i="7"]').click({ timeout: 4000 }); await esperar(700); await p.locator('#enPl .en-fix').click(); await esperar(100); const x1 = await hoja(); await esperar(600); const x2 = await hoja();
  R['✕: baja animada'] = !x1.abierta && x1.vis === 'visible' && x1.y > 0 && x2.vis === 'hidden' ? `OK (a los 100 ms va por ${x1.y}px)` : 'FALLA ' + JSON.stringify([x1, x2]);
  await p.locator('#enPl .en-cards .en-card[data-i="7"]').click(); await esperar(700); await p.mouse.click(Math.round(w / 2), 30); await esperar(700); const v1 = await hoja();
  R['velo: cierra'] = !v1.abierta && v1.vis === 'hidden' ? 'OK' : 'FALLA ' + JSON.stringify(v1);
  /* botones de la hoja con movimiento: Cambiar abre el menú encima */
  await p.locator('#enPl .en-cards .en-card[data-i="6"]').click(); await esperar(700);
  await p.locator('#enPl .en-fi .en-acts .en-btn').first().click(); await esperar(700);
  R['Cambiar con movimiento'] = await ev(() => { const s = document.getElementById('sheet'), m = document.getElementById('modal'); if (!m || !m.classList.contains('open') && getComputedStyle(m).display === 'none') return 'FALLA: no abrió'; const r = s.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 60)); return e && s.contains(e) ? 'OK (ventana encima)' : 'FALLA (arriba: ' + (e && (e.id || e.className)) + ')' });
  await ev(() => { try { closeModal() } catch (e) { } FXP.cerrarFicha() }); await esperar(500);
} else {
  await p.locator('#enPl .en-cards .en-card[data-i="6"]').click(); await esperar(90); const b1 = await barras(); await esperar(900); const b2 = await barras();
  R['barras: crecen al elegir'] = `a los 90 ms: ${b1} · al final: ${b2}`;
  R['ficha a la derecha, sin transformar'] = await hoja();
}
} catch (e) { R.ERROR = String(e.message || e).split('\n').slice(0, 3).join(' | ').slice(0, 400); R.alFallar = await hoja() }
R['página'] = await ev(() => ({ activa: (document.querySelector('.page.active') || {}).id, anchoPagina: document.documentElement.scrollWidth, ancho: innerWidth }));
console.log(JSON.stringify({ R, errores }, null, 1));
await p.screenshot({ path: `cap/plantel-mov-${w}.png` });
await b.close();
