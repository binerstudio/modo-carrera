/* 8. Fichajes · Mercado — diseno/objetivo/fichajes-h.jpg, fichajes-v.jpg
   La pantalla es #enMk (js/fifa/fichajes.js): cabecera con la foto `fichajes`, presupuesto y margen salarial; fila de búsqueda
   (buscador, posición, liga, edad, Filtros; en vertical solo buscador y Filtros); lista con favorito, foto, jugador, club, posición,
   edad, GRL, potencial, valor y Fichar (en vertical: foto, nombre con «posición · edad · club», GRL y valor; Fichar cubre la fila, invisible).
   `revisar` comprueba los bloques y repite los clics de verdad: buscar, abrir y cerrar Filtros, posición, favorito (ida y vuelta),
   Mostrar más y Fichar (abre la negociación); deja todo como estaba. */
const ESTADO = () => ({ n: document.querySelectorAll('#enMk .en-lr').length, cnt: ((document.querySelector('#enMk .en-ts') || {}).textContent || '').trim() });
export default {
  nombre: 'fichajes', necesita: 'carrera',
  async pasos(page, ctx) { await page.evaluate(() => { go('market'); try { MC12.k2Tab('buy') } catch (e) { } }); await ctx.esperar(350) },
  async salir(page) { await page.evaluate(() => { try { closeModal() } catch (e) { } try { MC12.k2Reset() } catch (e) { } }) },
  /* lo que se ve en el celular parado (su alto no puede achicarse en 390x664 ni en 375x550) */
  bloques: ['#enMk .en-sh', '#enMk .en-sh .en-kpi', '#enMk .en-frow', '#enMk .en-bus', '#enMk .en-fb', '#enMk .en-mk', '#enMk .en-lr', '#enMk .en-lr .en-th', '#enMk .en-lr .en-ovb'],
  async revisar(page, ctx) {
    const f = [];
    const K = await page.evaluate(() => {
      const R = document.getElementById('enMk'), V = document.getElementById('m12K2'); if (!R) return null;
      const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility({ checkVisibilityCSS: true }), q = s => R.querySelector(s), qa = s => [...R.querySelectorAll(s)];
      const lr = qa('.en-lr').filter(ve), W = document.documentElement.clientWidth, celdas = s => lr.filter(l => ve(l.querySelector(s))).length;
      return {
        pagina: (document.querySelector('.page.active') || {}).id, viejoOculto: !V || !ve(V), tema: R.getAttribute('data-tema'),
        foto: /assets\/ui\/fichajes/.test(getComputedStyle(q('.en-sh .en-ph') || R).backgroundImage), titulo: (q('.en-sh .en-tt') || {}).textContent,
        kpis: qa('.en-sh .en-kpi').filter(ve).map(k => k.querySelector('small').textContent + '=' + k.querySelector('b').textContent),
        frow: qa('.en-frow .en-fld').filter(ve).length, fb: ve(q('.en-fb')), cab: ve(q('.en-lh')),
        filas: lr.length, conFoto: lr.filter(l => { const i = l.querySelector('.en-th img'); return i && i.complete && i.naturalWidth > 0 }).length,
        estrella: celdas('.en-st'), club: celdas('.en-cl img'), pos: celdas('.en-pos'), edad: celdas('.en-ed'), grl: lr.filter(l => /^\d{2}$/.test((l.querySelector('.en-ovb') || {}).textContent)).length,
        pot: celdas('.en-ovb.en-p'), valor: lr.filter(l => /\d/.test((l.querySelector('.en-val') || {}).textContent)).length, fichar: celdas('.en-btn[onclick*="MC12.nego("]'), resumen: celdas('.en-nm small'),
        fuera: lr.filter(l => l.getBoundingClientRect().right > W + 1).length, mas: ve(q('.en-mas'))
      };
    });
    if (!K) return ['fichajes: no está #enMk (el render nuevo del mercado)'];
    if (K.pagina !== 'market') f.push(`fichajes: la pantalla activa es ${K.pagina}`);
    if (!K.viejoOculto) f.push('fichajes: el #m12K2 de la 12.x sigue a la vista junto al render nuevo');
    if (K.tema !== 'fijo') f.push('fichajes: la raíz #enMk no lleva data-tema="fijo"');
    if (!K.foto || !/mercado de fichajes/i.test(K.titulo || '')) f.push('fichajes: la cabecera no tiene la foto `fichajes` o el título');
    if (K.kpis.length !== 2 || !/^PRESUPUESTO=.*\d/.test(K.kpis[0])) f.push(`fichajes: la cabecera no muestra presupuesto y margen salarial (${K.kpis.join(', ')})`);
    if (K.frow !== (ctx.vertical ? 1 : 4) || !K.fb) f.push(`fichajes: la fila de búsqueda muestra ${K.frow} campos${K.fb ? '' : ' y no tiene Filtros'}`);
    if (K.filas < 7) f.push(`fichajes: la lista muestra ${K.filas} jugadores`);
    if (K.conFoto !== K.filas) f.push(`fichajes: ${K.filas - K.conFoto} filas sin foto (pack o jugador-busto)`);
    if (K.grl !== K.filas || K.valor !== K.filas || K.fichar !== K.filas) f.push(`fichajes: filas sin GRL, valor o Fichar (${JSON.stringify(K)})`);
    if (ctx.vertical) { if (K.cab || K.estrella || K.club || K.pos || K.edad || K.pot || K.resumen !== K.filas) f.push(`fichajes: en vertical la fila no es foto · nombre con «posición · edad · club» · GRL · valor (${JSON.stringify(K)})`) }
    else if (!K.cab || [K.estrella, K.club, K.pos, K.edad, K.pot].some(n => n !== K.filas) || K.resumen) f.push(`fichajes: en horizontal faltan columnas (${JSON.stringify(K)})`);
    if (K.fuera) f.push(`fichajes: ${K.fuera} filas se salen del ancho`);
    if (!K.mas) f.push('fichajes: falta «Mostrar más»');
    /* clics de verdad */
    const ini = await page.evaluate(ESTADO);
    await page.fill('#enMk .en-bus input', 'messi'); await page.waitForTimeout(450);
    const bus = await page.evaluate(ESTADO); if (!(bus.n > 0 && bus.n < ini.n && bus.cnt !== ini.cnt)) f.push(`fichajes: el buscador no filtra (${JSON.stringify(bus)})`);
    await page.fill('#enMk .en-bus input', ''); await page.waitForTimeout(450);
    await page.click('#enMk .en-fb'); await page.waitForTimeout(150);
    const pan = await page.evaluate(() => { const p = document.querySelector('#enMk .en-mkf'); return { ve: !!p && !p.hidden && p.getBoundingClientRect().height > 40, ctrls: p ? p.querySelectorAll('input,select').length : 0, pos: document.querySelector('#enMk .en-fpos').getClientRects().length > 0 } });
    if (!pan.ve || pan.ctrls < 8 || !pan.pos) f.push(`fichajes: Filtros no abre el panel con sus controles (${JSON.stringify(pan)})`);
    await page.selectOption('#enMk .en-fpos select', 'POR'); await page.waitForTimeout(200);
    const por = await page.evaluate(() => [...document.querySelectorAll('#enMk .en-lr .en-pos')].map(x => x.textContent)); if (!por.length || por.some(p => p !== 'POR')) f.push(`fichajes: el filtro de posición no anda (${por.slice(0, 4).join(',')})`);
    await page.selectOption('#enMk .en-fpos select', ''); await page.waitForTimeout(200);
    await page.click('#enMk .en-fb'); await page.waitForTimeout(150);
    if (await page.evaluate(() => !document.querySelector('#enMk .en-mkf').hidden)) f.push('fichajes: Filtros no cierra el panel');
    if (!ctx.vertical) {
      const fav = async () => { await page.click('#enMk .en-lr .en-st >> nth=0'); await page.waitForTimeout(150); return page.evaluate(() => document.querySelector('#enMk .en-lr .en-st').classList.contains('en-on')) };
      const a = await fav(), b = await fav(); if (a === b) f.push('fichajes: la estrella no agrega / quita de la lista de deseos');
    }
    await page.click('#enMk .en-mas'); await page.waitForTimeout(250);
    const mas = await page.evaluate(ESTADO); if (mas.n <= ini.n) f.push(`fichajes: «Mostrar más» no suma jugadores (${ini.n} → ${mas.n})`);
    await page.click(ctx.vertical ? '#enMk .en-lr >> nth=0' : '#enMk .en-lr .en-btn >> nth=0'); await page.waitForTimeout(250);
    const neg = await page.evaluate(() => { const n = document.getElementById('enNg'); return !!n && !n.hidden && n.getClientRects().length > 0 });
    if (!neg) f.push('fichajes: Fichar no abre la negociación (#enNg)');
    await page.evaluate(() => { try { closeModal() } catch (e) { } MC12.k2Reset(); go('market'); MC12.k2Tab('buy') }); await page.waitForTimeout(250);
    return f;
  }
};
