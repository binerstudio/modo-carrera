const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left * 10) / 10, Math.round(r.top * 10) / 10, Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10] };
const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
const o = {};
['main', '.mail', '.mail svg', '.mail b', '.mail span', '.mail .leer', '.c1', '.av', '.av .h', '.days', '.day', '.day.on .ev', '.day .ev svg', '.seg', '.seg .ph', '.seg .kick', '.seg .nm', '.seg .cl', '.seg .nums', '.seg .dots', '.c2', '.fx', '.fx .hd', '.fx .badges', '.fx .mv', '.fx .mv div', '.fx .ph', '.c2>.p:nth-child(2)', '.nw', '.nw a', '.c2>.p:nth-child(3)', '.tb', '.tb tr:nth-child(2)', '.tb tr.yo', '.c3', '.c3 .tile', '.c3 .tt', '.c3 .ts', 'footer.help', 'nav.bnav', 'nav.tabs', 'header.top'].forEach(s => o[s] = R(q(s)));
o.days = qa('.day').map(R); o.tiles = qa('.c3 .tile').map(R); o.trs = qa('.tb tr').map(R); o.nws = qa('.nw a').map(R);
o.mainStyle = (s => ({ pad: s.padding, gap: s.gap, disp: s.display }))(getComputedStyle(q('main')));
return o;
