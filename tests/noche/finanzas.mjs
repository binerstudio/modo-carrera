/* 10. Oficina · Finanzas — diseno/objetivo/finanzas-h.jpg, finanzas-v.jpg
   #enOf (js/fifa/oficina.js): cabecera con `finanzas` y 3 datos; balance, salarios por línea y objetivos; Estadio y Academia.
   En vertical (GUIA.md): cabecera con los 3 datos, balance, y Estadio y Academia apilados (salarios y objetivos no van). */
const H = '#enOf.en-s-finanzas';
export default {
  nombre: 'finanzas', necesita: 'carrera',
  async pasos(page, ctx) { await page.evaluate(() => go('board')); await ctx.esperar(350) },
  async salir(page) { await page.evaluate(() => { try { closeModal() } catch (e) { } }) },
  /* los bloques que se ven en todos los tamaños (su alto no se achica en 390x664 ni en 375x550) */
  bloques: [`${H} .en-sh`, `${H} .en-kpi`, `${H} .en-bal`, `${H} .en-bal .en-br`, `${H} .en-c3`, `${H} .en-c3 .en-tile`, `${H} .en-c3 .en-btn`],
  async revisar(page, ctx) {
    const f = [], C = await page.evaluate(() => {
      const h = document.getElementById('enOf'); if (!h) return null;
      const ve = e => !!e && e.getBoundingClientRect().height > 0 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
      const q = s => h.querySelector(s), qa = s => [...h.querySelectorAll(s)].filter(ve), R = e => e.getBoundingClientRect();
      const cs = (e, p) => e ? getComputedStyle(e)[p] : '';
      const tiles = qa('.en-c3 .en-tile'), pg = document.getElementById('board');
      return {
        pagina: (document.querySelector('.page.active') || {}).id, activa: ((document.querySelector('nav.nav .fx-on') || {}).dataset || {}).fx || '',
        raiz: h.className, tema: h.getAttribute('data-tema'),
        viejo: [...pg.children].filter(e => e !== h && ve(e)).length, e5: !!document.getElementById('e5Fin'),
        cabFoto: cs(q('.en-sh .en-ph'), 'backgroundImage'), titulo: (q('.en-sh .en-tt') || {}).textContent || '',
        kpis: qa('.en-sh .en-kpi small').map(e => e.textContent).join(), montos: qa('.en-sh .en-kpi b').map(e => e.textContent),
        filas: qa('.en-bal .en-br').length, tot: qa('.en-bal .en-br.en-tot').length,
        barras: qa('.en-bars .en-mt u').length, objetivos: qa('.en-ob').length, paneles: qa('.en-g3c>.en-p').length,
        tiles: tiles.length, cols: new Set(tiles.map(t => Math.round(R(t).left))).size,
        tilesFoto: tiles.filter(t => /assets\/ui\/(estadio-exterior|academia)/.test(cs(t.querySelector('.en-ph'), 'backgroundImage'))).length,
        mejoras: ['stadium', 'academy', 'training'].filter(t => ve(h.querySelector(`button[onclick*="upgrade('${t}')"]`))).length,
        enlaces: qa('.en-hd .en-lk').map(e => e.textContent.trim()), anchoDoc: document.documentElement.scrollWidth
      };
    });
    if (!C) return ['finanzas: no está #enOf'];
    if (C.pagina !== 'board') f.push(`finanzas: la pantalla activa es ${C.pagina}`);
    if (C.activa !== 'OFICINA') f.push(`finanzas: la sección activa es ${C.activa || '(ninguna)'}`);
    if (!/\ben-r\b/.test(C.raiz) || !/\ben-main\b/.test(C.raiz) || C.tema !== 'fijo') f.push(`finanzas: la raíz no es en-r en-main con data-tema="fijo" (${C.raiz})`);
    if (C.viejo) f.push(`finanzas: se ven ${C.viejo} bloques de la oficina 13.0`);
    if (!C.e5) f.push('finanzas: falta #e5Fin (lo leen mercado.mjs y actualizacion.mjs)');
    if (!/assets\/ui\/finanzas/.test(C.cabFoto) || !/Directiva y finanzas/i.test(C.titulo)) f.push(`finanzas: la cabecera va con la foto finanzas y su título (${C.cabFoto})`);
    if (C.kpis !== 'CAJA,SALARIOS / AÑO,CONFIANZA' || !C.montos.every(Boolean)) f.push(`finanzas: los 3 datos de la cabecera son ${C.kpis}`);
    if (C.filas < 3 || C.tot !== 1) f.push(`finanzas: el balance lleva sus filas y el resultado (${C.filas} filas, ${C.tot} de resultado)`);
    if (C.tiles !== 2 || C.tilesFoto !== 2) f.push(`finanzas: Estadio y Academia con su foto (${C.tiles} mosaicos, ${C.tilesFoto} con foto)`);
    if (C.mejoras !== 3) f.push(`finanzas: las 3 mejoras de la 13.0 (estadio, academia, entrenamiento) a la vista (${C.mejoras})`);
    if (!C.enlaces.includes('Compromisos ›')) f.push(`finanzas: falta «Compromisos ›» (panel del mercado de la 13.0)`);
    if (C.anchoDoc > ctx.ancho + 1) f.push(`finanzas: algo se sale del ancho (${C.anchoDoc})`);
    if (ctx.vertical) {
      if (C.paneles !== 1 || C.barras || C.objetivos) f.push(`finanzas: en vertical solo va el balance (${C.paneles} paneles)`);
      if (C.cols !== 1) f.push('finanzas: en vertical Estadio y Academia van apilados');
    } else {
      if (C.paneles !== 3) f.push(`finanzas: van 3 paneles (hay ${C.paneles})`);
      if (C.barras !== 4) f.push(`finanzas: salarios por línea con 4 barras (hay ${C.barras})`);
      if (C.objetivos < 2) f.push(`finanzas: objetivos de la directiva (hay ${C.objetivos})`);
      if (C.cols !== 2) f.push('finanzas: Estadio y Academia van lado a lado');
      if (!C.enlaces.includes('Contratos ›')) f.push('finanzas: falta «Contratos ›» en salarios por línea');
    }
    /* clic real: «Compromisos ›» abre el panel del mercado en la hoja */
    try {
      await page.click(`${H} .en-bal .en-lk`); await ctx.esperar(250);
      const ok = await page.evaluate(() => document.getElementById('modal').classList.contains('open') && /Compromisos del mercado/i.test(document.getElementById('sheet').textContent));
      if (!ok) f.push('finanzas: «Compromisos ›» no abre el panel del mercado');
      await page.evaluate(() => closeModal()); await ctx.esperar(150);
    } catch (e) { f.push('finanzas: no se pudo tocar «Compromisos ›» (' + String(e.message).split('\n')[0] + ')') }
    return f;
  }
};
