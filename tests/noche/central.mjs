/* 2. Central — diseno/objetivo/central-h.jpg, central-v.jpg
   #fxHub (js/fifa/central.js): correo, AVANZAR + «Para seguir de cerca», red de fichajes / noticias / tabla y los 4 accesos.
   En vertical (GUIA.md): AVANZAR, correo, 2 noticias, tabla de 4 filas y accesos 2x2; «Para seguir de cerca» y la red de
   fichajes no van. */
const H = '#fxHub.en-s-central';
export default {
  nombre: 'central', necesita: 'carrera',
  async pasos(page, ctx) { await page.evaluate(() => go('dashboard')); await ctx.esperar(350) },
  async salir() { },
  /* los bloques que se ven en todos los tamaños (su alto no se achica en 390x664 ni en 375x550) */
  bloques: [`${H} .en-av`, `${H} .en-days`, `${H} .en-mail`, `${H} .en-cnw`, `${H} .en-ctb`, `${H} .en-c3`, `${H} .en-c3 .en-tile`],
  async revisar(page, ctx) {
    const f = [], C = await page.evaluate(() => {
      const h = document.getElementById('fxHub'); if (!h) return null;
      const ve = e => !!e && e.getBoundingClientRect().height > 0 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
      const q = s => h.querySelector(s), qa = s => [...h.querySelectorAll(s)].filter(ve), R = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, b: r.bottom, r: r.right } };
      const cs = (e, p) => e ? getComputedStyle(e)[p] : '';
      const av = q('.en-av'), mail = q('.en-mail'), dias = qa('.en-av .en-day'), on = qa('.en-av .en-day.en-on'), tiles = qa('.en-c3 .en-tile');
      const orden = ['.en-av', '.en-mail', '.en-cnw', '.en-ctb', '.en-c3'].map(s => q(s)).map(e => ve(e) ? R(e).y : -1);
      return {
        raiz: h.className, tema: h.getAttribute('data-tema'),
        mail: ve(mail) && /LEER/.test(mail.textContent) && /Bandeja de entrada/i.test(mail.textContent), leer: cs(q('.en-leer'), 'color'),
        avanzar: ve(av) && /Avanzar/i.test(av.textContent), avFondo: cs(av, 'backgroundImage'), avRecorte: cs(av, 'clipPath'), mes: (q('.en-av .en-h small') || {}).textContent || '',
        dias: dias.length, on: on.length, onPrimero: !!dias[0] && dias[0].classList.contains('en-on'), onFondo: cs(on[0], 'backgroundColor'),
        /* AVANZAR por dentro: de dónde a dónde van el renglón del título, el mes y la fila de días (lo que se estira dentro del botón).
           R(av).w / av.offsetWidth es la escala de la pantalla: 1, salvo con el celular acostado (FX.encajar) */
        geo: av && q('.en-av .en-h') && q('.en-av .en-h small') && q('.en-days') && dias.length ? { x0: R(av).x + parseFloat(cs(av, 'paddingLeft')) * (R(av).w / av.offsetWidth), x1: R(av).r - parseFloat(cs(av, 'paddingRight')) * (R(av).w / av.offsetWidth), h0: R(q('.en-av .en-h')).x, h1: R(q('.en-av .en-h')).r, mes1: R(q('.en-av .en-h small')).r, d0: R(dias[0]).x, d1: R(dias[dias.length - 1]).r } : null,
        diasConIcono: dias.filter(d => d.querySelector('.en-ev svg')).length, nombres: dias.filter(d => ve(d.querySelector('.en-ev span'))).length,
        partido: dias.map(d => (d.querySelector('.en-ev span') || {}).textContent || '').filter(t => /^vs /.test(t)).length,
        seguir: ve(q('.en-c1 .en-seg')), seguirV: ve(q('.en-segv')), seguirFoto: cs(q('.en-c1 .en-seg .en-ph'), 'backgroundImage'),
        red: ve(q('.en-fx')), redFoto: cs(q('.en-fx .en-ph'), 'backgroundImage'), mapa: h.querySelectorAll('svg.mapa, .mapa').length,
        noticias: qa('.en-nw button').length, tabla: qa('.en-tb tr').length - 1, yo: qa('.en-tb tr.en-yo').length, yoFondo: cs(q('.en-tb tr.en-yo td'), 'backgroundColor'),
        tiles: tiles.length, tilesFoto: tiles.filter(t => /assets\/ui\/(tacticas|calendario|finanzas|academia)/.test(cs(t.querySelector('.en-ph'), 'backgroundImage'))).length,
        cols: new Set(tiles.map(t => Math.round(R(t).x))).size, orden, mas: h.querySelectorAll('.en-chip.en-plus em, .en-plus em').length,
        nav: [...document.querySelectorAll('nav.nav [data-go]')].filter(ve).map(b => (b.dataset.fx || b.textContent).trim().toUpperCase())
      };
    });
    if (!C) return ['central: no está #fxHub'];
    if (!/\ben-r\b/.test(C.raiz) || !/\ben-main\b/.test(C.raiz) || C.tema !== 'fijo') f.push(`central: la raíz no es en-r en-main con data-tema="fijo" (${C.raiz})`);
    if (C.nav.join() !== 'CENTRAL,PLANTEL,FICHAJES,OFICINA,TEMPORADA') f.push(`central: las secciones de la carrera son ${C.nav.join() || '(ninguna)'}`);
    if (!C.mail) f.push('central: falta la barra del último correo con LEER');
    if (C.leer !== 'rgb(242, 194, 48)') f.push(`central: LEER no va en amarillo (${C.leer})`);
    if (!C.avanzar || C.dias !== 5) f.push(`central: AVANZAR con el mes y 5 días (hay ${C.dias})`);
    if (!/gradient\(rgb\(246, 204, 69\)/.test(C.avFondo)) f.push(`central: AVANZAR no va en amarillo (${C.avFondo})`);
    if (!/^[A-ZÉ]{3} \d{4}$/.test(C.mes)) f.push(`central: AVANZAR sin el mes («${C.mes}»)`);
    /* en un navegador con `align-items:flex-start` propio en los botones (Chromium 130, el del CI) el renglón y los días quedaban del
       ancho de su texto: el mes pegado al título y los días sin llenar el bloque. Lo iguala `:where(button)` de css/fifa.css */
    { const G = C.geo, cerca = (a, b) => Math.abs(a - b) <= 1.5;
      if (!G || !cerca(G.h0, G.x0) || !cerca(G.h1, G.x1) || !cerca(G.mes1, G.x1) || !cerca(G.d0, G.x0) || !cerca(G.d1, G.x1)) f.push(`central: en AVANZAR el título y el mes van a los dos extremos y los 5 días llenan el ancho (bloque de ${G && Math.round(G.x0)} a ${G && Math.round(G.x1)}, renglón de ${G && Math.round(G.h0)} a ${G && Math.round(G.h1)}, el mes termina en ${G && Math.round(G.mes1)}, días de ${G && Math.round(G.d0)} a ${G && Math.round(G.d1)})`) }
    if (C.on !== 1 || !C.onPrimero || C.onFondo !== 'rgb(22, 19, 10)') f.push(`central: el día actual (el primero) no va en oscuro (${C.on} marcados, fondo ${C.onFondo})`);
    if (C.diasConIcono !== 5) f.push(`central: cada día lleva su ícono (${C.diasConIcono} de 5)`);
    if (ctx.vertical ? C.nombres !== 0 : C.nombres < 1) f.push(`central: nombre del evento de cada día (${C.nombres} a la vista; en vertical no van)`);
    if (C.mapa) f.push('central: el mapa de puntos de la 13.0 sigue');
    if (C.mas) f.push('central: el «+» amarillo de la caja no va');
    if (ctx.vertical) {
      if (C.noticias !== 2) f.push(`central: en vertical van 2 noticias (hay ${C.noticias})`);
      if (C.tabla !== 4 || C.yo !== 1) f.push(`central: en vertical la tabla lleva 4 filas con el equipo adentro (${C.tabla} filas, ${C.yo} del equipo)`);
      if (C.tiles !== 4 || C.cols !== 2) f.push(`central: en vertical los 4 accesos van en 2x2 (${C.tiles} en ${C.cols} columnas)`);
      if (C.seguir || C.red) f.push('central: en vertical «Para seguir de cerca» (el grande) y la red de fichajes no van');
      if (C.seguirV) f.push('central: en vertical no va ninguna franja de «Para seguir de cerca» (GUIA.md, 2. Central)');
      if (!C.orden.every((y, i) => y >= 0 && (!i || y > C.orden[i - 1]))) f.push(`central: en vertical el orden es AVANZAR, correo, noticias, tabla, accesos (${C.orden.map(Math.round).join()})`);
      /* el brillo de AVANZAR no sube sobre la barra de arriba: en la objetivo el bloque corta justo en su borde superior */
      if (!/^inset\(0px/.test(C.avRecorte)) f.push(`central: en vertical el brillo de AVANZAR sube sobre la barra de arriba (clip-path: ${C.avRecorte})`);
    } else {
      if (C.noticias !== 3) f.push(`central: van 3 noticias (hay ${C.noticias})`);
      if (C.tabla !== 6 || C.yo !== 1) f.push(`central: la tabla lleva 6 filas alrededor del equipo (${C.tabla} filas, ${C.yo} del equipo)`);
      if (C.tiles !== 4 || C.cols !== 4) f.push(`central: los 4 accesos van en una fila (${C.tiles} en ${C.cols} columnas)`);
      if (!C.seguir || !/assets\/ui\/jugador-silueta-v|blob:/.test(C.seguirFoto)) f.push(`central: falta «Para seguir de cerca» con la foto del jugador (${C.seguirFoto})`);
      if (!C.red || !/assets\/ui\/fichajes/.test(C.redFoto)) f.push(`central: falta la red de fichajes con su foto (${C.redFoto})`);
      if (!(C.orden[1] < C.orden[0] && C.orden[0] < C.orden[2] && C.orden[2] === C.orden[3] && C.orden[3] < C.orden[4])) f.push(`central: el orden es correo, AVANZAR, fichajes / noticias / tabla, accesos (${C.orden.map(Math.round).join()})`);
    }
    if (C.yoFondo !== 'rgba(242, 194, 48, 0.16)') f.push(`central: la fila del equipo no va con fondo amarillo al 16 % (${C.yoFondo})`);
    if (C.tilesFoto !== 4) f.push(`central: los accesos llevan su foto (${C.tilesFoto} de 4)`);
    /* la lógica no cambia: las pestañas navegan */
    const navega = await page.evaluate(async () => { const r = {}; for (const [id, k] of [['squad', 'PLANTEL'], ['market', 'FICHAJES'], ['board', 'OFICINA'], ['dashboard', 'CENTRAL']]) { const b = document.querySelector(`nav.nav [data-go="${id}"]`); if (b) b.click(); await new Promise(x => setTimeout(x, 200)); r[k] = !!b && (document.body.dataset.page === id || document.getElementById(id).classList.contains('active')) } return r });
    const mal = Object.keys(navega).filter(k => !navega[k]); if (mal.length) f.push(`central: las pestañas no navegan (${mal.join(', ')})`);
    /* la lógica no cambia: cada control de la central lleva adonde llevaba (clic real, uno por uno) */
    const ir = async (sel, llego, que) => {
      await page.evaluate(() => { try { closeModal() } catch (e) { } go('dashboard'); scrollTo(0, 0) }); await ctx.esperar(150);
      const loc = page.locator(sel).first(); let err = '';
      try { await loc.scrollIntoViewIfNeeded({ timeout: 2000 }); await loc.click({ timeout: 2500 }) } catch (e) { err = String(e.message).split('\n')[0].slice(0, 90) }
      await ctx.esperar(350);
      const ok = !err && await page.evaluate(llego);
      if (!ok) f.push(`central: ${que} no anda (${err || await page.evaluate(() => 'quedó en ' + document.body.dataset.page)})`);
    };
    const pag = id => new Function(`return !!document.querySelector('#${id}.active')`);
    await ir(`${H} .en-mail`, pag('news'), 'la barra del correo (LEER → noticias)');
    await ir(`${H} .en-nw button`, pag('news'), 'una noticia (→ noticias)');
    await ir(`${H} .en-ctb`, pag('league'), 'la tabla (→ temporada)');
    await ir(`${H} .en-c3 .en-tile >> nth=0`, pag('tactics'), 'el acceso Tácticas');
    await ir(`${H} .en-c3 .en-tile >> nth=1`, pag('league'), 'el acceso Calendario');
    await ir(`${H} .en-c3 .en-tile >> nth=2`, pag('board'), 'el acceso Finanzas');
    await ir(`${H} .en-c3 .en-tile >> nth=3`, pag('advanced'), 'el acceso Academia');
    if (!ctx.vertical) await ir(`${H} .en-c1 .en-seg`, () => { const m = document.getElementById('modal'), a = !!m && m.classList.contains('open') && /FICHA DEL JUGADOR/i.test(m.textContent); try { closeModal() } catch (e) { } return a || !!document.querySelector('#market.active') }, '«Para seguir de cerca» (ficha del jugador)');
    if (!ctx.vertical) await ir(`${H} .en-fx`, pag('market'), 'la red de fichajes (→ fichajes)');
    /* la lógica no cambia: AVANZAR lleva al partido */
    await page.evaluate(() => { try { closeModal() } catch (e) { } go('dashboard'); scrollTo(0, 0) }); await ctx.esperar(150);
    let errAv = ''; try { await page.locator(`${H} .en-av`).click({ timeout: 2500 }) } catch (e) { errAv = String(e.message).split('\n')[0].slice(0, 90) }
    await ctx.esperar(350);
    const av = await page.evaluate(() => { const r = { pagina: document.body.dataset.page, partido: !!document.querySelector('#match.active'), fase: typeof match !== 'undefined' && match ? match.phase : '' }; go('dashboard'); return r });
    if (errAv || !av.partido || av.fase !== 'pre') f.push(`central: AVANZAR no lleva al partido (${errAv || JSON.stringify(av)})`);
    await ctx.esperar(200);
    return f;
  }
};
