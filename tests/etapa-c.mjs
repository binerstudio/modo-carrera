/* MODO CARRERA · ETAPA C (12.22) · contenido y mundo vivo
   A) Con intervención (Arsenal):
      1) Calendario: marcar 3 fechas y simularlas de una (se juegan exactamente esas); tocar un rival muestra posición,
         forma, goleadores y GRL; "Simular hasta esta fecha" juega hasta esa fecha y no más.
      2) Otras ligas y competiciones: tabla, resultados y estadísticas de otra liga (coinciden con mcFinalTable) y de una copa.
      4) Selección nacional: a mitad de temporada llegan ofertas según la reputación; se acepta, se cambia la
         convocatoria (la usa la selección), se juega su partido con el v3 (el partido del modo carrera) y el resultado
         queda en la competición; los convocados de tu club y de la IA de tu liga se pierden el partido siguiente.
      5) Reserva y juveniles: juveniles de la cantera con nombres reales (no "Prospecto 1"), bajar a reserva, subir,
         ceder (el cedido aparece en el plantel de su club y vuelve al terminar la temporada).
   B) Sin intervención (River Plate, IA v2), 3 temporadas:
      6) Mercado vivo: cantidad realista de traspasos por ventana (verano e invierno) y los clubes mejoran sus puestos
         más débiles (medido en cada mercado: puestos débiles que mejoran y brecha entre la línea más débil y el once antes y después de cada ventana).
      3) Internacional: Nations League, Copa Africana, Copa Oro y Copa Asiática (temporada 1), eliminatorias de la Euro
         con sus clasificados en la Eurocopa 2028, Copa América 2028 completa (temporada 2), eliminatorias al Mundial
         2030 en juego. Mundial 2030 (48 equipos, 104 partidos) y Copa América (16 equipos, 32 partidos) completos con
         su formato real.
      5) Juveniles nuevos cada temporada según la cantera.
      + Partida después de 3 temporadas ≤ 1100 KB (el mismo tope de tests/temporadas.mjs).
   C) Pantallas nuevas en celular y compu, oscuro y claro: 0 errores de JS, nada afuera, una fila de pestañas, dorado
      solo en la acción principal, sin rayas amarillas. Capturas en tests/out/etapa-c/.
   Uso: node tests/etapa-c.mjs <url>                                                                              */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const DIR = 'tests/out/etapa-c/'; mkdirSync(DIR, { recursive: true });
const fallas = [], out = {}, errores = [];
const ok = (c, m) => { if (!c) fallas.push(m); return !!c };
const browser = await chromium.launch();
async function nueva(vp, modo) {
  const ctx = await browser.newContext({ viewport: vp }); const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(`${vp.width}/${modo}: ${e.message}`)); page.on('dialog', d => d.accept());
  await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
  await page.addInitScript(m => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; window.MC_IA_NUEVAS = 'v2'; try { if (!sessionStorage.getItem('ec_ini')) { sessionStorage.setItem('ec_ini', '1'); localStorage.clear(); if (m === 'claro') localStorage.setItem('mc_ajustes_v1', JSON.stringify({ modo: 'claro' })) } } catch (e) { } }, modo);
  await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1500);
  return { ctx, page };
}
const crear = (pg, club, pais) => pg.evaluate(([club, pais]) => { go('newcareer'); const c = document.getElementById('country'); c.value = pais; fillClubs(); document.getElementById('clubChoice').value = club; window.MC_IA_NUEVAS = 'v2'; createCareer(); try { MCSorteoVer.cerrar() } catch (e) { } }, [club, pais]);
const jugarTemporada = pg => pg.evaluate(async () => { let g = 0; while (!mcSeasonOver() && g++ < 160) { openMatch(); if (!match) break; mcSimEnd(); match.finished = true } const s0 = career.season; await mcNewSeason(); try { MCSorteoVer.cerrar() } catch (e) { } if (career.season === s0) throw new Error('la temporada no avanzó') });

