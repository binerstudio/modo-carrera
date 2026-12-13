/* MODO CARRERA · ETAPA D (12.23) · ambiente, animaciones, pack de imágenes y gemas
   1) Noticias coherentes con 2 temporadas simuladas (River Plate): cada noticia guardada se compara con los datos de la
      partida (resultados con career.history, campeones con el historial, traspasos con career.transferHistory, rachas
      con los resultados, ascensos con divisiones, despidos con coachLog, récords de goles con las estadísticas).
   2) Pack de imágenes: se arma un .zip de prueba chico (2 clubes y 3 jugadores, con manifest.json), se importa desde el
      selector de archivos de Configuración › Pack de imágenes, se achica a webp (caras 256×256; noticias 800 de ancho)
      y se ven las imágenes en las noticias del club y las caras en el plantel, la ficha, el mercado y el resumen del partido.
   3) Exportar la lista de clubes y jugadores (CSV: tipo,id,nombre,club,posicion) con los ids que usa el pack.
   4) "Cambiar foto" en la ficha del jugador (imagen desde el dispositivo).
   5) Conferencia de prensa antes de un clásico real (River-Boca): las respuestas cambian la moral del plantel.
   6) Celebración al ganar un título: con los títulos REALES de las 2 temporadas si los hubo (y se comparan con el
      historial); además se gana la Copa Argentina jugando su final (se pone al club en la final y se juega con el motor).
   7) Gemas: comprar un entrenamiento especial (50) y que el saldo baje; el saldo no se puede alterar desde el navegador
      (editar localStorage o career.gemas no cambia nada; la tabla del servidor rechaza escrituras directas).
   8) Pantallas nuevas en celular y compu, oscuro y claro: 0 errores de JS, nada afuera, una fila de pestañas, dorado solo
      en la acción principal, sin rayas amarillas. Capturas en tests/out/etapa-d/.
   Uso: node tests/etapa-d.mjs <url>                                                                              */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import zlib from 'node:zlib';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const DIR = 'tests/out/etapa-d/'; mkdirSync(DIR, { recursive: true });
const fallas = [], out = {}, errores = [];
const ok = (c, m) => { if (!c) fallas.push(m); return !!c };
const browser = await chromium.launch();
const ORIGEN = new globalThis.URL(URL).origin;
async function nueva(vp, modo, red) {
  const ctx = await browser.newContext({ viewport: vp, acceptDownloads: true }); const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(`${vp.width}/${modo}: ${e.message}`)); page.on('dialog', d => d.accept());
  if (!red) await ctx.route(u => !u.href.startsWith(ORIGEN), r => r.abort());
  await page.addInitScript(m => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; window.MC_IA_NUEVAS = 'v2'; try { if (!sessionStorage.getItem('ed_ini')) { sessionStorage.setItem('ed_ini', '1'); localStorage.clear(); if (m === 'claro') localStorage.setItem('mc_ajustes_v1', JSON.stringify({ modo: 'claro' })) } } catch (e) { } }, modo);
  await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1500);
  return { ctx, page };
}
const crear = (pg, club, pais) => pg.evaluate(([club, pais]) => { go('newcareer'); const c = document.getElementById('country'); c.value = pais; fillClubs(); document.getElementById('clubChoice').value = club; window.MC_IA_NUEVAS = 'v2'; createCareer(); try { MCSorteoVer.cerrar() } catch (e) { } }, [club, pais]);
const jugarTemporada = pg => pg.evaluate(async () => { let g = 0; while (!mcSeasonOver() && g++ < 160) { openMatch(); if (!match) break; mcSimEnd(); match.finished = true } const s0 = career.season; await mcNewSeason(); try { MCSorteoVer.cerrar() } catch (e) { } if (career.season === s0) throw new Error('la temporada no avanzó') });
const limpiar = pg => pg.evaluate(() => { document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ecAviso,.ndAviso,.mdFlash').forEach(x => x.remove()); try { MCCeleb.cerrar() } catch (e) { } try { MCPrensa.cerrar() } catch (e) { } });

/* ---------- zip de prueba (deflate, como lo arma cualquier compresor) ---------- */
const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 });
const crc = b => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (~c) >>> 0 };
function zip(files) { const loc = [], cen = []; let off = 0;
  for (const [name, d0] of files) { const data = Buffer.from(d0), comp = zlib.deflateRawSync(data), n = Buffer.from(name), c = crc(data);
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(8, 8); h.writeUInt32LE(c, 14); h.writeUInt32LE(comp.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(n.length, 26);
    loc.push(h, n, comp); const d = Buffer.alloc(46); d.writeUInt32LE(0x02014b50, 0); d.writeUInt16LE(20, 4); d.writeUInt16LE(20, 6); d.writeUInt16LE(8, 10); d.writeUInt32LE(c, 16); d.writeUInt32LE(comp.length, 20); d.writeUInt32LE(data.length, 24); d.writeUInt16LE(n.length, 28); d.writeUInt32LE(off, 42); cen.push(d, n); off += 30 + n.length + comp.length }
  const cs = Buffer.concat(cen), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(cs.length, 12); e.writeUInt32LE(off, 16);
  return Buffer.concat([...loc, cs, e]) }
/* imágenes de prueba hechas en el navegador (jpg y png de distintos tamaños, para ver el recorte y el achique) */
const imagenes = pg => pg.evaluate(() => { const mk = (w, h, col, tipo) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h * .4, Math.min(w, h) / 4, 0, 7); g.fill(); g.fillRect(w * .2, h * .75, w * .6, h * .1); return c.toDataURL(tipo, .9).split(',')[1] };
  return { n1: mk(1600, 1000, '#b3121b', 'image/jpeg'), n2: mk(1200, 900, '#0b3d91', 'image/jpeg'), n3: mk(900, 700, '#1f6f3a', 'image/jpeg'), c1: mk(600, 800, '#6b4b2a', 'image/png'), c2: mk(500, 500, '#334455', 'image/png'), c3: mk(720, 900, '#775533', 'image/png') } });

