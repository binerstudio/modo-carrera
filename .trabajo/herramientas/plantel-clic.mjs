/* clics reales sobre el plantel: node plantel-clic.mjs <ancho> <alto> <archivo-de-pasos.mjs>  (el archivo exporta default async (page, util) => resultado) */
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
const [w, h, arch] = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, reducedMotion: 'reduce', hasTouch: +w <= 600 || +h <= 500 });
const p = await ctx.newPage();
const errores = []; p.on('pageerror', e => errores.push(e.message)); p.on('dialog', d => d.accept());
await ctx.route(u => !u.href.startsWith('http://localhost:8080'), r => r.abort());
await p.addInitScript(() => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; window.MC_MOV_OFF = 1 });
await p.goto('http://localhost:8080/index.html', { waitUntil: 'load' }); await p.waitForTimeout(1500);
await p.addStyleTag({ content: '.ctoast,.mcLogroToast,.x-toast,#ndAviso{display:none!important}' });
const crear = async (jug = 3) => p.evaluate(async jug => { const esperar = ms => new Promise(r => setTimeout(r, ms)); go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); for (let i = 0; i < 10; i++) { try { MCSorteoVer.cerrar() } catch (e) { } await esperar(120) } for (let i = 0; i < jug; i++) { openMatch(); if (!match) break; mcSimEnd(); match.finished = true; try { finishMatch() } catch (e) { } } try { closeModal() } catch (e) { } go('squad'); MC12.sqView('xi'); await esperar(300) }, jug);
const mod = await import(pathToFileURL(arch).href);
let r; try { r = await mod.default(p, { crear, esperar: ms => p.waitForTimeout(ms) }) } catch (e) { r = { ERROR: String(e.message || e).slice(0, 600) } }
console.log(JSON.stringify({ r, errores }, null, 1));
await b.close();
