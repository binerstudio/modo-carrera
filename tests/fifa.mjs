/* MODO CARRERA · 13.0 «estadio» · rediseño con el lenguaje visual de los juegos de fútbol de consola
   Revisa, en compu (1280x720) y en celular parado (390x844), oscuro:
   1) Sistema de diseño: fondo de estadio fijo, paneles verde muy oscuro semitransparentes con esquinas de 2-4 px,
      pestañas en mayúscula con la activa en amarillo #F2C230 y texto oscuro, barra de ayuda abajo (Volver / Guardar /
      Bandeja), íconos de estado arriba a la derecha (gemas, nivel, notificaciones con globito rojo, escudo).
   2) INICIO: pestañas INICIO/JUGAR/ONLINE/FEDERACIÓN/PERSONALIZAR y 6 mosaicos (Partido rápido, Modo carrera, Torneo,
      Online, Federación, Próximo partido); en celular, 1 columna con el principal más alto.
   3) CENTRAL: pestañas CENTRAL/PLANTEL/FICHAJES/OFICINA/TEMPORADA, barra del último correo con LEER, AVANZAR amarillo
      con el mes y los días, Para seguir de cerca, Red de fichajes, Noticias y Tablas con tu equipo resaltado.
   4) PLANTEL: cancha en perspectiva con cartas (media y barra de estado), suplentes abajo y la ficha del elegido
      (en celular, hoja que sube desde abajo).
   5) PREVIA: barra LOCAL ╳ VISITANTE, figura de cada lado, escudo V escudo y 5 botones redondos con ¡A JUGAR! más grande;
      ALINEACIONES: dos columnas de titulares con posición en color.
   6) NOTICIAS: posteo de red social (cuenta, hace cuánto, texto, imagen, escudos, me gusta / compartidos), fecha grande
      y Avanzar.
   7) El resto (fichajes, oficina, temporada, tácticas, mundo, ajustes, torneos, ligas online, cuenta, federación,
      cargar partida, nueva carrera) usa los mismos componentes; nada se sale del ancho; 0 errores de JS.
   + La lógica no cambia: ¡A JUGAR! abre el mismo menú de partido; AVANZAR lleva al partido; las pestañas navegan.
   Capturas en tests/out/fifa/ (el CI las sube a la rama capturas-ci).
   Uso: node tests/fifa.mjs <url>                                                                                    */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const DIR = 'tests/out/fifa/'; mkdirSync(DIR, { recursive: true });
const fallas = [], out = { pantallas: {} }, errores = [];
const ok = (c, m) => { if (!c) fallas.push(m); return !!c };
const browser = await chromium.launch();
const AMARILLO = 'rgb(242, 194, 48)';

async function nueva(vp) {
  const ctx = await browser.newContext({ viewport: vp }); const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(`${vp.width}: ${e.message}`)); page.on('dialog', d => d.accept());
  await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
  await page.addInitScript(() => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; try { if (!sessionStorage.getItem('fx_ini')) { sessionStorage.setItem('fx_ini', '1'); localStorage.clear() } } catch (e) { } });
  await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1500);
  return { ctx, page };
}
const crear = pg => pg.evaluate(async () => { go('newcareer'); const c = document.getElementById('country'); c.value = 'España'; fillClubs(); document.getElementById('clubChoice').value = 'Real Madrid'; createCareer();
  for (let i = 0; i < 10; i++) { try { MCSorteoVer.cerrar() } catch (e) { } await new Promise(r => setTimeout(r, 120)) } });
