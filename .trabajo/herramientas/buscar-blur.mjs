/* Lista las reglas con backdrop-filter o blur( de los archivos dados. Uso: node buscar-blur.mjs a.css b.css … */
import postcss from 'postcss';
import { readFileSync } from 'node:fs';
for (const f of process.argv.slice(2)) {
  let css = readFileSync(f, 'utf8');
  if (f.endsWith('.html')) css = [...css.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  const r = postcss.parse(css);
  r.walkDecls(d => { if (/backdrop-filter/.test(d.prop) || /blur\(/.test(d.value)) { const ru = d.parent; console.log(`${f}:${d.source.start.line} [${ru.parent.type === 'atrule' ? '@' + ru.parent.name + ' ' + ru.parent.params + ' ' : ''}${(ru.selector || '').slice(0, 110)}] ${d.prop}:${d.value}${d.important ? '!important' : ''}  || bg=${(ru.nodes.find(n => n.prop === 'background' || n.prop === 'background-color') || {}).value || ''}`.slice(0, 330)) } });
}
