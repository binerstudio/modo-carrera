await crear(); go('tactics'); await esperar(300); const out={};
for (const f of ['4-3-3','4-2-3-1','4-4-2','4-1-4-1','3-5-2','3-4-3','5-3-2']) { setFormation(f); await esperar(250);
 const cs=[...document.querySelectorAll('#enTa .en-cards .en-card')].map(c=>c.getBoundingClientRect()); let n=0, fuera=0;
 cs.forEach((a,i)=>{ if(a.left<0||a.right>innerWidth) fuera++; cs.slice(i+1).forEach(b=>{ if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2) n++ })});
 out[f]=n+' pisadas, '+fuera+' fuera, '+cs.length }
setFormation('4-3-3'); return out
