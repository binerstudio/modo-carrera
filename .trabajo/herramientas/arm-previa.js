await crear(); limpiar(); await jugar(1); limpiar(); go('dashboard'); await esperar(300);
FX.avanzar(); await esperar(1500);
const R = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x|0, r.y|0, r.width|0, r.height|0, getComputedStyle(e).display]; };
return { body: document.body.className, html: document.documentElement.className, pag: (document.querySelector('.page.active')||{}).id, header: R('body>header'), nav: R('nav.nav'), help: R('#fxHelp'), main: R('main'), previa: R('.fx-pre') || R('#fxPrevia'), letras: document.querySelectorAll('.fx-key').length, figs: [...document.querySelectorAll('main img')].slice(0,4).map(i => i.getAttribute('src').slice(-34)), sw: document.documentElement.scrollWidth };
