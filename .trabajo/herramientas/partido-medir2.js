const maq = location.pathname.includes('diseno');
if (!maq) { await crear(); await jugar(3); limpiar(); openMatch(); await esperar(400); FXP.vista('ali'); await esperar(300); }
const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };
const p = maq ? '.' : '.en-', q = s => document.querySelector(s.replace(/\./g, p));
const luh = q('.luh');
const o = { luh: R(luh), kids: [...luh.querySelectorAll('*')].map(e => [e.tagName, R(e), getComputedStyle(e).lineHeight, getComputedStyle(e).display]), dock: getComputedStyle(q('.dock')).gridTemplateRows + ' / ' + getComputedStyle(q('.dock')).height + ' / ' + getComputedStyle(q('.dock')).boxSizing+' / '+getComputedStyle(q('.dock')).alignContent };
return o;
