/* MODO CARRERA · ZONA DE UN TORNEO PERSONALIZADO (12.16)
   A) Torneo de grupos + eliminatorias de 32 equipos creado con el asistente (8 grupos de 4, pasan 2).
   B) Editar un equipo (táctica, formación, alineación y pateador de penales) y comprobar que se respeta en el torneo:
      en el partido siguiente simulado (motor v2) y en uno jugado con ▶ (motor v3).
   C) Se juega completo hasta el campeón: fechas con "Simular fecha" y partidos con ▶ (Simular partido, Partido
      completo y Mejores jugadas en la MISMA pantalla del partido del modo carrera, MCPartido); el campeón sale en Partidos y en el Cuadro.
   D) Ningún botón muerto: en cada pantalla (Partidos, Tabla, Calendario, Equipos, Editar equipo y sus 4 sub-pantallas,
      Ajustes, Eliminatorias, Resumen del partido, Cuadro, Menú ⋮ y la Previa) se toca cada botón, uno por uno, con el
      torneo restaurado antes de cada toque, y tiene que pasar algo (cambia la pantalla, se baja un archivo, se abre
      el selector de imagen o aparece un aviso). Más los selectores (grupo, ver cuadro, roles, pasar a…).
   E) Capturas de cada pantalla (tests/out/zona-*.png) y comparación con las 10 referencias (tests/out/comparar-zona-*.png).
   Uso: node tests/zona-torneo.mjs <url>                                                                          */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const fallas = [], out = {}, errores = [];
const ok = (c, m) => { if (!c) fallas.push(m) };
mkdirSync('tests/out', { recursive: true });
const browser = await chromium.launch();
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAHklEQVR4nGP4z8BAEhoVPapgVMGoglEFowpGFQwqBQDyXH+R+6uQbQAAAABJRU5ErkJggg==', 'base64');
async function nueva(vp) {
  const ctx = await browser.newContext({ viewport: vp || { width: 393, height: 852 }, acceptDownloads: true }); const page = await ctx.newPage();
  page.on('pageerror', e => errores.push(e.message)); page.on('dialog', d => d.accept());
  await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
  await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1500);
  await page.evaluate(() => { localStorage.removeItem('mc_torneos_v1'); localStorage.removeItem('mc_ver_partido') });
  return { ctx, page };
}
const P = await nueva(); const page = P.page;
const V = () => page.evaluate(() => (document.getElementById('mcTor') || {}).textContent || '');
const est = () => page.evaluate(() => { const T = MCTorneos.obtener(MCTorneos._int.V().id); return T ? { id: T.id, jugadas: T.estado.jugadas, campeon: T.estado.campeon, fi: T.estado.fi, pre: Object.keys(T.pre || {}), det: Object.keys(T.det || {}).length } : null });

/* ---------- A) 32 equipos con el asistente ---------- */
const A = out.A = {};
await page.evaluate(() => MCTorneos.abrir({ nuevo: true })); await page.waitForSelector('#mcTor .pasos');
await page.fill('#mcTor #tNom', 'Mi Torneo'); await page.click('#mcTor .tp:has-text("Torneo Mixto")');
{ const n = +(await page.$$eval('#mcTor .stp b', L => L[1].textContent)); for (let i = n; i < 32; i++) await page.click('#mcTor button[aria-label="Más equipos"]'); for (let i = n; i > 32; i--) await page.click('#mcTor button[aria-label="Menos equipos"]') }
await page.click('#mcTor .nav2 .sig'); await page.click('#mcTor .bt2 button:has-text("Al azar")'); await page.click('#mcTor .nav2 .sig');
await page.click('#mcTor .tp:has-text("Grupos")');
for (let i = 0; i < 12 && +(await page.$eval('#mcTor .op:has-text("Grupos") .stp b', b => b.textContent)) < 8; i++) await page.click('#mcTor .op:has-text("Grupos") .stp button >> nth=1');
await page.click('#mcTor .nav2 .sig'); await page.selectOption('#mcTor .tg .selx select', { index: 1 });
await page.click('#mcTor .sig.fin'); await page.waitForTimeout(300);
Object.assign(A, await page.evaluate(() => { const v = MCTorneos._int.V(), T = MCTorneos.obtener(v.id), S = T.estado; return { id: T.id, equipos: S.equipos.length, tipo: S.desc.tipo, grupos: S.desc.grupos && S.desc.grupos.cantidad, clasifican: S.desc.grupos && S.desc.grupos.clasifican, motor: T.motor, club: T.club, vista: v.vista } }));
ok(A.equipos === 32 && A.tipo === 'grupos-ko' && A.grupos === 8 && A.clasifican === 2 && A.motor === 'v2' && A.vista === 'ver', 'A: el torneo de 32 no se creó como se pidió: ' + JSON.stringify(A));
const snap = () => page.evaluate(() => localStorage.getItem('mc_torneos_v1'));
const restaurar = s => page.evaluate(s => { localStorage.setItem('mc_torneos_v1', s) }, s);
const abrirZ = (sub) => page.evaluate(([id, sub]) => { MCTorneos.cerrar(); MCTorneos.abrir(); MCTorneos._ver(id, sub || 'partidos') }, [A.id, sub]);
const capturar = async (nombre, pg) => { pg = pg || page; await pg.waitForTimeout(120); await pg.screenshot({ path: `tests/out/${nombre}.png` }) };
await capturar('zona-cel-00-partidos-inicio');

