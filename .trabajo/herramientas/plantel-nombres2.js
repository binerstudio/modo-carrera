await crear(); limpiar(); go('squad'); MC12.sqView('xi'); await esperar(300);
/* prueba local: apellidos largos de verdad en la cancha y en la tira */
const N = { 1: 'Jude Bellingham', 4: 'Aurélien Tchouaméni', 7: 'Trent Alexander-Arnold', 9: 'Robert Lewandowski', 10: 'Hakan Calhanoglu', 11: 'Dominik Szoboszlai', 12: 'Alexis Mac Allister', 13: 'Khvicha Kvaratskhelia' };
Object.entries(N).forEach(([i, n]) => { career.players[i].name = n });
MC12.q2Sel(8); await esperar(150); MC12.q2Sel(9); await esperar(400); limpiar(); if (innerWidth <= 600) FXP.cerrarFicha();
document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ndAviso').forEach(x => x.remove());
const C = [...document.querySelectorAll('#enPl .en-card')];
const altos = [...new Set(C.map(c => Math.round(c.getBoundingClientRect().height * 10) / 10))];
return { altosDeCarta: altos, largos: C.filter(c => c.classList.contains('en-nl')).map(c => { const n = c.querySelector('.en-nm'); return n.textContent + (n.scrollWidth > n.clientWidth ? ' (cortado ' + n.scrollWidth + '/' + n.clientWidth + ')' : ' (entra)') }) }
