/* MODO CARRERA · logo nuevo (12.24.3): CALCO de la hoja de marca (tools/marca/referencia/hoja-de-marca.jpg).
   0) Calco: para el panel grande, el logo horizontal, el logo apilado y el ícono de app, captura de la referencia,
      la versión vectorial en el mismo lugar y las dos superpuestas al 50 % (tests/out/logo/calco-*.png), y medida
      de coincidencia (tinta en común / tinta en alguna de las dos, y píxeles del mismo color).
   1) Archivos de marca: SVG del símbolo (color, verde, blanco, negro), logos horizontal y apilado (color, oscuro,
      blanco, negro), íconos PNG de todos los tamaños (PWA, Android, iOS), favicon.ico/16/32 y manifest que los usa.
   2) Íconos: capturas del ícono a 16, 32 y 1024 px (tal cual se ven y ampliados para mirar los píxeles); se
      comprueba que a 16 y 32 px se distinguen el anillo blanco, la M y la C amarilla sobre el verde.
   3) Pestaña del navegador: título "MODO CARRERA", favicon SVG/PNG/ICO y apple-touch-icon enlazados y existentes.
   4) Pantallas: inicio, encabezado de la carrera, pantalla de carga, Cuenta, Acerca de, torneos (lista y torneo),
      y ligas online; en celular y compu, oscuro y claro: el logo de la barra está, la corona de marca no aparece,
      0 errores de JS y nada se sale del ancho. «Estadio de noche» (diseno/GUIA.md y la maqueta): en oscuro la barra
      lleva el logo a un color (anillo, M, C y nombre en blanco); en el celular va solo el símbolo, sin el nombre;
      torneos y ligas online dejan a la vista esa misma barra (ya no traen un logo propio). En el modo claro el
      anillo, la M y el nombre van en verde y la C en amarillo.
   5) Los colores del resto de la app no cambian (fondo y acento de la app iguales que antes).
   Capturas en tests/out/logo/ (el CI las sube a la rama capturas-ci).
   Uso: node tests/logo.mjs <url>                                                                                   */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { crearServidor, SUPA } from './ligas-simulado.mjs';
import { calco } from './logo-calco.mjs';
const URL0 = process.argv[2] || 'http://localhost:8080/index.html';
const DIR = 'tests/out/logo/'; mkdirSync(DIR, { recursive: true });
const fallas = [], res = [], errores = [];
const ok = (c, m) => { res.push((c ? 'OK   ' : 'FALLA') + ' ' + m); if (!c) fallas.push(m); return !!c };
const browser = await chromium.launch();

