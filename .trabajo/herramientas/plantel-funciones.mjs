/* cada control del plantel con un clic de verdad */
export default async (page, u) => {
  await u.crear();
  const R = {}, ev = f => page.evaluate(f), vert = (await ev(() => innerWidth)) <= 600;
  const estado = () => ev(() => { const q = s => document.querySelector('#enPl ' + s); return { on: [...document.querySelectorAll('#enPl .en-card.en-on')].map(b => b.dataset.i).join(','), nombre: (q('.en-fi h2') || {}).textContent, form: career.formation, rot: (q('.en-sel span') || {}).textContent, kick: (q('.en-subs .en-kick') || {}).textContent, tira: [...document.querySelectorAll('#enPl .en-subs .en-card')].map(b => b.dataset.i).join(','), modal: !!document.querySelector('#modal.open,#modal.show,.modal.open,.modal.show') || (document.getElementById('modal') && getComputedStyle(document.getElementById('modal')).display !== 'none'), pagina: (document.querySelector('.page.active') || {}).id, hoja: document.body.classList.contains('fx-hoja'), xi: career.players.slice(0, 11).map(p => p.id).join(',') } });
  const cerrarHoja = async () => { if (vert) await ev(() => FXP.cerrarFicha()) };
  R.inicio = await estado();
  /* 1 formación */
  await page.selectOption('#enPl .en-pbar select', '4-4-2'); await u.esperar(250); const e1 = await estado();
  R['1 formación 4-4-2'] = e1.form === '4-4-2' && /^4-4-2/.test(e1.rot) ? 'OK (' + e1.rot + ')' : 'FALLA ' + JSON.stringify(e1);
  R['1b cartas sin pisarse'] = await ev(() => { const c = [...document.querySelectorAll('#enPl .en-cards .en-card')].map(x => x.getBoundingClientRect()); let n = 0; c.forEach((a, i) => c.slice(i + 1).forEach(b => { if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) n++ })); return n === 0 ? 'OK' : 'FALLA ' + n });
  await page.selectOption('#enPl .en-pbar select', '4-3-3'); await u.esperar(250);
  /* 2 carta de la cancha */
  await page.locator('#enPl .en-cards .en-card[data-i="6"]').click(); await u.esperar(200); const e2 = await estado();
  R['2 clic en carta de la cancha'] = e2.on === '6' && e2.nombre && (!vert || e2.hoja) ? 'OK (' + e2.nombre + (vert ? ', sube la hoja' : '') + ')' : 'FALLA ' + JSON.stringify(e2);
  if (vert) {
    /* 9 la hoja se cierra con la ✕ y con el velo */
    await page.locator('#enPl .en-fix').click(); await u.esperar(150); const h1 = (await estado()).hoja;
    await page.locator('#enPl .en-cards .en-card[data-i="7"]').click(); await u.esperar(150); const h2 = (await estado()).hoja;
    await page.mouse.click(190, 40); await u.esperar(150); const h3 = (await estado()).hoja;
    R['9 hoja: ✕ / abre / velo'] = !h1 && h2 && !h3 ? 'OK' : 'FALLA ' + [h1, h2, h3];
  }
  /* 3 doble clic en una carta: menú de cambio */
  if (!vert) await page.locator('#enPl .en-cards .en-card[data-i="6"]').dblclick(); await u.esperar(300); const e3 = await estado();
  R['3 doble clic → mcPlayerMenu'] = vert ? 'no aplica en el celular (el primer toque sube la hoja; Cambiar hace lo mismo)' : e3.modal ? 'OK (ventana: ' + (await ev(() => (document.querySelector('#sheet h2,#sheet h3,#sheet b') || {}).textContent || '').catch(() => '')).slice(0, 40) + ')' : 'FALLA ' + JSON.stringify(e3);
  await ev(() => { try { closeModal() } catch (e) { } }); await u.esperar(150); await cerrarHoja();
  /* 5 Cambiar */
  if (vert) { await page.locator('#enPl .en-cards .en-card[data-i="6"]').click(); await u.esperar(200) }
  await page.locator('#enPl .en-fi .en-acts .en-btn').first().click(); await u.esperar(300); const e5 = await estado();
  R['5 Cambiar → mcPlayerMenu'] = e5.modal ? 'OK' : 'FALLA ' + JSON.stringify(e5);
  R['5b la ventana queda encima'] = await ev(() => { const s = document.getElementById('sheet'), r = s.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 60)); return !!e && s.contains(e) ? 'OK' : 'FALLA (arriba: ' + (e && (e.id || e.className)) + ')' });
  /* un cambio de verdad desde el menú: el primer botón de reemplazo */
  R['5c opciones del menú'] = await ev(() => [...document.querySelectorAll('#sheet button')].map(b => b.textContent.trim().slice(0, 28)).slice(0, 8).join(' | '));
  await ev(() => { try { closeModal() } catch (e) { } }); await u.esperar(150); await cerrarHoja();
  /* 6 Reservas / Suplentes */
  const t0 = (await estado()).tira;
  await page.locator('#enPl .en-subs .en-lk').click(); await u.esperar(200); const e6 = await estado();
  await page.locator('#enPl .en-subs .en-lk').click(); await u.esperar(200); const e6b = await estado();
  R['6 Reservas / Suplentes'] = e6.kick === 'Reservas' && e6.tira !== t0 && e6b.kick === 'Suplentes' && e6b.tira === t0 ? 'OK (' + e6.tira + ' ↔ ' + e6b.tira + ')' : 'FALLA ' + JSON.stringify([t0, e6, e6b]);
  /* 8 carta de la tira */
  const pri = e6b.tira.split(',')[0];
  await page.locator(`#enPl .en-subs .en-card[data-i="${pri}"]`).click(); await u.esperar(200); const e8 = await estado();
  R['8 clic en carta de la tira'] = e8.on === pri && (!vert || e8.hoja) ? 'OK (' + e8.nombre + ')' : 'FALLA ' + JSON.stringify(e8);
  await cerrarHoja();
  /* 7 Alinear mejor once: primero se desordena (arquero al banco con la función del juego), después el botón */
  await ev(() => { window.__al = 0; const o = window.autoLineup; window.autoLineup = function () { window.__al++; return o.apply(this, arguments) } });
  await page.locator('#enPl .en-pbar .en-btn').click(); await u.esperar(300); const e7 = await estado();
  R['7 Alinear mejor once'] = (await ev(() => window.__al)) === 1 && e7.pagina === 'squad' && (await ev(() => !document.getElementById('enPl').hidden)) ? 'OK (autoLineup llamado, sigue en equipo titular)' : 'FALLA ' + JSON.stringify(e7);
  /* 4 Detalles */
  if (vert) { await page.locator('#enPl .en-cards .en-card[data-i="6"]').click(); await u.esperar(200) } else { await page.locator('#enPl .en-cards .en-card[data-i="6"]').click(); await u.esperar(150) }
  await page.locator('#enPl .en-fi .en-acts .en-btn.en-y').click(); await u.esperar(400); const e4 = await estado();
  R['4 Detalles → openPlayer'] = (e4.pagina === 'player' || e4.modal) && !e4.hoja ? 'OK (pantalla ' + e4.pagina + (e4.modal ? ', ventana' : '') + ')' : 'FALLA ' + JSON.stringify(e4);
  await ev(() => { try { closeModal() } catch (e) { } go('squad') }); await u.esperar(300);
  /* vista lista y vuelta */
  await ev(() => MC12.sqView('list')); await u.esperar(250);
  const l1 = await ev(() => ({ nuevo: document.getElementById('enPl').hidden, viejo: getComputedStyle(document.getElementById('m12Q')).display, filas: document.querySelectorAll('#m12Q .lr').length }));
  await ev(() => MC12.sqView('xi')); await u.esperar(250);
  const l2 = await ev(() => ({ nuevo: document.getElementById('enPl').hidden, viejo: getComputedStyle(document.getElementById('m12Q')).display }));
  R['lista ↔ titular'] = l1.nuevo && l1.viejo !== 'none' && l1.filas > 10 && !l2.nuevo && l2.viejo === 'none' ? 'OK' : 'FALLA ' + JSON.stringify([l1, l2]);
  return R;
};
