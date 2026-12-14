/* 5. Noticias — diseno/objetivo/noticias-h.jpg, noticias-v.jpg
   #news (js/etapa-d/noticias.js, render): fecha grande, Avanzar, categorías (solo horizontal), notas con la foto de su tipo y
   el posteo destacado (cuenta, hace cuánto, texto, foto con escudos, contadores). Vertical: fecha, Avanzar, posteo y notas en lista. */
const R = '#news .en-s-noticias';
export default {
  nombre: 'noticias', necesita: 'carrera',
  async pasos(page, ctx) { await page.evaluate(() => { go('news'); try { MCNoticias.tab('todo') } catch (e) { } }); await ctx.esperar(350) },
  async salir() { },
  bloques: [`${R} .en-date`, `${R} .en-date .en-btn`, `${R} .en-post`, `${R} .en-post .en-pic`, `${R} .en-ng`, `${R} .en-nc`],
  async revisar(page, ctx) {
    const f = [], N = await page.evaluate(() => {
      const r = document.querySelector('#news .en-s-noticias'); if (!r) return null;
      const ve = e => !!e && e.getBoundingClientRect().height > 0 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
      const q = s => r.querySelector(s), qa = s => [...r.querySelectorAll(s)].filter(ve), y = e => ve(e) ? Math.round(e.getBoundingClientRect().top) : -1, cs = (e, p) => e ? getComputedStyle(e)[p] : '';
      const p = q('.en-post'), nc = qa('.en-nc');
      return { tema: r.getAttribute('data-tema'), fecha: (q('.en-date h1') || {}).textContent || '', mayus: cs(q('.en-date h1'), 'textTransform'), avanzar: ve(q('.en-date .en-btn')) && cs(q('.en-date .en-btn'), 'backgroundColor'),
        cats: qa('.en-cats button').map(b => b.textContent.trim().toUpperCase()), catOn: qa('.en-cats button.en-on').length,
        notas: nc.length, conFoto: nc.filter(n => /assets\/ui\/|blob:/.test(cs(n.querySelector('.en-ph'), 'backgroundImage') + (n.querySelector('img.en-ph') || {}).src)).length, conTag: nc.filter(n => ve(n.querySelector('.en-tag'))).length,
        cols: new Set(nc.slice(0, 4).map(n => Math.round(n.getBoundingClientRect().left))).size,
        post: p ? { cuenta: /Diario de la Carrera/.test((p.querySelector('.en-hd2 b') || {}).textContent), hace: (p.querySelector('time') || {}).textContent || '', foto: /assets\/ui\/|blob:/.test(cs(p.querySelector('.en-pic .en-ph'), 'backgroundImage') + (p.querySelector('.en-pic img') || {}).src), cont: [...p.querySelectorAll('.en-ft span')].filter(s => /\d/.test(s.textContent) && s.querySelector('svg')).length } : null,
        /* aire entre el título y el renglón de abajo del primer mosaico (la letra, no la caja) */
        aire: (() => { const n = nc[0], h = n && n.querySelector('h4'), s = n && n.querySelector('small'), t = s && document.createTreeWalker(s, NodeFilter.SHOW_TEXT).nextNode(); if (!h || !t) return null; const g = document.createRange(); g.selectNodeContents(t); const b = g.getClientRects()[0]; return b ? +(b.top - h.getBoundingClientRect().bottom).toFixed(1) : null })(),
        orden: [y(q('.en-date')), y(p), y(q('.en-ng'))] };
    });
    if (!N) return ['noticias: no está la raíz #news .en-s-noticias'];
    if (N.tema !== 'fijo') f.push('noticias: la raíz sin data-tema="fijo"');
    if (!/^(LUNES|MARTES|MIÉRCOLES|JUEVES|VIERNES|SÁBADO|DOMINGO) \d{1,2} DE [A-ZÁÉÍÓÚ]+$/i.test(N.fecha) || N.mayus !== 'uppercase') f.push(`noticias: fecha grande en mayúsculas («${N.fecha}»)`);
    if (N.avanzar !== 'rgb(242, 194, 48)') f.push(`noticias: Avanzar amarillo (${N.avanzar})`);
    if (!N.post || !N.post.cuenta || !/\d/.test(N.post.hace) || !N.post.foto || N.post.cont < 3) f.push(`noticias: posteo destacado (cuenta, hace cuánto, foto y contadores): ${JSON.stringify(N.post)}`);
    if (N.notas < 1 || N.conFoto !== N.notas || N.conTag !== N.notas) f.push(`noticias: notas con foto y etiqueta (${N.notas} notas, ${N.conFoto} con foto, ${N.conTag} con etiqueta)`);
    /* el renglón de abajo de cada nota, como en la guía: 5 px bajo el título en la grilla (va en línea, en el renglón del mosaico) y 2 px en la lista */
    if (ctx.horizontal && !(N.aire >= 4 && N.aire <= 6)) f.push(`noticias: el renglón de abajo de las notas no deja los 5 px de la guía bajo el título (${N.aire} px)`);
    if (ctx.vertical && !(N.aire >= 1 && N.aire <= 3)) f.push(`noticias: en vertical el renglón de abajo de las notas no deja los 2 px de la guía bajo el título (${N.aire} px)`);
    if (ctx.vertical) {
      if (N.cats.length) f.push('noticias: en vertical no van las categorías');
      if (N.cols !== 1) f.push('noticias: en vertical las notas van en lista');
      if (!(N.orden[0] < N.orden[1] && N.orden[1] < N.orden[2])) f.push(`noticias: orden vertical fecha, posteo, notas (${N.orden})`);
    } else {
      if (N.cats.join() !== 'PORTADA,MI CLUB,MERCADO,COMPETICIONES,MUNDO' || N.catOn !== 1) f.push(`noticias: categorías ${N.cats.join()}`);
      if (N.notas > 4 || (N.notas >= 2 && N.cols !== 2)) f.push(`noticias: grilla de 2x2 (${N.notas} notas, ${N.cols} columnas)`);
    }
    return f;
  }
};
