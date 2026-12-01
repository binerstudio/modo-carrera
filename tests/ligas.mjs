/* MODO CARRERA · LIGAS ONLINE (12.18) · prueba de punta a punta con 3 usuarios (servidor simulado: tests/ligas-simulado.mjs)
   A) Sin sesión: el modo "MODO CARRERA ONLINE" del inicio pide iniciar sesión y, al entrar, vuelve a las ligas.
   B) Asistente de 5 pasos: validación de cada paso, "Anterior" conserva lo cargado, lápices de Confirmar vuelven al paso,
      equivalencia horaria calculada, logo subido a Storage (carpeta propia). Liga creada: código de 7, copiar, compartir.
   C) Unirse: con el link de invitación (?unirse=CÓDIGO) y desde la lista de ligas públicas; elegir club sin repetir (el
      que ya tiene dueño no se puede elegir); liga sin elección: club al azar distinto.
   D) Jugar: el administrador empieza; cada usuario manda su alineación; el servidor juega su partido con el v3 y el juego
      lo vuelve a simular igual (verificado); la jornada avanza sola cuando jugaron todos; otra jornada se simula al
      vencer el plazo (tick de pg_cron). Tiempo real: llegan avisos por el WebSocket y la pantalla se actualiza sola.
   E) Mercado: oferta entre usuarios aceptada, otra rechazada, préstamo de un club de la IA, agente libre.
   F) Seguridad (en el simulado; la real va en supabase/tests/rls.sql y tests/ligas-real.mjs): un usuario no puede editar
      la liga de otro, ni escribir resultados o jugadores directo, ni responder ofertas ajenas.
   G) Administración: editar datos y reglas, pausar/reanudar, expulsar, pasar la administración y borrar con confirmación.
   H) Ningún botón muerto (se tocan todos los de cada pantalla) y sin desbordes a 390 y 430 px.
   I) Capturas de cada pantalla al lado de su referencia (tests/out/comparar-ligas-*.png).
   Uso: node tests/ligas.mjs <url>                                                                                  */
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { crearServidor, SUPA } from './ligas-simulado.mjs';
const URL0 = process.argv[2] || 'http://localhost:8080/index.html';
const fallas = [], out = {}, errores = [];
const ok = (c, m) => { if (!c) fallas.push(m); return !!c };
mkdirSync('tests/out', { recursive: true });
const S = crearServidor();
const uA = S.usuario('MoisesWiner', 'moises@prueba.test', 'clave123'), uB = S.usuario('Lucho10'), uC = S.usuario('Caro_FC');
const browser = await chromium.launch();
async function nueva(u, vp, url) {
  const ctx = await browser.newContext({ viewport: vp || { width: 393, height: 852 } }); const page = await ctx.newPage(); const afuera = [];
  page.on('pageerror', e => errores.push((u ? u.usuario : '-') + ': ' + e.message)); page.on('dialog', d => d.accept());
  await ctx.route(x => !x.href.startsWith(new URL(URL0).origin), r => { const h = r.request().url(); afuera.push(h); if (h.startsWith(SUPA)) return S.manejar(r); return r.abort() });
  await ctx.routeWebSocket(/realtime\/v1\/websocket/, ws => S.websocket(ws));
  await page.addInitScript(([s]) => { if (s && !sessionStorage.getItem('pr_ses')) { localStorage.setItem('mc_nube_sesion', JSON.stringify(s)); sessionStorage.setItem('pr_ses', '1') }
    window.__compartido = []; Object.defineProperty(navigator, 'share', { value: d => { window.__compartido.push(d); return Promise.resolve() }, configurable: true });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: t => { window.__copiado = t; return Promise.resolve() } }, configurable: true }) }, [u ? S.sesion(u) : null]);
  await page.goto(url || URL0, { waitUntil: 'load' }); await page.evaluate(() => window.MCLigas && MCLigas.cargar && MCLigas.cargar()).catch(() => null); await page.waitForTimeout(1300);
  return { ctx, page, afuera };
}
const V = pg => pg.evaluate(() => { const v = MCLigas._estado(); return { p: v.p, paso: v.paso, tab: v.tab, err: v.errPaso || v.err || '', id: v.id } });
const T = pg => pg.evaluate(() => (document.getElementById('mcLig') || {}).textContent || '');
const clic = async (pg, sel) => { await pg.click(sel); await pg.waitForTimeout(160) };
const espera = (pg, f, arg, ms) => pg.waitForFunction(f, arg, { timeout: ms || 8000 }).catch(() => null);
const caps = {};
async function cap(pg, n, nombre, entero) {
  await pg.evaluate(e => { document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast').forEach(x => x.remove()); const el = document.getElementById('mcLig'); if (el && e) { el.style.position = 'absolute'; el.style.height = 'auto'; el.style.minHeight = '100vh'; el.style.overflow = 'visible' } window.scrollTo(0, 0) }, entero !== false);
  await pg.waitForTimeout(200); const f = `ligas-${n}-${nombre}.png`; await pg.screenshot({ path: 'tests/out/' + f, fullPage: entero !== false }); (caps[n] = caps[n] || []).push(f);
  await pg.evaluate(() => { const el = document.getElementById('mcLig'); if (el) { el.style.position = ''; el.style.height = ''; el.style.minHeight = ''; el.style.overflow = '' } });
}
/* toca todos los botones visibles de la pantalla (cada uno en una copia del estado) y controla que hagan algo y no rompan */
async function barrer(pg, nombre) {
  const r = await pg.evaluate(async () => {
    const firma = () => { const el = document.getElementById('mcLig'); return (el ? el.className + '|' + el.innerHTML : '') + '|' + document.querySelectorAll('.ctoast,#mcCta,#mcTor,input[type=file]').length + (window.MCPartido && MCPartido.activo() ? '|partido' : '') };
    const base = JSON.stringify(MCLigas._estado()), lista = [...document.querySelectorAll('#mcLig button')].filter(b => b.offsetParent && !b.disabled);
    const muertos = []; let tocados = 0;
    const etiquetas = lista.map(b => (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 40) + '#' + [...b.parentNode.children].indexOf(b));
    for (let i = 0; i < lista.length; i++) {
      const b = [...document.querySelectorAll('#mcLig button')].filter(x => x.offsetParent && !x.disabled)[i]; if (!b) continue;
      const tx = (b.getAttribute('aria-label') || b.textContent || '').trim(); if (b.matches('.on,.act')) continue;   // ya elegido: tocarlo de nuevo no cambia nada (correcto)
      if (/Crear liga online|Borrar la liga|Expulsar|Darle la administración|Pausar|Reanudar|JUGAR|Empezar liga|Avanzar jornada|Unirme|Confirmar|Aceptar|Rechazar|Cancelar|Comprar|Pedir a préstamo|Pagar la cláusula|Fichar libre|Guardar|Votar|Volver al inicio|Subir imagen|^Atrás$/.test(tx)) continue;   // acciones de verdad: se prueban aparte
      const antes = firma(); b.click(); await new Promise(r => setTimeout(r, 60)); tocados++;
      if (firma() === antes && !window.__compartido.length && !window.__copiado) muertos.push(tx.slice(0, 40));
      if (window.MCPartido && MCPartido.activo()) { try { closeModal() } catch (e) { } MCPartido.terminar() }
      document.querySelectorAll('.ctoast,#mcCta,#mcTor,input[type=file]').forEach(x => x.remove()); window.__compartido = []; window.__copiado = null;
      const v = MCLigas._estado(); Object.keys(v).forEach(k => delete v[k]); Object.assign(v, JSON.parse(base)); MCLigas._hoja(null);
    }
    return { total: lista.length, tocados, muertos, etiquetas: etiquetas.length };
  });
  (out.H = out.H || {})[nombre] = r; ok(!r.muertos.length, `H: botones sin efecto en ${nombre}: ${r.muertos.join(', ')}`); return r;
}
const desborde = pg => pg.evaluate(() => { const el = document.getElementById('mcLig'); if (!el) return 'sin pantalla'; const W = el.clientWidth; const malos = [];
  el.querySelectorAll('.lw *').forEach(x => { if (x.closest('.llst,.ltabs,.ljt,.ltab,.lclubs,.lhj,svg')) return; const r = x.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1)) malos.push((x.className || x.tagName) + ':' + Math.round(r.left) + '-' + Math.round(r.right)) });
  return (el.scrollWidth > el.clientWidth + 1 ? ['scroll-x ' + el.scrollWidth] : []).concat(malos.slice(0, 5)) });

