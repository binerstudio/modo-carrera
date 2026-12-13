export default async (page, u) => {
  await u.crear();
  return await page.evaluate(() => { const out = {}; const prueba = (n) => { const c = document.querySelector('#enPl .en-cards .en-card'), r = c.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; out[n] = { uno: (e => e.tagName + '.' + e.className)(document.elementFromPoint(x, y)), todos: document.elementsFromPoint(x, y).slice(0, 5).map(e => e.tagName + '.' + String(e.className).slice(0, 24)) } };
    prueba('base');
    const pitch = document.querySelector('#enPl .en-pitch'), cards = document.querySelector('#enPl .en-cards'), grass = document.querySelector('#enPl .en-grass');
    cards.style.transform = 'translateZ(0)'; prueba('cards translateZ(0)'); cards.style.transform = '';
    cards.style.position = 'relative'; cards.style.zIndex = '1'; prueba('cards z-index 1'); cards.style.zIndex = ''; cards.style.position = '';
    grass.style.pointerEvents = 'none'; prueba('grass pointer-events none'); grass.style.pointerEvents = '';
    cards.style.isolation = 'isolate'; prueba('cards isolate'); cards.style.isolation = '';
    document.querySelectorAll('#enPl .en-card').forEach(c => c.style.overflow = 'visible'); prueba('card overflow visible'); document.querySelectorAll('#enPl .en-card').forEach(c => c.style.overflow = '');
    document.querySelectorAll('#enPl .en-card>span').forEach(c => c.style.pointerEvents = 'none'); prueba('spans pe none'); 
    return out });
};
