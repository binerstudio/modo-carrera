/* 8. Fichajes · Mercado — diseno/objetivo/fichajes-h.jpg, fichajes-v.jpg */
export default {
  nombre: 'fichajes', necesita: 'carrera',
  async pasos(page, ctx) { await page.evaluate(() => { go('market'); try { MC12.k2Tab('buy') } catch (e) { } }); await ctx.esperar(350) },
  async salir() { },
  bloques: ['#market [onclick*="nego("]'],
  async revisar(page) {
    const f = [], K = await page.evaluate(() => { const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility(); return { pagina: (document.querySelector('.page.active') || {}).id, fichar: [...document.querySelectorAll('#market [onclick*="nego("]')].filter(ve).length, buscador: [...document.querySelectorAll('#market input')].filter(ve).length } });
    if (K.pagina !== 'market') f.push(`fichajes: la pantalla activa es ${K.pagina}`);
    if (K.fichar < 5) f.push(`fichajes: la lista muestra ${K.fichar} jugadores para fichar`);
    if (!K.buscador) f.push('fichajes: no se ve el buscador');
    return f;
  }
};
