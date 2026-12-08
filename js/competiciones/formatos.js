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
 /* opcionales (los usa el modo Federación): Apertura y Clausura, y segunda fase dividida (campeonato / descenso) */
 if(d.cortos){if(d.tipo==='liga')d.cortos=Object.assign({final:0,partidos:2,ruedas:1,neutral:0},d.cortos===true?{}:d.cortos);else delete d.cortos}
 if(d.fases2){if(d.tipo==='liga'&&!d.cortos)d.fases2=Object.assign({campeonato:6,arrastre:'todo',ruedas:1},d.fases2);else delete d.fases2}
 return d}
function validar(d,n){const e=[];try{d=normalizar(d)}catch(x){return[x.message]}
 if(n<2)e.push('Hacen falta al menos 2 equipos.');
 if(d.tipo==='liga-playoff'&&(d.playoff.equipos<2||d.playoff.equipos>n))e.push('Los equipos del playoff tienen que estar entre 2 y '+n+'.');
 if(d.tipo==='grupos-ko'&&!d.grupos.suizo){const g=d.grupos.cantidad;if(g<1||n<g*2)e.push('Con '+n+' equipos se pueden armar como mucho '+Math.floor(n/2)+' grupos.');
  if(d.grupos.clasifican<1||d.grupos.clasifican>Math.floor(n/g))e.push('Clasifican de 1 a '+Math.floor(n/g)+' por grupo.')}
 if(d.tipo==='grupos-ko'&&d.grupos.suizo){if(n%2)e.push('La fase liga necesita una cantidad par de equipos.');if(d.grupos.fechas<1||d.grupos.fechas>n-1)e.push('Fechas de la fase liga: de 1 a '+(n-1)+'.');if(d.grupos.clasifican<2||d.grupos.clasifican>n)e.push('Clasifican de 2 a '+n+'.')}
 if(d.fases2&&(d.fases2.campeonato<2||d.fases2.campeonato>n-2))e.push('La fase campeonato va de 2 a '+Math.max(2,n-2)+' equipos.');
 return e}

/* ---------- tabla de posiciones con desempates ---------- */
/* partidos: [{h,a,gh,ga}] (los que tienen gh==null no cuentan). criterios: 'pts','dg','gf','dir' (enfrentamiento directo
   entre los empatados: puntos, diferencia y goles entre ellos), 'g' (victorias), 'pp' (menos derrotas), 'nombre', 'sorteo' (con semilla).
   puntos (opcional): [ganado, empatado, perdido]; por defecto [3,1,0] (los torneos personalizados pueden usar 2-1-0 o 3-2-1)
   extra (opcional): {bonus:{dif,pts} (punto extra al que gana por dif goles o más), penal (los empates se definen por penales:
   el ganador suma uno más), ajuste:{club:puntos} (quitas o sumas de puntos), base:{club:puntos} (puntos que arrastra de otra fase)} */