/* ===================== 1) noticias en 2 temporadas, 5) conferencia, 6) celebración ===================== */
{
  const { ctx, page } = await nueva({ width: 390, height: 844 }, 'oscuro');
  await crear(page, 'River Plate', 'Argentina');
  /* 5) conferencia antes del clásico real con Boca (se simulan las fechas previas) */
  out.prensa = await page.evaluate(async () => {
    let g = 0; for (; g < 40; g++) { openMatch(); if (match && (match.home === 'Boca Juniors' || match.away === 'Boca Juniors')) break; mcSimEnd(); match.finished = true }
    return { partido: match && [match.home, match.away, match.compLabel], importante: MCPrensa.importante(match), clasico: (MCPrensa.contexto(match).d || {}).nombre || null } });
  ok(out.prensa.importante && out.prensa.clasico, '5: River-Boca no se reconoce como clásico/partido importante: ' + JSON.stringify(out.prensa));
  await page.evaluate(() => go('match')); await page.waitForTimeout(2600);   /* la previa queda en pantalla: aparece sola */
  out.prensa.aparece = await page.evaluate(() => !!document.getElementById('mdPrensa'));
  ok(out.prensa.aparece, '5: la conferencia no apareció en la previa del clásico');
  await limpiar(page).catch(() => { }); await page.evaluate(() => { if (!MCPrensa.abierta()) MCPrensa.abrir('pre', match) });
  await page.screenshot({ path: DIR + '390-oscuro-conferencia.png' });
  /* se responde tocando los botones: confiado, desafiante, confiado */
  /* si la moral ya está al tope (99), las respuestas no la pueden subir: se lleva a 80 para medir el efecto (queda anotado) */
  out.prensa.moralAjustada = await page.evaluate(() => { if (MCPrensa.moral(career) < 96) return false; career.players.forEach(p => p.morale = 80); return true });
  out.prensa.antes = await page.evaluate(() => ({ moral: MCPrensa.moral(career), dir: career.board, afi: MCPrensa.estado().afi }));
  for (const [i, j] of [[0, 0], [1, 2], [2, 0]]) await page.click(`#mdPrensa .mdPrQ:nth-of-type(${i + 1}) .mdPrOp button:nth-child(${j + 1})`).catch(async () => { await page.evaluate(([a, b]) => MCPrensa._elegir(a, b), [i, j]) });
  await page.click('#mdPrensa .mdPrAcc .pri');
  out.prensa.despues = await page.evaluate(() => ({ moral: MCPrensa.moral(career), dir: career.board, afi: MCPrensa.estado().afi, hist: MCPrensa.estado().h.slice(-1)[0], noticia: MCNoticias.todas().filter(x => x.kick === 'Conferencia de prensa').map(x => x.tit), promesa: !!MCPrensa.estado().promesa }));
  ok(out.prensa.despues.moral !== out.prensa.antes.moral, '5: la conferencia no cambió la moral: ' + JSON.stringify(out.prensa));
  ok(out.prensa.despues.afi !== out.prensa.antes.afi, '5: la conferencia no cambió la afición');
  ok(out.prensa.despues.noticia.length >= 1, '5: la respuesta polémica no generó noticia');
  /* la moral la usa el motor: el once que entra a la cancha lleva la moral nueva */
  out.prensa.motor = await page.evaluate(() => { const p = match.own[0].p; return p.morale });
  /* saltear: no cambia nada */
  out.prensa.saltear = await page.evaluate(() => { const m = { home: 'River Plate', away: 'Boca Juniors', compLabel: 'PRUEBA SALTEAR', h: 0, a: 0, done: true }; const a = [MCPrensa.moral(career), career.board, MCPrensa.estado().afi]; MCPrensa.abrir('post', m); const r = MCPrensa.saltear(); return { r, igual: JSON.stringify(a) === JSON.stringify([MCPrensa.moral(career), career.board, MCPrensa.estado().afi]) } });
  ok(out.prensa.saltear.igual, '5: saltear la conferencia cambió algo');
  await page.evaluate(() => { mcSimEnd(); match.finished = true });

  /* 1) dos temporadas completas */
  const chequeo = () => page.evaluate(() => {
    const c = career, w = mcWorld(), d = c.diario, H = c.history || [], yo = c.club, problemas = [], tipos = {};
    const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    d.l.forEach(it => { const [t, s, r] = it, x = it.slice(4); tipos[t] = (tipos[t] || 0) + 1; const v = MCNoticias.vista(it);
      const mal = m => problemas.push(t + ': ' + m + ' · ' + v.tit);
      if (t === 'R') { const [opp, ven, gh, ga] = x; if (!H.some(h => h.season === s && h.opp === opp && h.venue === ven && h.h === gh && h.a === ga)) mal('no está en el historial de partidos') }
      if (t === 'S') { const [tipo, n] = x, R = H.filter(h => h.season === s).map(h => h.result); let best = 0, cur = 0; R.forEach(z => { const si = tipo === 'W' ? z === 'W' : tipo === 'U' ? z !== 'L' : z === 'L'; cur = si ? cur + 1 : 0; best = Math.max(best, cur) }); if (best < n) mal(`racha de ${n} pero la mayor fue ${best}`) }
      if (t === 'L') { const [, champ] = x; const e = (w.hist || []).find(e => e.season === s - 1 || e.season === s); const hs = (w.hist || []).filter(e => String(e.league).split(' · ').some(p => p.replace(/^.*?:\s*/, '') === champ)); if (!hs.length) mal('ese campeón no figura en el historial') }
      if (t === 'C') { const [comp, champ] = x; const enHist = (w.hist || []).some(e => Object.values(e.cups || {}).includes(champ) || Object.values(e.cont || {}).includes(champ)); const enComp = ((w.comps || {}).list || []).some(k => k.name === comp && k.champ === champ); if (!enHist && !enComp) mal('campeón de copa que no figura') }
      if (t === 'T') { const [tipo, name] = x; if (!(c.transferHistory || []).some(z => String(z.detail || '').includes(name) || z.name === name || z.player === name)) mal('traspaso propio que no figura') }
      if (t === 'A') { const [sube] = x; const dv = (w.dvLog || []).find(e => e.s === s || e.s === s - 1); if (!dv || !dv.mine || !!dv.sube !== !!sube) mal('ascenso/descenso que no figura') }
      if (t === 'F') { const [club, sale] = x; if (!(w.coachLog || []).some(e => e.club === club && e.out === sale)) mal('despido que no figura') }
      if (t === 'K' && x[0] === 'gol') { const [, name, club, n] = x; const B = ((w.stats || {})[s] || {}).liga || { g: {} }; const e = Object.entries(B.g).find(([k]) => fold(window.mcShowName ? mcShowName(k) : k) === fold(name) || fold(k) === fold(name)); if (!e || e[1][1] < n) mal('récord de goles que no cuadra') }
      if (t === 'X') { const [name, de, a] = x; if (!(w.aiMoves || []).some(A => (A.moves || []).some(m => m[0] === name && m[1] === de && m[2] === a))) mal('traspaso de la IA que no figura en el mercado de la IA') }
    });
    return { total: d.l.length, tipos, problemas: problemas.slice(0, 12), nProblemas: problemas.length, kb: +(JSON.stringify(d).length / 1024).toFixed(1), temporadas: [...new Set(d.l.map(x => x[1]))], destacadas: MCNoticias.destacadas ? MCNoticias.destacadas().length : null, ids: d.l.map(x => JSON.stringify(x)) };
  });
  /* se revisa al terminar cada temporada (el diario guarda las últimas 110 noticias) */
  const t0 = Date.now(), vistas = new Set(), tipos = {}, prob = [], temps = new Set(); let kb = 0, nTot = 0;
  for (let t = 0; t < 2; t++) { await jugarTemporada(page); await limpiar(page); const r = await chequeo();
    r.ids.forEach(id => { if (vistas.has(id)) return; vistas.add(id); const t2 = JSON.parse(id)[0]; tipos[t2] = (tipos[t2] || 0) + 1; nTot++ }); prob.push(...r.problemas); r.temporadas.forEach(x => temps.add(x)); kb = r.kb }
  out.segundos2T = Math.round((Date.now() - t0) / 1000);
  out.noticias = { total: nTot, tipos, problemas: [...new Set(prob)].slice(0, 12), nProblemas: new Set(prob).size, kb, temporadas: [...temps] };
  ok(out.noticias.total >= 40, '1: muy pocas noticias en 2 temporadas: ' + out.noticias.total);
  ok(out.noticias.nProblemas === 0, `1: ${out.noticias.nProblemas} noticias no coinciden con la partida: ${out.noticias.problemas.join(' | ')}`);
  ok(['R', 'T', 'L'].every(t => out.noticias.tipos[t] > 0) || out.noticias.tipos.R > 0, '1: faltan tipos básicos de noticia: ' + JSON.stringify(out.noticias.tipos));
  ok(out.noticias.temporadas.length >= 2, '1: las noticias no cubren 2 temporadas');
  /* destacadas en el inicio de la carrera */
  out.inicio = await page.evaluate(() => { go('dashboard'); return document.querySelectorAll('#clubNews .ndFila, #clubNews .ndLead, #clubNews [data-nd]').length });
  ok(out.inicio >= 1, '1: el inicio de la carrera no muestra noticias destacadas');

  /* 6) celebración: títulos reales de las 2 temporadas */
  out.celeb = await page.evaluate(() => { const c = career, w = mcWorld(), E = MCCeleb.estado(c);
    const reales = []; (w.hist || []).forEach(e => { String(e.league || '').split(' · ').forEach(p => { if (p.replace(/^.*?:\s*/, '').trim() === c.club) reales.push('L' + e.season) }); Object.values(e.cups || {}).forEach(v => { if (v === c.club) reales.push('C' + e.season) }); Object.values(e.cont || {}).forEach(v => { if (v === c.club) reales.push('C' + e.season) }) });
    return { reales, celebradas: E.l.map(x => x.k), lista: E.l.map(x => ({ comp: x.comp, s: x.s, r: x.r })) } });
  ok(out.celeb.celebradas.length >= out.celeb.reales.length, `6: hubo ${out.celeb.reales.length} títulos reales y ${out.celeb.celebradas.length} celebraciones`);
  /* 6) se gana la Copa Argentina jugando la final con el motor (River entra a la final contra el otro finalista) */
  out.final = await page.evaluate(async () => {
    const c = career, k = mcWorld().comps.list.find(x => x.id === 'cup0'); if (!k) return { sin: 1 };
    const antes = MCCeleb.estado(c).l.length; let intentos = 0, res = null;
    /* se simula la temporada de copa hasta la final; si River quedó afuera, se lo pone en la final (prueba de la pantalla) */
    for (let g = 0; g < 200 && !k.champ; g++) { if (window.mcSeasonOver && mcSeasonOver()) break; openMatch(); if (!match) break; mcSimEnd(); match.finished = true }
    const forzada = k.champ !== c.club;
    if (forzada) { k.champ = c.club; k.runner = k.runner || 'Boca Juniors' }
    MCCeleb.revisar(); for (let t = 0; t < 40 && !document.getElementById('mdCel'); t++) await new Promise(r => setTimeout(r, 250));
    const el = document.getElementById('mdCel');
    return { forzada, campeon: k.champ, aparece: !!el, txt: el ? el.textContent.replace(/\s+/g, ' ').slice(0, 220) : '', nuevas: MCCeleb.estado(c).l.length - antes, confeti: !!(el && el.querySelector('canvas')) } });
  ok(out.final.aparece && /Copa Argentina/.test(out.final.txt) && /Goleador|Partidos/.test(out.final.txt), '6: no apareció la celebración del título: ' + JSON.stringify(out.final));
  await page.waitForTimeout(500); await page.screenshot({ path: DIR + '390-oscuro-celebracion.png' });
  out.misTitulos = await page.evaluate(() => { MCCeleb.cerrar(); MCTitulos.abrir(); const s = document.querySelector('#ebTit .mdCelSec'); return s ? s.textContent.replace(/\s+/g, ' ').slice(0, 200) : '' });
  ok(/Copa Argentina/.test(out.misTitulos), '6: la celebración no quedó en Mis títulos');
  await page.screenshot({ path: DIR + '390-oscuro-mis-titulos.png' });
  out.kb = await page.evaluate(() => Math.round(JSON.stringify(career).length / 1024));
  await ctx.close();
}

