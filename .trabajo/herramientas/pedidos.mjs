import { chromium } from 'playwright';
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
await p.addInitScript(() => { window.MC_MOV_OFF = 1 });
const reqs = []; p.on('response', async r => { try { const buf = await r.body(); reqs.push([r.url().replace(/^.*\/\/[^/]+\//, '').split('?')[0], buf.length]) } catch (e) { } });
await p.goto('http://localhost:8080/index.html', { waitUntil: 'load' }); await p.waitForTimeout(1500);
const corte = () => { const n = reqs.length; return n };
let n0 = corte();
await p.evaluate(() => { go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); try { MCSorteoVer.cerrar() } catch (e) { } });
await p.waitForTimeout(2500);
const paso = async (nombre, fn) => { const a = reqs.length; await p.evaluate(fn); await p.waitForTimeout(2500); const nuevos = reqs.slice(a); const g = {}; for (const [u, l] of nuevos) { const k = u.split('/').slice(0, 2).join('/'); g[k] = g[k] || [0, 0]; g[k][0]++; g[k][1] += l } console.log(nombre, nuevos.filter(x => /assets\/ui/.test(x[0])).map(x => x[0].replace("assets/ui/", "") + " " + Math.round(x[1] / 1024)).join(", "), JSON.stringify(Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v[0] + ' · ' + Math.round(v[1] / 1024) + ' KB'])))) };
{ const nuevos = reqs.slice(n0); const g = {}; for (const [u, l] of nuevos) { const k = u.split('/').slice(0, 2).join('/'); g[k] = g[k] || [0, 0]; g[k][0]++; g[k][1] += l } console.log('crear carrera', JSON.stringify(Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v[0] + ' · ' + Math.round(v[1] / 1024) + ' KB'])))) }
await paso('plantel', () => go('squad'));
await paso('mercado', () => go('market'));
await paso('temporada', () => go('league'));
await paso('oficina', () => go('board'));
await b.close();
