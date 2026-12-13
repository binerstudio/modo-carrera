/* 19. Final del partido — diseno/objetivo/final-h.jpg, final-v.jpg
   El final de un partido simulado, antes de tocar Continuar. La objetivo es una VICTORIA: se juega (simulado) el
   próximo partido de la carrera y, si no sale el resultado pedido (--final=victoria|derrota|empate), el siguiente,
   hasta 14 partidos (si ni así sale, se avisa: no es una falla). No se toca el motor. El fondo esperado sale del resultado real (ctx.memo.final).
   Dibujo: #fxFin.en-r.en-main.en-s-final (js/fifa/partido.js). Clics reales: pestañas del celular, Ver resumen y su vuelta;
   Continuar se cuenta (llama a mcMainAction) sin avanzar la carrera. */
import { cerrarCapas } from './_ayudas.mjs';
const P = '#fxFin.en-s-final';
export default {
  nombre: 'final', necesita: 'carrera', sinBarras: true,
  fondo: ctx => { const r = ctx.memo.final && ctx.memo.final.resultado; return r === 'victoria' || r === 'derrota' ? r : 'general' },
  async pasos(page, ctx) {
    const jugar = () => page.evaluate(() => { try { closeModal() } catch (e) { } if (typeof match !== 'undefined' && match) match.finished = true; openMatch(); if (!match) return { error: 'no hay partido para jugar' }; mcSimEnd();
      /* match.h = goles del club del usuario, match.a = goles del rival; de visitante (venue 'a') el tablero los muestra al revés */
      return { resultado: match.h > match.a ? 'victoria' : match.h < match.a ? 'derrota' : 'empate', h: match.h, a: match.a, visitante: match.venue === 'a', rival: match.away } });
    let r, n = 0; const intentos = []; do { r = await jugar(); n++; intentos.push(r.error || `${r.h}-${r.a} ${r.visitante ? 'en lo de' : 'contra'} ${r.rival}`) } while (!r.error && r.resultado !== (ctx.final || 'victoria') && n < 14);
    ctx.memo.final = { ...r, partidos: n, intentos };
    await cerrarCapas(page);
    await page.evaluate(() => { go('match'); try { if (window.MC12 && MC12.mTab) MC12.mTab('stats'); else renderMatch() } catch (e) { } });
    await ctx.esperar(400);
  },
  /* vuelve a la central (el partido simulado ya quedó cerrado; Continuar solo sale de la pantalla) */
  async salir(page) { await page.evaluate(() => { try { if (match && !match.done) { match.finished = true; finishMatch() } } catch (e) { } try { closeModal() } catch (e) { } go('dashboard') }) },
  /* lo que se ve en vertical con la pestaña Resumen (su alto no se achica en 390x664 ni en 375x550) */
  bloques: [`${P} .en-fin>.en-kick`, `${P} .en-fin h1`, `${P} .en-sco`, `${P} .en-ftab`, `${P} .en-mvp`, `${P} .en-fbt .en-y`],
  async revisar(page, ctx) {
    const f = [], R = ctx.memo.final || {}; if (R.error) return ['final: ' + R.error];
    const F = await page.evaluate(() => { const p = document.querySelector('#match.active'); return { partido: !!p, texto: p ? p.innerText : '', continuar: p ? [...p.querySelectorAll('button,a')].filter(b => b.getBoundingClientRect().width && /mcMainAction|finishMatch/.test(b.getAttribute('onclick') || '')).length : 0, previa: !!document.getElementById('fxPrev') } });
    /* el resultado es del motor: si no salió el pedido no es una falla de diseño, se avisa (el fondo esperado sigue al resultado real) */
    if (R.resultado !== (ctx.final || 'victoria')) ctx.avisar(`no salió el resultado pedido (${ctx.final || 'victoria'}) en ${R.partidos} partidos: quedó ${R.resultado} ${R.h}-${R.a}`);
    if (!F.partido || F.previa) f.push('final: no quedó a la vista el final del partido (#match)');
    const [gl, gv] = R.visitante ? [R.a, R.h] : [R.h, R.a];
    if (!new RegExp(`(^|[^\\d])${gl}\\s*[-–—:]\\s*${gv}([^\\d]|$)`).test(F.texto)) f.push(`final: no se lee el resultado ${gl}-${gv}`);
    if (!F.continuar) f.push('final: no hay botón para continuar');

    /* el dibujo nuevo (js/fifa/partido.js): raíz, título del color del resultado, escudos, un gol por etiqueta, paneles */
    const V = await page.evaluate(() => {
      const p = document.getElementById('fxFin'); if (!p) return null;
      const ve = e => !!e && e.getBoundingClientRect().height > 0 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }), q = s => p.querySelector(s);
      const fb = q('.en-fbt');
      return { raiz: p.className, tema: p.getAttribute('data-tema'), h1: (q('.en-fin h1') || {}).textContent || '', h1c: q('.en-fin h1') ? getComputedStyle(q('.en-fin h1')).color : '',
        escudos: [...p.querySelectorAll('.en-sco img')].filter(ve).map(i => Math.round(i.getBoundingClientRect().width)), z: document.documentElement.classList.contains('en-acostado') ? +getComputedStyle(document.documentElement).getPropertyValue('--en-z') || 1 : 1,
        goles: p.querySelectorAll('.en-gls span').length, golesRelato: (match.events || []).filter(e => e && e.gol).length,
        est: ve(q('.en-fst')), filas: [...p.querySelectorAll('.en-fst .en-stt small')].map(x => x.textContent), mvp: ve(q('.en-mvp')), nota: (q('.en-mvp .en-dia b') || {}).textContent || '', pts: ve(q('.en-fpt')),
        tabs: [...p.querySelectorAll('.en-ftab button')].filter(ve).map(b => b.textContent.trim() + (b.classList.contains('en-on') ? '*' : '')),
        fbt: fb ? [...fb.querySelectorAll('button')].filter(ve).map(b => b.textContent.trim().toUpperCase()) : [], fija: fb ? getComputedStyle(fb).position : '', fbB: fb ? Math.round(fb.getBoundingClientRect().bottom) : 0,
        header: ve(document.querySelector('body>header')), nav: ve(document.querySelector('nav.nav')), vieja: ve(document.getElementById('m12M')),
        mejor: (() => { const r = match.ratings || {}, t = [].concat(r.o || [], r.r || []); return t.length ? Math.max(...t.map(x => +x.rating || 0)).toFixed(1) : '' })() };
    });
    if (!V) return [...f, 'final: no se dibujó el final nuevo (#fxFin)'];
    if (!/\ben-r\b/.test(V.raiz) || !/\ben-s-final\b/.test(V.raiz) || V.tema !== 'fijo') f.push(`final: la raíz no es en-r en-main en-s-final con data-tema="fijo" (${V.raiz})`);
    const col = { victoria: 'rgb(242, 194, 48)', empate: 'rgb(245, 245, 240)', derrota: 'rgb(229, 72, 77)' }[R.resultado];
    if (V.h1.trim().toLowerCase() !== R.resultado || (col && V.h1c !== col)) f.push(`final: el título es «${V.h1}» ${V.h1c} (va ${R.resultado} en ${col})`);
    if (V.escudos.length !== 2 || !V.escudos.every(w => Math.abs(w - (ctx.vertical ? 72 : 96) * V.z) <= 1)) f.push(`final: los 2 escudos miden ${V.escudos.join(', ')}`);
    if (V.goles !== V.golesRelato) f.push(`final: ${V.goles} etiquetas de gol para ${V.golesRelato} goles del relato`);
    if (!V.mvp || V.nota !== V.mejor) f.push(`final: la figura del partido no se ve o su nota (${V.nota}) no es la mejor de match.ratings (${V.mejor})`);
    if (V.header || V.nav || V.vieja) f.push('final: sin barra superior ni pestañas (y sin la página vieja del partido)');
    if (V.fbt.join() !== 'VER RESUMEN,CONTINUAR') f.push(`final: los botones de abajo son ${V.fbt.join(', ')}`);
    if (ctx.vertical) {
      if (V.tabs.join() !== 'Resumen*,Estadísticas,Puntajes') f.push(`final: las pestañas del celular son ${V.tabs.join() || '(ninguna)'}`);
      if (V.est || V.pts) f.push('final: en Resumen se ven las estadísticas o los puntajes');
      if (V.fija !== 'fixed' || Math.abs(V.fbB - ctx.alto) > 1) f.push(`final: en vertical los botones van fijos abajo (${V.fija} ${V.fbB})`);
    } else {
      if (V.tabs.length) f.push('final: en horizontal no van las pestañas Resumen / Estadísticas / Puntajes');
      if (!V.est || V.filas.length !== 5) f.push(`final: el panel de estadísticas lleva ${V.filas.length} filas`);
    }

    /* los controles, con clics reales */
    const clic = async s => { await page.click(s, { timeout: 3000 }); await ctx.esperar(300) };
    const ver = () => page.evaluate(() => { const p = document.getElementById('fxFin'), ve = e => !!e && e.getBoundingClientRect().height > 0 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
      return { fin: !!(p && p.classList.contains('en-s-final')), res: !!(p && p.classList.contains('en-finres')), vieja: ve(document.getElementById('m12M')), est: ve(p && p.querySelector('.en-fst')), filas: p ? p.querySelectorAll('.en-fst .en-stt').length : 0, mvp: ve(p && p.querySelector('.en-mvp')), pts: ve(p && p.querySelector('.en-fpt')), ptsFilas: p ? p.querySelectorAll('.en-fpt .en-lur').length : 0, on: p ? [...p.querySelectorAll('.en-ftab .en-on')].map(b => b.textContent).join() : '', fase: match ? match.phase : '', pagina: (document.querySelector('.page.active') || {}).id } });
    try {
      let r;
      if (ctx.vertical) {
        await clic('#fxFin .en-ftab button:nth-of-type(2)'); r = await ver(); if (!r.est || r.mvp || r.filas !== 5 || r.on !== 'Estadísticas') f.push(`final: la pestaña Estadísticas no muestra las 5 filas (${JSON.stringify(r)})`);
        await clic('#fxFin .en-ftab button:nth-of-type(3)'); r = await ver(); if (!r.pts || r.ptsFilas < 11 || r.on !== 'Puntajes') f.push(`final: la pestaña Puntajes no muestra los puntajes (${JSON.stringify(r)})`);
        await clic('#fxFin .en-ftab button:nth-of-type(1)'); r = await ver(); if (!r.mvp || r.est || r.on !== 'Resumen') f.push('final: la pestaña Resumen no vuelve a la figura');
      }
      await clic('#fxFin .en-fbt button:not(.en-y)'); r = await ver(); if (!r.res || !r.vieja) f.push(`final: Ver resumen no muestra el partido 13.0 (${JSON.stringify(r)})`);
      await clic('#fxFin.en-finres button'); r = await ver(); if (!r.fin || r.vieja) f.push(`final: la barra de Ver resumen no vuelve al final (${JSON.stringify(r)})`);
      /* Continuar llama a mcMainAction (la acción del juego: próxima fecha, final de temporada o volver del partido aparte); acá se cuenta
         la llamada sin avanzar, para no jugar fechas de más en la carrera de ejemplo */
      await page.evaluate(() => { window.__mcN = 0; window.__mcO = window.mcMainAction; window.mcMainAction = () => { window.__mcN++ } });
      await clic('#fxFin .en-fbt .en-y'); const n = await page.evaluate(() => { window.mcMainAction = window.__mcO; return window.__mcN });
      if (n !== 1) f.push(`final: Continuar no llama a mcMainAction (${n})`);
    } catch (e) { f.push('final: clic: ' + String(e.message).split('\n')[0].slice(0, 160)) }
    return f;
  }
};
