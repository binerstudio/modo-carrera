import { chromium } from 'playwright';
const b = await chromium.launch(); const R = {};
for (const vp of [{ width: 1280, height: 720 }, { width: 390, height: 664 }]) {
  const ctx = await b.newContext({ viewport: vp, reducedMotion: 'reduce' }); const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
  await ctx.route(u => !u.href.startsWith('http://localhost:8080'), r => r.abort());
  await p.addInitScript(() => { window.MC_MOV_OFF = 1 }); await p.goto('http://localhost:8080/index.html'); await p.waitForTimeout(1500);
  const r = R[vp.width] = {}; const cls = () => p.evaluate(() => (document.getElementById('mcCta') || {}).className || '(cerrada)');
  await p.click('#miH .usr'); await p.waitForTimeout(300); r.abre = await cls();
  r.tabOnline = await p.evaluate(() => (document.querySelector('#miH .fx-tabs button.on') || {}).dataset?.k);
  await p.click('#mcCta .ctabs2 button:has-text("Crear Cuenta")'); r.crear = !!(await p.$('#mcCta #cUsr:visible'));
  await p.fill('#mcCta #cUsr', 'x'); await p.click('#mcCta .ctabs2 button:has-text("Iniciar Sesión")'); r.entrar = !(await p.$('#mcCta #cUsr'));
  await p.fill('#mcCta #cEm', 'a@b.com'); await p.fill('#mcCta #cPw', 'abc'); await p.click('#mcCta .cin .ojo'); r.ojo = await p.$eval('#mcCta #cPw', i => i.type);
  await p.click('#mcCta .crec label'); r.rec = await p.$eval('#cRec', i => i.checked);
  await p.click('#mcCta .cbtn'); await p.waitForTimeout(400); r.msgEntrar = await p.textContent('#mcCta .cmsg').catch(() => '(sin mensaje)');
  await p.click('#mcCta .crec > button'); await p.waitForTimeout(400); r.msgOlvido = await p.textContent('#mcCta .cmsg').catch(() => '(sin mensaje)');
  await p.click('#mcCta .cprov >> nth=1'); await p.waitForTimeout(400); r.toast = await p.evaluate(() => [...document.querySelectorAll('.ctoast')].map(t => t.textContent).join('|'));
  if (vp.width < 600) { await p.click('#mcCta .cat'); r.cat = await cls() } else { await p.click('#fxHelp button:has-text("Volver")'); r.volverAyuda = await cls() }
  await p.click('#miH .usr'); await p.waitForTimeout(200); await p.click('#miH .fx-tabs button[data-k="jugar"]'); await p.waitForTimeout(300); r.pestana = [await cls(), await p.evaluate(() => (document.querySelector('#miH .fx-tabs button.on') || {}).dataset?.k)];
  await p.click('#miH .cfg'); await p.waitForTimeout(200); r.ajustes = await cls(); r.tabAjustes = await p.evaluate(() => (document.querySelector('#miH .fx-tabs button.on') || {}).dataset?.k);
  r.err = err; await ctx.close();
}
console.log(JSON.stringify(R, null, 1)); await b.close();
