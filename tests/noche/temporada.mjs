/* 11. Temporada · Tabla — diseno/objetivo/temporada-h.jpg, temporada-v.jpg */
export default {
  nombre: 'temporada', necesita: 'carrera',
  async pasos(page, ctx) { await page.evaluate(() => { go('league'); MC12.lg('table') }); await ctx.esperar(350) },
  async salir() { },
  bloques: ['#league tr[class*=" z-"]'],
  async revisar(page) {
    const f = [], T = await page.evaluate(() => { const l = document.getElementById('league'); return { pagina: (document.querySelector('.page.active') || {}).id, activa: ((document.querySelector('nav.nav .fx-on') || {}).dataset || {}).fx || '', filas: l ? l.querySelectorAll('table tr').length : 0, zonas: l ? l.querySelectorAll('tr[class*=" z-"]').length : 0, club: typeof career !== 'undefined' && career ? career.club : '', texto: l ? l.innerText : '' } });
    if (T.pagina !== 'league') f.push(`temporada: la pantalla activa es ${T.pagina}`);
    if (T.activa !== 'TEMPORADA') f.push(`temporada: la sección activa es ${T.activa || '(ninguna)'}`);
    if (T.filas < 10 || !T.zonas) f.push(`temporada: la tabla tiene ${T.filas} filas y ${T.zonas} con zona marcada`);
    if (T.club && !T.texto.includes(T.club)) f.push('temporada: la tabla no muestra al equipo');
    return f;
  }
};
