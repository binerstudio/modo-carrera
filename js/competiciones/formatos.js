/* ===== MODO CARRERA · ETAPA 6 · FORMATOS DE COMPETICIÓN REUTILIZABLES =====
   Un "formato" es un objeto de datos (descriptor) que dice cómo se juega una competición. Lo usan:
   - las ligas del juego (mcLeagueFmt en js/mc10-liga.js sale de acá: mismo resultado que antes, ver pruebas),
   - las copas continentales y nacionales (js/mc10-mundo.js toma de acá las fechas y fases),
   - los torneos personalizados (js/competiciones/torneos.js), que se juegan enteros con el motor de esta página,
   - los archivos de liga (data/ligas/*.js con MC_LIGA_ADD, ver INFORME_ETAPA_6.md).

   Tipos:
     'liga'          todos contra todos (1, 2 o más ruedas). Opcional: segunda fase dividida por posiciones
                     (con puntos a la mitad), torneos cortos (Apertura y Clausura).
     'liga-playoff'  liga + eliminación directa entre los mejores N (llave sembrada 1 vs N; byes si N no es potencia de 2).
     'grupos-ko'     grupos todos contra todos + eliminación directa con los K primeros de cada grupo (1º A vs 2º B...).
                     Variante 'suizo': una sola tabla, cada equipo juega F partidos contra rivales distintos.
     'ko'            eliminación directa (a uno o dos partidos; final a uno o dos; alargue y penales configurables).
   Además: 'ascenso' (reglas de ascenso y descenso entre divisiones) y 'clasificacion' (cupos a copas internacionales).
   Todo lo de este archivo es puro: no toca la carrera. */
