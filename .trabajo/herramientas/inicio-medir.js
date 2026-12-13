const q=(s)=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(), c=getComputedStyle(e); return [Math.round(r.top*10)/10, Math.round(r.height*10)/10, c.fontSize, c.lineHeight]};
const app=!!document.getElementById('miH');
if(app){ await crear(); limpiar(); go('home'); MCInicio.modo('carrera'); MCInicio.tab('jugar'); await esperar(400); }
const P=app?'#miH .en-s-jugar ':''; const K=s=>app?s:s.replace(/\.en-/g,'.');
const Q=s=>q(K(s)); return { hero:Q(P+'.en-jh'), kick:Q(P+'.en-jh .en-kick'), tt:Q(P+'.en-jh .en-tt'), ts:Q(P+'.en-jh .en-ts'), mt:Q(P+'.en-jh .en-mt'), row:Q(P+'.en-jh .en-row'), j2:Q(P+'.en-j2'), lbl:Q(P+'.en-lb2'), fld:q(app?P+'.en-busv':'.fld.vo'), chip:q(app?P+'.en-chf .en-chips button':'.vo .chips span'), lgs:Q(P+'.en-lgs'), img:q(app?P+'.en-jcl .badge-wrap':'.jcl img') };
