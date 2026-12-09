/* 18. Menú del partido — diseno/objetivo/menu-h.jpg, menu-v.jpg (el que abre ¡A JUGAR! en la previa) */
import { abrirPrevia } from './_ayudas.mjs';
export default {
  nombre: 'menu', necesita: 'carrera', sinBarras: true, fondo: 'previa',
  async pasos(page, ctx) {
    await abrirPrevia(page);
    await page.evaluate(() => { const b = document.querySelector('#fxPrev .bts .cb.jug'); if (b) b.click(); else FXP.jugar() });
    await page.waitForSelector('#sheet .vp', { timeout: 4000 }).catch(() => { }); await ctx.esperar(300);
  },
  async salir(page) { await page.evaluate(() => { try { closeModal() } catch (e) { } }) },
  bloques: ['#sheet .vp-op', '#sheet #vpJugar'],
  async revisar(page) {
    const f = [], M = await page.evaluate(() => { const v = document.querySelector('#sheet .vp'); if (!v) return null; const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility();
      return { seVe: ve(v), opciones: [...v.querySelectorAll('.vp-op')].map(o => o.dataset.m), elegida: (v.querySelector('.vp-op.on') || { dataset: {} }).dataset.m || '', rango: ve(v.querySelector('#vpRango')), jugar: ve(v.querySelector('#vpJugar')), cancelar: ve(v.querySelector('#vpCancelar')), fase: typeof match !== 'undefined' && match ? match.phase : '' } });
    if (!M || !M.seVe) return ['menu: no se abrió el menú del partido (#sheet .vp)'];
    if (!M.opciones.includes('completo') || !M.opciones.includes('simular')) f.push(`menu: las opciones son ${M.opciones.join(', ')}`);
    if (!M.elegida) f.push('menu: ninguna opción queda elegida');
    if (M.elegida === 'completo' && !M.rango) f.push('menu: Partido completo no muestra el deslizador de duración');
    if (!M.jugar || !M.cancelar) f.push('menu: faltan Cancelar o Jugar');
    if (M.fase !== 'pre') f.push(`menu: el partido ya no está en la previa (${M.fase})`);
    return f;
  }
};
