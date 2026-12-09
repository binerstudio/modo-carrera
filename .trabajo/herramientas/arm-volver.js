const vis = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 4 && r.height > 4 && c.display !== 'none' && c.visibility !== 'hidden' };
const out = {};
for (const id of ['newcareer', 'saves', 'more', 'players', 'backup']) { go(id); await esperar(200);
  out[id] = { page: (document.querySelector('.page.active') || {}).id, cls: document.body.className, volver: [...document.querySelectorAll('.page.active button,.page.active a,.page.active [onclick]')].filter(vis).filter(b => /go\('home'\)|volver|atr[aá]s|history\.back|cancel/i.test((b.getAttribute('onclick') || '') + ' ' + b.textContent + ' ' + (b.getAttribute('aria-label') || ''))).map(b => b.tagName + '.' + String(b.className).slice(0, 30) + ' «' + b.textContent.trim().slice(0, 20) + '» ' + (b.getAttribute('onclick') || '').slice(0, 40) + ' @' + Math.round(b.getBoundingClientRect().top)).slice(0, 6) } }
return out;
