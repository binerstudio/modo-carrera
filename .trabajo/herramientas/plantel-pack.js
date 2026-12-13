await crear(); limpiar(); go('squad'); MC12.sqView('xi'); await esperar(300);
/* prueba local: fotos como si vinieran del pack (las del juego) y un lesionado / un suspendido en memoria */
const slug=n=>String(n).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const o=FX.cara; FX.cara=n=>{const i=career.players.findIndex(p=>p.name===n); return i>=0&&i%2===0?'assets/jugadores/'+slug(n)+'-river-plate.webp':null};
career.players[9].injury='Lesión muscular · 2 semanas'; career.players[9].injWeeks=2; career.players[6].suspended=2; career.players[12].injury='Esguince · 1 semana';
MC12.q2Sel(8); await esperar(300); if (innerWidth<=600) {} 
MC12.q2Sel(innerWidth<=600?6:9); await esperar(400); limpiar();
document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ndAviso').forEach(x=>x.remove());
return {imgs:document.querySelectorAll('#enPl img[src*="jugadores"]').length, baja:(document.querySelector('#enPl .en-baja')||{}).textContent}
