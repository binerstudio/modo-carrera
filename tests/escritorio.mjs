/* MODO CARRERA 12.19 · PANTALLAS EN CELULAR Y COMPUTADORA (390, 430, 1280, 1440 y 1920 px)
   Inicio (los 4 modos), cuenta, torneos personalizados, partido y todas las pantallas del online (con el Supabase
   simulado de tests/ligas-simulado.mjs). En cada pantalla controla:
   - ningún SVG gigante: ninguno pasa de 420 px de lado (salvo la cancha del partido, que es un canvas);
   - nada diminuto: los textos visibles miden al menos 10 px (en la compu, el texto base de los botones y menús 13 px o más);
   - nada se sale: sin scroll horizontal y ningún elemento por fuera de la pantalla;
   - en la compu (1280 o más): el contenido del inicio centrado con ancho máximo de ~1480 px y los mosaicos en 2
     columnas (13.0: grilla 2×3 como FIFA 15), título grande y botones de 36 px o más.
   Capturas: tests/out/pantalla-<ancho>-<nombre>.png.   Uso: node tests/escritorio.mjs <url>                        */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { crearServidor, SUPA } from './ligas-simulado.mjs';
const URL0 = process.argv[2] || 'http://localhost:8080/index.html';
const fallas = [], out = {}, errores = []; const ok = (c, m) => { if (!c) fallas.push(m); return !!c };
mkdirSync('tests/out', { recursive: true });
const S = crearServidor(); const uA = S.usuario('MoisesWiner'), uB = S.usuario('Lucho10');
const browser = await chromium.launch();
const ANCHOS = [[390, 844], [430, 932], [1280, 800], [1440, 900], [1920, 1080]];
/* revisión de lo que se ve en pantalla */
const revisar = (pg, ancho, raiz) => pg.evaluate(([ancho, raiz]) => {
  const R = raiz ? document.querySelector(raiz) : document.body; if (!R) return { error: 'sin ' + raiz };
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity !== 0 && r.bottom > 0 && r.top < innerHeight };
  const gig = [], chico = [], fuera = [];
  R.querySelectorAll('svg').forEach(s => { if (!vis(s) || s.closest('canvas,.pitch,.lpitch,.cn')) return; const r = s.getBoundingClientRect(); if (r.width > 420 || r.height > 420) gig.push((s.parentNode.className || s.parentNode.tagName) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)) });
  R.querySelectorAll('*').forEach(e => { if (!vis(e) || e.closest('svg,canvas,.lhj,[aria-hidden="true"],.club-badge-fallback,.badge-wrap')) return;   // las iniciales de un escudo genérico son parte del dibujo const tx = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1); if (!tx) return;
    const s = getComputedStyle(e), z = parseFloat(s.zoom) || 1; let zz = 1, p = e; while (p && p !== document.documentElement) { zz *= parseFloat(getComputedStyle(p).zoom) || 1; p = p.parentElement } const fs = parseFloat(s.fontSize) * zz;
    if (fs < 9.5) chico.push((e.className || e.tagName) + ':' + fs.toFixed(1) + ':' + e.textContent.trim().slice(0, 18));
    let sc = e.parentElement; while (sc && sc !== R && !/(auto|scroll|hidden)/.test(getComputedStyle(sc).overflowX)) sc = sc.parentElement; const enFila = sc && sc !== R;   // dentro de una fila que se desplaza de costado
    const r = e.getBoundingClientRect(); if (!enFila && (r.right > innerWidth + 2 || r.left < -2)) fuera.push((e.className || e.tagName) + ':' + Math.round(r.left) + '-' + Math.round(r.right)) });
  return { gig: gig.slice(0, 5), chico: chico.slice(0, 6), nChico: chico.length, fuera: fuera.slice(0, 5), scrollX: document.documentElement.scrollWidth > innerWidth + 1 };
}, [ancho, raiz]);
async function pagina(vp, usuario) {
  const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] } }); const pg = await ctx.newPage();
  pg.on('pageerror', e => errores.push(vp[0] + ': ' + e.message)); pg.on('dialog', d => d.accept());
  await ctx.route(x => !x.href.startsWith(new URL(URL0).origin), r => { const h = r.request().url(); if (h.startsWith(SUPA)) return S.manejar(r); return r.abort() });
  await ctx.routeWebSocket(/realtime\/v1\/websocket/, ws => S.websocket(ws));
  if (usuario) await pg.addInitScript(s => { if (!sessionStorage.getItem('pr')) { localStorage.setItem('mc_nube_sesion', JSON.stringify(s)); sessionStorage.setItem('pr', '1') } }, S.sesion(usuario));
  await pg.goto(URL0, { waitUntil: 'load' }); await pg.evaluate(() => window.MCLigas && MCLigas.cargar && MCLigas.cargar()).catch(() => null); await pg.waitForTimeout(1400); return { ctx, pg } }
