/* MODO CARRERA · REDISEÑO DEL INICIO Y DE TORNEOS PERSONALIZADOS (12.15)
   A) Inicio: cada botón hace algo (ninguno muerto). Persona → panel de Cuenta (sin sesión funciona: entrar, nube y
      amigos piden cuenta); engranaje → Configuración; los 4 modos cambian la portada y sus CARGAR/NUEVA hacen lo de ese
      modo (12.24: Federación ya no avisa "próximamente": CARGAR abre la presentación y NUEVA el asistente); cada liga abre sus equipos; "Ver todas" abre el buscador; Competiciones
      internacionales abre la lista; la barra de abajo sin carrera avisa "Cargá o creá una partida" y con carrera navega.
   B) Asistente: cada control de los 4 pasos hace algo (tipos, temporada, cantidad, región, pestañas de equipos,
      casillas, seleccionar todos, vaciar, al azar, formatos, vueltas, puntos, información, desempates arrastrando,
      calendario, sede, premios, opciones, fecha) y no deja avanzar si la cantidad de equipos no coincide.
   C) Un torneo de cada formato creado con el asistente (liga con 3-2-1, cancha neutral y árbitros realistas; grupos +
      eliminatorias con 2-1-0; eliminatoria directa; liga + playoffs) y se juega una fecha. Tabla con los puntos
      elegidos; tarjeta con Continuar, Tabla, Calendario, Equipos, Ajustes y menú ⋮ (renombrar, duplicar, borrar);
      fichajes (cambia la fuerza de los dos clubes).
   D) Capturas (tests/out/rediseno-*.png) y comparación lado a lado con las imágenes de referencia
      (tests/out/comparar-*.png: referencia | juego), que el CI sube a la rama capturas-ci.
   Uso: node tests/rediseno.mjs <url>                                                                            */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const fallas = [], out = {}, errores = [];
const ok = (c, m) => { if (!c) fallas.push(m) };
mkdirSync('tests/out', { recursive: true });
const browser = await chromium.launch();
async function nueva(vp) {
  const ctx = await browser.newContext({ viewport: vp || { width: 393, height: 852 } }); const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
  await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
  await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1500);
  await page.evaluate(() => { localStorage.removeItem('mc_torneos_v1'); localStorage.removeItem('mc_inicio_modo'); MCInicio.modo('carrera') });
  return { ctx, page };
}
const P = await nueva(); const page = P.page;
const activa = () => page.evaluate(() => (document.querySelector('.page.active') || {}).id || '');
const toast = () => page.evaluate(() => [...document.querySelectorAll('.x-toast')].map(t => t.textContent).join(' | '));
const casa = async () => { await page.evaluate(() => { try { MCOnline.cerrar() } catch (e) { } try { MCTorneos.cerrar() } catch (e) { } try { MCCuenta.cerrar() } catch (e) { } try { MCFedUI.cerrar() } catch (e) { } document.querySelectorAll('#miPanel,.x-toast').forEach(x => x.remove()); go('home') }); await page.waitForTimeout(250) };
const probados = new Set(); const marca = s => probados.add(s);

/* ---------- A) inicio ---------- */
const A = out.A = { modos: {}, ligas: {}, nav: {} };
const TIT = { carrera: /Modo Carrera/i, torneos: /Torneos personalizados/i, online: /Carrera online/i, federacion: /Modo Federación/i };   // Etapa B: portada limpia, títulos cortos
for (const k of ['carrera', 'torneos', 'online', 'federacion']) {
  await casa(); await page.click(`#miH .md.${k}`); marca('.md.' + k); await page.waitForTimeout(200);
  const h = await page.evaluate(() => ({ cls: document.querySelector('#miH .hero').className, h1: document.querySelector('#miH h1').textContent, sel: document.querySelector('#miH .md.sel').className, arte: document.querySelectorAll('#miH .hero img').length }));   // Etapa B: sin logos ni íconos grandes en la portada
  const r = A.modos[k] = { portada: h.cls.includes(k) && TIT[k].test(h.h1) && h.sel.includes(k) && h.arte === 0 };
  ok(r.portada, `A: el modo ${k} no cambió la portada: ${JSON.stringify(h)}`);
  for (const b of ['b1', 'b2']) {
    await page.click(`#miH .bts .${b}`); marca('.bts .' + b); await page.waitForTimeout(350);
    const e = await page.evaluate(() => ({ pagina: (document.querySelector('.page.active') || {}).id, tor: !!document.getElementById('mcTor'), torTxt: (document.getElementById('mcTor') || {}).textContent || '',
      on: !!document.getElementById('mcOn'), onTxt: (document.getElementById('mcOn') || {}).textContent || '', cta: (document.getElementById('mcCta') || {}).className || '', toast: [...document.querySelectorAll('.x-toast')].map(t => t.textContent).join('|'), fed: !!document.getElementById('mcFed'), fedTxt: (document.getElementById('mcFed') || {}).textContent || '' }));
    const esperado = { carrera: { b1: e.pagina === 'saves', b2: e.pagina === 'newcareer' }, torneos: { b1: e.tor && /MIS TORNEOS/.test(e.torTxt), b2: e.tor && /General/.test(e.torTxt) && /CREAR TORNEO/.test(e.torTxt) },
      online: { b1: e.cta === 'cv-login', b2: e.cta === 'cv-login' }, /* 12.18: el online (ligas) pide iniciar sesión y después vuelve */ federacion: { b1: e.fed && /Principales funciones/.test(e.fedTxt), b2: e.fed && /Paso 1 de 4/.test(e.fedTxt) } }[k][b];   /* 12.24: el modo Federación existe */
    r[b] = esperado; ok(esperado, `A: ${b === 'b1' ? 'CARGAR PARTIDA' : 'NUEVA PARTIDA'} en el modo ${k} no hizo lo esperado: ${JSON.stringify(e).slice(0, 220)}`);
    await casa(); await page.click(`#miH .md.${k}`);
  }
}
await casa();
/* persona: panel de Cuenta sin sesión */
/* 12.17: la persona abre las pantallas de cuenta (sin sesión: Iniciar sesión / Crear cuenta) */
await page.click('#miH .usr'); marca('.usr'); await page.waitForTimeout(300);
const cu = await page.evaluate(() => ({ abierta: !!document.getElementById('mcCta'), pantalla: (document.getElementById('mcCta') || {}).className, titulo: ((document.querySelector('#mcCta h1') || {}).textContent || '').trim(),
  tabs: [...document.querySelectorAll('#mcCta .ctabs2 button')].map(b => b.textContent.trim()), form: !!document.querySelector('#mcCta #cEm') && !!document.querySelector('#mcCta #cPw') }));
