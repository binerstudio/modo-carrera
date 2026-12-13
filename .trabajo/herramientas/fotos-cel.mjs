/* Qué fotos de assets/ui pide cada pantalla en el celular (390x844): las que no son -m se listan aparte. */
import { chromium } from 'playwright';
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
await p.addInitScript(() => { window.MC_MOV_OFF = 1; window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0 });
const reqs = []; p.on('response', async r => { try { const buf = await r.body(); reqs.push([r.url().replace(/^.*\/\/[^/]+\//, '').split('?')[0], buf.length]) } catch (e) { } });
await p.goto('http://localhost:8080/index.html', { waitUntil: 'load' }); await p.waitForTimeout(1500);
const paso = async (nombre, fn) => { const a = reqs.length; try { await p.evaluate(fn) } catch (e) { console.log(nombre, 'ERROR', e.message.slice(0, 120)) } await p.waitForTimeout(1800); const ui = reqs.slice(a).filter(x => /assets\/ui/.test(x[0])).map(x => [x[0].replace('assets/ui/', ''), Math.round(x[1] / 1024)]);
  const gr = ui.filter(x => !/-m\.webp$|suave|-fondo|-previa/.test(x[0])); console.log(nombre.padEnd(14), ui.reduce((s, x) => s + x[1], 0) + ' KB', gr.length ? '  NO -m: ' + gr.map(x => x.join(' ')).join(', ') : '') };
await paso('inicio', () => { window.scrollTo(0, 9999) });
await paso('jugar', () => MCInicio.tab('jugar'));
await paso('online', () => MCInicio.tab('online'));
await paso('federacion', () => MCInicio.tab('federacion'));
await paso('personalizar', () => MCInicio.tab('personalizar'));
await paso('nuevacarrera', () => { MCInicio.tab('inicio'); go('newcareer') });
await paso('crear', () => { const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); try { MCSorteoVer.cerrar() } catch (e) { } });
for (const pg of ['squad', 'tactics', 'training', 'market', 'negos', 'board', 'news', 'more', 'league', 'world']) await paso(pg, 'go("' + pg + '")').catch(() => { });
await b.close();