const cap = async (pg, ancho, nombre, entero) => { await pg.evaluate(() => document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast').forEach(x => x.remove())); await pg.screenshot({ path: `tests/out/pantalla-${ancho}-${nombre}.png`, fullPage: !!entero }) };
/* una liga online lista para mirar (la crea A con el asistente; B se une; arranca y se juega una jornada) */
let LIGA = null;
async function prepararLiga() { const { ctx, pg } = await pagina([393, 852], uA);
  await pg.evaluate(async () => { MCLigas.abrir('crear'); const V = MCLigas._estado(); V.f.nombre = 'Premier Online'; MCLigas._todos(1); V.f.club = 'Liverpool'; await MCLigas._confirmar() });
  await pg.waitForFunction(() => MCLigas._estado().p === 'creada', null, { timeout: 20000 }); LIGA = S.comps[0];
  await pg.evaluate(async c => MCNube.rpc('unirse_liga', { p_codigo: c, p_club: 'Arsenal' }), LIGA.codigo).catch(() => null);
  S.manejar; const b = S.users[1]; S.miembros.find(m => m.usuario === b.id) || S.miembros.push({ competencia: LIGA.id, usuario: b.id, club: 'Arsenal', presupuesto: LIGA.presupuesto, listo: false, voto: false });
  await pg.evaluate(async id => MCNube.fn('liga-online', { accion: 'iniciar', competencia: id }), LIGA.id);
  await pg.evaluate(async id => MCNube.fn('liga-online', { accion: 'avanzar', competencia: id, forzar: true }), LIGA.id);
  await ctx.close() }
await prepararLiga();
out.pantallas = {};
for (const vp of ANCHOS) { const [w] = vp, R = out.pantallas[w] = {};
  /* inicio sin cuenta: los 4 modos */
  { const { ctx, pg } = await pagina(vp);
    for (const m of ['carrera', 'torneos', 'online', 'federacion']) { await pg.evaluate(m => { MCInicio.modo(m); window.scrollTo(0, 0) }, m); await pg.waitForTimeout(250); R['inicio-' + m] = await revisar(pg, w, '#miH'); await cap(pg, w, 'inicio-' + m) }
    if (w >= 1280) R.inicioEscritorio = await pg.evaluate(() => { const w = document.querySelector('#miH .w').getBoundingClientRect(), md = [...document.querySelectorAll('#miH .md')].map(x => x.getBoundingClientRect()), arte = document.querySelectorAll('#miH .hero .arte, #miH .hero img').length,   // Etapa B: portada sin arte
      txt = document.querySelector('#miH .txt').getBoundingClientRect(), h1 = parseFloat(getComputedStyle(document.querySelector('#miH .txt h1')).fontSize), bt = document.querySelector('#miH .bts button').getBoundingClientRect();
      /* «Estadio de noche» (diseno/GUIA.md §1): mosaicos con foto en 2 columnas × 3 filas que llenan la pantalla, centrados */
      const cols = new Set([...document.querySelectorAll('#miH .en-g23>.en-tile')].map(r => Math.round(r.getBoundingClientRect().left))).size, centro = Math.abs((w.left + w.right) / 2 - innerWidth / 2);
      return { ancho: Math.round(w.width), cols, centro: Math.round(centro), sinArte: arte === 0, h1, alturaBoton: Math.round(bt.height) } });
    /* cuenta (sin sesión: iniciar sesión) y torneos personalizados */
    await pg.evaluate(() => MCCuenta.abrir('login')); await pg.waitForTimeout(300); R.cuenta = await revisar(pg, w, '#mcCta'); await cap(pg, w, 'cuenta'); await pg.evaluate(() => MCCuenta.cerrar());
    await pg.evaluate(() => { MCInicio.modo('torneos'); MCInicio.cargar() }); await pg.waitForTimeout(400); R.torneos = await revisar(pg, w, '#mcTor'); await cap(pg, w, 'torneos');
    await pg.evaluate(() => { MCTorneos.cerrar(); MCInicio.modo('torneos'); MCInicio.nueva() }); await pg.waitForTimeout(400); R.torneoNuevo = await revisar(pg, w, '#mcTor'); await cap(pg, w, 'torneo-nuevo');
    await pg.evaluate(() => MCTorneos.cerrar());
    /* partido de la carrera: la cancha entera en pantalla */
    await pg.evaluate(() => { go('newcareer'); const c = document.getElementById('country'); c.value = 'Inglaterra'; fillClubs(); document.getElementById('clubChoice').value = 'Manchester City'; document.getElementById('manager').value = 'P'; createCareer(); openMatch(); go('match'); mcJugarPartido({ modo: 'completo', min: 3 }) });
    await pg.waitForTimeout(3500); R.partido = await pg.evaluate(() => { const h = document.getElementById('m2dHost'); if (!h) return null; window.scrollTo(0, 0); const r = h.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), alto: innerHeight, entra: r.bottom <= innerHeight + 2 } });
    await cap(pg, w, 'partido'); await ctx.close() }
  /* online con sesión: todas las pantallas */
  { const { ctx, pg } = await pagina(vp, uA);
    const ver = async (n, f, arg) => { await pg.evaluate(f, arg); await pg.waitForTimeout(700); R['online-' + n] = await revisar(pg, w, '#mcLig'); await cap(pg, w, 'online-' + n) };
    await ver('principal', () => MCLigas.abrir('principal'));
    await ver('unirse', () => MCLigas.abrir('unirse'));
    for (let k = 1; k <= 5; k++) await ver('crear-' + k, k => { MCLigas.abrir('crear'); const V = MCLigas._estado(); V.f.nombre = 'X'; MCLigas._todos(1); V.f.club = V.f.equipos[0]; MCLigas._paso(k) }, k);
    await ver('creada', id => { MCLigas.abrir('principal'); MCLigas._ir('creada', { id }) }, LIGA.id);
    for (const t of ['resumen', 'tabla', 'calendario', 'plantilla', 'mercado', 'estadisticas', 'participantes']) await ver('liga-' + t, ([id, t]) => { MCLigas.abrir('principal'); MCLigas._abrirLiga(id); setTimeout(() => MCLigas._tab(t), 300) }, [LIGA.id, t]);
    await ver('mercado-vender', id => { MCLigas._tab('mercado'); MCLigas._mt('vender') }, LIGA.id);
    await ver('mercado-mundo', () => { MCLigas._mt('fichajes'); MCLigas._fuente('mundo') }); await pg.waitForTimeout(2500); R['online-mercado-mundo'] = await revisar(pg, w, '#mcLig'); await cap(pg, w, 'online-mercado-mundo');
    await ver('gestionar', () => MCLigas._ir('gestionar'));
    await ctx.close() }
  for (const [n, r] of Object.entries(R)) { if (!r || n === 'inicioEscritorio' || n === 'partido') continue;
    ok(!r.error, `${w} px · ${n}: ${r.error}`); if (r.error) continue;
    ok(!r.gig.length, `${w} px · ${n}: SVG gigantes ${r.gig.join(', ')}`);
    ok(!r.chico.length, `${w} px · ${n}: texto diminuto (${r.nChico}) ${r.chico.join(', ')}`);
    ok(!r.fuera.length && !r.scrollX, `${w} px · ${n}: se sale de la pantalla ${r.fuera.join(', ')}${r.scrollX ? ' (scroll horizontal)' : ''}`) }
  /* «Estadio de noche» (diseno/GUIA.md, «Tamaños reales»): en la compu la composición horizontal ocupa toda la ventana (menos el margen lateral del armazón); la 13.0 la topeaba en 1480 px */
  if (R.inicioEscritorio) { const e = R.inicioEscritorio; ok(e.ancho >= w - 96 && e.ancho <= w && e.cols === 2 && e.centro <= 2 && e.sinArte && e.h1 >= 28 && e.alturaBoton >= 36, `${w} px · inicio de escritorio: ${JSON.stringify(e)}`) }
  ok(R.partido && R.partido.entra, `${w} px · la cancha del partido no entra en la pantalla: ${JSON.stringify(R.partido)}`)
}
await browser.close();
if (errores.length) fallas.push(errores.length + ' errores de JavaScript: ' + errores.slice(0, 3).join(' | '));
writeFileSync('tests/out/pantallas.json', JSON.stringify({ fallas, out }, null, 1));
for (const [w, R] of Object.entries(out.pantallas)) console.log(w + ' px:', Object.keys(R).length, 'pantallas', R.inicioEscritorio ? '· inicio ' + JSON.stringify(R.inicioEscritorio) : '', '· partido', JSON.stringify(R.partido));
if (fallas.length) { console.log('\nFALLAS (' + fallas.length + '):\n- ' + fallas.slice(0, 40).join('\n- ')); process.exit(1) }
console.log('\nOK: pantallas a 390, 430, 1280, 1440 y 1920 px');
