// Extrae selectores usados por cada prueba: (P) API de Playwright (exige visible) y (E) dentro de evaluate (DOM)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const dir = '/home/user/modo-carrera/tests/';
const out = {};
for (const f of readdirSync(dir).filter(n => n.endsWith('.mjs'))) {
  const src = readFileSync(dir + f, 'utf8'); const lines = src.split('\n');
  const P = new Map(), E = new Map(), FN = new Map();
  const add = (m, k, ln) => { if (!m.has(k)) m.set(k, []); if (m.get(k).length < 6) m.get(k).push(ln) };
  lines.forEach((l, i) => {
    let m; const reP = /\.(click|fill|selectOption|waitForSelector|hover|tap|check|press|setInputFiles|dblclick|type|locator|isVisible|textContent|\$eval|\$\$eval|\$|\$\$)\(\s*(`(?:[^`\\]|\\.)*`|'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g;
    while ((m = reP.exec(l))) add(P, m[1] + ' ' + m[2].slice(1, -1), i + 1);
    const reE = /(querySelectorAll|querySelector|getElementById|closest|matches)\(\s*(`(?:[^`\\]|\\.)*`|'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g;
    while ((m = reE.exec(l))) add(E, (m[1] === 'getElementById' ? '#' : '') + m[2].slice(1, -1), i + 1);
    const reF = /\b(MC[A-Za-z0-9_]*\.[A-Za-z0-9_]+|FXP?\.[A-Za-z0-9_]+|go|openMatch|finishMatch|mcSimEnd|mcMainAction|createCareer|fillClubs|closeModal|mcVerPartido|mc[A-Z][A-Za-z0-9_]*|s(?:Load|Render|Save)|openPlayer|render[A-Z][A-Za-z]*)\(/g;
    while ((m = reF.exec(l))) add(FN, m[1], i + 1);
  });
  out[f] = { P: [...P].map(([k, v]) => k + '  @' + v.join(',')), E: [...E].map(([k, v]) => k + '  @' + v.join(',')), FN: [...FN].map(([k, v]) => k + '  @' + v.slice(0, 3).join(',')) };
}
writeFileSync('/tmp/claude-0/s/798034065334/scratchpad/mapa/pruebas-tools/selectores.json', JSON.stringify(out, null, 1));
for (const [f, o] of Object.entries(out)) console.log(f, 'P', o.P.length, 'E', o.E.length, 'FN', o.FN.length);