/* ---------- B) editar un equipo y que se respete ---------- */
const B = out.B = {};
await page.click('#mcTor .ztabs button:has-text("Equipos")');
const club = A.club; B.club = club;
await page.fill('#mcTor .zbus input', club); await page.waitForTimeout(150); await page.click('#mcTor .zeq button:has-text("Editar") >> nth=0');
ok(/Editar equipo/.test(await V()) && (await V()).includes(club), 'B: Editar no abrió el equipo');
await capturar('zona-cel-05-editar');
await page.click('#mcTor .zop:has-text("Tácticas")'); await capturar('zona-cel-05c-tacticas');
await page.click('#mcTor .zforms button:has-text("4-4-2") >> nth=0'); await page.click('#mcTor .zest button:has-text("Contraataque")');
await page.$eval('#mcTor .zsl input >> nth=0', e => { e.value = '80'; e.dispatchEvent(new Event('change')) }).catch(async () => { const s = await page.$('#mcTor .zsl input'); await s.evaluate(e => { e.value = '80'; e.dispatchEvent(new Event('change')) }) });
await page.click('#mcTor .zsubh button');
await page.click('#mcTor .zop:has-text("Alineación")'); await capturar('zona-cel-05a-alineacion');
const xi0 = await page.evaluate(() => MCTorneos._int.V().z.ed.draft.xi.slice());
await page.click('#mcTor .zpj >> nth=10'); await page.click('#mcTor .zjg >> nth=0');
const xi1 = await page.evaluate(() => MCTorneos._int.V().z.ed.draft.xi.slice());
B.entra = xi1.find(n => !xi0.includes(n)); B.sale = xi0.find(n => !xi1.includes(n));
ok(B.entra && B.sale, 'B: el cambio de titular no funcionó');
await page.click('#mcTor .zpj >> nth=1'); await page.click('#mcTor .zpj >> nth=2');
const xi2 = await page.evaluate(() => MCTorneos._int.V().z.ed.draft.xi.slice()); ok(xi2[1] === xi1[2] && xi2[2] === xi1[1], 'B: intercambiar dos titulares no funcionó');
await page.click('#mcTor .zsubh button');
await page.click('#mcTor .zop:has-text("Plantilla")'); await capturar('zona-cel-05b-plantilla'); await page.click('#mcTor .zsubh button');
await page.click('#mcTor .zop:has-text("Capitán")'); await capturar('zona-cel-05d-roles');
const opts = await page.$$eval('#mcTor .zrol >> nth=1 >> select option', L => L.map(o => o.value).filter(Boolean)); B.penales = opts[opts.length - 1];
await page.selectOption('#mcTor .zrol >> nth=1 >> select', B.penales); await page.selectOption('#mcTor .zrol >> nth=0 >> select', opts[0]);
await page.click('#mcTor .zsubh button'); await page.click('#mcTor .zsim:has-text("Guardar cambios")');
B.guardado = await page.evaluate(([id, c]) => MCTorneos.obtener(id).eq[c], [A.id, club]);
ok(B.guardado && B.guardado.form === '4-4-2' && B.guardado.estilo === 'Contraataque' && B.guardado.penales === B.penales && B.guardado.xi.includes(B.entra) && +B.guardado.mentalidad === 80, 'B: la edición no se guardó: ' + JSON.stringify(B.guardado));
/* otros clubes no cambian */
B.otro = await page.evaluate(([id, c]) => { const T = MCTorneos.obtener(id); const o = T.estado.equipos.find(x => x !== c); return MCTorneos._zona._cfgDe(T, o).form }, [A.id, club]); ok(B.otro === '4-3-3', 'B: la edición tocó a otro club');
/* se respeta en la simulación (v2) */
await page.click('#mcTor .ztabs button:has-text("Partidos")'); await page.click('#mcTor .zsim:has-text("Simular fecha")');
B.v2 = await page.evaluate(([id, c]) => { const T = MCTorneos.obtener(id); const k = Object.keys(T.det).find(k => k.startsWith('0|') && k.split('|').slice(1).includes(c)); const d = T.det[k]; const s = k.split('|')[1] === c ? 0 : 1;
  return { k, motor: d.m, form: d.f[s], xi: d.xi[s] } }, [A.id, club]);