/* ===================== A) con intervención ===================== */
{
  const { ctx, page } = await nueva({ width: 390, height: 844 }, 'oscuro');
  await crear(page, 'Arsenal', 'Inglaterra');
  /* 1) calendario: marcar 3 fechas */
  out.cal = await page.evaluate(() => { MC12.lg('calendar'); const E = MC12.calEvents(), pend = E.map((e, i) => [e, i]).filter(x => !x[0].played);
    MCCal.sel(pend[2][1]); const marcadas = document.querySelectorAll('#m12L .ci .sb.on').length, barra = (document.querySelector('.ecSel') || {}).textContent || '';
    const antes = E.filter(e => e.played).length; document.querySelector('.ecSel .pri').click(); const E2 = MC12.calEvents();
    return { marcadas, barra, antes, despues: E2.filter(e => e.played).length, jugadas3: E2.slice(0, pend[2][1] + 1).every(e => e.played), siguiente: !E2[pend[2][1] + 1].played } });
  ok(out.cal.marcadas === 3 && /3 fechas/.test(out.cal.barra), '1: marcar la 3ª fecha no marcó 3 fechas: ' + JSON.stringify(out.cal));
  ok(out.cal.despues - out.cal.antes === 3 && out.cal.jugadas3 && out.cal.siguiente, '1: "Simular 3 fechas" no jugó exactamente 3: ' + JSON.stringify(out.cal));
  /* tocar un rival y "Simular hasta esta fecha" */
  out.rival = await page.evaluate(() => { const E = MC12.calEvents(), i0 = E.findIndex(e => !e.played), j = E.findIndex((e, k) => k >= i0 + 3 && !e.played && e.key === 'liga');
    MCCal.rival(j); const el = document.getElementById('ecRival'), t = el.textContent.replace(/\s+/g, ' ');
    const d = MCCal.datosRival(E[j].opp), pend = E.slice(0, j + 1).filter(e => !e.played).length; el.querySelector('.pri').click(); const E2 = MC12.calEvents();
    return { txt: t.slice(0, 260), d, pend, j, hasta: E2.slice(0, j + 1).every(e => e.played), noMas: !E2[j + 1] || !E2[j + 1].played, page: document.querySelector('.page.active').id } });
  ok(/Posición/.test(out.rival.txt) && /GRL/.test(out.rival.txt) && /Forma/.test(out.rival.txt) && /Goleadores/.test(out.rival.txt) && /Simular hasta esta fecha/.test(out.rival.txt), '1: el panel del rival no tiene posición, GRL, forma, goleadores y el botón: ' + out.rival.txt);
  ok(out.rival.d.pos > 0 && out.rival.d.grl > 0 && out.rival.d.forma.length > 0, '1: datos del rival vacíos: ' + JSON.stringify(out.rival.d));
  ok(out.rival.hasta && out.rival.noMas, '1: "Simular hasta esta fecha" no jugó hasta esa fecha (y no más): ' + JSON.stringify(out.rival));

  /* 2) otras ligas y competiciones */
  out.otras = await page.evaluate(() => { MCOtras.ver('L:España'); const el = () => document.getElementById('ecOtras');
    const filas = el().querySelectorAll('.ecT tbody tr').length, ft = mcFinalTable('España', career.season, Math.round(Math.min(1, career.round / (career.league.total || career.league.rounds.length)) * 20) / 20);
    const primero = (el().querySelector('.ecT tbody tr td.cl > span:last-child') || {}).textContent;
    MCOtras.tab('res'); const res = el().querySelectorAll('.ecFx').length, conRes = [...el().querySelectorAll('.ecFx b')].filter(b => /\d+ - \d+/.test(b.textContent)).length;
    MCOtras.tab('est'); const gol = el().querySelectorAll('.ecRk li').length; const opts = el().querySelectorAll('select option').length;
    MCOtras.ver('C:' + mcWorld().comps.list.find(c => c.kind === 'cont').id); const copa = el().textContent.replace(/\s+/g, ' ').slice(0, 160), copaFilas = el().querySelectorAll('.ecT tbody tr, .ecFx').length; MCOtras.cerrar();
    return { filas, primero, ftPrimero: ft[0] && ft[0].name, res, conRes, gol, opts, copa, copaFilas } });
  ok(out.otras.filas >= 18 && out.otras.primero === out.otras.ftPrimero, '2: la tabla de otra liga no coincide con la del juego: ' + JSON.stringify(out.otras));
  ok(out.otras.res >= 9 && out.otras.conRes >= 9 && out.otras.gol >= 10 && out.otras.opts >= 100, '2: faltan resultados, estadísticas o ligas en el selector: ' + JSON.stringify(out.otras));
  ok(out.otras.copaFilas > 0, '2: la copa no muestra tablas ni cruces: ' + out.otras.copa);

  /* 4) selección nacional: ofertas a mitad de temporada */
  out.sel = await page.evaluate(() => { let g = 0, conv = null, ausente = null, iaFuera = null;
    while (!(mcWorld().int && mcWorld().int.of && mcWorld().int.of.s === career.season) && g++ < 60) {
      openMatch(); if (!conv && career.players.some(p => p.conv)) { conv = career.players.filter(p => p.conv).map(p => p.name); ausente = match.own.filter(e => e.p.conv).length;
        const st = mcWorld().int, lig = career.league.teams.filter(t => t !== career.club); for (const club of lig) { const r = rosterFor(club), r2 = mcIAPlantel(club, r); const quit = r.length - r2.length; if (quit > 0) { iaFuera = { club, quit }; break } } }
      mcSimEnd(); match.finished = true }
    const of = mcWorld().int.of; const st = mcWorld().int, k = (career.season) + ':mar';
    const con = n => st.comps.some(cp => cp.st.some(S => S.k === 'g' ? S.fx.some(f => f[3] == null && (cp.teams[f[1]] === n || cp.teams[f[2]] === n)) : !S.fin && S.t.some(t => cp.teams[t[0]] === n || cp.teams[t[1]] === n)));
    const ofl = of.l.slice(), nat = of.l.find(con) || of.l[0]; const acepto = MCInter.aceptar(nat);
    /* convocatoria: sale el último, entra uno nuevo; la usa la selección */
    const S = career.sel, pool = MCInter.pool(nat), cv = MCInter.convocados(S), fuera = cv[cv.length - 1].name, nuevo = pool.find(x => !cv.some(y => y.name === x.name)).name; MCInter.conv(fuera); MCInter.conv(nuevo);
    const usa = mcNTSquad(nat).some(x => x.name === nuevo) && !mcNTSquad(nat).some(x => x.name === fuera);
    return { round: career.round, of: ofl, rep: of.rep, nat, acepto, conv, ausente, iaFuera, usa, nuevo } });
  ok(out.sel.of.length >= 1 && out.sel.acepto, '4: no llegaron ofertas de selecciones a mitad de temporada o no se pudo aceptar: ' + JSON.stringify(out.sel));
  ok(out.sel.conv && out.sel.conv.length && out.sel.ausente === 0, '4: los convocados de tu club no se perdieron el partido siguiente: ' + JSON.stringify(out.sel));
  ok(out.sel.iaFuera, '4: los convocados de la IA de tu liga no se perdieron el partido siguiente');
  ok(out.sel.usa, '4: la selección no usa tu convocatoria');
  out.selPartido = await page.evaluate(() => { let g = 0; while (!MCInter.pendiente() && !mcSeasonOver() && g++ < 60) { openMatch(); mcSimEnd(); match.finished = true } return { pend: MCInter.pendiente(), round: career.round } });
  if (!out.selPartido.pend) { await page.evaluate(async () => { await mcNewSeason(); try { MCSorteoVer.cerrar() } catch (e) { } }); out.selPartido = await page.evaluate(() => { let g = 0; while (!MCInter.pendiente() && !mcSeasonOver() && g++ < 60) { openMatch(); mcSimEnd(); match.finished = true } return { pend: MCInter.pendiente(), round: career.round, s: career.season } }) }
  ok(out.selPartido.pend, '4: tu selección nunca tuvo un partido para jugar');
  if (out.selPartido.pend) {
    await page.evaluate(() => MCInter.abrir('sel')); await page.waitForTimeout(300); await page.screenshot({ path: DIR + 'seleccion-partido-pendiente.png' });
    out.selJuego = await page.evaluate(() => { const p = MCInter.pendiente(), nat = career.sel.nat, ok = MCInter.jugar(); return { ok, activo: MCPartido.activo(), club: career.club, home: match && match.home, away: match && match.away, nat, v3: !!(window.MCV3TV && match && MCV3TV.vivo(match)), p } });
    await page.waitForTimeout(600); await page.evaluate(() => mcSimEnd()); await page.waitForTimeout(800); await page.screenshot({ path: DIR + 'seleccion-partido-v3.png' });
    out.selRes = await page.evaluate(p => { const res = MCPartido.estado() && MCPartido.estado().res; MCPartido.terminar(); const st = mcWorld().int, cp = st.comps.find(c => c.id === p.c) || null;
      let guardado = null; if (cp) { const S = cp.st[p.si]; guardado = S.k === 'g' ? S.fx[p.ref].slice(3, 5) : S.t[Math.floor(p.ref / 10)].slice(2, 6) } else guardado = (mcWorld().ntHist || []).length ? 'archivado' : null;
      const grupo = !!(cp && cp.st[p.si].k === 'g'); return { club: career.club, res: res && { gl: res.gl, gv: res.gv, v3: !!res.v3 }, guardado, grupo, pj: career.sel.pj, otroPend: MCInter.pendiente() } }, out.selJuego.p);
    ok(out.selJuego.ok && out.selJuego.activo && [out.selJuego.home, out.selJuego.away].includes(out.selJuego.nat), '4: el partido de la selección no se abrió con el partido del modo carrera: ' + JSON.stringify(out.selJuego));
    ok(out.selRes.club === 'Arsenal' && out.selRes.res && out.selRes.res.v3 && out.selRes.pj === 1, '4: el resultado del partido de selección (v3) no se guardó o no volvió la carrera: ' + JSON.stringify(out.selRes));
    ok(out.selRes.guardado && (out.selRes.guardado === 'archivado' || (out.selRes.grupo ? out.selRes.guardado[0] === out.selRes.res.gl && out.selRes.guardado[1] === out.selRes.res.gv : out.selRes.guardado.some(x => x != null))), '4: el resultado no quedó en la competición: ' + JSON.stringify(out.selRes));
  }
  /* 5) reserva y juveniles */
  out.cant = await page.evaluate(() => { const c = career, J = c.academyPlayers || [], fake = J.filter(p => mcIsFakePlayerName(p.name) || /prospecto|juvenil \d|regen/i.test(p.name)).length;
    const low = c.players.slice().sort((a, b) => a.rating - b.rating).find(p => p.pos !== 'POR'); MCCantera._bajar(low.id); const enRes = c.reserva.some(p => p.name === low.name), fuera1 = !c.players.some(p => p.name === low.name);
    MCCantera._subir(low.id, 'r'); const vuelve = c.players.some(p => p.name === low.name && p.fitness != null);
    const y = c.academyPlayers[0]; MCCantera._subir(y.id, 'j'); const subio = c.players.some(p => p.name === y.name);
    const r = c.academyPlayers[0]; const D = MCCantera.destinos(c, r); MCCantera._ceder(r.id, 'j', D[0].club); const enClub = rosterFor(D[0].club).some(x => x[0] === r.name), noMercado = !MC12 || true;
    return { juv: J.length, fake, ej: J.slice(0, 3).map(p => p.name + ' ' + p.pos + ' ' + p.rating + '/' + p.potential), enRes, fuera1, vuelve, subio, cedido: r.name, a: D[0].club, enClub, cedidos: c.cedidos.length } });
  ok(out.cant.juv >= 2 && !out.cant.fake, '5: no hay juveniles de la cantera o tienen nombres ficticios: ' + JSON.stringify(out.cant));
  ok(out.cant.enRes && out.cant.fuera1 && out.cant.vuelve && out.cant.subio, '5: subir y bajar entre primera, reserva y juveniles no funciona: ' + JSON.stringify(out.cant));
  ok(out.cant.enClub && out.cant.cedidos === 1, '5: el cedido no aparece en el plantel de su club: ' + JSON.stringify(out.cant));
  await jugarTemporada(page);
  out.cantVuelta = await page.evaluate(n => ({ vuelve: career.reserva.some(p => p.name === n), cedidos: (career.cedidos || []).length, nuevos: career.academyPlayers.filter(p => p.cantera === career.season).length }), out.cant.cedido);
  ok(out.cantVuelta.vuelve && !out.cantVuelta.cedidos, '5: el cedido no volvió al terminar la temporada: ' + JSON.stringify(out.cantVuelta));
  await ctx.close();
}