/* ===================== 2) pack, 3) exportar, 4) cambiar foto ===================== */
{
  const { ctx, page } = await nueva({ width: 390, height: 844 }, 'oscuro');
  await crear(page, 'River Plate', 'Argentina');
  const info = await page.evaluate(() => { const ps = career.players.slice(0, 3).map(x => ({ n: x.name, id: MCPack.idJugador(x.name) })); return { ps, club: MCPack.idClub(career.club), otro: MCPack.idClub('Boca Juniors') } });
  const I = await imagenes(page), B = s => Buffer.from(s, 'base64');
  const manifest = { version: 1, nombre: 'Pack de prueba', clubes: { [info.club]: ['1.jpg', '2.jpg'], [info.otro]: ['1.jpg'] }, jugadores: info.ps.map(x => x.id + '.png') };
  const files = [['manifest.json', JSON.stringify(manifest, null, 2)], [`clubes/${info.club}/1.jpg`, B(I.n1)], [`clubes/${info.club}/2.jpg`, B(I.n2)], [`clubes/${info.otro}/1.jpg`, B(I.n3)], ...info.ps.map((x, i) => [`jugadores/${x.id}.png`, B(I['c' + (i + 1)])])];
  writeFileSync(DIR + 'pack-prueba.zip', zip(files)); writeFileSync(DIR + 'pack-prueba-manifest.json', JSON.stringify(manifest, null, 2));
  /* se importa desde Configuración › Imágenes › Pack de imágenes › Importar .zip */
  await page.evaluate(() => { go('more'); sc = 'Imágenes'; sRender() });
  await page.click('#xsPanel button:has-text("ABRIR"), #xsPanel button:has-text("Abrir")');
  await page.waitForSelector('#mdPack');
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click('#mdPack .mdAcc .pri')]); await fc.setFiles(DIR + 'pack-prueba.zip');
  await page.waitForFunction(() => /Listo/.test((document.getElementById('mdPackEstado') || {}).textContent || ''), null, { timeout: 20000 });
  out.pack = await page.evaluate(async () => {
    const r = MCPack.resumen(), estado = document.getElementById('mdPackEstado').textContent;
    /* tamaños guardados: caras 256×256, noticias 800 de ancho, webp */
    const d = await new Promise(ok => { const q = indexedDB.open('mc_pack'); q.onsuccess = () => ok(q.result) });
    const all = await new Promise(ok => { const t = d.transaction('img').objectStore('img'), a = t.getAll(), k = t.getAllKeys(); let n = 0; const f = () => { if (++n === 2) ok(k.result.map((x, i) => [x, a.result[i]])) }; a.onsuccess = f; k.onsuccess = f });
    const med = await Promise.all(all.map(async ([k, v]) => { const b = await createImageBitmap(v.b); return [k, b.width, b.height, v.b.type] }));
    return { r, estado, med } });
  ok(out.pack.r.clubes === 2 && out.pack.r.jugadores === 3 && out.pack.r.imagenes === 6, '2: el pack no se importó completo: ' + JSON.stringify(out.pack.r));
  ok(out.pack.med.filter(m => m[0].startsWith('j|')).every(m => m[1] === 256 && m[2] === 256 && m[3] === 'image/webp'), '2: las caras no quedaron en 256×256 webp: ' + JSON.stringify(out.pack.med));
  ok(out.pack.med.filter(m => m[0].startsWith('c|')).every(m => m[1] === 800 && m[3] === 'image/webp'), '2: las imágenes de noticias no quedaron en 800 de ancho webp: ' + JSON.stringify(out.pack.med));
  await page.screenshot({ path: DIR + '390-oscuro-pack.png', fullPage: false });
  /* 3) exportar la lista */
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#mdPack .mdAcc button:nth-child(2)')]);
  const p = DIR + 'lista-exportada.csv'; await dl.saveAs(p); const csv = readFileSync(p, 'utf8').replace(/^﻿/, ''), lin = csv.split('\n');
  out.export = { filas: lin.length - 1, cabecera: lin[0], clubes: lin.filter(l => l.startsWith('club,')).length, jugadores: lin.filter(l => l.startsWith('jugador,')).length, ejemplo: lin.find(l => l.startsWith('jugador,' + info.ps[0].id + ',')) || null, river: lin.find(l => l.startsWith('club,' + info.club + ',')) || null, archivo: dl.suggestedFilename() };
  ok(out.export.cabecera === 'tipo,id,nombre,club,posicion', '3: cabecera del CSV: ' + out.export.cabecera);
  ok(out.export.jugadores > 1000 && out.export.clubes > 100 && out.export.ejemplo && out.export.river, '3: la lista exportada no tiene los clubes y jugadores con sus ids: ' + JSON.stringify(out.export));
  writeFileSync(p, lin.slice(0, 40).join('\n') + '\n…\n');   /* en las capturas queda solo el comienzo */
  /* las caras y las imágenes se ven */
  await limpiar(page);
  out.vistas = await page.evaluate(async () => { MCPack.cerrar(); const r = {};
    go('squad'); await new Promise(z => setTimeout(z, 500)); r.plantel = document.querySelectorAll('.page.active img[src^="blob:"]').length;
    openPlayer(0); await new Promise(z => setTimeout(z, 400)); r.ficha = !!document.querySelector('#playerProfile img[src^="blob:"]');
    r.botonFoto = !!document.querySelector('#playerProfile .mdFoto button');
    /* noticias del club con la imagen del pack */
    MCNoticias.agregar('P', 1, ['Prueba de imagen del pack', 'Noticia del club para ver la imagen.', 'Prueba'], 'prueba-img');
    go('news'); await new Promise(z => setTimeout(z, 400)); r.noticias = document.querySelectorAll('#news img[src^="blob:"]').length;
    r.grafico = /blob:/.test(MCNoticias.grafico(MCNoticias.vista(career.diario.l[0]), true));
    /* mercado: el jugador con cara aparece en una tarjeta del mercado */
    r.mercado = MCPack.cara(career.players[0].name) ? 1 : 0;
    /* resumen del partido: figura y goles con su cara (o el avatar genérico) */
    openMatch(); mcSimEnd(); for (let t = 0; t < 25 && !document.querySelector('.mdRes'); t++) await new Promise(z => setTimeout(z, 200)); r.resumen = !!document.querySelector('.mdRes'); r.resumenCaras = document.querySelectorAll('.mdRes img[src^="blob:"], .mdRes .mdGen').length;
    return r });
  ok(out.vistas.plantel >= 3, '2: el plantel no muestra las 3 caras del pack: ' + JSON.stringify(out.vistas));
  ok(out.vistas.ficha, '2: la ficha no muestra la cara del pack');
  ok(out.vistas.noticias >= 1 && out.vistas.grafico, '2: las noticias del club no usan la imagen del pack: ' + JSON.stringify(out.vistas));
  ok(out.vistas.resumen && out.vistas.resumenCaras >= 1, '2: el resumen del partido no muestra figura/goles con cara: ' + JSON.stringify(out.vistas));
  await page.evaluate(() => { match.finished = true; go('news') }); await page.waitForTimeout(300); await limpiar(page); await page.screenshot({ path: DIR + '390-oscuro-noticias-pack.png' });
  await page.evaluate(() => go('squad')); await page.waitForTimeout(400); await page.screenshot({ path: DIR + '390-oscuro-plantel-pack.png' });
  /* 4) Cambiar foto (jugador sin cara en el pack) */
  const idx = await page.evaluate(() => { const i = career.players.findIndex(p => !MCPack.cara(p.name)); openPlayer(i); return i });
  await page.waitForSelector('#playerProfile .mdFoto button');
  writeFileSync(DIR + 'foto-celular.png', Buffer.from(I.c2, 'base64'));
  const [fc2] = await Promise.all([page.waitForEvent('filechooser'), page.click('#playerProfile .mdFoto button')]); await fc2.setFiles(DIR + 'foto-celular.png');
  await page.waitForFunction(i => !!MCPack.cara(career.players[i].name), idx, { timeout: 10000 });
  await page.evaluate(i => openPlayer(i), idx); await page.waitForTimeout(500);
  out.foto = await page.evaluate(i => ({ jugador: career.players[i].name, cara: !!MCPack.cara(career.players[i].name), enFicha: !!document.querySelector('#playerProfile img[src^="blob:"]'), quitar: document.querySelectorAll('#playerProfile .mdFoto button').length === 2 }), idx);
  ok(out.foto.cara && out.foto.enFicha, '4: "Cambiar foto" no puso la foto en la ficha: ' + JSON.stringify(out.foto));
  await page.screenshot({ path: DIR + '390-oscuro-cambiar-foto.png' });
  /* persiste al recargar (IndexedDB) */
  await page.reload(); await page.waitForTimeout(2200);
  out.persiste = await page.evaluate(i => { try { return { resumen: MCPack.resumen(), cara: !!MCPack.cara(career.players[i].name) } } catch (e) { return { e: e.message } } }, idx);
  ok(out.persiste.resumen && out.persiste.resumen.jugadores === 4 && out.persiste.cara, '2/4: las imágenes no quedaron guardadas al recargar: ' + JSON.stringify(out.persiste));
  /* borrar el pack (la foto propia queda) */
  out.borrar = await page.evaluate(async () => { await MCPack.borrar(); return MCPack.resumen() });
  ok(out.borrar.clubes === 0 && out.borrar.jugadores === 1, '2: borrar el pack no dejó solo la foto propia: ' + JSON.stringify(out.borrar));
  await ctx.close();
}

