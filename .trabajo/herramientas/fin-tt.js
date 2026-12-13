await crear(); limpiar(); if(match)match.finished=true; openMatch(); mcSimEnd(); go('match'); await esperar(400);
const b=document.querySelector('#fxFin .en-ftab button'); if(!b) return 'sin';
const out=[]; for (const sh of document.styleSheets){ let r; try{r=sh.cssRules}catch(e){continue} const walk=rs=>{for(const x of rs){ if(x.cssRules&&!x.selectorText) {walk(x.cssRules);continue} if(x.selectorText&&x.style&&x.style.textTransform){ try{ if(b.matches(x.selectorText)) out.push((sh.href||'').split('/').pop()+' '+x.selectorText+' '+x.style.textTransform+(x.style.getPropertyPriority('text-transform')))}catch(e){} } }}; walk(r)}
return [getComputedStyle(b).textTransform, out];
