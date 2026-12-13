/* ¿Partir una hoja en dos conserva todas sus reglas? Compara, con el lector del navegador, el conjunto de
   (grupos @media…, selector suelto, declaraciones) del original contra la suma de las partes.
   Uso: node css-igual.mjs <original.css> <parte1.css> [parte2.css …]   (rutas de archivo) */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const [orig, ...partes] = process.argv.slice(2);
const b = await chromium.launch(), p = await (await b.newContext()).newPage();
const plano = async txt => p.evaluate(t => {
  const sh = new CSSStyleSheet(); sh.replaceSync(t); const out = [];
  const partir = sel => { const o = []; let par = 0, cor = 0, ini = 0; for (let i = 0; i < sel.length; i++) { const c = sel[i]; if (c === '(') par++; else if (c === ')') par--; else if (c === '[') cor++; else if (c === ']') cor--; else if (c === ',' && !par && !cor) { o.push(sel.slice(ini, i).trim()); ini = i + 1 } } o.push(sel.slice(ini).trim()); return o };
  const andar = (rules, cad) => { for (const r of rules) {
    if (r instanceof CSSStyleRule) { for (const s of partir(r.selectorText)) out.push(cad + ' || ' + s + ' || ' + r.style.cssText); if (r.cssRules && r.cssRules.length) andar(r.cssRules, cad + ' & ' + r.selectorText) }
    else if (r.cssRules && !(r instanceof CSSKeyframesRule)) andar(r.cssRules, cad + ' @ ' + r.cssText.split('{')[0].trim());
    else out.push(cad + ' || ' + r.cssText) } };
  andar(sh.cssRules, ''); return out;
}, txt);
const A = await plano(readFileSync(orig, 'utf8')); let B = []; for (const f of partes) B = B.concat(await plano(readFileSync(f, 'utf8')));
await b.close();
const cuenta = l => { const m = new Map(); l.forEach(x => m.set(x, (m.get(x) || 0) + 1)); return m };
const a = cuenta(A), c = cuenta(B), faltan = [], sobran = [];
a.forEach((n, k) => { const d = n - (c.get(k) || 0); if (d > 0) faltan.push(`×${d} ${k.slice(0, 200)}`) });
c.forEach((n, k) => { const d = n - (a.get(k) || 0); if (d > 0) sobran.push(`×${d} ${k.slice(0, 200)}`) });
console.log(`original ${A.length} · partes ${B.length} · faltan ${faltan.length} · sobran ${sobran.length}`);
faltan.slice(0, 15).forEach(x => console.log('  FALTA ' + x)); sobran.slice(0, 15).forEach(x => console.log('  SOBRA ' + x));
process.exit(faltan.length || sobran.length ? 1 : 0);
