await crear(); limpiar(); await jugar(1); limpiar(); go('dashboard'); await esperar(300);
FX.avanzar(); await esperar(1500);
const out = []; document.querySelectorAll('body *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 0.5 || r.left < -0.5)) out.push([e.tagName + '#' + e.id + '.' + String(e.className).slice(0, 40), Math.round(r.left), Math.round(r.right), getComputedStyle(e).position]); });
return { n: out.length, out: out.slice(0, 12), sw: document.documentElement.scrollWidth };
