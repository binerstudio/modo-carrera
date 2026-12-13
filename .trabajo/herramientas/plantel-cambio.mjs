/* un cambio de verdad con clics: carta → Cambiar → MANDAR AL BANCO → ELEGIR, y que el render nuevo muestre el plantel como quedó */
export default async (page, u) => {
  await u.crear();
  const R = {}, ev = (f, a) => page.evaluate(f, a), vert = (await ev(() => innerWidth)) <= 600;
  const foto = () => ev(() => ({
    orden: career.players.map(p => p.id).join(','),
    cancha: [...document.querySelectorAll('#enPl .en-cards .en-card')].map(b => b.dataset.i + ':' + b.querySelector('.en-nm').textContent).join(' '),
    canchaBien: [...document.querySelectorAll('#enPl .en-cards .en-card')].every(b => b.querySelector('.en-nm').textContent === String(MC12.short(career.players[+b.dataset.i].name)) && b.querySelector('.en-ov').textContent === String(effRating(career.players[+b.dataset.i], slotGroups(career.formation)[+b.dataset.i]))),
    tiraBien: [...document.querySelectorAll('#enPl .en-subs .en-card')].every(b => b.querySelector('.en-nm').textContent === String(MC12.short(career.players[+b.dataset.i].name)) && zoneOf(+b.dataset.i) === 'bench'),
    tira: [...document.querySelectorAll('#enPl .en-subs .en-card')].map(b => b.dataset.i).join(','),
    elegido: [...document.querySelectorAll('#enPl .en-card.en-on')].map(b => b.dataset.i).join(','), ficha: (document.querySelector('#enPl .en-fi h2') || {}).textContent,
    grl: (document.querySelector('#enPl .en-grl b') || {}).textContent, grlJuego: String(avgRating()), modal: document.getElementById('modal').classList.contains('open') || getComputedStyle(document.getElementById('modal')).display !== 'none', hoja: document.body.classList.contains('fx-hoja'), pagina: (document.querySelector('.page.active') || {}).id
  }));
  const a = await foto();
  await page.locator('#enPl .en-cards .en-card[data-i="6"]').click(); await u.esperar(250);
  await page.locator('#enPl .en-fi .en-acts .en-btn').first().click(); await u.esperar(350);
  await page.locator('#sheet button', { hasText: 'MANDAR AL BANCO' }).click(); await u.esperar(350);
  R['lista de suplentes para elegir'] = await ev(() => document.querySelectorAll('#sheet .statsrow button').length);
  await page.locator('#sheet .statsrow button').first().click(); await u.esperar(400);
  /* si el juego pide confirmar (fuera de posición), se acepta */
  const conf = page.locator('#sheet button', { hasText: /CONFIRMAR|CAMBIAR IGUAL|ACEPTAR|SÍ/i }); if (await conf.count()) { await conf.first().click(); await u.esperar(400) }
  const b = await foto();
  R['el plantel cambió'] = a.orden !== b.orden ? 'OK' : 'FALLA (mismo orden)';
  R['la cancha muestra el plantel nuevo'] = b.canchaBien && b.cancha !== a.cancha ? 'OK (' + b.cancha.split(' ').slice(5, 8).join(' ') + ')' : 'FALLA ' + JSON.stringify([a.cancha, b.cancha, b.canchaBien]);
  R['la tira muestra los suplentes nuevos'] = b.tiraBien ? 'OK (' + b.tira + ')' : 'FALLA ' + b.tira;
  R['GRL de la barra = avgRating()'] = b.grl === b.grlJuego ? 'OK (' + b.grl + ')' : 'FALLA ' + b.grl + ' vs ' + b.grlJuego;
  R['queda en el equipo titular, sin ventana'] = b.pagina === 'squad' && !b.modal ? 'OK' + (vert ? (b.hoja ? ' (hoja abierta: ' + b.ficha + ')' : ' (hoja cerrada)') : ' (ficha: ' + b.ficha + ')') : 'FALLA ' + JSON.stringify(b);
  await page.screenshot({ path: `cap/plantel-cambio-${vert ? 'v' : 'h'}.png` });
  /* después del cambio todo sigue respondiendo */
  if (vert && b.hoja) { await page.locator('#enPl .en-fix').click(); await u.esperar(200) }
  await page.locator('#enPl .en-cards .en-card[data-i="3"]').click(); await u.esperar(250); const c = await foto();
  R['después del cambio se puede elegir otra carta'] = c.elegido === '3' ? 'OK (' + c.ficha + ')' : 'FALLA ' + JSON.stringify(c);
  return R;
};
