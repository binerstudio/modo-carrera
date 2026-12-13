await crear();
go('market'); try{MC12.k2Tab('buy')}catch(e){}
await esperar(300);
const b=document.querySelector('#market [onclick*="MC12.nego("]'), id=b?(/nego\('([^']+)'\)/.exec(b.getAttribute('onclick'))||[])[1]:null;
MC12.nego(id); await esperar(400);
const p=mcDB().byId.get(id);
return {id, keys:Object.keys(p), p:JSON.stringify(p).slice(0,600), e5:!!window.MCE5, neg:JSON.stringify((career.e5||{}).neg||{}).slice(0,200), sub:(document.getElementById('enSub')||{}).textContent};
