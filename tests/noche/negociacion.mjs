/* 9. Negociación — diseno/objetivo/negociacion-h.jpg, negociacion-v.jpg
   Una negociación real: el primer jugador de la lista del mercado (MC12.nego). La pantalla es #enNg (js/fifa/fichajes.js):
   a la izquierda la ficha (foto, media en rombo, valor, salario y contrato; en horizontal, el informe y el historial) y a la
   derecha «Tu oferta» (tipo, monto, contrato y salario con − / +, probabilidad del club y del jugador, resumen, Cancelar y Enviar).
   El #m12N de la 12.x queda vivo y oculto. `revisar` comprueba los bloques y repite los clics de verdad (− / +, Compra / Préstamo,
   seguir, Enviar oferta abre la ventana de la negociación, Cancelar vuelve al mercado). */
const LEER = () => { const R = document.getElementById('enNg'); if (!R) return null; const ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility({ checkVisibilityCSS: true });
  const q = s => R.querySelector(s), qa = s => [...R.querySelectorAll(s)], tx = s => ((q(s) || {}).textContent || '').trim(), W = document.documentElement.clientWidth;
  const ph = q('.en-hero .en-ph'), img = ph && ph.querySelector('img');
  return { pagina: (document.querySelector('.page.active') || {}).id, ve: ve(R) && !R.hidden, viejoOculto: !ve(document.getElementById('m12N')), tema: R.getAttribute('data-tema'),
    nombre: tx('.en-hero h2'), media: tx('.en-dia b'), foto: !!ph && (img ? img.complete && img.naturalWidth > 0 : /assets\/ui\/jugador-busto/.test(getComputedStyle(ph).backgroundImage)),
    st3: qa('.en-st3 small').map(s => s.textContent), st3b: qa('.en-st3 b').filter(b => /\d|—/.test(b.textContent)).length,
    informe: ve(q('.en-fi .en-blk')), campos: qa('.en-opt h5').filter(ve).map(h => h.textContent), monto: tx('[data-k="fee"] b'), anos: tx('[data-k="anos"] b'),
    tipo: tx('.en-sg .en-on'), prob: qa('.en-rowm').filter(ve).map(r => r.textContent), sum: tx('.en-sum'), enviar: tx('.en-acts2 .en-y'), cancelar: ve(q('.en-acts2 .en-btn:not(.en-y)')),
    seguido: !!q('.en-hero .en-st.en-on'), fuera: qa('*').filter(e => ve(e) && e.getBoundingClientRect().right > W + 1).length } };
