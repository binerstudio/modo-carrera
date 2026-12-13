// capas abiertas desde el inicio SIN carrera: ¿se ven las barras del inicio y cierran al tocarlas?
import { chromium } from 'playwright';
const URL = process.argv[2] || 'http://localhost:8080/index.html', OUT = '/tmp/claude-0/s/798034065334/scratchpad/cap-inicio';
import fs from 'fs'; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
const CAPAS = [['titulos', () => MCTitulos.abrir(), () => MCTitulos.cerrar()], ['gemas', () => MCGemas.abrir('gratis'), () => MCGemas.cerrar()], ['pack', () => MCPack.abrir(), () => MCPack.cerrar()]];
for (const vp of [{ width: 1280, height: 720 }, { width: 390, height: 844 }]) {
  const ctx = await b.newContext({ viewport: vp }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
  await p.goto(URL, { waitUntil: 'load' }); await p.waitForFunction(() => !document.documentElement.classList.contains('mc-cargando'), null, { timeout: 30000 });
  await p.waitForTimeout(600);
  for (const [n, abrir, cerrar] of CAPAS) {
    const r = await p.evaluate(async f => { try { go('home') } catch (e) { } await new Promise(r => setTimeout(r, 200)); try { (0, eval)('(' + f + ')()') } catch (e) { return 'ERR ' + e.message } await new Promise(r => setTimeout(r, 900));
      const v = x => { if (!x) return 'no'; const c = getComputedStyle(x), q = x.getBoundingClientRect(); return c.visibility + ' ' + Math.round(q.top) + '-' + Math.round(q.bottom) };
      const capa = document.querySelector('body>.en-capa:not([data-en-sale])'), q = capa && capa.getBoundingClientRect();
      return { capa: capa ? capa.id + ' ' + Math.round(q.top) + '-' + Math.round(q.bottom) : 'no', top: v(document.querySelector('#miH .top')), tabs: v(document.querySelector('#miH .fx-tabs')), ayuda: v(document.getElementById('fxHelp')) } }, abrir.toString());
    await p.screenshot({ path: `${OUT}/${n}-${vp.width}.png` });
    // tocar una pestaña del inicio cierra la capa
    const cierra = await p.evaluate(async () => { const t = [...document.querySelectorAll('#miH .fx-tabs button')].filter(x => x.getClientRects().length)[0]; if (!t) return 'sin pestañas'; const r = t.getBoundingClientRect(), el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return (el && (el === t || t.contains(el))) ? 'tocable' : 'tapada por ' + (el && (el.id || el.className)) });
    console.log(vp.width, n, JSON.stringify(r), cierra);
    await p.evaluate(f => { try { (0, eval)('(' + f + ')()') } catch (e) { } }, cerrar.toString()); await p.waitForTimeout(350);
  }
  console.log(vp.width, 'errores', errs.length, errs.slice(0, 3));
  await ctx.close();
}
await b.close();
