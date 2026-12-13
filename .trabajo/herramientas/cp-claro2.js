await crear(); limpiar(); document.documentElement.classList.add('mc-claro'); go('league'); MC12.lg('cup'); await esperar(600);
const t=document.querySelector('#enCp .en-ct .en-tt'), b=t.closest('button');
const rules=[];for(const sh of document.styleSheets){try{for(const r of sh.cssRules){if(r.selectorText&&b.matches(r.selectorText)&&/color/.test(r.cssText))rules.push((sh.href||'').split('/').pop()+': '+r.cssText.slice(0,160))}}catch(e){}}
return {tt:getComputedStyle(t).color, b:getComputedStyle(b).color, rules};
