const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)].join(',')};
const q=s=>document.querySelector(s);
const cs=(s,p)=>{const e=q(s);return e?p.map(k=>k+':'+getComputedStyle(e)[k]).join(' ; '):null};
return {
 main:r(q('main')), pl:r(q('.pl')), plL:r(q('.plL')), pbar:r(q('.pbar')), sel:r(q('.sel')), btn:r(q('.pbar .btn')), grl:r(q('.grl')), grlb:r(q('.grl b')),
 pitch:r(q('.pitch')), grass:r(q('.grass')), cards:[...document.querySelectorAll('.cards .card')].map(r).join(' | '),
 subs:r(q('.subs')), subsCards:[...document.querySelectorAll('.subs .card')].map(r).join(' | '), cardF:r(q('.cards .card .f')), cardNm:r(q('.cards .card .nm')),
 fi:r(q('.fi')), hero:r(q('.fi .hero')), ph:r(q('.fi .hero .ph')), h2:r(q('.fi h2')), meta:r(q('.fi .meta')), dia:r(q('.dia')), st3:r(q('.st3')), st3d:r(q('.st3 div')), at:r(q('.at')), atd:r(q('.at div')), kv:r(q('.kv')), kvd:r(q('.kv div')), l5:r(q('.l5')), acts:r(q('.fi .acts')), actb:r(q('.fi .acts .btn')),
 sub:r(q('nav.sub')), help:r(q('.help')), bnav:r(q('.bnav')),
 selCS:cs('.sel',['font','color','borderColor','padding']), btnCS:cs('.pbar .btn',['font','height','padding','letterSpacing','background','borderColor']), pCS:cs('.p',['background','borderTop','boxShadow','borderRadius']), kickCS:cs('.subs .kick',['font','color','letterSpacing']), metaCS:cs('.fi .meta',['font','color']), heroKick:cs('.fi .hero .kick',['font','color','letterSpacing']), phCS:cs('.fi .hero .ph',['backgroundSize','backgroundPosition','maskImage']),
 atem:cs('.at em.g',['color']), atemr:cs('.at em.rd',['color']), st3g:cs('.st3 b.g',['color']), st3o:cs('.st3 b.o',['color']), l5g:cs('.l5 span.g',['color'])
}
