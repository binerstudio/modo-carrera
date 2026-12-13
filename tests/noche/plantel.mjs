/* 3. Plantel — diseno/objetivo/plantel-h.jpg, plantel-v.jpg (equipo titular, con el delantero de más arriba elegido).
   La pantalla es #enPl (js/fifa/plantel.js): barra de formación, cancha en perspectiva con 11 cartas, tira de suplentes y,
   en horizontal, la ficha del elegido a la derecha. En vertical la ficha es una hoja que sube al tocar una carta: la
   captura se saca con la hoja cerrada (como la objetivo) y `revisar` la abre y la cierra con un toque de verdad. */
const ELEGIR = () => { const c = [...document.querySelectorAll('#enPl .en-cards .en-card')].sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top))[0]; if (c) c.click(); if (window.FXP && FXP.cerrarFicha) FXP.cerrarFicha() };
export default {
  nombre: 'plantel', necesita: 'carrera',
  async pasos(page, ctx) {
    await page.evaluate(() => { go('squad'); MC12.sqView('xi') }); await ctx.esperar(350);
    await page.evaluate(ELEGIR); await ctx.esperar(250);
  },
  async salir(page) { await page.evaluate(() => { if (window.FXP && FXP.cerrarFicha) FXP.cerrarFicha(); document.body.classList.remove('fx-hoja') }) },
  /* lo que se ve en el celular parado (su alto no puede achicarse en 390x664 ni en 375x550) */
  bloques: ['#enPl .en-pbar', '#enPl .en-pitch', '#enPl .en-cards .en-card', '#enPl .en-subs', '#enPl .en-subs .en-card'],
  async revisar(page, ctx) {
    const f = [];
    const P = await page.evaluate(() => {
      const R = document.getElementById('enPl'), Q = document.getElementById('m12Q'); if (!R) return null;
      const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility({ checkVisibilityCSS: true }), r = e => e ? e.getBoundingClientRect() : { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 };
      const q = s => R.querySelector(s), qa = s => [...R.querySelectorAll(s)], W = document.documentElement.clientWidth;
      const cartas = qa('.en-cards .en-card').filter(ve), grass = q('.en-grass'), rot = grass ? getComputedStyle(grass).transform : '';
      /* ángulo de la cancha: matrix3d(…) → rotateX = atan2(m[6], m[5]) */
      const m = /matrix3d\(([^)]+)\)/.exec(rot), a = m ? m[1].split(',').map(Number) : null, ang = a ? Math.round(Math.atan2(a[6], a[5]) * 180 / Math.PI) : 0;
      const pisan = []; cartas.forEach((x, i) => cartas.slice(i + 1).forEach(y => { const A = r(x), B = r(y), w = Math.min(A.right, B.right) - Math.max(A.left, B.left), h = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top); if (w > 2 && h > 2) pisan.push(x.textContent.trim() + '/' + y.textContent.trim()) }));
      const fi = q('.en-fi'), rf = r(fi), sel = q('.en-pbar select');
      return {
        viejoOculto: !Q || !ve(Q), raizTema: R.getAttribute('data-tema'),
        barra: { formacion: ve(q('.en-sel')), opciones: sel ? sel.options.length : 0, alinear: ve(q('.en-pbar .en-btn')), grl: /^\d{2}$/.test((q('.en-grl b') || {}).textContent || '') },
        cancha: { cesped: grass ? getComputedStyle(grass).backgroundImage : '', ang, lineas: qa('.en-grass i').filter(ve).length },
        cartas: cartas.length, conMedia: cartas.filter(c => /^\d{2}$/.test((c.querySelector('.en-ov') || {}).textContent || '')).length, conPos: cartas.filter(c => (c.querySelector('.en-po') || {}).textContent).length,
        conFoto: cartas.filter(c => { const f = c.querySelector('.en-f'); return f && (f.querySelector('img') || /jugador-busto|blob:/.test(getComputedStyle(f).backgroundImage)) }).length,
        conBarra: cartas.filter(c => ve(c.querySelector('.en-fb'))).length, elegidas: qa('.en-card.en-on').filter(ve).length, pisan,
        fuera: cartas.filter(c => r(c).left < -1 || r(c).right > W + 1).length,
        /* geometría de la tira: el rótulo arriba de la fila de cartas y la primera carta pegada al borde izquierdo interior del panel */
        geo: (() => { const t = q('.en-p.en-subs'), k = t && t.querySelector('.en-kick'), c = t && t.querySelector('.en-rw .en-card'); if (!t || !k || !c) return null;
          const T = r(t), K = r(k), C = r(c), pad = parseFloat(getComputedStyle(t).paddingLeft) || 0;
          return { rotuloAbajo: Math.round(K.bottom), cartaArriba: Math.round(C.top), izq: Math.round(C.left - T.left), pad: Math.round(pad) } })(),
        tira: { cartas: qa('.en-subs .en-card').length, desliza: (() => { const t = q('.en-subs .en-rw'); return !!t && /auto|scroll/.test(getComputedStyle(t).overflowX) })(), cambia: ve(q('.en-subs .en-lk')) },
        ficha: { seVe: ve(fi), x: Math.round(rf.left), abajo: Math.round(rf.bottom), foto: !!q('.en-fi .en-hero .en-ph'), nombre: ((q('.en-fi h2') || {}).textContent || '').trim(), rombo: ((q('.en-fi .en-dia b') || {}).textContent || '').trim(),
          chips: qa('.en-fi .en-st3>div').length, atributos: qa('.en-fi .en-at>div').length, barras: qa('.en-fi .en-at i u').length, datos: qa('.en-fi .en-kv>div').length,
          botones: qa('.en-fi .en-acts .en-btn').map(b => b.textContent.trim()), ultimos5: !!q('.en-l5'), capitan: qa('.en-cap:not(.en-les):not(.en-sus)').length }
      };
    });
    if (!P) return ['plantel: no está #enPl (el render nuevo del equipo titular)'];
    if (!P.viejoOculto) f.push('plantel: el #m12Q de la 12.x sigue a la vista junto al render nuevo');
    if (P.raizTema !== 'fijo') f.push('plantel: la raíz #enPl no lleva data-tema="fijo"');
    if (!P.barra.formacion || P.barra.opciones < 2) f.push(`plantel: la barra no tiene el selector de formación (${P.barra.opciones} opciones)`);
    if (!P.barra.alinear) f.push('plantel: la barra no tiene «Alinear mejor once»');
    if (!P.barra.grl) f.push('plantel: la barra no muestra el GRL del equipo');
    if (!/cesped-v/.test(P.cancha.cesped)) f.push(`plantel: la cancha no usa cesped-v (${P.cancha.cesped.slice(0, 60)})`);
    const ang = ctx.vertical ? 24 : 34; if (Math.abs(P.cancha.ang - ang) > 1) f.push(`plantel: la cancha está inclinada ${P.cancha.ang}° y la guía pide rotateX(${ang}deg)`);
    if (P.cancha.lineas < 6) f.push(`plantel: la cancha tiene ${P.cancha.lineas} líneas blancas de 6`);
    if (P.cartas !== 11 || P.conMedia !== 11 || P.conPos !== 11) f.push(`plantel: la cancha muestra ${P.cartas} cartas (${P.conMedia} con media, ${P.conPos} con posición)`);
    if (P.conFoto !== P.cartas) f.push(`plantel: ${P.cartas - P.conFoto} cartas sin foto (pack o jugador-busto)`);
    if (P.conBarra !== P.cartas) f.push(`plantel: ${P.cartas - P.conBarra} cartas sin barra de estado físico`);
    if (P.elegidas !== 1) f.push(`plantel: hay ${P.elegidas} cartas elegidas a la vista (tiene que haber una)`);
    if (P.pisan.length) f.push(`plantel: cartas que se pisan en la cancha: ${P.pisan.slice(0, 4).join(', ')}`);
    if (P.fuera) f.push(`plantel: ${P.fuera} cartas se salen del ancho`);
    if (!P.geo) f.push('plantel: la tira de suplentes no tiene rótulo o cartas');
    else { if (P.geo.rotuloAbajo > P.geo.cartaArriba) f.push(`plantel: el rótulo «SUPLENTES» no está arriba de la fila de cartas (${JSON.stringify(P.geo)})`);
      if (P.geo.izq > P.geo.pad + 2) f.push(`plantel: la primera carta de la tira no arranca en el borde izquierdo del panel (${JSON.stringify(P.geo)})`) }
    if (!P.tira.cartas || !P.tira.desliza || !P.tira.cambia) f.push(`plantel: la tira de suplentes no está completa (${JSON.stringify(P.tira)})`);
    if (P.ficha.ultimos5 || P.ficha.capitan) f.push('plantel: se dibuja un bloque que el juego no calcula (últimos 5 partidos / capitán)');
    const fichaOk = F => F.foto && F.nombre && /^\d{2}$/.test(F.rombo) && F.chips === 3 && F.atributos === 6 && F.barras === 6 && F.datos >= 6 && F.botones.join('|') === 'Cambiar|Detalles';
    if (!fichaOk(P.ficha)) f.push(`plantel: la ficha no está completa (${JSON.stringify(P.ficha)})`);
    if (ctx.vertical) {
      if (P.ficha.seVe) f.push('plantel: en vertical la ficha se ve sin haber tocado una carta');
      /* la hoja: sube con un toque de verdad en una carta, queda entera dentro de la pantalla y se cierra tocando el velo */
      const carta = page.locator('#enPl .en-cards .en-card').first();
      try {
        await carta.scrollIntoViewIfNeeded(); await carta.click({ timeout: 3000 }); await ctx.esperar(200);
        const H = await page.evaluate(() => { const fi = document.querySelector('#enPl .en-fi'), r = fi.getBoundingClientRect(), b = [...fi.querySelectorAll('.en-acts .en-btn')].map(x => x.getBoundingClientRect()); const arriba = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && fi.contains(e) };
          return { abierta: document.body.classList.contains('fx-hoja') && fi.checkVisibility({ checkVisibilityCSS: true }), top: Math.round(r.top), bottom: Math.round(r.bottom), alto: innerHeight, ancho: Math.round(r.width), botones: b.length === 2 && b.every(x => x.height >= 36 && x.bottom <= innerHeight + 1 && arriba(x.left + x.width / 2, x.top + x.height / 2)), nombre: (fi.querySelector('h2') || {}).textContent || '', desliza: fi.scrollHeight > fi.clientHeight + 1 } });
        if (!H.abierta) f.push('plantel: tocar una carta en vertical no sube la ficha');
        else {
          if (H.top < 0 || Math.abs(H.bottom - H.alto) > 1 || H.ancho !== ctx.ancho) f.push(`plantel: la hoja de la ficha no queda pegada abajo a todo el ancho (${H.top}…${H.bottom} de ${H.alto}, ${H.ancho} px de ancho)`);
          if (!H.botones) f.push('plantel: Cambiar y Detalles no quedan a la vista y libres en la hoja de la ficha');
        }
        await page.mouse.click(Math.round(ctx.ancho / 2), 30); await ctx.esperar(200);
        if (await page.evaluate(() => document.body.classList.contains('fx-hoja'))) { f.push('plantel: tocar fuera de la hoja no la cierra'); await page.evaluate(() => FXP.cerrarFicha()) }
      } catch (e) { f.push('plantel: no se pudo tocar una carta de la cancha (' + String(e.message || e).split('\n')[0].slice(0, 90) + ')'); await page.evaluate(() => { try { FXP.cerrarFicha() } catch (e) { } }) }
      await page.evaluate(ELEGIR); await page.evaluate(() => window.scrollTo(0, 0)); await ctx.esperar(150);
    } else {
      if (!P.ficha.seVe || P.ficha.x < ctx.ancho * .55) f.push(`plantel: en horizontal la ficha del elegido no está a la derecha (x=${P.ficha.x})`);
      /* elegir otra carta con un clic de verdad: queda una sola elegida y la ficha pasa a ser la de ese jugador */
      try {
        const otra = page.locator('#enPl .en-cards .en-card:not(.en-on)').first(), i = await otra.getAttribute('data-i');
        await otra.click({ timeout: 3000 }); await ctx.esperar(200);
        const D = await page.evaluate(() => ({ on: [...document.querySelectorAll('#enPl .en-card.en-on')].map(b => b.dataset.i).join(','), cambiar: (document.querySelector('#enPl .en-fi .en-acts .en-btn') || { getAttribute() { } }).getAttribute('onclick') || '' }));
        if (D.on !== i || !D.cambiar.includes('(' + i + ')')) f.push(`plantel: el clic en otra carta de la cancha no la elige (carta ${i}; elegidas: ${D.on || 'ninguna'}; ficha: ${D.cambiar})`);
      } catch (e) { f.push('plantel: no se pudo hacer clic en una carta de la cancha (' + String(e.message || e).split('\n')[0].slice(0, 90) + ')') }
      await page.evaluate(ELEGIR); await ctx.esperar(150);
    }
    /* la vista «Plantel» (lista) sigue estando: ahí se esconde el render nuevo y se ve la lista nueva (#enPlL; el #m12Q queda oculto); en el equipo titular, al revés */
    const L = await page.evaluate(async () => {
      const esp = () => new Promise(r => setTimeout(r, 200)), ve = e => !!e && e.getBoundingClientRect().height > 0 && e.checkVisibility({ checkVisibilityCSS: true });
      const mira = () => ({ nuevo: ve(document.getElementById('enPl')), viejo: ve(document.getElementById('m12Q')), lista: ve(document.getElementById('enPlL')) });
      MC12.sqView('list'); await esp(); const lista = mira(); MC12.sqView('xi'); await esp(); return { lista, titular: mira() };
    });
    if (L.lista.nuevo || L.lista.viejo || !L.lista.lista) f.push(`plantel: en la vista «Plantel» tiene que verse la lista (#enPlL) y no el equipo titular ni el #m12Q (${JSON.stringify(L.lista)})`);
    if (!L.titular.nuevo || L.titular.viejo || L.titular.lista) f.push(`plantel: al volver al equipo titular tiene que verse el render nuevo y no el #m12Q (${JSON.stringify(L.titular)})`);
    return f;
  }
};