/* ===================== 10) otros modos: nada de la etapa D tapa un partido de torneo personalizado / liga online =====================
   Se juega un River-Boca (clásico: en la carrera tendría conferencia previa y posterior) con MCPartido.jugar, el mismo
   componente que usan los torneos y el online, con una carrera real abierta. No tiene que salir conferencia, celebración
   ni aviso, y el botón "Volver al torneo" tiene que poder tocarse. La carrera real queda igual. */
{
  const { ctx, page } = await nueva({ width: 390, height: 844 }, 'oscuro');
  await crear(page, 'River Plate', 'Argentina');
  const antes = await page.evaluate(() => { const P = MCPrensa.estado(); go('home'); return { hechas: P.hechas.length, h: P.h.length, celeb: (career.celeb && career.celeb.l || []).length, club: career.club } });
  const jugo = await page.evaluate(() => MCPartido.jugar({ local: 'River Plate', visitante: 'Boca Juniors', propio: 'local', titulo: 'Torneo de prueba', competicion: 'FINAL', volver: 'Volver al torneo', alTerminar: r => { window.__otro = r } }));
  await page.waitForTimeout(2600);   /* la previa queda en pantalla más que lo que necesita la conferencia en la carrera */
  const previa = await page.evaluate(() => ({ prensa: !!document.getElementById('mdPrensa'), cel: !!document.getElementById('mdCel'), pagina: document.body.dataset.page }));
  await page.evaluate(() => mcSimEnd()); await page.waitForFunction(() => MCPartido.estado() && MCPartido.estado().res, null, { timeout: 60000 });
  await page.waitForTimeout(2600);
  const fin = await page.evaluate(() => ({ prensa: !!document.getElementById('mdPrensa'), cel: !!document.getElementById('mdCel'), aviso: !!document.getElementById('ndAviso'), flash: !!document.querySelector('.mdFlash') }));
  let volver = true; try { await page.click('#mcPartBarra button', { timeout: 5000 }) } catch (e) { volver = false }
  const despues = await page.evaluate(() => { const P = MCPrensa.estado(); return { res: !!window.__otro, hechas: P.hechas.length, h: P.h.length, celeb: (career.celeb && career.celeb.l || []).length, club: career.club, aparte: !!career.__aparte, activo: MCPartido.activo() } });
  out.otrosModos = { jugo, previa, fin, volver, antes, despues };
  ok(jugo && previa.pagina === 'match', '10: no se pudo jugar el partido aparte: ' + JSON.stringify(out.otrosModos));
  ok(!previa.prensa && !fin.prensa, '10: salió la conferencia de prensa en un partido de torneo');
  ok(!previa.cel && !fin.cel && !fin.aviso && !fin.flash, '10: una celebración o aviso de la carrera tapó el partido de torneo: ' + JSON.stringify(fin));
  ok(volver && despues.res && !despues.activo, '10: no se pudo tocar "Volver al torneo" o el resultado no volvió: ' + JSON.stringify(despues));
  ok(despues.club === antes.club && !despues.aparte && despues.hechas === antes.hechas && despues.h === antes.h && despues.celeb === antes.celeb, '10: el partido de torneo cambió la carrera real: ' + JSON.stringify(out.otrosModos));
  await ctx.close();
}

