/* Recorre las 19 pantallas de la maqueta (diseno/index.html?s=…&estatico) a 1280x720 y 390x844 y anota, para cada
   selector de ref/maqueta-portada.css, en qué pantallas encuentra algún elemento (el DOM de la maqueta se prefija
   con en- en el lugar: .x → .en-x, main → .en-main, body.s-x → body.en-s-x). También anota qué clases usa cada pantalla.
   Salida: ref/uso-maqueta.json  { pantallas, selectores: { "<selector>": ["central@h", …] }, clases: { "en-x": [...] } }
   Uso: node uso-maqueta.mjs */
import { chromium } from 'playwright';
import postcss from 'postcss';
import { readFileSync, writeFileSync } from 'node:fs';
const S = '/tmp/claude-0/s/798034065334/scratchpad';
const PANT = ['inicio', 'central', 'plantel', 'previa', 'noticias', 'alineaciones', 'tacticas', 'fichajes', 'negociacion', 'finanzas', 'temporada', 'copas', 'jugar', 'nuevacarrera', 'torneos', 'cuenta', 'federacion', 'menu', 'final'];
const css = postcss.parse(readFileSync(S + '/ref/maqueta-portada.css', 'utf8'));
const sels = new Set();
css.walkRules(r => r.selectors.forEach(s => sels.add(s.trim())));
const lista = [...sels];
const b = await chromium.launch();
const uso = {}, clases = {};
for (const [tag, w, h] of [['h', 1280, 720], ['v', 390, 844]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('ERROR JS', e.message));
  for (const s of PANT) {
    await p.goto(`http://localhost:8080/diseno/index.html?s=${s}&estatico`, { waitUntil: 'load' }); await p.waitForTimeout(350);
    const r = await p.evaluate(lista => {
      document.querySelectorAll('*').forEach(e => { if (e.closest('svg') && e.tagName !== 'svg') return; const c = [...e.classList]; if (c.length) e.setAttribute('class', c.map(x => 'en-' + x).join(' ')) });
      document.querySelectorAll('main').forEach(m => m.classList.add('en-main'));
      const limpio = s => s.replace(/::?(before|after|-webkit-scrollbar)\b/g, '').replace(/:(hover|active|focus-visible|focus)\b/g, '').trim() || '*';
      const ok = []; for (const s of lista) { try { if (document.querySelector(limpio(s))) ok.push(s) } catch (e) { ok.push('!ERR ' + s) } }
      const cl = new Set(); document.querySelectorAll('[class]').forEach(e => { if (typeof e.className === 'string') e.classList.forEach(c => cl.add(c)) });
      return { ok, cl: [...cl] };
    }, lista);
    r.ok.forEach(x => (uso[x] = uso[x] || []).push(s + '@' + tag));
    r.cl.forEach(x => (clases[x] = clases[x] || []).push(s + '@' + tag));
  }
  await ctx.close();
}
await b.close();
writeFileSync(S + '/ref/uso-maqueta.json', JSON.stringify({ pantallas: PANT, selectores: uso, clases }, null, 0));
const sin = lista.filter(s => !uso[s]);
console.log('selectores:', lista.length, '· sin uso en ninguna pantalla:', sin.length); console.log(sin.join('\n'));
console.log('errores:', Object.keys(uso).filter(k => k.startsWith('!ERR')));
