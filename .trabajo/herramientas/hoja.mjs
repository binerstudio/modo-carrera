// Hoja de contactos: node hoja.mjs <salida.png> <columnas> <anchoCelda> img1 img2 ...
import { chromium } from 'playwright';
import path from 'path'; import fs from 'fs';
const [sal, cols, an, ...imgs] = process.argv.slice(2);
const html = `<html><body style="margin:0;background:#111;font:12px sans-serif;color:#fff"><div style="display:grid;grid-template-columns:repeat(${cols},${an}px);gap:6px;padding:6px">` +
  imgs.map(f => `<figure style="margin:0"><img src="file://${path.resolve(f)}" style="width:${an}px;display:block"><figcaption style="padding:2px 0 4px">${path.basename(f)}</figcaption></figure>`).join('') + '</div></body></html>';
const tmp = sal + '.html'; fs.writeFileSync(tmp, html);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: cols * (+an + 6) + 6, height: 600 } });
await p.goto('file://' + path.resolve(tmp)); await p.waitForLoadState('networkidle'); await p.screenshot({ path: sal, fullPage: true }); await b.close(); fs.unlinkSync(tmp);
