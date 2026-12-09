limpiar(); await esperar(300);
const out = [];
let e = document.querySelector('#miH .fx-m') || document.querySelector('#miH [class*=fx-m]');
const g = document.querySelector('#miH .w');
const walk = n => { const r = n.getBoundingClientRect(), cs = getComputedStyle(n); out.push([n.tagName + '.' + n.className, r.x|0, r.width|0, cs.maxWidth, cs.display, cs.gridTemplateColumns.slice(0,60), cs.width]); };
walk(document.querySelector('main')); walk(document.querySelector('#miH')); walk(g); [...g.children].forEach(walk);
const h = [...g.children].find(c => getComputedStyle(c).display === 'grid'); if (h) [...h.children].slice(0,3).forEach(walk);
return out;
