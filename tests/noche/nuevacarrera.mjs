/* 14. Nueva carrera — diseno/objetivo/nuevacarrera-h.jpg, nuevacarrera-v.jpg (Sudamérica, Argentina, River Plate elegido)
   El dibujo es #enNC (js/fifa/nuevacarrera.js); #m12NC y la tarjeta de la 12.x quedan vivos y ocultos (los usan las pruebas). */
export default {
  nombre: 'nuevacarrera', necesita: 'nada', sinBarras: true,
  async pasos(page, ctx) { await page.evaluate(() => { go('newcareer'); try { MC12.ncR('Sudamérica'); MC12.ncC('Argentina'); MC12.ncK('River Plate', 'Argentina') } catch (e) { } }); await ctx.esperar(300) },
  async salir(page) { await page.evaluate(() => { try { MC12.ncR('') } catch (e) { } go('home') }) },
  bloques: ['#enNC .en-sh', '#enNC .en-frow', '#enNC .en-lrow', '#enNC .en-cks', '#enNC .en-ck'],
  async revisar(page, ctx) {
    const f = [];
    const leer = () => page.evaluate(() => {
      const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility(), q = s => document.querySelector(s), t = s => ((q(s) || {}).textContent || '').trim();
      const selb = q('#enNC .en-selb'), sr = selb && selb.getBoundingClientRect();
      return { pagina: (q('.page.active') || {}).id, base: ['country', 'clubChoice', 'manager', 'difficulty', 'm12NC', 'm12ncq', 'm12ncR', 'm12ncL'].filter(id => !document.getElementById(id)),
        funciones: ['fillClubs', 'createCareer'].filter(n => typeof window[n] !== 'function'), viejoVisible: ve(q('#m12NC')),
        clubes: [...document.querySelectorAll('#enNC .en-ck')].filter(ve).length, buscador: ve(q('#enNCq')), region: t('#enNC [data-k=r] span'), pais: t('#enNC [data-k=p] span'),
        chips: [...document.querySelectorAll('#enNC .en-chips button')].map(b => b.textContent.trim()), chipOn: t('#enNC .en-chips .en-on'), logo: !!q('#enNC .en-chips button:first-child img'),
        orden: t('#enNC .en-ord'), elegido: t('#enNC .en-ck.en-on b'), viejoElegido: t('#m12NC .cgr > .on b'), grl: t('#enNC .en-ck.en-on small'),
        panel: ve(q('#enNC .en-clb h2')) ? t('#enNC .en-clb h2') : '', empezar: ve(q('#enNC .en-clb .en-btn')) || ve(q('#enNC .en-selb .en-btn')),
        altoEscudo: q('#enNC .en-ck') ? +q('#enNC .en-ck').getBoundingClientRect().height.toFixed(2) : 0, altoPanel: ve(q('#enNC .en-clb')) && !(selb && ve(selb)) ? +q('#enNC .en-clb').getBoundingClientRect().height.toFixed(2) : null,
        selb: selb && ve(selb) ? { b: t('#enNC .en-selb b'), abajo: Math.round(innerHeight - sr.bottom), fija: getComputedStyle(selb).position } : null,
        volver: ve(q('#enTopI .top .vo')) || ve(q('#fxHelp .vo')),
        barra: { logo: ve(q('#enTopI .top .logo')), gemas: ve(q('#enTopI .st .gm')), campana: ve(q('#enTopI .st .nt')), cuenta: ve(q('#enTopI .st .usr')), escudo: ve(q('#enTopI .st .esc')),
          arriba: q('#enTopI .top') ? Math.round(q('#enTopI .top').getBoundingClientRect().top) : null, cab: q('#enNC .en-sh') ? Math.round(q('#enNC .en-sh').getBoundingClientRect().top - q('#enTopI .top').getBoundingClientRect().bottom) : null } };
    });
    const N = await leer();
    if (N.pagina !== 'newcareer') f.push(`nuevacarrera: la pantalla activa es ${N.pagina}`);
    if (N.base.length || N.funciones.length) f.push(`nuevacarrera: faltan los controles de siempre (${N.base.concat(N.funciones).join(', ')})`);
    if (N.viejoVisible) f.push('nuevacarrera: #m12NC (13.0) se ve debajo del dibujo nuevo');
    if (N.clubes < 6) f.push(`nuevacarrera: se ven ${N.clubes} escudos para elegir`);
    if (!N.buscador) f.push('nuevacarrera: no se ve el buscador');
    if (N.region !== 'Sudamérica' || N.pais !== 'Argentina') f.push(`nuevacarrera: región / país dicen «${N.region}» / «${N.pais}»`);
    if (N.chips.length < 2 || !/Liga Profesional/.test(N.chipOn) || !N.logo) f.push(`nuevacarrera: divisiones mal (${N.chips.slice(0, 4).join(', ')}; elegida «${N.chipOn}»; logo ${N.logo})`);
    if (!/\d+ equipos/.test(N.orden) || !/Ordenar/.test(N.orden)) f.push(`nuevacarrera: falta la cantidad de equipos y el orden («${N.orden}»)`);
    if (N.elegido !== 'River Plate' || N.viejoElegido !== 'River Plate') f.push(`nuevacarrera: River Plate no queda marcado (nuevo «${N.elegido}», 13.0 «${N.viejoElegido}»)`);
    if (!/^\d+ GRL/.test(N.grl)) f.push(`nuevacarrera: el escudo no muestra la media («${N.grl}»)`);
    /* las filas de escudos miden lo de la guía: 134,67 px en horizontal (tres y sus separaciones = los 420 px del panel del elegido) y 134,5 en el celular
       (en el celular acostado la composición va escalada: ahí no se mide) */
    if (!ctx.acostado) { const va = ctx.vertical ? 134.5 : 134.67; if (Math.abs(N.altoEscudo - va) > .2) f.push(`nuevacarrera: los escudos miden ${N.altoEscudo} px de alto (van ${va})`) }
    if (!ctx.vertical && !ctx.acostado && N.altoPanel != null && Math.abs(N.altoPanel - 420) > .2) f.push(`nuevacarrera: el panel del elegido mide ${N.altoPanel} px de alto (van 420)`);
    if (!N.empezar) f.push('nuevacarrera: no se ve Empezar');
    if (!N.volver) f.push('nuevacarrera: no hay cómo volver');
    /* la barra de arriba del inicio (objetivo: logo, gemas, notificaciones y cuenta), pegada arriba y sin el escudo; la cabecera empieza donde termina */
    { const B = N.barra; if (!B.logo || !B.gemas || !B.campana || !B.cuenta || B.escudo || B.arriba !== 0 || Math.abs(B.cab) > 1) f.push(`nuevacarrera: la barra de arriba no es la del inicio (${JSON.stringify(B)})`) }
    if (ctx.vertical) { if (!N.selb || N.selb.fija !== 'fixed' || Math.abs(N.selb.abajo) > 1 || !/River Plate/i.test(N.selb.b)) f.push('nuevacarrera: la barra fija de abajo con el club elegido no está: ' + JSON.stringify(N.selb)) }
    else if (!/River Plate/i.test(N.panel)) f.push(`nuevacarrera: el panel del elegido dice «${N.panel}»`);
    /* clics reales: otro escudo, otra división, el orden; después vuelve a River */
    const sel = ctx.vertical ? '#enNC .en-selb b' : '#enNC .en-clb h2';
    await page.click('#enNC .en-ck:nth-child(2)'); await ctx.esperar(60);
    const C = await page.evaluate(s => [document.querySelector('#enNC .en-ck.en-on b').textContent, (document.querySelector('#m12NC .cgr > .on b') || {}).textContent, document.querySelector(s).textContent], sel);
    if (C[0] === 'River Plate' || C[0] !== C[1] || C[2].toLowerCase() !== C[0].toLowerCase()) f.push('nuevacarrera: el clic en un escudo no lo elige: ' + JSON.stringify(C));
    await page.click('#enNC .en-chips button:nth-child(2)'); await ctx.esperar(60);
    const D = await page.evaluate(() => [document.getElementById('m12ncL').value, (document.querySelector('#enNC .en-chips .en-on') || {}).textContent]);
    if (!/Primera Nacional/.test(D[0]) || !/Primera Nacional/.test(D[1] || '')) f.push('nuevacarrera: el clic en una división no la cambia: ' + JSON.stringify(D));
    await page.evaluate(() => { MC12.ncC('Argentina'); MC12.ncK('River Plate', 'Argentina') }); await ctx.esperar(60);
    await page.selectOption('#enNC .en-ord select', 'nombre'); await ctx.esperar(60);
    const O = await page.evaluate(() => [...document.querySelectorAll('#enNC .en-ck b')].slice(0, 3).map(b => b.textContent));
    if (O.join() !== O.slice().sort((a, b) => a.localeCompare(b, 'es')).join()) f.push('nuevacarrera: ordenar por nombre no ordena: ' + O.join(', '));
    await page.selectOption('#enNC .en-ord select', 'media'); await ctx.esperar(60);
    return f;
  }
};
