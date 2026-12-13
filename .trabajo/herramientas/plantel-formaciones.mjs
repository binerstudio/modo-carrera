export default async (page, u) => {
  await u.crear(0);
  const R = {};
  for (const f of ['4-3-3', '4-2-3-1', '4-4-2', '4-1-4-1', '3-5-2', '3-4-3', '5-3-2']) {
    await page.selectOption('#enPl .en-pbar select', f); await u.esperar(200);
    R[f] = await page.evaluate(() => { const P = document.querySelector('#enPl .en-pitch').getBoundingClientRect(), G = document.querySelector('#enPl .en-grass').getBoundingClientRect(), C = [...document.querySelectorAll('#enPl .en-cards .en-card')], c = C.map(x => x.getBoundingClientRect()); let pis = []; c.forEach((a, i) => c.slice(i + 1).forEach((b, j) => { const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (w > 1 && h > 1) pis.push(C[i].textContent.trim() + '/' + C[i + 1 + j].textContent.trim() + ' ' + Math.round(w) + 'x' + Math.round(h)) }));
      return { n: C.length, pisan: pis.join(', ') || 'no', fueraAncho: c.filter(r => r.left < P.left - .5 || r.right > P.right + .5).length, arriba: Math.round(Math.min(...c.map(r => r.top)) - P.top), abajo: Math.round(P.bottom - Math.max(...c.map(r => r.bottom))), form: career.formation } });
  }
  await page.selectOption('#enPl .en-pbar select', '3-5-2'); await u.esperar(200); await page.evaluate(() => { document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ndAviso').forEach(x => x.remove()); FXP.cerrarFicha() });
  await page.screenshot({ path: process.argv[2] === '390' ? 'cap/plantel-352-v.png' : 'cap/plantel-352-h.png' });
  await page.selectOption('#enPl .en-pbar select', '5-3-2'); await u.esperar(200);
  await page.screenshot({ path: process.argv[2] === '390' ? 'cap/plantel-532-v.png' : 'cap/plantel-532-h.png' });
  return R;
};
