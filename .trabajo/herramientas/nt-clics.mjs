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
  for (let i = 0; i < 3; i++) { openMatch(); if (!match) break; mcSimEnd(); match.finished = true; try { finishMatch() } catch (e) { } } });
await p.waitForTimeout(600); const vert = +w <= 600;
await p.evaluate(() => { document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ndAviso').forEach(x => x.remove()); go('news'); MCNoticias.tab('todo') }); await p.waitForTimeout(400);
const R = '#news .en-s-noticias';
const st = () => p.evaluate(() => { const m = document.getElementById('modal'); return { pag: (document.querySelector('.page.active') || {}).id, hoja: !!document.getElementById('ndVer'), modal: !!m && m.classList.contains('open'), fase: typeof match !== 'undefined' && match ? match.phase : null, cat: (document.querySelector('#news .en-cats .en-on') || {}).textContent, lead: (document.querySelector('#news .en-post > p b') || {}).textContent } });
const ini = async () => { await p.evaluate(() => { try { closeModal() } catch (e) { } try { MCNoticias.cerrarVer() } catch (e) { } document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ndAviso').forEach(x => x.remove()); if (typeof match !== 'undefined' && match && !match.finished) { try { mcSimEnd(); match.finished = true; finishMatch() } catch (e) { } } go('news'); scrollTo(0, 0) }); await p.waitForTimeout(250) };
const clic = async (n, sel) => { let err = ''; try { const l = p.locator(sel); await l.scrollIntoViewIfNeeded({ timeout: 2000 }); await l.click({ timeout: 2500 }) } catch (e) { err = e.message.split('\n')[0].slice(0, 110) } await p.waitForTimeout(350); console.log(n.padEnd(20), err ? 'ERROR ' + err : JSON.stringify(await st())) };
await ini(); console.log('inicio'.padEnd(20), JSON.stringify(await st()));
if (!vert) for (const k of [1, 2, 3, 4, 0]) await clic('categoría ' + k, `${R} .en-cats button >> nth=${k}`);
await ini(); await clic('nota 1 (elegir)', `${R} .en-nc >> nth=0`);
await clic('siguiente', `${R} .en-post .en-sig`);
await clic('posteo (ver)', `${R} .en-post .en-pic`);
await clic('hoja: Ver más', `#ndVer .ndTx button`);
await ini(); await clic('Avanzar', `${R} .en-date .en-btn`);
await ini(); await p.focus(`${R} .en-post`); await p.keyboard.press('Enter'); await p.waitForTimeout(300); console.log('posteo con Enter'.padEnd(20), JSON.stringify(await st()));
console.log('errores JS:', errs.length ? errs : 'ninguno');
await b.close();
