/* MODO CARRERA 12.19 · CATÁLOGO DEL MUNDO PARA EL MERCADO ONLINE
   Abre el juego, carga todas las ligas y arma la lista de TODOS los jugadores (los mismos que ve cada celular: los
   planteles son deterministas). La guarda en data/online/catalogo-NN.json (partes de ~10 000 jugadores), que el
   servidor carga en la tabla mundo_jugadores. Con eso el servidor valida cada compra a un club de cualquier liga
   (nadie puede inventar un jugador ni cambiarle el GRL). Uso: node tools/catalogo-online.mjs http://localhost:8080/index.html */
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
const URL = process.argv[2] || 'http://localhost:8080/index.html';
const b = await chromium.launch(); const p = await b.newPage();
await p.route(u => !u.href.startsWith(new globalThis.URL(URL).origin), r => r.abort());
await p.goto(URL); await p.waitForTimeout(2500);
const filas = await p.evaluate(async () => { await MC_DIVR.cargarTodo();
  const h = s => { let x = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) } return (x >>> 0).toString(36) };
  const out = [], vistos = new Set();
  for (const k of Object.keys(CLUBS).sort()) { let pais = k; try { pais = MC_DIVR.esDiv(k) ? MC_DIVR.paisDe(k) : k } catch (e) { }
    const liga = (window.LEAGUES && LEAGUES[k] && LEAGUES[k].nombre) || k;
    for (const c of CLUBS[k]) { let r = []; try { window.__mcNoCareer = true; r = rosterFor(c) || [] } finally { window.__mcNoCareer = false }
      for (const x of r) { if (!['POR', 'DEF', 'MED', 'DEL'].includes(x[1])) continue; const clave = h(c + '|' + x[0]) + h(x[0] + '|' + c); if (vistos.has(clave)) continue; vistos.add(clave);
        out.push([clave, c, k, liga, pais, String(x[0]).slice(0, 60), x[1], Math.max(30, Math.min(99, Math.round(+x[2] || 60))), Math.max(14, Math.min(50, Math.round(+x[3] || 26))), Math.max(0.05, Math.min(250, +(+x[5] || 0.5).toFixed(2)))]) } } }
  return out });
await b.close();
mkdirSync('data/online', { recursive: true }); for (const f of readdirSync('data/online')) if (/^catalogo-\d+\.json$/.test(f)) unlinkSync('data/online/' + f);
const N = 10000; let n = 0; for (let i = 0; i < filas.length; i += N, n++) writeFileSync(`data/online/catalogo-${String(n).padStart(2, '0')}.json`, JSON.stringify(filas.slice(i, i + N)));
writeFileSync('data/online/catalogo.json', JSON.stringify({ version: 1, jugadores: filas.length, partes: n, columnas: ['clave', 'club', 'liga_key', 'liga', 'pais', 'nombre', 'pos', 'grl', 'edad', 'valor'] }));
console.log('catálogo:', filas.length, 'jugadores en', n, 'partes');
