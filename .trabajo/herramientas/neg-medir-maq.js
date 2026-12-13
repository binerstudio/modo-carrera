const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };
const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
const fo = e => { if(!e) return null; const s=getComputedStyle(e); return s.fontWeight+' '+s.fontSize+'/'+s.lineHeight+' '+s.textTransform+' ls'+s.letterSpacing+' '+s.color };
const o = {};
['main','.ng2','.fi','.fi .hero','.fi .hero .ph','.fi .hero .kick','.fi .hero h2','.fi .hero .meta','.fi .dia','.st3','.st3 div','.fi .blk','.fi .mt','.crs','.ng2>.p:nth-child(2)','.ng2>.p:nth-child(2) .hd','.opt','.opt .sg','.stp','.stp b','.ng2>.p:nth-child(2) .blk','.rowm','.rowm .mt','.sum','.acts2','.acts2 .btn','.acts2 .btn.y','nav.bnav','footer.help'].forEach(s => o[s] = R(q(s)));
o.opts=qa('.opt').map(R); o.blks=qa('.fi .blk').map(R); o.brs=qa('.fi .br').map(R);
o.f={h2:fo(q('.fi .hero h2')),kick:fo(q('.fi .hero .kick')),meta:fo(q('.fi .hero .meta')),h5:fo(q('.opt h5')),p:fo(q('.opt p')),stpb:fo(q('.stp b')),hd:fo(q('.ng2>.p:nth-child(2) .hd')),sum:fo(q('.sum')),sumb:fo(q('.sum b')),rowm:fo(q('.rowm span')),btn:fo(q('.acts2 .btn')),brs:fo(q('.fi .br span')),brb:fo(q('.fi .br b')),scout:fo(q('.fi .blk p')),sg:fo(q('.opt .sg a'))};
return o;
