/* 13. Jugar — diseno/objetivo/jugar-h.jpg, jugar-v.jpg (la pestaña JUGAR del inicio, con partida guardada)
   Raíz: #miH .en-r.en-s-jugar (js/inicio/inicio.js). Horizontal: Modo carrera y Torneo (.en-j1), Ligas con filtros, buscador
   y Ver todas (.en-lb2.lh), la grilla de 7 columnas (.en-lgs > .en-lg.lc) y Mis títulos (.en-strip.tit).
   Vertical: la tarjeta de la carrera (.en-jh), Torneo y Mis títulos (.en-j2), Ligas, buscador, filtros y la grilla de 3 columnas. */
import { torneosDeEjemplo } from './_ayudas.mjs';
const R = '#miH .en-s-jugar';
const casa = (page, ctx) => page.evaluate(() => { try { closeModal() } catch (e) { } try { MCTitulos.cerrar() } catch (e) { } go('home'); MCInicio.modo('carrera'); MCInicio.tab('jugar'); MCInicio.region('todas'); scrollTo(0, 0) }).then(() => ctx.esperar(200));
export default {
  nombre: 'jugar', necesita: 'carrera',
  async pasos(page, ctx) { await torneosDeEjemplo(page); await page.evaluate(() => { go('home'); MCInicio.modo('carrera'); MCInicio.tab('jugar') }); await ctx.esperar(300) },
  async salir(page) { await page.evaluate(() => { try { MCTitulos.cerrar() } catch (e) { } go('home'); MCInicio.region('todas'); MCInicio.tab('inicio') }) },
  bloques: ['#miH .md.carrera', '#miH .md.torneos', '#miH .lc'],
  async revisar(page, ctx) {
    const f = [], J = await page.evaluate(R => {
      const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility(), r = e => e.getBoundingClientRect();
      const L = [...document.querySelectorAll(`${R} .lc`)].filter(ve);
      return { ligas: L.length, cols: new Set(L.map(e => Math.round(r(e).left))).size, logos: L.filter(e => e.querySelector('img')).length,
        titulos: ve(document.querySelector('#miH .tit')), activa: ((document.querySelector('#miH .fx-tabs .on') || {}).textContent || '').trim().toUpperCase(),
        filtros: [...document.querySelectorAll(`${R} .en-chips button`)].filter(ve).map(b => b.textContent.trim()), buscador: ve(document.querySelector(`${R} .en-fld`)), verTodas: ve(document.querySelector('#miH .lh a')),
        barra: ve(document.querySelector(`${R} .en-jh .en-mt`)), cont: ve(document.querySelector('#miH .cont')),
        altoLiga: L[0] ? +r(L[0]).height.toFixed(1) : 0,
        club: (() => { const c = document.querySelector(`${R} .en-tile .en-club`), t = c && c.parentNode.querySelector('.en-tt'); return ve(c) && ve(t) ? +(r(c).top - r(t).bottom).toFixed(1) : null })() };
    }, R);
    if (J.activa !== 'JUGAR') f.push(`jugar: la sección activa es ${J.activa || '(ninguna)'}`);
    const cols = ctx.vertical ? 3 : 7;
    if (J.ligas < cols * 2 - (ctx.vertical ? 0 : 0) && J.ligas < 6) f.push(`jugar: se ven ${J.ligas} ligas`);
    if (J.cols !== cols) f.push(`jugar: la grilla de ligas tiene ${J.cols} columnas (van ${cols})`);
    if (J.logos < J.ligas) f.push(`jugar: ${J.ligas - J.logos} ligas sin logo`);
    if (J.filtros.join() !== 'Todas,Europa,América,Resto del mundo') f.push(`jugar: los filtros por región son ${J.filtros.join() || '(ninguno)'}`);
    if (!J.buscador || !J.verTodas) f.push('jugar: falta el buscador o «Ver todas»');
    if (!J.titulos) f.push('jugar: falta «Mis títulos»');
    if (!J.cont) f.push('jugar: Modo carrera no lleva Continuar');
    if (ctx.vertical && !J.barra) f.push('jugar: vertical sin la barra de avance de la temporada');
    /* medidas de la guía: en el celular las ligas miden 129 px de alto (eran 128); en horizontal el club de Modo carrera va 8 px bajo el título (iba a 10).
       En el celular acostado la composición va escalada: ahí no se mide */
    if (ctx.vertical && Math.abs(J.altoLiga - 129) > .6) f.push(`jugar: en el celular las ligas miden ${J.altoLiga} px de alto (van 129)`);
    if (!ctx.vertical && !ctx.acostado && J.club != null && Math.abs(J.club - 8) > .6) f.push(`jugar: el club de Modo carrera queda ${J.club} px bajo el título (van 8)`);
    /* la lógica no cambia (clic real) */
    const ir = async (sel, llego, que) => {
      await casa(page, ctx); const loc = page.locator(sel).first(); let err = '';
      try { await loc.scrollIntoViewIfNeeded({ timeout: 2000 }); await loc.click({ timeout: 2500 }) } catch (e) { err = String(e.message).split('\n')[0].slice(0, 90) }
      await ctx.esperar(300);
      const ok = !err && await page.evaluate(llego);
      if (!ok) f.push(`jugar: ${que} no anda (${err || await page.evaluate(() => 'quedó en ' + ((document.querySelector('.page.active') || {}).id || '?'))})`);
    };
    await ir('#miH .lc', () => !!document.querySelector('#newcareer.active') && !!document.getElementById('country').value, 'una liga (→ sus equipos)');
    await ir('#miH .lh a', () => !!document.querySelector('#newcareer.active') && !!document.getElementById('mc10Q'), '«Ver todas»');
    await ir(`${R} .en-fld`, () => !!document.querySelector('#newcareer.active') && !!document.getElementById('mc10Q'), 'el buscador');
    await ir('#miH .tit', () => { const a = !!document.getElementById('ebTit'); try { MCTitulos.cerrar() } catch (e) { } return a }, '«Mis títulos»');
    await ir(`${R} .en-chips button >> nth=1`, () => { const L = [...document.querySelectorAll('#miH .lc')]; return L.length > 0 && L.every(e => MC10.regOf(e.dataset.p) === 'Europa') }, 'el filtro Europa');
    await casa(page, ctx);
    return f;
  }
};
