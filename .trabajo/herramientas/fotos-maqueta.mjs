/* Lista qué bloques de la maqueta llevan foto (.ph adentro o background-image en línea), por pantalla. */
import { chromium } from 'playwright';
const PANT = ['inicio', 'central', 'plantel', 'previa', 'noticias', 'alineaciones', 'tacticas', 'fichajes', 'negociacion', 'finanzas', 'temporada', 'copas', 'jugar', 'nuevacarrera', 'torneos', 'cuenta', 'federacion', 'menu', 'final'];
const b = await chromium.launch(); const res = {};
for (const [tag, w, h] of [['h', 1280, 720], ['v', 390, 844]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  for (const s of PANT) { await p.goto(`http://localhost:8080/diseno/index.html?s=${s}&estatico`); await p.waitForTimeout(250);
    const r = await p.evaluate(() => [...document.querySelectorAll('.ph')].map(e => e.parentElement.className).concat([...document.querySelectorAll('[style*="background-image"]')].filter(e => !e.classList.contains('ph')).map(e => 'BG:' + e.className)));
    r.forEach(c => { (res[c] = res[c] || new Set()).add(s + '@' + tag) }) }
}
await b.close();
Object.entries(res).forEach(([c, s]) => console.log(c.padEnd(26), [...s].join(' ')));
