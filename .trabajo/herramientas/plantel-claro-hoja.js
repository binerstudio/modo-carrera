await crear(); await jugar(2); limpiar(); document.documentElement.classList.add('mc-claro'); go('squad'); MC12.sqView('xi'); await esperar(400);
const c0 = [...document.querySelectorAll('#enPl .en-cards .en-card')].sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top))[0]; c0.click(); await esperar(400);
limpiar(); document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ndAviso').forEach(x => x.remove());
const c = s => { const e = document.querySelector(s); return e ? [getComputedStyle(e).color, getComputedStyle(e).backgroundColor].join(' / ') : null };
return { hoja: document.body.classList.contains('fx-hoja'), fi: c('#enPl .en-fi'), x: c('#enPl .en-fix'), grab: c('#enPl .en-grab') }