/* ---------- A) sin sesión ---------- */
const A = out.A = {};
const PA = await nueva(null); const pa = PA.page;
await pa.evaluate(() => MCInicio.modo('online')); await pa.click('#miH .bts .b1'); await pa.waitForTimeout(400);
A.login = await pa.evaluate(() => (document.getElementById('mcCta') || {}).className); A.sinLiga = await pa.evaluate(() => !document.getElementById('mcLig'));
await pa.fill('#mcCta #cEm', uA.email); await pa.fill('#mcCta #cPw', uA.pass); await pa.click('#mcCta .cbtn'); await espera(pa, () => document.getElementById('mcLig'));
A.vuelve = await V(pa).catch(() => null); A.sinCta = await pa.evaluate(() => !document.getElementById('mcCta'));
ok(A.login === 'cv-login' && A.sinLiga && A.vuelve && A.vuelve.p === 'principal' && A.sinCta, 'A: sin sesión no pidió iniciar sesión o no volvió a las ligas: ' + JSON.stringify(A));
await espera(pa, () => /Todavía no estás/.test(document.getElementById('mcLig').textContent));
await barrer(pa, 'principal (vacía)');

/* ---------- B) asistente ---------- */
const B = out.B = {};
await clic(pa, '#mcLig .lbig.oro'); B.paso1 = await V(pa);
await clic(pa, '#mcLig .lnav .lbtn'); B.sinNombre = (await V(pa)).err; ok(/nombre/.test(B.sinNombre) && (await V(pa)).paso === 1, 'B: el paso 1 dejó seguir sin nombre');
await pa.fill('#lNom', 'Premier Online'); await pa.fill('#lDesc', 'Liga entre amigos de Modo Carrera.');
B.contador = await pa.evaluate(() => document.querySelector('#mcLig .ltxt em').textContent); ok(B.contador === '34/200', 'B: el contador de la descripción no cuenta: ' + B.contador);
B.logoInicial = await pa.evaluate(() => !!document.querySelector('#mcLig .llogo svg'));   // sin elegir: el trofeo de la galería
await cap(pa, '02', 'general');
await clic(pa, '#mcLig .lnav .lbtn'); B.paso2 = (await V(pa)).paso;
await clic(pa, '#mcLig .lnav .lbtn'); B.sinEquipos = (await V(pa)).err; ok(/Elegiste 0 equipos/.test(B.sinEquipos), 'B: el paso 2 dejó seguir sin equipos: ' + B.sinEquipos);
await clic(pa, '#mcLig .lflechas .oro'); B.n = await pa.evaluate(() => MCLigas._estado().f.equipos.length);
await pa.selectOption('#mcLig .lfld.tu select', 'Liverpool'); await pa.waitForTimeout(150);
await pa.fill('#mcLig .lbus input', 'Arse'); await pa.waitForTimeout(150); B.busca = await pa.evaluate(() => [...document.querySelectorAll('#mcLig .lcol:first-child .lit span')].map(s => s.textContent));
await pa.fill('#mcLig .lbus input', ''); await pa.waitForTimeout(100);
B.club = await pa.evaluate(() => MCLigas._estado().f.club);
await pa.evaluate(() => document.querySelector('#mcLig .lcol:first-child .llst').scrollTop = 0);
await cap(pa, '03', 'equipos');
await clic(pa, '#mcLig .lnav .lbtn'); B.paso3 = (await V(pa)).paso; ok(B.n === 20 && B.club === 'Liverpool' && B.paso3 === 3, 'B: paso 2 (pasar todos / tu club): ' + JSON.stringify([B.n, B.club, B.paso3]));
await cap(pa, '04', 'formato');
await barrer(pa, 'asistente paso 3');
await clic(pa, '#mcLig .lnav .lbtn2'); B.anterior = await pa.evaluate(() => ({ paso: MCLigas._estado().paso, n: MCLigas._estado().f.equipos.length, club: MCLigas._estado().f.club, nom: MCLigas._estado().f.nombre }));
ok(B.anterior.paso === 2 && B.anterior.n === 20 && B.anterior.club === 'Liverpool' && B.anterior.nom === 'Premier Online', 'B: "Anterior" perdió lo cargado: ' + JSON.stringify(B.anterior));
await clic(pa, '#mcLig .lnav .lbtn'); await clic(pa, '#mcLig .lnav .lbtn'); B.paso4 = (await V(pa)).paso;
B.equiv = await pa.evaluate(() => document.querySelector('#mcLig .lrow small.eq').textContent);
/* 20:00 UTC: ARG 17:00 siempre; Nueva York 15:00 o 16:00 y Madrid 21:00 o 22:00 según el horario de verano (lo calcula el navegador) */
ok(/17:00 \(ARG\)/.test(B.equiv) && /1[56]:00 \(EST\)/.test(B.equiv) && /2[12]:00 \(ESP\)/.test(B.equiv), 'B: la equivalencia horaria no es la real: ' + B.equiv);
await pa.selectOption('#mcLig .lrow select[aria-label="Hora UTC"]', '18'); B.equiv18 = await pa.evaluate(() => document.querySelector('#mcLig .lrow small.eq').textContent); ok(/15:00 \(ARG\)/.test(B.equiv18), 'B: cambiar la hora no recalculó: ' + B.equiv18);
await pa.selectOption('#mcLig .lrow select[aria-label="Hora UTC"]', '20');
await clic(pa, '#mcLig .lrow.btn'); await clic(pa, '#mcLig .lhj button:has-text("Estrictas")'); B.faltas = await pa.evaluate(() => MCLigas._estado().f.reglas.faltas); await clic(pa, '#mcLig .lhj .s');
await pa.evaluate(() => MCLigas._r('faltas', 'normal'));
await cap(pa, '05', 'reglas');
await barrer(pa, 'asistente paso 4');
await clic(pa, '#mcLig .lnav .lbtn'); B.paso5 = (await V(pa)).paso;
await clic(pa, '#mcLig .lconf:has-text("Liga y clubes") > button'); B.lapiz = (await V(pa)).paso; await pa.evaluate(() => MCLigas._paso(5));
ok(B.paso5 === 5 && B.lapiz === 2, 'B: el lápiz de Confirmar no volvió al paso: ' + JSON.stringify([B.paso5, B.lapiz]));
B.resumen = await T(pa); ok(/Premier Online/.test(B.resumen) && /20 equipos/.test(B.resumen) && /Cada 24 h/.test(B.resumen) && /Todos contra todos \(ida y vuelta\)/.test(B.resumen), 'B: el resumen no muestra lo elegido');
await cap(pa, '06', 'confirmar');
await clic(pa, '#mcLig .lbtn.grande'); await espera(pa, () => MCLigas._estado().p === 'creada' && MCLigas._datos().liga, null, 15000);
const L1 = S.comps[0]; B.creada = !!L1 && (await V(pa)).p;
B.codigo = L1 && L1.codigo; B.logo = L1 && L1.logo; B.logoSubido = Object.keys(S.archivos);
ok(B.creada === 'creada' && /^[A-Z0-9]{7}$/.test(B.codigo || '') && B.logo === 'liga:Inglaterra' && B.logoInicial, 'B: crear la liga: ' + JSON.stringify({ c: B.creada, cod: B.codigo, logo: B.logo }));
B.datos = L1 && { equipos: L1.equipos.length, publica: L1.publica, reglas: L1.reglas, jugadores: S.jugadores.filter(j => j.competencia === L1.id).length, libres: S.jugadores.filter(j => j.competencia === L1.id && j.club === '__libres__').length, club: S.miembros[0].club };
ok(B.datos && B.datos.equipos === 20 && !B.datos.publica && B.datos.reglas.hora === 20 && B.datos.reglas.frecuencia === 24 && B.datos.club === 'Liverpool' && B.datos.libres > 0, 'B: datos guardados: ' + JSON.stringify(B.datos));
await espera(pa, () => document.querySelector('#mcLig .lcodbox b'));
await clic(pa, '#mcLig .lcodbox button'); B.copiado = await pa.evaluate(() => window.__copiado);
await clic(pa, '#mcLig .linv2 .lbtn'); B.compartido = await pa.evaluate(() => window.__compartido[0]);
ok(B.copiado === B.codigo && B.compartido && B.compartido.url.endsWith('?unirse=' + B.codigo), 'B: copiar/compartir: ' + JSON.stringify([B.copiado, B.compartido]));
await cap(pa, '07', 'creada');
await barrer(pa, 'liga creada');

