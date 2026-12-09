/* 5. Noticias — diseno/objetivo/noticias-h.jpg, noticias-v.jpg */
export default {
  nombre: 'noticias', necesita: 'carrera',
  async pasos(page, ctx) { await page.evaluate(() => { go('news'); try { MCNoticias.tab('todo') } catch (e) { } }); await ctx.esperar(350) },
  async salir() { },
  bloques: ['#news .ndPost'],
  async revisar(page) {
    const f = [], N = await page.evaluate(() => { const n = document.getElementById('news'); if (!n) return null; const p = n.querySelector('.ndPost'), m = n.querySelector('.ndMast h1');
      return { fecha: m ? m.textContent.trim() : '', avanzar: !!n.querySelector('.ndAvz'), post: p ? { cuenta: !!p.querySelector('.ndCu'), hace: (p.querySelector('.ndHace') || {}).textContent || '', img: !!p.querySelector('.ndImg'), contadores: [...p.querySelectorAll('.ndPf>span')].filter(x => /\d/.test(x.textContent)).length } : null } });
    if (!N) return ['noticias: no está #news'];
    if (!/^(LUNES|MARTES|MIÉRCOLES|JUEVES|VIERNES|SÁBADO|DOMINGO) \d{1,2} DE [A-ZÁÉÍÓÚ]+$/i.test(N.fecha) || !N.avanzar) f.push(`noticias: fecha grande («${N.fecha}») y Avanzar`);
    if (!N.post || !N.post.cuenta || !/\d/.test(N.post.hace) || !N.post.img || N.post.contadores < 3) f.push(`noticias: posteo destacado (cuenta, hace cuánto, foto y contadores): ${JSON.stringify(N.post)}`);
    return f;
  }
};
