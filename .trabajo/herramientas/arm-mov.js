await crear(); limpiar(); await esperar(600);
document.querySelector('nav.nav [data-go="squad"]').click(); await esperar(900); limpiar();
const n = document.querySelector('nav.nav'), on = n.querySelector('.fx-on'), ind = n.querySelector('.en-ind');
const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; };
const s = document.querySelector('#enSub'), si = s && s.querySelector('.en-ind');
return { mov: document.documentElement.className, on: R(on), ind: R(ind), indBg: ind && getComputedStyle(ind).backgroundColor, onBg: getComputedStyle(on).backgroundColor, onCol: getComputedStyle(on).color, sub: R(s && s.querySelector('.en-on')), subInd: R(si), subIndBg: si && getComputedStyle(si).backgroundColor, subIndH: si && getComputedStyle(si).height };