/* ---------- C) unirse ---------- */
const C = out.C = {};
const PB = await nueva(uB, null, URL0.replace(/index\.html.*$/, '') + 'index.html?unirse=' + B.codigo); const pb = PB.page;
await espera(pb, c => window.MCLigas && MCLigas._estado().p === 'unirse' && MCLigas._datos().ver, B.codigo, 8000);
C.link = await pb.evaluate(() => ({ p: MCLigas._estado().p, cod: MCLigas._estado().codigo, nom: (MCLigas._datos().ver || {}).nombre, url: location.search }));
ok(C.link.p === 'unirse' && C.link.cod === B.codigo && C.link.nom === 'Premier Online' && !C.link.url.includes('unirse'), 'C: el link de invitación no abrió "Unirse" con el código: ' + JSON.stringify(C.link));
C.liverpoolTomado = await pb.evaluate(() => ![...document.querySelectorAll('#mcLig .lclubs button .n')].some(s => s.textContent === 'Liverpool'));
await pb.click('#mcLig .lclubs button:has-text("Arsenal")'); await clic(pb, '#mcLig .lbtn.grande'); await espera(pb, () => MCLigas._estado().p === 'liga' && MCLigas._datos().liga);
C.b = S.miembros.find(m => m.usuario === uB.id); ok(C.liverpoolTomado && C.b && C.b.club === 'Arsenal', 'C: B no se unió con Arsenal (o pudo elegir Liverpool): ' + JSON.stringify(C.b));
/* club repetido por el servidor: lo rechaza aunque alguien lo pida a mano */
C.repetido = await pb.evaluate(async id => { try { await MCNube.rpc('elegir_club', { p_comp: id, p_club: 'Liverpool' }); return 'pasó' } catch (e) { return e.message } }, L1.id); ok(/ya lo eligió otro/.test(C.repetido), 'C: se pudo elegir un club con dueño: ' + C.repetido);
/* liga pública sin elección de club (la crea A) → C la encuentra en la lista y le toca un club al azar */
await pa.evaluate(() => MCLigas.abrir('crear')); await pa.fill('#lNom', 'Copa Pública'); await clic(pa, '#mcLig .lpriv button:nth-child(2)');
await clic(pa, '#mcLig .llogo'); await clic(pa, '#mcLig .lgal button:nth-child(1)');
/* subir logo propio: se achica a 192 px y se sube a logos/<mi id>/ */
const [fc] = await Promise.all([pa.waitForEvent('filechooser'), (async () => { await clic(pa, '#mcLig .llogo'); await pa.click('#mcLig .lhj button:has-text("Subir imagen")') })()]);
await fc.setFiles('assets/icons/icono-512.png'); await espera(pa, () => MCLigas._estado().f.logoArchivo);
C.logoArchivo = await pa.evaluate(() => !!MCLigas._estado().f.logoArchivo);

await clic(pa, '#mcLig .lnav .lbtn'); await pa.selectOption('#mcLig .lfld:nth-child(2) select', '4'); await pa.waitForTimeout(100); await clic(pa, '#mcLig .lflechas .oro');
await clic(pa, '#mcLig .l3op .tg .lsw'); C.elegirOff = await pa.evaluate(() => MCLigas._estado().f.elegir);
await clic(pa, '#mcLig .lnav .lbtn'); await clic(pa, '#mcLig .l4t button:nth-child(2)'); await clic(pa, '#mcLig .lnav .lbtn'); await clic(pa, '#mcLig .lnav .lbtn'); await clic(pa, '#mcLig .lbtn.grande');
await espera(pa, () => MCLigas._estado().p === 'creada' && MCLigas._datos().liga, null, 15000);
const L2 = S.comps[1]; C.l2 = L2 && { publica: L2.publica, elegir: L2.elegir_equipo, formato: L2.formato.tipo, club: (S.miembros.find(m => m.competencia === L2.id) || {}).club };
ok(C.l2 && C.l2.publica && !C.l2.elegir && C.l2.formato === 'ko' && C.l2.club, 'C: liga pública sin elección: ' + JSON.stringify(C.l2));
C.logo = L2.logo; C.subido = Object.keys(S.archivos); await espera(pa, () => { const i = document.querySelector('#mcLig .lcab .lg img'); return i && i.complete && i.naturalWidth > 0 }); C.logoSeVe = await pa.evaluate(() => { const i = document.querySelector('#mcLig .lcab .lg img'); return !!i && i.naturalWidth > 0 });
ok((C.logo || '').startsWith('logos/' + uA.id + '/') && C.subido.length === 1 && C.logoSeVe, 'C: logo subido a Storage (carpeta propia) y visible: ' + JSON.stringify([C.logo, C.subido, C.logoSeVe]));
const PC = await nueva(uC); const pc = PC.page;
await pc.evaluate(() => MCLigas.abrir('unirse')); await espera(pc, () => MCLigas._datos().publicas);
C.lista = await pc.evaluate(() => MCLigas._datos().publicas.map(p => p.nombre)); ok(C.lista.includes('Copa Pública') && !C.lista.includes('Premier Online'), 'C: la lista de públicas está mal: ' + C.lista);
await cap(pc, '01', 'unirse-publicas');
await pc.click('#mcLig .lfila:has-text("Copa Pública")'); await espera(pc, () => MCLigas._datos().ver); await clic(pc, '#mcLig .lbtn.grande'); await espera(pc, () => MCLigas._estado().p === 'liga');
C.c = (S.miembros.find(m => m.competencia === L2.id && m.usuario === uC.id) || {}).club; C.a2 = C.l2.club;
ok(C.c && C.c !== C.a2 && L2.equipos.includes(C.c), 'C: el club al azar se repitió o no se asignó: ' + JSON.stringify([C.c, C.a2]));
/* C también entra a la Premier con el código (sin club: lo elige después desde el aviso "Elegí tu equipo") */
await pc.evaluate(c => MCLigas.abrir('unirse', { codigo: c }), B.codigo); await espera(pc, () => MCLigas._datos().ver); await clic(pc, '#mcLig .lbtn.grande'); await espera(pc, () => MCLigas._estado().p === 'liga' && MCLigas._datos().liga);
C.aviso = await pc.evaluate(() => /Elegí tu equipo/.test(document.getElementById('mcLig').textContent));
await cap(pc, '09', 'resumen-sin-club');
await clic(pc, '#mcLig .laviso .lbtn'); C.elegir = (await V(pc)).p;
C.deshab = await pc.evaluate(() => [...document.querySelectorAll('#mcLig .lclubs button:disabled')].map(b => b.querySelector('.n').textContent).sort().join(','));
await pc.click('#mcLig .lclubs button:has-text("Chelsea")'); await clic(pc, '#mcLig .lbtn.grande'); await espera(pc, () => MCLigas._estado().p === 'liga' && MCLigas._datos().miClub);
C.cClub = (S.miembros.find(m => m.competencia === L1.id && m.usuario === uC.id) || {}).club;
ok(C.aviso && C.elegir === 'elegir' && C.deshab === 'Arsenal,Liverpool' && C.cClub === 'Chelsea', 'C: elegir club después: ' + JSON.stringify([C.aviso, C.elegir, C.deshab, C.cClub]));

/* ---------- D) jugar ---------- */
const D = out.D = {};
await pa.evaluate(id => { MCLigas.abrir('principal'); MCLigas._abrirLiga(id) }, L1.id); await espera(pa, () => MCLigas._datos().liga && MCLigas._datos().liga.miembros.length === 3);
await clic(pa, '#mcLig .laviso .lbtn:has-text("Empezar liga")'); await espera(pa, () => MCLigas._datos().liga && MCLigas._datos().liga.estado === 'en_juego', null, 10000);
D.inicio = L1.estado; D.plazo = L1.fecha_limite; ok(D.inicio === 'en_juego' && D.plazo && new Date(D.plazo).getUTCHours() === 20, 'D: empezar la liga / plazo a las 20 UTC: ' + JSON.stringify([D.inicio, D.plazo]));
/* tiempo real: B tiene la liga abierta; le tiene que llegar el aviso y verse "En curso" sin recargar */
await pb.evaluate(() => MCLigas._tab('resumen')); await espera(pb, () => MCLigas._datos().liga && MCLigas._datos().liga.estado === 'en_juego', null, 6000);
D.rtB = await pb.evaluate(() => ({ rt: MCLigas._rt(), estado: MCLigas._datos().liga.estado })); ok(D.rtB.rt && D.rtB.rt.unido && D.rtB.rt.eventos > 0 && D.rtB.estado === 'en_juego', 'D: el tiempo real no actualizó a B: ' + JSON.stringify(D.rtB));
const N = await import('../supabase/functions/liga-online/servidor.js');
const jornada = () => N.partidosDeFecha(L1.estado_juego);
D.j1 = jornada().filter(p => ['Liverpool', 'Arsenal', 'Chelsea'].some(c => p.h === c || p.a === c)).map(p => p.h + '-' + p.a);
await espera(pa, () => document.querySelector('#mcLig .lmio .lbtn'));
await cap(pa, '09', 'resumen');
/* A juega su partido: el servidor lo resuelve (v3) y se abre la MISMA pantalla del partido del modo carrera (MCPartido) con
   los equipos y la semilla del servidor; se elige "Simular partido" en su menú y el resultado en vivo es el del servidor */
