await crear(); await jugar(3); limpiar(); go('squad'); MC12.sqView('xi'); await esperar(300);
if (innerWidth > 600) { MC12.q2Sel(9); await esperar(200); }
limpiar(); await esperar(200);
const R = document.getElementById('enPl');
return { hay: !!R, oculto: R && R.hidden, m12Q: getComputedStyle(document.getElementById('m12Q')).display, cartas: R ? R.querySelectorAll('.en-cards .en-card').length : 0, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, ih: innerHeight }
