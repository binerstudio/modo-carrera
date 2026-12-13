const P = location.pathname.includes('diseno') ? '' : 'en-';
if (P) { await crear(); await jugar(3); limpiar(); go('league'); MC12.lg('table'); await esperar(500) }
const R = P ? document.getElementById('enTp') : document.querySelector('main');
const t = R.querySelector('table'); const th=[...t.querySelectorAll('thead th')].filter(e=>e.offsetWidth); const td=[...t.querySelector('tbody tr').children].filter(e=>e.offsetWidth);
const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.x*10)/10,Math.round(b.width*10)/10,getComputedStyle(e).textAlign,getComputedStyle(e).paddingRight]};
const txt=e=>{const g=document.createRange();g.selectNodeContents(e);const b=g.getBoundingClientRect();return Math.round(b.right*10)/10};
return {tabla:r(t), th:th.map(e=>e.textContent+':'+r(e)+' der '+txt(e)), td:td.map(e=>r(e)+' der '+txt(e))};
