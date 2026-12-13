/* 7. Tácticas — diseno/objetivo/tacticas-h.jpg, tacticas-v.jpg
   La pantalla es #enTa (js/fifa/plantel.js, FXP.tacticas): barra con el selector de formación, la cancha en perspectiva con las
   11 cartas del equipo titular y el plan de juego (cabecera con `tacticas` —solo en horizontal—, estilo con flechas, mentalidad,
   4 deslizadores, instrucciones, Alinear mejor once y Guardar táctica). El #m12T de la 12.x queda vivo y oculto (etapa-a lee
   sus camisetas: #m12T .tk svg). `revisar` repite con clics de verdad cada control y deja la táctica como estaba. */
const ESTADO = () => { const c = career; return JSON.stringify({ s: c.style, m: c.mentality, w: c.width, d: c.depth, p: c.pressing, r: c.rhythm, f: c.formation, line: c.line, tempo: c.tempo }) };
export default {
  nombre: 'tacticas', necesita: 'carrera',
  /* como la objetivo: deslizadores en valores distintos y dos instrucciones prendidas (Presión alta y Juego por bandas), con xSlide del juego */
  async pasos(page, ctx) { await page.evaluate(() => { go('tactics'); [['pressing', 80], ['width', 80], ['depth', 55], ['rhythm', 65]].forEach(([k, v]) => xSlide(k, v)); MC12.tac() }); await ctx.esperar(350) },
  async salir(page) { await page.evaluate(() => { try { if (selectedSpot !== null) selectSpot(selectedSpot) } catch (e) { } ['pressing', 'width', 'depth', 'rhythm'].forEach(k => xSlide(k, 50)) }) },
  /* lo que se ve en el celular parado (su alto no puede achicarse en 390x664 ni en 375x550) */
  bloques: ['#enTa .en-pbar', '#enTa .en-pitch', '#enTa .en-cards .en-card', '#enTa .en-car', '#enTa .en-sg', '#enTa .en-sl', '#enTa .en-chips', '#enTa .en-acts2'],
  async revisar(page, ctx) {
    const f = [];
    const mirar = () => page.evaluate(() => {
      const R = document.getElementById('enTa'), T = document.getElementById('m12T'); if (!R) return null;
      const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility({ checkVisibilityCSS: true }), r = e => e.getBoundingClientRect();
      const q = s => R.querySelector(s), qa = s => [...R.querySelectorAll(s)], W = document.documentElement.clientWidth, tx = e => e ? e.textContent.trim() : '';
      const cartas = qa('.en-cards .en-card').filter(ve), grass = q('.en-grass'), rot = grass ? getComputedStyle(grass).transform : '';
      const m = /matrix3d\(([^)]+)\)/.exec(rot), a = m ? m[1].split(',').map(Number) : null, ang = a ? Math.round(Math.atan2(a[6], a[5]) * 180 / Math.PI) : 0;
      const pisan = []; cartas.forEach((x, i) => cartas.slice(i + 1).forEach(y => { const A = r(x), B = r(y), w = Math.min(A.right, B.right) - Math.max(A.left, B.left), h = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top); if (w > 2 && h > 2) pisan.push(tx(x) + '/' + tx(y)) }));
      const sh = q('.en-tac .en-sh'), sel = q('.en-pbar select');
      return {
        viejoOculto: !!T && !ve(T), camisetas: T ? T.querySelectorAll('.tk svg').length : 0, raizTema: R.getAttribute('data-tema'),
        formacion: ve(q('.en-sel')) && !!sel && sel.options.length >= 2, cesped: grass ? getComputedStyle(grass).backgroundImage : '', ang, lineas: qa('.en-grass i').filter(ve).length,
        cartas: cartas.length, conMedia: cartas.filter(c => /^\d{2}$/.test(tx(c.querySelector('.en-ov')))).length, conPos: cartas.filter(c => tx(c.querySelector('.en-po'))).length,
        conFoto: cartas.filter(c => { const f = c.querySelector('.en-f'); return f && (f.querySelector('img') || /jugador-busto|blob:/.test(getComputedStyle(f).backgroundImage)) }).length,
        pisan, fuera: cartas.filter(c => r(c).left < -1 || r(c).right > W + 1).length, capitan: qa('.en-cap:not(.en-les):not(.en-sus)').length,
        cab: { seVe: ve(sh), foto: sh ? /tacticas/.test(getComputedStyle(sh.querySelector('.en-ph') || sh).backgroundImage) : false, titulo: tx(sh && sh.querySelector('.en-tt')), sub: tx(sh && sh.querySelector('.en-ts')), x: sh ? Math.round(r(sh).left) : 0 },
        estilo: { nombre: tx(q('.en-car b')), flechas: qa('.en-car button').filter(ve).length, real: career.style },
        mentalidad: qa('.en-sg button').filter(ve).map(b => tx(b) + (b.classList.contains('en-on') ? '*' : '')), mentalidadSale: qa('.en-sg button').filter(b => b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1).length,
        desl: qa('.en-sl').filter(ve).map(d => [tx(d.querySelector('span')), +tx(d.querySelector('b')), parseFloat(d.querySelector('u').style.getPropertyValue('--v')), ve(d.querySelector('input')) || !!d.querySelector('input')]),
        reales: [career.pressing, career.width, career.depth, career.rhythm].map(Number),
        instr: qa('.en-chips button').filter(ve).map(b => tx(b) + (b.classList.contains('en-on') ? '*' : '')),
        botones: qa('.en-acts2 .en-btn').filter(ve).map(tx), botonesAbajo: (() => { const b = q('.en-acts2'), t = q('.en-tac'); return b && t ? Math.round(r(t).bottom - r(b).bottom) : -1 })(),
        conBalon: /con bal[oó]n/i.test(R.textContent)
      };
    });
    const P = await mirar();
    if (!P) return ['tacticas: no está #enTa (el render nuevo de Tácticas)'];
    const pag = await page.evaluate(() => (document.querySelector('.page.active') || {}).id);
    if (pag !== 'tactics') f.push(`tacticas: la pantalla activa es ${pag}`);
    if (!P.viejoOculto) f.push('tacticas: el #m12T de la 12.x sigue a la vista junto al render nuevo');
    if (P.camisetas < 11) f.push(`tacticas: el #m12T oculto perdió sus camisetas (#m12T .tk svg: ${P.camisetas}); las lee tests/etapa-a.mjs`);
    if (P.raizTema !== 'fijo') f.push('tacticas: la raíz #enTa no lleva data-tema="fijo"');
    if (!P.formacion) f.push('tacticas: la barra no tiene el selector de formación');
    if (!/cesped-v/.test(P.cesped)) f.push('tacticas: la cancha no usa cesped-v');
    const ang = ctx.vertical ? 24 : 34; if (Math.abs(P.ang - ang) > 1) f.push(`tacticas: la cancha está inclinada ${P.ang}° y la guía pide rotateX(${ang}deg)`);
    if (P.lineas < 6) f.push(`tacticas: la cancha tiene ${P.lineas} líneas blancas de 6`);
    if (P.cartas !== 11 || P.conMedia !== 11 || P.conPos !== 11 || P.conFoto !== 11) f.push(`tacticas: la cancha muestra ${P.cartas} cartas (${P.conMedia} con media, ${P.conPos} con posición, ${P.conFoto} con foto)`);
    if (P.pisan.length) f.push(`tacticas: cartas que se pisan: ${P.pisan.slice(0, 4).join(', ')}`);
    if (P.fuera) f.push(`tacticas: ${P.fuera} cartas se salen del ancho`);
    if (P.capitan || P.conBalon) f.push('tacticas: se dibuja algo que el juego no tiene (capitán / Con balón – Sin balón)');
    if (ctx.vertical) { if (P.cab.seVe) f.push('tacticas: en vertical la cabecera «Plan de juego» no va (la objetivo no la muestra)') }
    else if (!P.cab.seVe || !P.cab.foto || !/plan de juego/i.test(P.cab.titulo) || !P.cab.sub || P.cab.x < ctx.ancho * .55) f.push(`tacticas: la cabecera del plan de juego no está a la derecha con la foto tacticas (${JSON.stringify(P.cab)})`);
    if (P.estilo.flechas !== 2 || P.estilo.nombre.toLowerCase() !== String(P.estilo.real).toLowerCase()) f.push(`tacticas: el estilo con flechas no muestra el del juego (${JSON.stringify(P.estilo)})`);
    if (P.mentalidad.length !== 5 || P.mentalidad.filter(t => t.endsWith('*')).length !== 1) f.push(`tacticas: la mentalidad no tiene sus 5 opciones con una elegida (${P.mentalidad.join(' | ')})`);
    if (P.mentalidadSale) f.push(`tacticas: ${P.mentalidadSale} opciones de mentalidad no entran en su botón`);
    if (P.desl.length !== 4 || P.desl.some((d, i) => d[1] !== P.reales[i] || d[2] !== P.reales[i] || !d[3])) f.push(`tacticas: los 4 deslizadores no muestran los valores del juego (${JSON.stringify(P.desl)} / ${P.reales})`);
    if (P.instr.length < 4) f.push(`tacticas: faltan instrucciones (${P.instr.join(' | ')})`);
    if (P.botones.join('|') !== 'Alinear mejor once|Guardar táctica') f.push(`tacticas: los botones del plan de juego son ${P.botones.join(' | ')}`);
    if (!ctx.vertical && (P.botonesAbajo < 0 || P.botonesAbajo > 20)) f.push(`tacticas: en horizontal los botones no quedan al pie del plan de juego (${P.botonesAbajo} px)`);

    /* clics de verdad: cada control llama a lo de siempre (y se deja todo como estaba) */
    const antes = await page.evaluate(ESTADO), clic = async (sel, n = 0) => { const l = page.locator(sel).nth(n); await l.scrollIntoViewIfNeeded(); await l.click({ timeout: 3000 }); await ctx.esperar(150) };
    try {
      const e0 = await page.evaluate(() => career.style);
      await clic('#enTa .en-car button', 1); const e1 = await page.evaluate(() => [career.style, document.querySelector('#enTa .en-car b').textContent]);
      await clic('#enTa .en-car button', 0); const e2 = await page.evaluate(() => career.style);
      if (e1[0] === e0 || e1[1].toLowerCase() !== e1[0].toLowerCase() || e2 !== e0) f.push(`tacticas: las flechas del estilo no lo cambian (${e0} → ${e1} → ${e2})`);
      const i = await page.evaluate(() => [...document.querySelectorAll('#enTa .en-sg button')].findIndex(b => !b.classList.contains('en-on')));
      await clic('#enTa .en-sg button', i); const mm = await page.evaluate(i => [career.mentality, document.querySelectorAll('#enTa .en-sg button')[i].classList.contains('en-on')], i);
      if (!mm[1]) f.push('tacticas: tocar una opción de mentalidad no la elige');
      await clic('#enTa .en-chips button', 0); const ins = await page.evaluate(() => [document.querySelector('#enTa .en-chips button').classList.contains('en-on'), JSON.stringify([career.pressing, career.rhythm, career.width, career.depth])]);
      await clic('#enTa .en-chips button', 0); const ins2 = await page.evaluate(() => document.querySelector('#enTa .en-chips button').classList.contains('en-on'));
      if (ins[0] === ins2) f.push('tacticas: tocar una instrucción no la prende ni la apaga');
      const sl = page.locator('#enTa .en-sl input').first(); await sl.scrollIntoViewIfNeeded(); await sl.fill('83'); await ctx.esperar(150);
      const sv = await page.evaluate(() => [career.pressing, document.querySelector('#enTa .en-sl b').textContent]);
      if (+sv[0] !== 83 || sv[1] !== '83') f.push(`tacticas: el deslizador de Presión no guarda el valor (${sv})`);
      await clic('#enTa .en-cards .en-card', 0); const s1 = await page.evaluate(() => [selectedSpot, document.querySelectorAll('#enTa .en-card.en-on').length]);
      await clic('#enTa .en-cards .en-card', 0); const s2 = await page.evaluate(() => [selectedSpot, document.querySelectorAll('#enTa .en-card.en-on').length]);
      if (s1[0] !== 0 || s1[1] !== 1 || s2[0] !== null || s2[1] !== 0) f.push(`tacticas: tocar una carta no la elige / no la suelta (${s1} → ${s2})`);
      await clic('#enTa .en-acts2 .en-btn.en-y'); const av = await page.evaluate(() => [...document.querySelectorAll('.toast,#toast,.x-toast,.en-aviso,[class*=toast]')].some(e => /aplicad/i.test(e.textContent)));
      if (!av) ctx.avisar('tacticas: no vi el aviso «Cambios aplicados» después de Guardar táctica');
    } catch (e) { f.push('tacticas: no se pudo usar un control (' + String(e.message || e).split('\n')[0].slice(0, 100) + ')') }
    await page.evaluate(a => { const o = JSON.parse(a), c = career; Object.assign(c, { style: o.s, mentality: o.m, width: o.w, depth: o.d, pressing: o.p, rhythm: o.r, formation: o.f, line: o.line, tempo: o.tempo }); try { if (selectedSpot !== null) selectedSpot = null } catch (e) { } MC12.tac(); window.scrollTo(0, 0) }, antes);
    await ctx.esperar(200);
    if (await page.evaluate(ESTADO) !== antes) f.push('tacticas: la ficha no pudo dejar la táctica como estaba');
    return f;
  }
};