const jugar = (pg, n) => pg.evaluate(n => { for (let i = 0; i < n; i++) { openMatch(); if (!match) break; mcSimEnd(); match.finished = true; try { finishMatch() } catch (e) { } } }, n);
const limpiar = pg => pg.evaluate(() => { document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ndAviso').forEach(x => x.remove()); try { closeModal() } catch (e) { } });

/* revisión común: desborde horizontal, radios de los paneles, pestaña activa, fondo de estadio */
const revisar = (pg, raiz) => pg.evaluate(raiz => {
  const R = document.querySelector(raiz) || document.body, W = document.documentElement.clientWidth;
  const vis = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > .05 && r.bottom > 0 && r.top < innerHeight };
  const fuera = []; R.querySelectorAll('*').forEach(e => { if (!vis(e) || e.closest('svg,[aria-hidden="true"]')) return; let sc = e.parentElement; while (sc && sc !== document.body && !/(auto|scroll|hidden)/.test(getComputedStyle(sc).overflowX)) sc = sc.parentElement; if (sc && sc !== document.body) return; const r = e.getBoundingClientRect(); if (r.right > W + 2 || r.left < -2) fuera.push((e.id || String(e.className).slice(0, 30) || e.tagName)) });
  const paneles = [...R.querySelectorAll('.fx-panel,.fx-tile')].filter(vis);
  const radios = paneles.map(p => parseFloat(getComputedStyle(p).borderTopLeftRadius) || 0);
  const fondos = paneles.map(p => getComputedStyle(p).backgroundColor);
  const fondo = getComputedStyle(document.body, '::before').backgroundImage;
  return { fuera: fuera.slice(0, 5), scrollX: document.documentElement.scrollWidth > W + 1, paneles: paneles.length, radioMax: radios.length ? Math.max(...radios) : 0, fondos: [...new Set(fondos)].slice(0, 3), estadio: /estadio\.svg/.test(fondo) };
}, raiz);
const activa = (pg, sel) => pg.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const c = getComputedStyle(e); return { txt: (e.getAttribute('data-fx') || e.textContent).trim().toUpperCase(), bg: c.backgroundColor, color: c.color, tt: c.textTransform } }, sel);
async function cap(pg, vp, nombre, raiz = 'body', abrir) {
  if (abrir) { await pg.evaluate(abrir); await pg.waitForTimeout(600) }
  await limpiar(pg); await pg.waitForTimeout(150);
  const r = await revisar(pg, raiz); const tag = vp.width < 700 ? 'celular' : 'compu';
  await pg.screenshot({ path: `${DIR}${tag}-${nombre}.png` });
  (out.pantallas[nombre] = out.pantallas[nombre] || {})[tag] = r;
  ok(!r.fuera.length && !r.scrollX, `7) ${tag} · ${nombre}: algo se sale del ancho ${JSON.stringify(r.fuera)}`);
  ok(r.radioMax <= 4, `1) ${tag} · ${nombre}: un panel tiene esquinas redondeadas de ${r.radioMax}px`);
  return r;
}

