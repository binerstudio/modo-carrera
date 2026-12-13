await crear(); go('tactics'); await esperar(400);
const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)].join(',')};
const q=s=>document.querySelector(s), qa=s=>[...document.querySelectorAll(s)];
const cs=(s,p)=>{const e=q(s);return e?p.map(k=>k+':'+getComputedStyle(e)[k]).join(' ; '):null};
return {
 main:r(q('#enTa')), pl:r(q('#enTa .en-pl')), plL:r(q('#enTa .en-plL')), pbar:r(q('#enTa .en-pbar')), sel:r(q('#enTa .en-pbar .en-sel')), sg:r(q('#enTa .en-pbar .en-sg')), sga:qa('#enTa .en-pbar .en-sg button').map(r).join('|'),
 pitch:r(q('#enTa .en-pitch')), grass:r(q('#enTa .en-grass')), cards:qa('#enTa .en-cards .en-card').map(r).join(' | '), cardF:r(q('#enTa .en-cards .en-card .en-f')),
 tac:r(q('#enTa .en-tac')), sh:r(q('#enTa .en-tac .en-sh')), car:r(q('#enTa .en-car')), cara:qa('#enTa .en-car button').map(r).join('|'), carb:r(q('#enTa .en-car b')), cars:r(q('#enTa .en-car small')),
 blk:qa('#enTa .en-tac .en-blk').map(r).join(' | '), kick:qa('#enTa .en-tac .en-kick').map(r).join('|'), sg2:r(q('#enTa .en-tac .en-sg')), sg2a:qa('#enTa .en-tac .en-sg button').map(r).join('|'),
 sl:qa('#enTa .en-sl').map(r).join('|'), sli:r(q('#enTa .en-sl i')), slb:r(q('#enTa .en-sl b')), chips:r(q('#enTa .en-chips')), chip:qa('#enTa .en-chips button').map(r).join('|'), acts:r(q('#enTa .en-acts2')), actb:qa('#enTa .en-acts2 .en-btn').map(r).join('|'),
 sub:r(q('nav.sub')), help:r(q('#enTa .en-help')), bnav:r(q('#enTa .en-bnav')),
 sgCS:cs('#enTa .en-tac .en-sg button',['font','padding','color']), slCS:cs('#enTa .en-sl',['font','color','gridTemplateColumns','padding']), chipCS:cs('#enTa .en-chips button',['font','padding']), btnCS:cs('#enTa .en-acts2 .en-btn',['font','height','letterSpacing'])
}
