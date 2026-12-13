import { chromium } from 'playwright';
const b = await chromium.launch();
for (const [w, h] of [[1280, 720], [390, 844]]) {
const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w <= 600 });
const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message)); p.on('dialog', d => d.accept());
await p.addInitScript(() => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; window.MC_MOV_OFF = 0 });
await p.goto('http://localhost:8080/index.html'); await p.waitForTimeout(1500);
await p.evaluate(async () => { document.getElementById('country').value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); await new Promise(r => setTimeout(r, 800)); try { MCSorteoVer.cerrar() } catch (e) { } try { closeModal() } catch (e) { } go('tactics') });
await p.waitForTimeout(900);
const ind = () => p.evaluate(() => { const i = document.querySelector('#enTa .en-sg>.en-ind'); return i ? { tr: getComputedStyle(i).transform, w: i.style.width, bg: getComputedStyle(i).backgroundColor } : null });
const a = await ind();
await p.locator('#enTa .en-sg button').nth(3).click(); await p.waitForTimeout(60);
const mid = await ind(); await p.waitForTimeout(400); const fin = await ind();
const mismo = await p.evaluate(() => { const i = document.querySelector('#enTa .en-sg>.en-ind'), o = document.querySelector('#enTa .en-sg button.en-on'); return Math.round(new DOMMatrix(getComputedStyle(i).transform).e) === o.offsetLeft });
await p.mouse.move(5,5); await p.screenshot({ path: `../cap/tac-mov-${w}.png` });
console.log(w, JSON.stringify({ a, mid, fin, mismo, mc: await p.evaluate(() => document.documentElement.classList.contains('mc-mov')), err }));
await ctx.close() }
await b.close();