/* ===================== B) sin intervención, 3 temporadas ===================== */
{
  const { ctx, page } = await nueva({ width: 1280, height: 800 }, 'oscuro');
  await crear(page, 'River Plate', 'Argentina');
  /* brecha entre la línea más débil y el promedio del once (clubes de 6 ligas grandes) */
  const brecha = () => page.evaluate(() => { const L = ['Inglaterra', 'España', 'Italia', 'Alemania', 'Francia', 'Argentina'], N = { POR: 1, DEF: 4, MED: 3, DEL: 3 }; let s = 0, n = 0;
    L.forEach(k => (mcTeamsOf ? mcTeamsOf(k) : CLUBS[k] || []).forEach(club => { if (club === career.club) return; const r = rosterFor(club); if (r.length < 11) return; const lin = {}, xi = [];
      for (const g in N) { const a = r.filter(x => x[1] === g).map(x => +x[2]).sort((p, q) => q - p).slice(0, N[g]); while (a.length < N[g]) a.push(45); lin[g] = a.reduce((x, y) => x + y, 0) / a.length; xi.push(...a) }
      const avg = xi.reduce((x, y) => x + y, 0) / xi.length, debil = Math.min(...Object.values(lin)); s += avg - debil; n++ })); return +(s / n).toFixed(3) });
  const juv0 = await page.evaluate(() => career.academyPlayers.filter(p => p.cantera === career.season).length);
  out.mundo = { brecha: [await brecha()], temporadas: [], juveniles: [juv0] };
  for (let t = 0; t < 3; t++) {
    await jugarTemporada(page);
    const r = await page.evaluate(() => { const s = career.season - 1, A = mcWorld().aiMoves || [], ver = A.find(x => x.season === s && x.ventana !== 'invierno'), inv = A.find(x => x.season === s && x.ventana === 'invierno');
            return { s, verano: ver && { total: ver.total, tipos: ver.tipos, debiles: ver.debiles }, invierno: inv && { total: inv.total, tipos: inv.tipos, debiles: inv.debiles },
        hist: (mcWorld().ntHist || []).map(h => ({ name: h.name, teams: (h.teams || []).length, champ: h.champ, runner: h.runner, final: h.final })), clas: Object.fromEntries(Object.entries((mcWorld().int || {}).clas || {}).map(([k, v]) => [k, v.length])),
        comps: ((mcWorld().int || {}).comps || []).map(c => ({ id: c.id, fases: c.st.map(S => S.n + ':' + (S.k === 'g' ? S.fx.filter(f => f[3] != null).length + '/' + S.fx.length : S.t.filter(t => t[2] != null).length + '/' + S.t.length)) })),
        juv: career.academyPlayers.filter(p => p.cantera === career.season).length, juvFake: career.academyPlayers.filter(p => mcIsFakePlayerName(p.name)).length,
        noticias: (MC12.news() || []).filter(n => /Mercado de pases|Mercado de invierno|Tu liga|Mercado mundial/.test(n.kick || '')).map(n => n.title),
        euro: (mcWorld().ntHist || []).find(h => /Eurocopa 2028/.test(h.name)) || null } });
    r.brecha = await brecha(); out.mundo.brecha.push(r.brecha); out.mundo.juveniles.push(r.juv); out.mundo.temporadas.push(r);
    const v = r.verano, i = r.invierno;
    ok(v && v.tipos.traspaso >= 250 && v.total >= 500 && v.total <= 1500, `6: T${t + 1} mercado de verano con cantidad no realista: ${JSON.stringify(v && { total: v.total, tipos: v.tipos })}`);
    ok(i && i.total > 50 && i.total < 200, `6: T${t + 1} mercado de invierno con cantidad no realista: ${JSON.stringify(i && { total: i.total, tipos: i.tipos })}`);
    ok(v && v.debiles && v.debiles.n > 0 && v.debiles.mejoran / v.debiles.n >= .25 && v.debiles.suben > 0, `6: T${t + 1} los clubes no reforzaron sus puestos débiles: ${JSON.stringify(v && v.debiles)}`);
    ok(r.juv >= 2 && !r.juvFake, `5: T${t + 1} no llegaron juveniles nuevos de la cantera (${r.juv})`);
    ok(r.noticias.length >= 6 && /traspasos entre clubes/.test(r.noticias[0]), `6: T${t + 1} no hay noticias de los traspasos de la IA: ${JSON.stringify(r.noticias.slice(0, 3))}`);
  }
  const T = out.mundo.temporadas, H = T[2].hist, has = re => H.find(h => re.test(h.name));
  /* el efecto del mercado se mide en cada ventana (antes y después de los traspasos, todos los clubes): la brecha del
     mundo entre temporadas también incluye el envejecimiento (que no depende del mercado) y se muestra como dato */
  const vent = out.mundo.temporadas.flatMap(t => [t.verano, t.invierno]).filter(Boolean).map(v => (v.debiles || {}).brecha);
  ok(vent.length === 6 && vent.every(b => b && b[1] < b[0]), '6: en alguna ventana el mercado no achicó la brecha entre la línea más débil y el once: ' + JSON.stringify(vent));
  ok(out.mundo.juveniles[0] >= 2, '5: la primera camada de juveniles no llegó');
  for (const re of [/Nations League 2026/, /Africana de Naciones 2027/, /Copa Oro.*2027/, /Asiática 2027/, /Eurocopa 2028/, /Copa América 2028/, /Africana de Naciones 2029/, /Copa Oro.*2029/, /Nations League 2028/])
    ok(has(re) && has(re).champ && has(re).runner && has(re).final, `3: no se completó ${re} en las 3 temporadas`);
  const ca = has(/Copa América 2028/), eu = has(/Eurocopa 2028/);
  ok(ca && ca.teams === 16, '3: la Copa América 2028 no tuvo 16 selecciones: ' + JSON.stringify(ca));
  ok(eu && eu.teams === 24 && T[1].clas.euro2028 >= 20, '3: la Eurocopa 2028 no salió de sus eliminatorias: ' + JSON.stringify({ eu: eu && eu.teams, clas: T[1].clas }));
  const elwc = T[2].comps.find(c => c.id === 'elwc2030'); ok(elwc && elwc.fases.some(f => /CONMEBOL/.test(f) && !/:0\//.test(f)), '3: las eliminatorias al Mundial 2030 no están en juego: ' + JSON.stringify(elwc));
  /* Mundial y Copa América completos con su formato real */
  out.torneos = await page.evaluate(() => { const f = (t, y) => { const cp = MCInter.torneoCompleto(t, y); let n = 0; cp.st.forEach(S => { if (S.k === 'g') n += S.fx.filter(f => f[3] != null).length; else n += S.t.filter(t => t[2] != null).length });
      return { name: cp.name, teams: cp.teams.length, grupos: cp.st[0].g.length, fases: cp.st.map(S => S.n), partidos: n, champ: cp.champ, runner: cp.runner, tercero: cp.tercero || null } };
    return { wc: f('wc', 2030), ca: f('ca', 2028) } });
  const W = out.torneos.wc, C = out.torneos.ca;
  ok(W.teams === 48 && W.grupos === 12 && W.partidos === 104 && W.fases.join('|') === 'Fase de grupos|Dieciseisavos de final|Octavos de final|Cuartos de final|Semifinales|Final' && W.champ && W.tercero, '3: el Mundial no tiene el formato real (48, 12 grupos, 104 partidos): ' + JSON.stringify(W));
  ok(C.teams === 16 && C.grupos === 4 && C.partidos === 32 && C.champ && C.tercero, '3: la Copa América no tiene el formato real (16, 4 grupos, 32 partidos): ' + JSON.stringify(C));
  out.kb = await page.evaluate(() => Math.round(JSON.stringify(career).length * 2 / 1024));
  ok(out.kb <= 1100, `la partida después de 3 temporadas pesa ${out.kb} KB (tope 1100)`);
  await ctx.close();
}

/* ===================== C) pantallas ===================== */
const revisar = pg => pg.evaluate(() => {
  const W = document.documentElement.clientWidth, vis = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > .05 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < W };
  const rgb = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0] / 255, g: v[1] / 255, b: v[2] / 255, a: v.length > 3 ? v[3] : 1 } };
  const oro = s => { const c = rgb(s); if (!c || c.a < .5) return false; const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b), k = mx - mn, l = (mx + mn) / 2; if (k < .3 || l < .32 || l > .9) return false; let h = mx === c.r ? ((c.g - c.b) / k) % 6 : mx === c.g ? (c.b - c.r) / k + 2 : (c.r - c.g) / k + 4; h *= 60; if (h < 0) h += 360; return h >= 30 && h <= 56 };
  /* 13.0 (estadio): el amarillo #F2C230 es el acento único (pestaña activa, AVANZAR, puntos del carrusel, estado elegido);
     lo que no puede haber es otro dorado (degradés de oro, ocres) fuera de la acción principal */
  const acento = s => { const c = rgb(s); return !!c && Math.abs(c.r * 255 - 242) <= 8 && Math.abs(c.g * 255 - 194) <= 8 && Math.abs(c.b * 255 - 48) <= 10 }, oroOtro = s => oro(s) && !acento(s);
  const raiz = [...document.querySelectorAll('.ecHoja,.ebPan')].filter(vis).pop() || document.querySelector('.page.active') || document.body;
  const todos = [...raiz.querySelectorAll('*')].filter(vis);
  const scrollX = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return true } return false };
  const fuera = todos.filter(e => { const r = e.getBoundingClientRect(); return r.right > W + 1 && !scrollX(e) }).map(e => e.tagName + '.' + (typeof e.className === 'string' ? e.className.split(' ')[0] : ''));
  const filas = todos.filter(e => e.getAttribute('role') === 'tablist'); const anid = filas.filter(f => !filas.some(g => g !== f && g.contains(f)));
  const PRI = '[data-pri], .eb-pri, .m12-cta, .pp, .gold, .btn.primary';
  const dorados = todos.filter(e => { const c = getComputedStyle(e); if (e.closest(PRI)) return false; if (e.closest('canvas,svg,.badge-wrap,.club-badge,.m12-av,.flag,img,.ecFlag')) return false;
    return oroOtro(c.backgroundColor) || /gradient/.test(c.backgroundImage) && (c.backgroundImage.match(/rgba?\([^)]+\)/g) || []).some(oroOtro) }).map(e => e.tagName + '.' + (typeof e.className === 'string' ? e.className.split(' ').slice(0, 2).join('.') : ''));
  const rayas = todos.filter(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (e.closest(PRI)) return false; const fina = (r.height <= 4 && r.width >= 24) || (r.width <= 4 && r.height >= 24); if (fina && oro(c.backgroundColor)) return true;
    return ['Top', 'Bottom', 'Left', 'Right'].some(s => parseFloat(c['border' + s + 'Width']) >= 1 && oro(c['border' + s + 'Color'])) && !e.matches('button,a,input,select,[role=tab]') }).map(e => e.tagName + '.' + (typeof e.className === 'string' ? e.className.split(' ')[0] : ''));
  return { fuera: fuera.slice(0, 6), nFuera: fuera.length, ancho: document.documentElement.scrollWidth > W + 1, filas: anid.length, dorados: dorados.slice(0, 8), nDorados: dorados.length, rayas: rayas.slice(0, 6) } });