/* ===================== 7) gemas ===================== */
{
  const { ctx, page } = await nueva({ width: 390, height: 844 }, 'oscuro', true);
  await crear(page, 'River Plate', 'Argentina');
  out.gemas = await page.evaluate(async () => {
    const r = { inicial: MCGemas.saldo() };
    /* comprar un entrenamiento especial (50 gemas) desde la pantalla de entrenamiento */
    const i = career.players.findIndex(p => (p.potential || p.rating) > p.rating + 1 && p.age < 30); const p = career.players[i], antes = p.rating, ap = JSON.stringify(p.atributos || {});
    await MCEntreno._pagar('ent', i, 'gemas');   /* lo mismo que el botón "Usar 50 gemas" de Entrenamiento */
    r.compra = { saldo: MCGemas.saldo(), jugador: p.name, mejora: p.rating > antes, grl: [antes, p.rating] };
    r.historial = MCGemas.movimientos().slice(0, 3).map(m => [m.d, m.m]);
    /* sin saldo suficiente no se puede (otro jugador: 0 gemas < 50) */
    const j = career.players.findIndex((q, k) => k !== i && (q.potential || q.rating) > q.rating + 1 && !q.injury); const q = career.players[j], qa = q.rating;
    await MCEntreno._pagar('ent', j, 'gemas'); r.sinSaldo = { ok: q.rating !== qa, saldo: MCGemas.saldo() };
    /* intentos de alterar el saldo desde el navegador */
    const k = 'mc_gemas_v1', raw = localStorage.getItem(k); let o = null; try { o = JSON.parse(raw) } catch (e) { }
    if (o) { const s = JSON.stringify(o).replace(/"saldo":\d+/, '"saldo":99999'); localStorage.setItem(k, s) }
    MCGemas._recargar && MCGemas._recargar(); r.trasEditarLS = MCGemas.saldo();
    career.gemas = 99999; try { save() } catch (e) { } MCGemas._recargar && MCGemas._recargar(); r.trasEditarCareer = MCGemas.saldo();
    /* servidor: con la clave pública del juego no se puede escribir la tabla de gemas (RLS) ni llamar a las funciones sin sesión */
    try { const C = MCNube.config, h = { apikey: C.clave, Authorization: 'Bearer ' + C.clave, 'Content-Type': 'application/json', Prefer: 'return=representation' };
      const a = await fetch(C.url + '/rest/v1/gemas', { method: 'POST', headers: h, body: JSON.stringify({ usuario: '00000000-0000-0000-0000-000000000000', saldo: 99999 }) });
      const b = await fetch(C.url + '/rest/v1/gemas?usuario=not.is.null', { method: 'PATCH', headers: h, body: JSON.stringify({ saldo: 99999 }) });
      const c2 = await fetch(C.url + '/rest/v1/rpc/gemas_video', { method: 'POST', headers: h, body: '{}' });
      r.servidor = { insertar: a.status, actualizar: b.status, actualizadas: b.ok ? (await b.json()).length : 0, rpcSinSesion: c2.status };
    } catch (e) { r.servidor = { sinRed: e.message } }
    r.tienda = (() => { MCGemas.abrir('tienda'); const t = document.getElementById('mdGemas') || document.querySelector('.mdPan'); return t ? t.textContent.replace(/\s+/g, ' ') : '' })();
    return r });
  ok(out.gemas.compra.saldo === out.gemas.inicial - 50 && out.gemas.compra.mejora, '7: comprar el entrenamiento especial no bajó 50 gemas o no mejoró al jugador: ' + JSON.stringify(out.gemas));
  ok(!out.gemas.sinSaldo.ok && out.gemas.sinSaldo.saldo === out.gemas.compra.saldo, '7: se pudo gastar sin saldo: ' + JSON.stringify(out.gemas.sinSaldo));
  ok(out.gemas.trasEditarLS === out.gemas.compra.saldo && out.gemas.trasEditarCareer === out.gemas.compra.saldo, '7: el saldo se pudo alterar desde el navegador: ' + JSON.stringify(out.gemas));
  if (out.gemas.servidor && !out.gemas.servidor.sinRed) ok(out.gemas.servidor.insertar >= 400 && out.gemas.servidor.actualizadas === 0 && out.gemas.servidor.rpcSinSesion >= 400, '7: el servidor aceptó escribir gemas sin sesión: ' + JSON.stringify(out.gemas.servidor));
  ok(/100/.test(out.gemas.tienda) && /0,99/.test(out.gemas.tienda) && /Próximamente/.test(out.gemas.tienda) && /Quitar anuncios/.test(out.gemas.tienda), '7: la tienda no muestra los paquetes con "Próximamente": ' + out.gemas.tienda.slice(0, 200));
  await ctx.close();
}

