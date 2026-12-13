/* Arma poda/rastreo.mjs: una copia del arnés (tests/noche.mjs) que además anota, en cada pantalla, qué selectores de las
   hojas viejas tocan algo (hit) y cuáles tocan algo DIBUJADO (vis: el elemento tiene cajas). No toca el repo.
   Uso: node rastreo-gen.mjs css/mc12-diseno.css css/etapa-a.css …   → después: node poda/rastreo.mjs [url] [--tam=…] …
   Sale poda/uso.json: { archivo: [{ i, sel, linea, hit, vis }] } (un registro por selector de cada regla). */
import { readFileSync, writeFileSync } from 'node:fs';
import { reglas, partir } from './css-reglas.mjs';
const RAIZ = '/home/user/modo-carrera', S = '/tmp/claude-0/s/798034065334/scratchpad', hojas = process.argv.slice(2);
/* saca lo que depende del estado o no es elemento: ::before, :hover… El selector que queda dice «¿hay algún elemento así?» */
const limpiar = s => { let r = s.replace(/::?(before|after|placeholder|selection|marker|first-line|first-letter|backdrop|file-selector-button|details-content|-webkit-[a-z-]+|-moz-[a-z-]+)(\([^)]*\))?/gi, '').replace(/:(hover|active|focus-visible|focus-within|focus|visited|target|checked|disabled|enabled|placeholder-shown|invalid|valid|open|popover-open|autofill|-webkit-autofill)\b/gi, '');
  r = r.replace(/(^|[\s>+~,(])(?=[\s>+~,)]|$)/g, '$1*').replace(/\*\*+/g, '*'); return r.trim() };
const SEL = []; for (const h of hojas) { const t = readFileSync(RAIZ + '/' + h, 'utf8'); for (const r of reglas(t)) { if (r.tipo !== 'regla') continue; const linea = t.slice(0, r.ini).split('\n').length; partir(r.sel).forEach((s, k) => SEL.push({ h, ini: r.ini, k, sel: s, q: limpiar(s), linea })) } }
writeFileSync(S + '/poda/selectores.json', JSON.stringify(SEL));
let src = readFileSync(RAIZ + '/tests/noche.mjs', 'utf8');
const cambiar = (a, b, n = 1) => { const c = src.split(a).length - 1; if (c !== n) throw new Error(`esperaba ${n} de «${a.slice(0, 60)}», hay ${c}`); src = src.split(a).join(b) };
src = src.replace(/from '\.\/noche\//g, `from '${RAIZ}/tests/noche/`).replace("import('./ligas-simulado.mjs')", `import('${RAIZ}/tests/ligas-simulado.mjs')`);
cambiar("const AQUI = dirname(fileURLToPath(import.meta.url)), REPO = join(AQUI, '..');", `const AQUI = '${RAIZ}/tests', REPO = '${RAIZ}';`);
cambiar("const DIR = join(AQUI, 'out', 'noche')", `const DIR = process.env.RASTREO_DIR || '${S}/poda/cap'`);
cambiar("writeFileSync(join(AQUI, 'out', 'noche.json'), JSON.stringify(out, null, 1));", `writeFileSync(DIR + '/noche.json', JSON.stringify(out, null, 1)); writeFileSync(process.env.RASTREO_SAL || '${S}/poda/uso.json', JSON.stringify({ hit: [...__HIT], vis: [...__VIS], malos: [...__MAL] }));`);
cambiar("const browser = await chromium.launch();", `const browser = await chromium.launch(); const __Q = JSON.parse(readFileSync('${S}/poda/selectores.json', 'utf8')).map(x => x.q), __HIT = new Set(), __VIS = new Set(), __MAL = new Set();
const __juntar = async page => { try { const r = await page.evaluate(() => window.__uso ? window.__uso() : null); if (r) { r.hit.forEach(i => __HIT.add(i)); r.vis.forEach(i => __VIS.add(i)); r.mal.forEach(i => __MAL.add(i)) } } catch (e) { } };`);
cambiar("  await page.addInitScript(semilla => {", `  await page.addInitScript(Q => { const hit = new Set(), vis = new Set(), mal = new Set(); let pend = Q.map((q, i) => i);
    const pasar = () => { const sig = []; for (const i of pend) { let els; try { els = document.querySelectorAll(Q[i]) } catch (e) { mal.add(i); continue } let v = false; if (els.length) { hit.add(i); for (const el of els) if (el.getClientRects().length) { v = true; break } } if (v) vis.add(i); else sig.push(i) } pend = sig };
    window.__uso = () => { pasar(); return { hit: [...hit], vis: [...vis], mal: [...mal] } }; setInterval(pasar, 250); }, __Q);
  await page.addInitScript(semilla => {`);
cambiar("    reg.ms = Date.now() - t1; info.pantallas++;", "    await __juntar(page); reg.ms = Date.now() - t1; info.pantallas++;");
writeFileSync(S + '/poda/rastreo.mjs', src);
console.log(`poda/rastreo.mjs listo · ${SEL.length} selectores de ${hojas.length} hojas`);
