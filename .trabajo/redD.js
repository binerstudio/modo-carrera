/* «Estadio de noche» (diseno/GUIA.md §1 «Inicio», vertical; reemplaza la escala 13.0). En un iPhone (390 × 664 visibles) y
   a 430: Modo carrera arriba de todo (236 px) y entero a la vista sin deslizar; Próximo partido debajo (104 px); la grilla
   de 2x2 de mosaicos cuadrados; cada mosaico con su foto de assets/ui/ de fondo y sin dibujos SVG ni fotos <img>; el título
   del modo elegido con el tamaño de la maqueta (34 px en Modo carrera, 21 px en un mosaico cuadrado); sus botones de 40 px
   o más y enteros a la vista; el final no queda tapado por la barra de pestañas de abajo. */
out.escala = {}; const capsModo = {};
for (const w of [390, 430]) { const E = await nueva({ width: w, height: Math.round(w * 664 / 390) }); const pedidos = [];
  E.page.on('request', r => pedidos.push(r.url()));
  for (const md of ['carrera', 'torneos', 'online', 'federacion']) {
    await E.page.evaluate(md => { MCInicio.modo(md); MCInicio.tab('inicio'); window.scrollTo(0, 0) }, md); await E.page.waitForTimeout(200);
    await E.page.screenshot({ path: `tests/out/rediseno-inicio-${w}-${md}.png` }); (capsModo[md] = capsModo[md] || {})[w] = `rediseno-inicio-${w}-${md}.png`;
    const R = 'const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { t: b.top, b: b.bottom, l: b.left, w: b.width, h: b.height } }; const barras = () => ({ arriba: document.querySelector("#miH .top").getBoundingClientRect().bottom, abajo: document.querySelector("#miH .fx-tabs").getBoundingClientRect().top });';
    const m = await E.page.evaluate(R + `(() => { const B = barras();
      return { hero: r(document.querySelector('#miH .en-hero1')), heroCarrera: !!document.querySelector('#miH .en-hero1.md.carrera'), prox: r(document.querySelector('#miH .en-prox')),
        sq: [...document.querySelectorAll('#miH .en-g22>.en-sq')].map(r), h1: parseFloat(getComputedStyle(document.querySelector('#miH h1')).fontSize), ...B } })()`);
    /* las fotos de debajo del pliegue se piden con el primer gesto: se desliza hasta el final, como una persona */
    await E.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await E.page.waitForTimeout(300);
    const fo = await E.page.evaluate(() => { const T = [...document.querySelectorAll('#miH .en-hero1,#miH .en-prox,#miH .en-g22>.en-sq')];
      return { mosaicos: T.length, conFoto: T.filter(t => [...t.querySelectorAll('.en-ph')].some(p => /assets\/ui\/[a-z0-9-]+\.webp/.test(getComputedStyle(p).backgroundImage))).length,
        arte: document.querySelectorAll('#miH .fx-art, #miH .fx-art svg').length, img: [...document.querySelectorAll('#miH .en-r img')].filter(e => !e.closest('.badge-wrap,.club-badge,.esc,.logo,.lc')).length } });
    const bt = {};
    for (const b of ['b1', 'b2']) bt[b] = await E.page.evaluate(R + `(() => { const e = document.querySelector('#miH .bts .${b}'); if (!e) return null; e.scrollIntoView({ block: 'center' }); const q = r(e), B = barras(); return { ...q, ...B } })()`);
    await E.page.evaluate(() => { MCInicio.tab('jugar') }); await E.page.waitForTimeout(150);
    const j = await E.page.evaluate(() => ({ ligas: document.querySelectorAll('#miH .lc').length, tit: !!document.querySelector('#miH .tit') }));
    await E.page.evaluate(() => { MCInicio.tab('inicio'); window.scrollTo(0, 0) }); await E.page.waitForTimeout(150);
    const mal = [], cerca = (a, b, t) => a != null && Math.abs(a - b) <= t;
    if (!m.hero || !m.heroCarrera) mal.push('no hay mosaico Modo carrera arriba');
    else { if (!cerca(m.hero.h, 236, 2)) mal.push('Modo carrera mide ' + Math.round(m.hero.h) + ' px (van 236)');
      if (m.hero.t < m.arriba - 1 || m.hero.b > m.abajo + 1) mal.push('Modo carrera no se ve entero sin deslizar');
      if (m.sq.some(s => s.t < m.hero.b) || (m.prox && m.prox.t < m.hero.b)) mal.push('Modo carrera no está arriba de todo') }
    if (!m.prox) mal.push('falta Próximo partido'); else { if (!cerca(m.prox.h, 104, 2)) mal.push('Próximo partido mide ' + Math.round(m.prox.h) + ' px (van 104)'); if (m.sq.some(s => s.t < m.prox.b)) mal.push('Próximo partido no está debajo de Modo carrera') }
    const cols = new Set(m.sq.map(s => Math.round(s.l))).size, filas = new Set(m.sq.map(s => Math.round(s.t))).size;
    if (m.sq.length !== 4 || cols !== 2 || filas !== 2) mal.push(`la grilla no es de 2x2 (${m.sq.length} mosaicos, ${cols} columnas, ${filas} filas)`);
    if (m.sq.some(s => Math.abs(s.w - s.h) > 2)) mal.push('mosaicos no cuadrados: ' + m.sq.map(s => Math.round(s.w) + 'x' + Math.round(s.h)).join(' '));
    if (fo.conFoto !== fo.mosaicos || fo.mosaicos !== 6) mal.push(`mosaicos con foto de assets/ui/: ${fo.conFoto} de ${fo.mosaicos}`);
    if (fo.arte || fo.img) mal.push(`dibujos o fotos <img> en los mosaicos (arte ${fo.arte}, img ${fo.img})`);
    const h1 = md === 'carrera' ? 34 : 21; if (!cerca(m.h1, h1, .5)) mal.push(`título de ${m.h1} px (van ${h1})`);
    for (const b of ['b1', 'b2']) { const q = bt[b]; if (!q) { mal.push('falta .bts .' + b); continue }
      if (q.h < 40) mal.push(`.${b} de ${Math.round(q.h)} px de alto`); if (q.t < q.arriba - 1 || q.b > q.abajo + 1) mal.push(`.${b} tapado por una barra (${Math.round(q.t)}–${Math.round(q.b)}, barras ${Math.round(q.arriba)} / ${Math.round(q.abajo)})`) }
    if (j.ligas < 7) mal.push('JUGAR muestra ' + j.ligas + ' ligas');
    if (!j.tit) mal.push('falta "Mis títulos"');
    (out.escala[w] = out.escala[w] || {})[md] = { mal, hero: m.hero && Math.round(m.hero.h), h1: m.h1, ligas: j.ligas };
    ok(!mal.length, `D: inicio ${md} en ${w} px: ${mal.join(' · ')}`) }
  /* el final del inicio no queda tapado por la barra de pestañas de abajo */
  await E.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await E.page.waitForTimeout(300);
  const tapa = await E.page.evaluate(() => { const t = [...document.querySelectorAll('#miH .en-g22>.en-sq')].pop(); return t ? Math.round(document.querySelector('#miH .fx-tabs').getBoundingClientRect().top - t.getBoundingClientRect().bottom) : -999 });
  ok(tapa >= 6, `D: en ${w} px la barra de pestañas de abajo tapa el final del inicio (${tapa})`); out.escala[w].tapa = tapa;
