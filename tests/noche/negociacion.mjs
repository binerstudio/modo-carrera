/* 9. Negociación — diseno/objetivo/negociacion-h.jpg, negociacion-v.jpg
   Una negociación real: el primer jugador de la lista del mercado (MC12.nego). */
export default {
  nombre: 'negociacion', necesita: 'carrera',
  async pasos(page, ctx) {
    ctx.memo.nego = await page.evaluate(async () => { go('market'); try { MC12.k2Tab('buy') } catch (e) { } await new Promise(r => setTimeout(r, 200));
      const b = document.querySelector('#market [onclick*="MC12.nego("]'), id = b ? (/nego\('([^']+)'\)/.exec(b.getAttribute('onclick')) || [])[1] : null, d = mcDB(), o = (id && d.byId && d.byId[id]) || d.list.find(x => x.id === id) || d.list.find(x => x.club !== career.club);
      MC12.nego(o.id); return { id: o.id, nombre: o.name, club: o.club } });
    await ctx.esperar(350);
  },
  async salir(page) { await page.evaluate(() => { try { closeModal() } catch (e) { } go('market') }) },
  bloques: ['#m12N .of2'],
  async revisar(page, ctx) {
    const f = [], N = await page.evaluate(() => { const n = document.getElementById('m12N'); if (!n) return null; const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility();
      return { seVe: ve(n), campos: [...n.querySelectorAll('.of2 .fr > span')].map(s => s.textContent.trim()), resumen: (n.querySelector('#m12nRes') || {}).textContent || '', enviar: !!n.querySelector('.send'), texto: n.innerText } });
    if (!N || !N.seVe) return ['negociacion: no se abrió la negociación (#m12N)'];
    if (ctx.memo.nego && !N.texto.toLowerCase().includes(String(ctx.memo.nego.nombre).split(' ').pop().toLowerCase())) f.push(`negociacion: no muestra al jugador (${ctx.memo.nego.nombre})`);
    if (!['Monto', 'Tipo', 'Contrato', 'Salario'].every(c => N.campos.some(x => x.startsWith(c)))) f.push(`negociacion: los campos de la oferta son ${N.campos.join(', ')}`);
    if (!/Pagás/.test(N.resumen) || !/Te queda/.test(N.resumen)) f.push('negociacion: el resumen no dice lo que se paga y lo que queda');
    if (!N.enviar) f.push('negociacion: falta Enviar oferta');
    return f;
  }
};
