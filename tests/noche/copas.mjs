/* 12. Copas — diseno/objetivo/copas-h.jpg, copas-v.jpg (render: #enCp, js/fifa/temporada.js; la copa de la carrera: Copa Argentina) */
const T = '#enCp';
const abrir = (id) => { go('league'); MC12.lg('cup'); try { const c = id ? { id } : MC12.userComps().find(x => /^cup/.test(x.id)) || MC12.userComps()[0]; if (c) MC12.cupSel(c.id) } catch (e) { } FXP.copaFoco(null); scrollTo(0, 0) };
export default {
  nombre: 'copas', necesita: 'carrera',
  async pasos(page, ctx) { await page.evaluate(abrir); await ctx.esperar(350) },
  async salir(page) { await page.evaluate(() => { try { FXP.copaFoco(null); MC12.cupSel('cup0'); MC12.lg('table') } catch (e) { } }) },
  /* los bloques que se ven en todos los tamaños (su alto no se achica en 390x664 ni en 375x550) */
  bloques: [`${T} .en-nx`, `${T} .en-cpr`, `${T} .en-stg`, `${T} .en-bk2`, `${T} .en-bm2`, `${T} .en-bfin2`],
  async revisar(page, ctx) {
    const f = [], C = await page.evaluate(() => {
      const r = document.getElementById('enCp'); if (!r) return null;
      const ve = e => !!e && e.getBoundingClientRect().height > 0 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
      const q = s => r.querySelector(s), qa = s => [...r.querySelectorAll(s)].filter(ve), cs = (e, p) => e ? getComputedStyle(e)[p] : '';
      const k = (() => { try { return MC12.userComps().find(x => /^cup/.test(x.id)) || MC12.userComps()[0] } catch (e) { return null } })();
      return {
        pagina: (document.querySelector('.page.active') || {}).id, activa: ((document.querySelector('nav.nav .fx-on') || {}).dataset || {}).fx || '',
        sub: (document.querySelector('#enSub button.en-on') || {}).textContent || '',
        raiz: r.className, tema: r.getAttribute('data-tema'), viejo: ve(document.getElementById('m12L')), cp2: !!document.querySelector('#m12L .cp2 h1'),
        texto: r.innerText, copa: k ? k.name : '', mias: (() => { try { return MC12.allComps().filter(x => x.teams.includes(career.club)).length } catch (e) { return 0 } })(),
        tarjetas: qa('.en-ct').length, elegida: (q('.en-ct.en-on .en-tt') || {}).textContent || '', tarjFoto: cs(q('.en-ct .en-ph'), 'backgroundImage'),
        seg: qa('.en-cpsg>button').length, segOn: (q('.en-cpsg>button.en-on') || {}).textContent || '',
        cab: ve(q('.en-cph')), cabFoto: cs(q('.en-cph .en-ph'), 'backgroundImage'), rondas: qa('.en-stg span').length, ahora: qa('.en-stg .en-now').length,
        cols: qa('.en-bk2>.en-bc2').length, rotulos: qa('.en-bk2 .en-rn').map(e => e.textContent), cruces: qa('.en-bm2').length,
        yo: qa('.en-bm2.en-yo').length, yoBarra: cs(q('.en-bm2.en-yo'), 'borderLeftColor'), lineas: qa('.en-bm2').filter(e => cs(e, 'position') === 'relative').length,
        vb: ve(q('.en-vb')), nx: ve(q('.en-nx')), tablist: document.querySelectorAll('.page.active [role=tablist]').length
      };
    });
    if (!C) return ['copas: no está #enCp'];
    if (C.pagina !== 'league') f.push(`copas: la pantalla activa es ${C.pagina}`);
    if (C.activa !== 'TEMPORADA') f.push(`copas: la sección activa es ${C.activa || '(ninguna)'}`);
    if (C.sub !== 'Copas') f.push(`copas: la sub-pestaña activa es «${C.sub}»`);
    if (!/\ben-r\b/.test(C.raiz) || !/\ben-main\b/.test(C.raiz) || C.tema !== 'fijo') f.push(`copas: la raíz no es en-r en-main con data-tema="fijo" (${C.raiz})`);
    if (C.viejo) f.push('copas: el #m12L de la 12.x se ve junto al cuadro nuevo');
    if (!C.cp2) f.push('copas: el #m12L oculto perdió .cp2 h1 (lo lee tests/etapa-a.mjs)');
    if (C.copa && !C.texto.toLowerCase().includes(C.copa.toLowerCase())) f.push(`copas: no muestra la copa de la carrera (${C.copa})`);
    if (!/final/i.test(C.texto)) f.push('copas: no se ve el cuadro (rondas hasta la final)');
    if (!C.nx) f.push('copas: falta «Tu próximo cruce»');
    if (C.rondas < 2 || C.ahora > 1) f.push(`copas: línea de rondas (${C.rondas} rondas, ${C.ahora} actuales)`);
    if (C.cols < 3 || C.cruces < 4) f.push(`copas: cuadro con ${C.cols} columnas y ${C.cruces} cruces`);
    if (C.yo && C.yoBarra !== 'rgb(242, 194, 48)') f.push(`copas: el cruce del equipo no lleva barra amarilla (${C.yoBarra})`);
    if (C.tablist > 1) f.push(`copas: ${C.tablist} filas role=tablist en la página`);
    if (ctx.vertical) {
      if (C.seg !== C.mias || C.segOn !== C.copa) f.push(`copas: selector de competición (${C.seg} de ${C.mias}, elegida «${C.segOn}»)`);
      if (!C.cab || !/assets\/ui\/torneo/.test(C.cabFoto)) f.push(`copas: falta la cabecera con la foto torneo (${C.cabFoto})`);
      if (C.cols !== 3 || C.rotulos[0] !== 'CUARTOS') f.push(`copas: en vertical el cuadro va de cuartos a la final (${C.rotulos.join(', ')})`);
      if (!C.vb) f.push('copas: falta el botón a los octavos');
    } else {
      if (C.tarjetas !== C.mias || C.elegida.toLowerCase() !== C.copa.toLowerCase()) f.push(`copas: tarjetas por competición (${C.tarjetas} de ${C.mias}, elegida «${C.elegida}»)`);
      if (!/assets\/ui\/torneo/.test(C.tarjFoto)) f.push(`copas: la tarjeta de la copa no lleva la foto torneo (${C.tarjFoto})`);
      if (C.cols !== 4 || !/^OCTAVOS/.test(C.rotulos[0] || '')) f.push(`copas: en horizontal el cuadro va de octavos a la final (${C.rotulos.join(', ')})`);
    }
    /* la lógica no cambia: cada control lleva adonde llevaba (clic real, uno por uno) */
    const volver = (id) => page.evaluate(abrir, id);
    const ir = async (sel, llego, que, id) => {
      await volver(id); await ctx.esperar(200);
      const loc = page.locator(sel).first(); let err = '';
      try { await loc.scrollIntoViewIfNeeded({ timeout: 2000 }); await loc.click({ timeout: 2500 }) } catch (e) { err = String(e.message).split('\n')[0].slice(0, 90) }
      await ctx.esperar(350);
      const ok = !err && await page.evaluate(llego);
      if (!ok) f.push(`copas: ${que} no anda (${err || await page.evaluate(() => 'quedó en ' + (document.querySelector('.page.active') || {}).id)})`);
    };
    const otra = ctx.vertical ? `${T} .en-cpsg>button:not(.en-on)` : `${T} .en-ct:not(.en-on)`;
    if (C.mias > 1) await ir(otra, () => !!document.querySelector('#enCp :is(.en-ct,.en-cpsg>button).en-on') && document.querySelector('#m12L .cp2 h1').textContent !== MC12.userComps().find(x => /^cup/.test(x.id)).name, 'elegir otra competición');
    await ir(`${T} .en-stg span[role=button]`, () => !!document.querySelector('#enCp .en-cpg .en-bm2'), 'la línea de rondas (ronda en grilla)');
    if (ctx.vertical) await ir(`${T} .en-vb`, () => !!document.querySelector('#enCp .en-cpg .en-bm2'), 'Ver octavos de final');
    await ir(`${T} .en-nx .en-btn`, () => (document.querySelector('.page.active') || {}).id === 'match' || document.body.classList.contains('fx-previa'), 'Ver previa / Ir al próximo partido');
    await page.evaluate(() => { try { go('league') } catch (e) { } });
    await ir(`${T} .ea-vsort`, () => !!document.getElementById('eaSorteo'), 'Ver el sorteo (Libertadores)', 'lib');
    await page.evaluate(() => { try { closeModal() } catch (e) { } try { MCSorteoVer.cerrar() } catch (e) { } });
    await volver(); await ctx.esperar(250);
    return f;
  }
};
