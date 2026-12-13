const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)].join(',')};
const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
const cs=(s,p)=>{const e=q(s);return e?p.map(k=>k+':'+getComputedStyle(e)[k]).join(' ; '):null};
return {
 main:r(q('main')), pl:r(q('.pl')), plL:r(q('.plL')), pbar:r(q('.pbar')), sel:r(q('.pbar .sel')), sg:r(q('.pbar .sg')), sga:qa('.pbar .sg a').map(r).join('|'),
 pitch:r(q('.pitch')), grass:r(q('.grass')), cards:qa('.cards .card').map(r).join(' | '), cardF:r(q('.cards .card .f')),
 tac:r(q('.tac')), sh:r(q('.tac .sh')), car:r(q('.car')), cara:qa('.car a').map(r).join('|'), carb:r(q('.car b')), cars:r(q('.car small')),
 blk:qa('.tac .blk').map(r).join(' | '), kick:qa('.tac .kick').map(r).join('|'), sg2:r(q('.tac .sg')), sg2a:qa('.tac .sg a').map(r).join('|'),
 sl:qa('.sl').map(r).join('|'), sli:r(q('.sl i')), slb:r(q('.sl b')), chips:r(q('.chips')), chip:qa('.chips span').map(r).join('|'), acts:r(q('.acts2')), actb:qa('.acts2 .btn').map(r).join('|'),
 sub:r(q('nav.sub')), help:r(q('.help')), bnav:r(q('.bnav')),
 sgCS:cs('.tac .sg a',['font','padding','color']), slCS:cs('.sl',['font','color','gridTemplateColumns','padding']), chipCS:cs('.chips span',['font','padding']), btnCS:cs('.acts2 .btn',['font','height','letterSpacing'])
}
