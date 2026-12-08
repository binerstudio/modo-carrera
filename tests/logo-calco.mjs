/* MODO CARRERA · el logo es un CALCO de la hoja de referencia (tools/marca/referencia/hoja-de-marca.jpg).
   Para cada versión que aparece en la hoja (panel grande, logo horizontal, logo apilado e ícono de app) se arma una
   captura con la referencia, la versión nueva en el mismo lugar y las dos superpuestas al 50 %, y se mide cuánto
   coinciden: de los píxeles con tinta (blanco o amarillo sobre verde; verde o amarillo sobre claro) en cualquiera
   de las dos, qué parte tiene tinta en las dos (intersección / unión) y cuántos píxeles tienen el mismo color.
   Capturas en tests/out/logo/calco-*.png. Uso: node tests/logo-calco.mjs   (lo llama también tests/logo.mjs) */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
export async function calco(browser, DIR = 'tests/out/logo/') {
  mkdirSync(DIR, { recursive: true });
  const ref = 'data:image/jpeg;base64,' + readFileSync('tools/marca/referencia/hoja-de-marca.jpg').toString('base64');
  const svg = n => 'data:image/svg+xml;base64,' + readFileSync('assets/marca/' + n).toString('base64');
  const vb = n => readFileSync('assets/marca/' + n, 'utf8').match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  const T = JSON.parse(readFileSync('tools/marca/trazos.json', 'utf8'));
  const q = T.disposicion.icono.cuadro;
  // [nombre, archivo, recorte de la hoja (x0,y0,x1,y1), caja donde va el SVG en la hoja (x,y,w,h), fondo de la referencia]
  const C = [
    ['panel-grande', 'logo-apilado-sobre-oscuro.svg', [20, 40, 575, 545], vb('logo-apilado-sobre-oscuro.svg'), 'oscuro'],
    ['logo-horizontal', 'logo-horizontal.svg', [875, 90, 1510, 245], vb('logo-horizontal.svg'), 'claro'],
    ['logo-apilado', 'logo-apilado.svg', [612, 350, 928, 580], vb('logo-apilado.svg'), 'claro'],
    ['icono-de-app', 'icono-redondeado.svg', [610, 68, 834, 290], [q[0], q[1], q[2] - q[0], q[3] - q[1]], 'icono']];
  const pg = await browser.newPage(); const res = [];
  for (const [n, f, [x0, y0, x1, y1], [bx, by, bw, bh], modo] of C) {
    const w = x1 - x0, h = y1 - y0, z = Math.min(3, 1100 / w);
    const R = `<div style="position:relative;width:${w * z}px;height:${h * z}px;overflow:hidden;background:url(${ref}) ${-x0 * z}px ${-y0 * z}px/${1536 * z}px auto">`;
    const Y = (op, fondo) => `<div style="position:relative;width:${w * z}px;height:${h * z}px;overflow:hidden;${fondo ? 'background:' + fondo : ''}"><img src="${svg(f)}" style="position:absolute;left:${(bx - x0) * z}px;top:${(by - y0) * z}px;width:${bw * z}px;height:${bh * z}px;opacity:${op}"></div>`;
    const fondo = modo === 'claro' ? '#F5F5F0' : modo === 'oscuro' ? '#0E3B2E' : '#F3F3EF';
    await pg.setViewportSize({ width: Math.ceil(w * z + 40), height: Math.ceil(h * z * 3 + 140) });
    await pg.setContent(`<body style="margin:0;padding:14px 20px;background:#9a9a96;font:600 14px sans-serif;color:#111">
      <div>Referencia</div>${R}</div><div style="margin-top:8px">Versión nueva (vector)</div>${Y(1, fondo)}
      <div style="margin-top:8px">Superpuestas (versión nueva al 50 %)</div>${R}<img src="${svg(f)}" style="position:absolute;left:${(bx - x0) * z}px;top:${(by - y0) * z}px;width:${bw * z}px;height:${bh * z}px;opacity:.5"></div></body>`);
    await pg.waitForTimeout(300); await pg.screenshot({ path: `${DIR}calco-${n}.png` });
    // coincidencia a la escala de la hoja (sin ampliar): tinta de la referencia vs tinta del vector
    const m = await pg.evaluate(async ([ref, src, x0, y0, w, h, bx, by, bw, bh, modo]) => {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true });
      const im = new Image(); im.src = ref; await im.decode(); c.drawImage(im, -x0, -y0); const A = c.getImageData(0, 0, w, h).data;
      c.clearRect(0, 0, w, h); c.fillStyle = modo === 'claro' ? '#F5F5F0' : '#0E3B2E'; if (modo !== 'icono') c.fillRect(0, 0, w, h);
      const v = new Image(); v.src = src; await v.decode(); if (modo === 'icono') { c.fillStyle = '#F3F3EF'; c.fillRect(0, 0, w, h) } c.drawImage(v, bx - x0, by - y0, bw, bh); const B = c.getImageData(0, 0, w, h).data;
      const tipo = (d, i) => { const r = d[i], g = d[i + 1], b = d[i + 2]; if (r - b > 90) return 'a';              // amarillo
        if (modo === 'claro') return (r + g + b) / 3 < 120 ? 'v' : '-';                                             // verde sobre claro
        if (modo === 'icono') { if (b > 170 && r > 170 && g > 170) return 'b'; return (g > 30 && g < 95 && r < 45 && b < 75) ? '-' : 'x' }
        return b > 160 ? 'b' : '-' };                                                                                 // blanco sobre verde
      let inter = 0, union = 0, igual = 0, n = 0;
      for (let i = 0; i < A.length; i += 4) { const a = tipo(A, i), b = tipo(B, i); if (a === 'x' || b === 'x') continue; n++; if (a === b) igual++;
        const ta = a !== '-', tb = b !== '-'; if (ta || tb) union++; if (ta && tb) inter++ }
      return { iou: inter / union, igual: igual / n };
    }, [ref, svg(f), x0, y0, w, h, bx, by, bw, bh, modo]);
    res.push({ n, iou: +m.iou.toFixed(4), igual: +m.igual.toFixed(4) });
  }
  await pg.close(); writeFileSync(DIR + 'calco.json', JSON.stringify(res, null, 1)); return res;
}
if (import.meta.url === 'file://' + process.argv[1]) { const b = await chromium.launch(); console.log(await calco(b)); await b.close() }
