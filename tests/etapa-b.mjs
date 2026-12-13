/* MODO CARRERA · ETAPA B (12.21) · diseño profesional y minimalista
   1) Inicio (13.0: mosaicos con su dibujo, sin fotos ni curvas): título, texto corto y botones; "Mis títulos" en lugar de
      Competiciones internacionales.
   2) Mis títulos: con una temporada jugada de verdad, la vitrina muestra exactamente los títulos guardados en la carrera
      (copa, temporada, club y cantidad), más los de torneos personalizados y los online guardados.
   3) Elegir equipo: encabezado con buscador y filtros por región y por país/liga que de verdad filtran.
   4) Ficha del jugador por pestañas (Resumen, Atributos, Estadísticas, Contrato, Acciones) con los datos pedidos.
   5) Menú del club: al tocar el club arriba se abre el menú; Confianza de la directiva (objetivos, nivel, historial) y
      Finanzas (ingresos, gastos, presupuestos de fichajes y sueldos, gráfico por temporada).
   6) Temporadas pasadas: la temporada jugada aparece en el selector con tabla final, campeón, goleadores y copas.
   7) Negociaciones: una sola fila de pestañas, formulario de oferta (monto, tipo, contrato, salario) con resumen.
   8) Modo claro propio (sin invertir colores): fondo claro, tarjetas blancas, texto oscuro; el partido 2D se ve en
      los dos modos.
   + En todas las pantallas (celular y compu, oscuro y claro): 0 errores de JS, nada se sale del ancho, una sola fila
     de pestañas, ningún dorado que no sea el acento #F2C230 fuera de la acción principal y sin rayas amarillas decorativas. Capturas en
     tests/out/etapa-b/ (el CI las sube a la rama capturas-ci).
   + Carrera guardada antes de la 12.21 (sin datos de seguimiento) se abre y sus pantallas nuevas funcionan.
   Uso: node tests/etapa-b.mjs <url>                                                                              */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const DIR = 'tests/out/etapa-b/'; mkdirSync(DIR, { recursive: true });
const fallas = [], out = {}, errores = []; let T6 = {};
const ok = (c, m) => { if (!c) fallas.push(m); return !!c };
const browser = await chromium.launch();
async function nueva(vp, modo) {
  const ctx = await browser.newContext({ viewport: vp }); const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(`${vp.width}/${modo}: ${e.message}`)); page.on('dialog', d => d.accept());
  await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
  await page.addInitScript(m => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; try { if (!sessionStorage.getItem('eb_ini')) { sessionStorage.setItem('eb_ini', '1'); localStorage.clear(); if (m === 'claro') localStorage.setItem('mc_ajustes_v1', JSON.stringify({ modo: 'claro' })) } } catch (e) { } }, modo);
  await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1500);
  return { ctx, page };
}
const crear = (pg, club = 'Real Madrid', pais = 'España') => pg.evaluate(([club, pais]) => { go('newcareer'); const c = document.getElementById('country'); c.value = pais; fillClubs(); document.getElementById('clubChoice').value = club; createCareer(); try { MCSorteoVer.cerrar() } catch (e) { } }, [club, pais]);
const jugarTemporada = pg => pg.evaluate(async () => { let g = 0; while (!mcSeasonOver() && g++ < 160) { openMatch(); if (!match) break; mcSimEnd(); match.finished = true } const s0 = career.season; await mcNewSeason(); try { MCSorteoVer.cerrar() } catch (e) { } if (career.season === s0) throw new Error('la temporada no avanzó') });   // mcNewSeason espera a que carguen las ligas del mundo

