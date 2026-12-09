await crear(); limpiar(); await esperar(600);
document.querySelector('nav.nav [data-go="squad"]').click(); await esperar(900); limpiar();
const s = document.querySelector('#enSub'), si = s.querySelector('.en-ind'), a = s.querySelector('.en-on');
si.remove(); a.style.setProperty('transition', 'none', 'important'); const cs = getComputedStyle(a);
const r = { borde: cs.borderBottomWidth + ' ' + cs.borderBottomColor + ' ' + cs.borderBottomStyle, sombra: cs.boxShadow, bg: cs.backgroundColor, bgi: cs.backgroundImage, cls: a.className, sel: a.getAttribute('aria-selected') };
a.style.removeProperty('transition');
return r;
