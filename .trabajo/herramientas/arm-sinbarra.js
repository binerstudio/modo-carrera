await crear(); limpiar(); go('saves'); await esperar(400); limpiar();
const R = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x|0, r.y|0, r.width|0, r.height|0, getComputedStyle(e).display]; };
const a = { body: document.body.className, volver: R('#enVolver'), header: R('body>header'), nav: R('nav.nav'), help: R('#fxHelp'), main: getComputedStyle(document.querySelector('main')).padding };
try { (window.mcToast || window.showToast || window.notify)('Partida guardada'); } catch (e) { a.toastErr = e.message; } await esperar(300);
const t = document.querySelector('.toast,.x-toast,#toast,[class*=toast]'); a.toast = t ? [t.className, ...Object.values(t.getBoundingClientRect().toJSON()).slice(0,4).map(Math.round)] : null;
return a;
