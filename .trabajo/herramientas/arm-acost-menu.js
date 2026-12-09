await crear(); limpiar(); await esperar(300);
document.querySelector('header .x-club').click(); await esperar(400);
const m = document.querySelector('#ebClubMenu'); const r = m && m.getBoundingClientRect();
return { menu: m ? [r.x|0, r.y|0, r.width|0, r.height|0, getComputedStyle(m).display] : null };