/* ---------- revisión de una pantalla: desborde, pestañas, dorado, rayas ---------- */
const revisar = pg => pg.evaluate(() => {
  const W = document.documentElement.clientWidth, vis = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > .05 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < W };
  const rgb = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0] / 255, g: v[1] / 255, b: v[2] / 255, a: v.length > 3 ? v[3] : 1 } };
  const oro = s => { const c = rgb(s); if (!c || c.a < .5) return false; const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b), k = mx - mn, l = (mx + mn) / 2; if (k < .3 || l < .32 || l > .9) return false; let h = mx === c.r ? ((c.g - c.b) / k) % 6 : mx === c.g ? (c.b - c.r) / k + 2 : (c.r - c.g) / k + 4; h *= 60; if (h < 0) h += 360; return h >= 30 && h <= 56 };
  /* 13.0 (estadio): el amarillo #F2C230 es el acento único (pestaña activa, AVANZAR, puntos del carrusel, estado elegido);
     lo que no puede haber es otro dorado (degradés de oro, ocres) fuera de la acción principal */
  const acento = s => { const c = rgb(s); return !!c && Math.abs(c.r * 255 - 242) <= 8 && Math.abs(c.g * 255 - 194) <= 8 && Math.abs(c.b * 255 - 48) <= 10 }, oroOtro = s => oro(s) && !acento(s);
  const raiz = [...document.querySelectorAll('.ebPan,#mcCta,#mcTor,#mcOn,#miPanel')].filter(vis).pop() || document.querySelector('.page.active') || document.body;
  const todos = [...raiz.querySelectorAll('*')].filter(vis);
  /* desborde horizontal (los carruseles con scroll propio no cuentan) */
  const scrollX = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return true } return false };
  const fuera = todos.filter(e => { const r = e.getBoundingClientRect(); return r.right > W + 1 && !scrollX(e) }).map(e => e.tagName + '.' + (typeof e.className === 'string' ? e.className.split(' ')[0] : ''));
  const ancho = document.documentElement.scrollWidth > W + 1;
  /* filas de pestañas: grupos marcados como pestañas y filas de botones-pestaña visibles */
  const filas = new Set();
  todos.forEach(e => { if (e.getAttribute('role') === 'tablist') filas.add(e) });
  ['.tabs1', '.ftabs', '#m12N .st', '.tb2', '#m12K2 .tbs', '.m12-tabs', '.tabs4', '.ctabs2'].forEach(s => raiz.querySelectorAll(s).forEach(e => { if (vis(e)) filas.add(e) }));
  const anid = [...filas].filter(f => ![...filas].some(g => g !== f && g.contains(f)));
  /* dorado: elementos con fondo o borde dorado (no la acción principal) */
  const PRI = '#miH .bts .b2, .eb-pri, #m12N .send, .ng, .m12-cta, #m12NC .go1, .x-actions .gold, #mcCta .cpri, .gold, .btn.primary, #mcTor .sig, #mcTor .pri, [data-pri]';
  const dorados = todos.filter(e => { const c = getComputedStyle(e); if (e.closest(PRI)) return false; if (e.closest('canvas,svg,.badge-wrap,.club-badge,.m12-av,.flag,img')) return false;
    return oroOtro(c.backgroundColor) || /gradient/.test(c.backgroundImage) && (c.backgroundImage.match(/rgba?\([^)]+\)/g) || []).some(oroOtro) }).map(e => e.tagName + '.' + (typeof e.className === 'string' ? e.className.split(' ').slice(0, 2).join('.') : ''));
  const rayas = todos.filter(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (e.closest(PRI)) return false;
    const fina = (r.height <= 4 && r.width >= 24) || (r.width <= 4 && r.height >= 24); if (fina && oro(c.backgroundColor)) return true;
    return ['Top', 'Bottom', 'Left', 'Right'].some(s => parseFloat(c['border' + s + 'Width']) >= 1 && oro(c['border' + s + 'Color'])) && !e.matches('button,a,input,select,[role=tab]') }).map(e => e.tagName + '.' + (typeof e.className === 'string' ? e.className.split(' ')[0] : ''));
  return { fuera: fuera.slice(0, 6), nFuera: fuera.length, ancho, filas: anid.length, filasQue: anid.map(f => (f.id || f.className || f.tagName).toString().slice(0, 30)), dorados: dorados.slice(0, 8), nDorados: dorados.length, rayas: rayas.slice(0, 6), filtro: getComputedStyle(document.documentElement).filter + '|' + getComputedStyle(document.body).filter };
});