export default {
  nombre: 'negociacion', necesita: 'carrera',
  async pasos(page, ctx) {
    ctx.memo.nego = await page.evaluate(async () => { go('market'); try { MC12.k2Tab('buy') } catch (e) { } await new Promise(r => setTimeout(r, 200));
      const b = document.querySelector('#market [onclick*="MC12.nego("]'), id = b ? (/nego\('([^']+)'\)/.exec(b.getAttribute('onclick')) || [])[1] : null, d = mcDB(), o = (id && d.byId && d.byId.get(id)) || d.list.find(x => x.id === id) || d.list.find(x => x.club !== career.club);
      MC12.nego(o.id); return { id: o.id, nombre: o.name, club: o.club } });
    await ctx.esperar(350);
  },
  async salir(page) { await page.evaluate(() => { try { closeModal() } catch (e) { } go('market') }) },
  /* lo que se ve en el celular parado (su alto no puede achicarse en 390x664 ni en 375x550) */
  bloques: ['#enNg .en-hero', '#enNg .en-st3', '#enNg .en-of .en-hd', '#enNg .en-opt', '#enNg .en-stp', '#enNg .en-of .en-blk', '#enNg .en-sum', '#enNg .en-acts2'],
  async revisar(page, ctx) {
    const f = [], N = await page.evaluate(LEER);
    if (!N || !N.ve) return ['negociacion: no se abrió la negociación (#enNg)'];
    if (N.pagina !== 'negos') f.push(`negociacion: la pantalla activa es ${N.pagina}`);
    if (!N.viejoOculto) f.push('negociacion: el #m12N de la 12.x sigue a la vista junto al render nuevo');
    if (N.tema !== 'fijo') f.push('negociacion: la raíz #enNg no lleva data-tema="fijo"');
    if (ctx.memo.nego && !N.nombre.toLowerCase().includes(String(ctx.memo.nego.nombre).split(' ').pop().toLowerCase())) f.push(`negociacion: no muestra al jugador (${ctx.memo.nego.nombre} / ${N.nombre})`);
    if (!/^\d{2}$/.test(N.media) || !N.foto) f.push(`negociacion: la ficha no tiene media en rombo o foto (${N.media}, ${N.foto})`);
    if (N.st3.join('|') !== 'VALOR|SALARIO ACTUAL|CONTRATO' || N.st3b !== 3) f.push(`negociacion: los tres datos son ${N.st3.join(', ')}`);
    /* el informe del ojeador: en horizontal, dentro de la ficha; en el celular parado, en el panel de abajo de la oferta (.en-ngx) */
    const inf = await page.evaluate(() => { const R = document.getElementById('enNg'), ve = e => !!e && e.checkVisibility({ checkVisibilityCSS: true }), fi = R.querySelector('.en-fi .en-blk'), nx = R.querySelector('.en-ngx .en-blk'), of = R.querySelector('.en-of');
      return { fi: ve(fi), nx: ve(nx), debajo: !!nx && !!of && nx.getBoundingClientRect().top >= of.getBoundingClientRect().bottom - 1, alto: document.documentElement.scrollHeight - innerHeight } });
    if (ctx.vertical ? !(inf.nx && inf.debajo && !inf.fi) : !(inf.fi && !inf.nx)) f.push(`negociacion: el informe del ojeador no está donde va (${JSON.stringify(inf)})`);
    if (N.campos.join('|') !== 'Tipo de operación|Monto|Contrato|Salario anual') f.push(`negociacion: los campos de la oferta son ${N.campos.join(', ')}`);
    if (N.prob.length !== 2 || !N.prob.every(t => /\d+ %$/.test(t))) f.push(`negociacion: la probabilidad no es club y jugador (${N.prob.join(' / ')})`);
    if (!/Pagás/.test(N.sum) || !/Te queda/.test(N.sum)) f.push('negociacion: el resumen no dice lo que se paga y lo que queda');
    if (N.enviar !== 'Enviar oferta' || !N.cancelar) f.push('negociacion: faltan Cancelar y Enviar oferta');
    if (N.fuera) f.push(`negociacion: ${N.fuera} elementos se salen del ancho`);
    /* clics de verdad (lo de la 12.x: MC12.nAdj, MC12.nYears, MC12.nType, MC12.seg, MC12.nSend; Cancelar = volver al mercado) */
    const leer = () => page.evaluate(LEER), cl = async s => { await page.click('#enNg ' + s); await page.waitForTimeout(120); return leer() };
    let x = await cl('[data-k="fee"] button:last-child'); if (x.monto === N.monto) f.push('negociacion: + del monto no cambia el monto');
    x = await cl('[data-k="fee"] button:first-child'); if (x.monto !== N.monto) f.push(`negociacion: − del monto no vuelve (${N.monto} → ${x.monto})`);
    x = await cl('[data-k="anos"] button:last-child'); if (x.anos === N.anos) f.push('negociacion: + del contrato no cambia los años');
    x = await cl('[data-k="anos"] button:first-child'); if (x.anos !== N.anos) f.push('negociacion: − del contrato no vuelve');
    x = await cl('.en-sg button:last-child'); if (x.tipo !== 'Préstamo' || x.campos.includes('Monto') || x.enviar !== 'Armar préstamo') f.push(`negociacion: Préstamo no cambia la oferta (${JSON.stringify(x.campos)})`);
    x = await cl('.en-sg button:first-child'); if (x.tipo !== 'Compra' || !x.campos.includes('Monto')) f.push('negociacion: Compra no vuelve');
    x = await cl('.en-hero .en-st'); const y = await cl('.en-hero .en-st'); if (x.seguido === y.seguido || y.seguido !== N.seguido) f.push('negociacion: la estrella no sigue / deja de seguir');
    await page.click('#enNg .en-acts2 .en-y'); await page.waitForTimeout(250);
    if (!await page.evaluate(() => { const s = document.getElementById('sheet'); return !!s && s.getClientRects().length > 0 && /OFERTA AL CLUB|CONTRATO CON EL JUGADOR|cortó/.test(s.textContent) })) f.push('negociacion: Enviar oferta no abre la negociación con el club');
    await page.evaluate(() => { try { closeModal() } catch (e) { } }); await page.waitForTimeout(150);
    await page.click('#enNg .en-acts2 .en-btn:not(.en-y)'); await page.waitForTimeout(200);
    if (await page.evaluate(() => (document.querySelector('.page.active') || {}).id) !== 'market') f.push('negociacion: Cancelar no vuelve al mercado');
    await page.evaluate(id => { MC12.nego(id) }, ctx.memo.nego && ctx.memo.nego.id); await page.waitForTimeout(250);
    /* las otras vistas de Negociaciones se abren desde #enSub (Renovaciones, Cedidos) y «Negociaciones» vuelve a #enNg */
    const vis = s => page.evaluate(s => { const e = document.querySelector(s); return !!e && !e.hidden && e.checkVisibility({ checkVisibilityCSS: true }) }, s);
    for (const [t, fila] of [['Renovaciones', '.en-l-renov'], ['Cedidos', '.en-hd']]) {
      const b = page.locator('#enSub button', { hasText: t }).first();
      if (!await b.count()) { f.push(`negociacion: #enSub no tiene ${t}`); continue }
      await b.scrollIntoViewIfNeeded(); await b.click(); await page.waitForTimeout(300);
      if (!await vis('#enNo') || await vis('#enNg') || !await vis('#enNo ' + fila)) f.push(`negociacion: ${t} (#enSub) no muestra su lista en #enNo`);
    }
    { const b = page.locator('#enSub button', { hasText: 'Negociaciones' }).first(); await b.scrollIntoViewIfNeeded(); await b.click(); await page.waitForTimeout(350);
      if (!await vis('#enNg') || await vis('#enNo')) f.push('negociacion: «Negociaciones» (#enSub) no vuelve a la negociación') }
    /* la lista de objetivos / sugeridos de la 12.x (#m12N .oi2): existe y un clic cambia de jugador */
    const ob = await page.evaluate(() => document.querySelectorAll('#m12N .ob2 .oi2').length);
    if (ob) {
      const s = ctx.vertical ? '#enNg .en-ngx .en-oi' : '#enNg .en-fi .en-oi', n = await page.locator(s).count();
      if (n !== ob) f.push(`negociacion: la lista de objetivos tiene ${n} filas y la 12.x ${ob}`);
      const otra = page.locator(s + ':not(.en-on)').first(), antes = (await leer()).nombre;
      if (await otra.count()) { await otra.scrollIntoViewIfNeeded(); await otra.click(); await page.waitForTimeout(350); const d = await leer(); if (!d.ve || d.nombre === antes) f.push('negociacion: un clic en otro objetivo no cambia de jugador') }
      await page.evaluate(id => { MC12.nego(id); scrollTo(0, 0) }, ctx.memo.nego && ctx.memo.nego.id); await page.waitForTimeout(250);
    }
    return f;
  }
};
