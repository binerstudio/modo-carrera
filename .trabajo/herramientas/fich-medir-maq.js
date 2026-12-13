const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };
const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
return { flds: qa('.frow .fld').map(R), btn: R(q('.frow .btn')), sh: R(q('.sh')), mk: R(q('.mk')), lr: R(q('.lr')), lh: R(q('.lh')), lrs: qa('.lr').length, kpi: qa('.sh .kpi').map(R), tt: R(q('.sh .tt')), ts: R(q('.sh .ts')), ths: R(q('.lr .th')), cells: [...q('.lr').children].map(R) };
