await crear(); limpiar(); await esperar(600);
document.querySelector('nav.nav [data-go="squad"]').click(); await esperar(900); limpiar();
const s = document.querySelector('#enSub'), si = s.querySelector('.en-ind'), a = s.querySelector('.en-on'), cs = getComputedStyle(a), ci = getComputedStyle(si);
return { estilo: si.getAttribute('style'), indShadow: ci.boxShadow, indZ: ci.zIndex, indDisp: ci.display, aBorde: cs.borderBottomWidth + ' ' + cs.borderBottomColor, aBg: cs.backgroundColor, subPos: getComputedStyle(s).position, subZ: getComputedStyle(s).zIndex, subIso: getComputedStyle(s).isolation, cls: s.className };