await clic(pa, '#mcLig .lmio .lbtn'); D.previa = (await V(pa)).p; await cap(pa, '10', 'jugar');
await clic(pa, '#mcLig .lbtn.grande');
await espera(pa, () => (window.MCPartido && MCPartido.activo() && document.querySelector('#sheet .vp #vpJugar')) || MCLigas._estado().hoja === 'partido' || /Alineación enviada/.test(document.body.textContent), null, 30000);
D.aJugo = await pa.evaluate(() => ({ partido: !!(window.MCPartido && MCPartido.activo()), forzado: !!(MCPartido.estado() && MCPartido.estado().forzado), cancha: !!document.querySelector('#m2dHost canvas.m2d'), puntitos: !!document.querySelector('.zvisor, #mcTor.visorsolo') }));
if (D.aJugo.partido) { await cap(pa, '10', 'partido-carrera', false); await pa.click('#sheet .vp-op[data-m="simular"]'); await pa.click('#vpJugar');
  await espera(pa, () => MCPartido.estado() && MCPartido.estado().res, null, 60000); D.aJugo.min = await pa.evaluate(() => MCPartido.estado().res.minuto);
  await pa.click('#mcPartBarra button'); await espera(pa, () => !MCPartido.activo() && MCLigas._estado().hoja === 'partido', null, 15000) }
Object.assign(D.aJugo, await pa.evaluate(() => ({ verificado: MCLigas._estado().verificado, hoja: MCLigas._estado().hoja, career: typeof career !== 'undefined' ? career : 'x' })));
const pA = S.partidos.find(p => p.competencia === L1.id && p.fecha === 0 && (p.local === 'Liverpool' || p.visitante === 'Liverpool'));
const contraUsuario = !pA;
ok(contraUsuario || (pA.equipos.motor === 'v3' && D.aJugo.partido && D.aJugo.forzado && D.aJugo.cancha && !D.aJugo.puntitos && D.aJugo.min >= 90 && D.aJugo.verificado === true && D.aJugo.career === null), 'D: el partido de A no se jugó en la pantalla del partido o no dio lo del servidor: ' + JSON.stringify(D.aJugo));
/* el servidor lo vuelve a calcular con la semilla publicada y da lo mismo (cualquiera puede comprobarlo) */
if (pA) { const r = N.jugarEquiposV3(pA.equipos.local, pA.equipos.visitante, pA.semilla, pA.neutral, false); D.reSim = [r.h, r.a, pA.gl, pA.gv]; ok(r.h === pA.gl && r.a === pA.gv, 'D: re-simular con la semilla publicada dio otro resultado: ' + D.reSim) }
/* 12.19: JUGAR abre la pantalla del partido del modo carrera (MCPartido): se elige "Simular partido" y se vuelve a la liga */
async function cerrarPartido(pg) { const hay = await pg.waitForFunction(() => !!(window.MCPartido && MCPartido.activo() && document.querySelector('#sheet .vp #vpJugar')), null, { timeout: 5000 }).then(() => true).catch(() => false);
  if (!hay) return false; await pg.click('#sheet .vp-op[data-m="simular"]'); await pg.click('#vpJugar');
  await pg.waitForFunction(() => MCPartido.estado() && MCPartido.estado().res, null, { timeout: 60000 }); await pg.click('#mcPartBarra button'); await pg.waitForFunction(() => !MCPartido.activo(), null, { timeout: 15000 }); return true }
/* B y C juegan (simular) → como ya jugaron todos los partidos de usuarios, la jornada avanza sola */
for (const [pg, u] of [[pb, uB], [pc, uC]]) { await pg.evaluate(() => { MCLigas._estado().ver = { modo: 'simular' }; MCLigas._ir('previa') }); await espera(pg, () => document.querySelector('#mcLig.lv-previa .lbtn.grande'));
  await pg.evaluate(() => { MCLigas._estado().ver = { modo: 'simular', min: 3 } }); await clic(pg, '#mcLig .lbtn.grande'); await espera(pg, () => MCLigas._estado().hoja === 'partido' || MCLigas._estado().p === 'liga', null, 30000); await cerrarPartido(pg); await pg.evaluate(() => MCLigas._hoja(null)) }
if (contraUsuario) { /* A quedó esperando al rival: ahora que el rival mandó la suya, A vuelve a pedir y se juega */ await pa.evaluate(() => MCLigas._ir('previa')); await pa.evaluate(() => { MCLigas._estado().ver = { modo: 'simular' } }); await clic(pa, '#mcLig .lbtn.grande'); await pa.waitForTimeout(1500); await cerrarPartido(pa) }
await espera(pa, () => MCLigas._datos().liga && MCLigas._datos().liga.fecha === 1, null, 10000);
D.fecha = L1.fecha; D.partidosJ1 = S.partidos.filter(p => p.competencia === L1.id && p.fecha === 0).length;
D.usuariosV3 = S.partidos.filter(p => p.competencia === L1.id && p.fecha === 0 && ['Liverpool', 'Arsenal', 'Chelsea'].some(c => c === p.local || c === p.visitante)).map(p => p.equipos.motor);
ok(D.fecha === 1 && D.partidosJ1 === 10, 'D: la jornada no avanzó sola cuando jugaron todos: ' + JSON.stringify([D.fecha, D.partidosJ1]));
ok(D.usuariosV3.length && D.usuariosV3.every(x => x === 'v3'), 'D: los partidos de usuarios no fueron con el v3: ' + D.usuariosV3);
D.actividad = S.actividad.filter(a => a.competencia === L1.id).map(a => a.tipo); ok(D.actividad.includes('resultado') && D.actividad.includes('jornada'), 'D: la actividad no registró resultados y jornada');
/* 12.19 · jornadas 2 y 3: CADA participante juega su partido desde su pantalla (sin depender del anfitrión), la jornada
   avanza sola y a todos se les actualiza la tabla y les aparece el resumen de la jornada */
const PGS = [['A', pa, uA], ['B', pb, uB], ['C', pc, uC]];
D.jornadas = [];
for (const fecha of [1, 2]) { const reg = { fecha: fecha + 1, jugaron: [] };
  for (const [n, pg] of PGS) {
    await pg.evaluate(() => { MCLigas._hoja(null); MCLigas._tab('resumen') }); await espera(pg, f => MCLigas._datos().liga && MCLigas._datos().liga.fecha === f, fecha, 8000);
    const hay = await pg.evaluate(() => !!document.querySelector('#mcLig .lmio .lbtn')); if (!hay) { reg.jugaron.push(n + ':sin botón'); continue }
    await pg.evaluate(() => { MCLigas._hoja(null) }); await pg.click('#mcLig .lmio .lbtn'); await espera(pg, () => document.querySelector('#mcLig.lv-previa .lbtn.grande'));
    await pg.evaluate(() => { MCLigas._estado().ver = { modo: 'simular', min: 3 } }); await pg.click('#mcLig .lbtn.grande');
    await espera(pg, () => !document.querySelector('#mcLig .lcarga') && MCLigas._estado().p === 'liga', null, 30000); await pg.waitForTimeout(300);
    const enCancha = await cerrarPartido(pg);
    reg.jugaron.push(n + ':' + (await pg.evaluate(() => { const t = [...document.querySelectorAll('.ctoast')].map(x => x.textContent).join(' '); return /Alineación enviada/.test(t) ? 'esperando' : 'jugado' })) + (enCancha ? ' en la cancha' : ''));
    await pg.evaluate(() => MCLigas._hoja(null)) }
  await espera(pa, f => MCLigas._datos().liga.fecha === f + 1, fecha, 10000);
  reg.fechaServidor = L1.fecha; reg.partidos = S.partidos.filter(p => p.competencia === L1.id && p.fecha === fecha).length;
  reg.usuariosV3 = S.partidos.filter(p => p.competencia === L1.id && p.fecha === fecha && ['Liverpool', 'Arsenal', 'Chelsea'].some(c => c === p.local || c === p.visitante)).every(p => p.equipos && p.equipos.motor === 'v3');
  /* a todos: la tabla con los partidos jugados y el resumen de la jornada */
  reg.vista = [];
  for (const [n, pg] of PGS) { await espera(pg, f => MCLigas._datos().liga && MCLigas._datos().liga.fecha === f + 1, fecha, 8000); await pg.evaluate(() => MCLigas._reintentar()); await pg.waitForTimeout(500);
    reg.vista.push(await pg.evaluate(n => { const c = MCLigas._datos().liga, S2 = c.estado_juego, t = MCFormatos.tablas(S2)[0].grupos[0], mc = MCLigas._datos().miClub, f = t.find(r => r.name === mc);
      return { n, fecha: c.fecha, pjMiClub: f && f.pj, totalPJ: t.reduce((a, r) => a + r.pj, 0), hoja: MCLigas._estado().hoja } }, n)) }
  D.jornadas.push(reg);
  ok(reg.fechaServidor === fecha + 1 && reg.partidos === 10 && reg.usuariosV3 && reg.jugaron.every(x => /jugado|esperando/.test(x)), `D: jornada ${fecha + 1}: no la pudieron jugar todos o no avanzó: ` + JSON.stringify(reg));
  ok(reg.vista.every(v => v.fecha === fecha + 1 && v.pjMiClub === fecha + 1 && v.totalPJ === 20 * (fecha + 1)), `D: jornada ${fecha + 1}: la tabla no se actualizó para todos: ` + JSON.stringify(reg.vista));
  if (fecha === 1) { const pg = pb; await pg.evaluate(() => { MCLigas._tab('resumen') }); }
}
/* el resumen de la jornada: a B (que tenía la liga abierta) le aparece al terminar la jornada 3 */
await pb.evaluate(() => { MCLigas._hoja(null); localStorage.setItem('mc_liga_vista_' + MCLigas._estado().id, String(1000 + 2)); MCLigas._reintentar() }); await espera(pb, () => MCLigas._estado().hoja === 'jornada', null, 6000);
D.resumenJornada = await pb.evaluate(() => ({ hoja: MCLigas._estado().hoja, txt: (document.querySelector('#mcLig .lhj') || {}).textContent || '' }));
ok(D.resumenJornada.hoja === 'jornada' && /Jornada 3 terminada/.test(D.resumenJornada.txt) && /Tabla/.test(D.resumenJornada.txt), 'D: no apareció el resumen de la jornada: ' + JSON.stringify(D.resumenJornada).slice(0, 200));
await cap(pb, '12', 'resumen-jornada'); await pb.evaluate(() => MCLigas._hoja(null));
/* jornada 4: nadie juega; vence el plazo y el tick (pg_cron) la simula */
L1.fecha_limite = new Date(Date.now() - 1000).toISOString(); const tk = await pa.evaluate(async () => (await fetch(MCNube.config.url + '/functions/v1/liga-online', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accion: 'tick' }) })).json());
D.tick = tk; D.fecha2 = L1.fecha; D.porPlazo = tk.resultados[0] && tk.resultados[0].porPlazo; D.j2 = S.partidos.filter(p => p.competencia === L1.id && p.fecha === 3).map(p => p.equipos.motor || 'v2');
ok(D.fecha2 === 4 && D.porPlazo && D.j2.length === 10 && D.j2.every(m => m !== 'v3'), 'D: al vencer el plazo no se simuló la jornada: ' + JSON.stringify([D.fecha2, D.porPlazo, D.j2]));
await espera(pa, () => MCLigas._datos().liga.fecha === 4, null, 6000); D.rtA = await pa.evaluate(() => MCLigas._datos().liga.fecha); ok(D.rtA === 4, 'D: la pantalla de A no se actualizó sola después del tick: ' + D.rtA);
await pa.evaluate(() => MCLigas._hoja(null));

