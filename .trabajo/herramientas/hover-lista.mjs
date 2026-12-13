/* lista los selectores con :hover de las hojas dadas y dice si están dentro de @media (hover:hover) and (pointer:fine) */
import { readFileSync } from 'node:fs';
let fuera = 0, dentro = 0;
for (const f of process.argv.slice(2)) {
  const t = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
  const pila = []; let i = 0, ini = 0;
  const lin = k => t.slice(0, k).split('\n').length;
  while (i < t.length) {
    const c = t[i];
    if (c === '{') { const pre = t.slice(ini, i).trim(); pila.push(pre); ini = i + 1;
      if (!pre.startsWith('@') && /:hover/.test(pre)) { const med = pila.filter(x => x.startsWith('@media')).join(' '); const ok = /hover\s*:\s*hover/.test(med);
        // ¿qué declara? (para saber si mueve algo)
        const fin = t.indexOf('}', i); const decl = t.slice(i + 1, fin).replace(/\s+/g, ' ').trim();
        if (ok) dentro++; else { fuera++; console.log(`${f}:${lin(i)} ${pre.replace(/\s+/g, ' ').slice(-110)} { ${decl.slice(0, 110)} }`) } } }
    else if (c === '}') { pila.pop(); ini = i + 1 }
    else if (c === ';' ) ini = i + 1;
    i++;
  }
}
console.log(`:hover dentro de (hover:hover): ${dentro} · fuera: ${fuera}`);