for (const vp of [{ width: 1280, height: 720 }, { width: 390, height: 844 }]) {
  const tag = vp.width < 700 ? 'celular' : 'compu'; const { ctx, page: pg } = await nueva(vp);

  /* ---- 2) INICIO ---- */
  const ini = await cap(pg, vp, 'inicio', '#miH');
  ok(ini.estadio, `1) ${tag}: el fondo no es el estadio`);
  const I = await pg.evaluate(() => {
    const tabs = [...document.querySelectorAll('#miH .fx-tabs button')].map(b => b.textContent.trim().toUpperCase());
    const tiles = [...document.querySelectorAll('#miH .fx-tile')].map(t => { const r = t.getBoundingClientRect(); return { sel: t.classList.contains('sel'), t: (t.querySelector('h1,h2') || {}).textContent, x: Math.round(r.left), y: Math.round(r.top), h: Math.round(r.height), art: !!t.querySelector('.fx-art svg,.fx-art img') } });
    const st = document.querySelector('#miH .st'); const sr = st && st.getBoundingClientRect();
    return { tabs, tiles, estado: st ? { gemas: !!st.querySelector('.gm'), nivel: !!st.querySelector('.nv'), noti: !!st.querySelector('.nt'), escudo: !!st.querySelector('.esc'), derecha: sr.right > innerWidth - 64 } : null, logo: (() => { const l = document.querySelector('#miH .logo'); if (!l) return null; const r = l.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top) } })() };
  });
  const on = await activa(pg, '#miH .fx-tabs .on');
  out.inicio = { ...I, on };
  ok(I.tabs.join() === 'INICIO,JUGAR,ONLINE,FEDERACIÓN,PERSONALIZAR', `2) ${tag}: pestañas del inicio ${I.tabs.join()}`);
  ok(on && on.bg === AMARILLO && on.tt === 'uppercase', `1) ${tag}: la pestaña activa del inicio no es amarilla en mayúscula ${JSON.stringify(on)}`);
  const titulos = I.tiles.map(t => (t.t || '').trim().toUpperCase());
  ok(['PARTIDO RÁPIDO', 'MODO CARRERA', 'TORNEO', 'ONLINE', 'FEDERACIÓN', 'PRÓXIMO PARTIDO'].every(x => titulos.includes(x)) && I.tiles.length === 6, `2) ${tag}: los 6 mosaicos del inicio ${titulos.join()}`);
  ok(I.tiles.filter(t => t.art).length >= 5, `2) ${tag}: los mosaicos no tienen su imagen a la derecha`);
  ok(I.estado && I.estado.gemas && I.estado.nivel && I.estado.noti && I.estado.escudo && I.estado.derecha, `1) ${tag}: íconos de estado arriba a la derecha ${JSON.stringify(I.estado)}`);
  ok(I.logo && I.logo.x < 64 && I.logo.y < 40, `1) ${tag}: el logo no está arriba a la izquierda ${JSON.stringify(I.logo)}`);
  const cols = new Set(I.tiles.map(t => t.x)).size;
  if (tag === 'compu') ok(cols === 2, `2) compu: el inicio no es una grilla de 2 columnas (${cols})`);
  else { ok(cols === 1, `2) celular: los mosaicos no van en 1 columna (${cols})`); const c = I.tiles.find(t => t.sel); ok(c && I.tiles.every(t => c.h >= t.h), '2) celular: el mosaico principal no es el más alto') }
  for (const t of ['jugar', 'online', 'federacion', 'personalizar']) await cap(pg, vp, 'inicio-' + t, '#miH', `MCInicio.tab('${t}')`);
  await pg.evaluate(() => MCInicio.tab('inicio'));
  await cap(pg, vp, 'torneos', '#mcTor', 'MCTorneos.abrir()'); await pg.evaluate(() => { try { MCTorneos.cerrar() } catch (e) { document.getElementById('mcTor')?.remove() } });
  await cap(pg, vp, 'ligas-online', '#mcLig', `MCLigas.abrir('principal')`); await pg.evaluate(() => { try { MCLigas.cerrar() } catch (e) { document.getElementById('mcLig')?.remove() } });
  await cap(pg, vp, 'cuenta', '#mcCta', `MCCuenta.abrir('cuenta')`);
  await cap(pg, vp, 'ajustes', '#mcCta', `MCCuenta.abrir('ajustes')`); await pg.evaluate(() => { try { MCCuenta.cerrar() } catch (e) { document.getElementById('mcCta')?.remove() } });
  await cap(pg, vp, 'cargar-partida', '#saves', `go('saves')`);
  await cap(pg, vp, 'nueva-carrera', '#newcareer', `go('newcareer')`);

  /* ---- 3) CENTRAL ---- */
  await crear(pg); await jugar(pg, 3); await pg.evaluate(() => go('dashboard')); await pg.waitForTimeout(500);
  await cap(pg, vp, 'central', '#dashboard');
  const C = await pg.evaluate(() => {
    const h = document.getElementById('fxHub'); if (!h) return null; const vis = e => !!(e && e.getBoundingClientRect().height);
    const av = h.querySelector('.av'); const avc = av && getComputedStyle(av).backgroundColor;
    return { mail: vis(h.querySelector('.mail')) && /LEER/i.test(h.querySelector('.mail').textContent), avanzar: { bg: avc, dias: h.querySelectorAll('.av .dia').length, mes: (h.querySelector('.av .hd') || {}).textContent || '' },
      seguir: vis(h.querySelector('.ojo')), red: vis(h.querySelector('.red')), noticias: h.querySelectorAll('.not .it').length, tabla: h.querySelectorAll('.tab tr').length, yo: !!h.querySelector('.tab tr.yo'),
      nav: [...document.querySelectorAll('nav.nav [data-fx]')].filter(b => b.getBoundingClientRect().width).map(b => b.dataset.fx),
      help: [...document.querySelectorAll('#fxHelp button,#fxHelp a')].filter(b => b.getBoundingClientRect().width).map(b => b.textContent.trim()) };
  });
  const navOn = await activa(pg, 'nav.nav .fx-on');
  out.central = { ...C, navOn };
  ok(C && C.nav.join() === 'CENTRAL,PLANTEL,FICHAJES,OFICINA,TEMPORADA', `3) ${tag}: pestañas de la carrera ${C && C.nav.join()}`);
  ok(navOn && navOn.bg === AMARILLO, `3) ${tag}: la pestaña CENTRAL no está en amarillo ${JSON.stringify(navOn)}`);
  ok(C && C.mail, `3) ${tag}: falta la barra del último correo con LEER`);
  ok(C && C.avanzar.bg === AMARILLO && C.avanzar.dias >= 5 && /AVANZAR/i.test(C.avanzar.mes), `3) ${tag}: el panel AVANZAR ${JSON.stringify(C && C.avanzar)}`);
  ok(C && C.seguir && C.red && C.noticias >= 2 && C.tabla >= 3 && C.yo, `3) ${tag}: paneles de la central ${JSON.stringify(C)}`);
  ok(C && /Volver/.test(C.help.join()) && /Guardar/.test(C.help.join()) && /Bandeja/.test(C.help.join()), `1) ${tag}: barra de ayuda ${C && C.help.join()}`);
  /* las pestañas navegan como antes */
  const navega = await pg.evaluate(async () => { const r = {}; for (const [id, k] of [['squad', 'PLANTEL'], ['market', 'FICHAJES'], ['board', 'OFICINA'], ['dashboard', 'CENTRAL']]) { document.querySelector(`nav.nav [data-go="${id}"]`).click(); await new Promise(x => setTimeout(x, 250)); r[k] = document.body.dataset.page === id || document.getElementById(id).classList.contains('active') } return r });
  ok(Object.values(navega).every(Boolean), `+ ${tag}: las pestañas no navegan ${JSON.stringify(navega)}`);

  /* ---- 4) PLANTEL ---- */
  await pg.evaluate(() => go('squad')); await pg.waitForTimeout(500);
  const P = await pg.evaluate(() => { const q = document.getElementById('m12Q'); if (!q) return null; const cards = [...q.querySelectorAll('.fld .pcd')].filter(c => c.getBoundingClientRect().width);
    return { fx: q.classList.contains('fx-sq'), pitch: !!q.querySelector('.fx-pitch'), cartas: cards.length, media: cards.filter(c => /\d{2}/.test(c.textContent)).length, kits: q.querySelectorAll('.fld .fx-kit,.fld img').length, suplentes: q.querySelectorAll('.str .pcd,.str>*').length } });
  ok(P && P.fx && P.pitch && P.cartas >= 11 && P.media >= 11 && P.kits >= 11, `4) ${tag}: cancha del plantel ${JSON.stringify(P)}`);
  await cap(pg, vp, 'plantel', '#squad');
  await pg.evaluate(() => { const c = document.querySelector('#m12Q .fld .pcd'); c && c.click() }); await pg.waitForTimeout(400);
  const F = await pg.evaluate(() => { const s = document.querySelector('#m12Q .pnq.sel'); if (!s) return null; const r = s.getBoundingClientRect(); const t = s.textContent;
    return { ext: !!s.querySelector('.fx-ext'), datos: ['Posiciones', 'Potencial', 'Forma', 'Moral', 'físico', 'Edad', 'Pie', 'Perfil'].filter(x => new RegExp(x, 'i').test(t)), estrellas: !!s.querySelector('.fx-stars'), x: Math.round(r.left), y: Math.round(r.top), h: Math.round(r.height), hoja: document.body.classList.contains('fx-hoja') } });
  out.ficha = F;
  ok(F && F.ext && F.datos.length >= 7 && F.estrellas, `4) ${tag}: ficha del jugador elegido ${JSON.stringify(F)}`);
  if (tag === 'compu') ok(F && F.x > 640, '4) compu: la ficha no está en el panel derecho');
  else ok(F && F.hoja && F.y > 100, `4) celular: la ficha no sube como hoja desde abajo ${JSON.stringify(F)}`);
  await pg.screenshot({ path: `${DIR}${tag}-plantel-ficha.png` });
  await pg.evaluate(() => { const x = document.querySelector('#m12Q .fx-x'); x ? x.click() : document.body.classList.remove('fx-hoja') });

  /* ---- 5) PREVIA y ALINEACIONES ---- */
  await pg.evaluate(() => openMatch()); await pg.waitForTimeout(600);
  await cap(pg, vp, 'previa', '#fxPrev');
  const V = await pg.evaluate(() => { const p = document.getElementById('fxPrev'); if (!p) return null;
    const bts = [...p.querySelectorAll('.bts .cb')].map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent.trim().toUpperCase(), w: Math.round(r.width), bg: getComputedStyle(b.querySelector('i,span,div') || b).backgroundColor } });
    return { bar: [...p.querySelectorAll('.bar .t')].map(x => x.textContent.trim()), x: !!p.querySelector('.bar .x'), figuras: p.querySelectorAll('.fig').length, escudos: p.querySelectorAll('.vs .cr').length, v: (p.querySelector('.vs .v') || {}).textContent, bts } });
  out.previa = V;
  ok(V && V.bar.length === 2 && V.x && V.figuras === 2 && V.escudos === 2 && /V/.test(V.v || ''), `5) ${tag}: previa ${JSON.stringify(V)}`);
  const nb = V ? V.bts.map(b => b.t) : [];
  ok(nb.length === 5 && /CAMISETA/.test(nb[0]) && /ESTADIO/.test(nb[1]) && /A JUGAR/.test(nb[2]) && /PLAN DE JUEGO/.test(nb[3]) && /AJUSTES/.test(nb[4]), `5) ${tag}: botones de la previa ${nb.join()}`);
  ok(V && V.bts.length === 5 && V.bts[2].w > Math.max(V.bts[0].w, V.bts[1].w, V.bts[3].w, V.bts[4].w), `5) ${tag}: ¡A JUGAR! no es el botón más grande`);
  await pg.evaluate(() => FXP.vista('ali')); await pg.waitForTimeout(300);
  await cap(pg, vp, 'alineaciones', '#fxPrev');
  const A = await pg.evaluate(() => { const cols = [...document.querySelectorAll('#fxPrev .alis .col')]; return cols.map(c => ({ filas: c.querySelectorAll('.r').length, escudo: !!c.querySelector('.ch .badge-wrap,.ch img,.ch svg'), comp: !!(c.querySelector('.ch') || {}).textContent, colores: new Set([...c.querySelectorAll('.ps')].map(p => getComputedStyle(p).color)).size, bordes: new Set([...c.querySelectorAll('.ps')].map(p => getComputedStyle(p).borderLeftColor)).size })) });
  out.alineaciones = A;
  ok(A.length === 2 && A.every(c => c.filas === 11 && c.escudo && c.comp && c.colores >= 3), `5) ${tag}: alineaciones ${JSON.stringify(A)}`);
  /* la lógica: ¡A JUGAR! abre el mismo menú de partido de siempre */
  await pg.evaluate(() => FXP.vista('previa')); await pg.waitForTimeout(200);
  const J = await pg.evaluate(async () => { let llamado = false; const o = window.mcVerPartido; window.mcVerPartido = function () { llamado = true; return o.apply(this, arguments) }; document.querySelector('#fxPrev .bts .cb.jug').click(); await new Promise(r => setTimeout(r, 400)); window.mcVerPartido = o; return { llamado, sigue: !!document.getElementById('fxPrev') } });
  ok(J.llamado && !J.sigue, `+ ${tag}: ¡A JUGAR! no abre el menú del partido ${JSON.stringify(J)}`);
  await pg.screenshot({ path: `${DIR}${tag}-menu-partido.png` });
  await pg.evaluate(() => { try { closeModal() } catch (e) { } try { mcSimEnd(); match.finished = true; finishMatch() } catch (e) { } go('dashboard') }); await pg.waitForTimeout(400);

  /* ---- 6) NOTICIAS ---- */
  await pg.evaluate(() => go('news')); await pg.waitForTimeout(500);
  await cap(pg, vp, 'noticias', '#news');
  const N = await pg.evaluate(() => { const n = document.getElementById('news'); const p = n.querySelector('.ndPost'); const m = n.querySelector('.ndMast h1');
    return { fecha: m ? m.textContent.trim() : '', mayus: m ? getComputedStyle(m).textTransform : '', avanzar: !!n.querySelector('.ndAvz'), post: p ? { cuenta: !!p.querySelector('.ndCu'), hace: (p.querySelector('.ndHace') || {}).textContent || '', img: !!p.querySelector('.ndImg'), escudos: p.querySelectorAll('.ndEsc .badge-wrap,.ndEsc img,.ndImg .badge-wrap').length, red: [...p.querySelectorAll('.ndPf>span')].map(x => x.textContent.trim()), likes: p.querySelectorAll('.ndPf svg').length } : null } });
  out.noticias = N;
  ok(/^(LUNES|MARTES|MIÉRCOLES|JUEVES|VIERNES|SÁBADO|DOMINGO) \d{1,2} DE [A-ZÁÉÍÓÚ]+$/i.test(N.fecha) && N.avanzar, `6) ${tag}: fecha grande y Avanzar ${JSON.stringify(N)}`);
  ok(N.post && N.post.cuenta && /\d/.test(N.post.hace) && N.post.img && N.post.escudos >= 1 && N.post.likes >= 3 && N.post.red.filter(x => /\d/.test(x)).length >= 3, `6) ${tag}: posteo de red social ${JSON.stringify(N.post)}`);

  /* ---- 7) el resto ---- */
  for (const [n, id] of [['fichajes', 'market'], ['negociaciones', 'negos'], ['oficina', 'board'], ['ajustes-carrera', 'more'], ['temporada', 'league'], ['tacticas', 'tactics'], ['mundo', 'world'], ['jugadores', 'players']]) {
    await cap(pg, vp, n, '#' + id, `go('${id}')`);
    if (['fichajes', 'oficina', 'temporada'].includes(n)) { const a = await activa(pg, 'nav.nav .fx-on'); ok(a && a.bg === AMARILLO && a.txt === { fichajes: 'FICHAJES', oficina: 'OFICINA', temporada: 'TEMPORADA' }[n], `3) ${tag} · ${n}: pestaña activa ${JSON.stringify(a)}`) }
  }
  await ctx.close();
}

out.errores = errores;
ok(!errores.length, 'Errores de JS: ' + errores.slice(0, 5).join(' | '));
writeFileSync('tests/out/fifa.json', JSON.stringify({ fallas, ...out }, null, 1));
await browser.close();
console.log(fallas.length ? 'ESTADIO · FALLAS:\n- ' + fallas.join('\n- ') : 'ESTADIO · OK');
console.log(`inicio: ${out.inicio.tabs.join(' / ')} · ${out.inicio.tiles.length} mosaicos · central: AVANZAR ${out.central && out.central.avanzar.dias} días · previa: ${out.previa && out.previa.bts.map(b => b.t).join(' / ')}`);
console.log(`pantallas: ${Object.keys(out.pantallas).length} × 2 tamaños · capturas en ${DIR}`);
process.exit(fallas.length ? 1 : 0);
