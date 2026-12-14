/* 17. Federación — diseno/objetivo/federacion-h.jpg, federacion-v.jpg
   La pantalla del editor que muestra el objetivo: «Ascensos y descensos» entre el nivel 1 y el 2 (como tests/ascensos.mjs),
   con un cambio sin guardar (ascensos directos en 2) para que se vean el aviso de tamaños y Guardar cambios habilitado.
   Capa #mcFed (js/federacion/federacion.js + editor.js vFr): .fdNav (pestañas arriba en horizontal, barra abajo en vertical),
   sub-pestañas .fdSubs, cabecera .en-sh con Suben / Bajan, opciones .fdOps y, a la derecha, Resumen (.fdRes) y Pirámide (.fdPyr). */
import { federacionDeEjemplo } from './_ayudas.mjs';
const ABRIR = () => { go('home'); MCFedUI.abrir(); MCFedUI._V.ed = {}; MCFedUI._V.lv = 1; MCFedUI.ir('fr'); MCFedUI.edSet('fr:1', 'suben', 2); const el = document.getElementById('mcFed'); if (el) el.scrollTop = 0 };
export default {
  nombre: 'federacion', necesita: 'nada',
  async pasos(page, ctx) {
    ctx.memo.federacion = await federacionDeEjemplo(page);
    await page.evaluate(ABRIR); await ctx.esperar(350);
  },
  async salir(page) { await page.evaluate(() => { try { MCFedUI.cerrar() } catch (e) { } }) },
  bloques: ['#mcFed .en-sh', '#mcFed .fdOps', '#mcFed .fdOps .fdCampo', '#mcFed .fdPyr .en-acts2'],
  async revisar(page, ctx) {
    const f = [], leer = () => page.evaluate(() => { const el = document.getElementById('mcFed'); if (!el) return null; const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility({ checkVisibilityCSS: true });
      const campos = [...el.querySelectorAll('.fdCampo')].map(c => ((c.querySelector('.et b') || {}).textContent || '').trim()), g = el.querySelector('[data-pri]'), d = [...el.querySelectorAll('.en-acts2 button')].find(b => /Deshacer/.test(b.textContent));
      return { vista: window.MCFedUI && MCFedUI.vista ? MCFedUI.vista() : '', campos, resumen: (el.querySelector('[data-resumen]') || {}).textContent || '', guardar: !!g && !g.disabled && ve(g), deshacer: !!d && !d.disabled && ve(d),
        masMenos: el.querySelectorAll('button[aria-label="Más"],button[aria-label="Menos"]').length, kpis: [...el.querySelectorAll('.en-sh .en-kpi')].map(k => k.textContent.trim()),
        sub: ((el.querySelector('.fdSubs .en-on') || {}).textContent || '').trim(), nav: ((el.querySelector('.fdNav .on') || {}).textContent || '').trim(), foto: /assets\/ui\/federacion/.test(((el.querySelector('.en-sh .en-ph') || {}).style || {}).backgroundImage || ''),
        tam: ve(el.querySelector('[data-tamanos]')), pyr: el.querySelectorAll('.en-pyr div').length, pyrVe: ve(el.querySelector('.en-pyr')), marco: el.classList.contains('fdMarco'), fondo: getComputedStyle(el).backgroundImage,
        dato: (() => { const k = el.querySelector('.en-sh .en-kpi'), s = k && k.querySelector('small'), b = k && k.querySelector('b'); return s && b ? { rotulo: getComputedStyle(s).fontSize, abajo: b.getBoundingClientRect().top >= s.getBoundingClientRect().bottom - 1 } : null })(),
        subs: (() => { const b = el.querySelector('.fdSubs'), on = b && b.querySelector('.en-on'); return b && on ? { alto: +b.getBoundingClientRect().height.toFixed(1), x: Math.round(on.getBoundingClientRect().left), desliza: b.scrollWidth > b.clientWidth + 1, tope: b.scrollLeft >= b.scrollWidth - b.clientWidth - 1 } : null })() } });
    const F = await leer();
    if (ctx.memo.federacion && ctx.memo.federacion.error) f.push('federacion: no se pudo crear la federación de ejemplo: ' + ctx.memo.federacion.error);
    /* la capa con marco va entre las barras: con su propia copia de la foto, la foto y la viñeta salían corridas respecto del fondo de la pantalla */
    if (F.marco && F.fondo !== 'none') f.push(`federacion: la capa con marco pinta su propio fondo (${F.fondo.slice(0, 90)})`);
    if (!F) return f.concat('federacion: no se abrió #mcFed');
    const a = F.campos.findIndex(c => c.startsWith('Ascensos directos')), d = F.campos.findIndex(c => c.startsWith('Descensos'));
    if (a < 0 || d < 0 || a > d) f.push(`federacion: «Ascensos directos» no está arriba de «Descensos» (${F.campos.join(', ')})`);
    if (!/^Suben: .* \| Bajan: /.test(F.resumen)) f.push(`federacion: el resumen dice «${F.resumen}»`);
    if (F.masMenos < 4) f.push('federacion: faltan los − / + de las opciones');
    if (!F.guardar || !F.deshacer) f.push('federacion: con un cambio sin guardar, Guardar cambios y Deshacer tienen que verse habilitados');
    if (!/^SUBEN\s*4$/.test(F.kpis[0] || '') || !/^BAJAN\s*\d+$/.test(F.kpis[1] || '')) f.push(`federacion: la cabecera no muestra Suben / Bajan (${F.kpis.join(' / ')})`);
    if (!F.foto) f.push('federacion: la cabecera no lleva la foto federacion');
    /* los datos de la cabecera son los de la guía: rótulo de 10 px y el valor abajo (también en el celular) */
    if (!F.dato || F.dato.rotulo !== '10px' || !F.dato.abajo) f.push(`federacion: los datos de la cabecera no van como en la guía, con el rótulo de 10 px arriba y el valor abajo (${JSON.stringify(F.dato)})`);
    if (!/^Niveles 1 y 2$/i.test(F.sub) || !/Ligas/i.test(F.nav)) f.push(`federacion: sub-pestaña «${F.sub}» / sección «${F.nav}»`);
    /* en el celular la fila de sub-pestañas mide 26,5 px (letra de 12,5) y la activa queda a 70 px del borde de la pantalla, como en la guía */
    if (ctx.vertical && F.subs) {
      if (Math.abs(F.subs.alto - 26.5) > .2) f.push(`federacion: en el celular la fila de sub-pestañas mide ${F.subs.alto} px de alto (van 26,5)`);
      if (F.subs.desliza && !F.subs.tope && Math.abs(F.subs.x - 70) > 1) f.push(`federacion: la sub-pestaña activa queda a ${F.subs.x} px del borde de la pantalla (van 70)`);
    }
    if (!F.tam) f.push('federacion: no se ve el aviso de cambio de tamaño');
    if (ctx.horizontal && (!F.pyrVe || F.pyr < 2)) f.push('federacion: no se ve la pirámide');
    /* clics de verdad: + en Descensos, el interruptor, una opción del segmentado, Deshacer y una sub-pestaña */
    const campo = et => `#mcFed .fdCampo:has(.et b:text-matches("^${et}"))`;
    try {
      await page.click(`${campo('Descensos')} button[aria-label="Más"]`); await ctx.esperar(80);
      let x = await leer(); if (!/Bajan: 3/.test(x.resumen)) f.push(`federacion: + en Descensos no cambió el resumen («${x.resumen}»)`);
      await page.click('#mcFed .en-sw button[role=switch]'); await ctx.esperar(80);
      x = await leer(); if (!/Liga cerrada/.test(x.resumen) || x.campos.length) f.push('federacion: el interruptor Liga cerrada no cerró la liga');
      await page.click('#mcFed .en-sw button[role=switch]'); await ctx.esperar(80);
      await page.click(`${campo('Reducido')} .en-sg button:text-is("No")`); await ctx.esperar(80);
      x = await leer(); if (/reducido/.test(x.resumen)) f.push(`federacion: el segmentado Reducido no cambió («${x.resumen}»)`);
      await page.click('#mcFed .en-acts2 button:text-is("Deshacer")'); await ctx.esperar(80);
      x = await leer(); if (x.guardar || x.deshacer) f.push('federacion: Deshacer no volvió a lo guardado');
      await page.click('#mcFed .fdSubs button:text-is("Pirámide")'); await ctx.esperar(120);
      x = await leer(); if (x.vista !== 'ligas') f.push('federacion: la sub-pestaña Pirámide no llevó a Ligas del País');
      await page.click('#mcFed .fdNav button:has-text("Selección")'); await ctx.esperar(120);
      x = await leer(); if (x.vista !== 'sel') f.push('federacion: la sección Selección no abrió la selección');
    } catch (e) { f.push('federacion: un clic falló: ' + e.message.replace(/\s+/g, ' ').slice(0, 400)) }
    await page.evaluate(ABRIR); await ctx.esperar(200);
    return f;
  }
};