function tabla(equipos,partidos,criterios,semilla,puntos,extra){criterios=criterios||['pts','dg','gf','nombre'];const P=Array.isArray(puntos)&&puntos.length===3?puntos.map(Number):[3,1,0];
 const X=extra||null,BON=X&&X.bonus&&+X.bonus.dif>0?X.bonus:null,AJ=X&&X.ajuste||null,BA=X&&X.base||null;
 const T=new Map(equipos.map(n=>[n,X?{name:n,pj:0,g:0,e:0,p:0,gf:0,gc:0,dg:0,pts:(BA&&+BA[n]||0)+(AJ&&+AJ[n]||0),aj:AJ&&+AJ[n]||0,base:BA&&+BA[n]||0}:{name:n,pj:0,g:0,e:0,p:0,gf:0,gc:0,dg:0,pts:0}]));
 const sumar=(T,f)=>{const H=T.get(f.h),A=T.get(f.a);if(!H||!A||f.gh==null)return;H.pj++;A.pj++;H.gf+=f.gh;H.gc+=f.ga;A.gf+=f.ga;A.gc+=f.gh;
  if(f.gh>f.ga){H.g++;A.p++;H.pts+=P[0];A.pts+=P[2]}else if(f.gh<f.ga){A.g++;H.p++;A.pts+=P[0];H.pts+=P[2]}else{H.e++;A.e++;H.pts+=P[1];A.pts+=P[1]}
  if(X){if(BON&&Math.abs(f.gh-f.ga)>=+BON.dif)(f.gh>f.ga?H:A).pts+=+BON.pts||1;if(X.penal&&f.gh===f.ga&&f.pen)(f.pen[0]>f.pen[1]?H:A).pts+=1}};
 partidos.forEach(f=>sumar(T,f));T.forEach(r=>r.dg=r.gf-r.gc);
 const sr=semilla!=null?rng(hash('sorteo|'+semilla)):null,sorteo=new Map(equipos.map(n=>[n,sr?sr():0]));
 const cmpBase=(c,a,b)=>c==='pts'?b.pts-a.pts:c==='dg'?b.dg-a.dg:c==='gf'?b.gf-a.gf:c==='g'?b.g-a.g:c==='pp'?a.p-b.p:c==='nombre'?a.name.localeCompare(b.name):c==='sorteo'?sorteo.get(a.name)-sorteo.get(b.name):0;
 let rows=[...T.values()];
 const ord=(lista,crit)=>{lista.sort((a,b)=>{for(const c of crit){if(c==='dir')continue;const v=cmpBase(c,a,b);if(v)return v}return 0});
  if(!crit.includes('dir'))return lista;
  /* enfrentamiento directo: se reordena cada bloque de empatados por los criterios anteriores a 'dir' */
  const ix=crit.indexOf('dir'),antes=crit.slice(0,ix),despues=crit.slice(ix+1);const out=[];let i=0;
  while(i<lista.length){let j=i+1;while(j<lista.length&&antes.every(c=>cmpBase(c,lista[i],lista[j])===0))j++;
   const bloque=lista.slice(i,j);
   if(bloque.length>1){const ns=new Set(bloque.map(r=>r.name));const sub=tabla(bloque.map(r=>r.name),partidos.filter(f=>ns.has(f.h)&&ns.has(f.a)),['pts','dg','gf'],null,P);
    const pos=new Map(sub.map((r,k)=>[r.name,r]));
    bloque.sort((a,b)=>{const A=pos.get(a.name),B=pos.get(b.name);const v=B.pts-A.pts||B.dg-A.dg||B.gf-A.gf;if(v)return v;for(const c of despues){const w=cmpBase(c,a,b);if(w)return w}return 0})}
   out.push(...bloque);i=j}
  return out};
 return ord(rows,criterios)}

/* extras de la tabla según el descriptor (undefined si no usa ninguno: la tabla es la de siempre) */
function extraDe(S,F){const d=S.desc;if(!d.bonus&&!d.penalesEmpate&&!d.ajustes&&!(F&&F.base))return undefined;
 return{bonus:d.bonus||null,penal:!!d.penalesEmpate,ajuste:d.ajustes||null,base:F&&F.base||null}}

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
 const s=sim(h,a,R,neutral==='todos'||neutral&&total===1);const p={h,a,gh:s[0],ga:s[1]};cr.partidos.push(p);
 if(idx===total-1){let ga=0,gb=0;cr.partidos.forEach(x=>{if(x.h===cr.a){ga+=x.gh;gb+=x.ga}else{gb+=x.gh;ga+=x.ga}});
  if(ga===gb){if(reglas.alargue){const e=alargue(sim,h,a,R,neutral==='todos'||neutral&&total===1);p.eh=e[0];p.ea=e[1];p.alargue=true;
    if(h===cr.a){ga+=e[0];gb+=e[1]}else{gb+=e[0];ga+=e[1]}}
   if(ga===gb){if(reglas.penales!==false)p.pen=penales(h,a,R,fz);else p.pen=R()<.5?[1,0]:[0,1]}}
  resolverCruce(cr,reglas)}
 return p}

