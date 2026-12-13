const enJuego = !!window.career || location.pathname.endsWith('index.html') && !location.pathname.includes('diseno');
if (!location.pathname.includes('diseno')) { await crear(); await jugar(3); go('market'); MC12.k2Tab('buy'); limpiar(); await esperar(500); }
const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };
const B = document.getElementById('enMk') || document, q = s => B.querySelector(s), qa = s => [...B.querySelectorAll(s)];
const m = location.pathname.includes('diseno') ? '' : 'en-';
const s = x => x.replace(/\.([a-z])/g, '.' + m + '$1');
const cs = (sel, ps) => { const e = q(sel); if (!e) return null; const c = getComputedStyle(e); return ps.map(p => c[p]).join(' | ') };
return { sh: R(q(s('.sh'))), tt: R(q(s('.sh .tt'))), ts: R(q(s('.sh .ts'))), kpi: qa(s('.sh .kpi')).map(R), flds: qa(s('.frow .fld')).filter(e => e.getClientRects().length).map(R), btn: R(q(s('.frow .btn'))), mk: R(q(s('.mk'))), lr: R(q(s('.lr'))), cells: [...q(s('.lr')).children].filter(e => e.getClientRects().length).map(R), tsf: cs(s('.sh .ts'), ['font','marginTop']), nmf: cs(s('.lr')+' > div', ['font']), smf: cs(s('.lr small'), ['font','color']), lrf: cs(s('.lr'), ['font','gridTemplateColumns','height']) };
