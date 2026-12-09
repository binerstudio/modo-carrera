/* 2. Central — diseno/objetivo/central-h.jpg, central-v.jpg */
export default {
  nombre: 'central', necesita: 'carrera',
  async pasos(page, ctx) { await page.evaluate(() => go('dashboard')); await ctx.esperar(350) },
  async salir() { },
  bloques: ['#fxHub .av', '#fxHub .mail'],
  async revisar(page, ctx) {
    const f = [], C = await page.evaluate(() => {
      const h = document.getElementById('fxHub'); if (!h) return null; const ve = e => !!e && e.getBoundingClientRect().height > 0 && e.checkVisibility();
      const av = h.querySelector('.av'), mail = h.querySelector('.mail');
      return { mail: ve(mail) && /LEER/i.test(mail.textContent), avanzar: ve(av) && /AVANZAR/i.test(av.textContent), dias: h.querySelectorAll('.av .dia').length, seguir: ve(h.querySelector('.ojo')), red: ve(h.querySelector('.red')), noticias: h.querySelectorAll('.not .it').length, tabla: h.querySelectorAll('.tab tr').length, yo: !!h.querySelector('.tab tr.yo'),
        nav: [...document.querySelectorAll('nav.nav [data-go]')].filter(ve).map(b => (b.dataset.fx || b.textContent).trim().toUpperCase()) };
    });
    if (!C) return ['central: no está #fxHub'];
    if (C.nav.join() !== 'CENTRAL,PLANTEL,FICHAJES,OFICINA,TEMPORADA') f.push(`central: las secciones de la carrera son ${C.nav.join() || '(ninguna)'}`);
    if (!C.mail) f.push('central: falta la barra del último correo con LEER');
    if (!C.avanzar || C.dias < 5) f.push(`central: AVANZAR con el mes y 5 días (hay ${C.dias})`);
    if (C.noticias < 2 || C.tabla < 3 || !C.yo) f.push(`central: noticias (${C.noticias}) y tabla con el equipo resaltado (${C.tabla} filas)`);
    if (ctx.horizontal && (!C.seguir || !C.red)) f.push('central: en horizontal faltan «Para seguir de cerca» o la red de fichajes');
    /* la lógica no cambia: las pestañas navegan */
    const navega = await page.evaluate(async () => { const r = {}; for (const [id, k] of [['squad', 'PLANTEL'], ['market', 'FICHAJES'], ['board', 'OFICINA'], ['dashboard', 'CENTRAL']]) { const b = document.querySelector(`nav.nav [data-go="${id}"]`); if (b) b.click(); await new Promise(x => setTimeout(x, 200)); r[k] = !!b && (document.body.dataset.page === id || document.getElementById(id).classList.contains('active')) } return r });
    const mal = Object.keys(navega).filter(k => !navega[k]); if (mal.length) f.push(`central: las pestañas no navegan (${mal.join(', ')})`);
    /* la lógica no cambia: AVANZAR lleva al partido */
    const av = await page.evaluate(async () => { go('dashboard'); await new Promise(x => setTimeout(x, 150)); const h = document.getElementById('fxHub'), b = h && (h.querySelector('.av [onclick*="avanzar"], .av button') || h.querySelector('.av')); if (b) b.click(); else FX.avanzar(); await new Promise(x => setTimeout(x, 350)); const r = { toco: !!b, pagina: document.body.dataset.page, partido: !!document.querySelector('#match.active'), fase: typeof match !== 'undefined' && match ? match.phase : '' }; go('dashboard'); return r });
    if (!av.partido || av.fase !== 'pre') f.push(`central: AVANZAR no lleva al partido (${JSON.stringify(av)})`);
    return f;
  }
};