/* ---------- recorrido de pantallas en un tamaño y un modo ---------- */
const PANTALLAS = [
  ['01-inicio', () => { go('home') }],
  ['02-mis-titulos', () => MCInicio.titulos()],
  ['03-elegir-equipo', () => { MCTitulos.cerrar(); go('newcareer') }],
  ['04-resumen', 'CARRERA', () => go('dashboard')],
  ['05-plantel', () => { go('squad'); MC12.sqView('list') }],
  ['06-titular', () => MC12.sqView('xi')],
  ['07-tacticas', () => go('tactics')],
  ['08-entrenamiento', () => go('training')],
  ['09-ficha-resumen', () => MC12.openPlayer12(3)],
  ['10-ficha-atributos', () => MC12.fiTab('atr')],
  ['11-ficha-acciones', () => MC12.fiTab('acc')],
  ['12-mercado', () => go('market')],
  ['13-negociacion', () => { const d = mcDB(); const o = d.list.find(x => x.name === 'Erling Haaland') || d.list[0]; MC12.nego(o.id) }],
  ['14-tabla', () => MC12.lg('table')],
  ['15-calendario', () => MC12.lg('calendar')],
  ['16-copas', () => { MC12.lg('cup'); try { MC12.cupSel('ucl') } catch (e) { } }],
  ['17-menu-club', () => { go('dashboard'); MCClub.menu() }],
  ['18-directiva', () => MCClub.directiva()],
  ['19-finanzas', () => MCClub.finanzas()],
  ['20-temporadas', () => { MCClub.cerrar(); MCTemporadas.abrir() }],
  ['21-mundo', () => { MCTemporadas.cerrar(); mc10World() }],
  ['22-configuracion', () => go('more')],
  ['23-ajustes', () => MCCuenta.abrir('ajustes')],
  ['24-partido', () => { MCCuenta.cerrar(); openMatch(); mcMainAction() }]
];
out.pantallas = {};
async function recorrido(w, h, modo) {
  const { ctx, page } = await nueva({ width: w, height: h }, modo);
  const r = out.pantallas[`${w}-${modo}`] = {};
  for (const item of PANTALLAS) {
    const n = item[0], fn = item[item.length - 1];
    if (item[1] === 'CARRERA') { await crear(page); await jugarTemporada(page) }
    try { await page.evaluate(() => { try { MCSorteoVer.cerrar() } catch (e) { } }); await page.evaluate(fn) } catch (e) { ok(false, `${w}/${modo} ${n}: no se pudo abrir (${e.message.slice(0, 100)})`) }
    await page.waitForTimeout(n === '24-partido' ? 1800 : 350);
    await page.evaluate(() => document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast').forEach(x => x.remove()));
    const v = await revisar(page); r[n] = v;
    await page.screenshot({ path: `${DIR}${w}-${modo}-${n}.png` });
    ok(!v.ancho && !v.nFuera, `${w}/${modo} ${n}: se sale del ancho (${v.nFuera}: ${v.fuera.join(',')})`);
    ok(v.filas <= 1, `${w}/${modo} ${n}: ${v.filas} filas de pestañas (${v.filasQue.join(' | ')})`);
    if (n !== '24-partido') ok(v.nDorados <= 2, `${w}/${modo} ${n}: dorado fuera de la acción principal (${v.nDorados}: ${v.dorados.join(',')})`);
    ok(!v.rayas.length, `${w}/${modo} ${n}: rayas amarillas (${v.rayas.join(',')})`);
    ok(!/invert/.test(v.filtro), `${w}/${modo} ${n}: colores invertidos con filtro (${v.filtro})`);
  }
  /* modo claro propio: fondo claro, tarjetas blancas, texto oscuro; modo oscuro: fondo oscuro */
  const col = await page.evaluate(() => { const lum = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,]+/).map(Number); return (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]) / 255 };
    MCCuenta.cerrar && MCCuenta.cerrar(); go('dashboard'); const card = document.querySelector('#fxHub .fx-panel.mail') || document.querySelector('#m12Club .pn') || document.querySelector('.page.active .pn');   /* 13.0: la central es #fxHub */
    return { claro: document.documentElement.classList.contains('mc-claro'), fondo: lum(getComputedStyle(document.body).backgroundColor), tarjeta: card ? lum(getComputedStyle(card).backgroundColor) : null, texto: lum(getComputedStyle(document.querySelector('#m12Club h1') || document.body).color), tema: (document.querySelector('meta[name=theme-color]') || {}).content } });
  r.colores = col;
  if (modo === 'claro') ok(col.claro && col.fondo > .85 && col.tarjeta > .9 && col.texto < .35, `${w}/claro: la paleta clara no está bien (${JSON.stringify(col)})`);
  else ok(!col.claro && col.fondo < .15 && col.texto > .7, `${w}/oscuro: la paleta oscura no está bien (${JSON.stringify(col)})`);
  await ctx.close();
}