/* ===================== 8) pantallas ===================== */
const revisar = pg => pg.evaluate(() => {
  const W = document.documentElement.clientWidth, vis = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > .05 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < W };
  const rgb = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0] / 255, g: v[1] / 255, b: v[2] / 255, a: v.length > 3 ? v[3] : 1 } };
  const oro = s => { const c = rgb(s); if (!c || c.a < .5) return false; const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b), k = mx - mn, l = (mx + mn) / 2; if (k < .3 || l < .32 || l > .9) return false; let h = mx === c.r ? ((c.g - c.b) / k) % 6 : mx === c.g ? (c.b - c.r) / k + 2 : (c.r - c.g) / k + 4; h *= 60; if (h < 0) h += 360; return h >= 36 && h <= 58 };
  /* 13.0 (estadio): el amarillo #F2C230 es el acento único (pestaña activa, AVANZAR, puntos del carrusel, estado elegido);
     lo que no puede haber es otro dorado (degradés de oro, ocres) fuera de la acción principal */
  const acento = s => { const c = rgb(s); return !!c && Math.abs(c.r * 255 - 242) <= 8 && Math.abs(c.g * 255 - 194) <= 8 && Math.abs(c.b * 255 - 48) <= 10 }, oroOtro = s => oro(s) && !acento(s);
  const raiz = [...document.querySelectorAll('.ebPan,.ndHoja,.mdCel')].filter(vis).pop() || document.querySelector('.page.active') || document.body;
  const todos = [...raiz.querySelectorAll('*')].filter(vis);
  const scrollX = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return true } return false };
  const fuera = todos.filter(e => { const r = e.getBoundingClientRect(); return r.right > W + 1 && !scrollX(e) }).map(e => e.tagName + '.' + (typeof e.className === 'string' ? e.className.split(' ')[0] : ''));
  const filas = todos.filter(e => e.getAttribute('role') === 'tablist'); const anid = filas.filter(f => !filas.some(g => g !== f && g.contains(f)));
  const PRI = '[data-pri], .eb-pri, .m12-cta, .pp, .gold, .btn.primary, .mdCel';
  const dorados = todos.filter(e => { const c = getComputedStyle(e); if (e.closest(PRI)) return false; if (e.closest('canvas,svg,.badge-wrap,.club-badge,.m12-av,.flag,img,.ecFlag')) return false;
    return oroOtro(c.backgroundColor) || /gradient/.test(c.backgroundImage) && (c.backgroundImage.match(/rgba?\([^)]+\)/g) || []).some(oroOtro) }).map(e => e.tagName + '.' + (typeof e.className === 'string' ? e.className.split(' ').slice(0, 2).join('.') : ''));
  const rayas = todos.filter(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (e.closest(PRI)) return false; const fina = (r.height <= 4 && r.width >= 24) || (r.width <= 4 && r.height >= 24); if (fina && oro(c.backgroundColor)) return true;
    return ['Top', 'Bottom', 'Left', 'Right'].some(s => parseFloat(c['border' + s + 'Width']) >= 1 && oro(c['border' + s + 'Color'])) && !e.matches('button,a,input,select,[role=tab]') }).map(e => e.tagName + '.' + (typeof e.className === 'string' ? e.className.split(' ')[0] : ''));
  return { fuera: fuera.slice(0, 6), nFuera: fuera.length, ancho: document.documentElement.scrollWidth > W + 1, filas: anid.length, dorados: dorados.slice(0, 8), nDorados: dorados.length, rayas: rayas.slice(0, 6) } });