(function(){
'use strict';
/* LEAGUES, CLUBS y LEAGUE_ORDER son constantes globales de js/core/01-base-v4.js (no cuelgan de window) */
const G=()=>({L:typeof LEAGUES!=='undefined'?LEAGUES:(window.LEAGUES||{}),C:typeof CLUBS!=='undefined'?CLUBS:(window.CLUBS||{}),O:typeof LEAGUE_ORDER!=='undefined'?LEAGUE_ORDER:(window.LEAGUE_ORDER||null)});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(s){let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function shuffle(a,R){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function poisson(l,R){const L=Math.exp(-l);let k=0,p=1;do{k++;p*=R()}while(p>L);return k-1}
/* fixture todos contra todos: método del círculo (idéntico al de js/mc10-liga.js) */
function circle(teams,pivot){const T=teams.slice();if(T.length%2)T.push(null);
 const F=T.includes(pivot)?pivot:T[0],L=T.filter(x=>x!==F),m=L.length,first=[];
 for(let r=0;r<m;r++){const day=[],o=L[r];if(o!==null)day.push(r%2===0?[F,o]:[o,F]);
  for(let k=1;k<=(m-1)/2;k++){const a=L[(r+k)%m],b=L[(r-k+m)%m];if(a===null||b===null)continue;day.push(2*k<=(m-1)/2?[a,b]:[b,a])}
  first.push(day)}return first}
function roundRobin(teams,pivot,legs,startLeg){const first=circle(teams,pivot),out=[];
 for(let l=0;l<legs;l++)first.forEach(d=>out.push(d.map(p=>(l+(startLeg||0))%2?[p[1],p[0]]:[p[0],p[1]])));return out}
function bracketOrder(P){let a=[1,2];while(a.length<P){const m=a.length*2+1,b=[];a.forEach(x=>{b.push(x);b.push(m-x)});a=b}return a.slice(0,P)}
const KO_NOMBRE=n=>n===2?'Final':n===4?'Semifinales':n===8?'Cuartos de final':n===16?'Octavos de final':n===32?'Dieciseisavos de final':'Ronda de '+n;

/* ---------- descriptores: valores por defecto y validación ---------- */
const DEF_KO={partidos:1,final:1,alargue:true,penales:true,neutralFinal:true,sorteo:false};
function normalizar(d){d=Object.assign({},d||{});
 d.tipo=d.tipo||'liga';
 if(!['liga','liga-playoff','grupos-ko','ko'].includes(d.tipo))throw new Error('Formato desconocido: '+d.tipo);
 d.ruedas=Math.max(1,+d.ruedas||(d.tipo==='ko'?1:2));
 d.desempate=Array.isArray(d.desempate)&&d.desempate.length?d.desempate.slice():['pts','dg','gf','nombre'];
 if(d.tipo==='liga-playoff')d.playoff=Object.assign({equipos:4},DEF_KO,d.playoff||{});
 if(d.tipo==='grupos-ko'){d.grupos=Object.assign({cantidad:2,clasifican:2,suizo:false,fechas:0},d.grupos||{});d.playoff=Object.assign({},DEF_KO,{partidos:2},d.playoff||{})}
 if(d.tipo==='ko')d.ko=Object.assign({},DEF_KO,d.ko||{});
 return d}
function validar(d,n){const e=[];try{d=normalizar(d)}catch(x){return[x.message]}
 if(n<2)e.push('Hacen falta al menos 2 equipos.');
 if(d.tipo==='liga-playoff'&&(d.playoff.equipos<2||d.playoff.equipos>n))e.push('Los equipos del playoff tienen que estar entre 2 y '+n+'.');
 if(d.tipo==='grupos-ko'&&!d.grupos.suizo){const g=d.grupos.cantidad;if(g<1||n<g*2)e.push('Con '+n+' equipos se pueden armar como mucho '+Math.floor(n/2)+' grupos.');
  if(d.grupos.clasifican<1||d.grupos.clasifican>Math.floor(n/g))e.push('Clasifican de 1 a '+Math.floor(n/g)+' por grupo.')}
 if(d.tipo==='grupos-ko'&&d.grupos.suizo){if(n%2)e.push('La fase liga necesita una cantidad par de equipos.');if(d.grupos.fechas<1||d.grupos.fechas>n-1)e.push('Fechas de la fase liga: de 1 a '+(n-1)+'.');if(d.grupos.clasifican<2||d.grupos.clasifican>n)e.push('Clasifican de 2 a '+n+'.')}
 return e}

/* ---------- tabla de posiciones con desempates ---------- */
/* partidos: [{h,a,gh,ga}] (los que tienen gh==null no cuentan). criterios: 'pts','dg','gf','dir' (enfrentamiento directo
   entre los empatados: puntos, diferencia y goles entre ellos), 'g' (victorias), 'nombre', 'sorteo' (con semilla) */
function tabla(equipos,partidos,criterios,semilla){criterios=criterios||['pts','dg','gf','nombre'];
 const T=new Map(equipos.map(n=>[n,{name:n,pj:0,g:0,e:0,p:0,gf:0,gc:0,dg:0,pts:0}]));
 const sumar=(T,f)=>{const H=T.get(f.h),A=T.get(f.a);if(!H||!A||f.gh==null)return;H.pj++;A.pj++;H.gf+=f.gh;H.gc+=f.ga;A.gf+=f.ga;A.gc+=f.gh;
  if(f.gh>f.ga){H.g++;A.p++;H.pts+=3}else if(f.gh<f.ga){A.g++;H.p++;A.pts+=3}else{H.e++;A.e++;H.pts++;A.pts++}};
 partidos.forEach(f=>sumar(T,f));T.forEach(r=>r.dg=r.gf-r.gc);
 const sr=semilla!=null?rng(hash('sorteo|'+semilla)):null,sorteo=new Map(equipos.map(n=>[n,sr?sr():0]));
 const cmpBase=(c,a,b)=>c==='pts'?b.pts-a.pts:c==='dg'?b.dg-a.dg:c==='gf'?b.gf-a.gf:c==='g'?b.g-a.g:c==='nombre'?a.name.localeCompare(b.name):c==='sorteo'?sorteo.get(a.name)-sorteo.get(b.name):0;
 let rows=[...T.values()];
 const ord=(lista,crit)=>{lista.sort((a,b)=>{for(const c of crit){if(c==='dir')continue;const v=cmpBase(c,a,b);if(v)return v}return 0});
  if(!crit.includes('dir'))return lista;
  /* enfrentamiento directo: se reordena cada bloque de empatados por los criterios anteriores a 'dir' */
  const ix=crit.indexOf('dir'),antes=crit.slice(0,ix),despues=crit.slice(ix+1);const out=[];let i=0;
  while(i<lista.length){let j=i+1;while(j<lista.length&&antes.every(c=>cmpBase(c,lista[i],lista[j])===0))j++;
   const bloque=lista.slice(i,j);
   if(bloque.length>1){const ns=new Set(bloque.map(r=>r.name));const sub=tabla(bloque.map(r=>r.name),partidos.filter(f=>ns.has(f.h)&&ns.has(f.a)),['pts','dg','gf']);
    const pos=new Map(sub.map((r,k)=>[r.name,r]));
    bloque.sort((a,b)=>{const A=pos.get(a.name),B=pos.get(b.name);const v=B.pts-A.pts||B.dg-A.dg||B.gf-A.gf;if(v)return v;for(const c of despues){const w=cmpBase(c,a,b);if(w)return w}return 0})}
   out.push(...bloque);i=j}
  return out};
 return ord(rows,criterios)}

/* ---------- partido simulado (se puede inyectar otro simulador) ---------- */
function simDefault(opts){const fz=opts.fuerza||(n=>window.mcTeamGRL?window.mcTeamGRL(n):60);
 if(!opts.fuerza&&window.mcSimScore)return(h,a,R,neutral)=>window.mcSimScore(h,a,R,neutral);
 return(h,a,R,neutral)=>{const d=fz(h)-fz(a)+(neutral?0:1.5);return[poisson(clamp(1.32*Math.exp(d*.055),.2,4.2),R),poisson(clamp(1.12*Math.exp(-d*.055),.2,3.8),R)]}}
function penales(a,b,R,fz){fz=fz||(n=>window.mcTeamGRL?window.mcTeamGRL(n):60);const pa=.5+clamp((fz(a)-fz(b))*.006,-.12,.12);let x=0,y=0;for(let i=0;i<5;i++){if(R()<.76)x++;if(R()<.76)y++}
 while(x===y){if(R()<.76)x++;if(R()<.76)y++}if((x>y)!==(R()<pa)){const t=x;x=y;y=t}return[x,y]}
/* alargue: 30 minutos = un tercio de los goles esperados (cada gol de una simulación de 90' cuenta con probabilidad 1/3) */
function alargue(sim,h,a,R,neutral){const s=sim(h,a,R,neutral);let x=0,y=0;for(let i=0;i<s[0];i++)if(R()<1/3)x++;for(let i=0;i<s[1];i++)if(R()<1/3)y++;return[x,y]}

/* ---------- cruce de eliminación directa ---------- */
/* cr: {a,b,partidos:[]} (a = mejor sembrado: define de local la vuelta). Resuelve con global, alargue y penales. */
function resolverCruce(cr,reglas){let ga=0,gb=0;cr.partidos.forEach(p=>{if(p.h===cr.a){ga+=p.gh+(p.eh||0);gb+=p.ga+(p.ea||0)}else{gb+=p.gh+(p.eh||0);ga+=p.ga+(p.ea||0)}});
 cr.agg=[ga,gb];if(ga!==gb){cr.w=ga>gb?cr.a:cr.b;return cr.w}
 const ult=cr.partidos[cr.partidos.length-1];if(ult&&ult.pen){cr.pen=ult.pen;cr.w=ult.pen[0]>ult.pen[1]?ult.h:ult.a;return cr.w}
 return null}
function jugarPartidoKO(cr,idx,total,reglas,sim,R,neutral,fz){
 const h=total===1||idx===1?cr.a:cr.b,a=h===cr.a?cr.b:cr.a;
 const s=sim(h,a,R,neutral&&total===1);const p={h,a,gh:s[0],ga:s[1]};cr.partidos.push(p);
 if(idx===total-1){let ga=0,gb=0;cr.partidos.forEach(x=>{if(x.h===cr.a){ga+=x.gh;gb+=x.ga}else{gb+=x.gh;ga+=x.ga}});
  if(ga===gb){if(reglas.alargue){const e=alargue(sim,h,a,R,neutral&&total===1);p.eh=e[0];p.ea=e[1];p.alargue=true;
    if(h===cr.a){ga+=e[0];gb+=e[1]}else{gb+=e[0];ga+=e[1]}}
   if(ga===gb){if(reglas.penales!==false)p.pen=penales(h,a,R,fz);else p.pen=R()<.5?[1,0]:[0,1]}}
  resolverCruce(cr,reglas)}
 return p}

/* ---------- competencia completa (motor de los torneos personalizados y de las pruebas) ---------- */
/* estado serializable: {v, desc, equipos, semilla, fases:[...], fi, campeon, subcampeon} */
function crear(desc,equipos,semilla){desc=normalizar(desc);const err=validar(desc,equipos.length);if(err.length)throw new Error(err.join(' '));
 const S={v:1,desc,equipos:equipos.slice(),semilla:String(semilla==null?Date.now():semilla),fases:[],fi:0,campeon:null,subcampeon:null,jugadas:0};
 const R=rng(hash(S.semilla+'|inicio'));
 if(desc.tipo==='liga'||desc.tipo==='liga-playoff')S.fases.push(faseLiga('Liga',S.equipos,desc.ruedas,null));
 else if(desc.tipo==='grupos-ko'){
  if(desc.grupos.suizo)S.fases.push(faseSuiza('Fase liga',S.equipos,desc.grupos.fechas,R));
  else{const g=desc.grupos.cantidad,sh=desc.grupos.sorteo===false?S.equipos.slice():shuffle(S.equipos,R);const grupos=[...Array(g)].map(()=>[]);
   /* bombos: se reparte en serpentina para que los grupos queden parejos */
   sh.forEach((t,i)=>{const vuelta=Math.floor(i/g),k=i%g;grupos[vuelta%2?g-1-k:k].push(t)});
   S.fases.push(faseGrupos('Fase de grupos',grupos,desc.ruedas))}}
 else S.fases.push(faseKO(desc.ko.sorteo?shuffle(S.equipos,R):S.equipos.slice(),desc.ko,null));
 return S}
function faseLiga(nombre,equipos,ruedas,grupoDe){const fx=[];roundRobin(equipos,equipos[0],ruedas,0).forEach((d,f)=>d.forEach(([h,a])=>fx.push({f,h,a,gh:null,ga:null})));
 return{tipo:'liga',nombre,grupos:[equipos.slice()],fx,fechas:fx.length?Math.max(...fx.map(x=>x.f))+1:0,ff:0}}
function faseGrupos(nombre,grupos,ruedas){const fx=[];let fechas=0;grupos.forEach((g,gi)=>{const d=roundRobin(g,g[0],ruedas,0);fechas=Math.max(fechas,d.length);d.forEach((x,f)=>x.forEach(([h,a])=>fx.push({g:gi,f,h,a,gh:null,ga:null})))});
 return{tipo:'liga',nombre,grupos:grupos.map(g=>g.slice()),fx,fechas,ff:0}}
function faseSuiza(nombre,equipos,fechas,R){const fx=[],met=new Set(),cnt=new Map(equipos.map(t=>[t,0]));
 for(let f=0;f<fechas;f++){let ok=false;for(let k=0;k<80&&!ok;k++){const pool=shuffle(equipos,R),used=new Set(),pares=[];ok=true;
   for(const t of pool){if(used.has(t))continue;const o=pool.find(x=>x!==t&&!used.has(x)&&!met.has(t+'|'+x));if(!o){if(equipos.length%2&&used.size===equipos.length-1)break;ok=false;break}used.add(t);used.add(o);pares.push(cnt.get(t)<=cnt.get(o)?[t,o]:[o,t])}
   if(ok)pares.forEach(([h,a])=>{met.add(h+'|'+a);met.add(a+'|'+h);cnt.set(h,cnt.get(h)+1);fx.push({g:0,f,h,a,gh:null,ga:null})})}
  if(!ok){const pool=shuffle(equipos,R);for(let i=0;i+1<pool.length;i+=2)fx.push({g:0,f,h:pool[i],a:pool[i+1],gh:null,ga:null})}}
 return{tipo:'liga',suizo:true,nombre,grupos:[equipos.slice()],fx,fechas,ff:0}}
/* llave: los sembrados en orden (1º, 2º...). Si no es potencia de 2, los mejores pasan la primera ronda sin jugar. */
function faseKO(sembrados,reglas,nombre){let P=1;while(P<sembrados.length)P*=2;const ord=bracketOrder(P),slots=ord.map(s=>s<=sembrados.length?sembrados[s-1]:null);
 return{tipo:'ko',nombre:nombre||'Eliminación directa',reglas:Object.assign({},DEF_KO,reglas||{}),rondas:[],slots,ri:-1,pi:0}}
function rondaKO(F){const prev=F.ri<0?F.slots:F.rondas[F.ri].cruces.map(c=>c.w);const cruces=[];
 for(let i=0;i<prev.length;i+=2){const a=prev[i],b=prev[i+1];if(a==null&&b==null)cruces.push({a:null,b:null,w:null,bye:true,partidos:[]});else if(a==null||b==null)cruces.push({a:a==null?b:a,b:null,w:a==null?b:a,bye:true,partidos:[]});else cruces.push({a,b,partidos:[],w:null})}
 const fin=prev.length===2;F.rondas.push({nombre:KO_NOMBRE(prev.length),final:fin,partidos:fin?F.reglas.final:F.reglas.partidos,cruces});F.ri++;F.pi=0}
function koTerminada(F){return F.ri>=0&&F.rondas[F.ri].final&&F.rondas[F.ri].cruces[0].w!=null}
function clasificadosGrupos(S,F){const d=S.desc;const k=d.grupos.clasifican;
 if(F.suizo){return tabla(F.grupos[0],F.fx,d.desempate,S.semilla).slice(0,d.grupos.clasifican||8).map(r=>r.name)}
 const tabs=F.grupos.map(g=>tabla(g,F.fx.filter(x=>F.grupos.indexOf(g)===x.g),d.desempate,S.semilla).map(r=>r.name));
 /* siembra: todos los primeros (por puntos), después los segundos... y la llave cruza 1º contra el peor clasificado */
 const out=[];for(let p=0;p<k;p++){const fila=tabs.map((t,gi)=>({n:t[p],gi})).filter(x=>x.n);
  const pts=new Map(tabla(fila.map(x=>x.n),F.fx,['pts','dg','gf','nombre']).map((r,i)=>[r.name,i]));
  fila.sort((x,y)=>pts.get(x.n)-pts.get(y.n));out.push(...fila.map(x=>x.n))}
 return out}
/* juega la próxima fecha (todas las series pendientes de esa fecha). Devuelve los partidos jugados. */
function avanzar(S,opts){opts=opts||{};if(S.campeon)return[];const sim=opts.sim||simDefault(opts),fz=opts.fuerza;
 const R=rng(hash(S.semilla+'|'+S.jugadas));S.jugadas++;const F=S.fases[S.fi];const hechos=[];
 if(F.tipo==='liga'){F.fx.filter(x=>x.f===F.ff&&x.gh==null).forEach(x=>{const s=sim(x.h,x.a,R,false);x.gh=s[0];x.ga=s[1];hechos.push(x)});F.ff++;
  if(F.ff>=F.fechas)terminarFase(S)}
 else{if(F.ri<0)rondaKO(F);const rd=F.rondas[F.ri],tot=rd.partidos;
  rd.cruces.forEach(c=>{if(c.w!=null||c.bye)return;hechos.push(jugarPartidoKO(c,F.pi,tot,F.reglas,sim,R,rd.final&&F.reglas.neutralFinal,fz))});
  F.pi++;if(F.pi>=tot){if(rd.final){const c=rd.cruces[0];S.campeon=c.w;S.subcampeon=c.w===c.a?c.b:c.a}else rondaKO(F)}}
 return hechos}
function terminarFase(S){const F=S.fases[S.fi],d=S.desc;
 if(d.tipo==='liga'){const t=tabla(F.grupos[0],F.fx,d.desempate,S.semilla);S.campeon=t[0].name;S.subcampeon=t[1]?t[1].name:null;return}
 let sembrados;
 if(d.tipo==='liga-playoff')sembrados=tabla(F.grupos[0],F.fx,d.desempate,S.semilla).slice(0,d.playoff.equipos).map(r=>r.name);
 else sembrados=clasificadosGrupos(S,F);
 const K=faseKO(sembrados,d.playoff,'Playoffs');
 if(d.tipo==='grupos-ko'&&!F.suizo)separarGrupos(K,n=>F.grupos.findIndex(g=>g.includes(n)));
 S.fases.push(K);S.fi++}
/* en la primera ronda no se cruzan dos equipos del mismo grupo: se intercambia el rival con otra llave */
function separarGrupos(K,gr){const s=K.slots;for(let i=0;i<s.length;i+=2){const a=s[i],b=s[i+1];if(a==null||b==null||gr(a)!==gr(b))continue;
  for(let j=0;j<s.length;j+=2){if(j===i)continue;const c=s[j],e=s[j+1];if(c==null||e==null)continue;
   if(gr(a)!==gr(e)&&gr(c)!==gr(b)){s[i+1]=e;s[j+1]=b;break}}}}
function simularTodo(S,opts){let g=0;while(!S.campeon&&g++<5000)avanzar(S,opts);return S}
function tablas(S){return S.fases.filter(f=>f.tipo==='liga').map(f=>({nombre:f.nombre,grupos:f.grupos.map((g,gi)=>tabla(g,f.fx.filter(x=>(x.g||0)===gi),S.desc.desempate,S.semilla))}))}
function proximaFecha(S){if(S.campeon)return null;const F=S.fases[S.fi];
 if(F.tipo==='liga')return{fase:F.nombre,fecha:F.ff+1,de:F.fechas,partidos:F.fx.filter(x=>x.f===F.ff).map(x=>({h:x.h,a:x.a}))};
 let rd=F.ri<0?null:F.rondas[F.ri];if(!rd){const prev=F.slots;rd={nombre:KO_NOMBRE(prev.length),partidos:prev.length===2?F.reglas.final:F.reglas.partidos}}
 return{fase:rd.nombre,fecha:F.pi+1,de:rd.partidos}}

/* ---------- ascensos y descensos entre divisiones ---------- */
/* reglas: [{sup:[código],inf:[códigos],bajan,suben (por grupo de abajo),po:[{s:['COD:pos',...],partidos,final}]}]
   tablas: {código:[clubes en orden final]}. Devuelve {mov:[[club,de,a,motivo]], nuevas:{código:[clubes]}, llaves:[...]} */
function ascensos(tablasFin,reglas,opts){opts=opts||{};const sim=opts.sim||simDefault(opts),R=rng(hash('asc|'+(opts.semilla||'')));
 const mem={};for(const k in tablasFin)mem[k]=tablasFin[k].slice();const mov=[],llaves=[];
 reglas.forEach(rg=>{const up=[],down=[];
  rg.sup.forEach(c=>{const t=tablasFin[c]||[];t.slice(t.length-(rg.bajan||0)).forEach(n=>down.push([n,c,'Descenso directo']))});
  rg.inf.forEach(c=>(tablasFin[c]||[]).slice(0,rg.suben||0).forEach(n=>up.push([n,c,'Ascenso directo'])));
  (rg.po||[]).forEach(po=>{const sl=po.s.map(x=>{const [c,p]=x.split(':');return(tablasFin[c]||[])[+p-1]||null});const parts=sl.filter(Boolean);if(parts.length<2)return;
   const S=crear({tipo:'ko',ko:{partidos:po.partidos||2,final:po.final||po.partidos||2,alargue:!!po.alargue,penales:true,neutralFinal:false}},parts,'po|'+(opts.semilla||'')+'|'+po.n);
   /* la llave respeta el orden de la regla: 1º vs último, etc. (ya lo hace la siembra por orden) */
   simularTodo(S,{sim});const w=S.campeon;llaves.push({nombre:po.n,parts,ganador:w});
   const supP=parts.filter(n=>rg.sup.some(c=>(tablasFin[c]||[]).includes(n)));
   if(!supP.includes(w))up.push([w,rg.inf.find(c=>(tablasFin[c]||[]).includes(w)),'Ascenso por playoff ('+po.n+')']);
   supP.filter(n=>n!==w).forEach(n=>down.push([n,rg.sup.find(c=>(tablasFin[c]||[]).includes(n)),'Pierde el playoff ('+po.n+')']))});
  /* los que suben ocupan las vacantes de los que bajan; si la regla queda despareja se avisa (no se inventan cupos) */
  if(up.length!==down.length)throw new Error(`Regla despareja (${rg.sup.join(',')}↔${rg.inf.join(',')}): suben ${up.length} y bajan ${down.length}`);
  const destinoBaja=c=>rg.inf.length===1?rg.inf[0]:null;
  up.forEach(([n,de],i)=>{const [m,deSup]=down[i];const aSup=deSup;const aInf=destinoBaja()||de;
   mem[de]=mem[de].filter(x=>x!==n);mem[aSup]=mem[aSup].filter(x=>x!==m);mem[aSup].push(n);mem[aInf].push(m);mov.push([n,de,aSup,up[i][2]]);mov.push([m,deSup,aInf,down[i][2]])})});
 return{mov,nuevas:mem,llaves}}

/* ---------- clasificación a copas internacionales ---------- */
/* cupos: [{comp, desde, hasta}] sobre la tabla final de una liga. Si un club ya clasificó a una copa de más nivel
   (aparece antes en la lista), el cupo pasa al siguiente de la tabla. */
function clasificacion(tablaFin,cupos){const usados=new Set(),out={};
 cupos.forEach(c=>{const n=c.hasta-c.desde+1;const lst=out[c.comp]=out[c.comp]||[];let i=c.desde-1,k=0;
  while(k<n&&i<tablaFin.length){const t=tablaFin[i++];if(!usados.has(t)){usados.add(t);lst.push(t);k++}}});
 return out}

/* ---------- catálogo: las ligas y copas que ya existen, expresadas como formatos ---------- */
/* datos que antes estaban adentro del motor de ligas (mismos valores) */
const LIGA_MITAD={'Austria':[0,1],'Rumanía':[0,1],'Bélgica':[0]};
const LIGA_PO_UNICO=['Estados Unidos','Australia','Nueva Zelanda','India','Albania','San Marino','Canadá','Jamaica','República Dominicana','Haití'];
function deLiga(country){const lg=G().L[country]||{},m=lg.mc10;
 if(m){const d={tipo:m.po?'liga-playoff':'liga',ruedas:m.legs||2,descenso:m.rel||0,copas:m.cups||[lg.copa||'Copa nacional'],desempate:['pts','dg','gf','nombre']};
  if(m.apcl)d.torneosCortos=true;
  if(m.grp)d.segundaFase=m.grp.map((g,i)=>({desde:g[0],hasta:g[1],ruedas:g[2],mitadPuntos:(LIGA_MITAD[country]||[]).includes(i)}));
  if(m.po)d.playoff={equipos:m.po,partidos:LIGA_PO_UNICO.includes(country)?1:2,final:LIGA_PO_UNICO.includes(country)?1:2,alargue:false,penales:true};
  d.origen='mc10';return d}
 const n=(G().C[country]||[]).length,one=n%2?n:n-1;
 return{tipo:'liga',ruedas:Math.max(1,Math.round((lg.fecha||one*2)/one)),descenso:lg.desc||0,copas:[lg.copa||'Copa nacional'],desempate:['pts','dg','gf','nombre'],origen:'base'}}
/* traducción al formato interno que usa js/mc10-liga.js (mismo objeto que daba la función anterior) */
function aFmtLiga(d,country){const po=d.playoff;return{legs:d.ruedas,grp:d.segundaFase?d.segundaFase.map(g=>[g.desde,g.hasta,g.ruedas]):null,po:po?po.equipos:0,apcl:!!d.torneosCortos,rel:d.descenso||0,
 half:d.segundaFase?d.segundaFase.map((g,i)=>g.mitadPuntos?i:-1).filter(i=>i>=0):[],poLegs:po?po.partidos:2,cups:d.copas}}
/* copas: el juego las nombra con un código corto; acá está qué significa cada uno */
const COPAS={
 swiss:{tipo:'grupos-ko',ruedas:1,grupos:{suizo:true,fechas:8,directos:8,repechaje:[9,24]},playoff:{partidos:2,final:1,alargue:false,penales:true,neutralFinal:true},nombre:'Fase liga de 36 (8 fechas) + repechaje 9º-24º + octavos a final'},
 swiss8:{tipo:'grupos-ko',ruedas:1,grupos:{suizo:true,fechas:8,clasifican:8},playoff:{partidos:2,final:1,alargue:false,penales:true,neutralFinal:true},nombre:'Fase liga (hasta 8 fechas) + cuartos a final'},
 g32:{tipo:'grupos-ko',ruedas:2,grupos:{cantidad:8,clasifican:2},playoff:{partidos:2,final:1,alargue:false,penales:true,neutralFinal:true},nombre:'8 grupos de 4 (ida y vuelta) + octavos a final'},
 g16:{tipo:'grupos-ko',ruedas:2,grupos:{cantidad:4,clasifican:2},playoff:{partidos:2,final:1,alargue:false,penales:true,neutralFinal:true},nombre:'4 grupos de 4 + cuartos a final'},
 g8:{tipo:'grupos-ko',ruedas:2,grupos:{cantidad:2,clasifican:2},playoff:{partidos:2,final:1,alargue:false,penales:true,neutralFinal:true},nombre:'2 grupos de 4 + semifinales y final'},
 ko2:{tipo:'ko',ko:{partidos:2,final:1,alargue:false,penales:true,neutralFinal:true},nombre:'Eliminación directa a ida y vuelta (final a un partido)'},
 cup:{tipo:'ko',ko:{partidos:1,final:1,alargue:false,penales:true,neutralFinal:true,sorteo:true},nombre:'Copa nacional: eliminación directa a partido único, con sorteo en cada ronda'},
 final:{tipo:'ko',ko:{partidos:1,final:1,alargue:false,penales:true,neutralFinal:true},nombre:'Final a partido único (supercopas)'}};
/* cupos a las copas internacionales por confederación (mismos valores que usaba js/mc10-mundo.js).
   UEFA y AFC: cupos por puesto en el ranking de países (posición 1, 2, ...); CONMEBOL: por país; CONCACAF y OFC: [país, cupos]. */
const CLASIFICACION={
 UEFA:{ucl:[5,5,4,4,3,2,2,1,1,1,1,1,1,1]},
 CONMEBOL:{lib:{Brasil:7,Argentina:6,Uruguay:3,Paraguay:3,Colombia:3,Ecuador:3,Chile:2,'Perú':2,Bolivia:2,Venezuela:1},sud:{Brasil:6,Argentina:6,Colombia:3,Ecuador:3,Uruguay:3,Paraguay:3,Chile:2,'Perú':2,Bolivia:2,Venezuela:2}},
 AFC:{acle:[3,3,3,3,2,2,2,1,1,1,1,1,1]},
 CONCACAF:{ccc:[['México',5],['Estados Unidos',5],['Canadá',1],['Costa Rica',1],['Honduras',1],['Guatemala',1],['Panamá',1],['El Salvador',1],['Jamaica',1]],cccRelleno:[['Estados Unidos',1],['México',1]],
  cacc:[['Costa Rica',3],['Honduras',3],['Guatemala',3],['Panamá',3],['El Salvador',2],['Nicaragua',1],['Belice',1]],cacb:[['Jamaica',2],['Haití',2],['República Dominicana',2],['Surinam',1],['Trinidad y Tobago',1],['Puerto Rico',1],['Curazao',1]]},
 OFC:{ofccl:[['Nueva Zelanda',2],['Tahití',1],['Fiyi',1],['Nueva Caledonia',1],['Islas Salomón',1],['Vanuatu',1],['Papúa Nueva Guinea',1]]}};
/* fechas planificadas totales de una copa (mismo número que usaba js/mc10-mundo.js) */
function fechasCopa(code,n){const c=COPAS[code];if(!c)return 2*Math.ceil(Math.log2(Math.max(2,n)))+1;
 if(code==='swiss')return 8+2+2+2+2+1;if(code==='swiss8')return 8+2+2+2+1;
 if(c.tipo==='grupos-ko')return 6+2+2+2+1;return 2*Math.ceil(Math.log2(Math.max(2,n)))+1}
function copa(code){return COPAS[code]?normalizar(COPAS[code]):null}
function catalogo(){const out={ligas:{},copas:{}};const g=G();
 Object.keys(g.C).forEach(c=>{if(g.L[c]||g.C[c].length)out.ligas[c]=deLiga(c)});
 for(const k in COPAS)out.copas[k]=normalizar(COPAS[k]);return out}
function describir(d){d=normalizar(d);const R=d.ruedas===1?'una rueda':d.ruedas===2?'ida y vuelta':d.ruedas+' ruedas';
 const ko=x=>`${x.partidos===1?'a un partido':'ida y vuelta'}${x.final!==x.partidos?(x.final===1?' (final a un partido)':' (final ida y vuelta)'):''}${x.alargue?', alargue':''}${x.penales!==false?' y penales':''}`;
 if(d.tipo==='liga')return `Liga, ${R}${d.torneosCortos?' (Apertura y Clausura)':''}${d.segundaFase?', con segunda fase dividida':''}.`;
 if(d.tipo==='liga-playoff')return `Liga (${R}) + playoff de ${d.playoff.equipos} ${ko(d.playoff)}.`;
 if(d.tipo==='grupos-ko')return d.grupos.suizo?`Fase liga (${d.grupos.fechas} fechas) + eliminación ${ko(d.playoff)}.`:`${d.grupos.cantidad} grupos (${R}), clasifican ${d.grupos.clasifican} por grupo + eliminación ${ko(d.playoff)}.`;
 return `Eliminación directa ${ko(d.ko)}.`}

window.MCFormatos={version:1,normalizar,validar,tabla,roundRobin,bracketOrder,crear,avanzar,simularTodo,tablas,proximaFecha,resolverCruce,
 ascensos,clasificacion,CLASIFICACION,deLiga,aFmtLiga,copa,fechasCopa,catalogo,describir,COPAS,LIGA_MITAD,LIGA_PO_UNICO,_rng:rng,_hash:hash,_penales:penales,_alargue:alargue,koNombre:KO_NOMBRE};
})();