/* ---------- competencia completa (motor de los torneos personalizados y de las pruebas) ---------- */
/* estado serializable: {v, desc, equipos, semilla, fases:[...], fi, campeon, subcampeon} */
function crear(desc,equipos,semilla){desc=normalizar(desc);const err=validar(desc,equipos.length);if(err.length)throw new Error(err.join(' '));
 const S={v:1,desc,equipos:equipos.slice(),semilla:String(semilla==null?Date.now():semilla),fases:[],fi:0,campeon:null,subcampeon:null,jugadas:0};
 const R=rng(hash(S.semilla+'|inicio'));
 if(desc.tipo==='liga'&&desc.cortos)S.fases.push(Object.assign(faseLiga('Apertura',S.equipos,desc.cortos.ruedas,null),{corto:'A'}));
 else if(desc.tipo==='liga'||desc.tipo==='liga-playoff')S.fases.push(faseLiga(desc.fases2?'Fase regular':'Liga',S.equipos,desc.ruedas,null));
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
 if(F.suizo){return tabla(F.grupos[0],F.fx,d.desempate,S.semilla,d.puntos,extraDe(S,F)).slice(0,d.grupos.clasifican||8).map(r=>r.name)}
 const tabs=F.grupos.map(g=>tabla(g,F.fx.filter(x=>F.grupos.indexOf(g)===x.g),d.desempate,S.semilla,d.puntos,extraDe(S,F)).map(r=>r.name));
 /* siembra: todos los primeros (por puntos), después los segundos... y la llave cruza 1º contra el peor clasificado */
 const out=[];for(let p=0;p<k;p++){const fila=tabs.map((t,gi)=>({n:t[p],gi})).filter(x=>x.n);
  const pts=new Map(tabla(fila.map(x=>x.n),F.fx,['pts','dg','gf','nombre'],null,d.puntos).map((r,i)=>[r.name,i]));
  fila.sort((x,y)=>pts.get(x.n)-pts.get(y.n));out.push(...fila.map(x=>x.n))}
 return out}
/* juega la próxima fecha (todas las series pendientes de esa fecha). Devuelve los partidos jugados. */
function avanzar(S,opts){opts=opts||{};if(S.campeon)return[];const sim=opts.sim||simDefault(opts),fz=opts.fuerza;
 const R=rng(hash(S.semilla+'|'+S.jugadas));S.jugadas++;const F=S.fases[S.fi];const hechos=[];
 /* sede 'neutral' (torneos personalizados): todos los partidos en cancha neutral; si no se elige, como siempre */
 const todoNeutral=S.desc.sede==='neutral';
 if(F.tipo==='liga'){F.fx.filter(x=>x.f===F.ff&&x.gh==null).forEach(x=>{const s=sim(x.h,x.a,R,todoNeutral);x.gh=s[0];x.ga=s[1];if(S.desc.penalesEmpate&&x.gh===x.ga)x.pen=penales(x.h,x.a,R,fz);hechos.push(x)});F.ff++;
  if(F.ff>=F.fechas)terminarFase(S)}
 else{if(F.ri<0)rondaKO(F);const rd=F.rondas[F.ri],tot=rd.partidos;
  rd.cruces.forEach(c=>{if(c.w!=null||c.bye)return;hechos.push(jugarPartidoKO(c,F.pi,tot,F.reglas,sim,R,todoNeutral?'todos':rd.final&&F.reglas.neutralFinal,fz))});
  F.pi++;if(F.pi>=tot){if(rd.final){const c=rd.cruces[0];S.campeon=c.w;S.subcampeon=c.w===c.a?c.b:c.a}else rondaKO(F)}}
 return hechos}
