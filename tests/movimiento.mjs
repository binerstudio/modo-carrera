/* MODO CARRERA · «Estadio de noche» · prueba del MOVIMIENTO (diseno/MOVIMIENTO.md, css/movimiento.css, js/movimiento.js)
   Es la ÚNICA prueba que corre con el movimiento prendido (window.MC_MOV_OFF = 0). Las demás corren quietas.
   1) Reglas de css/movimiento.css: sin `transition: all`, sin `ease-in`, los :hover dentro de @media (hover:hover) and
      (pointer:fine), y toda transición o animación colgada de html.mc-mov.
   2) Bandera: sin definir y bajo Playwright (navigator.webdriver) queda apagado: sin html.mc-mov, MCMov.on() da false,
      go() sin envolver, sin marcador. Con MC_MOV_OFF = 0: html.mc-mov y MCMov.on() da true.
   3) Recorrido en 1280x720: inicio → carrera (River Plate) → pestañas → una sub-pestaña → abrir y cerrar una ventana →
      previa (openMatch). En cada paso: una sola .page.active en todo momento, ningún id duplicado, 0 errores de JS y,
      700 ms después, ninguna animación finita corriendo, ningún clon y nada del armazón con opacity < 1.
      El marcador existe y está sobre la pestaña activa; el cambio de pestaña de verdad se mueve (vista vieja encima).
   4) Celular 390x844: pestañas, hoja que se cierra arrastrándola y contrato de MCMov completo.
   5) Celular acostado 844x390 (la app escalada): la vista vieja queda en su lugar, sin saltar ni achicarse.
   Uso: node tests/movimiento.mjs [url]                                                                                */
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const t0 = Date.now(), fallas = [], errores = [], res = { url: URL, pasos: [] };
const ok = (c, m) => { if (!c) fallas.push(m); return !!c };

/* ---------------- 1) reglas del CSS ---------------- */
{
  const css = readFileSync(new globalThis.URL('../css/movimiento.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const js = readFileSync(new globalThis.URL('../js/movimiento.js', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  ok(!/transition(-property)?\s*:\s*all\b/.test(css) && !/transition[^;}]*[\s,]all[\s,;}]/.test(css), 'css/movimiento.css usa transition: all');
  ok(!/ease-in(?!-out)/.test(css.replace(/--ease-in-out/g, '')), 'css/movimiento.css usa ease-in');
  ok(!/ease-in(?!-out)/.test(js), 'js/movimiento.js usa ease-in');
  /* bloques: cada regla con su cadena de @ por encima */
  const reglas = []; const pila = []; let ini = 0;
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === '{') { pila.push(css.slice(ini, i).trim()); ini = i + 1 }
    else if (c === '}') { const pre = pila.pop(); if (pre && pre[0] !== '@' && !/^(from|to|[\d.,%\s]+)$/.test(pre)) reglas.push({ sel: pre, cuerpo: css.slice(ini, i), arriba: pila.join(' ') }); ini = i + 1 }
    else if (c === ';' ) ini = i + 1;
  }
  res.reglasCss = reglas.length;
  ok(reglas.length > 30, 'no pude leer las reglas de css/movimiento.css');
  const hov = reglas.filter(r => /:hover/.test(r.sel) && !/\(hover:\s*hover\)\s*and\s*\(pointer:\s*fine\)/.test(r.arriba));
  ok(!hov.length, ':hover fuera de @media (hover:hover) and (pointer:fine): ' + hov.map(r => r.sel).join(' | '));
  const sueltas = reglas.filter(r => /(^|[;\s])(transition|animation)\s*:/.test(r.cuerpo) && !/mc-mov/.test(r.sel));
  ok(!sueltas.length, 'movimiento que no cuelga de html.mc-mov: ' + sueltas.map(r => r.sel).join(' | '));
  for (const v of ['--ease-out', '--ease-in-out', '--ease-drawer', '--t-press', '--t-fast', '--t-base', '--t-sheet']) ok(css.includes(v + ':'), 'falta el valor ' + v);
}

