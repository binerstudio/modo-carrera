/* ===== MODO CARRERA · ETAPA 6 · CLÁSICOS Y RIVALIDADES =====
   Datos: data/clasicos.js (MC_CLASICOS: pares reales entre clubes del juego, con su fuente).
   Un clásico pesa más:
   - intensidad y presión: importancia del partido 1,35 como mínimo (el motor v2 la usa para faltas, tarjetas y tensión;
     el v3 recibe el mismo contexto) y el árbitro un 12% más severo (más tarjetas), con tope 1,4;
   - público: estadio lleno (aviso en la previa) y +1 M de taquilla cuando sos local. Valor genérico (el juego no tiene
     datos reales de asistencia ni de recaudación por partido): está marcado como tal en la previa;
   - presión de la directiva: ganarlo suma 3 puntos de confianza extra y perderlo resta 4 extra;
   - en el calendario y en el rótulo del partido aparece "CLÁSICO".
   Los partidos entre clubes de la IA que son clásicos también se simulan con más importancia (más tarjetas).
   No cambia ningún partido que no sea clásico. */
(function(){
'use strict';
const L=window.MC_CLASICOS||[];const F=window.MC_CLASICOS_FUENTES||[];
const K=(a,b)=>a<b?a+'\u0001'+b:b+'\u0001'+a;
const M=new Map(),POR=new Map();
L.forEach(r=>{const x={a:r[0],b:r[1],nombre:r[2],pais:r[3],fuente:F[r[4]]||''};M.set(K(r[0],r[1]),x);[r[0],r[1]].forEach(c=>{if(!POR.has(c))POR.set(c,[]);POR.get(c).push(x)})});
const IMP=1.35,SEV=1.12,SEV_MAX=1.4;
const MC={total:M.size,es:(a,b)=>a&&b?M.get(K(a,b))||null:null,de:c=>(POR.get(c)||[]).slice(),lista:()=>[...M.values()],IMP,SEV,SEV_MAX};
window.MCClasicos=MC;

/* ---- partido del usuario: se ajusta el contexto que arma js/motor/conexion.js (v2) y que el v3 también usa ---- */
const oCreate=window.createMatch;
if(typeof oCreate==='function')window.createMatch=function(){const r=oCreate.apply(this,arguments);
 try{if(typeof match!=='undefined'&&match){const x=MC.es(match.home,match.away);
  if(x){match.clasico={nombre:x.nombre};const V=match.v2;
   if(V){V.importancia=Math.max(V.importancia||1,IMP);if(V.arbitro)V.arbitro.severidad=+Math.min(SEV_MAX,(V.arbitro.severidad||1)*SEV).toFixed(2)}
   if(match.compLabel!=null&&!/CLÁSICO/.test(match.compLabel))match.compLabel=String(match.compLabel||'')+(match.compLabel?' · ':'')+'CLÁSICO';
   if(window.mcMatchEv)mcMatchEv(match,'🔥 CLÁSICO',`${x.nombre}. Estadio lleno y máxima presión: el partido se juega con más intensidad y el árbitro va a estar más estricto. (Público: valor genérico, el juego no tiene datos reales de asistencia.)`,true,'')}}
 }catch(e){console.warn('clásicos',e)}return r};

/* ---- al terminar: taquilla del clásico (local) y presión de la directiva ---- */
const oFinish=window.finishMatch;
if(typeof oFinish==='function')window.finishMatch=function(){const m=(typeof match!=='undefined')?match:null;const ya=m&&m.done;
 const r=oFinish.apply(this,arguments);
 try{if(m&&m.clasico&&!ya&&m.done&&typeof career!=='undefined'&&career&&!m._clasicoCerrado){m._clasicoCerrado=true;
  const own=career.club,gf=m.home===own?m.h:m.a,ga=m.home===own?m.a:m.h,res=gf>ga?'W':gf<ga?'L':'D';
  if(m.home===own)career.budget=+(career.budget+1).toFixed(2);
  if(res==='W')career.board=Math.min(99,career.board+3);else if(res==='L')career.board=Math.max(5,career.board-4);
  career.inbox.unshift(`🔥 ${m.clasico.nombre}: ${res==='W'?'¡ganaste el clásico! La directiva y la hinchada festejan.':res==='L'?'perdiste el clásico. La directiva está molesta.':'empate en el clásico.'}${m.home===own?' Taquilla de clásico: +1 M (valor genérico).':''}`);
  try{save()}catch(e){}}
 }catch(e){console.warn('clásicos',e)}return r};

/* ---- partidos de la IA (motor v2): los clásicos se simulan con más importancia ---- */
if(window.MCMotor&&typeof MCMotor.simular==='function'){const oSim=MCMotor.simular;
 /* etapa 7: el motor sin este agregado queda a mano (las competencias online usan el motor puro, igual que el servidor) */
 if(!MCMotor.simularBase)MCMotor.simularBase=oSim;
 MCMotor.simular=function(loc,vis,opt){try{if(loc&&vis&&MC.es(loc.name,vis.name)){opt=Object.assign({},opt||{});opt.importancia=Math.max(opt.importancia||1,IMP)}}catch(e){}
  return oSim.call(this,loc,vis,opt)}}

/* ---- calendario: marca de clásico en las filas y en los días del mes ---- */
function marcar(root){if(typeof career==='undefined'||!career)return;const own=career.club;
 root.querySelectorAll('.ci .op, .m12-fxl .op span, .mc-fx .mc-t span').forEach(el=>{if(el.dataset.cl)return;el.dataset.cl='1';
  const opp=(el.childNodes[0]&&el.childNodes[0].nodeType===3?el.childNodes[0].textContent:el.textContent).trim();const x=MC.es(own,opp);
  if(x){const t=document.createElement('span');t.className='mc-clasico';t.textContent='CLÁSICO';t.title=x.nombre;el.appendChild(t)}});
 root.querySelectorAll('.m12-cal .d.m[title], #m12Cal .d.m[title], .d.m[title]').forEach(el=>{if(el.dataset.cl)return;el.dataset.cl='1';
  const t=el.getAttribute('title')||'';const m=t.match(/(?:vs|en) ([^|]+?)(?:\s*\||$)/);if(m&&MC.es(own,m[1].trim())){el.classList.add('mc-cl');el.setAttribute('title',t+' · CLÁSICO')}})}
MC.marcar=marcar;
const st=document.createElement('style');st.textContent='.mc-clasico{display:inline-block;margin-left:6px;padding:1px 5px;border-radius:5px;background:#d6332f;color:#fff;font:800 9px/1.4 system-ui,sans-serif;letter-spacing:.06em;vertical-align:middle}.d.m.mc-cl{box-shadow:inset 0 0 0 2px #d6332f}';
document.head.appendChild(st);
let pend=false;const obs=new MutationObserver(()=>{if(pend)return;pend=true;requestAnimationFrame(()=>{pend=false;try{marcar(document)}catch(e){}})});
const arrancar=()=>{try{obs.observe(document.body,{childList:true,subtree:true})}catch(e){}};
if(document.body)arrancar();else document.addEventListener('DOMContentLoaded',arrancar);
})();
