/* MODO CARRERA · ETAPA 7 · EL JUEGO SIN CUENTA Y SIN INTERNET (más la seguridad del frontend)
   A) Sin cuenta: al abrir no se hace ningún pedido a Supabase; se crea una carrera, se juegan partidos, un torneo
      personalizado completo y se guarda, igual que antes, sin ningún pedido afuera.
   B) Sin internet (el navegador en modo sin conexión después de abrir): la pantalla ☁️ Online avisa que no hay
      conexión y no rompe; intentar entrar da un aviso; el juego sigue (partidos y guardado).
   C) Con una sesión guardada y sin internet: abre igual, guarda, y la subida automática falla en silencio.
   D) Seguridad: en los archivos que carga el juego no hay ninguna clave secreta (service_role, ni JWT con otro rol que
      anon, ni claves sb_secret); config.js tiene solo la URL y la clave pública.
   E) Compresión y conflictos: comprimir/descomprimir una carrera da lo mismo y pesa menos de la mitad; la lógica de
      "subir / bajar / igual / conflicto" da lo correcto en cada caso.
   Uso: node tests/online-sin-cuenta.mjs <url>                                                                  */
import { chromium } from 'playwright';
import { readFileSync, readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const fallas = [], out = {}, errores = [];
const ok = (c, m) => { if (!c) fallas.push(m) };
const browser = await chromium.launch();
async function nuevo(nombre, init) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); const page = await ctx.newPage(); const afuera = [];
  if (init) await page.addInitScript(init);
  page.on('pageerror', e => errores.push(nombre + ': ' + e.message));
  page.on('dialog', d => d.accept());
  page.on('request', r => { const u = r.url(); if (!u.startsWith(new globalThis.URL(URL).origin) && !u.startsWith('data:') && !u.startsWith('blob:')) afuera.push(u) });
  await ctx.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
  await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1500);
  return { ctx, page, afuera };
}
const supa = L => L.filter(u => /supabase\.co/.test(u));
const crearCarrera = p => p.evaluate(() => { go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate';
  document.getElementById('manager').value = 'Sin cuenta'; window.MC_IA_NUEVAS = 'v2'; createCareer(); for (let i = 0; i < 3; i++) { openMatch(); mcSimEnd(); match.finished = true } save();
  return { id: career.id, round: career.round, played: career.played, guardado: !!localStorage.getItem('mc_career_v7_' + career.id) } });

/* ---------- A) sin cuenta ---------- */
const A = await nuevo('A');
/* 12.15: la cuenta se abre con el ícono de persona del inicio (antes, un botón ☁️) */
const botonInicio = await A.page.evaluate(() => !!document.querySelector('#miH .usr'));
const a = await crearCarrera(A.page);
const tor = await A.page.evaluate(() => { const T = MCTorneos.crear({ nombre: 'Sin cuenta', tipo: 'ko', n: 8, equipos: ['River Plate', 'Boca Juniors', 'Racing Club', 'Independiente', 'San Lorenzo', 'Huracán', 'Vélez Sarsfield', 'Estudiantes de La Plata'].filter(c => (CLUBS.Argentina || []).includes(c)).concat((CLUBS.Argentina || []).slice(0, 8)).filter((c, i, x) => x.indexOf(c) === i).slice(0, 8), koPartidos: 1, finalPartidos: 1 }); MCTorneos.simularTodo(T.id); return MCTorneos.obtener(T.id).estado.campeon });
await A.page.evaluate(() => MCOnline.abrir()); await A.page.waitForSelector('#mcOn'); const txtA = await A.page.textContent('#mcOn');
out.A = { botonInicio, carrera: a, torneo: tor, pantalla: /opcional/.test(txtA), sesion: await A.page.evaluate(() => !!MCNube.sesion()), pedidosSupabase: supa(A.afuera).length };
ok(a.guardado && a.played >= 2, 'sin cuenta no se jugó o no se guardó la carrera: ' + JSON.stringify(a));
ok(!!tor, 'sin cuenta no terminó el torneo personalizado');
ok(botonInicio, 'no está el ícono de persona (Cuenta) en el inicio');
ok(out.A.pantalla, 'la pantalla Online no explica que la cuenta es opcional');
ok(out.A.pedidosSupabase === 0, 'sin cuenta se hicieron pedidos a Supabase: ' + supa(A.afuera).slice(0, 3).join(', '));

