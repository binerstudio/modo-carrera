/* 1. Inicio — diseno/objetivo/inicio-h.jpg, inicio-v.jpg
   Con partida guardada (River Plate, Fecha 4), un torneo y una federación de ejemplo, como la maqueta. */
import { torneosDeEjemplo, federacionDeEjemplo } from './_ayudas.mjs';
const TITULOS = ['MODO CARRERA', 'PRÓXIMO PARTIDO', 'PARTIDO RÁPIDO', 'TORNEO', 'ONLINE', 'FEDERACIÓN'];
export default {
  nombre: 'inicio', necesita: 'carrera',
  async pasos(page, ctx) {
    await torneosDeEjemplo(page); await federacionDeEjemplo(page);
    await page.evaluate(() => { go('home'); MCInicio.tab('inicio') }); await ctx.esperar(300);
  },
  async salir() { },
  bloques: ['#miH .fx-tile.sel', '#miH .fx-tile.prx'],
  async revisar(page, ctx) {
    const f = [], I = await page.evaluate(() => {
      const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility();
      return { tabs: [...document.querySelectorAll('#miH .fx-tabs button')].filter(ve).map(b => b.textContent.trim().toUpperCase()),
        mosaicos: [...document.querySelectorAll('#miH .fx-tile')].filter(ve).map(t => { const r = t.getBoundingClientRect(); return { t: ((t.querySelector('h1,h2') || {}).textContent || '').trim().toUpperCase(), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } }),
        continuar: ve(document.querySelector('#miH .cont')), club: typeof career !== 'undefined' && career ? career.club : '', texto: (document.querySelector('#miH') || {}).innerText || '', W: document.documentElement.clientWidth };
    });
    if (I.tabs.join() !== 'INICIO,JUGAR,ONLINE,FEDERACIÓN,PERSONALIZAR') f.push(`inicio: las secciones son ${I.tabs.join() || '(ninguna)'}`);
    if (I.mosaicos.length !== 6 || !TITULOS.every(t => I.mosaicos.some(m => m.t === t))) f.push(`inicio: los 6 mosaicos son ${I.mosaicos.map(m => m.t).join(', ') || '(ninguno)'}`);
    if (!I.continuar) f.push('inicio: con partida guardada no se ve Continuar');
    if (I.club && !I.texto.includes(I.club)) f.push(`inicio: Modo carrera no muestra el club (${I.club})`);
    const cols = new Set(I.mosaicos.map(m => m.x)).size;
    if (!ctx.vertical) { if (cols !== 2) f.push(`inicio: horizontal no es una grilla de 2 columnas (${cols})`) }
    else {
      /* vertical: Modo carrera y Próximo partido a todo el ancho; debajo, grilla de 2x2 */
      const o = I.mosaicos.slice().sort((a, b) => a.y - b.y || a.x - b.x), anchos = o.slice(0, 2).every(m => m.w >= I.W * .9), dos = o.length === 6 && new Set(o.slice(2).map(m => m.x)).size === 2 && o.slice(2).every(m => m.w < I.W * .55);
      if (!anchos || !dos) f.push('inicio: vertical no es Modo carrera + Próximo partido a todo el ancho y una grilla de 2x2');
      if (o.length && o[0].t !== 'MODO CARRERA') f.push(`inicio: vertical no arranca con Modo carrera (${o[0].t})`);
    }
    return f;
  }
};