ok(B.v2.motor === 'v2' && B.v2.form === '4-4-2' && B.v2.xi.includes(B.entra) && !B.v2.xi.includes(B.sale), 'B: la simulación v2 no respetó el equipo editado: ' + JSON.stringify(B.v2));
B.equipoV3 = await page.evaluate(([id, c]) => { const T = MCTorneos.obtener(id); const E = MCTorneos._zona._equipoDe(T, c); return { form: E.tac.formation, estilo: E.tac.style, mentalidad: E.tac.mentality, pen: (E.players.find(p => p.pen) || {}).name } }, [A.id, club]);
ok(B.equipoV3.form === '4-4-2' && B.equipoV3.estilo === 'Contraataque' && B.equipoV3.pen === B.penales, 'B: el equipo para el motor no lleva la edición: ' + JSON.stringify(B.equipoV3));
await capturar('zona-cel-01-partidos');

/* ---------- C) jugar con ▶ y simular hasta el campeón ---------- */
const C = out.C = { jugadosV3: [], fechas: 0 };
/* 12.19: ▶ → previa → JUGAR abre la MISMA pantalla del partido del modo carrera (MCPartido) con su menú; se elige el modo
   ahí. Partido completo / Mejores jugadas: se controla que la cancha 2D corra y se simula hasta el final (la prueba
   completa en vivo hasta el 90 está en tests/partido-igual.mjs). */
async function jugarCarrera(modo) {
  await page.click('#mcTor .zsim:has-text("JUGAR")'); await page.waitForSelector('#sheet .vp #vpJugar', { timeout: 20000 });
  await page.click(`#sheet .vp-op[data-m="${modo}"]`); if (modo === 'completo') await page.$eval('#vpRango', e => { e.value = '3'; e.dispatchEvent(new Event('input')) });
  await page.click('#vpJugar');
  if (modo === 'completo') { await page.waitForFunction(() => match && match.minute > 0, null, { timeout: 60000 }).catch(() => { }); const v = await page.evaluate(() => ({ min: match.minute, v3: !!(MC2D.estado && MC2D.estado().v3), cv: !!document.querySelector('#m2dHost canvas.m2d') }));
    C['partido_' + modo] = v; ok(v.v3 && v.cv && v.min > 0, 'C: la cancha del partido no corrió en ' + modo + ': ' + JSON.stringify(v)); await capturar('zona-cel-12-partido');
    await page.evaluate(() => mcSimEnd()) }
  await page.waitForFunction(() => MCPartido.estado() && MCPartido.estado().res, null, { timeout: 60000 });
  C.ultimo = await page.evaluate(() => { const r = MCPartido.estado().res, v = r.v3 || {}; return { titulares: (v.jugadores || []).filter(j => j.entro === 0 || j.entro == null).map(j => [j.equipo, j.nombre]), estado: MCPartido.estado().club } });
  await page.click('#mcPartBarra button'); await page.waitForSelector('#mcTor .zsc2', { timeout: 30000 });
}
async function jugarPlay(modo) {
  const fila = await page.$(`#mcTor .zfx:has(.zpl)`); if (!fila) return null;
  const par = await fila.evaluate(f => [...f.querySelectorAll('.e b')].map(b => b.textContent));
  await (await fila.$('.zpl')).click(); await page.waitForSelector('#mcTor .zvp');
  if (modo === 'completo') await capturar('zona-cel-11-previa');
  await jugarCarrera(modo);
  const r = await page.evaluate(par => { const v = MCTorneos._int.V(), T = MCTorneos.obtener(v.id), d = T.pre[par[0] + '|' + par[1]]; return d ? { m: d.m, gh: d.gh, ga: d.ga, vivo: d.vivo, form: d.f } : null }, par);
  C.jugadosV3.push({ par, modo, r }); ok(r && r.m === 'v3' && r.vivo === 1, 'C: el partido jugado con ▶ no quedó guardado con el motor v3: ' + JSON.stringify(r));
  await page.click('#mcTor .zatr'); return { par, r };
}
/* jornada 2: tres partidos con ▶ (simular, completo, mejores); uno es del club editado si se puede */
const conClub = await page.$(`#mcTor .zfx:has(.zpl):has-text("${club}")`);
if (conClub) { const par = await conClub.evaluate(f => [...f.querySelectorAll('.e b')].map(b => b.textContent)); await (await conClub.$('.zpl')).click(); await page.waitForSelector('#mcTor .zvp');
  await jugarCarrera('simular');
  C.v3Club = await page.evaluate(([par, c]) => { const T = MCTorneos.obtener(MCTorneos._int.V().id); const d = T.pre[par[0] + '|' + par[1]]; const s = par[0] === c ? 0 : 1; return { m: d.m, form: d.f[s], xi: d.xi[s], pen: (d.eq[s].players.find(p => p.pen) || {}).name, estilo: d.eq[s].tac.style } }, [par, club]);
  C.v3Club.jugo = C.ultimo.titulares.filter(x => x[0] === (par[0] === club ? 0 : 1)).map(x => x[1]);
  ok(C.v3Club.m === 'v3' && C.v3Club.form === '4-4-2' && C.v3Club.xi.includes(B.entra) && C.v3Club.jugo.includes(B.entra) && C.v3Club.pen === B.penales && C.v3Club.estilo === 'Contraataque', 'C: el partido v3 no respetó el equipo editado: ' + JSON.stringify(C.v3Club));
  await page.click('#mcTor .zatr') }
