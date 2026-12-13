/* encierra en @media (hover:hover) and (pointer:fine) las reglas :hover de una sola línea: node hover-encerrar.mjs archivo.css:58,98 … */
import { readFileSync, writeFileSync } from 'node:fs';
for (const a of process.argv.slice(2)) {
  const [f, ls] = a.split(':'), L = readFileSync(f, 'utf8').split('\n');
  for (const n of ls.split(',').map(Number)) {
    const s = L[n - 1], m = /^(\s*)([^{}@]+)\{([^{}]*)\}\s*$/.exec(s);
    if (!m) throw new Error(`${f}:${n} no es una regla de una línea: ${s.slice(0, 80)}`);
    const sel = m[2].split(',').map(x => x.trim()), h = sel.filter(x => /:hover/.test(x)), o = sel.filter(x => !/:hover/.test(x));
    if (!h.length) throw new Error(`${f}:${n} sin :hover`);
    L[n - 1] = m[1] + (o.length ? `${o.join(',')}{${m[3]}}` : '') + `@media (hover:hover) and (pointer:fine){${h.join(',')}{${m[3]}}}`;
    console.log(`${f}:${n} ${L[n - 1].trim().slice(0, 150)}`);
  }
  writeFileSync(f, L.join('\n'));
}
