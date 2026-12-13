await crear(); go('dashboard'); await esperar(600); MCCantera.abrir(); MCCantera.tab('juv'); await esperar(300);
const el = document.querySelector('body>.ebPan'); el.classList.add('en-capa');
const hd = el.querySelector('.ebHd'); hd.outerHTML = FX.cabCapa('academia', 'Reserva y juveniles', 'Cantera nivel 1 · 4 juveniles', 'MCCantera.cerrar()');
await esperar(500);
const r = x => { const e = document.querySelector(x); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)] };
return JSON.stringify({ capa: r('body>.en-capa'), hd: r('body>.en-capa .ebHd'), bk: r('body>.en-capa .ebHd .bk'), h1: r('body>.en-capa .ebHd h1'), nav: r('nav.nav'), header: r('body>header'), ayuda: r('#fxHelp'), mainVis: getComputedStyle(document.querySelector('main')).visibility });