await page.click('#mcCta .ctabs2 button:has-text("Crear Cuenta")'); cu.registro = !!(await page.$('#mcCta #cUsr'));
await page.click('#mcCta .ctabs2 button:has-text("Iniciar Sesión")'); await page.click('#mcCta .crec > button'); cu.olvido = /Escribí tu correo/.test(await page.textContent('#mcCta'));
await page.click('#mcCta .cat'); cu.cerro = !(await page.$('#mcCta'));
A.cuenta = cu; ok(cu.abierta && cu.pantalla === 'cv-login' && /JUEGA\s*ONLINE/.test(cu.titulo) && cu.tabs.join() === 'Iniciar Sesión,Crear Cuenta' && cu.form && cu.registro && cu.olvido && cu.cerro, 'A: la pantalla de cuenta sin sesión no funciona: ' + JSON.stringify(cu));
await page.screenshot({ path: 'tests/out/rediseno-cel-inicio-carrera.png' });
/* engranaje, logo */
await page.click('#miH .cfg'); marca('.cfg'); A.engranaje = await page.evaluate(() => (document.getElementById('mcCta') || {}).className || ''); ok(A.engranaje === 'cv-ajustes', 'A: el engranaje no abrió Ajustes: ' + A.engranaje); await page.evaluate(() => MCCuenta.cerrar()); await casa();
await page.click('#miH .logo'); marca('.logo'); A.logo = await activa(); ok(A.logo === 'home', 'A: el logo no lleva al inicio');
/* ligas */
/* 13.0 (estadio): ligas, "Ver todas" y "Mis títulos" están en la pestaña JUGAR del inicio */
await casa(); await page.evaluate(() => MCInicio.tab('jugar')); const ligas = await page.$$eval('#miH .lc', L => L.length); A.ligas.n = ligas; ok(ligas >= 7, 'A: la pestaña JUGAR no muestra las ligas: ' + ligas);
for (let i = 0; i < ligas; i++) { await casa(); await page.evaluate(() => MCInicio.tab('jugar')); const nom = await page.$eval(`#miH .lc >> nth=${i}`, b => b.querySelector('b').textContent); await page.click(`#miH .lc >> nth=${i}`); marca('.lc');
  const r = await page.evaluate(() => ({ p: (document.querySelector('.page.active') || {}).id, c: (document.getElementById('country') || {}).value, clubes: (document.getElementById('clubChoice') || {}).options ? document.getElementById('clubChoice').options.length : 0 }));
  A.ligas[nom] = r; ok(r.p === 'newcareer' && r.c && r.clubes > 3, `A: la liga ${nom} no abrió sus equipos: ${JSON.stringify(r)}`) }
await casa(); await page.evaluate(() => MCInicio.tab('jugar')); await page.click('#miH .lh a'); marca('.lh a'); A.verTodas = await page.evaluate(() => ({ p: (document.querySelector('.page.active') || {}).id, buscador: !!document.getElementById('mc10Q') }));
ok(A.verTodas.p === 'newcareer' && A.verTodas.buscador, 'A: "Ver todas" no abrió la lista con buscador');
/* Etapa B: "Mis títulos" reemplaza a Competiciones internacionales y abre la vitrina */
await casa(); await page.evaluate(() => MCInicio.tab('jugar')); await page.click('#miH .tit'); marca('.tit'); await page.waitForTimeout(200);
A.titulos = await page.evaluate(() => ({ abierta: !!document.getElementById('ebTit'), txt: (document.getElementById('ebTit') || {}).textContent || '' }));
ok(A.titulos.abierta && /Mis títulos/.test(A.titulos.txt), 'A: "Mis títulos" no abrió la vitrina: ' + JSON.stringify(A.titulos).slice(0, 200));
await page.click('#ebTit .ebHd button'); ok(!(await page.$('#ebTit')), 'A: la vitrina de títulos no cierra');
/* barra de abajo sin carrera */
/* 13.0 (estadio): en el inicio la barra de pestañas de la carrera está oculta (se ve dentro de la carrera); se toca su botón igual */
await page.evaluate(() => MCInicio.tab('inicio'));
for (const k of ['dashboard', 'm12cal', 'squad', 'market', 'm12comp']) { await casa(); await page.evaluate(k => document.querySelector(`nav.nav [data-go="${k}"]`).click(), k); await page.waitForTimeout(150); const t = await toast(), p = await activa();
  A.nav[k] = { aviso: /Cargá o creá una partida/.test(t), pagina: p }; ok(A.nav[k].aviso && p === 'home', `A: el botón ${k} de abajo sin carrera no avisó: ${JSON.stringify(A.nav[k])}`) }
