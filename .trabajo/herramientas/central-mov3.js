await crear(); await esperar(1800); limpiar(); document.querySelectorAll('.mcLogroToast,.ctoast,.x-toast').forEach(x => x.remove());
const pg = document.getElementById('dashboard'), out = {};
const st = () => pg.getAnimations().length + ' anim · opacidad ' + (+getComputedStyle(pg).opacity).toFixed(2) + ' · ' + (getComputedStyle(pg).transform === 'none' ? 'sin transform' : getComputedStyle(pg).transform);
document.querySelector('nav.nav [data-go="squad"]').click(); await esperar(1000);
document.querySelector('nav.nav [data-go="dashboard"]').click(); out.t0 = st();
await esperar(60); out.t60 = st(); await esperar(140); out.t200 = st(); await esperar(800); out.t1000 = st();
out.marcador = (() => { const d = document.querySelector('#fxHub .en-days'), i = d.querySelector('.en-ind'), o = d.querySelector('.en-on'), a = i.getBoundingClientRect(), b = o.getBoundingClientRect(); return [a.left, a.top, a.width, a.height, b.left, b.top, b.width, b.height].map(Math.round).join(',') })();
return out;