await jugarPlay('completo'); await jugarPlay('mejores'); await jugarPlay('simular');
const preAntes = (await est()).pre.length; C.preAntes = preAntes;
await capturar('zona-cel-01b-partidos-jugados');
await page.click('#mcTor .zsim:has-text("Simular fecha")'); C.fechas++;
C.consumidos = await page.evaluate(() => { const T = MCTorneos.obtener(MCTorneos._int.V().id); return { pre: Object.keys(T.pre).length, v3: Object.values(T.det).filter(d => d.m === 'v3').length } });
ok(C.consumidos.pre === 0 && C.consumidos.v3 === preAntes, 'C: los partidos jugados con ▶ no entraron en la fecha: ' + JSON.stringify(C.consumidos));
/* resumen de un partido v3: pestañas y "Ver resumen del partido" (vuelve a armar la cinta: mismo resultado) */
await page.click('#mcTor .zant'); await page.waitForTimeout(100);
{ const fila = (await page.$$('#mcTor .zsc'))[0]; await fila.click(); await page.waitForSelector('#mcTor .zsc2');
  for (const t of ['Estadísticas', 'Alineaciones', 'Eventos', 'Comentarios', 'Resumen']) { await page.click(`#mcTor .zrtabs button:has-text("${t}")`); C['tab' + t] = await page.$eval('#mcTor .zrtabs button.on', b => b.textContent) === t; ok(C['tab' + t], 'C: la pestaña ' + t + ' del resumen no abrió') } }
{ const L = await page.evaluate(() => { const T = MCTorneos.obtener(MCTorneos._int.V().id); return Object.entries(T.det).filter(([k, d]) => d.m === 'v3').map(([k]) => k.split('|')) });
  const [j, h, a] = L[0]; await page.evaluate(([j, h, a]) => { const v = MCTorneos._int.V(); v.z.res = { j: +j, h, a }; v.z.rt = 'resumen'; MCTorneos._int.render() }, [j, h, a]);
  /* 12.19: los partidos jugados en vivo (con cambios y tácticas del usuario) no se pueden repetir igual: se ve el relato */
  await page.click('#mcTor .zres-v'); await page.waitForTimeout(400);
  C.cinta = await page.evaluate(() => ({ rt: MCTorneos._int.V().z.rt, puntitos: !!document.querySelector('.zvisor'), visorViejo: typeof window.MCVisorV3 !== 'undefined' }));
  ok(C.cinta.rt === 'coment' && !C.cinta.puntitos && !C.cinta.visorViejo, 'C: "Ver el relato del partido" no mostró el relato (o sigue el visor de puntitos): ' + JSON.stringify(C.cinta));
  await page.click('#mcTor .zatr') }
