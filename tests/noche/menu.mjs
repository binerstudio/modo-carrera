/* 18. Menú del partido — diseno/objetivo/menu-h.jpg, menu-v.jpg (el que abre ¡A JUGAR! en la previa)
   El DOM es el de js/partido2d/ver-partido.js (#sheet > .vp: .vp-op[data-m], #vpRango, .vp-ck, #vpCancelar, #vpJugar) vestido
   por css/en/partido.css: ventana centrada sobre la previa en horizontal y hoja pegada abajo en vertical. */
import { abrirPrevia } from './_ayudas.mjs';
export default {
  nombre: 'menu', necesita: 'carrera', sinBarras: true, fondo: 'previa',
  async pasos(page, ctx) {
    await abrirPrevia(page);
    await page.evaluate(() => { const b = [...document.querySelectorAll('#fxPrev .en-go')].find(b => b.getBoundingClientRect().width); if (b) b.click(); else FXP.jugar() });
    await page.waitForSelector('#sheet .vp', { timeout: 4000 }).catch(() => { }); await ctx.esperar(300);
  },
  async salir(page) { await page.evaluate(() => { try { closeModal() } catch (e) { } }) },
  bloques: ['#sheet .vp h2', '#sheet .vp-op', '#sheet .vp-op.on', '#sheet .vp-bt', '#sheet #vpJugar'],
  async revisar(page, ctx) {
    const f = [], M = await page.evaluate(() => { const v = document.querySelector('#sheet .vp'); if (!v) return null; const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility();
      const sh = document.getElementById('sheet').getBoundingClientRect(), on = v.querySelector('.vp-op.on');
      return { seVe: ve(v), titulo: (v.querySelector('h2') || {}).textContent || '', opciones: [...v.querySelectorAll('.vp-op')].map(o => o.dataset.m), nombres: [...v.querySelectorAll('.vp-op>b')].map(b => b.textContent.trim()), elegida: (on || { dataset: {} }).dataset.m || '',
        barra: on ? getComputedStyle(on).boxShadow : '', fondoOn: on ? getComputedStyle(on).backgroundColor : '', rango: ve(v.querySelector('#vpRango')), casillas: [...v.querySelectorAll('.vp-ck input')].filter(ve).length,
        jugar: ve(v.querySelector('#vpJugar')), jugarFondo: getComputedStyle(v.querySelector('#vpJugar')).backgroundColor, cancelar: ve(v.querySelector('#vpCancelar')), fase: typeof match !== 'undefined' && match ? match.phase : '',
        hoja: { x: Math.round(sh.left), w: Math.round(sh.width), b: Math.round(sh.bottom), cy: Math.round(sh.top + sh.height / 2) }, previa: !!document.getElementById('fxPrev') } });
    if (!M || !M.seVe) return ['menu: no se abrió el menú del partido (#sheet .vp)'];
    if (!/^¿Cómo querés ver el partido\?$/i.test(M.titulo.trim())) f.push(`menu: el título es «${M.titulo}»`);
    if (M.opciones.join() !== 'completo,mejores,simular' || !/^Partido completo/i.test(M.nombres[0]) || !/^Mejores jugadas/i.test(M.nombres[1]) || !/^Simular partido/i.test(M.nombres[2])) f.push(`menu: las opciones son ${M.nombres.join(', ')}`);
    if (!M.elegida) f.push('menu: ninguna opción queda elegida');
    if (!/rgb\(242, 194, 48\) 3px 0px 0px 0px inset/.test(M.barra) || M.fondoOn !== 'rgba(242, 194, 48, 0.09)') f.push(`menu: la elegida va con barra amarilla y fondo amarillo suave (${M.barra} / ${M.fondoOn})`);
    if (!M.rango) f.push('menu: Partido completo no muestra el deslizador de duración');
    if (M.casillas < 4) f.push(`menu: Mejores jugadas no muestra sus casillas (${M.casillas})`);
    if (!M.jugar || !M.cancelar || M.jugarFondo !== 'rgb(242, 194, 48)') f.push('menu: faltan Cancelar o Jugar (amarillo)');
    if (M.fase !== 'pre' || !M.previa) f.push(`menu: el partido ya no está en la previa (${M.fase})`);
    if (ctx.vertical) { if (M.hoja.x !== 0 || M.hoja.w !== ctx.ancho || Math.abs(M.hoja.b - ctx.alto) > 1) f.push(`menu: en vertical es una hoja pegada abajo (${JSON.stringify(M.hoja)})`) }
    else if (Math.abs(M.hoja.cy - ctx.alto / 2) > 8 && M.hoja.w < ctx.ancho) f.push(`menu: en horizontal la ventana va centrada (${JSON.stringify(M.hoja)})`);

    /* los controles, con clics reales; todo vuelve a como estaba (Jugar no se toca: lo prueban las pruebas de comportamiento) */
    try {
      const est = () => page.evaluate(() => ({ on: (document.querySelector('#sheet .vp-op.on') || { dataset: {} }).dataset.m, min: (document.getElementById('vpMin') || {}).textContent, cks: [...document.querySelectorAll('#sheet .vp-ck input')].map(c => c.checked) }));
      const e0 = await est();
      await page.click('#sheet .vp-op[data-m="mejores"]', { timeout: 3000 }); await ctx.esperar(200); let e = await est(); if (e.on !== 'mejores') f.push(`menu: tocar Mejores jugadas no la elige (${e.on})`);
      await page.click('#sheet .vp-ck', { timeout: 3000 }); await ctx.esperar(150); e = await est(); if (e.cks[0] === e0.cks[0]) f.push('menu: la primera casilla no cambia con un toque');
      await page.click('#sheet .vp-ck', { timeout: 3000 }); await ctx.esperar(150);
      await page.click('#sheet .vp-op[data-m="simular"]', { timeout: 3000 }); await ctx.esperar(200); e = await est(); if (e.on !== 'simular') f.push(`menu: tocar Simular partido no lo elige (${e.on})`);
      await page.click('#sheet .vp-op[data-m="completo"]', { timeout: 3000 }); await ctx.esperar(200); e = await est(); if (e.on !== 'completo') f.push(`menu: tocar Partido completo no lo elige (${e.on})`);
      const v0 = await page.$eval('#vpRango', r => r.value);
      await page.$eval('#vpRango', r => { r.value = '9'; r.dispatchEvent(new Event('input', { bubbles: true })) }); e = await est(); if (!/^9 min/.test(e.min)) f.push(`menu: el deslizador no cambia los minutos (${e.min})`);
      await page.$eval('#vpRango', (r, v) => { r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })) }, v0);
      if (e0.on !== 'completo') { await page.click(`#sheet .vp-op[data-m="${e0.on}"]`, { timeout: 3000 }); await ctx.esperar(200) }
      await page.click('#vpCancelar', { timeout: 3000 }); await ctx.esperar(300);
      const c = await page.evaluate(() => ({ menu: (e => !!e && e.checkVisibility())(document.querySelector('#sheet .vp')), previa: !!document.getElementById('fxPrev') && document.getElementById('fxPrev').checkVisibility(), fase: match && match.phase }));
      if (c.menu || !c.previa || c.fase !== 'pre') f.push(`menu: Cancelar no vuelve a la previa (${JSON.stringify(c)})`);
    } catch (err) { f.push('menu: clic: ' + String(err.message).split('\n')[0].slice(0, 160)) }
    return f;
  }
};
