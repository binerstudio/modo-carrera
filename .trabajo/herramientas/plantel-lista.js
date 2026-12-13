await crear(); await jugar(3); limpiar(); go('squad'); MC12.sqView('list'); await esperar(400); limpiar(); await esperar(200);
const R = document.getElementById('enPl'), Q = document.getElementById('m12Q');
return { enPl: R ? (R.hidden ? 'oculto' : 'visible') : 'no hay', enXi: document.getElementById('squad').classList.contains('en-xi'), m12Q: getComputedStyle(Q).display, filas: Q.querySelectorAll('.lst .rw, .lst tr, .lst .r').length, sw: document.documentElement.scrollWidth, iw: innerWidth, sh: document.documentElement.scrollHeight }