/* 13.0 (estadio): botones nuevos del inicio — pestañas, gemas, notificaciones, escudo, Partido rápido y Próximo partido */
await casa(); A.nuevos = {};
for (const [i, k] of ['inicio', 'jugar', 'online', 'federacion', 'personalizar'].entries()) { await page.click(`#miH .fx-tabs button >> nth=${i}`); A.nuevos['tab-' + k] = await page.evaluate(() => MCInicio.tabActual()) === k; ok(A.nuevos['tab-' + k], `A: la pestaña ${k} del inicio no cambia`) }
await page.evaluate(() => MCInicio.tab('personalizar')); A.nuevos.opciones = await page.$$eval('#miH .opc button', L => L.length); ok(A.nuevos.opciones >= 5, 'A: PERSONALIZAR sin opciones: ' + A.nuevos.opciones);
await page.evaluate(() => MCInicio.tab('inicio'));
await casa(); await page.click('#miH .st .gm'); marca('gm'); A.nuevos.gemas = await page.evaluate(() => !!document.getElementById('mdGemas')); ok(A.nuevos.gemas, 'A: las gemas no abren la tienda'); await page.evaluate(() => document.getElementById('mdGemas')?.remove());
await casa(); await page.click('#miH .st .nt'); marca('nt'); A.nuevos.noti = { aviso: /Cargá o creá una partida/.test(await toast()), pagina: await activa() }; ok(A.nuevos.noti.aviso && A.nuevos.noti.pagina === 'home', 'A: notificaciones sin carrera no avisó: ' + JSON.stringify(A.nuevos.noti));
await casa(); await page.click('#miH .st .esc'); marca('esc'); A.nuevos.escudo = await activa(); ok(A.nuevos.escudo === 'newcareer', 'A: el escudo sin club no lleva a elegir equipo: ' + A.nuevos.escudo);
await casa(); await page.click('#miH .rap'); marca('rap'); A.nuevos.rapido = { aviso: /Cargá o creá una partida/.test(await toast()), pagina: await activa() }; ok(A.nuevos.rapido.aviso && A.nuevos.rapido.pagina === 'home', 'A: Partido rápido sin carrera no avisó: ' + JSON.stringify(A.nuevos.rapido));
await casa(); await page.click('#miH .prx'); marca('prx'); A.nuevos.proximo = await activa(); ok(A.nuevos.proximo === 'saves', 'A: Próximo partido sin carrera no abre Cargar partida: ' + A.nuevos.proximo);
await casa();
/* ningún botón del inicio sin probar */
const todos = await page.$$eval('#miH button, #miH a', L => L.map(b => b.className || b.tagName));
const sinProbar = todos.filter(c => !['usr', 'cfg', 'logo', 'b1', 'b2', 'lc', 'tit', 'md', 'gm', 'nt', 'esc', 'rap', 'prx', 'on'].some(x => c.split(' ').includes(x)) && c !== 'A' && c !== 'BUTTON');   /* 13.0: las pestañas (sin clase / 'on') se prueban arriba */
A.botones = todos.length; ok(!sinProbar.length, 'A: botones del inicio sin probar: ' + sinProbar.join(','));
/* con carrera la barra navega */
await page.evaluate(() => { go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; document.getElementById('manager').value = 'Rediseño'; createCareer() });
for (const [k, p] of [['dashboard', 'dashboard'], ['squad', 'squad'], ['market', 'market'], ['m12cal', 'league'], ['m12comp', 'league']]) { await casa(); await page.evaluate(k => document.querySelector(`nav.nav [data-go="${k}"]`).click(), k); await page.waitForTimeout(200);
  const a = await activa(); A.nav[k + 'ConCarrera'] = a; ok(a === p, `A: con carrera, ${k} no abrió ${p} (abrió ${a})`) }
await casa(); await page.click('#miH .md.carrera'); A.continuar = await page.evaluate(() => !!document.querySelector('#miH .cont')); ok(A.continuar, 'A: con carrera no aparece "Continuar con ..."');
await page.click('#miH .cont'); ok(await activa() === 'dashboard', 'A: "Continuar con..." no abre Mi Carrera');
await casa();

/* ---------- B) asistente: cada control ---------- */
const B = out.B = {};
const V = () => page.evaluate(() => { const el = document.getElementById('mcTor'); return el ? el.textContent : '' });
await page.evaluate(() => MCTorneos.abrir({ nuevo: true })); await page.waitForSelector('#mcTor .pasos');
await page.screenshot({ path: 'tests/out/rediseno-cel-asistente-1-general.png' });
const f = () => page.evaluate(() => { const T = document.getElementById('mcTor'); return JSON.parse(JSON.stringify(window.__f || {})) });
const estado = () => page.evaluate(() => { const t = document.querySelector('#mcTor .stp b'); return { tipoSel: (document.querySelector('#mcTor .tp.sel') || {}).textContent, temp: (document.querySelectorAll('#mcTor .stp b')[0] || {}).textContent, n: (document.querySelectorAll('#mcTor .stp b')[1] || {}).textContent } });
await page.fill('#mcTor #tNom', 'Torneo de prueba');
for (const t of ['Copa', 'Supercopa', 'Torneo Mixto', 'Liga']) { await page.click(`#mcTor .tp:has-text("${t}")`); const e = await estado(); ok(e.tipoSel && e.tipoSel.includes(t.split(' ')[0]), `B: el tipo ${t} no quedó elegido`) }
let e0 = await estado(); await page.click('#mcTor button[aria-label="Temporada siguiente"]'); let e1 = await estado(); ok(e0.temp !== e1.temp, 'B: la temporada no cambió');
await page.click('#mcTor button[aria-label="Temporada anterior"]'); ok((await estado()).temp === e0.temp, 'B: la temporada no volvió');
await page.click('#mcTor button[aria-label="Más equipos"]'); ok(+(await estado()).n === +e0.n + 1, 'B: "+" equipos no sumó'); await page.click('#mcTor button[aria-label="Menos equipos"]');
/* Supercopa dejó la cantidad en 4: se lleva a 8 */
{ const nAct = +(await estado()).n; for (let i = nAct; i > 8; i--) await page.click('#mcTor button[aria-label="Menos equipos"]'); for (let i = nAct; i < 8; i++) await page.click('#mcTor button[aria-label="Más equipos"]'); ok(+(await estado()).n === 8, 'B: la cantidad no quedó en 8') }
await page.selectOption('#mcTor .cardx select', 'conf:CONMEBOL'); B.region = await page.$eval('#mcTor .cardx select', s => s.value); ok(B.region === 'conf:CONMEBOL', 'B: la región no se eligió');
await page.click('#mcTor .nav2 .sig'); B.paso2 = /Selecciona los equipos/.test(await V()); ok(B.paso2, 'B: Siguiente no pasó a Equipos');
await page.click('#mcTor .nav2 .sig'); B.bloqueo = /Elegiste 0 equipos/.test(await V()) && /Selecciona los equipos/.test(await V()); ok(B.bloqueo, 'B: dejó avanzar sin la cantidad de equipos');
const cuenta = () => page.$eval('#mcTor .cnt em', x => +x.textContent);
for (const [tab, extra] of [['Ligas', null], ['Países', null], ['Buscar', 'boca'], ['Mis equipos', null]]) {
  await page.click(`#mcTor .tabs4 button:has-text("${tab}")`); if (extra) { await page.fill('#mcTor input.bus', extra); await page.waitForTimeout(200) }
  const n = await page.$$eval('#mcTor .eqs .eq', L => L.length); B['tab' + tab] = n; ok(n > 0, `B: la pestaña ${tab} no muestra clubes`) }