function terminarFase(S){const F=S.fases[S.fi],d=S.desc,ex=extraDe(S,F);
 /* Apertura y Clausura: la vuelta invierte las localías; si los campeones son distintos y hay final, la juegan (local en la vuelta el mejor de la tabla anual) */
 if(d.tipo==='liga'&&d.cortos&&F.corto){const t=tabla(F.grupos[0],F.fx,d.desempate,S.semilla,d.puntos,ex);
  if(F.corto==='A'){S.campeones={apertura:t[0].name,clausura:null};const G=faseLiga('Clausura',S.equipos,d.cortos.ruedas,null);if(d.cortos.ruedas%2)G.fx.forEach(x=>{const h=x.h;x.h=x.a;x.a=h});G.corto='C';S.fases.push(G);S.fi++;return}
  const A=S.campeones.apertura,C=t[0].name;S.campeones.clausura=C;const an=tablaAnual(S).map(r=>r.name),ord=[A,C].sort((x,y)=>an.indexOf(x)-an.indexOf(y));
  if(d.cortos.final&&A!==C){const p=d.cortos.partidos===1?1:2;S.fases.push(faseKO(ord,{partidos:p,final:p,neutralFinal:p===1&&!!d.cortos.neutral},'Final'));S.fi++;return}
  S.campeon=ord[0];S.subcampeon=A===C?(an.find(n=>n!==A)||null):ord[1];return}
 /* segunda fase dividida: los primeros juegan la fase campeonato y el resto la de descenso, con los puntos que arrastran */
 if(d.tipo==='liga'&&d.fases2&&!F.f2){const t=tabla(F.grupos[0],F.fx,d.desempate,S.semilla,d.puntos,ex),k=d.fases2.campeonato,ar=d.fases2.arrastre,base={};
  t.forEach(r=>base[r.name]=ar==='nada'?0:ar==='mitad'?Math.ceil(r.pts/2):r.pts);
  const G=faseGrupos('Segunda fase',[t.slice(0,k).map(r=>r.name),t.slice(k).map(r=>r.name)],d.fases2.ruedas);G.f2=1;G.base=base;G.nombresG=['Fase campeonato','Fase descenso'];S.fases.push(G);S.fi++;return}
 if(d.tipo==='liga'){const t=tabla(F.grupos[0],F.f2?F.fx.filter(x=>x.g===0):F.fx,d.desempate,S.semilla,d.puntos,ex);S.campeon=t[0].name;S.subcampeon=t[1]?t[1].name:null;return}
 let sembrados;
 if(d.tipo==='liga-playoff')sembrados=tabla(F.grupos[0],F.fx,d.desempate,S.semilla,d.puntos,ex).slice(0,d.playoff.equipos).map(r=>r.name);
 else sembrados=clasificadosGrupos(S,F);
 const K=faseKO(sembrados,d.playoff,'Playoffs');
 if(d.tipo==='grupos-ko'&&!F.suizo)separarGrupos(K,n=>F.grupos.findIndex(g=>g.includes(n)));
 S.fases.push(K);S.fi++}
/* en la primera ronda no se cruzan dos equipos del mismo grupo: se intercambia el rival con otra llave */
function separarGrupos(K,gr){const s=K.slots;for(let i=0;i<s.length;i+=2){const a=s[i],b=s[i+1];if(a==null||b==null||gr(a)!==gr(b))continue;
  for(let j=0;j<s.length;j+=2){if(j===i)continue;const c=s[j],e=s[j+1];if(c==null||e==null)continue;
   if(gr(a)!==gr(e)&&gr(c)!==gr(b)){s[i+1]=e;s[j+1]=b;break}}}}
function simularTodo(S,opts){let g=0;while(!S.campeon&&g++<5000)avanzar(S,opts);return S}
function tablas(S){return S.fases.filter(f=>f.tipo==='liga').map(f=>({nombre:f.nombre,grupos:f.grupos.map((g,gi)=>tabla(g,f.fx.filter(x=>(x.g||0)===gi),S.desc.desempate,S.semilla,S.desc.puntos,extraDe(S,f)))}))}
/* tabla anual: suma todos los partidos de liga de la temporada (Apertura + Clausura, o las dos fases) */
function tablaAnual(S){const fx=S.fases.filter(f=>f.tipo==='liga').flatMap(f=>f.fx);return tabla(S.equipos,fx,S.desc.desempate,S.semilla,S.desc.puntos,extraDe(S,null))}
/* orden final de la temporada (el que usan los descensos y los cupos): liga → su tabla; Apertura/Clausura → tabla anual;
   segunda fase → la de campeonato y después la de descenso; copas → campeón, subcampeón y por la ronda en la que quedaron */
function tablaFinal(S){const d=S.desc,L=S.fases.filter(f=>f.tipo==='liga');
 if(d.tipo==='liga'&&d.cortos)return tablaAnual(S).map(r=>r.name);
 const F2=L.find(f=>f.f2);if(F2)return F2.grupos.flatMap((g,gi)=>tabla(g,F2.fx.filter(x=>x.g===gi),d.desempate,S.semilla,d.puntos,extraDe(S,F2)).map(r=>r.name));
 if((d.tipo==='liga'||d.tipo==='liga-playoff')&&L[0])return tabla(L[0].grupos[0],L[0].fx,d.desempate,S.semilla,d.puntos,extraDe(S,L[0])).map(r=>r.name);
 const out=[];const add=n=>{if(n&&!out.includes(n))out.push(n)};add(S.campeon);add(S.subcampeon);
 S.fases.slice().reverse().forEach(f=>{if(f.tipo==='ko')f.rondas.slice().reverse().forEach(r=>r.cruces.forEach(c=>{add(c.w);add(c.a);add(c.b)}));
  else tabla(f.grupos.flat(),f.fx,['pts','dg','gf','nombre'],null,d.puntos,extraDe(S,f)).forEach(r=>add(r.name))});
 S.equipos.forEach(add);return out}