/* fecha 3 de grupos simulada; después, eliminatorias con un ▶ en cada ronda */
let guard = 0;
while (!(await est()).campeon && guard++ < 20) {
  const e = await est();
  if (e.fi === 1 && await page.$('#mcTor .zfx .zpl')) await jugarPlay('simular');
  await page.click('#mcTor .zsim:has-text("Simular fecha")'); C.fechas++;
  if (e.fi === 1 && !C.capElim) { C.capElim = 1 }
}
const fin = await est(); C.campeon = fin.campeon; C.jugadas = fin.jugadas;
ok(!!fin.campeon && fin.jugadas === 7, 'C: el torneo no terminó con campeón en 7 fechas (3 de grupos + octavos, cuartos, semis y final): ' + JSON.stringify(fin));
C.campeonEnPantalla = (await V()).includes(fin.campeon) && !!(await page.$('#mcTor .zcamp')); ok(C.campeonEnPantalla, 'C: el campeón no se ve en Partidos');
C.totales = await page.evaluate(() => { const T = MCTorneos.obtener(MCTorneos._int.V().id); const d = Object.values(T.det); return { partidos: d.length, v3: d.filter(x => x.m === 'v3').length, v2: d.filter(x => x.m === 'v2').length, conGoles: d.filter(x => x.ev.some(e => e[1] === 'g')).length, conStats: d.filter(x => x.st && x.st.pos && x.st.tir).length, conDest: d.filter(x => x.dest && x.dest.length).length } });
ok(C.totales.partidos === 63 && C.totales.conStats === 63 && C.totales.conDest === 63 && C.totales.v3 >= 7, 'C: faltan detalles de partidos (63 = 48 de grupos + 15 de eliminatorias): ' + JSON.stringify(C.totales));
await capturar('zona-cel-01c-campeon');

/* ---------- D) ningún botón muerto ---------- */
const D = out.D = { pantallas: {}, muertos: [] };
const base = await snap();
let evento = '';
page.on('download', () => { evento = 'descarga' });
page.on('filechooser', fc => { evento = 'imagen'; fc.setFiles({ name: 'logo.png', mimeType: 'image/png', buffer: PNG }).catch(() => { }) });
const firma = () => page.evaluate(() => { const el = document.getElementById('mcTor'); const t = el ? el.innerHTML : 'CERRADO'; let h = 0; for (let i = 0; i < t.length; i++)h = (h * 31 + t.charCodeAt(i)) | 0;
  return h + '|' + document.querySelectorAll('.ztoast,.x-toast,.zcarga').length + '|' + (el ? el.scrollTop : 0) + '|' + (window.MCPartido && MCPartido.activo() ? 'partido' : '') });
async function barrer(nombre, ir, sel) {
  sel = sel || '#mcTor button, #mcTor a.zlg';
  await restaurar(base); await ir(); const n = await page.$$eval(sel, L => L.length); const R = { botones: 0, vivos: 0, activos: 0, deshab: 0 };
  for (let i = 0; i < n; i++) {
    await restaurar(base); await ir(); const els = await page.$$(sel); const el = els[i]; if (!el) continue;
    const inf = await el.evaluate(e => ({ dis: e.disabled, on: e.classList.contains('on'), txt: (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40), vis: !!(e.offsetWidth || e.offsetHeight) }));
    if (!inf.vis) continue; R.botones++;
    if (inf.dis) { R.deshab++; continue } if (inf.on) { R.activos++; continue }
    const antes = await firma(); evento = '';
    try { await el.click({ timeout: 3000 }) } catch (e) { D.muertos.push(`${nombre}: "${inf.txt}" (no se pudo tocar)`); continue }
    await page.waitForTimeout(160); let despues = await firma();
    if (despues === antes && !evento) { await page.waitForTimeout(500); despues = await firma() }
    if (despues !== antes || evento) R.vivos++; else D.muertos.push(`${nombre}: "${inf.txt}"`);
    await page.evaluate(() => { document.querySelectorAll('.ztoast').forEach(t => t.remove()); });
    await page.evaluate(() => { if (window.MCPartido && MCPartido.activo()) { try { closeModal() } catch (e) { } MCPartido.terminar() } });
  }
  D.pantallas[nombre] = R; return R }