await page.click('#mcTor .tabs4 button:has-text("Ligas")');
const ligaSel = await page.$eval('#mcTor .selx select', s => s.value); B.ligaSel = ligaSel; ok(/Argentina|Brasil|Uruguay|Chile|Colombia|Paraguay|Perú|Ecuador|Bolivia|Venezuela/.test(ligaSel), 'B: la región no filtró las ligas: ' + ligaSel);
const opciones = await page.$$eval('#mcTor .selx select option', L => L.map(o => o.value)); await page.selectOption('#mcTor .selx select', opciones[1]); ok(await page.$eval('#mcTor .selx select', s => s.value) === opciones[1], 'B: el selector de liga no cambió');
await page.click('#mcTor .eqs .eq >> nth=0'); ok(await cuenta() === 1, 'B: la casilla no eligió el club');
await page.click('#mcTor .eqs .eq >> nth=0'); ok(await cuenta() === 0, 'B: la casilla no sacó el club');
await page.click('#mcTor button:has-text("Seleccionar todos")'); ok(await cuenta() === 8, 'B: "Seleccionar todos" no completó: ' + await cuenta());
await page.click('#mcTor .bt2 button:has-text("Vaciar")'); ok(await cuenta() === 0, 'B: "Vaciar" no vació');
await page.click('#mcTor .bt2 button:has-text("Al azar")'); ok(await cuenta() === 8, 'B: "Al azar" no completó');
await page.screenshot({ path: 'tests/out/rediseno-cel-asistente-2-equipos.png' });
await page.click('#mcTor .nav2 .sig'); ok(/Formato del torneo/.test(await V()), 'B: no pasó a Formato');
for (const t of ['Grupos', '(Directa)', 'Playoffs', 'Liga']) { await page.click(`#mcTor .tp:has-text("${t}")`); ok(((await page.$eval('#mcTor .tp.sel', x => x.textContent)) || '').includes(t), `B: el formato ${t} no quedó elegido`) }
for (const s of ['Ida y vuelta', '2 - 1 - 0', '3 - 2 - 1', 'Una vuelta']) { await page.click(`#mcTor .seg button:has-text("${s}")`); ok(await page.$eval(`#mcTor .seg button:has-text("${s}")`, b => b.classList.contains('on')), `B: la opción ${s} no quedó elegida`) }
await page.click('#mcTor .op .inf'); ok(/fechas en total/.test(await V()), 'B: la información de jornadas no abrió'); await page.click('#mcTor .tmenu .s');
const crit0 = await page.$$eval('#mcTor .cr select', L => L.map(s => s.value));
const ag = await page.$('#mcTor .crit .cr >> nth=0 >> .ag'), bx = await ag.boundingBox(), alto = (await (await page.$('#mcTor .crit .cr >> nth=1')).boundingBox()).y - bx.y;
await page.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await page.mouse.down(); for (let i = 1; i <= 10; i++) await page.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2 + alto * 2 * i / 10); await page.mouse.up(); await page.waitForTimeout(150);
const crit1 = await page.$$eval('#mcTor .cr select', L => L.map(s => s.value)); B.desempates = { antes: crit0, despues: crit1 };
ok(crit1[2] === crit0[0] && crit1[0] === crit0[1], 'B: arrastrar no reordenó los desempates: ' + JSON.stringify(B.desempates));
await page.selectOption('#mcTor .crit .cr >> nth=3 >> select', 'g'); ok((await page.$$eval('#mcTor .cr select', L => L.map(s => s.value)))[3] === 'g', 'B: el criterio no cambió');
await page.screenshot({ path: 'tests/out/rediseno-cel-asistente-3-formato.png' });
await page.click('#mcTor .nav2 .sig'); ok(/Reglas del torneo/.test(await V()), 'B: no pasó a Reglas');
await page.click('#mcTor .op2:has-text("Calendario")'); await page.click('#mcTor .tmenu button:has-text("Sorteado")'); ok(/Orden sorteado/.test(await V()), 'B: el calendario no cambió');
await page.click('#mcTor .op2:has-text("Sede")'); await page.click('#mcTor .tmenu button:has-text("Cancha neutral")'); ok(/Cancha neutral/.test(await V()), 'B: la sede no cambió');
const sw = await page.$$('#mcTor .sw'); B.interruptores = sw.length;
for (let i = 0; i < sw.length; i++) { const s = (await page.$$('#mcTor .sw'))[i]; const a = await s.getAttribute('aria-checked'); await s.click(); const b = await (await page.$$('#mcTor .sw'))[i].getAttribute('aria-checked'); ok(a !== b, `B: el interruptor ${i} no cambió`); await (await page.$$('#mcTor .sw'))[i].click() }
const fin0 = await page.$eval('#mcTor .op2.fe b', x => x.textContent); const fechas = await page.$$eval('#mcTor .op2.fe select option', L => L.map(o => o.value));
await page.selectOption('#mcTor .op2.fe select', fechas[fechas.length - 1]); ok(fin0 !== await page.$eval('#mcTor .op2.fe b', x => x.textContent), 'B: la fecha de fin no cambió con el inicio');
await page.selectOption('#mcTor .tg .selx select', { index: 1 }); B.tuEquipo = await page.$eval('#mcTor .tg .selx select', s => s.value); ok(!!B.tuEquipo, 'B: "Tu equipo" no se eligió');
await page.screenshot({ path: 'tests/out/rediseno-cel-asistente-4-reglas.png' });
await page.click('#mcTor .pz:has-text("General")'); ok(/Nombre del torneo/.test(await V()), 'B: la barra de pasos no vuelve a General');
await page.click('#mcTor .pz:has-text("Reglas")'); ok(/Reglas del torneo/.test(await V()), 'B: la barra de pasos no va a Reglas');
await page.click('#mcTor .sig.fin'); await page.waitForTimeout(300); B.creado = /Próxima/.test(await V()); ok(B.creado, 'B: CREAR TORNEO no creó el torneo');
await page.click('#mcTor .zatr'); ok(/MIS TORNEOS/.test(await V()), 'B: el botón atrás no vuelve a la lista');
await page.click('#mcTor .atr'); ok(!(await page.$('#mcTor')), 'B: el botón atrás no cierra torneos');