/* ---------- E) mercado ---------- */
const E = out.E = {};
L1.mercado_abierto = true; await pb.evaluate(() => MCLigas._reintentar()); await pb.waitForTimeout(500);
const delA = S.jugadores.filter(j => j.competencia === L1.id && j.club === 'Liverpool').sort((a, b) => a.grl - b.grl);
const j1 = delA[0], j2 = delA[1], ia = S.jugadores.find(j => j.competencia === L1.id && j.club === 'Everton') || S.jugadores.find(j => j.competencia === L1.id && !['Liverpool', 'Arsenal', 'Chelsea', '__libres__'].includes(j.club)), lib = S.jugadores.find(j => j.competencia === L1.id && j.club === '__libres__'), iaClub = ia.club;
await pb.evaluate(() => MCLigas._tab('mercado')); await pb.waitForTimeout(300);
await pb.fill('#mcLig .lfil input', j1.nombre.split(' ').slice(-1)[0]); await pb.waitForTimeout(250);
await cap(pb, '08', 'mercado');
await pb.evaluate(id => MCLigas._ofertarHoja(id), j1.id); await pb.fill('#lMonto', String(j1.valor)); await clic(pb, '#mcLig .lhj button.ok'); await pb.waitForTimeout(400);
await pb.evaluate(id => MCLigas._ofertarHoja(id), j2.id); await pb.fill('#lMonto', String(j2.valor)); await clic(pb, '#mcLig .lhj button.ok'); await pb.waitForTimeout(400);
E.pendientes = S.ofertas.filter(o => o.estado === 'pendiente' && o.para_usuario === uA.id).length;
/* A las ve en "Mis ofertas" (llegan solas por tiempo real), acepta una y rechaza la otra */
await pa.evaluate(() => { MCLigas._tab('mercado'); MCLigas._mt('ofertas') }); await espera(pa, () => document.querySelectorAll('#mcLig .lof').length >= 2, null, 6000);
await cap(pa, '08', 'mis-ofertas');
const presB0 = S.miembros.find(m => m.competencia === L1.id && m.usuario === uB.id).presupuesto, presA0 = S.miembros.find(m => m.competencia === L1.id && m.usuario === uA.id).presupuesto;
await clic(pa, '#mcLig .lof:has-text("' + j1.nombre + '") .lbtn'); await pa.waitForTimeout(400); await clic(pa, '#mcLig .lof:has-text("' + j2.nombre + '") .lbtn2.rojo'); await pa.waitForTimeout(400);
E.j1 = S.jugadores.find(j => j.id === j1.id).club; E.j2 = S.jugadores.find(j => j.id === j2.id).club; E.estados = S.ofertas.filter(o => [j1.id, j2.id].includes(o.jugador)).map(o => o.estado);
E.plata = [presB0 - S.miembros.find(m => m.competencia === L1.id && m.usuario === uB.id).presupuesto, S.miembros.find(m => m.competencia === L1.id && m.usuario === uA.id).presupuesto - presA0].map(x => +x.toFixed(2));
ok(E.pendientes === 2 && E.j1 === 'Arsenal' && E.j2 === 'Liverpool' && E.estados.join() === 'aceptada,rechazada' && E.plata[0] === j1.valor && E.plata[1] === j1.valor, 'E: oferta entre usuarios aceptada/rechazada: ' + JSON.stringify(E));
/* préstamo de un club de la IA (25% de su valor) y agente libre (prima del 20%) */
/* préstamo de un club de la IA: el club decide con probabilidades; si pide más se acepta su contraoferta, si rechaza se sube la oferta */
E.prestamoRondas = await pb.evaluate(async ([c, j, v]) => { const out = []; let m = +(v * 0.25).toFixed(2);
  for (let i = 0; i < 8; i++) { const r = await MCNube.rpc('ofertar', { p_comp: c, p_jugador: j, p_monto: m, p_tipo: 'prestamo' }); out.push(r.estado);
    if (r.estado === 'aceptada') break; if (r.estado === 'contraoferta') { const t = await MCNube.rpc('responder_oferta', { p_oferta: r.id, p_acepta: true }); out.push('acepto contra:' + t); break } m = +(m * 1.25).toFixed(2) } return out }, [L1.id, ia.id, ia.valor]);
E.prestamo = E.prestamoRondas.some(x => x === 'aceptada' || /acepto contra:aceptada/.test(x)) ? 'aceptada' : E.prestamoRondas.join();
E.libre = lib ? await pb.evaluate(async ([c, j, m]) => (await MCNube.rpc('ofertar', { p_comp: c, p_jugador: j, p_monto: m, p_tipo: 'libre' })).estado, [L1.id, lib.id, +(lib.valor * 0.2 + 0.01).toFixed(2)]) : 'sin libres';
E.prestado = S.jugadores.find(j => j.id === ia.id).prestado_de;
ok(E.prestamo === 'aceptada' && E.prestado === iaClub && E.libre === 'aceptada', 'E: préstamo/libre: ' + JSON.stringify([E.prestamo, E.prestado, E.libre]));
await pb.evaluate(() => { MCLigas._reintentar(); MCLigas._mt('prestamos') }); await pb.waitForTimeout(400); E.vePrestamo = await pb.evaluate(() => /a préstamo de/.test(document.getElementById('mcLig').textContent)); ok(E.vePrestamo, 'E: la pestaña Préstamos no muestra el préstamo');
await pb.evaluate(() => MCLigas._mt('historial')); await pb.waitForTimeout(200); E.historial = await pb.evaluate(() => document.querySelectorAll('#mcLig .lact').length); ok(E.historial >= 3, 'E: el historial de fichajes está vacío');
/* E2) entre usuarios con contraoferta (por pantalla): B ofrece poco, A contraoferta, B acepta la contraoferta */
{ const j3 = S.jugadores.filter(j => j.competencia === L1.id && j.club === 'Liverpool').sort((a, b) => a.grl - b.grl)[0];
  await pb.evaluate(() => MCLigas._mt('fichajes')); await pb.evaluate(id => MCLigas._ofertarHoja(id), j3.id); await pb.fill('#lMonto', String(+(j3.valor * 0.7).toFixed(2))); await clic(pb, '#mcLig .lhj button.ok'); await pb.waitForTimeout(400);
  await pa.evaluate(() => { MCLigas._reintentar(); MCLigas._mt('ofertas') }); await espera(pa, n => [...document.querySelectorAll('#mcLig .lof')].some(x => x.textContent.includes(n)), j3.nombre, 6000);
  await clic(pa, `#mcLig .lof:has-text("${j3.nombre}") button:has-text("Contraofertar")`); await pa.fill('#lContra', String(+(j3.valor * 1.2).toFixed(2))); await clic(pa, '#mcLig .lhj button.ok'); await pa.waitForTimeout(400);
  const o = S.ofertas.filter(x => x.jugador === j3.id).pop(); E.contraUsuarios = { turno: o.turno, monto: o.monto, ronda: o.ronda };
  await pb.evaluate(() => { MCLigas._reintentar(); MCLigas._mt('ofertas') }); await espera(pb, n => [...document.querySelectorAll('#mcLig .lof')].some(x => x.textContent.includes(n) && x.querySelector('.lbtn')), j3.nombre, 6000);
  await cap(pb, '08', 'contraoferta');
  await clic(pb, `#mcLig .lof:has-text("${j3.nombre}") .lbtn`); await pb.waitForTimeout(400);
  E.contraUsuarios.final = o.estado; E.contraUsuarios.club = S.jugadores.find(x => x.id === j3.id).club;
  ok(E.contraUsuarios.turno === 'comprador' && E.contraUsuarios.ronda === 2 && E.contraUsuarios.final === 'aceptada' && E.contraUsuarios.club === 'Arsenal' && Math.abs(E.contraUsuarios.monto - j3.valor * 1.2) < .02, 'E2: contraoferta entre usuarios: ' + JSON.stringify(E.contraUsuarios)) }
