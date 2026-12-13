const maq = location.pathname.includes('diseno');
if (!maq) { await crear(); limpiar(); openMatch(); await esperar(400); FXP.jugar(); await esperar(400); }
const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };
const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
const M = maq ? { mod: '.mod', h3: '.mod h3', grab: '.mod .grab', op: '.mo', opOn: '.mo.on', radio: '.mo>i', h5: '.mo h5', p: '.mo p', sl: '.mo .sl', slSpan: '.mo .sl span', slBar: '.mo .sl i', slB: '.mo .sl b', cks: '.cks2', ck: '.cks2 span', cki: '.cks2 i', acts: '.mod .acts2', btn: '.mod .acts2 .btn', btnY: '.mod .acts2 .btn.y' }
 : { mod: '#sheet', h3: '#sheet .vp h2', grab: '#sheet .en-grab', op: '#sheet .vp-op', opOn: '#sheet .vp-op.on', radio: '#sheet .vp-op>input', h5: '#sheet .vp-op>b', p: '#sheet .vp-op>span', sl: '#sheet .vp-ext[data-para=completo]', slSpan: '#sheet .vp-dur span', slBar: '#vpRango', slB: '#sheet .vp-dur b', cks: '#sheet .vp-ext[data-para=mejores]', ck: '#sheet .vp-ck', cki: '#sheet .vp-ck input', acts: '#sheet .vp-bt', btn: '#vpCancelar', btnY: '#vpJugar' };
const o = {}; for (const k in M) o[k] = R(q(M[k]));
o.ops = qa(M.op).map(R);
const cs = (s, ps) => { const e = q(s); if (!e) return null; const c = getComputedStyle(e); return ps.map(p => c[p]).join(' | ') };
o.st = { mod: cs(M.mod, ['backgroundColor', 'boxShadow', 'borderRadius', 'borderTop']), h3: cs(M.h3, ['font', 'letterSpacing']), op: cs(M.op, ['backgroundColor', 'borderRadius', 'padding']), h5: cs(M.h5, ['font']), p: cs(M.p, ['font', 'color']), btn: cs(M.btn, ['font', 'letterSpacing', 'backgroundColor', 'border', 'borderRadius']), btnY: cs(M.btnY, ['font', 'backgroundColor']), slSpan: cs(M.slSpan, ['font', 'color']), slB: cs(M.slB, ['font', 'color']), ck: cs(M.ck, ['font', 'color']) };
return o;
