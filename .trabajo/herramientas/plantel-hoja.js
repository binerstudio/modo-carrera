await crear(); await jugar(3); limpiar(); go('squad'); MC12.sqView('xi'); await esperar(300);
const c0=[...document.querySelectorAll('#enPl .en-cards .en-card')].sort((a,b)=>parseFloat(a.style.top)-parseFloat(b.style.top))[0]; c0.click(); await esperar(300); limpiar();
document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ndAviso').forEach(x=>x.remove());
const fi=document.querySelector('#enPl .en-fi'), r=fi.getBoundingClientRect();
return {hoja:document.body.classList.contains('fx-hoja'), rect:[r.left,r.top,r.width,r.height].map(Math.round), sh:fi.scrollHeight, ch:fi.clientHeight, ih:innerHeight}