/* ---------- B) sin internet ---------- */
const B = await nuevo('B'); const b0 = await crearCarrera(B.page); await B.ctx.setOffline(true);
await B.page.evaluate(() => { window.dispatchEvent(new Event('offline')) });
await B.page.evaluate(() => MCOnline.abrir()); await B.page.waitForSelector('#mcOn');
const avisoSinRed = /Sin conexión/.test(await B.page.textContent('#mcOn'));
await B.page.fill('#mcOn #onEm', 'alguien@ejemplo.com'); await B.page.fill('#mcOn #onPw', 'x123456'); await B.page.click('#mcOn .btn:has-text("Entrar")'); await B.page.waitForTimeout(500);
const errEntrar = await B.page.evaluate(() => (document.querySelector('#mcOn .err') || {}).textContent || '');
const b1 = await B.page.evaluate(() => { MCOnline.cerrar(); for (let i = 0; i < 3; i++) { openMatch(); mcSimEnd(); match.finished = true } save(); const g = JSON.parse(localStorage.getItem('mc_career_v7_' + career.id)); return { round: career.round, played: career.played, guardada: g.played } });
out.B = { avisoSinRed, errEntrar, antes: b0.played, despues: b1 };
ok(avisoSinRed, 'sin internet la pantalla Online no avisa que no hay conexión');
ok(/conexión/i.test(errEntrar), 'sin internet, entrar no da un aviso claro: ' + errEntrar);
ok(b1.played >= b0.played + 2 && b1.guardada === b1.played, 'sin internet el juego no siguió o no guardó: ' + JSON.stringify([b0, b1]));

/* ---------- C) con sesión guardada y sin internet ---------- */
const sesFalsa = JSON.stringify({ access_token: 'x.y.z', refresh_token: 'r', expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: '00000000-0000-0000-0000-000000000000', email: 'prueba@ejemplo.com' } });
const C = await nuevo('C', `try{localStorage.setItem('mc_nube_sesion',${JSON.stringify(sesFalsa)})}catch(e){}`);
await C.ctx.setOffline(true);
const c1 = await crearCarrera(C.page);
const sync = await C.page.evaluate(async id => { try { await MCNube.sincronizar(id); return 'sin error visible' } catch (e) { return 'aviso: ' + e.message } }, c1.id);
await C.page.waitForTimeout(500);
out.C = { carrera: c1, sync, sesion: await C.page.evaluate(() => !!MCNube.sesion()) };
ok(c1.guardado && c1.played >= 2, 'con sesión y sin internet no se pudo jugar o guardar: ' + JSON.stringify(c1));

/* ---------- D) seguridad del frontend ---------- */
const raiz = new globalThis.URL('..', import.meta.url).pathname;
const archivos = []; const rec = d => readdirSync(d).forEach(f => { const p = join(d, f); if (statSync(p).isDirectory()) rec(p); else if (/\.(js|html|json)$/.test(f)) archivos.push(p) });
['js', 'data'].forEach(d => rec(join(raiz, d))); archivos.push(join(raiz, 'index.html'), join(raiz, 'sw.js'), join(raiz, 'supabase/functions/liga-online/nucleo.js'));
const malos = [];
archivos.forEach(f => { const t = readFileSync(f, 'utf8');
  if (/service_role/.test(t.replace(/nunca la service_role|NUNCA poner acá la service_role|service_role ni otra/gi, ''))) malos.push(f + ': menciona service_role');
  if (/sb_secret_[A-Za-z0-9_-]{10,}/.test(t)) malos.push(f + ': clave sb_secret');
  (t.match(/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g) || []).forEach(j => { try { const p = JSON.parse(Buffer.from(j.split('.')[1], 'base64url').toString()); if (p.role !== 'anon') malos.push(f + ': JWT con rol ' + p.role) } catch (e) { } }) });
