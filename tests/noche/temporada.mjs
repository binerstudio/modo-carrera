/* 11. Temporada · Tabla — diseno/objetivo/temporada-h.jpg, temporada-v.jpg (render: #enTp, js/fifa/temporada.js) */
const T = '#enTp';
export default {
  nombre: 'temporada', necesita: 'carrera',
  async pasos(page, ctx) { await page.evaluate(() => { go('league'); MC12.lg('table') }); await ctx.esperar(350) },
  async salir() { },
  /* los bloques que se ven en todos los tamaños (su alto no se achica en 390x664 ni en 375x550) */
  bloques: [`${T} .en-tbp`, `${T} .en-tph`, `${T} .en-tb tbody tr`, `${T} .en-tb tr.en-yo`, `${T} .en-leg`],
  async revisar(page, ctx) {
    const f = [], C = await page.evaluate(() => {
      const r = document.getElementById('enTp'), l = document.getElementById('league'); if (!r) return null;
      const ve = e => !!e && e.getBoundingClientRect().height > 0 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
      const q = s => r.querySelector(s), qa = s => [...r.querySelectorAll(s)].filter(ve), cs = (e, p) => e ? getComputedStyle(e)[p] : '';
      const li = MC12.leagueInfo();
      return {
        pagina: (document.querySelector('.page.active') || {}).id, activa: ((document.querySelector('nav.nav .fx-on') || {}).dataset || {}).fx || '',
        sub: (document.querySelector('#enSub button.en-on') || {}).textContent || '', subs: document.querySelectorAll('#enSub button').length,
        raiz: r.className, tema: r.getAttribute('data-tema'), viejo: ve(document.getElementById('m12L')), zonasViejas: l.querySelectorAll('tr[class*=" z-"]').length,
        filas: r.querySelectorAll('.en-tb tbody tr').length, equipos: li ? li.t.length : 0,
        cols: qa('.en-tb thead th').map(e => e.textContent.trim()), yo: r.querySelectorAll('.en-tb tr.en-yo').length,
        yoTexto: (q('.en-tb tr.en-yo') || {}).textContent || '', club: career.club, yoFondo: cs(q('.en-tb tr.en-yo td'), 'backgroundColor'),
        barras: [...r.querySelectorAll('.en-tb tbody td:first-child')].map(td => cs(td, 'boxShadow')).filter(s => /inset/.test(s)).length,
        zonas: r.querySelectorAll('.en-tb td[class*="en-z"]').length, leyenda: qa('.en-leg i').length, altoLeyenda: q('.en-leg') ? +q('.en-leg').getBoundingClientRect().height.toFixed(1) : 0,
        puntos: qa('.en-fm i').length, titulo: (q('.en-tph') || {}).textContent || '',
        proximo: ve(q('.en-npx')), proxFoto: cs(q('.en-npx .en-ph'), 'backgroundImage'), gol: ve(q('.en-gl')), gols: qa('.en-gl .en-lr').length,
        tablist: document.querySelectorAll('.page.active [role=tablist]').length
      };
    });
    if (!C) return ['temporada: no está #enTp'];
    if (C.pagina !== 'league') f.push(`temporada: la pantalla activa es ${C.pagina}`);
    if (C.activa !== 'TEMPORADA') f.push(`temporada: la sección activa es ${C.activa || '(ninguna)'}`);
    if (C.sub !== 'Tabla' || C.subs !== 6) f.push(`temporada: sub-pestañas (${C.subs}, activa «${C.sub}»)`);
    if (!/\ben-r\b/.test(C.raiz) || !/\ben-main\b/.test(C.raiz) || C.tema !== 'fijo') f.push(`temporada: la raíz no es en-r en-main con data-tema="fijo" (${C.raiz})`);
    if (C.viejo) f.push('temporada: el #m12L de la 12.x se ve junto a la tabla nueva');
    if (!C.zonasViejas) f.push('temporada: el #m12L oculto perdió sus filas con zona (las lee tests/etapa-a.mjs)');
    if (C.filas !== C.equipos || C.filas < 10) f.push(`temporada: la tabla tiene ${C.filas} filas para ${C.equipos} equipos`);
    if (C.yo !== 1 || !C.yoTexto.includes(C.club)) f.push('temporada: la fila del equipo no está resaltada');
    if (C.yoFondo !== 'rgba(242, 194, 48, 0.16)') f.push(`temporada: la fila del equipo no va con fondo amarillo al 16 % (${C.yoFondo})`);
    if (!C.zonas || C.barras < C.zonas) f.push(`temporada: zonas sin barra de color (${C.zonas} zonas, ${C.barras} barras)`);
    if (!C.leyenda) f.push('temporada: falta la leyenda de zonas');
    /* en horizontal la leyenda va en un renglón de 27 px, como en la guía (los accesos de la derecha la dejaban en 28) */
    if (!ctx.vertical && !ctx.acostado && C.leyenda && Math.abs(C.altoLeyenda - 27) > .2) f.push(`temporada: la leyenda mide ${C.altoLeyenda} px de alto (van 27)`);
    if (!/FECHA \d+ DE \d+/.test(C.titulo)) f.push(`temporada: la cabecera no lleva la fecha («${C.titulo}»)`);
    if (C.tablist > 1) f.push(`temporada: ${C.tablist} filas role=tablist en la página`);
    if (ctx.vertical) {
      if (C.cols.join() !== ',CLUB,PJ,DG,PTS') f.push(`temporada: en vertical la tabla lleva posición, club, PJ, DG y PTS (${C.cols.join()})`);
      if (C.proximo || C.gol) f.push('temporada: en vertical no van Próximo partido ni Goleadores');
    } else {
      if (C.cols.join() !== ',CLUB,PJ,G,E,P,GF,GC,DG,PTS,FORMA') f.push(`temporada: columnas (${C.cols.join()})`);
      if (!C.puntos) f.push('temporada: falta la forma en puntos');
      if (!C.proximo || !/assets\/ui\/calendario/.test(C.proxFoto)) f.push(`temporada: falta Próximo partido con su foto (${C.proxFoto})`);
      if (!C.gol || !C.gols) f.push(`temporada: falta Goleadores (${C.gols} filas)`);
    }
    /* la lógica no cambia: cada control lleva adonde llevaba (clic real, uno por uno) */
    const volver = () => page.evaluate(() => { try { closeModal() } catch (e) { } try { MCTemporadas.cerrar() } catch (e) { } try { MCOtras.cerrar() } catch (e) { } try { MCInter.cerrar() } catch (e) { } document.querySelectorAll('#ebTemp,#ecOtras,#ecInter').forEach(e => e.remove()); go('league'); MC12.lg('table'); scrollTo(0, 0) });
    const ir = async (sel, llego, que) => {
      await volver(); await ctx.esperar(200);
      const loc = page.locator(sel).first(); let err = '';
      try { await loc.scrollIntoViewIfNeeded({ timeout: 2000 }); await loc.click({ timeout: 2500 }) } catch (e) { err = String(e.message).split('\n')[0].slice(0, 90) }
      await ctx.esperar(350);
      const ok = !err && await page.evaluate(llego);
      if (!ok) f.push(`temporada: ${que} no anda (${err || await page.evaluate(() => 'quedó en ' + (document.querySelector('.page.active') || {}).id)})`);
    };
    await ir(`${T} .en-lk >> nth=0`, () => !!document.getElementById('ebTemp'), 'el enlace Temporadas');
    await ir(`${T} .en-lk >> nth=1`, () => !!document.getElementById('ecOtras'), 'el enlace Otras ligas');
    await ir(`${T} .en-lk >> nth=2`, () => !!document.getElementById('ecInter'), 'el enlace Internacional');
    await ir(`${T} .en-tb tbody tr:not(.en-yo) td.cl`, () => !!document.querySelector('#world.active'), 'el club de otra fila (→ su ficha)');
    await ir('#enSub button[data-k="results"]', () => { const t = document.getElementById('enTp'); return !!t && !t.hidden && t.classList.contains('en-s-resultados') && !!t.querySelector('.en-rs tbody tr') && !!document.querySelector('#m12L .tt button.on[onclick*="results"]') }, 'la sub-pestaña Resultados (la misma composición, con los partidos de la fecha)');
    await ir('#enSub button[data-k="table"]', () => { const t = document.getElementById('enTp'); return !!t && !t.hidden }, 'la sub-pestaña Tabla');
    if (!ctx.vertical) {
      await ir(`${T} .en-gl`, () => !!document.querySelector('#m12L .tt button.on[onclick*="scorers"]'), 'Goleadores (→ estadísticas)');
      await ir(`${T} .en-npx`, () => !!document.querySelector('#match.active') && typeof match !== 'undefined' && match && match.phase === 'pre', 'Próximo partido (→ previa)');
    }
    await volver(); await ctx.esperar(250);
    return f;
  }
};