/* un torneo a mitad de camino (jornada 2 de grupos) para Partidos / previa, y el terminado para el resto */
const mitad = await page.evaluate(id => { const N = MCTorneos.duplicar(id); MCTorneos.renombrar(N.id, 'Mi Torneo'); MCTorneos.jugarFecha(N.id); return N.id }, A.id);
const baseMitad = await snap();
const irM = sub => page.evaluate(([id, sub]) => { MCTorneos.cerrar(); MCTorneos.abrir(); MCTorneos._ver(id, sub || 'partidos') }, [mitad, sub]);
/* igual que barrer(), pero sobre el torneo a mitad de camino */
async function barrer2(nombre, ir, sel) { const tmp = { v: baseMitad };
  sel = sel || '#mcTor button, #mcTor a.zlg';
  await restaurar(tmp.v); await ir(); const n = await page.$$eval(sel, L => L.length); const R = { botones: 0, vivos: 0, activos: 0, deshab: 0 };
  for (let i = 0; i < n; i++) {
    await restaurar(tmp.v); await ir(); const el = (await page.$$(sel))[i]; if (!el) continue;
    const inf = await el.evaluate(e => ({ dis: e.disabled, on: e.classList.contains('on'), txt: (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40), vis: !!(e.offsetWidth || e.offsetHeight) }));
    if (!inf.vis) continue; R.botones++; if (inf.dis) { R.deshab++; continue } if (inf.on) { R.activos++; continue }
    const antes = await firma(); evento = '';
    try { await el.click({ timeout: 3000 }) } catch (e) { D.muertos.push(`${nombre}: "${inf.txt}" (no se pudo tocar)`); continue }
    await page.waitForTimeout(160); let despues = await firma(); if (despues === antes && !evento) { await page.waitForTimeout(500); despues = await firma() }
    if (despues !== antes || evento) R.vivos++; else D.muertos.push(`${nombre}: "${inf.txt}"`);
    await page.evaluate(() => { if (window.MCPartido && MCPartido.activo()) { try { closeModal() } catch (e) { } MCPartido.terminar() } });
    await page.evaluate(() => { document.querySelectorAll('.ztoast').forEach(t => t.remove()) });
  }
  D.pantallas[nombre] = R; return R }
await barrer2('1 Partidos', () => irM('partidos'));
await barrer2('Previa', async () => { await irM('partidos'); await page.click('#mcTor .zpl >> nth=0'); await page.waitForSelector('#mcTor .zvp') });
await barrer2('2 Tabla', () => irM('tabla'));
await barrer2('3 Calendario', () => irM('calendario'));
await barrer2('4 Equipos', () => irM('equipos'));
const irEd = async sub => { await irM('equipos'); await page.click('#mcTor .zeq button >> nth=0'); if (sub) await page.click(`#mcTor .zop:has-text("${sub}")`) };
await barrer2('5 Editar equipo', () => irEd());
await barrer2('5a Alineación', () => irEd('Alineación'));
await barrer2('5b Plantilla', () => irEd('Plantilla'));
await barrer2('5c Tácticas', () => irEd('Tácticas'));
await barrer2('5d Capitán y roles', () => irEd('Capitán'));
await barrer2('6 Ajustes', () => irM('ajustes'));
await barrer2('6 Gestionar equipos', async () => { await irM('ajustes'); await page.click('#mcTor .zop:has-text("Gestionar equipos")'); await page.fill('#mcTor .zbus input', 'Real'); await page.waitForTimeout(100) });
for (const h of ['Editar nombre', 'Editar temporada', 'Reglas de simulación', 'Eliminar torneo']) await barrer2('6 Hoja ' + h, async () => { await irM('ajustes'); await page.click(`#mcTor .zop:has-text("${h}")`) }, '#mcTor .tmenu button');
await barrer('7 Eliminatorias', async () => { await abrirZ('tabla'); await page.click('#mcTor .zseg2 button >> nth=1') });
await barrer('8 Resumen del partido', async () => { await abrirZ('tabla'); await page.click('#mcTor .zseg2 button >> nth=1'); await page.click('#mcTor .zrt button >> nth=0'); await page.click('#mcTor .zko >> nth=0'); await page.waitForSelector('#mcTor .zsc2') });
await barrer('9 Cuadro', async () => { await abrirZ('tabla'); await page.click('#mcTor .zseg2 button >> nth=1'); await page.click('#mcTor .zvc') });
await barrer('10 Menú ⋮', async () => { await abrirZ('tabla'); await page.click('#mcTor .zdots') }, '#mcTor .zmn button');
await barrer('10 Compartir', async () => { await abrirZ('tabla'); await page.click('#mcTor .zdots'); await page.click('#mcTor .zmn button:has-text("Compartir")') }, '#mcTor .tmenu button');
await barrer('Partidos (terminado)', () => abrirZ('partidos'));
/* selectores */
await restaurar(base); await abrirZ('tabla'); await page.selectOption('#mcTor .zgsel select', '5'); D.selGrupo = /Grupo F/.test(await page.$eval('#mcTor .zgsel b', b => b.textContent)); ok(D.selGrupo, 'D: el selector de grupo no cambió');
await page.click('#mcTor .zdots2 i >> nth=2'); D.puntoGrupo = /Grupo C/.test(await page.$eval('#mcTor .zgsel b', b => b.textContent)); ok(D.puntoGrupo, 'D: los puntos de página no cambian de grupo');
await page.click('#mcTor .zseg2 button >> nth=1'); await page.click('#mcTor .zvc'); await page.selectOption('#mcTor .zver select', '1'); D.porRonda = /Cuartos/.test(await V()) && !!(await page.$('#mcTor .zbr1')); ok(D.porRonda, 'D: "Ver: por ronda" no cambió el cuadro');
ok(!D.muertos.length, `D: ${D.muertos.length} botones muertos: ${D.muertos.slice(0, 8).join(' · ')}`);
D.total = Object.values(D.pantallas).reduce((s, r) => s + r.botones, 0); D.vivos = Object.values(D.pantallas).reduce((s, r) => s + r.vivos, 0);

