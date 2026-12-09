await crear(); limpiar(); await esperar(300);
document.querySelector('header .x-club').click(); await esperar(500);
const m = document.querySelector('#ebClubMenu'); const r = m.getBoundingClientRect(), cs = getComputedStyle(m);
return { rect: [r.x|0, r.y|0, r.width|0, r.height|0], bg: cs.backgroundColor, op: cs.opacity, anim: cs.animationName, s1: cs.getPropertyValue('--eb-s1'), radio: cs.borderRadius };