/* E3) A vende a la IA por pantalla: Vender → poner en venta → buscar compradores → Vender */
{ const j4 = S.jugadores.filter(j => j.competencia === L1.id && j.club === 'Liverpool').sort((a, b) => a.grl - b.grl)[0]; const p0 = S.miembros.find(m => m.competencia === L1.id && m.usuario === uA.id).presupuesto;
  await pa.evaluate(() => MCLigas._mt('vender')); await pa.waitForTimeout(200); await clic(pa, `#mcLig .ljg:has-text("${j4.nombre}")`);
  await pa.fill('#lVenta', String(j4.valor)); await clic(pa, '#mcLig .lhj button.ok'); await pa.waitForTimeout(400);
  await clic(pa, '#mcLig .lhj button:has-text("Buscar compradores")'); await espera(pa, () => document.querySelectorAll('#mcLig .lhj .lof').length > 0, null, 6000);
  E.ia = { ofertas: await pa.evaluate(() => [...document.querySelectorAll('#mcLig .lhj .lof b')].map(b => b.textContent)) }; await cap(pa, '08', 'vender-ia');
  const of = S.ofertas.filter(o => o.jugador === j4.id && o.de_club && o.estado === 'pendiente').sort((a, b) => b.monto - a.monto)[0];
  await clic(pa, `#mcLig .lhj .lof:has-text("${of.de_club}") .lbtn`); await pa.waitForTimeout(500);
  E.ia.club = S.jugadores.find(x => x.id === j4.id).club; E.ia.cobro = +(S.miembros.find(m => m.competencia === L1.id && m.usuario === uA.id).presupuesto - p0).toFixed(2); E.ia.monto = of.monto;
  ok(E.ia.ofertas.length >= 1 && E.ia.club === of.de_club && Math.abs(E.ia.cobro - of.monto) < .02, 'E3: venta a un club de la IA: ' + JSON.stringify(E.ia));
  await pa.evaluate(() => MCLigas._hoja(null)) }
/* E4) comprar en otras ligas del mundo (por pantalla: Todo el mundo, filtro de liga) */
{ await pb.evaluate(() => { MCLigas._mt('fichajes'); MCLigas._fuente('mundo') }); await espera(pb, () => document.querySelectorAll('#mcLig .ljg').length > 5, null, 30000);
  const ligas = ['España', 'Brasil']; E.mundo = [];
  const todos = await pb.evaluate(async L => { const M = await (async () => { for (let i = 0; i < 50 && !document.querySelector('#mcLig select[aria-label="Liga"]'); i++) await new Promise(r => setTimeout(r, 100)); return true })(); return true }, ligas);
  const filas = await pb.evaluate(L => window.__mundoPrueba = null, ligas);
  const cat = await pb.evaluate(L => { const out = {}; for (const k of L) { for (const c of (CLUBS[k] || [])) { window.__mcNoCareer = true; const r = rosterFor(c); window.__mcNoCareer = false;
      const h = s => { let x = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) } return (x >>> 0).toString(36) };
      r.filter(x => ['POR', 'DEF', 'MED', 'DEL'].includes(x[1])).forEach(x => { const cl = h(c + '|' + x[0]) + h(x[0] + '|' + c); out[cl] = { clave: cl, club: c, liga: k, nombre: x[0], pos: x[1], grl: Math.round(x[2]), edad: Math.round(x[3]), valor: +(+x[5]).toFixed(2) } }) } } return out }, ligas);
  Object.assign(S.mundo, cat);
  for (const lk of ligas) {
    await pb.evaluate(() => MCLigas._limpiar()); await pb.waitForTimeout(150);
    E.selPais = E.selPais || []; E.selPais.push(await pb.selectOption('#mcLig select[aria-label="País"]', { label: lk }).then(() => 'ok', e => e.message.slice(0, 80))); await pb.waitForTimeout(200);
    await pb.selectOption('#mcLig select[aria-label="Precio máximo"]', '1').catch(() => null); await pb.waitForTimeout(200);
    E.filas = E.filas || []; E.filas.push(await pb.evaluate(() => ({ n: document.querySelectorAll('#mcLig .ljg').length, pais: MCLigas._estado().mpais, fu: MCLigas._estado().mfu, txt: (document.querySelector('#mcLig .ljg') || {}).outerHTML })));
    const fila = await pb.evaluate(L => { const b = [...document.querySelectorAll('#mcLig .ljg')].find(x => x.getAttribute('onclick') && x.getAttribute('onclick').includes('_mundoHoja')); return b ? b.getAttribute('onclick').match(/'([0-9a-z]+)'/)[1] : null }, lk);
    if (!fila || !S.mundo[fila]) { E.mundo.push({ liga: lk, error: 'sin fila ' + fila }); continue }
    if (lk === 'España') await cap(pb, '08', 'mercado-mundo');
    let r = null, monto = +(S.mundo[fila].valor * 1.15).toFixed(2), rondas = [];
    for (let i = 0; i < 6; i++) { await pb.evaluate(cl => MCLigas._mundoHoja(cl), fila); await pb.fill('#lMonto', String(monto)); await clic(pb, '#mcLig .lhj button.ok'); await pb.waitForTimeout(400);
      const o = S.ofertas.filter(x => x.mundo_clave === fila).pop(); rondas.push(o.estado + (o.estado === 'pendiente' ? '(contra ' + o.monto + ')' : ''));
      if (o.estado === 'aceptada') break; if (o.estado === 'pendiente') { const t = await pb.evaluate(id => MCNube.rpc('responder_oferta', { p_oferta: id, p_acepta: true }), o.id); rondas.push('acepto:' + t); break } monto = +(monto * 1.3).toFixed(2) }
    const ya = S.jugadores.find(j => j.competencia === L1.id && j.origen === fila); E.mundo.push({ liga: lk, club: S.mundo[fila].club, jugador: S.mundo[fila].nombre, rondas, enPlantel: !!ya && ya.club === 'Arsenal' }) }
  ok(E.mundo.length === 2 && E.mundo.every(x => x.enPlantel), 'E4: compras en otras ligas del mundo: ' + JSON.stringify(E.mundo));
  E.mundoTrampa = await pb.evaluate(async id => { try { await MCNube.rpc('fichar_mundo', { p_comp: id, p_clave: 'zzzzzzzzzzzz', p_monto: 1 }); return 'pasó' } catch (e) { return e.message } }, L1.id); ok(/no existe/.test(E.mundoTrampa), 'E4: se pudo comprar un jugador inventado') }
/* E5) 100 ofertas al valor de mercado (fórmula del juego, la misma del servidor): no se aceptan todas */
E.cien = await pb.evaluate(() => { const M = Object.values(MCLigas._mundo() || {}).filter(x => x.valor >= 1); const out = { acepta: 0, contra: 0, rechaza: 0 };
  for (let i = 0; i < 100; i++) { const x = M[(i * 9973) % M.length]; const pl = M.filter(y => y.club === x.club); const d = MCNegocio.decidir({ valor: x.valor, oferta: x.valor, imp: MCNegocio.importancia(x, pl), anos: 1 + MCNegocio.hash(x.clave) % 5, edad: x.edad, eco: 20, ronda: 1, semilla: x.clave + i }); out[d.t]++ } return out });
ok(E.cien.acepta > 0 && E.cien.acepta < 100 && E.cien.contra > 0 && E.cien.rechaza > 0, 'E5: 100 ofertas al valor de mercado: ' + JSON.stringify(E.cien));