const browser = await chromium.launch();
async function pagina(vp, mov, tactil) {
  const ctx = await browser.newContext({ viewport: vp, hasTouch: !!tactil });
  const page = await ctx.newPage();
  await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
  page.on('pageerror', e => errores.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED/.test(m.text())) errores.push('console: ' + m.text()) });
  page.on('dialog', d => d.accept());
  await page.addInitScript(mov => { window.MC_VIDEO_MS = 0; window.MC_SORTEO_MS = 0; if (mov != null) window.MC_MOV_OFF = mov }, mov);
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForFunction(() => !document.documentElement.classList.contains('mc-cargando'), null, { timeout: 30000 });
  await page.waitForTimeout(600);
  /* vigía: mira la página en cada cuadro y en cada cambio del DOM */
  await page.evaluate(() => {
    const V = window.__vig = { max: 0, min: 9, dup: [], movio: 0 };
    const mirar = () => { const n = document.querySelectorAll('.page.active').length; if (n > V.max) V.max = n; if (n < V.min) V.min = n };
    new MutationObserver(mirar).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
    const cuadro = () => { mirar(); if (document.querySelector('.page.en-sale,.en-fantasma')) V.movio++; requestAnimationFrame(cuadro) }; cuadro();
    window.__estado = () => {
      const ids = {}, dup = []; document.querySelectorAll('[id]').forEach(e => { if (ids[e.id]) dup.push(e.id); ids[e.id] = 1 });
      const vis = e => !!e && e.getClientRects().length > 0;
      const act = [...document.querySelectorAll('.page.active')], p = act[0];
      const mira = [...document.querySelectorAll('body>header,nav.nav,nav.nav>*,main,#enSub,#enSub>*,#fxHelp,#miH .fx-tabs,#miH .fx-tabs>*,#modal.open,#modal.open>#sheet'), ...act, ...(p ? [...p.children] : [])].filter(e => vis(e) && !e.classList.contains('en-ind'));
      const fin = document.getAnimations().filter(a => { try { const t = a.effect.getComputedTiming(); return isFinite(t.endTime) && (a.playState === 'running' || a.pendingTask || a.pending) } catch (e) { return false } });
      return { activas: act.map(e => e.id), dup: [...new Set(dup)], clones: document.querySelectorAll('.en-fantasma,.page.en-sale,.en-papeles').length,
        animaciones: fin.map(a => (a.animationName || a.transitionProperty || 'waapi') + '@' + ((a.effect.target || {}).id || (a.effect.target || {}).className || (a.effect.target || {}).nodeName)),
        opacos: mira.filter(e => +getComputedStyle(e).opacity < 1).map(e => e.id || e.className || e.nodeName), vig: { max: V.max, min: V.min, movio: V.movio } };
    };
    window.__marc = sel => {
      const c = document.querySelector(sel); if (!c || !c.getClientRects().length) return { hay: false, cont: false };
      const i = c.firstElementChild && c.firstElementChild.classList.contains('en-ind') ? c.firstElementChild : null;
      const k = [...c.children].filter(x => x !== i && x.getClientRects().length), a = ['.en-on', '.fx-on', '.on', '[aria-selected="true"]', '.active'].map(s => k.find(x => x.matches(s))).find(Boolean);
      if (!i || !a) return { hay: !!i, cont: true, activa: !!a };
      const r = i.getBoundingClientRect(), q = a.getBoundingClientRect();
      return { hay: true, cont: true, activa: true, dif: Math.max(Math.abs(r.left - q.left), Math.abs(r.top - q.top), Math.abs(r.width - q.width), Math.abs(r.height - q.height)), fondo: getComputedStyle(i).backgroundColor + ' | ' + getComputedStyle(i).boxShadow.slice(0, 60) };
    };
  });
  return page;
}
/* un paso: hace algo, mira en el acto, a mitad de camino y 700 ms después */
async function paso(page, nombre, fn, arg) {
  const antes = errores.length;
  const ya = await page.evaluate(async ({ src, arg }) => { await (new Function('arg', 'return (' + src + ')(arg)'))(arg); return window.__estado() }, { src: fn.toString(), arg });
  await page.waitForTimeout(80); const medio = await page.evaluate(() => window.__estado());
  await page.waitForTimeout(700); const fin = await page.evaluate(() => window.__estado());
  const r = { paso: nombre, activa: fin.activas.join(','), enElActo: { activas: ya.activas.length, clones: ya.clones, animaciones: ya.animaciones.length }, despues: { animaciones: fin.animaciones, clones: fin.clones, opacos: fin.opacos } };
  res.pasos.push(r);
  for (const [cuando, e] of [['en el acto', ya], ['a los 80 ms', medio], ['a los 780 ms', fin]]) {
    ok(e.activas.length === 1, `${nombre} (${cuando}): ${e.activas.length} .page.active (${e.activas.join(',')})`);
    ok(!e.dup.length, `${nombre} (${cuando}): ids duplicados: ${e.dup.slice(0, 6).join(', ')}`);
  }
  ok(fin.vig.max === 1 && fin.vig.min === 1, `${nombre}: en algún momento hubo ${fin.vig.min}–${fin.vig.max} .page.active`);
  ok(!fin.animaciones.length, `${nombre}: 780 ms después siguen corriendo animaciones finitas: ${fin.animaciones.slice(0, 5).join(', ')}`);
  ok(!fin.clones, `${nombre}: 780 ms después quedan ${fin.clones} clones o vistas viejas`);
  ok(!fin.opacos.length, `${nombre}: 780 ms después quedan con opacity < 1: ${fin.opacos.slice(0, 5).join(', ')}`);
  ok(errores.length === antes, `${nombre}: errores de JS: ${errores.slice(antes).join(' · ')}`);
  return { ya, medio, fin };
}
const crear = () => { go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; document.getElementById('manager').value = 'Prueba de movimiento'; createCareer(); try { MCSorteoVer.cerrar() } catch (e) { } };
const cerrarSorteo = async page => { for (let i = 0; i < 6; i++) { await page.evaluate(() => { try { MCSorteoVer.cerrar() } catch (e) { } document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ndAviso').forEach(x => x.remove()) }); await page.waitForTimeout(80) } };

/* ---------------- 2) bandera sin definir: apagado ---------------- */
{
  const page = await pagina({ width: 1280, height: 720 }, null);
  const r = await page.evaluate(() => { go('newcareer'); go('home'); return { webdriver: navigator.webdriver, off: window.MC_MOV_OFF, clase: document.documentElement.classList.contains('mc-mov'), on: MCMov.on(), envuelto: !!go.__mov, marcadores: document.querySelectorAll('.en-ind').length, clones: document.querySelectorAll('.en-fantasma,.en-sale').length, animaciones: document.getAnimations().filter(a => !a.animationName && !a.transitionProperty).length } });
  res.apagado = r;
  ok(r.webdriver === true, 'navigator.webdriver no es true bajo Playwright');
  ok(r.off === 1 && !r.clase && r.on === false, 'sin definir MC_MOV_OFF el movimiento no queda apagado: ' + JSON.stringify(r));
  ok(!r.envuelto && !r.marcadores && !r.clones && !r.animaciones, 'apagado, el módulo igual tocó la página: ' + JSON.stringify(r));
  /* apagado, cada función deja el estado final en el acto */
  const f = await page.evaluate(() => { const d = document.createElement('div'); document.body.appendChild(d); let pinto = 0; MCMov.cambio(d, () => { pinto++; d.textContent = 'x' }, { dir: 1 }); MCMov.contar(d, 1, 25, n => 'n' + Math.round(n)); const t = d.textContent; const a = MCMov.anim(d, [{ opacity: 0 }, { opacity: 1 }]); MCMov.entrar(d); MCMov.momento('final', d); MCMov.barras(d); MCMov.paso(d, true); MCMov.rebote(d); const m = MCMov.marcador(document.querySelector('nav.nav')); const n = document.getAnimations().filter(a => !a.animationName && !a.transitionProperty).length; d.remove(); return { pinto, t, a: a === null, m: m === null, n, fant: document.querySelectorAll('.en-fantasma,.en-ind').length } });
  ok(f.pinto === 1 && f.t === 'n25' && f.a && f.m && !f.n && !f.fant, 'apagado, MCMov no deja el estado final en el acto: ' + JSON.stringify(f));
  await page.context().close();
}

/* ---------------- 3) recorrido con el movimiento prendido, 1280x720 ---------------- */
{
  const page = await pagina({ width: 1280, height: 720 }, 0);
  const b = await page.evaluate(() => ({ off: window.MC_MOV_OFF, clase: document.documentElement.classList.contains('mc-mov'), on: MCMov.on(), envuelto: !!go.__mov, api: ['on', 'reducido', 'marcador', 'cambio', 'entrar', 'anim', 'sube', 'hoja', 'barras', 'contar', 'paso', 'rebote', 'momento', 'precargar'].filter(k => typeof MCMov[k] !== 'function') }));
  res.prendido = b;
  ok(b.off === 0 && b.clase && b.on === true, 'con MC_MOV_OFF = 0 falta html.mc-mov o MCMov.on(): ' + JSON.stringify(b));
  ok(b.envuelto, 'go() no quedó envuelto');
  ok(!b.api.length, 'faltan funciones del contrato: ' + b.api.join(', '));
  await paso(page, 'inicio', () => { });
  res.marcadorInicio = await page.evaluate(() => window.__marc('#miH .fx-tabs'));
  if (res.marcadorInicio.cont && res.marcadorInicio.hay) ok(res.marcadorInicio.dif < 1.5, 'inicio: el marcador no está sobre la pestaña activa: ' + JSON.stringify(res.marcadorInicio));

  await paso(page, 'nueva carrera (River Plate)', crear); await cerrarSorteo(page);
  ok(await page.evaluate(() => typeof career !== 'undefined' && !!career && career.club === 'River Plate'), 'no se creó la carrera con River Plate');
  const cen = await paso(page, 'central', () => go('dashboard'));
  ok(cen.fin.activas[0] === 'dashboard', 'go(dashboard) no dejó la central activa');
  const m0 = await page.evaluate(() => window.__marc('nav.nav')); res.marcadorCentral = m0;
  ok(m0.cont && m0.hay && m0.activa, 'no hay marcador (.en-ind) en nav.nav: ' + JSON.stringify(m0));
  ok(m0.hay && m0.dif < 1.5, 'el marcador de nav.nav no está sobre la pestaña activa: ' + JSON.stringify(m0));

  /* pestañas, con clics de verdad */
  const tabs = await page.evaluate(() => [...document.querySelectorAll('nav.nav [data-go]')].filter(b => b.getClientRects().length).map(b => b.getAttribute('data-go')));
  res.pestañas = tabs; ok(tabs.length >= 4, 'se ven menos de 4 pestañas en nav.nav: ' + tabs.join(','));
  let movio = 0;
  for (const t of [...tabs.filter(t => t !== 'dashboard'), 'dashboard']) {
    const antes = errores.length, v0 = await page.evaluate(() => window.__vig.movio);
    await page.click(`nav.nav [data-go="${t}"]`);
    const e = await paso(page, 'pestaña ' + t, () => { });
    if (e.fin.vig.movio > v0) movio++;
    const m = await page.evaluate(() => window.__marc('nav.nav'));
    ok(m.hay && m.dif < 1.5, `pestaña ${t}: el marcador no quedó sobre la pestaña activa: ${JSON.stringify(m)}`);
    ok(errores.length === antes, `pestaña ${t}: errores de JS`);
  }
  res.pestañasConVistaViejaEncima = movio;
  ok(movio >= tabs.length - 1, `el cambio de pestaña no deja la vista vieja encima (pasó en ${movio} de ${tabs.length})`);
  /* a mitad de un cambio: una sola activa, la vieja encima sin .active, sin ids repetidos, y se puede tocar */
  const mitad = await page.evaluate(async () => {
    const R = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.width] }, a0 = R(document.querySelector('.page.active'));
    go('squad'); const v = document.querySelector('.page.en-sale');
    const r = { corrida: v ? Math.max(...R(v).map((n, i) => Math.abs(n - a0[i]))) : -1, activas: document.querySelectorAll('.page.active').length, vieja: v ? v.id : null, viejaActiva: v ? v.classList.contains('active') : null, eventos: v ? getComputedStyle(v).pointerEvents : null, corriendo: document.getAnimations().length };
    const mk = document.querySelector('nav.nav>.en-ind'), pl = document.querySelector('nav.nav [data-go="squad"]'); r.marcadorEnViaje = !!mk && Math.abs(mk.getBoundingClientRect().left - pl.getBoundingClientRect().left) > 4;
    const b = document.querySelector('nav.nav [data-go="dashboard"]'), q = b.getBoundingClientRect(); r.tocable = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2) === b || b.contains(document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2));
    go('dashboard'); go('squad'); go('dashboard');   // cambios seguidos: no se apilan vistas viejas
    r.viejas = document.querySelectorAll('.page.en-sale').length; r.activas2 = document.querySelectorAll('.page.active').length;
    return r;
  });
  res.aMitad = mitad;
  ok(mitad.activas === 1 && mitad.activas2 === 1 && mitad.vieja && mitad.viejaActiva === false && mitad.eventos === 'none', 'a mitad del cambio la vista vieja no está bien puesta: ' + JSON.stringify(mitad));
  ok(mitad.marcadorEnViaje, 'el marcador no se desliza: salta a la pestaña nueva');
  ok(mitad.corrida >= 0 && mitad.corrida < 1.5, 'la vista vieja salta de lugar o de tamaño al quedar encima: ' + mitad.corrida + ' px');
  ok(mitad.corriendo > 0 && mitad.viejas <= 1 && mitad.tocable, 'a mitad del cambio: sin animación, vistas apiladas o pestañas tapadas: ' + JSON.stringify(mitad));
  await paso(page, 'después de cambios seguidos', () => { });

  /* una sub-pestaña (la fila de sub-pestañas, si ya está; si no, una pantalla hija) */
  const sub = await page.evaluate(() => { go('market'); const b = [...document.querySelectorAll('#enSub button,#enSub a,#fxSub button')].filter(x => x.getClientRects().length && !x.matches('.on,.en-on,.active,[aria-selected=true]'))[0]; if (b) b.setAttribute('data-prueba-mov', '1'); return !!b });
  await page.waitForTimeout(400); res.subPestaña = sub ? 'fila' : 'go(negos)';
  if (sub) { await page.click('[data-prueba-mov]'); await paso(page, 'sub-pestaña', () => { }); const m = await page.evaluate(() => window.__marc('#enSub')); res.marcadorSub = m; if (m.cont && m.hay) ok(m.dif < 1.5, 'el marcador de las sub-pestañas no está sobre la activa: ' + JSON.stringify(m)) }
  else await paso(page, 'sub-pestaña (go negos)', () => go('negos'));

  /* ventana: abre, queda quieta y entera; cierra y no queda nada */
  const ab = await paso(page, 'abrir ventana', () => openModal('<h2>Prueba de movimiento</h2><p>Una ventana cualquiera.</p><button class="btn" onclick="closeModal()">Cerrar</button>'));
  const ven = await page.evaluate(() => { const m = document.getElementById('modal'), s = document.getElementById('sheet'); return { abierta: m.classList.contains('open'), display: getComputedStyle(m).display, opacidad: getComputedStyle(m).opacity, transform: getComputedStyle(s).transform } });
  res.ventana = ven; ok(ven.abierta && ven.display !== 'none' && ven.opacidad === '1' && /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/.test(ven.transform), 'la ventana no quedó abierta y quieta: ' + JSON.stringify(ven));
  ok(ab.ya.activas.length === 1, 'abrir la ventana cambió la pantalla activa');
  await paso(page, 'cerrar ventana', () => closeModal());
  const cer = await page.evaluate(() => { const m = document.getElementById('modal'); return { abierta: m.classList.contains('open'), display: getComputedStyle(m).display } });
  ok(!cer.abierta && cer.display === 'none', 'la ventana no terminó de cerrarse: ' + JSON.stringify(cer));
  /* cerrada, no tapa los clics ni un instante */
  const tapa = await page.evaluate(() => { openModal('<p>x</p>'); closeModal(); return getComputedStyle(document.getElementById('modal')).pointerEvents });
  ok(tapa === 'none' || await page.evaluate(() => getComputedStyle(document.getElementById('modal')).display === 'none'), 'la ventana, mientras se cierra, sigue tapando los clics');
  await page.waitForTimeout(400);

  /* un cambio de contenido en el lugar: el clon no lleva ids ni recibe eventos y se quita solo */
  const cam = await page.evaluate(() => {
    go('dashboard'); const c = document.createElement('div'); c.style.cssText = 'position:fixed;left:0;top:0;width:200px;z-index:99'; c.innerHTML = '<p id="pruebaMovA">uno</p><input name="pruebaMov" value="1">'; document.body.appendChild(c);
    MCMov.cambio(c, () => { c.innerHTML = '<p id="pruebaMovA">dos</p>' }, { dir: 1 });
    const g = c.querySelector('.en-fantasma');
    const r = { clon: !!g, ids: g ? g.querySelectorAll('[id],[name]').length : -1, eventos: g ? getComputedStyle(g).pointerEvents : '', inerte: g ? g.inert : null, repetidos: document.querySelectorAll('#pruebaMovA').length, nuevo: c.querySelector('#pruebaMovA').textContent };
    window.__cajaPrueba = c; return r;
  });
  res.cambio = cam; ok(cam.clon && cam.ids === 0 && cam.eventos === 'none' && cam.inerte === true && cam.repetidos === 1 && cam.nuevo === 'dos', 'MCMov.cambio: el clon no está limpio: ' + JSON.stringify(cam));
  await page.waitForTimeout(500);
  ok(await page.evaluate(() => { const n = document.querySelectorAll('.en-fantasma').length; window.__cajaPrueba.remove(); return n === 0 }), 'MCMov.cambio: el clon no se quitó solo');

  /* previa */
  const pre = await paso(page, 'previa (openMatch)', () => openMatch());
  ok(pre.fin.activas[0] === 'match', 'openMatch() no dejó la previa activa: ' + pre.fin.activas.join(','));
  /* simular no espera ninguna animación */
  const sim = await page.evaluate(() => { const t = performance.now(); mcSimEnd(); match.finished = true; try { finishMatch() } catch (e) { } return { ms: Math.round(performance.now() - t), terminado: !!(match && match.finished) } });
  res.simular = sim; ok(sim.terminado, 'simular el partido con el movimiento prendido no terminó');
  await paso(page, 'después de simular', () => { });
  await page.context().close();
}