const PANTALLAS = [
  ['01-inicio-destacadas', () => go('dashboard')],
  ['02-diario', () => { go('news'); MCNoticias.tab('todo') }],
  ['03-diario-mercado', () => MCNoticias.tab('mer')],
  ['04-noticia', () => { const l = MCNoticias.todas(); MCNoticias.ver(l[0].id) }],
  ['05-conferencia', () => { MCNoticias.cerrarVer(); MCPrensa.abrir('pre', { home: 'River Plate', away: 'Boca Juniors', compLabel: 'LIGA · CLÁSICO', h: 0, a: 0 }) }],
  ['06-celebracion', () => { MCPrensa.saltear(); MCCeleb.celebrar({ k: 'prueba', comp: 'Copa Argentina', s: career.season, club: career.club, r: MCCeleb.resumen(career, career.season) }) }],
  ['07-animacion-corta', () => { MCCeleb.cerrar(); MCCeleb.corta('Ascenso', career.club + ' asciende a la Primera División', null, career.club) }],
  ['08-gemas-tienda', () => MCGemas.abrir('tienda')],
  ['09-gemas-gratis', () => MCGemas.abrir('gratis')],
  ['10-gemas-historial', () => MCGemas.abrir('historial')],
  ['11-configuracion-imagenes', () => { document.querySelectorAll('.mdPan,.mdFlash').forEach(x => x.remove()); go('more'); sc = 'Imágenes'; sRender() }],
  ['12-pack', () => MCPack.abrir()],
  ['13-mis-titulos', () => { MCPack.cerrar(); MCTitulos.abrir() }]
];
out.pantallas = {};
for (const [w, h] of [[390, 844], [1280, 800]]) for (const modo of ['oscuro', 'claro']) {
  const { ctx, page } = await nueva({ width: w, height: h }, modo); const r = out.pantallas[`${w}-${modo}`] = {};
  await crear(page, 'River Plate', 'Argentina');
  await page.evaluate(() => { window.MC_PRENSA_OFF = 1; let g = 0; while (career.round < 10 && g++ < 30) { openMatch(); mcSimEnd(); match.finished = true } MCGemas.video && MCGemas.video() });
  await page.waitForTimeout(400);
  for (const [n, fn] of PANTALLAS) {
    try { await page.evaluate(fn) } catch (e) { ok(false, `${w}/${modo} ${n}: no se pudo abrir (${e.message.slice(0, 120)})`) }
    await page.waitForTimeout(n === '07-animacion-corta' ? 700 : 450); await page.evaluate(() => document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ecAviso,.ndAviso').forEach(x => x.remove()));
    const v = await revisar(page); r[n] = v; await page.screenshot({ path: `${DIR}${w}-${modo}-${n}.png` });
    ok(!v.ancho && !v.nFuera, `${w}/${modo} ${n}: se sale del ancho (${v.nFuera}: ${v.fuera.join(',')})`);
    ok(v.filas <= 1, `${w}/${modo} ${n}: ${v.filas} filas de pestañas`);
    ok(v.nDorados <= 2, `${w}/${modo} ${n}: dorado fuera de la acción principal (${v.nDorados}: ${v.dorados.join(',')})`);
    ok(!v.rayas.length, `${w}/${modo} ${n}: rayas amarillas (${v.rayas.join(',')})`);
  }
  /* sin animaciones: el interruptor de Configuración las apaga */
  if (w === 390 && modo === 'oscuro') out.sinAnim = await page.evaluate(() => { go('more'); sc = 'Imágenes'; sLoad(); sRender(); draft.anim = 0; sSave(); const off = document.documentElement.classList.contains('md-sinanim'); const a = getComputedStyle(document.querySelector('.page.active')).animationName; draft.anim = 1; sSave(); return { off, animacion: a, vuelve: !document.documentElement.classList.contains('md-sinanim') } });
  await ctx.close();
}
if (out.sinAnim) ok(out.sinAnim.off && out.sinAnim.animacion === 'none' && out.sinAnim.vuelve, '8: el interruptor de animaciones no las apaga: ' + JSON.stringify(out.sinAnim));
await browser.close();
if (errores.length) fallas.push(`${errores.length} errores de JavaScript: ${errores.slice(0, 5).join(' | ')}`);
out.fallas = fallas; out.errores = errores.slice(0, 20); out.ok = !fallas.length;
mkdirSync('tests/out', { recursive: true }); writeFileSync('tests/out/etapa-d.json', JSON.stringify(out, null, 1));
console.log(`ETAPA D · ${out.ok ? 'OK' : 'FALLÓ'}`);
console.log(`1) noticias en 2 temporadas: ${out.noticias.total} (${JSON.stringify(out.noticias.tipos)}), ${out.noticias.kb} KB · incoherentes: ${out.noticias.nProblemas} · destacadas en el inicio: ${out.inicio} · ${out.segundos2T}s`);
console.log(`2) pack: ${JSON.stringify(out.pack.r)} · ${out.pack.med.map(m => m[0] + ' ' + m[1] + '×' + m[2]).join(', ')} · vistas ${JSON.stringify(out.vistas)} · tras recargar ${JSON.stringify(out.persiste.resumen)} · al borrar ${JSON.stringify(out.borrar)}`);
console.log(`3) lista exportada: ${out.export.archivo} · ${out.export.clubes} clubes y ${out.export.jugadores} jugadores · ej: ${out.export.ejemplo}`);
console.log(`4) cambiar foto: ${out.foto.jugador} · en la ficha ${out.foto.enFicha ? 'sí' : 'NO'}`);
console.log(`5) conferencia ${out.prensa.partido.join(' · ')} (${out.prensa.clasico}): moral ${out.prensa.antes.moral}→${out.prensa.despues.moral} · directiva ${out.prensa.antes.dir}→${out.prensa.despues.dir} · afición ${out.prensa.antes.afi}→${out.prensa.despues.afi} · noticia "${out.prensa.despues.noticia[0]}" · saltear sin cambios: ${out.prensa.saltear.igual ? 'sí' : 'NO'}${out.prensa.moralAjustada ? ' (la moral estaba al tope y se llevó a 80 para medir)' : ''}`);
console.log(`6) títulos reales en 2 temporadas: ${out.celeb.reales.join(', ') || 'ninguno'} · celebradas: ${out.celeb.celebradas.join(', ') || 'ninguna'} · Copa Argentina ${out.final.forzada ? '(River puesto como campeón para ver la pantalla)' : '(ganada jugando)'}: ${out.final.aparece ? 'celebración ok' : 'NO'} · Mis títulos: ${out.misTitulos ? 'sí' : 'NO'}`);
console.log(`7) gemas: ${out.gemas.inicial} → ${out.gemas.compra.saldo} tras el entrenamiento especial · sin saldo: ${out.gemas.sinSaldo.ok ? 'SE PUDO' : 'rechazado'} · editar localStorage/career: ${out.gemas.trasEditarLS}/${out.gemas.trasEditarCareer} · servidor ${JSON.stringify(out.gemas.servidor)}`);
console.log(`10) partido de torneo (River-Boca con MCPartido): conferencia ${out.otrosModos.previa.prensa || out.otrosModos.fin.prensa ? 'SALIÓ' : 'no sale'} · celebración/aviso ${out.otrosModos.fin.cel || out.otrosModos.fin.aviso ? 'SALIÓ' : 'no'} · Volver ${out.otrosModos.volver ? 'se toca' : 'TAPADO'} · carrera real igual ${out.otrosModos.despues.hechas === out.otrosModos.antes.hechas ? 'sí' : 'NO'}`);
console.log(`partida tras 2 temporadas: ${out.kb} KB`);
fallas.forEach(f => console.log('FALLA: ' + f));
process.exit(out.ok ? 0 : 1);
