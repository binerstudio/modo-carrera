/* 6. Alineaciones — diseno/objetivo/alineaciones-h.jpg, alineaciones-v.jpg (la otra vista de la previa)
   #fxPrev.en-s-alineaciones: dos paneles enfrentados (escudo, nombre, local / visitante y formación; 11 titulares con la
   posición en color, el nombre y la media). Horizontal: figuras a los costados y los 5 botones redondos. Vertical: sin
   figuras; Comparación (media, ataque, mediocampo, defensa: MCMotor.fuerzas) y clima, césped, árbitro y química. */
import { abrirPrevia } from './_ayudas.mjs';
const A = '#fxPrev.en-s-alineaciones';
export default {
  nombre: 'alineaciones', necesita: 'carrera', sinBarras: true, fondo: 'previa',
  async pasos(page, ctx) { await abrirPrevia(page); await page.evaluate(() => FXP.vista('ali')); await ctx.esperar(300) },
  async salir(page) { await page.evaluate(() => { try { FXP.vista('previa') } catch (e) { } }) },
  bloques: [`${A} .en-band`, `${A} .en-ptabs`, `${A} .en-lus`, `${A} .en-lu`, `${A} .en-cmp`, `${A} .en-inf4`, `${A} .en-dock .en-go`],
  async revisar(page, ctx) {
    const f = [], V = await page.evaluate(() => {
      const p = document.querySelector('#fxPrev.en-s-alineaciones'); if (!p) return null;
      const ve = e => !!e && e.getBoundingClientRect().height > 0 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
      return { paneles: [...p.querySelectorAll('.en-lu')].map(c => ({ filas: c.querySelectorAll('.en-lur').length, escudo: !!c.querySelector('.en-luh img,.en-luh svg'), lado: (c.querySelector('.en-luh small') || {}).textContent || '',
          colores: [...new Set([...c.querySelectorAll('.en-lur i')].map(i => getComputedStyle(i).backgroundColor))], medias: [...c.querySelectorAll('.en-lur b')].filter(b => /^\d+$/.test(b.textContent.trim())).length })),
        figuras: [...p.querySelectorAll('.en-fig')].filter(ve).length, cmp: [...p.querySelectorAll('.en-cmp .en-stt small')].filter(ve).map(s => s.textContent.trim()),
        datos: [...p.querySelectorAll('.en-inf4 .en-kpi')].filter(ve).length, rb: ve(p.querySelector('.en-rb')), dock: ve(p.querySelector('.en-dock')),
        vistas: [...p.querySelectorAll('.en-ptabs button')].map(b => b.textContent.trim().toUpperCase() + (b.classList.contains('en-on') ? '*' : '')) };
    });
    if (!V) return ['alineaciones: no está #fxPrev.en-s-alineaciones'];
    if (V.paneles.length !== 2) return [`alineaciones: hay ${V.paneles.length} paneles de titulares (van 2)`];
    if (!V.paneles.every(c => c.filas === 11 && c.escudo && c.medias === 11)) f.push(`alineaciones: cada panel lleva escudo y 11 titulares con su media (${JSON.stringify(V.paneles.map(c => [c.filas, c.escudo, c.medias]))})`);
    if (!/Local/.test(V.paneles[0].lado) || !/Visitante/.test(V.paneles[1].lado)) f.push(`alineaciones: local a la izquierda y visitante a la derecha (${V.paneles.map(c => c.lado).join(' / ')})`);
    const PC = ['rgb(240, 160, 60)', 'rgb(77, 163, 255)', 'rgb(62, 207, 110)', 'rgb(229, 72, 77)'];
    if (!V.paneles.every(c => c.colores.length >= 3 && c.colores.every(x => PC.includes(x)))) f.push(`alineaciones: la posición va en color por línea: arquero naranja, defensa azul, medio verde, ataque rojo (${V.paneles.map(c => c.colores.join(' ')).join(' / ')})`);
    if (V.vistas.join() !== 'PREVIA,ALINEACIONES*') f.push(`alineaciones: las pestañas chicas son ${V.vistas.join()}`);
    if (ctx.vertical) {
      if (V.figuras) f.push('alineaciones: en vertical van los dos paneles sin figuras');
      if (V.cmp[0] !== 'MEDIA' || V.cmp.length !== 4) f.push(`alineaciones: Comparación con media, ataque, mediocampo y defensa (${V.cmp.join(', ')})`);
      if (V.datos !== 4) f.push(`alineaciones: van los 4 datos del partido (clima, césped, árbitro, química): hay ${V.datos}`);
      if (!V.dock || V.rb) f.push('alineaciones: en vertical va la barra fija de la previa');
    } else {
      if (V.figuras !== 2) f.push(`alineaciones: en horizontal van las figuras a los costados (${V.figuras})`);
      if (!V.rb || V.dock || V.cmp.length) f.push('alineaciones: en horizontal van los 5 botones redondos y no la Comparación');
    }
    /* la pestaña PREVIA vuelve, con un clic real */
    try { await page.click('#fxPrev .en-ptabs button:nth-child(1)', { timeout: 3000 }); await ctx.esperar(300);
      if (!await page.evaluate(() => !!document.querySelector('#fxPrev.en-s-previa'))) f.push('alineaciones: la pestaña PREVIA no vuelve a la previa');
      await page.click('#fxPrev .en-ptabs button:nth-child(2)', { timeout: 3000 }); await ctx.esperar(300);
    } catch (e) { f.push('alineaciones: clic: ' + String(e.message).split('\n')[0].slice(0, 160)) }
    return f;
  }
};
