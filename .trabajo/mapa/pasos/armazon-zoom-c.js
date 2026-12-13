await crear(); await jugar(3); go('dashboard'); limpiar(); await esperar(200);
const z = innerHeight / 680; const st = document.createElement('style');
st.textContent = `body>header,nav.nav,main{zoom:${z}} #fxHelp{display:none!important} body.fx main{padding-bottom:18px!important;max-width:none!important}`;
document.head.appendChild(st); await esperar(300); limpiar();
/* ¿el menú del club (posicionado con getBoundingClientRect) queda bien? */
document.querySelector('header .x-club').click(); await esperar(200);
const m = document.getElementById('ebClubMenu'); const r = m && m.getBoundingClientRect(); const a = document.querySelector('header .x-club').getBoundingClientRect();
return { menu: r && [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], ancla: [Math.round(a.left), Math.round(a.bottom)], scrollW: document.documentElement.scrollWidth, innerW: innerWidth };