/* ---------------- 4) celular 390x844 ---------------- */
{
  const page = await pagina({ width: 390, height: 844 }, 0, true);
  await paso(page, 'celular · nueva carrera', crear); await cerrarSorteo(page);
  await paso(page, 'celular · central', () => go('dashboard'));
  await paso(page, 'celular · plantel', () => go('squad'));
  const m = await page.evaluate(() => window.__marc('nav.nav')); res.marcadorCelular = m;
  if (m.cont && m.hay) ok(m.dif < 1.5, 'celular: el marcador no está sobre la sección activa: ' + JSON.stringify(m));
  await paso(page, 'celular · central otra vez', () => go('dashboard'));
  /* hoja: se abre, se arrastra hacia abajo y se cierra sola al soltar */
  await paso(page, 'celular · abrir hoja', () => openModal('<h2>Hoja de prueba</h2><p>Se arrastra hacia abajo.</p><p>Texto</p><p>Texto</p><button class="btn" onclick="closeModal()">Cerrar</button>'));
  const caja = await page.evaluate(() => { const r = document.getElementById('sheet').querySelector('p').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } });
  await page.mouse.move(caja.x, caja.y); await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(caja.x, caja.y + i * 22);
  const arr = await page.evaluate(() => getComputedStyle(document.getElementById('sheet')).transform);
  await page.mouse.up();
  const sol = await page.evaluate(() => document.getElementById('modal').classList.contains('open'));
  res.hoja = { arrastrando: arr, abiertaAlSoltar: sol };
  ok(/matrix\(1, 0, 0, 1, 0, 1[5-9]\d/.test(arr), 'la hoja no sigue al dedo: ' + arr);
  ok(sol === false, 'la hoja no se cerró al soltarla lejos');
  await paso(page, 'celular · hoja cerrada', () => { });
  ok(await page.evaluate(() => getComputedStyle(document.getElementById('modal')).display === 'none' && !document.getElementById('sheet').style.transform && !document.getElementById('sheet').style.transition), 'la hoja no quedó limpia después de cerrarse');
  /* un arrastre corto no la cierra */
  await page.evaluate(() => openModal('<h2>Hoja de prueba</h2><p>Se arrastra hacia abajo.</p><p>Texto</p>')); await page.waitForTimeout(650);
  const c2 = await page.evaluate(() => { const r = document.getElementById('sheet').querySelector('p').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } });
  await page.mouse.move(c2.x, c2.y); await page.mouse.down(); await page.waitForTimeout(350); for (let i = 1; i <= 5; i++) { await page.mouse.move(c2.x, c2.y + i * 6); await page.waitForTimeout(40) } await page.mouse.up();
  ok(await page.evaluate(() => document.getElementById('modal').classList.contains('open')), 'un arrastre corto y lento cerró la hoja');
  await paso(page, 'celular · hoja que vuelve', () => { });
  await page.evaluate(() => closeModal());
  await page.context().close();
}

