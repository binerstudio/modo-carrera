/* 12. Copas — diseno/objetivo/copas-h.jpg, copas-v.jpg (la copa de la carrera: Copa Argentina) */
export default {
  nombre: 'copas', necesita: 'carrera',
  async pasos(page, ctx) { await page.evaluate(() => { go('league'); MC12.lg('cup'); try { const c = MC12.userComps().find(x => /^cup/.test(x.id)) || MC12.userComps()[0]; if (c) MC12.cupSel(c.id) } catch (e) { } }); await ctx.esperar(350) },
  async salir(page) { await page.evaluate(() => { try { MC12.lg('table') } catch (e) { } }) },
  bloques: [],
  async revisar(page) {
    const f = [], C = await page.evaluate(() => { const l = document.querySelector('.page.active'); return { pagina: l ? l.id : '', texto: l ? l.innerText : '', copa: (() => { try { return (MC12.userComps().find(x => /^cup/.test(x.id)) || MC12.userComps()[0]).name } catch (e) { return '' } })() } });
    if (C.pagina !== 'league') f.push(`copas: la pantalla activa es ${C.pagina}`);
    if (C.copa && !C.texto.toLowerCase().includes(C.copa.toLowerCase())) f.push(`copas: no muestra la copa de la carrera (${C.copa})`);
    if (!/final/i.test(C.texto)) f.push('copas: no se ve el cuadro (rondas hasta la final)');
    return f;
  }
};