/* descenso por promedios: reg = [[temporada, club, puntos, partidos]]; cuenta las últimas N temporadas (hasta 'temporada') */
function promedios(reg,N,temporada,equipos){const m=new Map(equipos.map(n=>[n,{name:n,pts:0,pj:0,t:0,prom:0}]));
 (reg||[]).forEach(x=>{const r=m.get(x[1]);if(!r||x[0]>temporada||x[0]<=temporada-N)return;r.pts+=+x[2]||0;r.pj+=+x[3]||0;r.t++});
 const out=[...m.values()];out.forEach(r=>r.prom=r.pj?Math.round(r.pts/r.pj*1000)/1000:0);
 return out.sort((a,b)=>b.prom-a.prom||b.pts-a.pts||a.name.localeCompare(b.name))}
/* orden para descender: los k peores promedios van al fondo (el peor último); el resto mantiene el orden de la tabla */
function ordenDescenso(orden,prom,k){if(!k)return orden.slice();const peor=prom.filter(r=>orden.includes(r.name)).slice(-k).map(r=>r.name);return orden.filter(n=>!peor.includes(n)).concat(peor)}
/* partidos de la próxima fecha (liga, grupos o la ida/vuelta que toca de una llave), sin modificar el estado.
   En una llave, el local sigue la misma regla que avanzar(): a un partido o en la vuelta define el mejor sembrado. */
function partidosProximos(S){if(S.campeon)return[];const F=S.fases[S.fi];
 if(F.tipo==='liga')return F.fx.filter(x=>x.f===F.ff&&x.gh==null).map(x=>({h:x.h,a:x.a,g:x.g||0}));
 let cruces,tot,pi;if(F.ri<0){const prev=F.slots;cruces=[];for(let i=0;i<prev.length;i+=2){const a=prev[i],b=prev[i+1];if(a!=null&&b!=null)cruces.push({a,b,w:null})}
  tot=prev.length===2?F.reglas.final:F.reglas.partidos;pi=0}
 else{const rd=F.rondas[F.ri];cruces=rd.cruces.filter(c=>c.w==null&&!c.bye);tot=rd.partidos;pi=F.pi}
 return cruces.map(c=>{const h=tot===1||pi===1?c.a:c.b;return{h,a:h===c.a?c.b:c.a}})}
function proximaFecha(S){if(S.campeon)return null;const F=S.fases[S.fi];
 if(F.tipo==='liga')return{fase:F.nombre,fecha:F.ff+1,de:F.fechas,partidos:F.fx.filter(x=>x.f===F.ff).map(x=>({h:x.h,a:x.a}))};
 let rd=F.ri<0?null:F.rondas[F.ri];if(!rd){const prev=F.slots;rd={nombre:KO_NOMBRE(prev.length),partidos:prev.length===2?F.reglas.final:F.reglas.partidos}}
 return{fase:rd.nombre,fecha:F.pi+1,de:rd.partidos}}

/* ---------- ascensos y descensos entre divisiones ---------- */
/* Formato de una regla (frontera entre dos niveles de un país):
   {sup:[códigos de arriba], inf:[códigos de abajo], bajan (directo, por grupo de arriba), suben (directo, por grupo de abajo),
    subenPorGrupo:{código:n} (grupos con cupos distintos), faseAscenso:{equipos (los N primeros de cada grupo de abajo),
    suben, nombre} (liguilla todos contra todos), playoffs:[{nombre, cruces:['COD:pos' | 'COD*:pos' (mejor N.º entre los
    grupos) | 'LIG:pos' (puesto en la fase de ascenso)], partidosPorRonda:[...], final (1 o 2), neutral, alargue}]}
   El ganador de cada playoff juega arriba; los de arriba que lo pierden bajan.
   normRegla acepta también la forma corta de los archivos de datos (po:[{n,s,legs,final2,neutral}], subenG, liguilla). */