/* ---------- F) seguridad (simulado) ---------- */
const F = out.F = {};
F.editarAjena = await pb.evaluate(async id => { try { await MCNube.rpc('editar_liga', { p_comp: id, p: { nombre: 'hackeada' } }); return 'pasó' } catch (e) { return e.message } }, L1.id);
F.resultadoDirecto = await pb.evaluate(async id => { try { await MCNube.rest('comp_partidos', '', { method: 'POST', body: JSON.stringify({ competencia: id, fecha: 2, local: 'Arsenal', visitante: 'Liverpool', gl: 9, gv: 0 }) }); return 'pasó' } catch (e) { return e.message } }, L1.id);
F.jugadorDirecto = await pb.evaluate(async id => { try { await MCNube.rest('comp_jugadores', 'competencia=eq.' + id, { method: 'PATCH', body: JSON.stringify({ grl: 99 }) }); return 'pasó' } catch (e) { return e.message } }, L1.id);
const oC = await pc.evaluate(async ([c, j, m]) => MCNube.rpc('ofertar', { p_comp: c, p_jugador: j, p_monto: m }), [L1.id, delA[3].id, delA[3].valor]);
F.responderAjena = await pb.evaluate(async id => { try { await MCNube.rpc('responder_oferta', { p_oferta: id, p_acepta: true }); return 'pasó' } catch (e) { return e.message } }, oC.id);
F.borrarAjena = await pb.evaluate(async id => { try { await MCNube.rpc('borrar_liga', { p_comp: id }); return 'pasó' } catch (e) { return e.message } }, L1.id);
F.ajenaNoSeVe = await pb.evaluate(async id => (await MCNube.rest('competencias', 'select=id&id=eq.' + id)).length, L2.id);
F.gestionarB = await pb.evaluate(() => { MCLigas._ir('gestionar'); return /Solo el administrador/.test(document.getElementById('mcLig').textContent) });
ok(/administrador/.test(F.editarAjena) && /denied/.test(F.resultadoDirecto) && /denied/.test(F.jugadorDirecto) && /dueño/.test(F.responderAjena) && /administrador/.test(F.borrarAjena) && F.ajenaNoSeVe === 0 && F.gestionarB && L1.nombre === 'Premier Online', 'F: seguridad: ' + JSON.stringify(F));
await pb.evaluate(() => MCLigas._atras());

/* ---------- capturas de las pantallas de la liga (referencia 8) ---------- */
await pa.evaluate(() => MCLigas._irTab('participantes')); await pa.waitForTimeout(300); await cap(pa, '08', 'participantes'); await barrer(pa, 'participantes');
await pa.evaluate(() => { MCLigas._atras(); MCLigas._irTab('calendario') }); await pa.waitForTimeout(300); await pa.evaluate(() => MCLigas._cj(2)); await pa.waitForTimeout(150); await cap(pa, '08', 'calendario'); await barrer(pa, 'calendario');
await pa.evaluate(() => { MCLigas._atras(); MCLigas._irTab('tabla') }); await pa.waitForTimeout(300); await cap(pa, '08', 'tabla'); await barrer(pa, 'tabla');
await pa.evaluate(() => { MCLigas._atras(); MCLigas._irTab('estadisticas') }); await pa.waitForTimeout(300); await cap(pa, '08', 'estadisticas');
for (const t of ['asistencias', 'valor', 'rendimiento']) { await pa.evaluate(t => MCLigas._et(t), t); await pa.waitForTimeout(80); ok(!/Todavía no hay datos/.test(await T(pa)), 'estadísticas vacías en ' + t) }
await pa.evaluate(() => MCLigas._et('goleadores')); out.goleadores = await pa.evaluate(() => [...document.querySelectorAll('#mcLig .lst')].length); ok(out.goleadores > 0, 'no hay goleadores');
await barrer(pa, 'estadísticas');
await pa.evaluate(() => { MCLigas._atras(); MCLigas._tab('plantilla') }); await pa.waitForTimeout(500); await cap(pa, '09', 'plantilla');
/* cambio en la plantilla: titular ↔ suplente, se guarda y va al jugar */
out.plantilla = await pa.evaluate(() => { const a0 = JSON.parse(localStorage.getItem('mc_liga_alin_' + MCLigas._estado().id) || 'null'); const b = [...document.querySelectorAll('#mcLig .ljg')]; const tit = b.find(x => x.classList.contains('tit')), sup = b.find(x => !x.classList.contains('tit'));
  tit.click(); [...document.querySelectorAll('#mcLig .ljg')].find(x => !x.classList.contains('tit') && x.querySelector('b').textContent === sup.querySelector('b').textContent).click();
  const a = JSON.parse(localStorage.getItem('mc_liga_alin_' + MCLigas._estado().id)); return { cambio: !!a && a.once.length === 11, distinto: JSON.stringify(a0) !== JSON.stringify(a) } });
ok(out.plantilla.cambio && out.plantilla.distinto, 'la plantilla no guardó el cambio: ' + JSON.stringify(out.plantilla));
await barrer(pa, 'plantilla');
await pa.evaluate(() => MCLigas._tab('resumen')); await pa.waitForTimeout(300); await barrer(pa, 'resumen');

/* ---------- G) administración ---------- */
const G = out.G = {};
await pa.evaluate(() => MCLigas._ir('gestionar')); await pa.waitForTimeout(200); await cap(pa, '08', 'gestionar'); await barrer(pa, 'gestionar');
await clic(pa, '#mcLig .lfila.g:has-text("Datos generales")'); await pa.fill('#gNom', 'Premier Online 2'); await clic(pa, '#mcLig .lhj button.ok'); await pa.waitForTimeout(300); G.nombre = L1.nombre;
await clic(pa, '#mcLig .lfila.g:has-text("Reglas")'); await clic(pa, '#mcLig .lhj .l4s button:nth-child(3)'); await pa.waitForTimeout(300); G.frec = L1.reglas.frecuencia; await pa.evaluate(() => MCLigas._hoja(null));
await clic(pa, '#mcLig .lfila.g:has-text("Formato")'); G.formato = await pa.evaluate(() => /ya empezó/.test(document.querySelector('#mcLig .lhj').textContent)); await pa.evaluate(() => MCLigas._hoja(null));
await clic(pa, '#mcLig .lfila.g:has-text("Ajustes administrativos")'); await clic(pa, '#mcLig .lhj button:has-text("Pausar")'); await pa.waitForTimeout(300); G.pausada = L1.pausada;
G.jugarPausada = await pb.evaluate(async id => { try { await MCNube.fn('liga-online', { accion: 'jugar', competencia: id, alineacion: {} }); return 'pasó' } catch (e) { return e.message } }, L1.id);
await clic(pa, '#mcLig .lfila.g:has-text("Ajustes administrativos")'); await clic(pa, '#mcLig .lhj button:has-text("Reanudar")'); await pa.waitForTimeout(300); G.reanudada = !L1.pausada;
ok(G.nombre === 'Premier Online 2' && G.frec === 48 && G.formato && G.pausada && /pausada/.test(G.jugarPausada) && G.reanudada, 'G: editar/pausar: ' + JSON.stringify(G));
/* en la Copa Pública: expulsar a C, pasarle la administración... (se usa la de L2) */
await pa.evaluate(id => { MCLigas._abrirLiga(id); }, L2.id); await pa.waitForTimeout(500); await pa.evaluate(() => MCLigas._ir('gestionar')); await pa.waitForTimeout(300);
await clic(pa, '#mcLig .lfila.g:has-text("Ajustes administrativos")'); await clic(pa, '#mcLig .lhj button:has-text("Expulsar")'); await pa.waitForTimeout(400);
G.expulsado = !S.miembros.some(m => m.competencia === L2.id && m.usuario === uC.id); G.cNoVe = await pc.evaluate(async id => (await MCNube.rest('competencias', 'select=id&id=eq.' + id)).length, L2.id);
/* B se une y recibe la administración */
await pb.evaluate(async c => MCNube.rpc('unirse_liga', { p_codigo: c }), L2.codigo); await pa.evaluate(() => MCLigas._reintentar()); await pa.waitForTimeout(400);
await clic(pa, '#mcLig .lfila.g:has-text("Ajustes administrativos")'); await clic(pa, '#mcLig .lhj button:has-text("Darle la administración")'); await pa.waitForTimeout(400); G.admin = L2.creador === uB.id;
G.aNoAdmin = await pa.evaluate(() => /Solo el administrador/.test(document.getElementById('mcLig').textContent) || !MCLigas._datos().liga.admin);
/* B (nuevo administrador) la borra con confirmación (sin escribir BORRAR no se borra) */
await pb.evaluate(id => { MCLigas._abrirLiga(id) }, L2.id); await pb.waitForTimeout(500); await pb.evaluate(() => MCLigas._ir('gestionar')); await pb.waitForTimeout(300);
await clic(pb, '#mcLig .lfila.g:has-text("Ajustes administrativos")'); await clic(pb, '#mcLig .lhj button:has-text("Borrar la liga")'); await clic(pb, '#mcLig .lhj button.rojo'); G.sinConfirmar = !!S.comps.find(c => c.id === L2.id);
await pb.fill('#lBor', 'BORRAR'); await clic(pb, '#mcLig .lhj button.rojo'); await pb.waitForTimeout(500); G.borrada = !S.comps.find(c => c.id === L2.id); G.bVuelve = (await V(pb)).p;
ok(G.expulsado && G.cNoVe === 0 && G.admin && G.aNoAdmin && G.sinConfirmar && G.borrada && G.bVuelve === 'principal', 'G: expulsar/pasar admin/borrar: ' + JSON.stringify(G));