/* ---------- C) un torneo de cada formato, con el asistente, y una fecha ---------- */
const C = out.C = {};
async function crearConAsistente(nombre, n, formato, ops) {
  await page.evaluate(() => MCTorneos.abrir({ nuevo: true })); await page.waitForSelector('#mcTor .pasos'); await page.fill('#mcTor #tNom', nombre);
  const nAct = +(await page.$$eval('#mcTor .stp b', L => L[1].textContent)); for (let i = nAct; i > n; i--) await page.click('#mcTor button[aria-label="Menos equipos"]'); for (let i = nAct; i < n; i++) await page.click('#mcTor button[aria-label="Más equipos"]');
  await page.click('#mcTor .nav2 .sig'); await page.click('#mcTor .bt2 button:has-text("Al azar")'); await page.click('#mcTor .nav2 .sig');
  await page.click(`#mcTor .tp:has-text("${formato}")`); for (const s of ops.seg || []) await page.click(`#mcTor .seg button:has-text("${s}")`);
  await page.click('#mcTor .nav2 .sig'); if (ops.neutral) { await page.click('#mcTor .op2:has-text("Sede")'); await page.click('#mcTor .tmenu button:has-text("Cancha neutral")') }
  if (ops.arbitros === false) await page.click('#mcTor button[aria-label="Árbitros realistas"]');
  await page.click('#mcTor .sig.fin'); await page.waitForTimeout(250);
  await page.click('#mcTor .zsim:has-text("Simular fecha")'); await page.waitForTimeout(250);
  return page.evaluate(nombre => { const T = MCTorneos.leer().lista.find(t => t.nombre === nombre); const S = T.estado; const tb = MCFormatos.tablas(S);
    return { id: T.id, tipo: S.desc.tipo, equipos: S.equipos.length, jugadas: S.jugadas, puntos: S.desc.puntos || [3, 1, 0], sede: S.desc.sede || 'local', reglas: T.reglas, planteles: Object.keys(T.planteles || {}).length,
      resultados: document.querySelectorAll('#mcTor .zfx').length, ultimos: /Resultados|ida|Partido|Octavos|Cuartos|Semifinal|Final|Ronda/.test(document.getElementById('mcTor').textContent),
      tabla: tb.length ? tb[0].grupos[0].map(r => ({ n: r.name, pts: r.pts, g: r.g, e: r.e, p: r.p })) : [] } }, nombre);
}
C.liga = await crearConAsistente('Prueba liga 3-2-1', 10, 'Liga', { seg: ['3 - 2 - 1'], neutral: true });
C.grupos = await crearConAsistente('Prueba grupos 2-1-0', 16, 'Grupos', { seg: ['2 - 1 - 0'] });
C.ko = await crearConAsistente('Prueba eliminatoria', 12, '(Directa)', {});
C.playoff = await crearConAsistente('Prueba liga + playoffs', 8, 'Playoffs', { arbitros: false });
for (const [k, tipo] of [['liga', 'liga'], ['grupos', 'grupos-ko'], ['ko', 'ko'], ['playoff', 'liga-playoff']]) { const r = C[k];
  ok(r.tipo === tipo && r.jugadas === 1 && r.planteles === r.equipos, `C: el torneo ${k} no se creó o no jugó una fecha: ${JSON.stringify(r).slice(0, 200)}`) }
const okPts = (r, P) => r.tabla.every(x => x.pts === x.g * P[0] + x.e * P[1] + x.p * P[2]);
ok(C.liga.puntos.join() === '3,2,1' && okPts(C.liga, [3, 2, 1]) && C.liga.sede === 'neutral', 'C: la liga 3-2-1 neutral no aplica sus reglas: ' + JSON.stringify(C.liga.tabla.slice(0, 3)));
ok(C.grupos.puntos.join() === '2,1,0' && okPts(C.grupos, [2, 1, 0]), 'C: los grupos 2-1-0 no aplican los puntos');
/* árbitros realistas: al simular la liga entera aparece alguna roja (y en el que no tiene árbitros, ninguna) */
C.rojas = await page.evaluate(([a, b]) => { MCTorneos.simularTodo(a); MCTorneos.simularTodo(b); return [(MCTorneos.obtener(a).tarjetas || []).length, (MCTorneos.obtener(b).tarjetas || []).length, MCTorneos.obtener(a).estado.campeon, MCTorneos.obtener(b).estado.campeon] }, [C.liga.id, C.playoff.id]);
ok(C.rojas[0] > 0 && C.rojas[1] === 0 && C.rojas[2] && C.rojas[3], 'C: los árbitros realistas no funcionan: ' + JSON.stringify(C.rojas));
/* tarjeta: botones y menú */
await page.evaluate(() => MCTorneos.abrir()); await page.waitForSelector('#mcTor .tcard');
await page.screenshot({ path: 'tests/out/rediseno-cel-torneos-lista.png' });
const card = `#mcTor .tcard[data-id="${C.ko.id}"]`;
for (const [b, txt] of [['Continuar', /Próxima|Campeón/], ['Tabla', /Eliminatorias[\s\S]*(Octavos|Cuartos|Ronda)/], ['Calendario', /Calendario del torneo/], ['Equipos', /12 equipos/], ['Ajustes', /Ajustes del torneo/]]) {
  await page.click(`${card} .acc button:has-text("${b}")`); await page.waitForTimeout(150); const t = await V(); C['boton' + b] = txt.test(t); ok(C['boton' + b], `C: el botón ${b} de la tarjeta no abrió lo suyo`);
  await page.click('#mcTor .zatr') }