function normRegla(rg){if(rg&&rg.playoffs&&rg._f6)return rg;const o={_f6:1,sup:rg.sup.slice(),inf:rg.inf.slice(),bajan:rg.bajan||0,suben:rg.suben||0,pais:rg.pais||''};if(rg.libre)o.libre=1;
 if(rg.subenPorGrupo||rg.subenG)o.subenPorGrupo=Object.assign({},rg.subenPorGrupo||rg.subenG);
 if(rg.faseAscenso)o.faseAscenso=Object.assign({},rg.faseAscenso);
 else if(rg.liguilla)o.faseAscenso={equipos:rg.liguilla,suben:rg.suben||0,nombre:rg.nombreLig||'Fase de ascenso'};
 o.playoffs=(rg.playoffs||rg.po||[]).map(p=>p.cruces?Object.assign({},p):{nombre:p.n,cruces:p.s.slice(),
  partidosPorRonda:p.legs?p.legs.slice():null,final:p.final!=null?p.final:(p.final2?2:(p.partidos||1)),partidos:p.partidos||null,neutral:!!p.neutral,alargue:!!p.alargue,datos:p});
 /* formas cortas (modo Federación): final entre los ganadores de las zonas, reducido (los de 'desde' a 'hasta' de abajo
    se juegan un ascenso más) y promoción (el k-ésimo de abajo para arriba de la división superior contra el que sigue abajo).
    ref: código de la tabla de abajo que se usa (por defecto la primera zona). */
 const PO=(nombre,cruces,x)=>({nombre,cruces,partidosPorRonda:null,final:+x.partidos===1?1:2,partidos:+x.partidos===1?1:2,neutral:!!x.neutral,alargue:true});
 if(rg.finalZonas&&o.inf.length>1)o.playoffs.push(PO(rg.finalZonas.nombre||'Final por el ascenso',o.inf.map(c=>c+':'+(subenDe(o,c)+1)),rg.finalZonas));
 if(rg.reducido&&rg.reducido.hasta>rg.reducido.desde){const r=rg.reducido,ref=r.ref||o.inf[0],c=[];for(let p=r.desde;p<=r.hasta;p++)c.push(ref+':'+p);o.playoffs.push(PO(r.nombre||'Reducido',c,r))}
 if(rg.promocion&&rg.promocion.series>0){const r=rg.promocion,ref=r.ref||o.inf[0];for(let i=1;i<=r.series;i++)o.playoffs.push(PO((r.nombre||'Promoción')+(r.series>1?' '+i:''),[o.sup[0]+':-'+(o.bajan+i),ref+':'+((r.desde||o.suben+1)+i-1)],r))}
 if(rg.cerrada){o.cerrada=1;o.bajan=0;o.suben=0;delete o.subenPorGrupo;delete o.faseAscenso;o.playoffs=[]}
 return o}
const subenDe=(rg,c)=>rg.subenPorGrupo&&rg.subenPorGrupo[c]!=null?rg.subenPorGrupo[c]:(rg.suben||0);
/* núcleo común: decide quién sube y quién baja en una regla. H (ganchos que da quien lo usa):
   tabla(c) → nombres en orden final; elig(c) → los que pueden subir; esDe(n,c); puedeSubir(n); sembrar(ref,lig);
   liguilla(equipos) → orden final de la fase de ascenso; jugarLlave(po,sl,parts,pi) → ganador (o null); llave(x);
   aplicar(up,down,rg): mueve a los clubes. up/down: [[club, de, motivo]] */
