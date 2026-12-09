/* Genera un archivo de encargo por tanda (SCRATCH/encargos/<área>-<tanda>.md) a partir de wf-pantallas.js */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const SP = '/tmp/claude-0/s/798034065334/scratchpad';
let src = readFileSync(SP + '/wf-pantallas.js', 'utf8');
src = src.replace(/export const meta = \{[\s\S]*?\n\}\n/, '').replace(/\nconst lista = [\s\S]*$/, '\nreturn { AREAS, implementar, revisar }');
const { AREAS, implementar } = new Function(src)();
mkdirSync(SP + '/encargos', { recursive: true });
for (const [k, a] of Object.entries(AREAS)) for (const t of a.tandas) {
  const f = `${SP}/encargos/${k}-${t.join('+')}.md`;
  writeFileSync(f, implementar(k, a, t) + '\n'); console.log(f);
}