/* ---------- 0) calco de la referencia ---------- */
for (const c of await calco(browser, DIR)) {
  const min = c.n === 'panel-grande' ? .97 : c.n === 'icono-de-app' ? .93 : .85;   // el panel grande es el original calcado; los otros paneles de la hoja están dibujados más chicos
  ok(c.iou >= min && c.igual >= .95, `0) calco · ${c.n}: tinta en común ${(100 * c.iou).toFixed(1)} % (mínimo ${100 * min} %), píxeles del mismo color ${(100 * c.igual).toFixed(1)} % (capturas calco-${c.n}.png)`) }
{ const T = JSON.parse(readFileSync('tools/marca/trazos.json', 'utf8')); const svgs = readdirSync('assets/marca').map(f => readFileSync('assets/marca/' + f, 'utf8'));
  ok(!svgs.some(t => /<image|data:image|\.jpe?g/i.test(t)), '0) los SVG no llevan la imagen de referencia de fondo (solo trazos)');
  ok(svgs.every(t => !/#[0-9a-f]{6}/i.test(t.replace(/#(0E3B2E|F5F5F0|F2C230|FFFFFF|000000)/gi, ''))), '0) colores exactos: solo #0E3B2E, #F5F5F0 y #F2C230 (y blanco/negro en las versiones a un color)');
  ok(T.titulo.length === 11 && T.sub.length === 15 && T.sub.some(g => g.tilde), `0) nombre calcado letra por letra: MODO CARRERA ${T.titulo.length} letras, MANAGER DE FÚTBOL ${T.sub.length} letras con la tilde de la Ú`) }

/* ---------- 1) archivos ---------- */
const MARCA = ['simbolo', 'simbolo-verde', 'simbolo-blanco', 'simbolo-negro', 'icono', 'icono-redondeado', 'icono-maskable', 'favicon',
  'logo-horizontal', 'logo-horizontal-oscuro', 'logo-horizontal-blanco', 'logo-horizontal-negro', 'logo-apilado', 'logo-apilado-oscuro', 'logo-apilado-blanco', 'logo-apilado-negro', 'logo-apilado-sobre-oscuro'];
const faltan = MARCA.filter(n => !existsSync(`assets/marca/${n}.svg`));
ok(!faltan.length, `1) los ${MARCA.length} SVG de marca existen${faltan.length ? ' (faltan ' + faltan + ')' : ''}`);
const tam = p => { const b = readFileSync(p); return [b.readUInt32BE(16), b.readUInt32BE(20)] };   // ancho y alto del PNG
const ICONOS = { 'icono-1024': 1024, 'icono-512': 512, 'icono-384': 384, 'icono-256': 256, 'icono-192': 192, 'icono-152': 152, 'icono-144': 144, 'icono-128': 128, 'icono-96': 96, 'icono-72': 72, 'icono-48': 48,
  'icono-maskable-512': 512, 'icono-maskable-192': 192, 'apple-touch-icon': 180, 'apple-touch-icon-167': 167, 'apple-touch-icon-152': 152, 'apple-touch-icon-120': 120, 'favicon-48': 48, 'favicon-32': 32, 'favicon-16': 16 };
const malos = Object.entries(ICONOS).filter(([n, w]) => { const p = `assets/icons/${n}.png`; if (!existsSync(p)) return true; const [a, b] = tam(p); return a !== w || b !== w });
ok(!malos.length, `1) los ${Object.keys(ICONOS).length} PNG de íconos existen con su tamaño exacto${malos.length ? ' (mal: ' + malos.map(x => x[0]) + ')' : ''}`);
ok(existsSync('favicon.ico') && readFileSync('favicon.ico').readUInt16LE(4) >= 3, '1) favicon.ico con 16, 32 y 48 px');
const man = JSON.parse(readFileSync('manifest.webmanifest', 'utf8'));
const iconosMan = man.icons || [];
const sinArchivo = iconosMan.filter(i => !existsSync(i.src.replace(/^\.?\//, '')));
ok(man.name === 'MODO CARRERA' && iconosMan.some(i => i.sizes === '512x512' && /maskable/.test(i.purpose || '')) && iconosMan.some(i => i.sizes === '192x192' && !/maskable/.test(i.purpose || '')) && iconosMan.some(i => i.sizes === '1024x1024') && !sinArchivo.length,
  `1) manifest: ${iconosMan.length} íconos (192, 512, 1024 y maskable) y todos existen${sinArchivo.length ? ' (faltan ' + sinArchivo.map(i => i.src) + ')' : ''}`);
const viejos = iconosMan.filter(i => /corona|crown/i.test(i.src));
ok(!viejos.length, '1) el manifest no usa íconos viejos');

/* ---------- 2) íconos a 16, 32 y 1024 px ---------- */
{ const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } }); const pg = await ctx.newPage();
  const raiz = 'file://' + process.cwd() + '/';
  const dato = a => 'data:image/png;base64,' + readFileSync(a).toString('base64');
  for (const [n, archivo, px, zoom] of [['16', 'assets/icons/favicon-16.png', 16, 16], ['32', 'assets/icons/favicon-32.png', 32, 8], ['1024', 'assets/icons/icono-1024.png', 1024, 1]]) {
    await pg.setViewportSize({ width: px * zoom + 40, height: px * zoom + 40 });
    await pg.setContent(`<body style="margin:0;padding:20px;background:#d9d9d4"><img src="${dato(archivo)}" style="display:block;width:${px * zoom}px;height:${px * zoom}px;image-rendering:pixelated"></body>`);
    await pg.waitForTimeout(150); await pg.screenshot({ path: `${DIR}icono-${n}${zoom > 1 ? '-ampliado' : ''}.png` });
    // colores presentes al tamaño real
    const c = await pg.evaluate(async ([src, px]) => { const im = new Image(); im.src = src; await im.decode(); const cv = document.createElement('canvas'); cv.width = cv.height = px; const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, px, px).data; let bl = 0, am = 0, ve = 0; for (let i = 0; i < d.length; i += 4) { const [r, g, b, a] = [d[i], d[i + 1], d[i + 2], d[i + 3]]; if (a < 200) continue;
        if (r > 200 && g > 200 && b > 190) bl++; else if (r > 190 && g > 150 && b < 110) am++; else if (r < 40 && g > 40 && g < 80 && b < 65) ve++ } return { bl, am, ve, n: px * px } }, [dato(archivo), px]);
    ok(c.bl / c.n > .08 && c.am / c.n > .02 && c.ve / c.n > .3, `2) ícono ${n} px: verde ${(100 * c.ve / c.n).toFixed(0)}%, blanco (anillo y M) ${(100 * c.bl / c.n).toFixed(0)}%, amarillo (C) ${(100 * c.am / c.n).toFixed(0)}%`);
  }
  // los tres a tamaño real lado a lado, y la hoja de logos
  await pg.setViewportSize({ width: 1300, height: 1100 });
  await pg.setContent(`<body style="margin:0;padding:24px;background:#e4e4df;font:14px sans-serif;color:#333;display:flex;flex-wrap:wrap;gap:24px;align-items:flex-end">
    <figure style="margin:0"><img src="${raiz}assets/icons/favicon-16.png" width="16" height="16"><figcaption>16</figcaption></figure>
    <figure style="margin:0"><img src="${raiz}assets/icons/favicon-32.png" width="32" height="32"><figcaption>32</figcaption></figure>
    <figure style="margin:0"><img src="${raiz}assets/icons/icono-192.png" width="96" height="96" style="border-radius:22px"><figcaption>192 (a 96)</figcaption></figure>
    <figure style="margin:0"><img src="${raiz}assets/marca/logo-horizontal.svg" height="120" style="background:#f5f5f0"><figcaption>horizontal</figcaption></figure>
    <figure style="margin:0"><img src="${raiz}assets/marca/logo-horizontal-oscuro.svg" height="120"><figcaption>horizontal sobre verde</figcaption></figure>
    <figure style="margin:0"><img src="${raiz}assets/marca/logo-apilado.svg" height="230" style="background:#f5f5f0"><figcaption>apilado</figcaption></figure>
    <figure style="margin:0"><img src="${raiz}assets/marca/logo-apilado-oscuro.svg" height="230"><figcaption>apilado sobre verde</figcaption></figure>
    <figure style="margin:0;background:#fff"><img src="${raiz}assets/marca/logo-apilado-negro.svg" height="200"><figcaption>un color: negro</figcaption></figure>
    <figure style="margin:0;background:#111"><img src="${raiz}assets/marca/logo-apilado-blanco.svg" height="200"><figcaption style="color:#ddd">un color: blanco</figcaption></figure>
    <figure style="margin:0;background:#fff"><img src="${raiz}assets/marca/logo-horizontal-negro.svg" height="90"><figcaption>horizontal negro</figcaption></figure>
    <figure style="margin:0;background:#111"><img src="${raiz}assets/marca/logo-horizontal-blanco.svg" height="90"><figcaption style="color:#ddd">horizontal blanco</figcaption></figure>
    <figure style="margin:0"><img src="${raiz}assets/marca/icono-maskable.svg" width="160" style="border-radius:50%"><figcaption>maskable (círculo)</figcaption></figure></body>`);
  await pg.waitForTimeout(400); await pg.screenshot({ path: DIR + 'hoja-de-marca.png' });
  await ctx.close() }

/* ---------- 3, 4) pestaña y pantallas ---------- */
const S = crearServidor(); const uA = S.usuario('Probador');
async function pagina(vp, modo, usuario) {
  const ctx = await browser.newContext({ viewport: { width: vp[0], height: vp[1] } }); const pg = await ctx.newPage();
  pg.on('pageerror', e => errores.push(`${vp[0]}/${modo}: ${e.message}`)); pg.on('dialog', d => d.accept());
  await ctx.route(x => !x.href.startsWith(new URL(URL0).origin), r => { const h = r.request().url(); if (h.startsWith(SUPA)) return S.manejar(r); return r.abort() });
  await ctx.routeWebSocket(/realtime\/v1\/websocket/, ws => S.websocket(ws));
  await pg.addInitScript(([m, s]) => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; try { if (!sessionStorage.getItem('lg_ini')) { sessionStorage.setItem('lg_ini', '1'); localStorage.clear();
    if (m === 'claro') localStorage.setItem('mc_ajustes_v1', JSON.stringify({ modo: 'claro' })); if (s) localStorage.setItem('mc_nube_sesion', JSON.stringify(s)) } } catch (e) { } }, [modo, usuario ? S.sesion(usuario) : null]);
  await pg.goto(URL0, { waitUntil: 'load' }); await pg.waitForTimeout(1500);
  return { ctx, pg } }