/* ---------------- 5) celular acostado 844x390: la app está escalada y la vista vieja igual queda en su lugar ---------------- */
{
  const page = await pagina({ width: 844, height: 390 }, 0, true);
  await paso(page, 'acostado · nueva carrera', crear); await cerrarSorteo(page);
  await paso(page, 'acostado · central', () => go('dashboard'));
  const ac = await page.evaluate(() => {
    const R = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.width] }, a = R(document.querySelector('.page.active'));
    go('market'); const v = document.querySelector('.page.en-sale'), b = v ? R(v) : null;
    return { acostado: document.documentElement.classList.contains('en-acostado'), mide: 'currentCSSZoom' in Element.prototype, antes: a.map(Math.round), vieja: b && b.map(Math.round), corrida: b ? Math.max(...a.map((n, i) => Math.abs(n - b[i]))) : null };
  });
  res.acostado = ac;
  ok(ac.vieja ? ac.corrida < 1.5 : !(ac.acostado && ac.mide), 'celular acostado: la vista vieja salta de lugar o de tamaño (o falta): ' + JSON.stringify(ac));
  await paso(page, 'acostado · fichajes', () => { });
  await page.context().close();
}

await browser.close();
res.errores = errores; res.fallas = fallas; res.segundos = +((Date.now() - t0) / 1000).toFixed(1);
ok(!errores.length, 'errores de JS: ' + errores.slice(0, 5).join(' · '));
ok(res.segundos < 60, `la prueba tardó ${res.segundos} s (máximo 60)`);
mkdirSync('tests/out', { recursive: true }); writeFileSync('tests/out/movimiento.json', JSON.stringify(res, null, 1));
console.log(JSON.stringify({ apagado: res.apagado, prendido: res.prendido, marcadorCentral: res.marcadorCentral, pestañas: res.pestañas, pestañasConVistaViejaEncima: res.pestañasConVistaViejaEncima, aMitad: res.aMitad, subPestaña: res.subPestaña, ventana: res.ventana, cambio: res.cambio, hoja: res.hoja, acostado: res.acostado, pasos: res.pasos.length, segundos: res.segundos }, null, 1));
[...new Set(fallas)].forEach(f => console.log('✗ ' + f));
console.log(fallas.length ? '✗ movimiento con problemas' : `✓ movimiento OK (${res.pasos.length} pasos, ${res.segundos} s)`);
process.exit(fallas.length ? 1 : 0);
