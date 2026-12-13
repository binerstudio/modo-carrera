/* captura de la central en modo claro. Uso: node central-claro.mjs <ancho> <alto> <salida.png> [dpr] */
import { chromium } from 'playwright';
const [w, h, out, dpr] = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, reducedMotion: 'reduce', deviceScaleFactor: +(dpr || 1), hasTouch: +w <= 600 });
const p = await ctx.newPage(); const errs = [];
p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
await ctx.route(u => !u.href.startsWith('http://localhost:8080'), r => r.abort());
await p.addInitScript(() => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; window.MC_MOV_OFF = 1; try { if (!sessionStorage.getItem('ini')) { sessionStorage.setItem('ini', '1'); localStorage.clear(); localStorage.setItem('mc_ajustes_v1', JSON.stringify({ modo: 'claro' })) } } catch (e) { } });
await p.goto('http://localhost:8080/index.html', { waitUntil: 'load' }); await p.waitForTimeout(1500);
await p.evaluate(async () => { go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); for (let i = 0; i < 10; i++) { try { MCSorteoVer.cerrar() } catch (e) { } await new Promise(r => setTimeout(r, 60)) }
  for (let i = 0; i < 3; i++) { openMatch(); if (!match) break; mcSimEnd(); match.finished = true; try { finishMatch() } catch (e) { } }
  career.transferHistory.push({ name: career.players[5].name, detail: 'ENTRADA · $6M' }); go('dashboard') });
await p.waitForTimeout(2200);
await p.evaluate(() => { document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ndAviso').forEach(x => x.remove()); try { closeModal() } catch (e) { } });
const r = await p.evaluate(() => { const lum = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,]+/).map(Number); return Math.round((0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]) / 255 * 100) / 100 };
  const card = document.querySelector('#fxHub .fx-panel.mail'), q = s => document.querySelector('#fxHub ' + s), cs = (s, p) => q(s) ? getComputedStyle(q(s))[p] : null;
  return { claro: document.documentElement.classList.contains('mc-claro'), fondo: lum(getComputedStyle(document.body).backgroundColor), tarjeta: card ? lum(getComputedStyle(card).backgroundColor) : null,
    textos: { mailb: cs('.en-mail b', 'color'), mails: cs('.en-mail>span', 'color'), leer: cs('.en-leer', 'color'), hd: cs('.en-cnw .en-hd', 'color'), nw: cs('.en-nw button', 'color'), nws: cs('.en-nw small', 'color'), td: cs('.en-tb tr:not(.en-yo) td:nth-child(2)', 'color'), yo: cs('.en-tb tr.en-yo td:nth-child(2)', 'color'), th: cs('.en-tb th', 'color'), seg: cs('.en-seg .en-nm', 'color'), fx: cs('.en-fx .en-hd', 'color'), tt: cs('.en-c3 .en-tt', 'color'), mv: cs('.en-mvr', 'color') },
    fondos: { nw: cs('.en-cnw', 'backgroundColor'), tb: cs('.en-ctb', 'backgroundColor'), seg: cs('.en-seg', 'backgroundColor'), fx: cs('.en-fx', 'backgroundColor'), tile: cs('.en-c3 .en-tile', 'backgroundColor') } } });
console.log(JSON.stringify(r)); console.log('errores JS:', errs.length ? errs : 'ninguno');
await p.screenshot({ path: out }); await b.close();
