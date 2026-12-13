await crear(); await jugar(2);
const o = window.rosterFor, CL = MC12.leagueInfo().L.teams.filter(t => t !== career.club).sort((a, b) => b.length - a.length)[0];
window.rosterFor = t => { const r = o(t); return t === CL ? [['Maximiliano Alexander Fernández-Rodríguez', 'MED', 99, 20]].concat(r) : r };
go('dashboard'); await esperar(1800); limpiar(); document.querySelectorAll('.mcLogroToast,.ctoast,.x-toast').forEach(x => x.remove());
const h = document.getElementById('fxHub'), seg = [...h.querySelectorAll('.en-seg')].find(x => x.getClientRects().length), R = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(',') };
const cl = seg.querySelector('.en-cl'), nm = seg.querySelector('.en-nm'), nu = seg.querySelector('.en-nums'), dt = seg.querySelector('.en-dots');
return { club: CL, seg: R(seg), nm: R(nm) + ' · cortado ' + (nm.scrollWidth > nm.clientWidth), cl: R(cl) + ' · ' + Math.round(cl.getBoundingClientRect().height / parseFloat(getComputedStyle(cl).lineHeight)) + ' líneas · cortado ' + (cl.scrollWidth > cl.clientWidth),
  nums: nu && nu.getClientRects().length ? R(nu) : null, dots: dt && dt.getClientRects().length ? R(dt) : null, desborda: seg.scrollHeight > seg.clientHeight + 1, doc: [document.documentElement.scrollHeight, innerHeight] };
