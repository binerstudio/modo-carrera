await crear(); await jugar(3); limpiar(); go('squad'); MC12.sqView('xi'); await esperar(300);
const c0=[...document.querySelectorAll('#enPl .en-cards .en-card')].sort((a,b)=>parseFloat(a.style.top)-parseFloat(b.style.top))[0]; c0.click(); FXP.cerrarFicha(); await esperar(200); limpiar();
const R=document.getElementById('enPl');
const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)].join(',')};
const q=s=>R.querySelector(s);
const cs=(s,p)=>{const e=q(s);return e?p.map(k=>k+':'+getComputedStyle(e)[k]).join(' ; '):null};
return {
 main:r(document.querySelector('main')), raiz:r(R), pl:r(q('.en-pl')), plL:r(q('.en-plL')), pbar:r(q('.en-pbar')), sel:r(q('.en-sel')), selSpan:r(q('.en-sel span')), btn:r(q('.en-pbar .en-btn')), grl:r(q('.en-grl')), grlb:r(q('.en-grl b')),
 pitch:r(q('.en-pitch')), grass:r(q('.en-grass')), cards:[...R.querySelectorAll('.en-cards .en-card')].map(r).join(' | '),
 subs:r(q('.en-subs')), subsCards:[...R.querySelectorAll('.en-subs .en-card')].map(r).join(' | '), cardF:r(q('.en-cards .en-card .en-f')), cardNm:r(q('.en-cards .en-card .en-nm')),
 fi:r(q('.en-fi')), hero:r(q('.en-fi .en-hero')), ph:r(q('.en-fi .en-hero .en-ph')), h2:r(q('.en-fi h2')), meta:r(q('.en-fi .en-meta')), dia:r(q('.en-dia')), st3:r(q('.en-st3')), st3d:r(q('.en-st3 div')), at:r(q('.en-at')), atd:r(q('.en-at div')), kv:r(q('.en-kv')), kvd:r(q('.en-kv div')), acts:r(q('.en-fi .en-acts')), actb:r(q('.en-fi .en-acts .en-btn')),
 sub:r(document.getElementById('enSub')), help:r(document.getElementById('fxHelp')),
 selCS:cs('.en-sel',['font','color','borderColor','padding','letterSpacing','textTransform']), selSpanCS:cs('.en-sel span',['font','letterSpacing']), btnCS:cs('.en-pbar .en-btn',['font','height','padding','letterSpacing','background','borderColor','borderRadius','color']), pCS:cs('.en-pbar',['background','borderTop','boxShadow','borderRadius']), kickCS:cs('.en-subs .en-kick',['font','color','letterSpacing']), metaCS:cs('.en-fi .en-meta',['font','color']), heroKick:cs('.en-fi .en-hero .en-kick',['font','color','letterSpacing']), phCS:cs('.en-fi .en-hero .en-ph',['backgroundSize','backgroundPosition','maskImage','backgroundImage']),
 h2CS:cs('.en-fi h2',['font','color','letterSpacing','textTransform','margin']), cardCS:cs('.en-cards .en-card',['font','color','border','borderRadius','background','boxShadow','padding','cursor']), nmCS:cs('.en-cards .en-card .en-nm',['font','letterSpacing','color','padding','textTransform']), ovCS:cs('.en-cards .en-card .en-ov',['font','color','letterSpacing']), poCS:cs('.en-cards .en-card .en-po',['font','color','letterSpacing']),
 actCS:cs('.en-fi .en-acts .en-btn',['font','color','letterSpacing','height','background','border','borderRadius']), actyCS:cs('.en-fi .en-acts .en-btn.en-y',['font','color','background','border']), atCS:cs('.en-at div',['font','color','gridTemplateColumns']), atbCS:cs('.en-at b',['font','color']), kvCS:cs('.en-kv div',['font','color','padding']), st3CS:cs('.en-st3 b',['font','color']), st3sCS:cs('.en-st3 small',['font','color','letterSpacing']), grlCS:cs('.en-grl',['font','color','letterSpacing']), grlbCS:cs('.en-grl b',['font','color','border','padding']),
 doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight,innerHeight].join(',')
}
