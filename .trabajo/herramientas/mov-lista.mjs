/* lista, de las hojas dadas, cada regla con transition / animation / will-change y cada @keyframes (archivo:línea) */
import { readFileSync } from 'node:fs';
for (const f of process.argv.slice(2)) {
  const t = readFileSync(f, 'utf8'); const lin = i => t.slice(0, i).split('\n').length;
  // @keyframes
  for (const m of t.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)) console.log(`${f}:${lin(m.index)} @keyframes ${m[1]} { ${m[2].replace(/\s+/g, ' ').trim()} }`);
  // reglas
  for (const m of t.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sel = m[1].replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim(); if (/^@keyframes|^\d|^from$|^to$|%$/.test(sel)) continue;
    const d = m[2].split(';').map(x => x.trim()).filter(x => /^(transition|animation|will-change|transform-origin|scroll-behavior)\b/.test(x));
    if (d.length) console.log(`${f}:${lin(m.index + m[1].length)} ${sel.slice(-150)} { ${d.join('; ')} }`);
  }
}
