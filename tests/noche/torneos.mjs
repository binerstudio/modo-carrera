/* 15. Torneos — diseno/objetivo/torneos-h.jpg, torneos-v.jpg (con dos torneos de ejemplo: Copa de Verano y Liga de Amigos) */
import { torneosDeEjemplo } from './_ayudas.mjs';
export default {
  nombre: 'torneos', necesita: 'nada',
  async pasos(page, ctx) { ctx.memo.torneos = await torneosDeEjemplo(page); await page.evaluate(() => { go('home'); MCTorneos.abrir() }); await ctx.esperar(350) },
  async salir(page) { await page.evaluate(() => { try { MCTorneos.cerrar() } catch (e) { const el = document.getElementById('mcTor'); if (el) el.remove() } }) },
  bloques: ['#mcTor .tcard'],
  async revisar(page, ctx) {
    const f = [], T = await page.evaluate(() => { const el = document.getElementById('mcTor'), ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility(); return { abierto: ve(el), tarjetas: el ? [...el.querySelectorAll('.tcard')].filter(ve).length : 0, crear: ve(el && el.querySelector('button.crear')), texto: el ? el.innerText : '' } });
    if (ctx.memo.torneos && ctx.memo.torneos.error) f.push('torneos: no se pudieron crear los torneos de ejemplo: ' + ctx.memo.torneos.error);
    if (!T.abierto) f.push('torneos: no se abrió #mcTor');
    if (T.tarjetas < 2) f.push(`torneos: se ven ${T.tarjetas} tarjetas de «Mis torneos» (van 2)`);
    if (!T.crear) f.push('torneos: no se ve el botón Crear torneo');
    if (!/Copa de Verano/i.test(T.texto) || !/Liga de Amigos/i.test(T.texto)) f.push('torneos: no aparecen los dos torneos de ejemplo');
    return f;
  }
};
