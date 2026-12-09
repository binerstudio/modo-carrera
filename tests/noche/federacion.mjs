/* 17. Federación — diseno/objetivo/federacion-h.jpg, federacion-v.jpg
   La pantalla del editor que muestra el objetivo: «Ascensos y descensos» entre el nivel 1 y el 2 (como tests/ascensos.mjs). */
import { federacionDeEjemplo } from './_ayudas.mjs';
export default {
  nombre: 'federacion', necesita: 'nada',
  async pasos(page, ctx) {
    ctx.memo.federacion = await federacionDeEjemplo(page);
    await page.evaluate(() => { go('home'); MCFedUI.abrir(); MCFedUI._V.ed = {}; MCFedUI._V.lv = 1; MCFedUI.ir('fr'); const el = document.getElementById('mcFed'); if (el) el.scrollTop = 0 }); await ctx.esperar(350);
  },
  async salir(page) { await page.evaluate(() => { try { MCFedUI.cerrar() } catch (e) { } }) },
  bloques: ['#mcFed .fdCampo'],
  async revisar(page, ctx) {
    const f = [], F = await page.evaluate(() => { const el = document.getElementById('mcFed'); if (!el) return null; const campos = [...el.querySelectorAll('.fdCampo')].map(c => ((c.querySelector('.et b') || {}).textContent || '').trim());
      return { vista: window.MCFedUI && MCFedUI.vista ? MCFedUI.vista() : '', campos, resumen: (el.querySelector('[data-resumen]') || {}).textContent || '', guardar: !!el.querySelector('[data-pri]'), masMenos: el.querySelectorAll('button[aria-label="Más"],button[aria-label="Menos"]').length } });
    if (ctx.memo.federacion && ctx.memo.federacion.error) f.push('federacion: no se pudo crear la federación de ejemplo: ' + ctx.memo.federacion.error);
    if (!F) return f.concat('federacion: no se abrió #mcFed');
    const a = F.campos.findIndex(c => c.startsWith('Ascensos directos')), d = F.campos.findIndex(c => c.startsWith('Descensos'));
    if (a < 0 || d < 0 || a > d) f.push(`federacion: «Ascensos directos» no está arriba de «Descensos» (${F.campos.join(', ')})`);
    if (!/^Suben: .* \| Bajan: /.test(F.resumen)) f.push(`federacion: el resumen dice «${F.resumen}»`);
    if (!F.guardar || F.masMenos < 4) f.push('federacion: faltan Guardar o los − / + de las opciones');
    return f;
  }
};
