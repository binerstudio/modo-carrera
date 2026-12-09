/* 13. Jugar — diseno/objetivo/jugar-h.jpg, jugar-v.jpg (la pestaña JUGAR del inicio, con partida guardada) */
export default {
  nombre: 'jugar', necesita: 'carrera',
  async pasos(page, ctx) { await page.evaluate(() => { go('home'); MCInicio.tab('jugar') }); await ctx.esperar(300) },
  async salir(page) { await page.evaluate(() => MCInicio.tab('inicio')) },
  bloques: ['#miH .lc'],
  async revisar(page) {
    const f = [], J = await page.evaluate(() => { const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility(); return { ligas: [...document.querySelectorAll('#miH .lc')].filter(ve).length, titulos: ve(document.querySelector('#miH .tit')), activa: ((document.querySelector('#miH .fx-tabs .on') || {}).textContent || '').trim().toUpperCase() } });
    if (J.activa !== 'JUGAR') f.push(`jugar: la sección activa es ${J.activa || '(ninguna)'}`);
    if (J.ligas < 7) f.push(`jugar: se ven ${J.ligas} ligas (van 7 o más)`);
    if (!J.titulos) f.push('jugar: falta «Mis títulos»');
    return f;
  }
};