/* ---------- E) capturas y comparación con las referencias ---------- */
await restaurar(base);
const E = out.E = {};
const caps = {};
const irCap = async (k, nombre, fn, pg) => { await fn(); await capturar(nombre, pg); caps[k] = nombre + '.png' };
await restaurar(baseMitad);
await irCap('01', 'zona-cel-01-partidos-j2', () => irM('partidos'));
await irCap('02', 'zona-cel-02-tabla', () => irM('tabla'));
await irCap('03', 'zona-cel-03-calendario', () => irM('calendario'));
await irCap('04', 'zona-cel-04-equipos', () => irM('equipos'));
await irCap('05', 'zona-cel-05-editar-equipo', () => irEd());
await irCap('06', 'zona-cel-06-ajustes', () => irM('ajustes'));
await restaurar(base);
await irCap('07', 'zona-cel-07-eliminatorias', async () => { await abrirZ('tabla'); await page.click('#mcTor .zseg2 button >> nth=1'); await page.click('#mcTor .zrt button >> nth=0') });
await irCap('08', 'zona-cel-08-resumen', async () => { await page.click('#mcTor .zko >> nth=0'); await page.waitForSelector('#mcTor .zsc2') });
await irCap('09', 'zona-cel-09-cuadro', async () => { await abrirZ('tabla'); await page.click('#mcTor .zseg2 button >> nth=1'); await page.click('#mcTor .zvc') });
await page.evaluate(() => { const b = document.querySelector('#mcTor .zbrx'); if (b) b.scrollLeft = b.scrollWidth }); await capturar('zona-cel-09b-cuadro-final');
await irCap('10', 'zona-cel-10-menu', async () => { await abrirZ('tabla'); await page.click('#mcTor .zdots') });
/* computadora */
const W = await nueva({ width: 1366, height: 900 });
await W.page.evaluate(s => localStorage.setItem('mc_torneos_v1', s), base);
for (const [sub, n] of [['partidos', 'partidos'], ['tabla', 'tabla'], ['calendario', 'calendario'], ['equipos', 'equipos'], ['ajustes', 'ajustes']]) { await W.page.evaluate(([id, sub]) => { MCTorneos.cerrar(); MCTorneos.abrir(); MCTorneos._ver(id, sub) }, [A.id, sub]); await capturar('zona-pc-' + n, W.page) }
await W.page.click('#mcTor .ztabs button:has-text("Tabla")'); await W.page.click('#mcTor .zseg2 button >> nth=1'); await capturar('zona-pc-eliminatorias', W.page);
await W.page.click('#mcTor .zko >> nth=0'); await capturar('zona-pc-resumen', W.page); await W.page.click('#mcTor .zatr');
await W.page.click('#mcTor .zvc'); await capturar('zona-pc-cuadro', W.page);
/* celular chico */
const Ch = await nueva({ width: 360, height: 740 });
await Ch.page.evaluate(s => localStorage.setItem('mc_torneos_v1', s), base);
for (const sub of ['partidos', 'tabla']) { await Ch.page.evaluate(([id, sub]) => { MCTorneos.cerrar(); MCTorneos.abrir(); MCTorneos._ver(id, sub) }, [A.id, sub]); await capturar('zona-cel360-' + sub, Ch.page) }
E.desborde = await Ch.page.evaluate(() => { const w = document.documentElement.clientWidth; return [...document.querySelectorAll('#mcTor .zw > *, #mcTor .zbar')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > w + 1 && !e.closest('.zbrx,.ztab,.zrtabs,.zrt') }).length });
ok(!E.desborde, `E: ${E.desborde} elementos se salen del ancho en un celular de 360 px`);
/* referencia | juego */
const ref = readdirSync('tests/referencias').filter(n => /^zona-\d\d\.jpg$/.test(n)).sort();
const comp = await (await browser.newContext({ viewport: { width: 820, height: 870 } })).newPage();
for (const r of ref) { const k = r.slice(5, 7); if (!caps[k]) continue;
  const a = readFileSync('tests/referencias/' + r).toString('base64'), b = readFileSync('tests/out/' + caps[k]).toString('base64');
  await comp.setContent(`<body style="margin:0;background:#111;display:flex;gap:10px;padding:10px;font:14px sans-serif;color:#fff"><div><div>Referencia · ${r}</div><img src="data:image/jpeg;base64,${a}" style="width:393px"></div><div><div>Juego · ${caps[k]}</div><img src="data:image/png;base64,${b}" style="width:393px"></div></body>`);
  await comp.waitForTimeout(100); await comp.screenshot({ path: `tests/out/comparar-${r.replace('.jpg', '.png')}`, fullPage: true }) }
