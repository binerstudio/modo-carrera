window.NJ=11;
const P = location.pathname.includes('diseno') ? '' : 'en-';
if (!P) { } else { await crear(); await jugar(+(window.NJ||3)); limpiar(); go('league'); MC12.lg('cup'); await esperar(500) }
const R = P ? document.getElementById('enCp') : document.querySelector('main');
const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.x*10)/10, Math.round(b.y*10)/10, Math.round(b.width*10)/10, Math.round(b.height*10)/10] };
const fs = e => { const s = getComputedStyle(e); return s.fontWeight + ' ' + s.fontSize + ' ' + s.letterSpacing + ' ' + s.textTransform + ' ' + s.color };
const o = {};
for (const k of ['cp','ct','nx','cph2','stg','bk2','bc2','bm2','bfin2','rn','cph','sg','vb','cam','nxr','kick','hd']) {
  const all = [...R.querySelectorAll('.' + P + k)].slice(0, 3);
  o[k] = all.map(e => r(e).join(',') + ' | ' + fs(e));
}
const bm = R.querySelector('.' + P + 'bm2 > div'); if (bm) o.bmdiv = r(bm) + ' | ' + fs(bm);
const tt = R.querySelector('.' + P + 'ct .' + P + 'tt'); if (tt) o.cttt = r(tt) + ' | ' + fs(tt);
const ts = R.querySelector('.' + P + 'ct .' + P + 'ts'); if (ts) o.ctts = r(ts) + ' | ' + fs(ts);
const b = R.querySelector('.' + P + 'nx .' + P + 'btn'); if (b) o.btn = r(b) + ' | ' + fs(b);
const nb = R.querySelector('.' + P + 'nxr b'); if (nb) o.nxrb = r(nb) + ' | ' + fs(nb);
const ns = R.querySelector('.' + P + 'nxr small'); if (ns) o.nxrs = r(ns) + ' | ' + fs(ns);
const cs = R.querySelector('.' + P + 'cph2 > span'); if (cs) o.cph2s = r(cs) + ' | ' + fs(cs);
const st = R.querySelector('.' + P + 'stg span'); if (st) o.stgs = r(st) + ' | ' + fs(st);
return o;
