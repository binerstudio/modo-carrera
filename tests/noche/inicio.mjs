/* 1. Inicio — diseno/objetivo/inicio-h.jpg, inicio-v.jpg
   Con partida guardada (River Plate, Fecha 4), un torneo y una federación de ejemplo, como la maqueta.
   Raíz: #miH .en-r.en-s-inicio (js/inicio/inicio.js). Horizontal: grilla 2x3 (.en-g23); vertical: Modo carrera (.en-hero1),
   Próximo partido (.en-prox) y la grilla de 2x2 (.en-g22, mosaicos cuadrados con las fotos -v). */
import { torneosDeEjemplo, federacionDeEjemplo } from './_ayudas.mjs';
const R = '#miH .en-s-inicio';
const TITULOS = ['MODO CARRERA', 'PRÓXIMO PARTIDO', 'PARTIDO RÁPIDO', 'TORNEO', 'ONLINE', 'FEDERACIÓN'];
const casa = (page, ctx) => page.evaluate(() => { try { closeModal() } catch (e) { } try { MCTorneos.cerrar() } catch (e) { } try { MCCuenta.cerrar() } catch (e) { } try { MCFedUI.cerrar() } catch (e) { } go('home'); MCInicio.modo('carrera'); MCInicio.tab('inicio'); scrollTo(0, 0) }).then(() => ctx.esperar(200));
export default {
  nombre: 'inicio', necesita: 'carrera',
  async pasos(page, ctx) {
    await torneosDeEjemplo(page); await federacionDeEjemplo(page);
    await page.evaluate(() => { go('home'); MCInicio.modo('carrera'); MCInicio.tab('inicio') }); await ctx.esperar(300);
    /* en el celular, como una persona: desliza hasta abajo y vuelve (las fotos de debajo del pliegue se piden al deslizar) */
    if (ctx.vertical) { await page.mouse.wheel(0, 3000); await ctx.esperar(250); await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await ctx.esperar(250) }
  },
  async salir(page, ctx) { await casa(page, ctx) },
  bloques: ['#miH .md.carrera', '#miH .prx', '#miH .rap', '#miH .md.torneos', '#miH .md.online', '#miH .md.federacion'],
  async revisar(page, ctx) {
    const f = [], I = await page.evaluate(R => {
      const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility();
      const tiles = [...document.querySelectorAll(`${R} .en-tile, ${R} .en-hero1, ${R} .en-prox, ${R} .en-sq`)].filter(ve);
      return { tabs: [...document.querySelectorAll('#miH .fx-tabs button')].filter(ve).map(b => b.textContent.trim().toUpperCase()),
        mosaicos: tiles.map(t => { const r = t.getBoundingClientRect(), ph = t.querySelector('.en-ph'); return { t: ((t.querySelector('.en-tt') || {}).textContent || '').trim().toUpperCase(), x: Math.round(r.left), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height), foto: ph ? (ph.style.backgroundImage || ph.dataset.enBg || '') : '' } }),
        continuar: ve(document.querySelector('#miH .cont')), nueva: ve(document.querySelector('#miH .md.carrera .b2')), club: typeof career !== 'undefined' && career ? career.club : '',
        texto: (document.querySelector('#miH .md.carrera') || {}).innerText || '', W: document.documentElement.clientWidth, h1: ((document.querySelector('#miH h1') || {}).textContent || '').trim() };
    }, R);
    if (I.tabs.join() !== 'INICIO,JUGAR,ONLINE,FEDERACIÓN,PERSONALIZAR') f.push(`inicio: las secciones son ${I.tabs.join() || '(ninguna)'}`);
    const M = I.mosaicos;
    if (M.length !== 6 || M.map(m => m.t).join() !== TITULOS.join() && !ctx.vertical || !TITULOS.every(t => M.some(m => m.t === t))) f.push(`inicio: los 6 mosaicos son ${M.map(m => m.t).join(', ') || '(ninguno)'}`);
    const sinFoto = M.filter(m => !/assets\/ui\/[a-z-]+\.webp/.test(m.foto)); if (sinFoto.length) f.push(`inicio: mosaicos sin foto de assets/ui: ${sinFoto.map(m => m.t).join(', ')}`);
    if (!I.continuar || !I.nueva) f.push('inicio: con partida guardada Modo carrera lleva Continuar y Nueva partida');
    if (I.club && !I.texto.toUpperCase().includes(I.club.toUpperCase())) f.push(`inicio: Modo carrera no muestra el club (${I.club})`);
    if (!/Modo Carrera/i.test(I.h1)) f.push(`inicio: el modo elegido (portada) no es Modo carrera (${I.h1})`);
    if (!ctx.vertical) {
      const cols = new Set(M.map(m => m.x)).size, filas = new Set(M.map(m => m.y)).size;
      if (cols !== 2 || filas !== 3) f.push(`inicio: horizontal no es una grilla de 2x3 (${cols} columnas, ${filas} filas)`);
    } else {
      const o = M.slice().sort((a, b) => a.y - b.y || a.x - b.x), anchos = o.slice(0, 2).every(m => m.w >= I.W * .9), dos = o.length === 6 && new Set(o.slice(2).map(m => m.x)).size === 2 && o.slice(2).every(m => m.w < I.W * .55);
      if (!anchos || !dos) f.push('inicio: vertical no es Modo carrera + Próximo partido a todo el ancho y una grilla de 2x2');
      if (o.length && o[0].t !== 'MODO CARRERA') f.push(`inicio: vertical no arranca con Modo carrera (${o[0].t})`);
      if (o[0] && Math.abs(o[0].h - 236) > 2) f.push(`inicio: Modo carrera mide ${o[0].h} px de alto (van 236)`);
      if (o[1] && Math.abs(o[1].h - 104) > 2) f.push(`inicio: Próximo partido mide ${o[1].h} px de alto (van 104)`);
    }
    /* la lógica no cambia: cada mosaico lleva adonde llevaba (clic real) */
    const ir = async (sel, llego, que) => {
      await casa(page, ctx); const loc = page.locator(sel).first(); let err = '';
      try { await loc.scrollIntoViewIfNeeded({ timeout: 2000 }); await loc.click({ timeout: 2500 }) } catch (e) { err = String(e.message).split('\n')[0].slice(0, 90) }
      await ctx.esperar(300);
      const ok = !err && await page.evaluate(llego);
      if (!ok) f.push(`inicio: ${que} no anda (${err || await page.evaluate(() => 'quedó en ' + ((document.querySelector('.page.active') || {}).id || '?'))})`);
    };
    const pag = id => new Function(`return !!document.querySelector('#${id}.active')`);
    await ir('#miH .cont', pag('dashboard'), 'Continuar');
    await ir('#miH .md.carrera .b2', pag('newcareer'), 'Nueva partida');
    await ir('#miH .md.carrera .b1', pag('saves'), 'Cargar partida');
    await ir('#miH .prx', pag('dashboard'), 'Próximo partido');
    await ir('#miH .md.torneos', () => /Torneos personalizados/i.test((document.querySelector('#miH .hero h1') || {}).textContent || '') && !!document.querySelector('#miH .md.torneos.sel .bts .b1'), 'elegir Torneo (portada con Cargar / Nueva)');
    await ir('#miH .md.federacion', () => /Modo Federación/i.test((document.querySelector('#miH .hero h1') || {}).textContent || ''), 'elegir Federación');
    await casa(page, ctx);
    return f;
  }
};
