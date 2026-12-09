/* Captura una pantalla de la app (o de la maqueta) con Playwright.
   Uso: node cap.mjs <salida.png> <ancho> <alto> [pasos] [--url=http://localhost:8080/index.html] [--mov] [--full] [--espera=800] [--json]
   - pasos: código JS (o ruta a un archivo .js) que corre DENTRO de la página como cuerpo de una función async.
     Tiene a mano: await crear(pais, club)  → crea una carrera (por defecto Argentina / River Plate) y cierra el sorteo
                   await jugar(n)           → simula n partidos de la carrera
                   limpiar()                → saca avisos y modales
                   await esperar(ms)
     Lo que devuelva `pasos` se imprime (con --json, como JSON).
   - Por defecto el movimiento va apagado (reducedMotion: 'reduce' + window.MC_MOV_OFF = 1). Con --mov queda prendido (MC_MOV_OFF = 0).
   - --dpr=2 saca la captura al doble (las objetivo verticales están al doble: 780x1688).
   - --clip=x,y,ancho,alto recorta la captura (para mirar un detalle a tamaño real).
   - Cada corrida arranca con localStorage vacío. */
import { chromium } from 'playwright';
import { existsSync, readFileSync } from 'node:fs';
const a = process.argv.slice(2), flags = a.filter(x => x.startsWith('--')), pos = a.filter(x => !x.startsWith('--'));
const [out, w, h, pasosArg] = pos;
const flag = n => { const f = flags.find(x => x === '--' + n || x.startsWith('--' + n + '=')); return f ? (f.includes('=') ? f.split('=').slice(1).join('=') : true) : null };
const url = flag('url') || 'http://localhost:8080/index.html';
const pasos = pasosArg ? (existsSync(pasosArg) ? readFileSync(pasosArg, 'utf8') : pasosArg) : '';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, reducedMotion: flag('mov') ? 'no-preference' : 'reduce', deviceScaleFactor: +(flag('dpr') || 1), hasTouch: +w <= 600 || +h <= 500, isMobile: false });
const p = await ctx.newPage();
p.on('pageerror', e => console.log('ERROR JS:', e.message));
p.on('dialog', d => d.accept());
await ctx.route(u => !u.href.startsWith(new URL(url).origin), r => r.abort());
await p.addInitScript(mov => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; window.MC_MOV_OFF = mov ? 0 : 1; }, !!flag('mov'));
await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(1500);
if (pasos) {
  const r = await p.evaluate(async src => {
    const esperar = ms => new Promise(r => setTimeout(r, ms));
    const crear = async (pais = 'Argentina', club = 'River Plate') => { go('newcareer'); const c = document.getElementById('country'); c.value = pais; fillClubs(); document.getElementById('clubChoice').value = club; createCareer(); for (let i = 0; i < 10; i++) { try { MCSorteoVer.cerrar() } catch (e) { } await esperar(120) } };
    const jugar = async n => { for (let i = 0; i < n; i++) { openMatch(); if (!match) break; mcSimEnd(); match.finished = true; try { finishMatch() } catch (e) { } } };
    const limpiar = () => { document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ndAviso').forEach(x => x.remove()); try { closeModal() } catch (e) { } };
    const f = new (Object.getPrototypeOf(async function () { }).constructor)('crear', 'jugar', 'limpiar', 'esperar', src);
    return await f(crear, jugar, limpiar, esperar);
  }, pasos);
  if (r !== undefined) console.log(flag('json') ? JSON.stringify(r, null, 1) : r);
}
await p.waitForTimeout(+(flag('espera') || 800));
const clip = flag('clip') ? (([x, y, width, height]) => ({ x, y, width, height }))(String(flag('clip')).split(',').map(Number)) : undefined;
await p.screenshot({ path: out, fullPage: !!flag('full'), ...(clip ? { clip } : {}) });
await b.close();