E.comparadas = ref.filter(r => caps[r.slice(5, 7)]).length; ok(E.comparadas === 10, 'E: faltan comparaciones con las referencias: ' + E.comparadas);
E.peso = await page.evaluate(() => (localStorage.getItem('mc_torneos_v1') || '').length);

await browser.close();
if (errores.length) fallas.push(errores.length + ' errores de JavaScript: ' + errores.slice(0, 3).join(' | '));
out.fallas = fallas; out.ok = !fallas.length;
writeFileSync('tests/out/zona-torneo.json', JSON.stringify(out, null, 1));
console.log(`ZONA DEL TORNEO · ${out.ok ? 'OK' : 'FALLÓ'}`);
console.log(`A) ${A.equipos} equipos, ${A.grupos} grupos de 4 (pasan ${A.clasifican}), motor ${A.motor}, tu equipo ${A.club}`);
console.log(`B) editado ${B.club}: 4-4-2 Contraataque, entra ${B.entra} por ${B.sale}, penales ${B.penales} · v2 ${JSON.stringify({ form: B.v2.form, entra: B.v2.xi.includes(B.entra) })} · v3 ${JSON.stringify(C.v3Club ? { form: C.v3Club.form, pen: C.v3Club.pen } : null)}`);
console.log(`C) campeón ${C.campeon} en ${C.jugadas} fechas · ${C.jugadosV3.length} partidos con ▶ (${C.jugadosV3.map(x => x.modo).join(', ')}) · detalle ${JSON.stringify(C.totales)} · partido ${JSON.stringify(C.partido_completo)} · relato ${JSON.stringify(C.cinta)}`);
console.log(`D) botones: ${D.vivos} vivos de ${D.total} (${Object.entries(D.pantallas).map(([k, r]) => `${k} ${r.vivos}/${r.botones - r.activos - r.deshab}`).join(' · ')}) · muertos ${D.muertos.length}`);
console.log(`E) capturas tests/out/zona-*.png · ${E.comparadas} comparaciones (tests/out/comparar-zona-*.png) · desbordes ${E.desborde} · guardado ${Math.round(E.peso / 1024)} KB`);
fallas.forEach(x => console.log('FALLA:', x));
process.exit(out.ok ? 0 : 1);
