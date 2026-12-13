import { chromium } from 'playwright';
const b = await chromium.launch(); const out = {};
for (const [w, h] of [[1280, 720], [390, 664]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: w < 600 }); const p = await ctx.newPage();
  const err = []; p.on('pageerror', e => err.push(e.message));
  await p.addInitScript(() => { window.MC_MOV_OFF = 1 });
  await p.goto('http://localhost:8080/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(() => go('newcareer')); await p.waitForTimeout(300);
  const r = {};
  await p.selectOption('#enNC [data-k=r] select', 'Europa'); await p.waitForTimeout(100);
  r.region = await p.evaluate(() => [document.getElementById('m12ncR').value, document.querySelector('#enNC [data-k=r] span').textContent, document.querySelector('#enNC [data-k=p] span').textContent]);
  await p.selectOption('#enNC [data-k=p] select', 'Inglaterra'); await p.waitForTimeout(100);
  r.pais = await p.evaluate(() => [document.getElementById('m12ncL').value, [...document.querySelectorAll('#enNC .en-chips button')].map(x => x.textContent).join(' | ')]);
  await p.click('#enNC .en-chips button:nth-child(2)'); await p.waitForTimeout(100);
  r.div = await p.evaluate(() => document.getElementById('m12ncL').value);
  await p.click('#enNC .en-ck:nth-child(3)'); await p.waitForTimeout(100);
  r.club = await p.evaluate(() => document.querySelector('#enNC .en-ck.en-on b').textContent);
  await p.fill('#enNCq', 'river'); await p.waitForTimeout(500);
  r.busca = await p.evaluate(() => [document.activeElement.id, document.querySelectorAll('#enNC .en-ck').length]);
  await p.click('#enNC .en-ck:nth-child(1)'); await p.waitForTimeout(100);
  if (w < 600) {
    await p.evaluate(() => scrollTo(0, 1e5)); await p.waitForTimeout(100);
    r.fondo = await p.evaluate(() => { const k = document.querySelector('#enNC .en-clb').getBoundingClientRect(), s = document.querySelector('#enNC .en-selb').getBoundingClientRect(); return [Math.round(k.bottom), Math.round(s.top)] });
    await p.screenshot({ path: '/tmp/claude-0/s/798034065334/scratchpad/cap/nc-v-fondo.png' });
    await p.click('#enNC .en-dif a:nth-child(3)');
    await p.click('#enNC .en-selb .en-btn');
  } else { await p.click('#enNC .en-clb .en-btn') }
  await p.waitForTimeout(500);
  r.empezo = await p.evaluate(() => [career && career.club, career && career.country, career && career.difficulty, document.querySelector('.page.active').id]);
  r.err = err; out[w] = r; await ctx.close();
}
// volver en vertical
{ const ctx = await b.newContext({ viewport: { width: 390, height: 664 }, reducedMotion: 'reduce' }); const p = await ctx.newPage(); await p.goto('http://localhost:8080/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(() => go('newcareer')); await p.waitForTimeout(200); await p.click('#enNC .en-ncv'); await p.waitForTimeout(200); out.volver = await p.evaluate(() => document.querySelector('.page.active').id); }
console.log(JSON.stringify(out, null, 1)); await b.close();
