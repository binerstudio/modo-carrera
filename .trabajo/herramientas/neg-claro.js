await crear();
go('market'); try{MC12.k2Tab('buy')}catch(e){}
await esperar(300);
const b=document.querySelector('#market [onclick*="MC12.nego("]'), id=b?(/nego\('([^']+)'\)/.exec(b.getAttribute('onclick'))||[])[1]:null;
MC12.nego(id); await esperar(400);
const p=mcDB().byId.get(id);
document.documentElement.classList.add('mc-claro'); await esperar(300); return 1;