const PANTALLAS = [
  ['01-calendario-marcado', () => { go('league'); MC12.lg('calendar'); const E = MC12.calEvents(), p = E.map((e, i) => [e, i]).filter(x => !x[0].played); MCCal.sel(p[2][1]) }],
  ['02-rival', () => { const E = MC12.calEvents(); MCCal.rival(E.findIndex(e => !e.played) + 2) }],
  ['03-otras-ligas-tabla', () => { MCCal.cerrar(); MCCal.limpiar(); MCOtras.ver('L:Inglaterra') }],
  ['04-otras-ligas-resultados', () => MCOtras.tab('res')],
  ['05-otras-ligas-estadisticas', () => MCOtras.tab('est')],
  ['06-copa-continental', () => MCOtras.ver('C:lib')],
  ['07-internacional', () => { MCOtras.cerrar(); MCInter.abrir('comp') }],
  ['08-nations-league', () => MCInter.ver(mcWorld().int.comps[0].id)],
  ['09-ranking', () => MCInter.abrir('rank')],
  ['10-ofertas-seleccion', () => { MCInter.ofertas(career, true); MCInter.abrir('sel') }],
  ['11-mi-seleccion', () => { MCInter.aceptar(mcWorld().int.of.l[0]); MCInter.abrir('sel') }],
  ['12-juveniles', () => { MCInter.cerrar(); MCCantera.abrir(); MCCantera.tab('juv') }],
  ['13-reserva', () => { const p = career.players.slice().sort((a, b) => a.rating - b.rating)[0]; MCCantera._bajar(p.id); MCCantera.tab('res') }],
  ['14-ceder', () => { const r = career.reserva[0]; MCCantera.elegir(r.id, 'r') }],
  ['15-plantel', () => { MCCantera.cerrar(); go('squad') }]
];
out.pantallas = {};
for (const [w, h] of [[390, 844], [1280, 800]]) for (const modo of ['oscuro', 'claro']) {
  const { ctx, page } = await nueva({ width: w, height: h }, modo); const r = out.pantallas[`${w}-${modo}`] = {};
  await crear(page, 'River Plate', 'Argentina');
  await page.evaluate(() => { const E = MC12.calEvents(); MCCal.simularHasta(E.findIndex(e => e.key !== 'liga' && !e.played) + 1, { sinPantalla: true }); let g = 0; while (career.round < 9 && g++ < 30) { openMatch(); mcSimEnd(); match.finished = true } });
  for (const [n, fn] of PANTALLAS) {
    try { await page.evaluate(fn) } catch (e) { ok(false, `${w}/${modo} ${n}: no se pudo abrir (${e.message.slice(0, 100)})`) }
    await page.waitForTimeout(300); await page.evaluate(() => document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ecAviso').forEach(x => x.remove()));
    const v = await revisar(page); r[n] = v; await page.screenshot({ path: `${DIR}${w}-${modo}-${n}.png` });
    ok(!v.ancho && !v.nFuera, `${w}/${modo} ${n}: se sale del ancho (${v.nFuera}: ${v.fuera.join(',')})`);
    ok(v.filas <= 1, `${w}/${modo} ${n}: ${v.filas} filas de pestañas`);
    ok(v.nDorados <= 2, `${w}/${modo} ${n}: dorado fuera de la acción principal (${v.nDorados}: ${v.dorados.join(',')})`);
    ok(!v.rayas.length, `${w}/${modo} ${n}: rayas amarillas (${v.rayas.join(',')})`);
  }
  await ctx.close();
}
await browser.close();
if (errores.length) fallas.push(`${errores.length} errores de JavaScript: ${errores.slice(0, 5).join(' | ')}`);
out.fallas = fallas; out.errores = errores.slice(0, 20); out.ok = !fallas.length;
mkdirSync('tests/out', { recursive: true }); writeFileSync('tests/out/etapa-c.json', JSON.stringify(out, null, 1));
console.log(`ETAPA C · ${out.ok ? 'OK' : 'FALLÓ'}`);
console.log(`1) calendario: marcadas ${out.cal.marcadas} · simuladas ${out.cal.despues - out.cal.antes} · rival pos ${out.rival.d.pos}º GRL ${out.rival.d.grl} forma ${out.rival.d.forma.join('')} · hasta la fecha ${out.rival.j + 1}: ${out.rival.hasta && out.rival.noMas ? 'sí' : 'NO'}`);
console.log(`2) otras ligas: tabla ${out.otras.filas} (1º ${out.otras.primero} = ${out.otras.ftPrimero}) · resultados ${out.otras.conRes} · goleadores ${out.otras.gol} · ${out.otras.opts} ligas y copas`);
if (out.mundo) { out.mundo.temporadas.forEach((t, i) => console.log(`6) T${i + 1} (${t.s}): verano ${t.verano && t.verano.total} ${JSON.stringify(t.verano && t.verano.tipos)} débiles ${t.verano && t.verano.debiles.mejoran}/${t.verano && t.verano.debiles.n} (+${t.verano && t.verano.debiles.suben}) · invierno ${t.invierno && t.invierno.total} · juveniles nuevos ${t.juv}`));
  console.log(`6) brecha línea débil vs once por ventana (antes→después): ${out.mundo.temporadas.flatMap(t => [t.verano, t.invierno]).filter(Boolean).map(v => ((v.debiles || {}).brecha || []).join('→')).join(' · ')} · entre temporadas (incluye envejecimiento): ${out.mundo.brecha.join(' → ')}`); console.log('3) torneos: ' + out.mundo.temporadas[2].hist.map(h => `${h.name}: ${h.champ}`).join(' · ')) }
if (out.torneos) console.log(`3) Mundial: ${out.torneos.wc.teams} equipos, ${out.torneos.wc.grupos} grupos, ${out.torneos.wc.partidos} partidos, campeón ${out.torneos.wc.champ} · Copa América: ${out.torneos.ca.teams}, ${out.torneos.ca.partidos} partidos, campeón ${out.torneos.ca.champ}`);
if (out.sel) console.log(`4) selección: ofertas ${out.sel.of.join(', ')} (rep ${out.sel.rep}) · dirige ${out.sel.nat} · convocados del club ${out.sel.conv ? out.sel.conv.length : 0} (ausentes en el once: ${out.sel.ausente}) · IA ${JSON.stringify(out.sel.iaFuera)} · partido v3 ${out.selRes ? JSON.stringify(out.selRes.res) : '—'}`);
console.log(`5) cantera: ${out.cant.juv} juveniles (${out.cant.ej.join(' | ')}) · cedido ${out.cant.cedido} a ${out.cant.a}: en su plantel ${out.cant.enClub ? 'sí' : 'NO'}, volvió ${out.cantVuelta.vuelve ? 'sí' : 'NO'}`);
console.log(`partida tras 3 temporadas: ${out.kb} KB`);
fallas.forEach(f => console.log('FALLA: ' + f));
process.exit(out.ok ? 0 : 1);
