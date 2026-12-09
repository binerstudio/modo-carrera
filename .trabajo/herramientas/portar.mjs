/* Porta un CSS de la maqueta (diseno/maqueta.css, diseno/movimiento.css) al CSS de la app:
   - cada clase .x pasa a .en-x (prefijo, para no chocar con el CSS heredado)
   - el selector de etiqueta `main` pasa a `.en-main`; `*` pasa a `.en-r,.en-r *` (raíz de cada render nuevo)
   - html / body sueltos se dejan aparte (los resuelve el armazón): se emiten comentados con la marca «ARMAZON»
   - las variables de :root (--y, --pan, --line…) pasan a --en-y, --en-pan, --en-line…
   - 'BSC' → 'Barlow Semi Condensed' (css/fuentes.css); se quitan los @font-face
   Uso: node portar.mjs <entrada.css> <salida.css> */
import postcss from 'postcss';
import sp from 'postcss-selector-parser';
import { readFileSync, writeFileSync } from 'node:fs';
const [, , ent, sal] = process.argv;
const P = 'en-';
const tx = sp(root => {
  root.walkClasses(c => { c.value = P + c.value });
  root.walkTags(t => { if (t.value === 'main') t.replaceWith(sp.className({ value: P + 'main' })) });
  root.walkUniversals(u => { /* se resuelve abajo, por regla */ });
});
const css = readFileSync(ent, 'utf8');
const r = postcss.parse(css);
const armazon = [];
r.walkAtRules('font-face', a => a.remove());
r.walkRules(rule => {
  if (rule.parent.type === 'atrule' && /keyframes/.test(rule.parent.name)) return;
  const sels = rule.selectors;
  // reglas sueltas de html / body / * → armazón
  const soloBase = sels.every(s => /^(html|body|\*)$/.test(s.trim()));
  if (soloBase) {
    if (sels.some(s => s.trim() === '*')) { rule.selector = '.en-r,.en-r *'; return }
    armazon.push(rule.toString().replace(/\*\//g, '* /')); rule.remove(); return;
  }
  rule.selector = tx.processSync(rule.selector);
});
let out = r.toString().replace(/'BSC'/g, "'Barlow Semi Condensed'");
// variables de :root de la maqueta → --n-* (algunas chocan con las heredadas: --red, --line)
for (const v of ['y', 'g2', 'g', 'w', 'mut', 'red', 'ok', 'pan2', 'pan', 'line', 'r', 'gap']) out = out.replace(new RegExp('--' + v + '(?=[:)])', 'g'), '--en-' + v);
out = out.replace(/\n{3,}/g, '\n\n');
const cab = `/* Portado de ${ent.split('/').slice(-2).join('/')} con herramientas/portar.mjs (prefijo en-). */\n` +
  (armazon.length ? `/* ARMAZON (reglas de html/body de la maqueta, las resuelve el armazón de la app):\n${armazon.join('\n')}\n*/\n` : '');
writeFileSync(sal, cab + out);
console.log('ok', sal, out.length, 'bytes;', armazon.length, 'reglas de armazón aparte');