await page.click(`${card} .pie`); ok(/Próxima|Campeón/.test(await V()), 'C: la barra de fase de la tarjeta no abre el torneo'); await page.click('#mcTor .zatr');
const n0 = await page.evaluate(() => MCTorneos.leer().lista.length);
await page.click(`${card} .mn`); await page.click('#mcTor .tmenu button:has-text("Renombrar")'); await page.fill('#tRen', 'Renombrado'); await page.click('#mcTor .tmenu button:has-text("Guardar")');
C.renombrar = await page.evaluate(id => MCTorneos.obtener(id).nombre, C.ko.id); ok(C.renombrar === 'Renombrado', 'C: renombrar no funcionó');
await page.click(`${card} .mn`); await page.click('#mcTor .tmenu button:has-text("Duplicar")'); C.duplicar = await page.evaluate(() => MCTorneos.leer().lista.length); ok(C.duplicar === n0 + 1, 'C: duplicar no funcionó');
await page.click(`${card} .mn`); await page.click('#mcTor .tmenu button:has-text("Borrar")'); C.borrar = await page.evaluate(() => MCTorneos.leer().lista.length); ok(C.borrar === n0, 'C: borrar no funcionó');
/* fichajes en la pestaña Equipos */
/* 12.16: Equipos → Editar (del más fuerte) → Plantilla → "Pasar a…" el más débil */
await page.click(`#mcTor .tcard[data-id="${C.grupos.id}"] .acc button:has-text("Equipos")`); await page.waitForTimeout(150);
const fz = await page.evaluate(id => { const T = MCTorneos.obtener(id); const S = T.estado; const c = S.equipos.map(e => [e, MCTorneos.fuerzaDe(T, e)]).sort((a, b) => b[1] - a[1]); return { top: c[0][0], ultimo: c[c.length - 1][0], antes: [c[0][1], c[c.length - 1][1]] } }, C.grupos.id);
await page.fill('#mcTor .zbus input', fz.top); await page.waitForTimeout(150); await page.click('#mcTor .zeq button:has-text("Editar") >> nth=0'); await page.click('#mcTor .zop:has-text("Plantilla")');
await page.selectOption('#mcTor .zjg >> nth=0 >> select', fz.ultimo); await page.waitForTimeout(150);
const fz2 = await page.evaluate(([id, a, b]) => { const T = MCTorneos.obtener(id); return [MCTorneos.fuerzaDe(T, a), MCTorneos.fuerzaDe(T, b), (T.fichajes || []).length] }, [C.grupos.id, fz.top, fz.ultimo]);
C.fichajes = { antes: fz.antes, despues: fz2 }; ok(fz2[2] === 1 && fz2[0] < fz.antes[0] && fz2[1] > fz.antes[1], 'C: el fichaje no cambió la fuerza de los dos clubes: ' + JSON.stringify(C.fichajes));
await page.screenshot({ path: 'tests/out/rediseno-cel-torneo-equipos.png' });
for (let i = 0; i < 6 && await page.$('#mcTor'); i++) await page.click('#mcTor .zatr, #mcTor .atr');

/* ---------- D) capturas y comparación con las referencias ---------- */
const capturar = async (pg, nombre) => { await pg.evaluate(() => { const el = document.getElementById('mcTor') || document.getElementById('mcOn'); if (el) { el.style.position = 'absolute'; el.style.height = 'auto'; el.style.minHeight = '100vh' } }); await pg.screenshot({ path: `tests/out/${nombre}.png`, fullPage: true }) };
const Q = await nueva(); const q = Q.page; const caps = {};
for (const [i, k] of [['01', 'carrera'], ['02', 'torneos'], ['03', 'online'], ['04', 'federacion']]) { await q.evaluate(k => { MCInicio.modo(k); window.scrollTo(0, 0) }, k); await q.waitForTimeout(250); await q.screenshot({ path: `tests/out/rediseno-cel-inicio-${k}.png` }); caps[i] = `rediseno-cel-inicio-${k}.png` }
await q.evaluate(() => MCTorneos.abrir()); await q.waitForTimeout(250); await q.screenshot({ path: 'tests/out/rediseno-cel-torneos-vacio.png' }); caps['05'] = 'rediseno-cel-torneos-vacio.png';
await q.evaluate(() => MCTorneos._nuevo()); await q.fill('#tNom', 'Copa Internacional'); await q.screenshot({ path: 'tests/out/rediseno-cel-asistente-1.png' }); caps['06'] = 'rediseno-cel-asistente-1.png';
await q.click('#mcTor .nav2 .sig'); await q.click('#mcTor button:has-text("Seleccionar todos")'); await q.evaluate(() => document.getElementById('mcTor').scrollTo(0, 230)); await q.screenshot({ path: 'tests/out/rediseno-cel-asistente-2.png' }); caps['07'] = 'rediseno-cel-asistente-2.png';
await q.click('#mcTor .nav2 .sig'); await q.evaluate(() => document.getElementById('mcTor').scrollTo(0, 230)); await q.screenshot({ path: 'tests/out/rediseno-cel-asistente-3.png' }); caps['08'] = 'rediseno-cel-asistente-3.png';
await q.click('#mcTor .nav2 .sig'); await q.evaluate(() => document.getElementById('mcTor').scrollTo(0, 230)); await q.screenshot({ path: 'tests/out/rediseno-cel-asistente-4.png' }); caps['09'] = 'rediseno-cel-asistente-4.png';
await q.click('#mcTor .sig.fin'); await q.click('#mcTor .zatr'); await q.screenshot({ path: 'tests/out/rediseno-cel-torneos-tarjeta.png' }); caps['10'] = 'rediseno-cel-torneos-tarjeta.png';
await capturar(q, 'rediseno-cel-torneos-tarjeta-completa');
await Q.ctx.close();
const W = await nueva({ width: 1366, height: 900 });
for (const k of ['carrera', 'torneos', 'online', 'federacion']) { await W.page.evaluate(k => MCInicio.modo(k), k); await W.page.waitForTimeout(250); await W.page.screenshot({ path: `tests/out/rediseno-pc-inicio-${k}.png` }) }
await W.page.evaluate(() => MCTorneos.abrir({ nuevo: true })); await W.page.screenshot({ path: 'tests/out/rediseno-pc-asistente.png' });
/* «Estadio de noche» (diseno/GUIA.md §1 «Inicio», vertical; reemplaza la escala 13.0). En un iPhone (390 × 664 visibles) y
   a 430: Modo carrera arriba de todo (236 px) y entero a la vista sin deslizar; Próximo partido debajo (104 px); la grilla
   de 2x2 de mosaicos cuadrados; cada mosaico con su foto de assets/ui/ de fondo y sin dibujos SVG ni fotos <img>; el título
   del modo elegido con el tamaño de la maqueta (34 px en Modo carrera, 21 px en un mosaico cuadrado); sus botones de 40 px
   o más y enteros a la vista; el final no queda tapado por la barra de pestañas de abajo. */
