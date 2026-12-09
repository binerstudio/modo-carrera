/* 6. Alineaciones — diseno/objetivo/alineaciones-h.jpg, alineaciones-v.jpg (la otra vista de la previa) */
import { abrirPrevia } from './_ayudas.mjs';
export default {
  nombre: 'alineaciones', necesita: 'carrera', sinBarras: true, fondo: 'previa',
  async pasos(page, ctx) { await abrirPrevia(page); await page.evaluate(() => FXP.vista('ali')); await ctx.esperar(300) },
  async salir(page) { await page.evaluate(() => { try { FXP.vista('previa') } catch (e) { } }) },
  bloques: ['#fxPrev .alis .col', '#fxPrev .alis .col .r'],
  async revisar(page) {
    const f = [], A = await page.evaluate(() => [...document.querySelectorAll('#fxPrev .alis .col')].map(c => ({ filas: c.querySelectorAll('.r').length, escudo: !!c.querySelector('.ch .badge-wrap,.ch img,.ch svg'), colores: new Set([...c.querySelectorAll('.ps')].map(p => getComputedStyle(p).color)).size })));
    if (A.length !== 2) return [`alineaciones: hay ${A.length} paneles de titulares (van 2)`];
    if (!A.every(c => c.filas === 11 && c.escudo)) f.push(`alineaciones: cada panel lleva escudo y 11 titulares (${JSON.stringify(A)})`);
    if (!A.every(c => c.colores >= 3)) f.push('alineaciones: la posición no va en color por línea (arquero, defensa, medio, ataque)');
    return f;
  }
};
