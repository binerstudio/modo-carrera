await crear(); limpiar(); mc10World(); await esperar(500);
const out = [];
document.querySelectorAll('.m12-hero').forEach(e => { let n = e; const fila = []; for (let i = 0; i < 6 && n && n !== document.body; i++, n = n.parentElement) { const r = n.getBoundingClientRect(), cs = getComputedStyle(n); fila.push([n.tagName + '#' + n.id + '.' + String(n.className).slice(0, 30), r.x|0, r.width|0, cs.display, cs.marginLeft, cs.marginRight, cs.paddingLeft, cs.position]); } out.push(fila); });
return { out, pag: document.querySelector('.page.active').id, iw: innerWidth, sw: document.documentElement.scrollWidth, body: document.body.className };
