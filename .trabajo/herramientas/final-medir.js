const maq = location.pathname.includes('diseno');
if (!maq) { await crear(); limpiar(); for (let i=0;i<14;i++){ if (match) match.finished = true; openMatch(); mcSimEnd(); if (match.h>match.a) break } try{closeModal()}catch(e){} go('match'); try{MC12.mTab('stats')}catch(e){} await esperar(500); if (window.__TAB) FXP.finTab(window.__TAB); await esperar(200) }
const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };
const P = maq ? document : document.getElementById('fxFin') || document, q = s => P.querySelector(maq ? s : s.replace(/\.(?=[a-z])/g, '.en-')), qa = s => [...P.querySelectorAll(maq ? s : s.replace(/\.(?=[a-z])/g, '.en-'))];
const S = ['.fin', '.fin .kick', '.fin h1', '.sco', '.sco img', '.sco b', '.gls', '.gls span', '.ftab', '.ftab .on', '.f3', '.f3 > .p', '.mvp', '.mvp .ph', '.mvp .kick', '.mvp h4', '.mvp p', '.mvp .dia', '.chgp', '.stt', '.stt div i', '.f3 .hd', '.fbt', '.fbt .btn', '.fbt .btn.y'];
const o = {}; for (const s of S) o[s] = R(q(s));
o.panels = qa('.f3 > .p').map(R); o.stts = qa('.stt').map(R); o.glss = qa('.gls span').map(R);
const cs = (s, ps) => { const e = q(s); if (!e) return null; const c = getComputedStyle(e); return ps.map(p => c[p]).join(' | ') };
o.st = { kick: cs('.fin .kick', ['font', 'letterSpacing','color']), h1: cs('.fin h1', ['font', 'letterSpacing','color','textShadow']), b: cs('.sco b', ['font','letterSpacing']), gls: cs('.gls span', ['font','padding','background','letterSpacing']), tab: cs('.ftab a,.ftab button', ['font','padding','color','letterSpacing']), stt: cs('.stt', ['font','padding','letterSpacing']), small: cs('.stt small', ['font','letterSpacing','color']), hd: cs('.f3 .hd',['font','padding','letterSpacing']), h4: cs('.mvp h4',['font','letterSpacing']), p: cs('.mvp p',['font','letterSpacing','color']), btn: cs('.fbt .btn',['font','height','padding','letterSpacing']), mvpk: cs('.mvp .kick',['font','letterSpacing']) };
o.doc = [document.documentElement.scrollHeight, innerHeight];
return o;
