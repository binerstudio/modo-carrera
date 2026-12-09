await crear(); limpiar(); await esperar(600);
const log = [];
const st = () => { const s = document.querySelector('#enSub'), si = s && s.querySelector('.en-ind'); return si ? si.style.boxShadow : (s ? 'sin marcador (hidden=' + s.hidden + ', hijos ' + s.children.length + ')' : 'sin #enSub'); };
log.push('central: ' + st());
document.querySelector('nav.nav [data-go="squad"]').click(); await esperar(60); log.push('60ms: ' + st()); await esperar(900); log.push('1s: ' + st());
window.dispatchEvent(new Event('resize')); await esperar(400); log.push('resize: ' + st());
FX.subir('xi'); await esperar(600); log.push('xi: ' + st());
document.querySelector('nav.nav [data-go="market"]').click(); await esperar(900); log.push('market: ' + st());
return log;