const cfg = readFileSync(join(raiz, 'js/online/config.js'), 'utf8');
out.D = { archivos: archivos.length, malos, clavePublica: /clave:\s*'sb_publishable_[A-Za-z0-9_-]+'/.test(cfg) };
ok(!malos.length, 'hay claves secretas en el frontend: ' + malos.join(' | '));
ok(out.D.clavePublica, 'config.js no tiene una clave pública (sb_publishable_)');

/* ---------- E) compresión y conflictos ---------- */
out.E = await A.page.evaluate(async () => {
  const raw = localStorage.getItem('mc_career_v7_' + career.id); const z = await MCNube.comprimir(raw); const back = await MCNube.descomprimir(z.formato, z.datos);
  const L = s => ({ c: { _guardado: s } }), K = MCNube.clasificar;
  const casos = { soloLocal: K(L(3), null, null), soloNube: K(null, { seq: 3, actualizado: 't1' }, null), igual: K(L(5), { seq: 5, actualizado: 't1' }, { seq: 5, act: 't1' }),
    subir: K(L(6), { seq: 5, actualizado: 't1' }, { seq: 5, act: 't1' }), bajar: K(L(5), { seq: 9, actualizado: 't2' }, { seq: 5, act: 't1' }),
    conflicto: K(L(6), { seq: 9, actualizado: 't2' }, { seq: 5, act: 't1' }), sinHistoriaDistinto: K(L(4), { seq: 7, actualizado: 't1' }, null) };
  return { originalKB: Math.round(raw.length / 1024), comprimidoKB: Math.round(z.datos.length / 1024), formato: z.formato, igual: back === raw, casos };
});
ok(out.E.igual && out.E.formato === 'gzip-b64', 'comprimir y descomprimir no da lo mismo');
ok(out.E.comprimidoKB * 2 < out.E.originalKB, `la carrera comprimida no pesa menos de la mitad (${out.E.originalKB} → ${out.E.comprimidoKB} KB)`);
const esp = { soloLocal: 'subir', soloNube: 'bajar', igual: 'igual', subir: 'subir', bajar: 'bajar', conflicto: 'conflicto', sinHistoriaDistinto: 'conflicto' };
Object.entries(esp).forEach(([k, v]) => ok(out.E.casos[k] === v, `conflictos: el caso ${k} dio ${out.E.casos[k]} (se esperaba ${v})`));

await browser.close();
const relevantes = errores.filter(e => !/net::ERR|Failed to fetch|NetworkError/.test(e));
if (relevantes.length) fallas.push(relevantes.length + ' errores de JavaScript: ' + relevantes.slice(0, 3).join(' | '));
out.errores = errores.slice(0, 10); out.fallas = fallas; out.ok = !fallas.length;
mkdirSync('tests/out', { recursive: true }); writeFileSync('tests/out/online-sin-cuenta.json', JSON.stringify(out, null, 1));
console.log(`SIN CUENTA Y SIN INTERNET · ${out.ok ? 'OK' : 'FALLÓ'}`);
console.log(`A) sin cuenta: ícono de Cuenta en el inicio ${out.A.botonInicio} · carrera ${out.A.carrera.played} partidos guardada ${out.A.carrera.guardado} · torneo campeón ${out.A.torneo} · pedidos a Supabase ${out.A.pedidosSupabase}`);
console.log(`B) sin internet: aviso ${out.B.avisoSinRed} · al entrar: "${out.B.errEntrar.slice(0, 90)}" · partidos ${out.B.antes} → ${out.B.despues.played} (guardados ${out.B.despues.guardada})`);
console.log(`C) con sesión y sin internet: carrera ${out.C.carrera.played} partidos guardada ${out.C.carrera.guardado} · sincronizar: ${out.C.sync}`);
console.log(`D) seguridad: ${out.D.archivos} archivos revisados · claves secretas ${out.D.malos.length} · clave pública en config.js ${out.D.clavePublica}`);
console.log(`E) carrera ${out.E.originalKB} KB → ${out.E.comprimidoKB} KB comprimida (${out.E.formato}, vuelve igual ${out.E.igual}) · conflictos ${JSON.stringify(out.E.casos)}`);
fallas.forEach(f => console.log('FALLA:', f));
process.exit(out.ok ? 0 : 1);
