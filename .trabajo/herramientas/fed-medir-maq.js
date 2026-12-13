const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };
const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
const f = e => { if (!e) return null; const c = getComputedStyle(e); return [c.font, c.color, c.letterSpacing, c.textTransform, c.textAlign, c.backgroundColor, c.borderTop, c.borderRadius, c.padding].join(' | ') };
const o = {};
for (const s of ['.top', 'nav.tabs', '.tabs', 'nav.sub', 'main', '.sh', '.sh .tt', '.sh .ts', '.sh .rt', '.sh .ph', '.kpi', '.fe', '.fe>.p', '.col', '.col>.p', '.col>.p:nth-child(2)', '.opt', '.opt .tg', '.stp', '.stp a', '.stp b', '.sg', '.sg a', '.sg a.on', '.hd', '.br', '.warn', '.pyr', '.pyr div', '.pyr p', '.acts2', '.acts2 .btn', '.acts2 .btn.y', '.help', '.bnav', '.opt h5', '.opt p', '.opt small', '.opt b']) { const e = q(s); o[s] = e ? [R(e), f(e)] : null }
o.opts = qa('.opt').map(R); o.opt0 = q('.opt') && q('.opt').outerHTML.slice(0, 400); o.stp = q('.stp') && q('.stp').outerHTML; o.sg = q('.sg') && q('.sg').outerHTML;
o.kpis = qa('.kpi').map(e => [R(e), f(e), f(e.querySelector('small')), f(e.querySelector('b'))]);
o.pyrdiv = qa('.pyr div').map(R); o.pyrdivf = ['em', 'span', 'small', 'b'].map(t => f(q('.pyr div ' + t)));
o.brf = [f(q('.br span')), f(q('.br b'))];
o.tg = [f(q('.opt .tg')), f(q('.opt .tg.on'))];
return o;
