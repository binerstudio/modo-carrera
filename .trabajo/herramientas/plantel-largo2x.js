window.__nombre = 'Alex Oxlade-Chamberlain'; await crear(); limpiar(); go('squad'); MC12.sqView('xi'); await esperar(300);
const i = innerWidth <= 600 ? 6 : 9, N = window.__nombre || 'Javier Hernández Hernández';
career.players[i].name = N; career.players[i].nat = 'República Dominicana'; career.players[i].injury = 'Rotura de ligamentos · 24 semanas';
MC12.q2Sel(i === 9 ? 8 : 7); await esperar(150); MC12.q2Sel(i); await esperar(400); limpiar();
document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ndAviso').forEach(x => x.remove());
const q = s => document.querySelector('#enPl ' + s), r = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round) };
const h2 = q('.en-hero h2'), fi = q('.en-fi');
const rg = document.createRange(); rg.selectNodeContents(h2); const tx = rg.getBoundingClientRect();
return { sur: h2.textContent, texto: [tx.left, tx.top, tx.right, tx.bottom].map(Math.round), rombo: r(q('.en-dia')), hero: r(q('.en-hero')), baja: r(q('.en-baja')), st3: r(q('.en-st3')), acts: r(q('.en-acts')), fi: r(fi), fiDesliza: fi.scrollHeight - fi.clientHeight, pagina: document.documentElement.scrollHeight + ' / ' + innerHeight }
