await crear(); await jugar(3); limpiar(); go('league'); MC12.lg('table'); await esperar(400);
const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };
const q = s => document.querySelector('#enTp '+s), qa = s => [...document.querySelectorAll('#enTp '+s)];
const o = {};
['.en-tp','.en-tbp','.en-tph','.en-tph small','.en-tb','.en-tb thead tr','.en-tb tbody tr','.en-tb tbody td:nth-child(2) img','.en-leg','.en-hx','.en-npx','.en-npx .en-tt','.en-npx .en-vs','.en-npx .en-vs img','.en-npx .en-ts','.en-gl','.en-gl .en-hd','.en-gl .en-lr','.en-gl .en-lr .en-th','.en-gl .en-lr img','.en-gl .en-lr b'].forEach(s => o[s] = R(q(s)));
o.ths = qa('.en-tb thead th').filter(e=>e.offsetWidth).map(e=>[R(e)[0],R(e)[2],e.textContent]);
o.td2 = getComputedStyle(q('.en-tb tbody td:nth-child(2)')).font; o.fm=R(q('.en-fm i'));
return o;
