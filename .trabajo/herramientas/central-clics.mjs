/* clic real (Playwright) en cada control de la central, en el tamaño pedido. Uso: node central-clics.mjs <ancho> <alto> [claro] */
import { chromium } from 'playwright';
const [w, h, claro] = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, reducedMotion: 'reduce', hasTouch: +w <= 600 || +h <= 500 });
const p = await ctx.newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
await ctx.route(u => !u.href.startsWith('http://localhost:8080'), r => r.abort());
await p.addInitScript(() => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; window.MC_MOV_OFF = 1 });
await p.goto('http://localhost:8080/index.html', { waitUntil: 'load' }); await p.waitForTimeout(1500);
await p.evaluate(async () => { go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); for (let i = 0; i < 10; i++) { try { MCSorteoVer.cerrar() } catch (e) { } await new Promise(r => setTimeout(r, 60)) }
  for (let i = 0; i < 3; i++) { openMatch(); if (!match) break; mcSimEnd(); match.finished = true; try { finishMatch() } catch (e) { } } go('dashboard') });
await p.waitForTimeout(600);
const vert = +w <= 600, H = '#fxHub';
const estado = () => p.evaluate(() => { const m = document.getElementById('modal'); return { pagina: (document.querySelector('.page.active') || {}).id, ventana: !!m && m.classList.contains('open') ? (m.textContent.trim().slice(0, 40)) : '', fase: typeof match !== 'undefined' && match ? match.phase : '', sub: [...document.querySelectorAll('#enSub .on,#enSub [aria-selected=true]')].map(x => x.textContent.trim()).join() } });
const volver = async () => { await p.evaluate(() => { try { closeModal() } catch (e) { } document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ndAviso').forEach(x => x.remove()); go('dashboard'); scrollTo(0, 0) }); await p.waitForTimeout(200) };
const L = [['correo (LEER)', `${H} .en-mail`], ['AVANZAR', `${H} .en-av`], ['seguir de cerca', vert ? `${H} .en-segv` : `${H} .en-c1 .en-seg`], ['red de fichajes', vert ? null : `${H} .en-fx`], ['noticia 1', `${H} .en-nw button >> nth=0`], ['noticia 2', `${H} .en-nw button >> nth=1`], ['noticia 3', vert ? null : `${H} .en-nw button >> nth=2`], ['tablas', `${H} .en-ctb`], ['Tácticas', `${H} .en-c3 .en-tile >> nth=0`], ['Calendario', `${H} .en-c3 .en-tile >> nth=1`], ['Finanzas', `${H} .en-c3 .en-tile >> nth=2`], ['Academia', `${H} .en-c3 .en-tile >> nth=3`]];
for (const [n, sel] of L) {
  if (!sel) { console.log(n.padEnd(18), '— no va en este tamaño'); continue }
  await volver(); let err = '';
  try { const l = p.locator(sel); await l.scrollIntoViewIfNeeded({ timeout: 2000 }); await l.click({ timeout: 2500 }) } catch (e) { err = e.message.split('\n')[0].slice(0, 100) }
  await p.waitForTimeout(350);
  console.log(n.padEnd(18), err ? 'ERROR ' + err : JSON.stringify(await estado()));
}
/* teclado: Enter en la tabla (role=button) y en un botón */
await volver(); await p.focus(`${H} .en-ctb`); await p.keyboard.press('Enter'); await p.waitForTimeout(300); console.log('tabla con Enter'.padEnd(18), JSON.stringify(await estado()));
await volver();
if (claro) { await p.evaluate(() => { document.documentElement.classList.add('mc-claro') }); }
console.log('errores JS:', errs.length ? errs : 'ninguno');
await b.close();
