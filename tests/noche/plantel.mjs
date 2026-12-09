/* 3. Plantel — diseno/objetivo/plantel-h.jpg, plantel-v.jpg (equipo titular; en horizontal con un jugador elegido) */
export default {
  nombre: 'plantel', necesita: 'carrera',
  async pasos(page, ctx) {
    await page.evaluate(() => { go('squad'); MC12.sqView('xi') }); await ctx.esperar(350);
    /* en horizontal la ficha del elegido va a la derecha; en vertical la ficha es una hoja que sube al tocar (no se abre para la captura) */
    if (!ctx.vertical) { await page.evaluate(() => { const c = document.querySelector('#m12Q .fld .pcd'); if (c) c.click() }); await ctx.esperar(250) }
  },
  async salir(page) { await page.evaluate(() => { const x = document.querySelector('#m12Q .fx-x'); if (x && document.body.classList.contains('fx-hoja')) x.click(); document.body.classList.remove('fx-hoja') }) },
  bloques: ['#m12Q .fld', '#m12Q .fld .pcd'],
  async revisar(page, ctx) {
    const f = [], P = await page.evaluate(() => { const q = document.getElementById('m12Q'); if (!q) return null; const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility(); const cartas = [...q.querySelectorAll('.fld .pcd')].filter(ve);
      return { cartas: cartas.length, conMedia: cartas.filter(c => /\d{2}/.test(c.textContent)).length, elegido: ve(q.querySelector('.pnq.sel')), xElegido: q.querySelector('.pnq.sel') ? Math.round(q.querySelector('.pnq.sel').getBoundingClientRect().left) : -1 } });
    if (!P) return ['plantel: no está #m12Q'];
    if (P.cartas < 11 || P.conMedia < 11) f.push(`plantel: la cancha muestra ${P.cartas} cartas (${P.conMedia} con media)`);
    if (ctx.horizontal && (!P.elegido || P.xElegido < 640)) f.push('plantel: en horizontal la ficha del elegido no está a la derecha');
    return f;
  }
};
