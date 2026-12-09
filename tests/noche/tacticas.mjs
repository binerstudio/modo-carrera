/* 7. Tácticas — diseno/objetivo/tacticas-h.jpg, tacticas-v.jpg */
export default {
  nombre: 'tacticas', necesita: 'carrera',
  async pasos(page, ctx) { await page.evaluate(() => go('tactics')); await ctx.esperar(350) },
  async salir() { },
  bloques: ['#m12T .tk'],
  async revisar(page) {
    const f = [], T = await page.evaluate(() => { const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility(); return { pagina: (document.querySelector('.page.active') || {}).id, cancha: ve(document.querySelector('#m12T .tk')), dibujo: !!document.querySelector('#m12T .tk svg') } });
    if (T.pagina !== 'tactics') f.push(`tacticas: la pantalla activa es ${T.pagina}`);
    if (!T.cancha || !T.dibujo) f.push('tacticas: no se ve la cancha (#m12T .tk)');
    return f;
  }
};
