/* 19. Final del partido — diseno/objetivo/final-h.jpg, final-v.jpg
   El final de un partido simulado, antes de tocar Continuar. La objetivo es una VICTORIA: se juega (simulado) el
   próximo partido de la carrera y, si no sale el resultado pedido (--final=victoria|derrota|empate), el siguiente,
   hasta 14 partidos (si ni así sale, se avisa: no es una falla). No se toca el motor. El fondo esperado sale del resultado real (ctx.memo.final). */
import { cerrarCapas } from './_ayudas.mjs';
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
  bloques: [],
  async revisar(page, ctx) {
    const f = [], R = ctx.memo.final || {}; if (R.error) return ['final: ' + R.error];
    const F = await page.evaluate(() => { const p = document.querySelector('#match.active'); return { partido: !!p, texto: p ? p.innerText : '', continuar: p ? [...p.querySelectorAll('button,a')].filter(b => b.getBoundingClientRect().width && /mcMainAction|finishMatch/.test(b.getAttribute('onclick') || '')).length : 0, previa: !!document.getElementById('fxPrev') } });
    /* el resultado es del motor: si no salió el pedido no es una falla de diseño, se avisa (el fondo esperado sigue al resultado real) */
    if (R.resultado !== (ctx.final || 'victoria')) ctx.avisar(`no salió el resultado pedido (${ctx.final || 'victoria'}) en ${R.partidos} partidos: quedó ${R.resultado} ${R.h}-${R.a}`);
    if (!F.partido || F.previa) f.push('final: no quedó a la vista el final del partido (#match)');
    const [gl, gv] = R.visitante ? [R.a, R.h] : [R.h, R.a];
    if (!new RegExp(`(^|[^\\d])${gl}\\s*[-–—:]\\s*${gv}([^\\d]|$)`).test(F.texto)) f.push(`final: no se lee el resultado ${gl}-${gv}`);
    if (!F.continuar) f.push('final: no hay botón para continuar');
    return f;
  }
};
