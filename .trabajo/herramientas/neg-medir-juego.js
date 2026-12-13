await crear();
go('market'); try{MC12.k2Tab('buy')}catch(e){}
await esperar(300);
const b=document.querySelector('#market [onclick*="MC12.nego("]'), id=b?(/nego\('([^']+)'\)/.exec(b.getAttribute('onclick'))||[])[1]:null;
MC12.nego(id); await esperar(400);
const p=mcDB().byId.get(id);
const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };
const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
const fo = e => { if(!e) return null; const s=getComputedStyle(e); return s.fontWeight+' '+s.fontSize+'/'+s.lineHeight+' '+s.textTransform+' ls'+s.letterSpacing+' '+s.color };
const o = {};
['.en-ng2','.en-fi','.en-fi .en-hero','.en-fi .en-hero .en-ph','.en-fi .en-hero .en-kick','.en-fi .en-hero h2','.en-fi .en-hero .en-meta','.en-fi .en-dia','.en-st3','.en-st3 div','.en-fi .en-blk','.en-fi .en-mt','.en-crs','.en-ng2>.en-p:nth-child(2)','.en-ng2>.en-p:nth-child(2) .en-hd','.en-opt','.en-opt .en-sg','.en-stp','.en-stp b','.en-ng2>.en-p:nth-child(2) .en-blk','.en-rowm','.en-rowm .en-mt','.en-sum','.en-acts2','.en-acts2 .en-btn','.en-acts2 .en-btn.y','nav.bnav','footer.help'].forEach(s => o[s] = R(q(s)));
o.opts=qa('.en-opt').map(R); o.blks=qa('.en-fi .en-blk').map(R); o.brs=qa('.en-fi .en-br').map(R);
o.f={h2:fo(q('.en-fi .en-hero h2')),kick:fo(q('.en-fi .en-hero .en-kick')),meta:fo(q('.en-fi .en-hero .en-meta')),h5:fo(q('.en-opt h5')),p:fo(q('.en-opt p')),stpb:fo(q('.en-stp b')),hd:fo(q('.en-ng2>.en-p:nth-child(2) .en-hd')),sum:fo(q('.en-sum')),sumb:fo(q('.en-sum b')),rowm:fo(q('.en-rowm span')),btn:fo(q('.en-acts2 .en-btn')),brs:fo(q('.en-fi .en-br span')),brb:fo(q('.en-fi .en-br b')),scout:fo(q('.en-fi .en-blk p')),sg:fo(q('.en-opt .en-sg a'))};
return o;