function aplicarRegla(rg,H){rg=normRegla(rg);const up=[],down=[];let lig=null;
 rg.sup.forEach(c=>{const t=H.tabla(c);t.slice(t.length-(rg.bajan||0)).forEach(n=>down.push([n,c,'Descenso directo']))});
 if(rg.faseAscenso){const fa=rg.faseAscenso,teams=[];rg.inf.forEach(c=>H.elig(c).slice(0,fa.equipos).forEach(n=>teams.push(n)));
  lig=H.liguilla(teams);H.llave({tipo:'liguilla',nombre:fa.nombre||'Fase de ascenso',orden:lig});
  lig.filter(n=>H.puedeSubir(n)).slice(0,fa.suben||0).forEach(n=>up.push([n,rg.inf.find(c=>H.esDe(n,c)),'Ascenso (fase de ascenso)']))}
 else rg.inf.forEach(c=>H.elig(c).slice(0,subenDe(rg,c)).forEach(n=>up.push([n,c,'Ascenso directo'])));
 rg.playoffs.forEach((po,pi)=>{const sl=po.cruces.map(x=>H.sembrar(x,lig));const parts=sl.filter(Boolean);if(parts.length<2)return;
  const w=H.jugarLlave(po,sl,parts,pi);if(!w)return;
  const supP=parts.filter(n=>rg.sup.some(c=>H.esDe(n,c)));
  if(!supP.includes(w))up.push([w,rg.inf.find(c=>H.esDe(w,c)),'Ascenso por playoff ('+po.nombre+')']);
  supP.filter(n=>n!==w).forEach(n=>down.push([n,rg.sup.find(c=>H.esDe(n,c)),'Pierde el playoff ('+po.nombre+')']))});
 return H.aplicar(up,down,rg)}
/* versión autónoma (torneos, pruebas, ligas por archivo): tablas = {código:[clubes en orden final]}.
   Devuelve {mov:[[club,de,a,motivo]], nuevas:{código:[clubes]}, llaves:[...]}. Si una regla queda despareja, avisa. */
function ascensos(tablasFin,reglas,opts){opts=opts||{};const sim=opts.sim||simDefault(opts),R=rng(hash('asc|'+(opts.semilla||'')));
 const mem={};for(const k in tablasFin)mem[k]=tablasFin[k].slice();const mov=[],llaves=[];
 const tb=c=>tablasFin[c]||[],pos=(t,p)=>(+p<0?t[t.length+ +p]:t[+p-1])||null;
 const H={tabla:tb,elig:tb,esDe:(n,c)=>tb(c).includes(n),puedeSubir:()=>true,llave:x=>llaves.push(x),
  sembrar:(x,lig)=>{const [c,p]=String(x).split(':');if(c==='LIG')return lig?lig[+p-1]||null:null;
   if(c.endsWith('*')){const pre=c.slice(0,-1);const cs=Object.keys(tablasFin).filter(k=>k.startsWith(pre));return cs.map(k=>pos(tb(k),p)).filter(Boolean)[0]||null}
   return pos(tb(c),p)},
  liguilla:teams=>{const S=crear({tipo:'liga',ruedas:1},teams,'lig|'+(opts.semilla||''));simularTodo(S,{sim});return tablas(S)[0].grupos[0].map(r=>r.name)},
  jugarLlave:(po,sl,parts)=>{const d=po.datos||po;const pp=d.partidos||(po.partidosPorRonda&&po.partidosPorRonda[0])||2;
   const S=crear({tipo:'ko',ko:{partidos:pp,final:d.final||po.final||pp,alargue:!!po.alargue,penales:true,neutralFinal:!!po.neutral}},parts,'po|'+(opts.semilla||'')+'|'+po.nombre);
   simularTodo(S,{sim});llaves.push({nombre:po.nombre,parts,ganador:S.campeon});return S.campeon},
  aplicar:(up,down,rg)=>{
   /* los que suben ocupan las vacantes de los que bajan; si la regla queda despareja se avisa (no se inventan cupos) */
   if(up.length!==down.length&&!rg.libre)throw new Error(`Regla despareja (${rg.sup.join(',')}↔${rg.inf.join(',')}): suben ${up.length} y bajan ${down.length}`);
   const k=Math.min(up.length,down.length);
   up.slice(0,k).forEach(([n,de],i)=>{const [m,deSup]=down[i];const aInf=rg.inf.length===1?rg.inf[0]:de;
    mem[de]=mem[de].filter(x=>x!==n);mem[deSup]=mem[deSup].filter(x=>x!==m);mem[deSup].push(n);mem[aInf].push(m);mov.push([n,de,deSup,up[i][2]]);mov.push([m,deSup,aInf,down[i][2]])});
   /* regla libre (modo Federación: ascensos distintos de los descensos): los que sobran van a la zona con menos equipos
      y las divisiones cambian de tamaño */
   const menor=cs=>cs.reduce((b,c)=>(mem[c]||[]).length<(mem[b]||[]).length?c:b,cs[0]);
   up.slice(k).forEach(([n,de,mot])=>{const a=menor(rg.sup);mem[de]=mem[de].filter(x=>x!==n);mem[a].push(n);mov.push([n,de,a,mot])});
   down.slice(k).forEach(([m,de,mot])=>{const a=menor(rg.inf);mem[de]=mem[de].filter(x=>x!==m);mem[a].push(m);mov.push([m,de,a,mot])})}};
 reglas.forEach(rg=>aplicarRegla(rg,H));
 return{mov,nuevas:mem,llaves}}
