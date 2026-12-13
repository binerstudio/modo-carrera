/* Mapa de una hoja vieja: bytes por contenedor (primer id del selector) y reglas ESTÁTICAMENTE muertas
   (alguna clase o id obligatorio de cada selector no aparece en ningún .js / .html de la app).
   Uso: node poda-mapa.mjs css/mc12-diseno.css [--lista] */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { reglas, partir, fichas } from './css-reglas.mjs';
const RAIZ = '/home/user/modo-carrera', arch = process.argv[2], lista = process.argv.includes('--lista');
const t = readFileSync(join(RAIZ, arch), 'utf8');
/* fuentes donde puede nacer una clase o un id: index.html y todo .js de la app (no pruebas, no maqueta, no datos binarios) */
const fuentes = []; const andar = d => { for (const f of readdirSync(d)) { const p = join(d, f); if (/^(tests|diseno|node_modules|\.git|\.trabajo|\.claude|capturas-ci|assets)$/.test(f)) continue; const s = statSync(p); if (s.isDirectory()) andar(p); else if (/\.(js|html)$/.test(f)) fuentes.push(readFileSync(p, 'utf8')) } };
andar(RAIZ); const SRC = fuentes.join('\n');
const memo = new Map();
const vivo = tok => { if (memo.has(tok)) return memo.get(tok);
  const esc = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); let r = new RegExp('(^|[^A-Za-z0-9_-])' + esc + '([^A-Za-z0-9_-]|$)').test(SRC);
  if (!r) { // ¿se arma por partes? un prefijo que termina en - o _ (o seguido de dígitos) pegado a una comilla, ${ o +
    for (let i = 1; i < tok.length && !r; i++) { const p = tok.slice(0, i); if (!/[-_]$/.test(p) && !/^\d+$/.test(tok.slice(i))) continue; const e = p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (new RegExp('(^|[^A-Za-z0-9_-])' + e + "(['\"`]|\\$\\{)").test(SRC)) r = true }
    for (let i = 1; i < tok.length && !r; i++) { const p = tok.slice(i); if (!/^[-_]/.test(p)) continue; const e = p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (new RegExp("(['\"`}])" + e + '([^A-Za-z0-9_-]|$)').test(SRC)) r = true }
  }
  memo.set(tok, r); return r };
const R = reglas(t).filter(r => r.tipo === 'regla');
const grupos = new Map(); let muertas = 0, bytesM = 0, parciales = 0; const det = [];
for (const r of R) {
  const sels = partir(r.sel), est = sels.map(s => { const f = fichas(s); const falta = [...f.ids.map(x => '#' + x), ...f.clases.map(x => '.' + x)].filter(x => !vivo(x.slice(1))); return { s, falta } });
  const todas = est.every(e => e.falta.length), alguna = est.some(e => e.falta.length);
  const g = (/#[A-Za-z][\w-]*/.exec(r.sel) || ['(sin id)'])[0]; const a = grupos.get(g) || { n: 0, b: 0, bm: 0 }; a.n++; a.b += r.fin - r.ini; if (todas) a.bm += r.fin - r.ini; grupos.set(g, a);
  if (todas) { muertas++; bytesM += r.fin - r.ini; det.push(`${t.slice(0, r.ini).split('\n').length}: ${r.sel.slice(0, 110)}   ✗ ${[...new Set(est.flatMap(e => e.falta))].slice(0, 4).join(' ')}`) } else if (alguna) parciales++;
}
console.log(`${arch}: ${t.length} B · ${R.length} reglas · muertas (estático) ${muertas} = ${bytesM} B · con algún selector muerto ${parciales}`);
console.log([...grupos].sort((a, b) => b[1].b - a[1].b).slice(0, 40).map(([g, a]) => `${String(a.b).padStart(7)} B ${String(a.n).padStart(4)} reglas  ${g}${a.bm ? '   (muertas ' + a.bm + ' B)' : ''}`).join('\n'));
if (lista) console.log(det.join('\n'));