out.escala = {}; const capsModo = {};
for (const w of [390, 430]) { const E = await nueva({ width: w, height: Math.round(w * 664 / 390) }); const pedidos = [];
  E.page.on('request', r => pedidos.push(r.url()));
  for (const md of ['carrera', 'torneos', 'online', 'federacion']) {
    await E.page.evaluate(md => { MCInicio.modo(md); MCInicio.tab('inicio'); window.scrollTo({ top: 0, behavior: 'instant' }) }, md); await E.page.waitForTimeout(200);
    await E.page.screenshot({ path: `tests/out/rediseno-inicio-${w}-${md}.png` }); (capsModo[md] = capsModo[md] || {})[w] = `rediseno-inicio-${w}-${md}.png`;
    const R = 'const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { t: b.top, b: b.bottom, l: b.left, w: b.width, h: b.height } }; const barras = () => ({ arriba: document.querySelector("#miH .top").getBoundingClientRect().bottom, abajo: document.querySelector("#miH .fx-tabs").getBoundingClientRect().top });';
    const m = await E.page.evaluate(R + `(() => { const B = barras();
      return { hero: r(document.querySelector('#miH .en-hero1')), heroCarrera: !!document.querySelector('#miH .en-hero1.md.carrera'), prox: r(document.querySelector('#miH .en-prox')),
        sq: [...document.querySelectorAll('#miH .en-g22>.en-sq')].map(r), h1: parseFloat(getComputedStyle(document.querySelector('#miH h1')).fontSize), ...B } })()`);
    /* las fotos de debajo del pliegue se piden con el primer gesto: se desliza hasta el final, como una persona */
    await E.page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })); await E.page.waitForTimeout(300);
    const fo = await E.page.evaluate(() => { const T = [...document.querySelectorAll('#miH .en-hero1,#miH .en-prox,#miH .en-g22>.en-sq')];
      return { mosaicos: T.length, conFoto: T.filter(t => [...t.querySelectorAll('.en-ph')].some(p => /assets\/ui\/[a-z0-9-]+\.webp/.test(getComputedStyle(p).backgroundImage))).length,
        arte: document.querySelectorAll('#miH .fx-art, #miH .fx-art svg').length, img: [...document.querySelectorAll('#miH .en-r img')].filter(e => !e.closest('.badge-wrap,.club-badge,.esc,.logo,.lc')).length } });
    const bt = {};
    for (const b of ['b1', 'b2']) bt[b] = await E.page.evaluate(R + `(() => { const e = document.querySelector('#miH .bts .${b}'); if (!e) return null; e.scrollIntoView({ block: 'center', behavior: 'instant' }); const q = r(e), B = barras(); return { ...q, ...B } })()`);
    await E.page.evaluate(() => { MCInicio.tab('jugar') }); await E.page.waitForTimeout(150);
    const j = await E.page.evaluate(() => ({ ligas: document.querySelectorAll('#miH .lc').length, tit: !!document.querySelector('#miH .tit') }));
    await E.page.evaluate(() => { MCInicio.tab('inicio'); window.scrollTo({ top: 0, behavior: 'instant' }) }); await E.page.waitForTimeout(150);
    const mal = [], cerca = (a, b, t) => a != null && Math.abs(a - b) <= t;
    if (!m.hero || !m.heroCarrera) mal.push('no hay mosaico Modo carrera arriba');
    else { if (!cerca(m.hero.h, 236, 2)) mal.push('Modo carrera mide ' + Math.round(m.hero.h) + ' px (van 236)');
      if (m.hero.t < m.arriba - 1 || m.hero.b > m.abajo + 1) mal.push('Modo carrera no se ve entero sin deslizar');
      if (m.sq.some(s => s.t < m.hero.b) || (m.prox && m.prox.t < m.hero.b)) mal.push('Modo carrera no está arriba de todo') }
    if (!m.prox) mal.push('falta Próximo partido'); else { if (!cerca(m.prox.h, 104, 2)) mal.push('Próximo partido mide ' + Math.round(m.prox.h) + ' px (van 104)'); if (m.sq.some(s => s.t < m.prox.b)) mal.push('Próximo partido no está debajo de Modo carrera') }
    const cols = new Set(m.sq.map(s => Math.round(s.l))).size, filas = new Set(m.sq.map(s => Math.round(s.t))).size;
    if (m.sq.length !== 4 || cols !== 2 || filas !== 2) mal.push(`la grilla no es de 2x2 (${m.sq.length} mosaicos, ${cols} columnas, ${filas} filas)`);
    if (m.sq.some(s => Math.abs(s.w - s.h) > 2)) mal.push('mosaicos no cuadrados: ' + m.sq.map(s => Math.round(s.w) + 'x' + Math.round(s.h)).join(' '));
    if (fo.conFoto !== fo.mosaicos || fo.mosaicos !== 6) mal.push(`mosaicos con foto de assets/ui/: ${fo.conFoto} de ${fo.mosaicos}`);
    if (fo.arte || fo.img) mal.push(`dibujos o fotos <img> en los mosaicos (arte ${fo.arte}, img ${fo.img})`);
    const h1 = md === 'carrera' ? 34 : 21; if (!cerca(m.h1, h1, .5)) mal.push(`título de ${m.h1} px (van ${h1})`);
    for (const b of ['b1', 'b2']) { const q = bt[b]; if (!q) { mal.push('falta .bts .' + b); continue }
      if (q.h < 40) mal.push(`.${b} de ${Math.round(q.h)} px de alto`); if (q.t < q.arriba - 1 || q.b > q.abajo + 1) mal.push(`.${b} tapado por una barra (${Math.round(q.t)}–${Math.round(q.b)}, barras ${Math.round(q.arriba)} / ${Math.round(q.abajo)})`) }
    if (j.ligas < 7) mal.push('JUGAR muestra ' + j.ligas + ' ligas');
    if (!j.tit) mal.push('falta "Mis títulos"');
    (out.escala[w] = out.escala[w] || {})[md] = { mal, hero: m.hero && Math.round(m.hero.h), h1: m.h1, ligas: j.ligas };
    ok(!mal.length, `D: inicio ${md} en ${w} px: ${mal.join(' · ')}`) }
  /* el final del inicio no queda tapado por la barra de pestañas de abajo: queda la separación de la guía, 4 px (diseno/maqueta.css:182-183: el
     contenido reserva 66 px abajo y la barra mide 62; acá son --en-nav + 4px, css/fifa.css). Se pedían los 6 px del diseño anterior, que con
     la grilla de la guía (mosaicos de 182 px, página de 844 que no desliza en 390x844) ya no pueden darse */
  await E.page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })); await E.page.waitForTimeout(300);
  const tapa = await E.page.evaluate(() => { const t = [...document.querySelectorAll('#miH .en-g22>.en-sq')].pop(); return t ? Math.round(document.querySelector('#miH .fx-tabs').getBoundingClientRect().top - t.getBoundingClientRect().bottom) : -999 });
  ok(tapa >= 4, `D: en ${w} px la barra de pestañas de abajo tapa el final del inicio (${tapa})`); out.escala[w].tapa = tapa;
  const recortes = pedidos.filter(u => /assets\/inicio\/(carrera|torneos|online|federacion|internacionales|torlista|asistente|tarjeta)\.webp/.test(u)); ok(!recortes.length, 'D: se siguen pidiendo recortes de las capturas: ' + recortes.join(' '));
  await E.ctx.close() }
{ const cp = await (await browser.newContext({ viewport: { width: 1260, height: 760 } })).newPage(); const ref = { carrera: '01-inicio-carrera.jpg', torneos: '02-inicio-torneos.jpg', online: '03-inicio-online.jpg', federacion: '04-inicio-federacion.jpg' };
  for (const md of Object.keys(ref)) { const a = readFileSync('tests/referencias/' + ref[md]).toString('base64'), b = readFileSync('tests/out/' + capsModo[md][390]).toString('base64'), c = readFileSync('tests/out/' + capsModo[md][430]).toString('base64');
    await cp.setContent(`<body style="margin:0;background:#111;display:flex;gap:10px;padding:10px;font:14px sans-serif;color:#fff;align-items:flex-start"><div><div>Referencia · ${ref[md]}</div><img src="data:image/jpeg;base64,${a}" style="width:393px"></div><div><div>Juego · 390 px</div><img src="data:image/png;base64,${b}" style="width:390px"></div><div><div>Juego · 430 px</div><img src="data:image/png;base64,${c}" style="width:430px"></div></body>`);
    await cp.waitForTimeout(150); await cp.screenshot({ path: `tests/out/comparar-inicio-${md}-390-430.png`, fullPage: true }) } }