/* descriptor de una división de ascenso (datos de las etapas de datos: data/divisiones.js y data/mundo/*.js) */
function deDivision(d,reglas){if(!d)return null;const rs=(reglas||[]).map(normRegla);
 const arriba=rs.find(r=>r.inf.includes(d.c)),abajo=rs.find(r=>r.sup.includes(d.c));
 const o={tipo:'liga',ruedas:d.legs||2,descenso:abajo?abajo.bajan:0,copas:d.copas||[],desempate:['pts','dg','gf','nombre'],origen:'division',
  division:{codigo:d.c,pais:d.p,nivel:d.lv,grupo:d.g||''}};
 if(arriba){o.ascenso={suben:subenDe(arriba,d.c),faseAscenso:arriba.faseAscenso||null,playoffs:arriba.playoffs.filter(p=>p.cruces.some(s=>String(s).split(':')[0]===d.c||(String(s).split(':')[0].endsWith('*')&&d.c.startsWith(String(s).split(':')[0].slice(0,-1))))).map(p=>p.nombre)}}
 return o}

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
function catalogo(){const out={ligas:{},copas:{},reglas:[]};const g=G();const DR=window.MC_DIVR,DD=window.MC_DIVS;
 Object.keys(g.C).forEach(c=>{if(g.L[c]||g.C[c].length){const d=deLiga(c);const dv=DR&&DR.byKey[c];if(dv){const x=deDivision(dv,DD&&DD.reglas);d.division=x.division;if(x.ascenso)d.ascenso=x.ascenso;d.descenso=x.descenso;d.origen='division'}out.ligas[c]=d}});
 if(DD&&DD.reglas)out.reglas=DD.reglas.map(normRegla);
 for(const k in COPAS)out.copas[k]=normalizar(COPAS[k]);return out}
function describir(d){d=normalizar(d);const R=d.ruedas===1?'una rueda':d.ruedas===2?'ida y vuelta':d.ruedas+' ruedas';
 const ko=x=>`${x.partidos===1?'a un partido':'ida y vuelta'}${x.final!==x.partidos?(x.final===1?' (final a un partido)':' (final ida y vuelta)'):''}${x.alargue?', alargue':''}${x.penales!==false?' y penales':''}`;
 if(d.tipo==='liga')return `Liga, ${d.cortos?(d.cortos.ruedas===1?'una rueda':d.cortos.ruedas+' ruedas')+' por torneo':R}${d.torneosCortos||d.cortos?' (Apertura y Clausura'+(d.cortos&&d.cortos.final?' con final':'')+')':''}${d.segundaFase||d.fases2?', con segunda fase dividida':''}.`;
 if(d.tipo==='liga-playoff')return `Liga (${R}) + playoff de ${d.playoff.equipos} ${ko(d.playoff)}.`;
 if(d.tipo==='grupos-ko')return d.grupos.suizo?`Fase liga (${d.grupos.fechas} fechas) + eliminación ${ko(d.playoff)}.`:`${d.grupos.cantidad} grupos (${R}), clasifican ${d.grupos.clasifican} por grupo + eliminación ${ko(d.playoff)}.`;
 return `Eliminación directa ${ko(d.ko)}.`}

window.MCFormatos={version:1,normalizar,validar,tabla,tablaAnual,tablaFinal,promedios,ordenDescenso,roundRobin,bracketOrder,crear,avanzar,simularTodo,tablas,proximaFecha,partidosProximos,resolverCruce,
 ascensos,aplicarRegla,normRegla,deDivision,clasificacion,CLASIFICACION,deLiga,aFmtLiga,copa,fechasCopa,catalogo,describir,COPAS,LIGA_MITAD,LIGA_PO_UNICO,_rng:rng,_hash:hash,_penales:penales,_alargue:alargue,koNombre:KO_NOMBRE};
})();
