import { chromium } from 'playwright';
const URL = 'http://localhost:8080/index.html';
const b = await chromium.launch();
for (const [w, h] of [[1280, 720], [390, 844]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: w <= 600 });
  const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message)); p.on('dialog', d => d.accept());
  await p.addInitScript(() => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; window.MC_MOV_OFF = 1 });
  await p.goto(URL); await p.waitForTimeout(1500);
  await p.evaluate(async () => { document.getElementById('country').value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); await new Promise(r => setTimeout(r, 600)); try { MCSorteoVer.cerrar() } catch (e) { } try { closeModal() } catch (e) { } });
  const R = [], ok = (n, c, x = '') => R.push((c ? 'OK  ' : 'MAL ') + n + (x ? ' ' + x : ''));
  await p.locator('nav.nav [data-go="squad"]').click(); await p.waitForTimeout(300);
  // sub-pestaña real
  await p.locator('#enSub >> text=Tácticas').first().click(); await p.waitForTimeout(300);
  ok('sub-pestaña Tácticas', await p.evaluate(() => document.querySelector('.page.active').id === 'tactics' && !!document.getElementById('enTa')));
  // formación
  await p.locator('#enTa .en-pbar select').selectOption('4-4-2'); await p.waitForTimeout(250);
  ok('formación → setFormation', await p.evaluate(() => career.formation === '4-4-2' && /4-4-2/.test(document.querySelector('#enTa .en-sel span').textContent) && /4-4-2/.test(document.querySelector('#enTa .en-ts').textContent)));
  // intercambio de dos cartas
  const n0 = await p.evaluate(() => [career.players[0].name, career.players[5].name]);
  await p.locator('#enTa .en-cards .en-card[data-i="0"]').click(); await p.waitForTimeout(150);
  const elig = await p.evaluate(() => document.querySelector('#enTa .en-card[data-i="0"]').classList.contains('en-on'));
  await p.locator('#enTa .en-cards .en-card[data-i="5"]').click(); await p.waitForTimeout(300);
  const aviso = await p.evaluate(() => document.getElementById('modal').classList.contains('open') ? document.getElementById('modal').innerText.slice(0, 60) : '');
  if (aviso) { await p.screenshot({ path: `../cap/tac-aviso-${w}.png` }); await p.locator('#modal button:has-text("CONFIRMAR CAMBIO")').click(); await p.waitForTimeout(300); R.push('     (aviso del juego: ' + aviso.replace(/\n/g, ' ') + ' → CONFIRMAR CAMBIO)') }
  const n1 = await p.evaluate(() => [career.players[0].name, career.players[5].name, document.querySelectorAll('#enTa .en-card.en-on').length]);
  ok('carta → selectSpot (elegir e intercambiar)', elig && n1[0] === n0[1] && n1[1] === n0[0] && n1[2] === 0, JSON.stringify([n0, n1]));
  // alinear mejor once
  await p.locator('#enTa .en-acts2 .en-btn:not(.en-y)').click(); await p.waitForTimeout(300);
  ok('Alinear mejor once (autoLineup)', await p.evaluate(() => document.querySelector('.page.active').id === 'tactics' && career.players[0].pos === 'POR'));
  // guardar
  await p.locator('#enTa .en-acts2 .en-btn.en-y').click(); await p.waitForTimeout(150);
  ok('Guardar táctica → xApply (aviso)', await p.evaluate(() => [...document.querySelectorAll('.x-toast')].some(t => /aplicad/i.test(t.textContent))));
  // estilo, mentalidad, instrucción, deslizador (con mouse de verdad en la barra)
  await p.locator('#enTa .en-car button').nth(1).click(); await p.waitForTimeout(150);
  ok('estilo ›', await p.evaluate(() => career.style !== 'Equilibrado'), await p.evaluate(() => career.style));
  await p.locator('#enTa .en-sg button').nth(4).click(); await p.waitForTimeout(150);
  ok('mentalidad Muy ofensiva', await p.evaluate(() => +career.mentality === 80 && document.querySelectorAll('#enTa .en-sg button')[4].classList.contains('en-on')));
  await p.locator('#enTa .en-chips button').nth(2).click(); await p.waitForTimeout(150);
  ok('instrucción Juego por bandas', await p.evaluate(() => +career.width === 80 && document.querySelectorAll('#enTa .en-chips button')[2].classList.contains('en-on') && document.querySelectorAll('#enTa .en-sl b')[1].textContent === '80'));
  const i = p.locator('#enTa .en-sl i').nth(3); await i.scrollIntoViewIfNeeded(); const bb = await i.boundingBox();
  await p.mouse.click(bb.x + bb.width * .25, bb.y + bb.height / 2); await p.waitForTimeout(200);
  const rv = await p.evaluate(() => [career.rhythm, document.querySelectorAll('#enTa .en-sl b')[3].textContent, career.tempo]);
  ok('deslizador Ritmo con clic en la barra', Math.abs(rv[0] - 25) <= 4 && String(rv[0]) === rv[1], JSON.stringify(rv));
  // arrastre
  const i0 = p.locator('#enTa .en-sl i').nth(0), b0 = await i0.boundingBox();
  await p.mouse.move(b0.x + b0.width * .5, b0.y + 2); await p.mouse.down(); await p.mouse.move(b0.x + b0.width * .9, b0.y + 2, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(200);
  const pv = await p.evaluate(() => [career.pressing, document.querySelectorAll('#enTa .en-sl b')[0].textContent]);
  ok('deslizador Presión arrastrado', Math.abs(pv[0] - 90) <= 4 && String(pv[0]) === pv[1], JSON.stringify(pv));
  // el viejo sigue vivo
  ok('#m12T .tk svg (etapa-a)', await p.evaluate(() => document.querySelectorAll('#m12T .tk svg.ea-cam').length >= 10 && !document.getElementById('m12T').checkVisibility()));
  // volver al equipo titular y otra vez a tácticas
  await p.locator('#enSub >> text=Equipo titular').first().click(); await p.waitForTimeout(250);
  ok('Equipo titular sigue andando', await p.evaluate(() => document.getElementById('enPl').checkVisibility()));
  await p.locator('#enSub >> text=Tácticas').first().click(); await p.waitForTimeout(250);
  ok('vuelve a Tácticas', await p.evaluate(() => document.getElementById('enTa').checkVisibility()));
  // en reposo no se repinta
  const rep = await p.evaluate(async () => { let n = 0; const o = new MutationObserver(m => n += m.length); o.observe(document.getElementById('enTa'), { childList: true, subtree: true }); await new Promise(r => setTimeout(r, 1500)); o.disconnect(); return n });
  ok('en reposo sin repintados', rep === 0, String(rep));
  console.log(`== ${w}x${h}\n` + R.join('\n') + (err.length ? '\nERRORES JS: ' + err.join(' | ') : '\nsin errores JS'));
  await ctx.close();
}
await b.close();
