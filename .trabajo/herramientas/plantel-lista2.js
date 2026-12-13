await crear(); await jugar(3); limpiar(); go('squad'); MC12.sqView('list'); await esperar(400); limpiar(); await esperar(200);
const Q = document.getElementById('m12Q'), w = Q.querySelector('.w') || Q;
const d = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return `${e.tagName}.${e.className} [${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)},${Math.round(r.height)}] disp=${s.display} mt=${s.marginTop} mb=${s.marginBottom} gap=${s.gap}` };
return { Q: d(Q), w: d(w), hijos: [...w.children].map(d), fxgap: getComputedStyle(document.body).getPropertyValue('--fx-gap'), clases: Q.className }
