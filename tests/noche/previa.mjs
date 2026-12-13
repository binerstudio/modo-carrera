/* 4. Previa — diseno/objetivo/previa-h.jpg, previa-v.jpg (el próximo partido de la carrera: Liga, fecha 4)
   #fxPrev.en-r.en-main.en-s-previa (js/fifa/partido.js): banda LOCAL ╳ VISITANTE, pestañas chicas PREVIA / ALINEACIONES,
   una figura por equipo, escudos + competición + estadio + clima en el centro y los 5 botones redondos (horizontal) o la
   barra fija de abajo con ¡A JUGAR! levantado (vertical). La hora no va: el juego no tiene hora de partido. */
import { abrirPrevia, cerrarCapas } from './_ayudas.mjs';
const P = '#fxPrev.en-s-previa';
export default {
  nombre: 'previa', necesita: 'carrera', sinBarras: true, fondo: 'previa',
  async pasos(page, ctx) { ctx.memo.previa = await abrirPrevia(page); await ctx.esperar(300) },
  async salir(page) { await page.evaluate(() => { try { closeModal() } catch (e) { } }) },
  /* lo que se ve en vertical (su alto no se achica en 390x664 ni en 375x550) */
  bloques: [`${P} .en-band`, `${P} .en-ptabs`, `${P} .en-mid .en-cr`, `${P} .en-mid h3`, `${P} .en-figs`, `${P} .en-fig`, `${P} .en-dock .en-go`],
  async revisar(page, ctx) {
    const f = [], V = await page.evaluate(() => {
      const p = document.getElementById('fxPrev'); if (!p) return null;
      const ve = e => !!e && e.getBoundingClientRect().height > 0 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
      const R = e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), b: Math.round(r.bottom) } };
      const bar = [...p.querySelectorAll('.en-rb,.en-dock')].find(ve), bts = bar ? [...bar.children].filter(b => b.tagName === 'BUTTON').map(b => ({ t: b.textContent.trim().toUpperCase(), w: R(b.querySelector('span') || b).w })) : [];
      const figs = [...p.querySelectorAll('.en-fig')].filter(ve);
      return { raiz: p.className, tema: p.getAttribute('data-tema'), equipos: [...p.querySelectorAll('.en-band b')].map(x => x.textContent.trim()).filter(Boolean),
        figuras: figs.length, figFoto: figs.map(x => getComputedStyle(x.querySelector('.en-im')).backgroundImage + (x.querySelector('.en-im img') ? ' pack' : '')),
        figTinte: figs.map(x => x.querySelector('.en-im.en-pk') ? 'pack' : getComputedStyle(x.querySelector('.en-im'), '::after').mixBlendMode),
        escudos: [...p.querySelectorAll('.en-mid .en-cr img')].filter(ve).map(i => R(i).w), z: document.documentElement.classList.contains('en-acostado') ? +getComputedStyle(document.documentElement).getPropertyValue('--en-z') || 1 : 1, comp: (p.querySelector('.en-mid h3') || {}).textContent || '', lugar: (p.querySelector('.en-mid p') || {}).textContent || '',
        vistas: [...p.querySelectorAll('.en-ptabs button')].map(b => b.textContent.trim().toUpperCase() + (b.classList.contains('en-on') ? '*' : '')),
        barra: bar ? bar.className : '', fija: bar ? getComputedStyle(bar).position : '', barraB: bar ? R(bar).b : 0, bts,
        volver: ve(p.querySelector('.en-help button')), header: ve(document.querySelector('body>header')), nav: ve(document.querySelector('nav.nav')), vieja: ve(document.getElementById('m12M')) };
    });
    if (!V) return ['previa: no se abrió la previa (#fxPrev)'];
    if (!/\ben-r\b/.test(V.raiz) || !/\ben-main\b/.test(V.raiz) || V.tema !== 'fijo') f.push(`previa: la raíz no es en-r en-main con data-tema="fijo" (${V.raiz})`);
    if (V.equipos.length !== 2) f.push(`previa: la banda LOCAL ╳ VISITANTE lleva ${V.equipos.length} nombres`);
    if (V.figuras !== 2) f.push(`previa: van 2 figuras (hay ${V.figuras})`);
    if (!V.figFoto.every(x => /jugador-brazos-v|pack/.test(x))) f.push(`previa: la figura no es jugador-brazos-v ni la foto del pack (${V.figFoto.join(' / ')})`);
    if (!V.figTinte.every(x => x === 'color' || x === 'pack')) f.push(`previa: la figura no va teñida con el color del club (${V.figTinte.join()})`);
    if (V.escudos.length !== 2 || !V.escudos.every(w => Math.abs(w - (ctx.vertical ? 84 : 128) * V.z) <= 1)) f.push(`previa: los 2 escudos miden ${V.escudos.join(', ')} (van ${ctx.vertical ? 84 : 128} px)`);
    if (!V.comp.trim() || !/Estadio|Cancha/.test(V.lugar)) f.push(`previa: falta la competición o el estadio («${V.comp}» / «${V.lugar}»)`);
    if (V.vistas.join() !== 'PREVIA*,ALINEACIONES') f.push(`previa: las pestañas chicas son ${V.vistas.join() || '(ninguna)'}`);
    if (V.header || V.nav || V.vieja) f.push('previa: sin barra superior ni pestañas (y sin la página vieja del partido)');
    const nb = V.bts.map(b => b.t);
    if (!(nb.length === 5 && /CAMISETA/.test(nb[0]) && /ESTADIO/.test(nb[1]) && /A JUGAR/.test(nb[2]) && /PLAN DE JUEGO/.test(nb[3]) && /AJUSTES/.test(nb[4]))) f.push(`previa: los 5 botones son ${nb.join(', ')}`);
    else if (!(V.bts[2].w > Math.max(V.bts[0].w, V.bts[1].w, V.bts[3].w, V.bts[4].w))) f.push('previa: ¡A JUGAR! no es el botón más grande');
    if (ctx.vertical) { if (!/en-dock/.test(V.barra) || V.fija !== 'fixed' || Math.abs(V.barraB - ctx.alto) > 1) f.push(`previa: en vertical los botones van en la barra fija de abajo (${V.barra} ${V.fija} ${V.barraB})`) }
    else { if (!/en-rb/.test(V.barra)) f.push(`previa: en horizontal van los 5 botones redondos (${V.barra})`); if (ctx.horizontal && !V.volver) f.push('previa: falta Volver abajo a la izquierda') }

    /* los controles, con clics reales (la lógica no cambia: cada uno llama a lo que ya existía) */
    const B = ctx.vertical ? '#fxPrev .en-dock' : '#fxPrev .en-rb', clic = async s => { await page.click(s, { timeout: 3000 }); await ctx.esperar(350) };
    const ver = () => page.evaluate(() => ({ pagina: (document.querySelector('.page.active') || {}).id, previa: !!document.getElementById('fxPrev'), menu: (e => !!e && e.checkVisibility())(document.querySelector('#sheet .vp #vpJugar')), kits: document.querySelectorAll('#sheet .en-kits svg').length, dat: document.querySelectorAll('#sheet .en-dat>div').length, fase: typeof match !== 'undefined' && match ? match.phase : '', ali: !!document.querySelector('#fxPrev.en-s-alineaciones') }));
    const volver = async () => { await cerrarCapas(page); await page.evaluate(() => { if ((document.querySelector('.page.active') || {}).id !== 'match') go('match'); try { FXP.vista('previa') } catch (e) { } }); await ctx.esperar(350) };
    try {
      await page.evaluate(() => { window.__vpLlamado = 0; const o = window.mcVerPartido; window.__vpO = o; window.mcVerPartido = function () { window.__vpLlamado++; return o.apply(this, arguments) } });
      await clic(`${B} .en-go`); let r = await ver(), n = await page.evaluate(() => { window.mcVerPartido = window.__vpO; return window.__vpLlamado });
      if (!n || !r.menu || r.fase !== 'pre') f.push(`previa: ¡A JUGAR! no abre el menú del partido (${JSON.stringify(r)})`);
      await clic('#vpCancelar'); r = await ver(); if (!r.previa || r.menu) f.push('previa: Cancelar en el menú no vuelve a la previa');
      await clic(`${B} button:nth-child(1)`); r = await ver(); if (r.kits !== 2) f.push(`previa: Camiseta no abre las camisetas del partido (${r.kits})`); await volver();
      await clic(`${B} button:nth-child(2)`); r = await ver(); if (r.dat < 2) f.push(`previa: Estadio no abre los datos del estadio (${r.dat})`); await volver();
      await clic('#fxPrev .en-ptabs button:nth-child(2)'); r = await ver(); if (!r.ali) f.push('previa: la pestaña ALINEACIONES no cambia de vista'); await volver();
      await clic(`${B} button:nth-child(4)`); r = await ver(); if (r.pagina !== 'tactics') f.push(`previa: Plan de juego no lleva a Tácticas (${r.pagina})`); await volver();
      await clic(`${B} button:nth-child(5)`); r = await page.evaluate(() => !!document.querySelector('#mcCta,.page.active#more')); if (!r) f.push('previa: Ajustes no abre los ajustes'); await volver();
      if (ctx.horizontal) { await clic('#fxPrev .en-help button'); r = await ver(); if (r.pagina === 'match') f.push('previa: Volver no sale de la previa'); await volver() }
      r = await ver(); if (!r.previa || r.fase !== 'pre') f.push(`previa: después de los clics no se volvió a la previa (${JSON.stringify(r)})`);
    } catch (e) { f.push('previa: clic: ' + String(e.message).split('\n')[0].slice(0, 160)); await volver() }
    return f;
  }
};
