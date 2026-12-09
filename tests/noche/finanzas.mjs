/* 10. Oficina · Finanzas — diseno/objetivo/finanzas-h.jpg, finanzas-v.jpg */
export default {
  nombre: 'finanzas', necesita: 'carrera',
  async pasos(page, ctx) { await page.evaluate(() => go('board')); await ctx.esperar(350) },
  async salir() { },
  bloques: [],
  async revisar(page) {
    const f = [], O = await page.evaluate(() => ({ pagina: (document.querySelector('.page.active') || {}).id, activa: ((document.querySelector('nav.nav .fx-on') || {}).dataset || {}).fx || '', texto: (document.querySelector('.page.active') || {}).innerText || '' }));
    if (O.pagina !== 'board') f.push(`finanzas: la pantalla activa es ${O.pagina}`);
    if (O.activa !== 'OFICINA') f.push(`finanzas: la sección activa es ${O.activa || '(ninguna)'}`);
    if (!/\$/.test(O.texto)) f.push('finanzas: no muestra ningún monto');
    return f;
  }
};