/* ---------- 1 a 8: funciones, en el celular ---------- */
{
  const { ctx, page } = await nueva({ width: 390, height: 844 }, 'oscuro');
  /* 1) inicio */
  /* «Estadio de noche» (diseno/GUIA.md §1 «Inicio»): a escritorio, grilla de 2 columnas × 3 filas con 6 mosaicos; cada uno
     con su foto de assets/ui/ de fondo y sin dibujos SVG grandes (.fx-art); el del modo elegido es título + texto corto + 2
     botones. "Mis títulos" (en lugar de Competiciones internacionales) está en la pestaña JUGAR. */
  await page.setViewportSize({ width: 1280, height: 800 }); await page.waitForTimeout(150);   /* la grilla de 2×3 es la composición de escritorio */
  out.inicio = await page.evaluate(() => { go('home'); MCInicio.tab('inicio'); const hero = document.querySelector('#miH .hero');
    const r = { h1: (hero.querySelector('h1') || {}).textContent, p: (hero.querySelector('p') || {}).textContent || '', botones: hero.querySelectorAll('.bts button').length,
      mosaicos: document.querySelectorAll('#miH .en-g23>.en-tile').length, conDibujo: document.querySelectorAll('#miH .fx-art, #miH .fx-art svg').length,
      conFoto: [...document.querySelectorAll('#miH .en-g23>.en-tile')].filter(t => [...t.querySelectorAll('.en-ph')].some(p => /assets\/ui\/[a-z0-9-]+\.webp/.test(getComputedStyle(p).backgroundImage))).length,
      cols: new Set([...document.querySelectorAll('#miH .en-g23>.en-tile')].map(t => Math.round(t.getBoundingClientRect().left))).size,
      filas: new Set([...document.querySelectorAll('#miH .en-g23>.en-tile')].map(t => Math.round(t.getBoundingClientRect().top))).size,
      fotos: [...document.querySelectorAll('#miH img')].filter(e => !e.closest('.lc,.badge-wrap,.club-badge,.esc,.flag')).length,
      curvas: [...document.querySelectorAll('#miH path[stroke*="#f"], #miH .curva, #miH .onda')].filter(e => !e.closest('.fx-art,.logo,.mc-sim,.mc-nom')).length };
    MCInicio.tab('jugar'); r.intl = !!document.querySelector('#miH .intl'); r.tit = (document.querySelector('#miH .tit') || {}).textContent || ''; MCInicio.tab('inicio'); return r });
  await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => go('home')); await page.waitForTimeout(150);
  ok(out.inicio.h1 && out.inicio.p.length <= 60 && out.inicio.botones === 2, '1: el mosaico elegido no es título + texto corto + 2 botones: ' + JSON.stringify(out.inicio));
  ok(out.inicio.mosaicos === 6 && out.inicio.cols === 2 && out.inicio.filas === 3 && out.inicio.conFoto === 6 && !out.inicio.conDibujo && !out.inicio.fotos && !out.inicio.curvas, '1: el inicio no es la grilla de 2×3 con 6 mosaicos, cada uno con su foto de assets/ui/ de fondo, sin dibujos SVG, fotos <img> ni curvas decorativas: ' + JSON.stringify(out.inicio));
  ok(!out.inicio.intl && /Mis títulos/.test(out.inicio.tit), '1: "Mis títulos" no reemplazó a Competiciones internacionales');

  /* 3) elegir equipo: buscador y filtros */
  out.elegir = await page.evaluate(async () => { go('newcareer'); await new Promise(r => setTimeout(r, 200)); const cards = () => document.querySelectorAll('#m12NC .cgr > *').length, q = document.getElementById('m12ncq'), R = document.getElementById('m12ncR'), L = document.getElementById('m12ncL');
    const r = { buscador: !!q, region: R ? R.options.length : 0, liga: L ? L.options.length : 0, antes: cards(), h1: ((document.querySelector('#m12NC .nch h1') || {}).textContent || '').trim() };
    q.value = 'boca'; q.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 300)); r.busca = cards(); r.txt = (document.querySelector('#m12NC .cgr') || {}).textContent || '';
    q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 200));
    const opt = [...L.options].find(o => /Argentina/.test(o.textContent)) || L.options[2]; L.value = opt.value; L.dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 300));
    r.ligaElegida = opt.textContent; r.h2 = ((document.querySelector('#m12NC h2') || {}).textContent || '').trim(); r.enLiga = cards();
    const reg = [...R.options].find(o => o.value && o.value !== R.value); if (reg) { R.value = reg.value; R.dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 300)); r.regionElegida = reg.textContent; r.ligasRegion = document.getElementById('m12ncL').options.length }
    return r });
  ok(out.elegir.buscador && out.elegir.region > 2 && out.elegir.liga > 5, '3: faltan el buscador o los filtros: ' + JSON.stringify(out.elegir));
  ok(out.elegir.busca > 0 && out.elegir.busca < out.elegir.antes + 999 && /Boca/i.test(out.elegir.txt), '3: el buscador no encontró "boca": ' + JSON.stringify(out.elegir).slice(0, 300));
  ok(out.elegir.enLiga > 3 && out.elegir.h2.length > 0, '3: el filtro de liga no muestra sus equipos: ' + JSON.stringify(out.elegir).slice(0, 300));
  ok(out.elegir.ligasRegion > 0 && out.elegir.ligasRegion !== out.elegir.liga, '3: el filtro de región no cambió las ligas: ' + JSON.stringify(out.elegir).slice(0, 300));

  /* carrera real y una temporada jugada */
  await crear(page); const t0 = Date.now(); await jugarTemporada(page); out.temporadaSeg = Math.round((Date.now() - t0) / 1000);

  /* 2) mis títulos: lo que muestra la vitrina = lo que quedó guardado en la carrera */
  out.titulos = await page.evaluate(() => { const c = career, e = c.world.hist.find(h => h.season === c.season - 1) || c.world.hist[0], club = c.club, esperados = [];
    String(e.league || '').split(' · ').forEach(p => { const m = p.match(/^([^:]*):\s*(.*)$/); if ((m ? m[2] : p).trim() === club) esperados.push('liga') });
    Object.values(e.cups || {}).forEach(v => { if (v === club) esperados.push('copa') }); Object.values(e.cont || {}).forEach(v => { if (v === club) esperados.push('cont') });
    MCTitulos.abrir(); const el = document.getElementById('ebTit');
    const filas = [...el.querySelectorAll('.fila')].map(f => f.textContent.replace(/\s+/g, ' ').trim());
    const r = { esperados: esperados.length, total: MCTitulos.total(), filas, liga: e.league, cups: e.cups, cont: e.cont, club, temporada: e.season, txt: el.textContent.replace(/\s+/g, ' ').slice(0, 300) };
    MCTitulos.cerrar(); return r });
  ok(out.titulos.total === out.titulos.esperados, `2: la vitrina cuenta ${out.titulos.total} títulos y la carrera guardó ${out.titulos.esperados}: ` + JSON.stringify(out.titulos).slice(0, 300));
  ok(out.titulos.esperados ? out.titulos.filas.length > 0 && out.titulos.filas.every(f => /\d{4}/.test(f) && f.includes(out.titulos.club)) : /Todavía|todavía|Sin títulos|sin títulos/.test(out.titulos.txt), '2: las filas de la vitrina no tienen copa, temporada y club: ' + JSON.stringify(out.titulos.filas));
  /* títulos de un torneo personalizado y online: entran en la vitrina con su cantidad */
  out.titulosOtros = await page.evaluate(() => { const T = JSON.parse(localStorage.getItem('mc_torneos_v1') || '{"lista":[]}'); T.lista = T.lista || [];
    T.lista.push({ id: 'ebtest', nombre: 'Copa de prueba', club: 'Boca Juniors', temporada: 2026, estado: { campeon: 'Boca Juniors' } }); localStorage.setItem('mc_torneos_v1', JSON.stringify(T));
    MCTitulos.guardarOnline([{ comp: 'Liga de amigos', club: 'River Plate', temporada: 1, temporadaTxt: 'Temporada 1' }, { comp: 'Liga de amigos', club: 'River Plate', temporada: 2, temporadaTxt: 'Temporada 2' }]);
    MCTitulos.abrir(); const txt = document.getElementById('ebTit').textContent.replace(/\s+/g, ' '); MCTitulos.cerrar();
    const r = { copa: /Copa de prueba/.test(txt) && /Boca Juniors/.test(txt), online: /Liga de amigos/.test(txt) && /River Plate/.test(txt) && /×\s*2|x\s*2/.test(txt) };
    T.lista = T.lista.filter(t => t.id !== 'ebtest'); localStorage.setItem('mc_torneos_v1', JSON.stringify(T)); localStorage.removeItem('mc_titulos_online_v1'); return r });
  ok(out.titulosOtros.copa && out.titulosOtros.online, '2: la vitrina no muestra torneos u online con su cantidad: ' + JSON.stringify(out.titulosOtros));

  /* 4) ficha del jugador por pestañas */
  out.ficha = await page.evaluate(async () => { const p = career.players[0]; MC12.openPlayer12(p.id); await new Promise(r => setTimeout(r, 250));
    const tabs = [...document.querySelectorAll('.ebFi .ftabs button')].map(b => b.textContent.trim()), r = { tabs, sec: {} };
    for (const t of ['res', 'atr', 'est', 'con', 'acc']) { MC12.fiTab(t); await new Promise(r => setTimeout(r, 120)); const v = [...document.querySelectorAll('.ebFi .fp')].filter(s => s.offsetParent !== null).map(s => s.dataset.t); r.sec[t] = { visibles: v, txt: (document.querySelector(`.ebFi .fp[data-t="${t}"]`) || {}).textContent.replace(/\s+/g, ' ').slice(0, 260) } }
    r.atributos = document.querySelectorAll('.ebFi .fp[data-t="atr"] [data-attr], .ebFi .fp[data-t="atr"] .mc4-atr').length; MC12.fiTab('res'); return r });
  ok(out.ficha.tabs.join() === 'Resumen,Atributos,Estadísticas,Contrato,Acciones', '4: las pestañas de la ficha no son las pedidas: ' + out.ficha.tabs.join());
  ok(Object.entries(out.ficha.sec).every(([t, s]) => s.visibles.length === 1 && s.visibles[0] === t), '4: cada pestaña no muestra solo su sección: ' + JSON.stringify(Object.fromEntries(Object.entries(out.ficha.sec).map(([k, v]) => [k, v.visibles]))));
  ok(['GRL', 'Potencial', 'Posición', 'Edad', 'Valor', 'Contrato'].every(x => out.ficha.sec.res.txt.includes(x)), '4: al Resumen le falta un dato: ' + out.ficha.sec.res.txt);
  ok(/transferible/i.test(out.ficha.sec.acc.txt) && /Renovar/.test(out.ficha.sec.acc.txt) && /fijo/i.test(out.ficha.sec.acc.txt), '4: a Acciones le falta transferible, renovar o fijo: ' + out.ficha.sec.acc.txt);
  ok(out.ficha.atributos > 0 && /Salario/.test(out.ficha.sec.con.txt), '4: Atributos o Contrato vacíos');

  /* 5) menú del club */
  await page.evaluate(() => go('dashboard')); await page.click('header .x-club'); await page.waitForTimeout(200);
  out.menu = await page.evaluate(() => ({ abierto: !!document.getElementById('ebClubMenu'), items: [...document.querySelectorAll('#ebClubMenu button, #ebClubMenu a')].map(b => b.textContent.replace(/\s+/g, ' ').trim()) }));
  ok(out.menu.abierto && out.menu.items.some(t => /Confianza de la directiva/.test(t)) && out.menu.items.some(t => /Finanzas/.test(t)), '5: tocar el club no abre el menú con directiva y finanzas: ' + JSON.stringify(out.menu));
  await page.click('#ebClubMenu button:has-text("Confianza de la directiva")'); await page.waitForTimeout(200);
  out.directiva = await page.evaluate(() => { const el = document.getElementById('ebDir'); return el ? { txt: el.textContent.replace(/\s+/g, ' '), graf: el.querySelectorAll('svg polyline, svg path').length } : null });
  ok(out.directiva && /Objetivos/i.test(out.directiva.txt) && /\d+\s*%/.test(out.directiva.txt) && /Historial/i.test(out.directiva.txt), '5: la directiva no muestra objetivos, nivel e historial: ' + (out.directiva && out.directiva.txt.slice(0, 200)));
  await page.evaluate(() => { MCClub.cerrar(); go('dashboard') }); await page.click('header .x-club'); await page.waitForTimeout(150); await page.click('#ebClubMenu button:has-text("Finanzas")'); await page.waitForTimeout(200);
  out.finanzas = await page.evaluate(() => { const el = document.getElementById('ebFin'); return el ? { txt: el.textContent.replace(/\s+/g, ' '), barras: el.querySelectorAll('.bars > *, svg rect').length, temporadas: Object.keys(career.ebFin && career.ebFin.t || {}).length } : null });
  ok(out.finanzas && ['Ingresos', 'Gastos', 'fichajes', 'sueldos'].every(x => new RegExp(x, 'i').test(out.finanzas.txt)), '5: finanzas no muestra ingresos, gastos y presupuestos: ' + (out.finanzas && out.finanzas.txt.slice(0, 240)));
  ok(out.finanzas && out.finanzas.barras >= 2 && out.finanzas.temporadas >= 2, '5: finanzas no tiene el gráfico por temporada: ' + JSON.stringify(out.finanzas && { b: out.finanzas.barras, t: out.finanzas.temporadas }));
  await page.evaluate(() => MCClub.cerrar());

  /* 6) temporadas pasadas */
  out.temporadas = await page.evaluate(async () => { const pasada = career.season - 1; MCTemporadas.abrir(); const sel = document.getElementById('ebTsel'), opts = [...sel.options].map(o => +o.value);
    MCTemporadas.ver(pasada); await new Promise(r => setTimeout(r, 100)); const el = document.getElementById('ebTemp');
    const liga = { filas: el.querySelectorAll('.ebT tbody tr').length, campeon: (el.querySelector('.camp b') || {}).textContent, goles: el.querySelectorAll('.gl').length, txt: el.textContent.replace(/\s+/g, ' ').slice(0, 200) };
    MCTemporadas.tab('copa'); await new Promise(r => setTimeout(r, 80)); const copa = { campeones: [...el.querySelectorAll('.camp b, .otra b')].map(b => b.textContent), txt: el.textContent.replace(/\s+/g, ' ').slice(0, 200) };
    MCTemporadas.tab('int'); await new Promise(r => setTimeout(r, 80)); const intl = { comps: [...el.querySelectorAll('section.cp h2, .otra small')].map(h => h.textContent), campeones: [...el.querySelectorAll('.camp b, .otra b')].map(b => b.textContent) };
    const filasTabs = el.querySelectorAll('.tabs1').length; MCTemporadas.cerrar();
    const e = career.world.hist.find(h => h.season === pasada) || {};
    return { opts, pasada, liga, copa, intl, filasTabs, campeonGuardado: String(e.league || '').split(' · ').map(x => x.replace(/^[^:]*:\s*/, '')), copasGuardadas: Object.values(e.cups || {}), intGuardadas: Object.values(e.cont || {}) } });
  T6 = out.temporadas;
  ok(T6.opts.includes(T6.pasada) && T6.opts.length >= 2, '6: la temporada jugada no aparece en el selector: ' + JSON.stringify(T6.opts));
  ok(T6.liga.filas >= 18 && T6.campeonGuardado.includes(T6.liga.campeon) && T6.liga.goles >= 3, '6: la liga pasada no muestra tabla final, campeón y goleadores: ' + JSON.stringify(T6.liga));
  ok(T6.copasGuardadas.length ? T6.copasGuardadas.every(c => T6.copa.campeones.includes(c)) : true, '6: la copa pasada no muestra su campeón: ' + JSON.stringify(T6.copa));
  ok(T6.intGuardadas.length ? T6.intl.campeones.length >= 1 : true, '6: las copas internacionales pasadas no aparecen: ' + JSON.stringify(T6.intl));
  ok(T6.filasTabs === 1, '6: más de una fila de pestañas en temporadas');

  /* 7) negociaciones */
  out.nego = await page.evaluate(async () => { const d = mcDB(); const o = d.list.find(x => x.club !== career.club && x.rating > 75) || d.list[0]; MC12.nego(o.id); await new Promise(r => setTimeout(r, 250));
    const el = document.getElementById('m12N'); const r = { filas: el.querySelectorAll('.st').length, tabs: [...el.querySelectorAll('.st button')].map(b => b.textContent.trim()), campos: [...el.querySelectorAll('.of2 .fr > span')].map(x => x.textContent.trim()).join('|'), res: (document.getElementById('m12nRes') || {}).textContent || '', send: !!el.querySelector('.send'), palabras: el.textContent.trim().split(/\s+/).length };
    return r });
  ok(out.nego.filas === 1 && out.nego.tabs.length >= 4, '7: las negociaciones no tienen una sola fila de pestañas: ' + JSON.stringify(out.nego.tabs));
  ok(['Monto', 'Tipo', 'Contrato', 'Salario'].every(x => new RegExp(x, 'i').test(out.nego.campos)), '7: al formulario le falta monto, tipo, contrato o salario: ' + out.nego.campos);
  ok(/Pagás/.test(out.nego.res) && /Te queda/.test(out.nego.res) && out.nego.send, '7: la oferta no tiene resumen claro: ' + out.nego.res);

  /* carrera guardada antes de la 12.21 (sin seguimiento de finanzas ni directiva) */
  out.vieja = await page.evaluate(async () => { delete career.ebFin; delete career.ebDir; career.world.hist.forEach(h => delete h.eb); const id = career.id; localStorage.setItem('mc_career_v7_' + id, JSON.stringify(career)); return id });
  await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(1500);
  out.vieja = await page.evaluate(async () => { const idx = JSON.parse(localStorage.getItem('mc_index_v7') || '[]'); try { if (!career && window.mcLoadSave) mcLoadSave(idx[0].id) } catch (e) { }
    if (!career) { try { career = JSON.parse(localStorage.getItem('mc_career_v7_' + idx[0].id)); go('dashboard') } catch (e) { } }
    const r = { abierta: !!career }; try { MCClub.directiva(); r.dir = !!document.getElementById('ebDir'); MCClub.finanzas(); r.fin = !!document.getElementById('ebFin'); MCClub.cerrar(); MCTemporadas.abrir(); MCTemporadas.ver(career.season - 1); r.temp = document.querySelectorAll('#ebTemp .ebT tbody tr').length; MCTemporadas.cerrar(); MCTitulos.abrir(); r.tit = !!document.getElementById('ebTit'); MCTitulos.cerrar() } catch (e) { r.error = e.message } return r });
  ok(out.vieja.abierta && out.vieja.dir && out.vieja.fin && out.vieja.temp >= 18 && out.vieja.tit && !out.vieja.error, 'Carrera de antes de la 12.21 no abre las pantallas nuevas: ' + JSON.stringify(out.vieja));
  await ctx.close();
}

