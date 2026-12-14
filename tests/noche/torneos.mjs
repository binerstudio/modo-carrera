/* 15. Torneos — diseno/objetivo/torneos-h.jpg, torneos-v.jpg (con dos torneos de ejemplo: Copa de Verano y Liga de Amigos)
   La lista (#mcTor.en-lista) deja a la vista la barra y las pestañas del inicio (JUGAR encendida) y la ayuda. */
import { torneosDeEjemplo } from './_ayudas.mjs';
export default {
  nombre: 'torneos', necesita: 'nada',
  async pasos(page, ctx) { ctx.memo.torneos = await torneosDeEjemplo(page); await page.evaluate(() => { go('home'); MCTorneos.abrir() }); await ctx.esperar(350) },
  async salir(page) { await page.evaluate(() => { try { MCTorneos.cerrar() } catch (e) { const el = document.getElementById('mcTor'); if (el) el.remove() } }) },
  bloques: ['#mcTor .en-s-torneos .en-sh', '#mcTor .en-s-torneos .en-lbl', '#mcTor .tcard', '#mcTor .tcard .en-tag', '#mcTor .tcard .en-crs', '#mcTor .tcard .en-mt', '#mcTor .tcard .cont', '#mcTor .en-tc.en-new', '#mcTor .en-fq'],
  async revisar(page, ctx) {
    const f = [], T = await page.evaluate(() => {
      const el = document.getElementById('mcTor'), ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility(), R = e => e && e.getBoundingClientRect();
      const tabs = [...document.querySelectorAll('#miH .fx-tabs button')], on = tabs.filter(b => b.classList.contains('on')).map(b => b.dataset.k);
      const tc = el ? [...el.querySelectorAll('.tcard')].filter(ve) : [], c0 = tc[0];
      const fq = el ? [...el.querySelectorAll('.en-fq button')].filter(ve) : [];
      return { abierto: ve(el), lista: !!el && el.classList.contains('en-lista'), tarjetas: tc.length, crear: ve(el && el.querySelector('button.crear')), texto: el ? el.innerText : '', textoC: el ? el.textContent : '',
        foto: !!el && /assets\/ui\/torneo(-m)?\.webp/.test(getComputedStyle(el.querySelector('.en-sh .en-ph') || el).backgroundImage), on,
        tapaTop: (() => { const t = document.querySelector('#miH .top'); if (!t) return 'sin #miH .top'; const r = R(t), x = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return x && t.contains(x) ? '' : (x && (x.id || x.className)) })(),
        acciones: c0 ? ['Continuar', 'Tabla', 'Calendario', 'Equipos', 'Ajustes'].filter(t => ![...c0.querySelectorAll('.acc button')].some(b => ve(b) && b.textContent.includes(t))) : ['(sin tarjeta)'],
        pie: !!c0 && ve(c0.querySelector('.pie')), mn: !!c0 && ve(c0.querySelector('.mn')), escudos: c0 ? c0.querySelectorAll('.en-crs img').length : 0,
        pct: c0 ? (c0.querySelector('.en-tcl small') || {}).textContent : '', altoPct: c0 && c0.querySelector('.en-tcl') ? +c0.querySelector('.en-tcl').getBoundingClientRect().height.toFixed(1) : null, fq: fq.length, nuevo: ve(el && el.querySelector('.en-tc.en-new')) } });
    if (ctx.memo.torneos && ctx.memo.torneos.error) f.push('torneos: no se pudieron crear los torneos de ejemplo: ' + ctx.memo.torneos.error);
    if (!T.abierto || !T.lista) f.push('torneos: no se abrió la lista de #mcTor');
    if (T.tarjetas < 2) f.push(`torneos: se ven ${T.tarjetas} tarjetas de «Mis torneos» (van 2)`);
    if (!T.crear) f.push('torneos: no se ve el botón Crear torneo');
    if (!T.foto) f.push('torneos: la cabecera no lleva la foto assets/ui/torneo');
    if (!/Copa de Verano/i.test(T.texto) || !/Liga de Amigos/i.test(T.texto)) f.push('torneos: no aparecen los dos torneos de ejemplo');
    if (!/MIS TORNEOS/.test(T.textoC)) f.push('torneos: falta «MIS TORNEOS» en el texto (lo busca tests/rediseno.mjs)');
    if (T.on.join() !== 'jugar') f.push(`torneos: la pestaña encendida del inicio es «${T.on.join()}» (va JUGAR)`);
    if (T.tapaTop) f.push(`torneos: la capa tapa la barra del inicio (${T.tapaTop})`);
    if (T.acciones.length) f.push(`torneos: a la tarjeta le faltan, visibles, ${T.acciones.join(', ')}`);
    if (!T.pie || !T.mn) f.push('torneos: falta la instancia (.pie) o el menú (.mn) de la tarjeta');
    if (T.escudos < 4) f.push(`torneos: la tarjeta muestra ${T.escudos} escudos (van 4)`);
    if (!/^\d+ % jugado$/.test(T.pct || '')) f.push(`torneos: el avance dice «${T.pct}»`);
    if (!ctx.acostado && T.altoPct != null && Math.abs(T.altoPct - 20) > .2) f.push(`torneos: el renglón del avance mide ${T.altoPct} px de alto (van 20, como en la guía: si no, corre el botón de la tarjeta)`);
    if (T.fq !== 4) f.push(`torneos: hay ${T.fq} formatos rápidos (van 4)`);
    if (!T.nuevo) f.push('torneos: no se ve la tarjeta punteada Nuevo torneo');
    /* clics reales (solo en h y v: en los otros tamaños es la misma pantalla) */
    if (ctx.tam === 'h' || ctx.tam === 'v') {
      const txt = () => page.evaluate(() => (document.getElementById('mcTor') || {}).textContent || '');
      const card = '#mcTor .tcard >> nth=0';
      for (const [b, re] of [['Continuar', /Próxima|Campeón/], ['Tabla', /Eliminatorias[\s\S]*(Octavos|Cuartos|Semi|Ronda)/], ['Calendario', /Calendario del torneo/], ['Equipos', /Equipos del torneo/], ['Ajustes', /Ajustes del torneo/]]) {
        await page.click(`${card} >> .acc button:has-text("${b}")`); await ctx.esperar(120); if (!re.test(await txt())) f.push(`torneos: el botón ${b} de la tarjeta no abrió lo suyo`); await page.click('#mcTor .zatr'); await ctx.esperar(80) }
      await page.click(`${card} >> .pie`); if (!/Próxima|Campeón/.test(await txt())) f.push('torneos: la instancia (.pie) no abre el torneo'); await page.click('#mcTor .zatr');
      await page.click(`${card} >> .mn`); if (!(await page.$('#mcTor .tmenu button:has-text("Renombrar")'))) f.push('torneos: el menú de la tarjeta no abrió'); else await page.click('#mcTor .tmenu .s');
      await page.click('#mcTor button.crear'); if (!(await page.$('#mcTor .pasos'))) f.push('torneos: Crear torneo no abrió el asistente'); await page.evaluate(() => MCTorneos._lista());
      await page.click('#mcTor .en-tc.en-new'); if (!(await page.$('#mcTor .pasos'))) f.push('torneos: Nuevo torneo no abrió el asistente'); await page.evaluate(() => MCTorneos._lista());
      await page.click('#mcTor .en-fq button >> nth=0'); if (!((await page.$eval('#mcTor .tp.sel', x => x.textContent).catch(() => '')) || '').includes('Copa')) f.push('torneos: el formato rápido Copa no abrió el asistente con Copa'); await page.evaluate(() => MCTorneos._lista());
      if (ctx.vertical) { await page.click('#mcTor .atr'); if (await page.$('#mcTor')) f.push('torneos: «atrás» no cerró la lista') }
      else { await page.click('#fxHelp .vo'); if (await page.$('#mcTor')) f.push('torneos: Volver de la ayuda no cerró la lista') }
      if (!(await page.$('#mcTor'))) { const k = await page.evaluate(() => [...document.querySelectorAll('#miH .fx-tabs button.on')].map(b => b.dataset.k).join()); if (k === 'jugar' && await page.evaluate(() => MCInicio.tabActual()) !== 'jugar') f.push('torneos: al cerrar, la pestaña JUGAR quedó encendida') }
      await page.evaluate(() => { go('home'); MCTorneos.abrir() }); await page.click('#miH .fx-tabs button[data-k="inicio"]'); if (await page.$('#mcTor')) f.push('torneos: la pestaña INICIO no cerró la lista');
    }
    return f;
  }
};