/* ancho: en el celular nada se sale de la pantalla */
out.desborde = await page.evaluate(() => { go('home'); const w = document.documentElement.clientWidth; return [...document.querySelectorAll('#miH *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > w + 1 && !e.closest('.lr, .fx-tabs') && !e.closest('.hero .fondo, .hero .arte') }).length + (document.documentElement.scrollWidth > w + 1 ? 1000 : 0) });   // las luces y el brillo de la portada salen del borde pero la portada los recorta (overflow hidden); 13.0: las pestañas del inicio son una fila deslizable (scroll propio); +1000 si hubiera scroll horizontal
ok(!out.desborde, `D: hay ${out.desborde} elementos del inicio que se salen del ancho del celular`);
/* comparación lado a lado: referencia | juego */
const ref = readdirSync('tests/referencias').filter(n => /^\d\d-.*\.jpg$/.test(n)).sort();
const comp = await (await browser.newContext({ viewport: { width: 820, height: 870 } })).newPage();
for (const r of ref) { const k = r.slice(0, 2); if (!caps[k]) continue;
  const a = readFileSync('tests/referencias/' + r).toString('base64'), b = readFileSync('tests/out/' + caps[k]).toString('base64');
  await comp.setContent(`<body style="margin:0;background:#111;display:flex;gap:10px;padding:10px;font:14px sans-serif;color:#fff"><div><div>Referencia · ${r}</div><img src="data:image/jpeg;base64,${a}" style="width:393px"></div><div><div>Juego · ${caps[k]}</div><img src="data:image/png;base64,${b}" style="width:393px"></div></body>`);
  await comp.waitForTimeout(100); await comp.screenshot({ path: `tests/out/comparar-${r.replace('.jpg', '.png')}`, fullPage: true }) }
out.comparadas = ref.filter(r => caps[r.slice(0, 2)]).length; ok(out.comparadas === 10, 'D: faltan comparaciones con las referencias: ' + out.comparadas);

await browser.close();
if (errores.length) fallas.push(errores.length + ' errores de JavaScript: ' + errores.slice(0, 3).join(' | '));
out.fallas = fallas; out.ok = !fallas.length;
writeFileSync('tests/out/rediseno.json', JSON.stringify(out, null, 1));
console.log(`REDISEÑO · ${out.ok ? 'OK' : 'FALLÓ'}`);
console.log(`A) inicio: ${A.botones} botones probados · modos ${Object.entries(A.modos).map(([k, v]) => k + (v.portada && v.b1 && v.b2 ? ' ✓' : ' ✗')).join(' ')} · cuenta sin sesión ${JSON.stringify(A.cuenta)} · ligas ${A.ligas.n} · Mis títulos ${A.titulos.abierta ? "✓" : "✗"} · barra sin carrera avisa ${Object.keys(A.nav).filter(k => A.nav[k].aviso).length}/5`);
console.log(`B) asistente: región ${B.region} → liga ${B.ligaSel} · pestañas ${B.tabLigas}/${B['tabPaíses']}/${B.tabBuscar}/${B['tabMis equipos']} clubes · bloqueo sin cantidad ${B.bloqueo} · desempates ${JSON.stringify(B.desempates)} · interruptores ${B.interruptores} · creado ${B.creado}`);
console.log(`C) torneos: ${['liga', 'grupos', 'ko', 'playoff'].map(k => `${C[k].tipo} ${C[k].equipos} eq. fecha ${C[k].jugadas} pts ${C[k].puntos.join('-')}${C[k].sede === 'neutral' ? ' neutral' : ''}`).join(' · ')} · rojas ${C.rojas} · fichaje ${JSON.stringify(C.fichajes)}`);
console.log(`D) capturas en tests/out/rediseno-*.png · ${out.comparadas} comparaciones (tests/out/comparar-*.png) · desbordes ${out.desborde}`);
fallas.forEach(x => console.log('FALLA:', x));
process.exit(out.ok ? 0 : 1);