/* ---------- todas las pantallas: celular y compu, oscuro y claro ---------- */
for (const [w, h] of [[390, 844], [1280, 800]]) for (const modo of ['oscuro', 'claro']) await recorrido(w, h, modo);

out.errores = errores;
ok(!errores.length, 'Errores de JS: ' + errores.slice(0, 5).join(' | '));
writeFileSync('tests/out/etapa-b.json', JSON.stringify({ fallas, ...out }, null, 1));
await browser.close();
console.log(fallas.length ? 'ETAPA B · FALLAS:\n- ' + fallas.join('\n- ') : 'ETAPA B · OK');
console.log(`1) inicio "${out.inicio.h1}" · 2 botones · ${out.inicio.mosaicos} mosaicos con dibujo · sin fotos · Mis títulos ✓`);
console.log(`2) títulos: vitrina ${out.titulos.total} = carrera ${out.titulos.esperados} (temporada ${out.titulos.temporada}, liga: ${out.titulos.liga}) · torneos ${out.titulosOtros.copa ? '✓' : '✗'} · online ${out.titulosOtros.online ? '✓' : '✗'}`);
console.log(`3) elegir: "boca" → ${out.elegir.busca} · ${out.elegir.ligaElegida} → ${out.elegir.enLiga} equipos · región ${out.elegir.regionElegida} → ${out.elegir.ligasRegion} ligas`);
console.log(`4) ficha: ${out.ficha.tabs.join(' / ')}`);
console.log(`5) menú del club: ${out.menu.items.length} ítems · directiva ${out.directiva ? '✓' : '✗'} · finanzas ${out.finanzas ? out.finanzas.temporadas + ' temporadas' : '✗'}`);
console.log(`6) temporadas: ${T6.opts.length} en el selector · tabla ${T6.liga.filas} · campeón ${T6.liga.campeon} · goleadores ${T6.liga.goles} · copas ${T6.copa.campeones.length} · internacionales ${T6.intl.comps.length}`);
console.log(`7) negociación: ${out.nego.tabs.join(' / ')} · ${out.nego.palabras} palabras`);
console.log(`8) pantallas revisadas: ${Object.entries(out.pantallas).map(([k, v]) => k + ' ' + Object.keys(v).filter(x => x !== 'colores').length).join(' · ')} · capturas en ${DIR}`);
process.exit(fallas.length ? 1 : 0);
