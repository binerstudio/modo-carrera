/* PNG de los íconos a partir de los SVG de assets/marca (Chromium de Playwright).
   Hasta 48 px se usa el símbolo simplificado (trazos más gruesos, sin rayitas).
   Uso: node tools/marca/png.mjs   (después: python3 tools/marca/ico.py arma favicon.ico) */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const M = 'assets/marca/', O = 'assets/icons/'; mkdirSync(O, { recursive: true });
const svg = n => readFileSync(M + n, 'utf8');
const L = [
  ['icono-1024.png', 1024, 'icono.svg'],
  ...[48, 72, 96, 128, 144, 152, 192, 256, 384, 512].map(s => [`icono-${s}.png`, s, s <= 48 ? 'icono-chico.svg' : 'icono.svg']),
  ['icono-maskable-192.png', 192, 'icono-maskable.svg'], ['icono-maskable-512.png', 512, 'icono-maskable.svg'],
  ['apple-touch-icon.png', 180, 'icono.svg'], ['apple-touch-icon-120.png', 120, 'icono.svg'], ['apple-touch-icon-152.png', 152, 'icono.svg'], ['apple-touch-icon-167.png', 167, 'icono.svg'],
  ['favicon-16.png', 16, 'favicon-16.svg'], ['favicon-32.png', 32, 'favicon.svg'], ['favicon-48.png', 48, 'favicon.svg']];
const b = await chromium.launch(), p = await b.newPage();
for (const [n, s, f] of L) {
  await p.setViewportSize({ width: s, height: s });
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg(f).replace('<svg ', `<svg style="display:block;width:${s}px;height:${s}px" `)}</body></html>`);
  await p.screenshot({ path: O + n, omitBackground: true, clip: { x: 0, y: 0, width: s, height: s } });
}
await b.close(); console.log(L.length + ' PNG en ' + O);
