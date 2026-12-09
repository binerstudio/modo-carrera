/* 14. Nueva carrera — diseno/objetivo/nuevacarrera-h.jpg, nuevacarrera-v.jpg (Argentina, River Plate elegido) */
export default {
  nombre: 'nuevacarrera', necesita: 'nada', sinBarras: true,
  async pasos(page, ctx) { await page.evaluate(() => { go('newcareer'); try { MC12.ncC('Argentina'); MC12.ncK('River Plate', 'Argentina') } catch (e) { } }); await ctx.esperar(300) },
  async salir(page) { await page.evaluate(() => go('home')) },
  bloques: ['#m12NC .cgr > *'],
  async revisar(page) {
    const f = [], N = await page.evaluate(() => { const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility(); return { pagina: (document.querySelector('.page.active') || {}).id, base: ['country', 'clubChoice', 'manager', 'difficulty'].filter(id => !document.getElementById(id)), clubes: [...document.querySelectorAll('#m12NC .cgr > *')].filter(ve).length, buscador: ve(document.getElementById('m12ncq')), elegido: (document.querySelector('#m12NC .cgr > .on') || {}).textContent || '' } });
    if (N.pagina !== 'newcareer') f.push(`nuevacarrera: la pantalla activa es ${N.pagina}`);
    if (N.base.length) f.push(`nuevacarrera: faltan los campos de siempre (${N.base.join(', ')})`);
    if (N.clubes < 6) f.push(`nuevacarrera: se ven ${N.clubes} escudos para elegir`);
    if (!N.buscador) f.push('nuevacarrera: no se ve el buscador');
    if (!/River Plate/.test(N.elegido)) f.push('nuevacarrera: River Plate no queda marcado como elegido');
    return f;
  }
};
