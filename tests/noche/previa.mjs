/* 4. Previa — diseno/objetivo/previa-h.jpg, previa-v.jpg (el próximo partido de la carrera: Liga, fecha 4) */
import { abrirPrevia } from './_ayudas.mjs';
export default {
  nombre: 'previa', necesita: 'carrera', sinBarras: true, fondo: 'previa',
  async pasos(page, ctx) { ctx.memo.previa = await abrirPrevia(page); await ctx.esperar(300) },
  async salir(page) { await page.evaluate(() => { try { closeModal() } catch (e) { } }) },
  bloques: ['#fxPrev .vs .cr', '#fxPrev .bts .cb.jug'],
  async revisar(page) {
    const f = [], V = await page.evaluate(() => { const p = document.getElementById('fxPrev'); if (!p) return null;
      const bts = [...p.querySelectorAll('.bts .cb')].map(b => ({ t: b.textContent.trim().toUpperCase(), w: Math.round(b.getBoundingClientRect().width) }));
      return { equipos: [...p.querySelectorAll('.bar .t')].map(x => x.textContent.trim()), figuras: p.querySelectorAll('.fig').length, escudos: p.querySelectorAll('.vs .cr').length, bts, vistas: [...p.querySelectorAll('.vt button')].map(b => b.textContent.trim().toUpperCase()) } });
    if (!V) return ['previa: no se abrió la previa (#fxPrev)'];
    if (V.equipos.length !== 2 || V.figuras !== 2 || V.escudos !== 2) f.push(`previa: banda LOCAL ╳ VISITANTE, 2 figuras y 2 escudos (${V.equipos.length} / ${V.figuras} / ${V.escudos})`);
    if (V.vistas.join() !== 'PREVIA,ALINEACIONES') f.push(`previa: las pestañas chicas son ${V.vistas.join() || '(ninguna)'}`);
    const nb = V.bts.map(b => b.t);
    if (!(nb.length === 5 && /CAMISETA/.test(nb[0]) && /ESTADIO/.test(nb[1]) && /A JUGAR/.test(nb[2]) && /PLAN DE JUEGO/.test(nb[3]) && /AJUSTES/.test(nb[4]))) f.push(`previa: los 5 botones son ${nb.join(', ')}`);
    else if (!(V.bts[2].w > Math.max(V.bts[0].w, V.bts[1].w, V.bts[3].w, V.bts[4].w))) f.push('previa: ¡A JUGAR! no es el botón más grande');
    /* la lógica no cambia: ¡A JUGAR! llama a mcVerPartido y abre el mismo menú del partido */
    const J = await page.evaluate(async () => { let llamado = false; const o = window.mcVerPartido; window.mcVerPartido = function () { llamado = true; return o.apply(this, arguments) }; const b = document.querySelector('#fxPrev .bts .cb.jug'); if (b) b.click(); await new Promise(r => setTimeout(r, 400)); window.mcVerPartido = o;
      const r = { llamado, menu: !!document.querySelector('#sheet .vp'), jugar: !!document.querySelector('#sheet .vp #vpJugar'), opciones: document.querySelectorAll('#sheet .vp .vp-op').length }; try { closeModal() } catch (e) { } return r });
    if (!J.llamado || !J.menu || !J.jugar || J.opciones < 2) f.push(`previa: ¡A JUGAR! no abre el menú del partido (${JSON.stringify(J)})`);
    return f;
  }
};