const revisar = (pg, raiz) => pg.evaluate(raiz => {
  const R = raiz ? document.querySelector(raiz) : document.body; const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > .05 && r.bottom > 0 && r.top < innerHeight };
  const sims = R ? [...R.querySelectorAll('svg.mc-sim')].filter(vis) : [];
  const s = sims[0]; const nom = R ? [...R.querySelectorAll('.mc-nom svg.mc-tit')].filter(vis)[0] : null;
  const col = s ? { anillo: getComputedStyle(s.querySelectorAll('path')[0]).fill, c: getComputedStyle(s.querySelectorAll('path')[1]).fill, px: Math.round(s.getBoundingClientRect().width), nombre: nom ? getComputedStyle(nom.querySelector('path')).fill : null } : null;
  // corona de marca: el dibujo viejo (camino "M2 8l8 7 10-13" / "M3 9l8 7 9-13" / "M3 8l4.5 4L12 5") dentro de un logo
  const corona = R ? [...R.querySelectorAll('.m12-logo svg,.m12-lg2 svg,.lg1 svg,.clogo svg,.ccor svg,#mcTor .lg svg,.zlg svg,.llg svg,#m12H .lg svg,#miH .logo svg')].filter(x => !x.classList.contains('mc-sim') && !x.closest('.mc-nom') && vis(x)).length : 0;
  const fuera = []; if (R) R.querySelectorAll('*').forEach(e => { if (!vis(e) || e.closest('svg,[aria-hidden="true"]')) return; let sc = e.parentElement; while (sc && sc !== R && !/(auto|scroll|hidden)/.test(getComputedStyle(sc).overflowX)) sc = sc.parentElement; if (sc && sc !== R) return; const r = e.getBoundingClientRect(); if (r.right > innerWidth + 2 || r.left < -2) fuera.push((e.className || e.tagName) + ':' + Math.round(r.left) + '-' + Math.round(r.right)) });
  return { n: sims.length, col, corona, fuera: fuera.slice(0, 4), scrollX: document.documentElement.scrollWidth > innerWidth + 1, claro: document.documentElement.classList.contains('mc-claro'), bg: getComputedStyle(document.body).backgroundColor };
}, raiz);
const VERDE = 'rgb(14, 59, 46)', BLANCO = 'rgb(245, 245, 240)', AMARILLO = 'rgb(242, 194, 48)';
async function pantalla(pg, nombre, vp, modo, abrir, raiz, conLogo = true) {
  if (abrir) { await pg.evaluate(abrir); await pg.waitForTimeout(500) }
  await pg.evaluate(() => document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,.toast').forEach(x => x.remove()));
  const r = await revisar(pg, raiz); await pg.screenshot({ path: `${DIR}${vp[0] < 700 ? 'celular' : 'compu'}-${modo}-${nombre}.png` });
  const esperado = modo === 'claro' ? VERDE : BLANCO;
  /* «Estadio de noche»: en oscuro el logo de la barra es el de un color (la C también va en blanco); en el celular, solo el símbolo */
  const cEsperada = modo === 'claro' ? AMARILLO : BLANCO, conNombre = vp[0] >= 700;
  const cn = c => c === VERDE ? 'verde' : c === BLANCO ? 'blanco' : c === AMARILLO ? 'amarilla' : String(c);
  ok((!conLogo || (r.n >= 1 && r.col && r.col.anillo === esperado && r.col.c === cEsperada && (conNombre ? r.col.nombre === esperado : !r.col.nombre))) && !r.corona && !r.fuera.length && !r.scrollX,
    `4) ${vp[0] < 700 ? 'celular' : 'compu'} ${modo} · ${nombre}: ${conLogo ? `símbolo ${r.n ? `sí (${r.col.px} px, anillo y M ${cn(r.col.anillo)}, C ${cn(r.col.c)}), nombre calcado ${r.col.nombre ? cn(r.col.nombre) : 'NO'}, ` : 'NO, '}` : ''}corona ${r.corona ? 'SÍ' : 'no'}, desborde ${r.fuera.length || r.scrollX ? JSON.stringify(r.fuera) : 'no'}`);
  return r }
const crear = pg => pg.evaluate(() => { go('newcareer'); const c = document.getElementById('country'); c.value = 'España'; fillClubs(); document.getElementById('clubChoice').value = 'Real Madrid'; createCareer(); try { MCSorteoVer.cerrar() } catch (e) { } });
const fondos = {};
for (const [vp, modo] of [[[390, 844], 'oscuro'], [[390, 844], 'claro'], [[1366, 900], 'oscuro'], [[1366, 900], 'claro']]) {
  const { ctx, pg } = await pagina(vp, modo, uA); const tag = `${vp[0]}/${modo}`;
  if (vp[0] === 390 && modo === 'oscuro') {   // pestaña del navegador
    const t = await pg.evaluate(async () => { const L = [...document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]')].map(l => ({ rel: l.rel, href: l.getAttribute('href'), sizes: l.getAttribute('sizes') || '' }));
      const ex = await Promise.all(L.map(l => fetch(l.href, { cache: 'no-store' }).then(r => r.ok).catch(() => false))); return { titulo: document.title, L, ex } });
    ok(t.titulo === 'MODO CARRERA', `3) título de la pestaña: "${t.titulo}"`);
    ok(t.L.some(l => /favicon\.svg/.test(l.href)) && t.L.some(l => /favicon-32\.png/.test(l.href)) && t.L.some(l => /favicon-16\.png/.test(l.href)) && t.L.some(l => /favicon\.ico/.test(l.href)) && t.L.some(l => l.rel === 'apple-touch-icon') && t.ex.every(Boolean),
      `3) favicon (svg, 32, 16, ico) y apple-touch-icon enlazados: ${t.L.length} enlaces, todos existen: ${t.ex.every(Boolean)}`);
    // pantalla de carga (la misma regla de index.html; se fuerza la clase para fotografiarla)
    await pg.evaluate(() => document.documentElement.classList.add('mc-cargando')); await pg.waitForTimeout(400);
    const bgC = await pg.evaluate(() => getComputedStyle(document.documentElement, '::after').backgroundImage);
    await pg.screenshot({ path: `${DIR}celular-carga.png` });
    ok(/logo-apilado-sobre-oscuro\.svg/.test(bgC) && !/corona/.test(bgC), '4) pantalla de carga: logo apilado nuevo sobre el fondo de carga');
    await pg.evaluate(() => document.documentElement.classList.remove('mc-cargando')); await pg.waitForTimeout(200);
  }
  fondos[tag] = (await pantalla(pg, 'inicio', vp, modo, null, '#miH')).bg;
  await pantalla(pg, 'cuenta', vp, modo, () => MCCuenta.abrir('cuenta'), '#mcCta', false);   // la Etapa B sacó el logo de esta pantalla: se revisa que no quede la corona de marca
  await pantalla(pg, 'acerca-de', vp, modo, () => MCCuenta._ir('acerca'), '#mcCta', false);
  { const a = await pg.evaluate(() => { const i = document.querySelector('#mcCta .cap img.mc-app'); return i && i.complete && i.naturalWidth > 0 && /icono-redondeado\.svg/.test(i.src) }); ok(a, `4) ${tag} Acerca de: el ícono de la app es el nuevo (icono-redondeado.svg)`) }
  await pg.evaluate(() => { try { MCCuenta.cerrar() } catch (e) { } });
  await pantalla(pg, 'torneos', vp, modo, () => { MCTorneos.abrir() }, 'body');   // el logo es el de la barra del inicio, que queda a la vista sobre la lista
  await pg.evaluate(() => { try { MCTorneos.cerrar() } catch (e) { } });
  await pantalla(pg, 'ligas-online', vp, modo, () => MCLigas.abrir('principal'), 'body');
  await pg.evaluate(() => { try { MCLigas.cerrar() } catch (e) { } });
  await crear(pg); await pg.waitForTimeout(800);
  for (let i = 0; i < 6; i++) { await pg.evaluate(() => { try { MCSorteoVer.cerrar() } catch (e) { } }); await pg.waitForTimeout(250) }   // el sorteo de la copa se abre solo al crear la carrera
  // encabezado de la carrera: en la compu el logo va arriba a la izquierda de la barra de estado (13.0: estadio); en el celular la barra superior es la del club
  await pantalla(pg, 'carrera', vp, modo, () => go('dashboard'), vp[0] < 1024 ? 'body' : 'body>header', vp[0] >= 1024);
  ctx.close().catch(() => null);
}
/* torneo abierto (encabezado del torneo) */
{ const { ctx, pg } = await pagina([390, 844], 'oscuro');
  await pg.evaluate(() => MCTorneos.abrir({ nuevo: true })); await pg.waitForSelector('#mcTor .pasos');
  await pg.fill('#mcTor #tNom', 'Copa de prueba'); await pg.click('#mcTor .tp:has-text("Torneo Mixto")');
  await pg.click('#mcTor .nav2 .sig'); await pg.click('#mcTor .bt2 button:has-text("Al azar")'); await pg.click('#mcTor .nav2 .sig');
  await pg.click('#mcTor .nav2 .sig').catch(() => null); await pg.selectOption('#mcTor .tg .selx select', { index: 1 }).catch(() => null);
  await pg.click('#mcTor .sig.fin').catch(() => null); await pg.waitForTimeout(500);
  await pantalla(pg, 'torneo', [390, 844], 'oscuro', null, 'body');
  await ctx.close() }

/* ---------- 5) colores de la app sin cambios ---------- */
// los fondos de la app de antes del logo nuevo (12.24.1): oscuro rgb(14, 17, 22), claro rgb(243, 245, 248)
/* 13.0 (estadio): el fondo base pasó al verde de la marca (#0A1F18 en oscuro, #E8F0EB en claro), con el estadio encima */
/* «Estadio de noche» (diseno/GUIA.md): el fondo base oscuro es #050807, con la foto del estadio encima; el claro no cambió */
ok(fondos['390/oscuro'] === 'rgb(5, 8, 7)' && fondos['390/claro'] === 'rgb(232, 240, 235)' && fondos['1366/oscuro'] === 'rgb(5, 8, 7)' && fondos['1366/claro'] === 'rgb(232, 240, 235)',
  `5) el fondo base de la app es el de la guía de diseño (oscuro ${fondos['390/oscuro']}, claro ${fondos['390/claro']})`);
{ const css = readFileSync('css/marca.css', 'utf8'); const vars = [...css.matchAll(/--([\w-]+)\s*:/g)].map(m => m[1]).filter(v => !/^mc-(sim|c|px)$/.test(v));
  ok(!vars.length, `5) css/marca.css solo define variables de la marca (--mc-sim, --mc-c)${vars.length ? ': también ' + vars : ''}`) }
ok(!errores.length, `0 errores de JS${errores.length ? ': ' + errores.slice(0, 4).join(' | ') : ''}`);

await browser.close();
writeFileSync(DIR + 'resultado.txt', res.join('\n') + '\n');
console.log(res.join('\n'));
if (fallas.length) { console.log(`\n${fallas.length} FALLAS`); process.exit(1) }
console.log(`\nlogo: ${res.length} comprobaciones OK · capturas en ${DIR}`);