/* ---------- historial: una liga terminada con campeón y tu puesto ---------- */
const Hh = out.historial = {};
await pa.evaluate(() => MCLigas.abrir('crear')); await pa.fill('#lNom', 'LaLiga Amigos'); await clic(pa, '#mcLig .lnav .lbtn');
await pa.selectOption('#mcLig .lfld:first-child select', 'España'); await pa.waitForTimeout(100); await pa.selectOption('#mcLig .lfld:nth-child(2) select', '4'); await pa.waitForTimeout(100); await clic(pa, '#mcLig .lflechas .oro');
await pa.evaluate(() => MCLigas._f('club', MCLigas._estado().f.equipos[0])); await clic(pa, '#mcLig .lnav .lbtn'); await clic(pa, '#mcLig .lop:has-text("Solo ida")');
await clic(pa, '#mcLig .lnav .lbtn'); await clic(pa, '#mcLig .l3s button:nth-child(2)'); await clic(pa, '#mcLig .lnav .lbtn'); await clic(pa, '#mcLig .lbtn.grande');
await espera(pa, () => MCLigas._estado().p === 'creada' && MCLigas._datos().liga, null, 15000); const L3 = S.comps.find(c => c.nombre === 'LaLiga Amigos');
await clic(pa, '#mcLig .lbtn.grande'); await pa.waitForTimeout(400); await clic(pa, '#mcLig .laviso .lbtn:has-text("Empezar liga")'); await pa.waitForTimeout(500);
/* horario "lo define el anfitrión": el administrador avanza cada jornada (lo que no se jugó se simula) */
for (let i = 0; i < 4 && L3.estado !== 'terminada'; i++) { await pa.evaluate(() => MCLigas._ir('gestionar')); await pa.waitForTimeout(150); await clic(pa, '#mcLig .lbtn2.ancho'); await pa.waitForTimeout(500) }
Hh.estado = L3.estado; Hh.campeon = L3.estado_juego && L3.estado_juego.campeon; Hh.reglas = L3.reglas.horario;
await pa.evaluate(() => MCLigas.abrir('historial')); await pa.waitForTimeout(600); Hh.txt = await T(pa);
ok(Hh.reglas === 'anfitrion' && Hh.estado === 'terminada' && Hh.campeon && Hh.txt.includes('LaLiga Amigos') && /Tu puesto: (\d+º|🏆 Campeón)/.test(Hh.txt), 'historial: ' + JSON.stringify({ e: Hh.estado, c: Hh.campeon, r: Hh.reglas }));
await cap(pa, '01', 'historial');
await pa.evaluate(() => MCLigas.abrir('principal')); await espera(pa, () => MCLigas._datos().mias); await pa.waitForTimeout(300);
await cap(pa, '01', 'principal'); await barrer(pa, 'principal');
out.principal = await pa.evaluate(() => [...document.querySelectorAll('#mcLig .lfila')].map(f => f.textContent.replace(/\s+/g, ' ').trim()));

/* ---------- H) medidas a 390 y 430 px ---------- */
const Hm = out.medidas = {};
for (const w of [390, 430]) { await pa.setViewportSize({ width: w, height: 860 }); const r = {};
  for (const [n, f] of [['principal', 'MCLigas.abrir("principal")'], ['crear1', 'MCLigas.abrir("crear")'], ['crear2', 'MCLigas.abrir("crear");MCLigas._estado().f.nombre="X";MCLigas._paso(2);MCLigas._todos(1)'], ['crear3', 'MCLigas.abrir("crear");MCLigas._estado().f.nombre="X";MCLigas._todos(1);MCLigas._estado().f.club=MCLigas._estado().f.equipos[0];MCLigas._paso(3)'],
    ['crear4', 'MCLigas.abrir("crear");MCLigas._estado().f.nombre="X";MCLigas._todos(1);MCLigas._estado().f.club=MCLigas._estado().f.equipos[0];MCLigas._paso(4)'], ['crear5', 'MCLigas.abrir("crear");MCLigas._estado().f.nombre="X";MCLigas._todos(1);MCLigas._estado().f.club=MCLigas._estado().f.equipos[0];MCLigas._paso(5)'],
    ['liga', `MCLigas.abrir("principal");MCLigas._abrirLiga("${L1.id}")`], ['creada', `MCLigas.abrir("principal");MCLigas._ir("creada",{id:"${L1.id}"})`]]) {
    await pa.evaluate(f); await pa.waitForTimeout(n === 'liga' || n === 'creada' ? 900 : 250); r[n] = await desborde(pa) }
  for (const t of ['tabla', 'calendario', 'mercado', 'estadisticas', 'participantes', 'plantilla']) { await pa.evaluate(t => MCLigas._tab(t), t); await pa.waitForTimeout(250); r[t] = await desborde(pa) }
  Hm[w] = r; Object.entries(r).forEach(([k, v]) => ok(!v.length, `H: a ${w} px se desborda ${k}: ${v.join(' ')}`));
  if (w === 430) { await pa.evaluate(() => MCLigas._tab('resumen')); await pa.waitForTimeout(300); await cap(pa, '11', 'resumen-430') } }

/* ---------- I) referencia | juego ---------- */
const I = out.I = {}; const comp = await (await browser.newContext({ viewport: { width: 860, height: 900 } })).newPage();
const REF = { '01': 'ligas-01.jpg', '02': 'ligas-02.jpg', '03': 'ligas-03.jpg', '04': 'ligas-04.jpg', '05': 'ligas-05.jpg', '06': 'ligas-06.jpg', '07': 'ligas-07.jpg', '08': 'ligas-08.jpg', '09': 'ligas-09.jpg' };
for (const [n, ref] of Object.entries(REF)) { const L = caps[n] || []; if (!L.length) { fallas.push('I: falta la captura ' + n); continue }
  const a = readFileSync('tests/referencias/' + ref).toString('base64'); const ancho = n === '08' ? 760 : 393;
  const imgs = L.map(f => `<div><div>Juego · ${f}</div><img src="data:image/png;base64,${readFileSync('tests/out/' + f).toString('base64')}" style="width:${n === '08' ? 250 : 393}px"></div>`).join('');
  await comp.setContent(`<body style="margin:0;background:#111;display:flex;flex-wrap:wrap;gap:10px;padding:10px;font:13px sans-serif;color:#fff;align-items:flex-start"><div><div>Referencia · ${ref}</div><img src="data:image/jpeg;base64,${a}" style="width:${ancho}px"></div>${imgs}</body>`);
  await comp.waitForTimeout(150); await comp.screenshot({ path: `tests/out/comparar-ligas-${n}.png`, fullPage: true }); I[n] = L }

for (const P of [PA, PB, PC]) { const raros = P.afuera.filter(u => !u.startsWith(SUPA) && !/fonts\.(googleapis|gstatic)|footylogos\.com/.test(u)); ok(!raros.length, 'pedidos a otros sitios: ' + raros.slice(0, 3).join(' ')) }
out.pedidosWS = S.pedidos.filter(p => p.startsWith('WS ')).length;
await browser.close();
if (errores.length) fallas.push(errores.length + ' errores de JavaScript: ' + errores.slice(0, 4).join(' | '));
writeFileSync('tests/out/ligas.json', JSON.stringify({ fallas, out }, null, 1));
console.log('A) sin sesión → login → vuelve:', JSON.stringify(A));
console.log('B) asistente:', JSON.stringify({ codigo: B.codigo, logo: B.logo, equiv: B.equiv, datos: B.datos && { equipos: B.datos.equipos, jugadores: B.datos.jugadores, libres: B.datos.libres } }));
console.log('C) unirse:', JSON.stringify({ link: C.link, l2: C.l2, c: C.c, cClub: C.cClub }));
console.log('D) jugar:', JSON.stringify({ j1: D.j1, aJugo: D.aJugo, reSim: D.reSim, fecha: D.fecha, usuariosV3: D.usuariosV3, tick: D.porPlazo, rt: D.rtB }));
console.log('E) mercado:', JSON.stringify(E));
console.log('F) seguridad:', JSON.stringify(F));
console.log('G) admin:', JSON.stringify(G));
console.log('historial:', JSON.stringify({ estado: Hh.estado, campeon: Hh.campeon }));
console.log('H) botones:', Object.entries(out.H || {}).map(([k, v]) => `${k}: ${v.tocados}/${v.total}`).join(' · '));
console.log('I) comparaciones:', Object.keys(I).length, '(tests/out/comparar-ligas-*.png)');
if (fallas.length) { console.log('\nFALLAS:\n- ' + fallas.join('\n- ')); process.exit(1) }
console.log('\nOK: ligas online');
