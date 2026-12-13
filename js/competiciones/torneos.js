/* ===== MODO CARRERA · TORNEOS PERSONALIZADOS (etapa 6, rediseño 12.15 según las imágenes 5 a 10) =====
   El usuario arma un torneo con clubes de cualquier liga y lo juega aparte de su carrera:
   - se guarda en localStorage 'mc_torneos_v1' (la carrera sigue en sus claves y no se toca);
   - el motor de las fases, cruces, desempates y puntos es el de js/competiciones/formatos.js;
   - asistente de 4 pasos: General (nombre, tipo, temporada, región, cantidad), Equipos (ligas, países, buscar, mis
     equipos), Formato (liga, grupos + eliminatorias, eliminatoria directa, liga + playoffs; vueltas; puntos 3-1-0,
     2-1-0 o 3-2-1; desempates ordenables arrastrando) y Reglas (orden del calendario, sede, premios, fichajes,
     plantillas actuales, mostrar GRL, árbitros realistas, fechas);
   - torneos nuevos (v2): cada club juega con su plantel guardado en el torneo (los 18 mejores, de la base o de tu
     carrera si elegís "usar plantillas actuales"); la fuerza sale de su mejor once. Con "permitir fichajes" se pueden
     pasar jugadores entre clubes del torneo y cambia la fuerza. Con "árbitros realistas" a veces hay una roja que
     debilita a un equipo en ese partido (se ve en los resultados). Los torneos viejos (v1) se juegan como antes.
   Se abre desde el inicio (modo Torneos personalizados) y funciona aunque no haya ninguna carrera. */
(function(){
'use strict';
const KEY='mc_torneos_v1';
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const fold=s=>String(s==null?'':s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const F=()=>window.MCFormatos;
const CL=()=>typeof CLUBS!=='undefined'?CLUBS:{};
const ORD=()=>typeof LEAGUE_ORDER!=='undefined'?LEAGUE_ORDER.filter(c=>CL()[c]&&CL()[c].length):Object.keys(CL());
const lgName=c=>{try{return(typeof LEAGUES!=='undefined'&&LEAGUES[c]&&LEAGUES[c].nombre)||c}catch(e){return c}};
const badge=(n,s)=>{try{return window.clubBadge?clubBadge(n,s):''}catch(e){return ''}};
const paisDe=k=>{try{return window.MC_DIVR&&MC_DIVR.paisDe?MC_DIVR.paisDe(k):String(k).split(' · ')[0]}catch(e){return String(k).split(' · ')[0]}};
const confDe=k=>{try{return(LEAGUES[k]||{}).conf||(LEAGUES[paisDe(k)]||{}).conf||''}catch(e){return ''}};
const grlClub=c=>{try{const v=window.mcClubStrength?mcClubStrength(c):window.mcTeamGRL?mcTeamGRL(c):60;return Math.round(+v||60)}catch(e){return 60}};
function hash(s){let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rngDe(s){let a=hash(s);return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function leer(){try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d&&Array.isArray(d.lista))return d}catch(e){}return{v:1,lista:[]}}
function guardar(d){try{localStorage.setItem(KEY,JSON.stringify(d));return true}catch(e){
 /* sin lugar: se descarta el detalle de los partidos (goles, estadísticas) de los torneos archivados y terminados, y se reintenta */
 try{d.lista.forEach((t,i)=>{if(i&&(t.archivado||t.estado.campeon)&&t.det){t.det={};t.detRecortado=true}});localStorage.setItem(KEY,JSON.stringify(d));return true}catch(e2){}
 console.warn('torneos: no se pudo guardar',e);return false}}
const PUNTOS={'3-1-0':[3,1,0],'2-1-0':[2,1,0],'3-2-1':[3,2,1]};
const CRIT=[['dg','Diferencia de goles'],['gf','Goles a favor'],['dir','Enfrentamiento directo'],['pp','Menor cantidad de derrotas'],['g','Partidos ganados'],['sorteo','Sorteo']];
const CRITN=Object.fromEntries(CRIT);

/* ---------- crear / jugar (API; la usan la pantalla, el online y las pruebas) ---------- */
function descDe(o){const t=o.tipo;const ko={partidos:+o.koPartidos||1,final:+o.finalPartidos||1,alargue:o.alargue!==false,penales:true,neutralFinal:o.neutral!==false,sorteo:!!o.sorteo};
 const des=Array.isArray(o.desempate)&&o.desempate.length?['pts'].concat(o.desempate.filter(c=>CRITN[c]&&c!=='pts')).concat(o.desempate.includes('sorteo')?[]:['sorteo']):['pts','dg','gf','dir','sorteo'];
 const extra={};if(o.puntos&&PUNTOS[o.puntos]&&o.puntos!=='3-1-0')extra.puntos=PUNTOS[o.puntos];if(o.sede==='neutral')extra.sede='neutral';
 if(t==='liga')return Object.assign({tipo:t,ruedas:+o.ruedas||2,desempate:des},extra);
 if(t==='liga-playoff')return Object.assign({tipo:t,ruedas:+o.ruedas||2,playoff:Object.assign({equipos:+o.playoff||4},ko),desempate:des},extra);
 if(t==='grupos-ko')return Object.assign({tipo:t,ruedas:+o.ruedas||1,grupos:{cantidad:+o.grupos||2,clasifican:+o.clasifican||2},playoff:ko,desempate:des},extra);
 return Object.assign({tipo:'ko',ko},extra)}
/* planteles del torneo: los 18 mejores de cada club (de la base del juego o de tu carrera, según "usar plantillas actuales") */
function plantelesDe(equipos,actuales){const out={};let c=null;const hay=typeof career!=='undefined';
 try{if(!actuales&&hay){c=career;career=null;window.__mcNoCareer=true}
  equipos.forEach(e=>{let rows=[];try{rows=window.rosterFor?rosterFor(e):[]}catch(x){}
   if(actuales&&hay&&career&&career.club===e)rows=career.players.map(p=>[p.name,p.pos,p.rating]);
   out[e]=rows.filter(r=>r&&['POR','DEF','MED','DEL'].includes(r[1])).map(r=>[String(r[0]),r[1],Math.round(+r[2]||60)]).sort((a,b)=>b[2]-a[2]).slice(0,18)})}
 finally{if(!actuales&&hay){window.__mcNoCareer=false;career=c}}
 return out}
/* fuerza de un club en el torneo: su mejor once (1 arquero, 4 defensores, 3 medios y 3 delanteros) */
function fuerzaDe(T,club){const P=T.planteles&&T.planteles[club];if(!P||P.length<11)return grlClub(club);
 const need={POR:1,DEF:4,MED:3,DEL:3},xi=[],used=new Set();['POR','DEF','MED','DEL'].forEach(k=>P.filter(r=>r[1]===k).slice(0,need[k]).forEach(r=>{xi.push(r[2]);used.add(r)}));
 P.filter(r=>!used.has(r)).forEach(r=>{if(xi.length<11)xi.push(r[2])});return xi.reduce((a,b)=>a+b,0)/xi.length}
function opcionesSim(T){if(!T.planteles)return{};/* v1: como antes (simulador de resultados del juego) */
 /* 12.16: torneos nuevos con motor (cada partido con el motor v2 del juego y su detalle; los que jugás con ▶, con el v3) */
 if(T.motor&&window.MCTorneos._zona)return window.MCTorneos._zona.opciones(T);
 const base=n=>fuerzaDe(T,n);const R=T.reglas||{};
 if(!R.arbitros)return{fuerza:base};
 /* árbitros realistas: en algunos partidos hay una roja; ese equipo juega ese partido con menos fuerza */
 const S=T.estado,r=rngDe('arb|'+S.semilla+'|'+S.jugadas);const tarj=T.tarjetas=T.tarjetas||[];let rojas=null;
 const fz=n=>base(n)-(rojas&&rojas.has(n)?4:0);
 const sim0=(h,a,RR,neutral)=>{const d=fz(h)-fz(a)+(neutral?0:1.5);const po=(l,R2)=>{const L=Math.exp(-l);let k=0,p=1;do{k++;p*=R2()}while(p>L);return k-1};
  const cl=(v,x,y)=>Math.max(x,Math.min(y,v));return[po(cl(1.32*Math.exp(d*.055),.2,4.2),RR),po(cl(1.12*Math.exp(-d*.055),.2,3.8),RR)]};
 return{fuerza:fz,sim:(h,a,RR,neutral)=>{rojas=new Set();const x=r();if(x<.1){const quien=x<.05?h:a;rojas.add(quien);tarj.push({j:S.jugadas,h,a,roja:quien})}const s=sim0(h,a,RR,neutral);rojas=null;return s}}}
function jornadasDe(desc,n){try{const S=F().crear(desc,Array.from({length:n},(_,i)=>'E'+i),'x');let k=0;const cl=JSON.parse(JSON.stringify(S));
  while(!cl.campeon&&k<400){F().avanzar(cl,{sim:()=>[1,0]});k++}return k}catch(e){return 0}}
function crear(o){const desc=descDe(o);let eq=(o.equipos||[]).slice();const err=F().validar(desc,eq.length);if(err.length)throw new Error(err.join(' '));
 const id='t'+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36);const semilla=o.semilla!=null?o.semilla:id;
 /* orden del calendario: sorteado (mezcla con la semilla) o en el orden de la lista */
 if(o.calendario==='sorteo'){const R=rngDe('cal|'+semilla);for(let i=eq.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[eq[i],eq[j]]=[eq[j],eq[i]]}}
 const S=F().crear(desc,eq,semilla);
 const pOn=Array.isArray(o.premiosOn)?o.premiosOn:[true,true,true];
 const T={id,v:2,nombre:String(o.nombre||'Mi torneo').slice(0,60),creado:Date.now(),club:o.club&&eq.includes(o.club)?o.club:null,
  premios:(o.premios||[]).map((p,i)=>pOn[i]===false?'':String(p||'').slice(0,60)),premiosOn:pOn,tipoTorneo:o.tipoTorneo||null,temporada:o.temporada||null,region:o.region||'',
  reglas:{calendario:o.calendario||'lista',sede:o.sede||'local',fichajes:!!o.fichajes,plantillas:!!o.plantillas,mostrarGRL:o.mostrarGRL!==false,arbitros:!!o.arbitros},
  inicio:o.inicio||null,motor:window.MCMotor&&window.MCMotor.simular?'v2':undefined,eq:{},det:{},pre:{},reglasSim:{dificultad:'normal',realismo:'realista',balance:'real'},cfg:JSON.parse(JSON.stringify(Object.assign({},o,{equipos:(o.equipos||[]).slice()}))),estado:S};
 T.planteles=plantelesDe(eq,!!o.plantillas);
 const d=leer();d.lista.unshift(T);guardar(d);return T}
function obtener(id){return leer().lista.find(t=>t.id===id)||null}
function actualizar(T){const d=leer();const i=d.lista.findIndex(t=>t.id===T.id);if(i>=0)d.lista[i]=T;else d.lista.unshift(T);guardar(d)}
function borrar(id){const d=leer();d.lista=d.lista.filter(t=>t.id!==id);guardar(d)}
function jugarFecha(id){const T=obtener(id);if(!T||T.estado.campeon)return T;F().avanzar(T.estado,opcionesSim(T));T.pre={};actualizar(T);return T}
function simularTodo(id){const T=obtener(id);if(!T)return null;let g=0;while(!T.estado.campeon&&g++<5000){F().avanzar(T.estado,opcionesSim(T));T.pre={}}actualizar(T);return T}
function renombrar(id,n){const T=obtener(id);if(!T)return null;T.nombre=String(n||T.nombre).slice(0,60);actualizar(T);return T}
function duplicar(id){const T=obtener(id);if(!T)return null;const o=T.cfg||{nombre:T.nombre,tipo:T.estado.desc.tipo,equipos:T.estado.equipos};
 const N=crear(Object.assign({},o,{nombre:(T.nombre+' (copia)').slice(0,60),semilla:undefined}));
 /* la copia conserva la imagen, los equipos editados y las reglas de simulación */
 if(T.logo||T.eq||T.reglasSim){if(T.logo)N.logo=T.logo;if(T.eq&&N.motor)N.eq=JSON.parse(JSON.stringify(T.eq));if(T.reglasSim&&N.motor)N.reglasSim=Object.assign({},T.reglasSim);actualizar(N)}return N}
function fichar(id,jugador,de,a){const T=obtener(id);if(!T||!T.planteles||!(T.reglas||{}).fichajes)throw new Error('Este torneo no permite fichajes.');
 const P=T.planteles;const i=(P[de]||[]).findIndex(r=>r[0]===jugador);if(i<0)throw new Error('Ese jugador no está en '+de);
 if(P[de].length<=12)throw new Error(de+' se quedaría sin plantel.');if((P[a]||[]).length>=26)throw new Error(a+' ya tiene 26 jugadores.');
 const r=P[de].splice(i,1)[0];(P[a]=P[a]||[]).push(r);P[a].sort((x,y)=>y[2]-x[2]);(T.fichajes=T.fichajes||[]).push({j:T.estado.jugadas,jugador,de,a});actualizar(T);return T}
window.MCTorneos={KEY,_plantelesDe:plantelesDe,listo,leer,crear,obtener,actualizar,jugarFecha,simularTodo,borrar,renombrar,duplicar,fichar,descDe,jornadasDe,fuerzaDe,abrir,cerrar};

/* ---------- pantalla ---------- */
const IC={
 copa:'<svg viewBox="0 0 24 24"><path d="M7 3h10v5a5 5 0 01-10 0zM7 5H3.5c0 3 1.6 5 4.2 5.3M17 5h3.5c0 3-1.6 5-4.2 5.3M11 13.5h2V17h-2zM8 18h8v3H8z" fill="currentColor"/></svg>',
 copaOro:'<svg viewBox="0 0 64 64"><defs><linearGradient id="tgO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".5" stop-color="#e7b43c"/><stop offset="1" stop-color="#9c6a0b"/></linearGradient></defs><path d="M22 8h20v14c0 7-4.5 12-10 12s-10-5-10-12z" fill="url(#tgO)"/><path d="M22 12h-7c0 6 3 10 8 10.5M42 12h7c0 6-3 10-8 10.5" fill="none" stroke="url(#tgO)" stroke-width="3"/><path d="M29 34h6v7h-6zM23 42h18v6H23z" fill="url(#tgO)"/><path d="M8 26c-3 9 1 19 11 24M56 26c3 9-1 19-11 24" fill="none" stroke="url(#tgO)" stroke-width="3" stroke-linecap="round"/><path d="M8 30l-4 2M7 37l-4 1M8 44l-3 2M56 30l4 2M57 37l4 1M56 44l3 2" stroke="url(#tgO)" stroke-width="3" stroke-linecap="round"/></svg>',
 atras:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 corona:'<svg viewBox="0 0 40 24"><defs><linearGradient id="tgC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".55" stop-color="#e7b43c"/><stop offset="1" stop-color="#b8820f"/></linearGradient></defs><path d="M2 8l8 7 10-13 10 13 8-7-3 14H5z" fill="url(#tgC)"/></svg>',
 cal:'<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M3.5 9.5h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.9"/><path d="M7 13h2v2H7zM11 13h2v2h-2zM15 13h2v2h-2zM7 16.5h2v2H7zM11 16.5h2v2h-2z" fill="currentColor"/></svg>',
 gente:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.2" fill="currentColor"/><path d="M5.5 20c0-3.8 2.9-6.2 6.5-6.2s6.5 2.4 6.5 6.2z" fill="currentColor"/><circle cx="5.2" cy="9.5" r="2.4" fill="currentColor"/><circle cx="18.8" cy="9.5" r="2.4" fill="currentColor"/><path d="M.5 18.5c0-2.8 2-4.6 4.7-4.6.7 0 1.4.1 2 .4-1.2 1.2-2 2.6-2.2 4.2zM23.5 18.5c0-2.8-2-4.6-4.7-4.6-.7 0-1.4.1-2 .4 1.2 1.2 2 2.6 2.2 4.2z" fill="currentColor"/></svg>',
 globo:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
 ajustes:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19.4 13a7.7 7.7 0 000-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 00-1.7-1L15 3.3h-4l-.4 2.6a7.4 7.4 0 00-1.7 1l-2.5-1-2 3.5L6.6 11a7.7 7.7 0 000 2l-2.1 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1l.4 2.6h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 110-7 3.5 3.5 0 010 7z" transform="translate(-1 0)"/></svg>',
 play:'<svg viewBox="0 0 24 24"><path d="M7 4.5l13 7.5-13 7.5z" fill="currentColor"/></svg>',
 barras:'<svg viewBox="0 0 24 24"><path d="M4 14h4v6H4zM10 9h4v11h-4zM16 4h4v16h-4z" fill="currentColor"/></svg>',
 ligaT:'<svg viewBox="0 0 24 24"><path d="M5 6h2M5 12h2M5 18h2M10 6h10M10 12h10M10 18h10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
 gruposT:'<svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="2.6" fill="currentColor"/><circle cx="6" cy="12" r="2.6" fill="currentColor"/><circle cx="18" cy="12" r="2.6" fill="currentColor"/><path d="M2.5 20c0-2.6 1.6-4.4 3.5-4.4S9.5 17.4 9.5 20zM14.5 20c0-2.6 1.6-4.4 3.5-4.4s3.5 1.8 3.5 4.4zM8.5 13.5c0-2.6 1.6-4.4 3.5-4.4s3.5 1.8 3.5 4.4z" fill="currentColor"/></svg>',
 koT:'<svg viewBox="0 0 24 24"><path d="M3 4h5v4H3zM3 16h5v4H3zM8 6h3v12H8M11 12h3M14 10h5v4h-5z" fill="none" stroke="currentColor" stroke-width="1.9"/></svg>',
 copaT:'<svg viewBox="0 0 24 24"><path d="M7 3h10v5a5 5 0 01-10 0zM7 5H3.5c0 3 1.6 5 4.2 5.3M17 5h3.5c0 3-1.6 5-4.2 5.3M11 13.5h2V17h-2zM8 18h8v3H8z" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
 superT:'<svg viewBox="0 0 24 24"><path d="M7 3h10v5a5 5 0 01-10 0zM7 5H3.5c0 3 1.6 5 4.2 5.3M17 5h3.5c0 3-1.6 5-4.2 5.3M11 13.5h2V17h-2zM8 18h8v3H8z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 4.2l.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z" fill="currentColor"/></svg>',
 mixtoT:'<svg viewBox="0 0 24 24"><path d="M9.5 3h5v4h-5zM3 17h5v4H3zM16 17h5v4h-5zM12 7v4M5.5 17v-3h13v3M12 11v3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
 sliders:'<svg viewBox="0 0 24 24"><path d="M3 6h12M19 6h2M3 12h4M11 12h10M3 18h14M21 18h0" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="17" cy="6" r="2" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="9" cy="12" r="2" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="19" cy="18" r="2" fill="none" stroke="currentColor" stroke-width="1.9"/></svg>',
 balanza:'<svg viewBox="0 0 24 24"><path d="M12 3v18M7 21h10M4 7h16M6 7l-3 7h6zM18 7l-3 7h6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
 vueltas:'<svg viewBox="0 0 24 24"><path d="M4 8h13l-3-3M20 16H7l3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 flechas:'<svg viewBox="0 0 24 24"><path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 medalla:'<svg viewBox="0 0 24 24"><path d="M8 2h3l1 4 1-4h3l-2.5 7h-3z" fill="currentColor"/><circle cx="12" cy="15" r="5.5" fill="currentColor"/><text x="12" y="17.6" text-anchor="middle" font-size="7" font-weight="800" fill="#0b1527">$</text></svg>',
 silbato:'<svg viewBox="0 0 24 24"><path d="M3 11a5 5 0 005 5h4l9-5V7H8a5 5 0 00-5 4z" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="8" cy="11" r="1.8" fill="currentColor"/></svg>',
 bandera:'<svg viewBox="0 0 24 24"><path d="M5 21V4M5 4h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>',
 lupa:'<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15 15l5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
 estrella:'<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
 tilde:'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 info:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v6M12 7.5v.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
 puntos:'<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="19" r="2" fill="currentColor"/></svg>',
 arrastre:'<svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1.7" fill="currentColor"/><circle cx="15" cy="6" r="1.7" fill="currentColor"/><circle cx="9" cy="12" r="1.7" fill="currentColor"/><circle cx="15" cy="12" r="1.7" fill="currentColor"/><circle cx="9" cy="18" r="1.7" fill="currentColor"/><circle cx="15" cy="18" r="1.7" fill="currentColor"/></svg>',
 chev:'<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
const TIPOS_T=[['liga','Liga','copaT'],['copa','Copa','copaT'],['supercopa','Supercopa','superT'],['mixto','Torneo Mixto','mixtoT']];
const FORMATOS=[['liga','Liga','(Todos contra todos)','ligaT'],['grupos-ko','Grupos +','Eliminatorias','gruposT'],['ko','Eliminatoria','(Directa)','koT'],['liga-playoff','Liga +','Playoffs','copaT']];
const DEF_TIPO={liga:{tipo:'liga'},copa:{tipo:'ko'},supercopa:{tipo:'ko',n:4},mixto:{tipo:'grupos-ko'}};
let V={vista:'lista',id:null,f:null,q:'',err:'',online:false,paso:1,tab:'ligas',sub:'partidos',menu:null};
const hoyISO=()=>{const d=new Date();return d.toISOString().slice(0,10)};
function nuevoForm(){return{nombre:'',tipoTorneo:'liga',tipo:'liga',temporada:2026,region:'',n:20,ruedas:1,playoff:4,grupos:4,clasifican:2,koPartidos:1,finalPartidos:1,alargue:true,neutral:true,sorteo:false,
 puntos:'3-1-0',desempate:['dg','gf','dir','pp'],calendario:'lista',sede:'local',premiosOn:[true,true,true],premios:['Trofeo de campeón','Medallas de subcampeón','Medalla de tercer puesto'],
 fichajes:true,plantillas:true,mostrarGRL:true,arbitros:true,inicio:'2026-08-01',equipos:[],club:'',ligaSel:'',paisSel:''}}
function abrir(o){o=o||{};
 let el=document.getElementById('mcTor');if(!el){el=document.createElement('div');el.id='mcTor';document.body.appendChild(el)}
 V={vista:'lista',id:null,f:null,q:'',err:'',online:false,paso:1,tab:'ligas',sub:'partidos',menu:null};
 if(o.online||o.nuevo){V.vista='nuevo';V.f=nuevoForm();V.online=!!o.online;if(o.tipo)V.f.onlineTipo=o.tipo;if(o.online){V.f.n=8;V.f.mostrarGRL=true}}
 /* las divisiones de ascenso de todo el mundo se bajan por demanda; se cargan para poder elegir sus clubes */
 const DR=window.MC_DIVR;if(DR&&DR.pendientes&&DR.pendientes().length){V.cargando=true;listo().then(()=>{V.cargando=false;render()})}
 /* la hoja css/en/torneos.css se pide al abrir; si todavía no llegó, la capa espera oculta (como mucho 2 s) */
 const H=window.FX&&FX.css&&FX.css('torneos');if(H&&!H.sheet){el.style.visibility='hidden';const ya=()=>{el.style.visibility=''};H.addEventListener('load',ya,{once:true});H.addEventListener('error',ya,{once:true});setTimeout(ya,2000)}
 V.entra=true;render();el.scrollTop=0;if(V.vista==='lista')window.scrollTo(0,0)}
function listo(){const DR=window.MC_DIVR;return DR&&DR.cargarTodo?DR.cargarTodo().catch(e=>console.warn('torneos: ligas',e)):Promise.resolve()}
function cerrar(){const el=document.getElementById('mcTor');if(el)el.remove();pestJugar(false)}
function render(){const el=document.getElementById('mcTor');if(!el)return;const y=el.scrollTop;
 const Zn=V.vista==='ver'&&window.MCTorneos._zona,Li=V.vista==='lista'&&!Zn;
 el.classList.toggle('zona',!!Zn);el.classList.toggle('en-lista',Li);
 el.innerHTML=Zn?`<div class="tbg"></div>${Zn.barra()}<div class="w zw">${ver()}</div>${V.menu?menuHTML():''}${V.modal||''}`
 :Li?lista()+(V.menu?menuHTML():'')+(V.modal||'')
 :`<div class="tbg"></div><div class="w"><div class="hdr"><button class="atr" onclick="MCTorneos._atras()" aria-label="Atrás">${IC.atras}</button><a class="lg" onclick="MCTorneos.cerrar();go('home')"><span class="cr mc-cr">${window.MCMarca?MCMarca.simbolo({px:32}):''}</span>${window.MCMarca?MCMarca.nombre({alto:16}):'<b>MODO</b><b>CARRERA</b>'}</a></div>
 ${V.vista==='nuevo'?asistente():ver()}</div>${V.menu?menuHTML():''}${V.modal||''}`;
 pestJugar(Li);
 if(Li){const r=el.firstElementChild,M=window.MCMov;try{if(M){if(V.entra&&M.entrar)M.entrar(r,{escalonado:true});if(M.barras)M.barras(r)}}catch(e){}V.entra=false}
 if(Zn&&Zn.despues)Zn.despues();
 if(V.mantenerScroll)el.scrollTop=y;V.mantenerScroll=false;
 if(V.vista==='nuevo'&&V.paso===3)activarArrastre()}

/* ---------- lista · «Estadio de noche» (diseno/pantallas2.js S.torneos; CSS: css/en/torneos.css) ----------
   La capa (#mcTor.en-lista) deja a la vista la barra y las pestañas del inicio (con JUGAR encendida) y la ayuda; desliza el
   documento. Cabecera con la foto `torneo` y Crear torneo; Mis torneos en tarjetas (nombre, equipos y formato, instancia,
   escudos, avance, Continuar) más la punteada para crear otro; abajo los tipos de torneo del asistente como formatos rápidos.
   Clases que usan las pruebas: .tcard[data-id] (.acc button Continuar / Tabla / Calendario / Equipos / Ajustes, .pie, .mn),
   button.crear, .atr y el texto «MIS TORNEOS». */
const FXI=n=>window.FX?FX.I(n):'';
const fmtDe=(t,n)=>{const f=FORMATOS.find(x=>x[0]===t);return(t==='ko'?'Eliminación directa':t==='liga'?'Todos contra todos':f?f[1]+' '+f[2].toLowerCase():'')+(n?' · '+n+' equipos':'')};
function faseTxt(S){if(S.campeon)return['Terminado','🏆 '+S.campeon];const p=F().proximaFecha(S);if(!p)return['',''];
 const ko=S.fases[S.fi].tipo==='ko';return[p.fase,ko?(p.de>1?(p.fecha===1?'Ida':'Vuelta'):'Partido único'):`Jornada ${p.fecha} de ${p.de}`]}
function instDe(S){if(S.campeon)return'Terminado';const p=F().proximaFecha(S);if(!p)return'';
 return S.fases[S.fi].tipo==='ko'?p.fase+(p.de>1?' · '+(p.fecha===1?'Ida':'Vuelta'):''):`Fecha ${p.fecha} de ${p.de}`}
function pctDe(S){if(S.campeon)return 100;const n=jornadasDe(S.desc,S.equipos.length);return n?Math.min(99,Math.round(S.jugadas*100/n)):0}
/* mientras se ve la lista, la pestaña JUGAR del inicio va encendida (sin cambiar la pestaña guardada del inicio) */
function pestJugar(si){const p=document.querySelector('#miH .fx-tabs');if(!p)return;const k=si?'jugar':window.MCInicio&&MCInicio.tabActual?MCInicio.tabActual():'';
 p.querySelectorAll('button[data-k]').forEach(b=>{const on=b.dataset.k===k;if(b.classList.contains('on')===on)return;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 try{window.MCMov&&MCMov.marcador&&MCMov.marcador(p)}catch(e){}}
/* con la lista abierta: las pestañas y el logo del inicio la cierran; Volver de la ayuda vuelve atrás */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#miH .fx-tabs button,#miH .top .logo,#fxHelp .vo');if(!t||!document.querySelector('#mcTor.en-lista'))return;
 if(t.matches('#fxHelp .vo')){e.stopPropagation();window.MCTorneos._atras()}else cerrar()},true);
function tarjeta(t,i){const S=t.estado,v=pctDe(S),ac=(k,l)=>`<button type="button" onclick="MCTorneos._ver('${t.id}','${k}')">${l}</button>`;
 return `<div class="tcard" data-id="${t.id}"><div class="en-p en-tc acc"><button type="button" class="mn" onclick="MCTorneos._menu('${t.id}')" aria-label="Opciones">${IC.puntos}</button>
 <h4>${esc(t.nombre)}</h4><small>${S.equipos.length} equipos · ${fmtDe(S.desc.tipo)}</small>
 <button type="button" class="pie en-tag" onclick="MCTorneos._ver('${t.id}','partidos')">${esc(instDe(S))}</button>
 <div class="en-crs">${S.equipos.slice(0,4).map(c=>badge(c,26)).join('')}</div>
 <div class="en-mt"><u style="--v:${v}%;--c:var(--en-y)"></u></div>
 <div class="en-tcl"><small>${v} % jugado</small><span>${ac('tabla','Tabla')}${ac('calendario','Calendario')}${ac('equipos','Equipos')}${ac('ajustes','Ajustes')}</span></div>
 <button type="button" class="cont en-btn${i?'':' en-y'}" onclick="MCTorneos._ver('${t.id}','partidos')">${S.campeon?'Ver':'Continuar'}</button></div></div>`}
function lista(){const todos=leer().lista,L=todos.filter(t=>!t.archivado),Ar=todos.filter(t=>t.archivado);
 const der=`<button type="button" class="crear en-btn en-y" onclick="MCTorneos._nuevo()">+ Crear torneo</button><button type="button" class="atr en-btn" onclick="MCTorneos._atras()" aria-label="Atrás">${FXI('back')}</button>`;
 return `<div class="en-r en-main en-s-torneos" data-tema="fijo">${window.FX?FX.cab('torneo','Torneos personalizados','Armá tu torneo con clubes de cualquier liga. No afecta tu carrera.',der,'right 30%'):der}
 <div class="en-lbl"><span>MIS TORNEOS</span></div>
 <div class="en-tcs">${L.map(tarjeta).join('')}<button type="button" class="en-p en-tc en-new" onclick="MCTorneos._nuevo()"><b>+</b><span>Nuevo torneo</span></button></div>
 ${Ar.length?`<div class="en-lbl"><span>Archivados</span></div><div class="en-tar">${Ar.map(t=>`<div class="en-p"><b>${esc(t.nombre)}</b><button type="button" class="en-btn" onclick="MCTorneos._ver('${t.id}','partidos')">Ver</button><button type="button" class="en-btn" onclick="MCTorneos._desarchivar('${t.id}')">Desarchivar</button></div>`).join('')}</div>`:''}
 <div class="en-lbl en-hx"><span>Formatos rápidos</span></div>
 <div class="en-fq">${[1,0,3,2].map(i=>{const [k,l]=TIPOS_T[i],d=DEF_TIPO[k]||{};return `<button type="button" class="en-p" onclick="MCTorneos._nuevo();MCTorneos._tipoT('${k}')">${FXI(['team','cup','cup','board'][i])}<div>${l}<small>${fmtDe(d.tipo,d.n)}</small></div></button>`}).join('')}</div></div>`}
function menuHTML(){const id=V.menu;if(V.vista==='ver'&&window.MCTorneos._zona)return window.MCTorneos._zona.menu(id);return `<div class="tmenu" onclick="if(event.target===this)MCTorneos._menu(null)"><div class="b"><button onclick="MCTorneos._renombrar('${id}')">✏️ Renombrar</button><button onclick="MCTorneos._duplicar('${id}')">⧉ Duplicar</button><button class="rojo" onclick="MCTorneos._borrar('${id}')">🗑 Borrar</button><button class="s" onclick="MCTorneos._menu(null)">Cancelar</button></div></div>`}

/* ---------- asistente ---------- */
function encabezado(){return `<div class="portada as"><div class="arte" aria-hidden="true"><i class="brillo"></i>${IC.copaOro}</div><div class="ic">${IC.copa}</div><h1><span>CREAR TORNEO</span><span class="oro">${V.online?'ONLINE':'PERSONALIZADO'}</span></h1><i class="raya"></i>
 <p>${V.online?'Armá tu liga o torneo, invitá a tus amigos con un código y jueguen por fechas.':'Configura tu torneo a tu medida. Elige el formato, los equipos, las reglas y más.'}</p></div>
 <div class="pasos">${['General','Equipos','Formato','Reglas'].map((n,i)=>{const k=i+1,est=k<V.paso?'ok':k===V.paso?'act':'';return `${i?`<i class="ln${k<=V.paso?' on':''}"></i>`:''}<button class="pz ${est}" onclick="MCTorneos._paso(${k})" aria-label="${n}"><span>${k<V.paso?IC.tilde:k}</span><small>${n}</small></button>`}).join('')}</div>`}
function asistente(){const f=V.f;return encabezado()+(V.paso===1?paso1(f):V.paso===2?paso2(f):V.paso===3?paso3(f):paso4(f))+(V.err?`<div class="err">${esc(V.err)}</div>`:'')+
 `<div class="nav2">${V.paso>1?`<button class="b2" onclick="MCTorneos._paso(${V.paso-1})">${IC.atras}<span>Atrás</span></button>`:''}${V.paso<4?`<button class="sig" onclick="MCTorneos._siguiente()">Siguiente ›</button>`:V.online?`<button class="sig fin" onclick="MCTorneos._crearOnline()">${IC.tilde} CREAR ONLINE E INVITAR</button>`:`<button class="sig fin" onclick="MCTorneos._crear()">${IC.tilde} CREAR TORNEO</button>`}</div>`}
function regiones(){const s=new Set();ORD().forEach(k=>{const c=confDe(k);if(c)s.add(c)});return[...s].sort()}
function paises(){const s=new Set();ORD().forEach(k=>s.add(paisDe(k)));return[...s].sort((a,b)=>a.localeCompare(b,'es'))}
function paso1(f){const opt=(v,arr)=>arr.map(([k,l])=>`<option value="${esc(k)}"${String(v)===String(k)?' selected':''}>${esc(l)}</option>`).join('');
 return `<div class="cardx"><div class="ct">${IC.copa}<b>Nombre del torneo</b></div><input id="tNom" placeholder="Ej: Copa Internacional" value="${esc(f.nombre)}" oninput="MCTorneos._set('nombre',this.value,1)" maxlength="60"></div>
 <div class="cardx"><div class="ct">${IC.globo}<b>Tipo de torneo</b></div><div class="tipos">${TIPOS_T.map(([k,l,ic])=>`<button class="tp${f.tipoTorneo===k?' sel':''}" onclick="MCTorneos._tipoT('${k}')">${IC[ic]}<span>${l}</span>${f.tipoTorneo===k?`<i class="ck">${IC.tilde}</i>`:''}</button>`).join('')}</div></div>
 <div class="cardx fila"><div class="ct">${IC.cal}<b>Temporada</b></div><div class="stp"><button onclick="MCTorneos._temp(-1)" aria-label="Temporada anterior">‹</button><b>${f.temporada}/${f.temporada+1}</b><button onclick="MCTorneos._temp(1)" aria-label="Temporada siguiente">›</button></div></div>
 <div class="cardx"><div class="ct">${IC.gente}<b>País / Región <small>(Opcional)</small></b></div><select onchange="MCTorneos._set('region',this.value)"><option value="">Todas las regiones</option><optgroup label="Confederaciones">${opt(f.region,regiones().map(r=>['conf:'+r,r]))}</optgroup><optgroup label="Países">${opt(f.region,paises().map(p=>['pais:'+p,p]))}</optgroup></select></div>
 <div class="cardx fila"><div class="ct">${IC.sliders}<b>Cantidad de equipos</b></div><div class="stp"><button onclick="MCTorneos._n(-1)" aria-label="Menos equipos">−</button><b>${f.n}</b><button onclick="MCTorneos._n(1)" aria-label="Más equipos">+</button></div></div>`}
function enRegion(k){const r=V.f.region;if(!r)return true;if(r.startsWith('conf:'))return confDe(k)===r.slice(5);if(r.startsWith('pais:'))return paisDe(k)===r.slice(5);return true}
function clubesTab(f){
 if(V.tab==='ligas'){const ligas=ORD().filter(enRegion);if(!f.ligaSel||!ligas.includes(f.ligaSel))f.ligaSel=ligas.includes('España')?'España':ligas[0]||'';return(CL()[f.ligaSel]||[]).slice()}
 if(V.tab==='paises'){const ps=[...new Set(ORD().filter(enRegion).map(paisDe))].sort((a,b)=>a.localeCompare(b,'es'));if(!f.paisSel||!ps.includes(f.paisSel))f.paisSel=ps.includes('Argentina')?'Argentina':ps[0]||'';
  const out=[];ORD().filter(k=>paisDe(k)===f.paisSel).forEach(k=>CL()[k].forEach(c=>{if(!out.includes(c))out.push(c)}));return out}
 if(V.tab==='buscar'){const k=fold(V.q);if(k.length<2)return[];const out=[];ORD().filter(enRegion).forEach(p=>CL()[p].forEach(c=>{if(fold(c).includes(k)&&!out.includes(c))out.push(c)}));
  ORD().filter(enRegion).forEach(p=>{if(fold(lgName(p)).includes(k))CL()[p].forEach(c=>{if(!out.includes(c))out.push(c)})});return out.slice(0,80)}
 /* mis equipos: los de tus carreras guardadas y los que ya elegiste */
 const mios=[];try{(window.mcSlots?mcSlots():[]).forEach(x=>{if(x&&x.club&&!mios.includes(x.club))mios.push(x.club)})}catch(e){}
 f.equipos.forEach(c=>{if(!mios.includes(c))mios.push(c)});return mios}
function paso2(f){const lista=clubesTab(f).map(c=>[c,grlClub(c)]).sort((a,b)=>V.tab==='mis'?0:b[1]-a[1]);V.visibles=lista.map(x=>x[0]);
 const opt=(v,arr)=>arr.map(([k,l])=>`<option value="${esc(k)}"${String(v)===String(k)?' selected':''}>${esc(l)}</option>`).join('');
 const sel=new Set(f.equipos);
 return `<div class="cardx"><div class="ct big">${IC.gente}<div><b>Selecciona los equipos participantes</b><small>Elige los clubes que formarán parte del torneo.</small></div></div>
 <div class="tabs4">${[['ligas','Ligas','globo'],['paises','Países','bandera'],['buscar','Buscar','lupa'],['mis','Mis equipos','estrella']].map(([k,l,ic])=>`<button class="${V.tab===k?'on':''}" onclick="MCTorneos._tab('${k}')">${IC[ic]}<span>${l}</span></button>`).join('')}</div>
 ${V.cargando?'<div class="muted">Cargando las ligas de ascenso del mundo…</div>':''}
 ${V.tab==='ligas'?`<div class="selx"><select onchange="MCTorneos._liga(this.value)">${opt(f.ligaSel,ORD().filter(enRegion).map(k=>[k,paisDe(k)+' - '+lgName(k)]))}</select>${IC.chev}</div>`:''}
 ${V.tab==='paises'?`<div class="selx"><select onchange="MCTorneos._pais(this.value)">${opt(f.paisSel,[...new Set(ORD().filter(enRegion).map(paisDe))].sort((a,b)=>a.localeCompare(b,'es')).map(p=>[p,p]))}</select>${IC.chev}</div>`:''}
 ${V.tab==='buscar'?`<input class="bus" placeholder="Buscar club o liga (2 letras o más)" value="${esc(V.q)}" oninput="MCTorneos._q(this.value)" autocomplete="off">`:''}
 <div class="eqs">${lista.length?lista.map(([c,g])=>`<label class="eq${sel.has(c)?' on':''}"><input type="checkbox"${sel.has(c)?' checked':''} onchange="MCTorneos._toggle(this.dataset.c,this.checked)" data-c="${esc(c)}"><i class="cb">${sel.has(c)?IC.tilde:''}</i>${badge(c,34)}<span class="nm">${esc(c)}</span>${f.mostrarGRL!==false?`<span class="grl">GRL <b>${g}</b></span>`:''}</label>`).join(''):`<div class="muted" style="padding:12px">${V.tab==='buscar'?'Escribí al menos 2 letras.':V.tab==='mis'?'Todavía no tenés equipos tuyos: son los de tus carreras guardadas.':'No hay clubes.'}</div>`}</div></div>
 <div class="cardx fila cnt"><div class="ct">${IC.gente}<b>Equipos seleccionados: <em class="${f.equipos.length===f.n?'':'mal'}">${f.equipos.length}</em> <small>de ${f.n}</small></b></div><div class="bt2"><button onclick="MCTorneos._todos()">Seleccionar todos</button>${f.equipos.length?`<button onclick="MCTorneos._vaciar()">Vaciar</button>`:''}<button onclick="MCTorneos._azar()">Al azar</button></div></div>`}
function paso3(f){const t=f.tipo,jor=jornadasDe(descDe(f),f.n);
 const seg=(k,v,arr)=>`<div class="seg">${arr.map(([x,l])=>`<button class="${String(v)===String(x)?'on':''}" onclick="MCTorneos._set('${k}',${typeof x==='number'?x:`'${x}'`})">${l}</button>`).join('')}</div>`;
 return `<div class="cardx"><div class="ct big">${IC.mixtoT}<div><b>Formato del torneo</b><small>Elige cómo se disputará la competición.</small></div></div>
 <div class="tipos">${FORMATOS.map(([k,a,b,ic])=>`<button class="tp${t===k?' sel':''}" onclick="MCTorneos._set('tipo','${k}')">${IC[ic]}<span>${a}<br><small>${b}</small></span>${t===k?`<i class="ck">${IC.tilde}</i>`:''}</button>`).join('')}</div></div>
 <div class="cardx"><div class="ct">${IC.cal}<b>${t==='ko'?'Sistema de eliminación':t==='grupos-ko'?'Sistema de grupos':'Sistema de liga'}</b></div>
 ${t!=='ko'?`<div class="op"><span>${IC.vueltas}Vueltas</span>${seg('ruedas',f.ruedas,[[1,'Una vuelta'],[2,'Ida y vuelta']])}</div>
  <div class="op"><span>${IC.copa}Puntos por partido</span>${seg('puntos',f.puntos,[['3-1-0','3 - 1 - 0'],['2-1-0','2 - 1 - 0'],['3-2-1','3 - 2 - 1']])}</div>`:''}
 ${t==='grupos-ko'?`<div class="op"><span>${IC.gruposT}Grupos</span><div class="stp"><button onclick="MCTorneos._num('grupos',-1)">−</button><b>${f.grupos}</b><button onclick="MCTorneos._num('grupos',1)">+</button></div></div><div class="op"><span>${IC.tilde}Clasifican por grupo</span><div class="stp"><button onclick="MCTorneos._num('clasifican',-1)">−</button><b>${f.clasifican}</b><button onclick="MCTorneos._num('clasifican',1)">+</button></div></div>`:''}
 ${t==='liga-playoff'?`<div class="op"><span>${IC.copa}Equipos en el playoff</span><div class="stp"><button onclick="MCTorneos._num('playoff',-1)">−</button><b>${f.playoff}</b><button onclick="MCTorneos._num('playoff',1)">+</button></div></div>`:''}
 ${t!=='liga'?`<div class="op"><span>${IC.koT}Cruces</span>${seg('koPartidos',f.koPartidos,[[1,'A un partido'],[2,'Ida y vuelta']])}</div><div class="op"><span>${IC.copa}Final</span>${seg('finalPartidos',f.finalPartidos,[[1,'Un partido'],[2,'Ida y vuelta']])}</div>
  <div class="op"><span>${IC.balanza}Si hay empate</span>${seg('alargue',f.alargue?'si':'no',[['si','Alargue y penales'],['no','Penales directo']]).replace(/MCTorneos\._set\('alargue','si'\)/,"MCTorneos._set('alargue',true)").replace(/MCTorneos\._set\('alargue','no'\)/,"MCTorneos._set('alargue',false)")}</div>`:''}
 <div class="op"><span>${IC.cal}Cantidad de jornadas</span><div class="auto">Automático (según equipos)<b>${jor||'—'}</b></div><button class="inf" onclick="MCTorneos._info('Se calcula con la cantidad de equipos y el formato: ${jor} fechas en total.')" aria-label="Información">${IC.info}</button></div></div>
 ${t!=='ko'?`<div class="cardx"><div class="ct">${IC.balanza}<b>Criterios de desempate (orden)</b></div><div class="crit" id="tCrit">${f.desempate.map((c,i)=>`<div class="cr" data-i="${i}"><span class="ag" title="Arrastrá para ordenar">${IC.arrastre}</span><b>${i+1}</b><div class="selx"><select onchange="MCTorneos._crit(${i},this.value)">${CRIT.map(([k,l])=>`<option value="${k}"${k===c?' selected':''}>${l}</option>`).join('')}</select>${IC.chev}</div></div>`).join('')}</div><p class="muted">Antes que todo cuentan los puntos. Arrastrá desde ⋮⋮ para cambiar el orden.</p></div>`:''}`}
function paso4(f){const jor=jornadasDe(descDe(f),f.n)||1;const fin=new Date(Date.parse(f.inicio||hoyISO())+(jor-1)*7*864e5);
 const tg=(k,v,l,ic,inf)=>`<div class="tg"><span>${IC[ic]}${l}${inf?`<button class="inf" onclick="MCTorneos._info('${inf}')" aria-label="Información">${IC.info}</button>`:''}</span><button class="sw${v?' on':''}" onclick="MCTorneos._set('${k}',${!v})" role="switch" aria-checked="${!!v}" aria-label="${l}"><i></i></button></div>`;
 const fechas=[];for(let i=0;i<8;i++){const d=new Date(2026+Math.floor((i+7)/12),(i+7)%12,1);fechas.push(d.toISOString().slice(0,10))}if(!fechas.includes(f.inicio))fechas.unshift(f.inicio);
 const fmt=s=>{try{return new Date(s+'T12:00:00').toLocaleDateString('es-AR',{day:'numeric',month:'short',year:'numeric'}).replace('.','')}catch(e){return s}};
 return `<div class="cardx"><div class="ct big">${IC.ajustes}<div><b>Reglas del torneo</b><small>Define los detalles finales de la competición.</small></div></div>
 <div class="dos"><button class="op2" onclick="MCTorneos._hoja('calendario')">${IC.cal}<span><b>Calendario</b><small>${f.calendario==='sorteo'?'Orden sorteado':'Orden de la lista'}</small></span>›</button><button class="op2" onclick="MCTorneos._hoja('sede')">${IC.flechas}<span><b>Sede de los partidos</b><small>${f.sede==='neutral'?'Cancha neutral':'Local y visitante'}</small></span>›</button></div></div>
 <div class="cardx premios"><div class="ct">${IC.copa}<b>Clasificación y premios</b></div><div class="pr2"><div>${['Campeón','Subcampeón','Tercer puesto'].map((l,i)=>`<div class="tg"><span>${i?IC.medalla:IC.copa}${l}</span><button class="sw${f.premiosOn[i]?' on':''}" onclick="MCTorneos._premioOn(${i})" role="switch" aria-checked="${!!f.premiosOn[i]}" aria-label="${l}"><i></i></button></div>${f.premiosOn[i]?`<input class="pin" value="${esc(f.premios[i]||'')}" placeholder="Premio (opcional)" oninput="MCTorneos._premio(${i},this.value)">`:''}`).join('')}</div><span class="pcopa">${IC.copaOro}</span></div></div>
 <div class="cardx"><div class="ct">${IC.sliders}<b>Opciones adicionales</b></div>
 ${tg('fichajes',f.fichajes,'Permitir fichajes durante el torneo','flechas')}${tg('plantillas',f.plantillas,'Usar plantillas actuales','gente','Si está activado, tu club usa el plantel de tu carrera abierta (con tus fichajes). Si no, todos usan el plantel de la base del juego.')}
 ${tg('mostrarGRL',f.mostrarGRL,'Mostrar GRL de los equipos','barras')}${tg('arbitros',f.arbitros,'Árbitros realistas','silbato','A veces hay una tarjeta roja y ese equipo juega el partido con uno menos (se ve en los resultados).')}
 <div class="tg"><span>${IC.estrella}Tu equipo (opcional)</span><div class="selx mini"><select onchange="MCTorneos._set('club',this.value,1)"><option value="">— ninguno —</option>${f.equipos.map(c=>`<option${f.club===c?' selected':''}>${esc(c)}</option>`).join('')}</select>${IC.chev}</div></div></div>
 <div class="cardx"><div class="ct">${IC.cal}<b>Fechas y duración</b></div><div class="dos"><label class="op2 fe">${IC.cal}<span><small>Fecha de inicio</small><select onchange="MCTorneos._set('inicio',this.value)">${fechas.map(d=>`<option value="${d}"${d===f.inicio?' selected':''}>${fmt(d)}</option>`).join('')}</select></span>${IC.chev}</label>
 <div class="op2 fe">${IC.cal}<span><small>Fecha de fin (estimada)</small><b>${fmt(fin.toISOString().slice(0,10))}</b></span></div></div><p class="muted">Una fecha por semana: ${jor} fechas.</p></div>
 ${V.online?`<div class="cardx"><div class="ct">${IC.globo}<b>Online con amigos</b></div><p class="muted">Cada uno juega o simula su partido y la fecha pasa cuando jugaron todos o se vence el plazo. Tus amigos entran con el código. Hace falta cuenta (ícono de persona del inicio) y elegir «Tu equipo».</p>
 <div class="op"><span>Tipo</span><div class="seg">${[['liga','Liga online'],['torneo','Torneo online']].map(([k,l])=>`<button class="${(f.onlineTipo||'liga')===k?'on':''}" onclick="MCTorneos._set('onlineTipo','${k}')">${l}</button>`).join('')}</div></div>
 <div class="op"><span>Plazo de cada fecha</span><div class="selx mini"><select onchange="MCTorneos._set('plazo',+this.value,1)">${[[6,'6 horas'],[12,'12 horas'],[24,'1 día'],[48,'2 días'],[72,'3 días'],[168,'1 semana']].map(([k,l])=>`<option value="${k}"${(f.plazo||24)===k?' selected':''}>${l}</option>`).join('')}</select>${IC.chev}</div></div>
 <div class="op"><span>Presupuesto de cada uno (M)</span><input type="number" min="0" max="1000" value="${f.presupuesto==null?50:f.presupuesto}" onchange="MCTorneos._set('presupuesto',Math.max(0,Math.min(1000,+this.value||0)),1)" style="max-width:110px"></div></div>`:''}`}
/* hojas (calendario / sede) e información */
function hoja(k){const f=V.f;const ops=k==='calendario'?[['lista','En el orden de la lista','El primero de la lista juega contra el último, etc.'],['sorteo','Sorteado','El orden de los partidos se sortea al crear el torneo.']]:[['local','Local y visitante','Cada partido se juega en la cancha del local.'],['neutral','Cancha neutral','Todos los partidos en cancha neutral (sin ventaja de local).']];
 return `<div class="tmenu" onclick="if(event.target===this)MCTorneos._cerrarHoja()"><div class="b"><h3>${k==='calendario'?'Orden de los partidos':'Sede de los partidos'}</h3>${ops.map(([v,l,d])=>`<button class="${f[k]===v?'on':''}" onclick="MCTorneos._set('${k}','${v}');MCTorneos._cerrarHoja()"><b>${l}</b><small>${d}</small></button>`).join('')}<button class="s" onclick="MCTorneos._cerrarHoja()">Cerrar</button></div></div>`}

/* ---------- un torneo: partidos, tabla, calendario, equipos y ajustes ---------- */
const resTxt=p=>`${p.gh}-${p.ga}${p.alargue?` <small>(alarg. ${p.gh+p.eh}-${p.ga+p.ea})</small>`:''}${p.pen?` <small>(pen. ${p.pen[0]}-${p.pen[1]})</small>`:''}`;
function tablaHTML(T,rows,me,clasif){const g=(T.reglas||{}).mostrarGRL!==false;return `<table><tr><th>#</th><th style="text-align:left">Club</th>${g?'<th>GRL</th>':''}<th>PJ</th><th>G</th><th>E</th><th>P</th><th>DG</th><th>PTS</th></tr>${rows.map((r,i)=>`<tr class="${r.name===me?'me':''}${clasif&&i<clasif?' cl':''}"><td>${i+1}</td><td class="c">${badge(r.name,18)}${esc(r.name)}</td>${g?`<td>${Math.round(fuerzaDe(T,r.name))}</td>`:''}<td>${r.pj}</td><td>${r.g}</td><td>${r.e}</td><td>${r.p}</td><td>${r.dg>0?'+':''}${r.dg}</td><td><b>${r.pts}</b></td></tr>`).join('')}</table>`}
function rojasDe(T,j,h,a){return(T.tarjetas||[]).filter(x=>x.j===j&&x.h===h&&x.a===a).map(x=>x.roja)}
function fechaDe(T,j){const d=new Date(Date.parse((T.inicio||'2026-08-01')+'T12:00:00')+j*7*864e5);return d.toLocaleDateString('es-AR',{day:'numeric',month:'short'}).replace('.','')}
function ver(){const T=obtener(V.id);if(!T){V.vista='lista';return lista()}
 if(window.MCTorneos._zona)return window.MCTorneos._zona.ver(T);const S=T.estado,me=T.club,[fa,jo]=faseTxt(S);
 const tabs=[['partidos','Partidos'],['tabla',S.fases.some(f=>f.tipo==='ko')&&!F().tablas(S).length?'Cuadro':'Tabla'],['calendario','Calendario'],['equipos','Equipos'],['ajustes','Ajustes']];
 let h=`<div class="vt"><h1>${esc(T.nombre)}</h1><p class="muted">${esc(F().describir(S.desc))} · ${S.equipos.length} equipos · Temporada ${T.temporada?`${T.temporada}/${+T.temporada+1}`:'2026/2027'} · se juega aparte de tu carrera</p>
 <div class="faseb"><b>${esc(fa)}</b><span>${esc(jo)}</span></div></div><div class="tabs4 v">${tabs.map(([k,l])=>`<button class="${V.sub===k?'on':''}" onclick="MCTorneos._sub('${k}')">${l}</button>`).join('')}</div>`;
 if(V.sub==='partidos')h+=partidos(T,S,me);else if(V.sub==='tabla')h+=tablaV(T,S,me);else if(V.sub==='calendario')h+=calendario(T,S);else if(V.sub==='equipos')h+=equipos(T,S);else h+=ajustes(T);
 return h}
function partidos(T,S,me){let h='';
 if(S.campeon){const pr=T.premios||[];const ter=tercero(S);h+=`<div class="cardx camp">🏆 Campeón<b>${badge(S.campeon,46)} ${esc(S.campeon)}</b>${pr[0]?`<div class="muted">Premio: ${esc(pr[0])}</div>`:''}
  ${(T.premiosOn||[1,1,1])[1]!==false?`<div style="margin-top:10px">🥈 ${esc(S.subcampeon||'—')}${pr[1]?` · <span class="muted">${esc(pr[1])}</span>`:''}</div>`:''}${ter&&(T.premiosOn||[1,1,1])[2]!==false?`<div>🥉 ${esc(ter)}${pr[2]?` · <span class="muted">${esc(pr[2])}</span>`:''}</div>`:''}</div>`}
 else{const nx=F().proximaFecha(S),ps=F().partidosProximos(S),ko=S.fases[S.fi].tipo==='ko';
  h+=`<div class="cardx"><div class="ct">${IC.play}<b>Próxima: ${esc(nx.fase)}${nx.de>1?` · ${ko?(nx.fecha===1?'ida':'vuelta'):'fecha '+nx.fecha+' de '+nx.de}`:''} · ${fechaDe(T,S.jugadas)}</b></div>
  ${ps.slice(0,40).map(p=>`<div class="fx${p.h===me||p.a===me?' me':''}"><span class="h">${esc(p.h)}${badge(p.h,20)}</span><b>vs</b><span class="a">${badge(p.a,20)}${esc(p.a)}</span></div>`).join('')}
  <div class="nav2"><button class="sig" onclick="MCTorneos._fecha()">JUGAR ${ko?'PARTIDOS':'FECHA'}</button><button class="b2" onclick="MCTorneos._todo()">Simular hasta el final</button></div></div>`}
 /* últimos resultados */
 const ult=ultimos(T,S);if(ult)h+=`<div class="cardx"><div class="ct">${IC.barras}<b>${esc(ult.t)}</b></div>${ult.ps.map(p=>{const r=rojasDe(T,ult.j,p.h,p.a);return `<div class="fx${p.h===me||p.a===me?' me':''}"><span class="h">${r.includes(p.h)?'🟥 ':''}${esc(p.h)}${badge(p.h,20)}</span><b>${resTxt(p)}</b><span class="a">${badge(p.a,20)}${esc(p.a)}${r.includes(p.a)?' 🟥':''}</span></div>`}).join('')}</div>`;
 return h}
function ultimos(T,S){/* la última fecha jugada (liga o ronda de llave) */
 const K=S.fases[S.fi];if(K&&K.tipo==='ko'&&K.ri>=0){const rd=K.rondas[K.ri],idx=S.campeon?rd.partidos-1:K.pi-1;if(idx>=0){const ps=rd.cruces.filter(c=>!c.bye&&c.partidos[idx]).map(c=>c.partidos[idx]);if(ps.length)return{t:rd.nombre+(rd.partidos>1?(idx?' · vuelta':' · ida'):''),ps,j:S.jugadas-1}}
  if(K.ri>0){const r0=K.rondas[K.ri-1];return{t:r0.nombre,ps:r0.cruces.filter(c=>!c.bye).map(c=>c.partidos[c.partidos.length-1]).filter(Boolean),j:S.jugadas-1}}}
 const FL=S.fases.filter(f=>f.tipo==='liga').pop();if(FL&&FL.ff>0){const f0=FL.ff-1;return{t:'Resultados · fecha '+(f0+1),ps:FL.fx.filter(x=>x.f===f0),j:S.jugadas-1}}return null}
function tablaV(T,S,me){let h='';
 F().tablas(S).forEach(tb=>{tb.grupos.forEach((g,gi)=>{h+=`<div class="cardx"><div class="ct">${IC.barras}<b>${esc(tb.nombre)}${tb.grupos.length>1?' · Grupo '+String.fromCharCode(65+gi):''}</b></div>${tablaHTML(T,g,me,S.desc.tipo==='grupos-ko'?S.desc.grupos.clasifican:S.desc.tipo==='liga-playoff'?S.desc.playoff.equipos:0)}</div>`})});
 S.fases.filter(f=>f.tipo==='ko').forEach(K=>{h+=`<div class="cardx"><div class="ct">${IC.koT}<b>${esc(K.nombre)}</b></div>${K.rondas.length?K.rondas.map(rd=>`<div class="rd"><small>${esc(rd.nombre)}</small>${rd.cruces.filter(c=>!c.bye||c.a).map(c=>c.bye?`<div class="muted">${esc(c.a)} pasa directo</div>`:`<div class="fx${c.a===me||c.b===me?' me':''}"><span class="h">${esc(c.a)}${badge(c.a,18)}</span><b>${c.partidos.map(resTxt).join(' / ')||'—'}</b><span class="a">${badge(c.b,18)}${esc(c.b)}</span></div>${c.w?`<div class="muted" style="text-align:center">Pasa ${esc(c.w)}${c.agg&&c.partidos.length>1?` (global ${c.agg[0]}-${c.agg[1]})`:''}</div>`:''}`).join('')}</div>`).join(''):'<div class="muted">Se arma cuando empiece esta fase.</div>'}</div>`});
 return h||'<div class="cardx muted">Todavía no hay tabla.</div>'}
function calendario(T,S){let h='';const FL=S.fases.filter(f=>f.tipo==='liga');let j=0;
 FL.forEach(F2=>{for(let f=0;f<F2.fechas;f++){const ps=F2.fx.filter(x=>x.f===f);h+=`<div class="cardx"><div class="ct">${IC.cal}<b>${esc(F2.nombre)} · Fecha ${f+1}</b><small style="margin-left:auto">${fechaDe(T,j)}</small></div>${ps.map(p=>`<div class="fx${p.h===T.club||p.a===T.club?' me':''}"><span class="h">${esc(p.h)}${badge(p.h,18)}</span><b>${p.gh==null?'vs':p.gh+'-'+p.ga}</b><span class="a">${badge(p.a,18)}${esc(p.a)}</span></div>`).join('')}</div>`;j++}});
 S.fases.filter(f=>f.tipo==='ko').forEach(K=>K.rondas.forEach(rd=>{for(let i=0;i<rd.partidos;i++){h+=`<div class="cardx"><div class="ct">${IC.koT}<b>${esc(rd.nombre)}${rd.partidos>1?(i?' · vuelta':' · ida'):''}</b><small style="margin-left:auto">${fechaDe(T,j)}</small></div>${rd.cruces.filter(c=>!c.bye).map(c=>{const p=c.partidos[i];return p?`<div class="fx"><span class="h">${esc(p.h)}${badge(p.h,18)}</span><b>${resTxt(p)}</b><span class="a">${badge(p.a,18)}${esc(p.a)}</span></div>`:`<div class="fx"><span class="h">${esc(c.a)}</span><b>vs</b><span class="a">${esc(c.b)}</span></div>`}).join('')}</div>`;j++}}));
 if(!S.campeon){const nx=F().proximaFecha(S);h+=`<div class="cardx muted">Lo que sigue se arma a medida que se juega${nx?` (próxima: ${esc(nx.fase)})`:''}. Una fecha por semana desde ${fechaDe(T,0)}.</div>`}
 return h}
function equipos(T,S){const R=T.reglas||{},g=R.mostrarGRL!==false,P=T.planteles||{};const sel=V.eqSel;
 let h=`<div class="cardx"><div class="ct">${IC.gente}<b>Equipos (${S.equipos.length})</b></div>${R.fichajes&&T.planteles?'<p class="muted">Fichajes activados: tocá un club y pasá jugadores a otro club del torneo. Cambia la fuerza de los dos.</p>':''}
 <div class="eqs">${S.equipos.map(c=>({c,f:fuerzaDe(T,c)})).sort((a,b)=>b.f-a.f).map(({c,f})=>`<button class="eq${sel===c?' on':''}${c===T.club?' yo':''}" onclick="MCTorneos._eqSel('${esc(c)}')">${badge(c,30)}<span class="nm">${esc(c)}</span>${g?`<span class="grl">GRL <b>${Math.round(f)}</b></span>`:''}</button>`).join('')}</div></div>`;
 if(sel&&P[sel]){h+=`<div class="cardx"><div class="ct">${badge(sel,24)}<b>${esc(sel)}</b><small style="margin-left:auto">${P[sel].length} jugadores</small></div>${P[sel].map(r=>`<div class="jg"><span class="ps">${r[1]}</span><span class="nm">${esc(r[0])}</span>${g?`<b>${r[2]}</b>`:''}${R.fichajes?`<div class="selx mini"><select onchange="MCTorneos._fichar(${JSON.stringify(r[0]).replace(/"/g,'&quot;')},'${esc(sel)}',this.value)"><option value="">Pasar a…</option>${S.equipos.filter(x=>x!==sel).map(x=>`<option>${esc(x)}</option>`).join('')}</select>${IC.chev}</div>`:''}</div>`).join('')}</div>`}
 else if(sel)h+=`<div class="cardx muted">Este torneo es de una versión anterior: los clubes juegan con su fuerza del juego.</div>`;
 if((T.fichajes||[]).length)h+=`<div class="cardx"><div class="ct">${IC.flechas}<b>Fichajes</b></div>${T.fichajes.slice(-15).reverse().map(x=>`<div class="muted">${esc(x.jugador)}: ${esc(x.de)} → ${esc(x.a)}</div>`).join('')}</div>`;
 return h}
function ajustes(T){const R=T.reglas||{};const tg=(k,l)=>`<div class="tg"><span>${l}</span><button class="sw${R[k]?' on':''}" onclick="MCTorneos._regla('${k}')" role="switch" aria-checked="${!!R[k]}" aria-label="${l}"><i></i></button></div>`;
 return `<div class="cardx"><div class="ct">${IC.ajustes}<b>Ajustes del torneo</b></div><label class="muted">Nombre</label><input value="${esc(T.nombre)}" maxlength="60" onchange="MCTorneos.renombrar('${T.id}',this.value);MCTorneos._render()">
 ${T.planteles?tg('mostrarGRL','Mostrar GRL de los equipos')+tg('fichajes','Permitir fichajes durante el torneo')+tg('arbitros','Árbitros realistas'):''}
 <p class="muted">Formato: ${esc(F().describir(T.estado.desc))}${T.estado.desc.puntos?` · puntos ${T.estado.desc.puntos.join('-')}`:''}${T.estado.desc.sede==='neutral'?' · cancha neutral':''} · calendario ${R.calendario==='sorteo'?'sorteado':'en orden de la lista'} · ${R.plantillas?'plantillas actuales':'planteles de la base'}</p>
 <div class="nav2"><button class="b2" onclick="MCTorneos._duplicar('${T.id}')">⧉ Duplicar</button><button class="b2 rojo" onclick="MCTorneos._borrar('${T.id}')">🗑 Borrar</button></div></div>`}
function tercero(S){const K=S.fases.find(f=>f.tipo==='ko');if(K&&K.rondas.length>=2){const semi=K.rondas[K.rondas.length-2];const perd=semi.cruces.filter(c=>!c.bye&&c.w).map(c=>c.w===c.a?c.b:c.a);
  if(perd.length===2){const t=F().tabla(S.equipos,S.fases.filter(f=>f.tipo==='liga').flatMap(f=>f.fx),['pts','dg','gf','nombre']);const ix=n=>t.findIndex(r=>r.name===n);return perd.sort((a,b)=>ix(a)-ix(b))[0]}return null}
 if(S.desc.tipo==='liga'){const t=F().tablas(S)[0];return t&&t.grupos[0][2]?t.grupos[0][2].name:null}return null}

/* desempates: se ordenan arrastrando desde ⋮⋮ (mouse y dedo) */
function activarArrastre(){const box=document.getElementById('tCrit');if(!box)return;
 box.querySelectorAll('.ag').forEach(h=>{h.onpointerdown=ev=>{ev.preventDefault();const fila=h.closest('.cr'),i0=+fila.dataset.i;const filas=[...box.children];const alto=fila.offsetHeight+6;let dy=0;
  fila.classList.add('mov');try{h.setPointerCapture(ev.pointerId)}catch(e){}const y0=ev.clientY;
  const mover=e=>{dy=e.clientY-y0;fila.style.transform=`translateY(${dy}px)`};
  const soltar=()=>{h.onpointermove=null;h.onpointerup=null;h.onpointercancel=null;fila.style.transform='';fila.classList.remove('mov');
   const i1=Math.max(0,Math.min(filas.length-1,i0+Math.round(dy/alto)));if(i1!==i0){const d=V.f.desempate;const [x]=d.splice(i0,1);d.splice(i1,0,x);V.mantenerScroll=true;render()}};
  h.onpointermove=mover;h.onpointerup=soltar;h.onpointercancel=soltar}})}

/* ---------- acciones ---------- */
const validarPaso=k=>{const f=V.f;
 if(k===1){if(f.n<2)return'Hacen falta al menos 2 equipos.';return''}
 if(k===2){if(f.equipos.length!==f.n)return`Elegiste ${f.equipos.length} equipos y el torneo es de ${f.n}. Elegí ${f.n>f.equipos.length?'los que faltan':'menos'} para seguir.`;return''}
 if(k===3){const e=F().validar(descDe(f),f.n);return e.join(' ')}
 return''};
Object.assign(window.MCTorneos,{
 _render(){render()},
 _atras(){if(V.modal){V.modal='';render();return}if(V.vista==='ver'&&window.MCTorneos._zona&&window.MCTorneos._zona.atras()){render();return}if(V.vista==='nuevo'&&V.paso>1){V.paso--;V.err='';render();return}if(V.vista!=='lista'){V.vista='lista';V.err='';render();return}cerrar()},
 _lista(){V.vista='lista';render()},_nuevo(){V.vista='nuevo';V.f=nuevoForm();V.q='';V.err='';V.paso=1;render()},
 _ver(id,sub){V.vista='ver';V.id=id;V.sub=sub||'partidos';V.eqSel=null;V.menu=null;V.z={};render();const el=document.getElementById('mcTor');if(el)el.scrollTop=0},
 _sub(s){V.sub=s;V.z=V.z||{};V.z.res=null;V.z.ed=null;V.z.cuadro=null;V.z.previa=null;V.z.gestion=null;render();const el=document.getElementById('mcTor');if(el)el.scrollTop=0},
 _desarchivar(id){const T=obtener(id);if(T){delete T.archivado;actualizar(T)}render()},_eqSel(c){V.eqSel=V.eqSel===c?null:c;V.mantenerScroll=true;render()},
 _menu(id){V.menu=id;render()},
 _borrar(id){if(confirm('¿Borrar este torneo?')){borrar(id);V.menu=null;V.vista='lista';render()}},
 _renombrar(id){const T=obtener(id);V.menu=null;V.modal=`<div class="tmenu"><div class="b"><h3>Renombrar torneo</h3><input id="tRen" maxlength="60" value="${esc(T?T.nombre:'')}"><button class="on" onclick="MCTorneos.renombrar('${id}',document.getElementById('tRen').value);MCTorneos._cerrarHoja()"><b>Guardar</b></button><button class="s" onclick="MCTorneos._cerrarHoja()">Cancelar</button></div></div>`;render();setTimeout(()=>{const i=document.getElementById('tRen');if(i)i.focus()},50)},
 _duplicar(id){try{const T=duplicar(id);V.menu=null;V.vista='lista';render();return T}catch(e){alert(e.message)}},
 _set(k,v,quiet){const f=V.f;f[k]=v;V.err='';
  if(k==='tipo'){if(v==='grupos-ko'){f.grupos=Math.max(1,Math.min(f.grupos,Math.floor(f.n/2)));f.ruedas=1}if(v==='liga-playoff')f.playoff=Math.min(f.playoff,f.n)}
  if(k==='region'){f.ligaSel='';f.paisSel=''}
  if(!quiet){V.mantenerScroll=true;render()}},
 _tipoT(k){const f=V.f;f.tipoTorneo=k;const d=DEF_TIPO[k]||{};f.tipo=d.tipo||f.tipo;if(d.n){f.n=d.n;if(f.equipos.length>f.n)f.equipos=f.equipos.slice(0,f.n)}V.mantenerScroll=true;render()},
 _temp(d){V.f.temporada=Math.max(2020,Math.min(2050,V.f.temporada+d));V.mantenerScroll=true;render()},
 _n(d){const f=V.f;f.n=Math.max(2,Math.min(64,f.n+d));if(f.equipos.length>f.n)f.equipos=f.equipos.slice(0,f.n);V.mantenerScroll=true;render()},
 _num(k,d){const f=V.f;const lim={grupos:[1,16],clasifican:[1,8],playoff:[2,Math.min(32,f.n)]}[k];f[k]=Math.max(lim[0],Math.min(lim[1],f[k]+d));V.mantenerScroll=true;render()},
 _paso(k){if(k>V.paso){for(let i=V.paso;i<k;i++){const e=validarPaso(i);if(e){V.err=e;render();return}}}V.paso=k;V.err='';render();const el=document.getElementById('mcTor');if(el)el.scrollTop=0},
 _siguiente(){window.MCTorneos._paso(V.paso+1)},
 _tab(t){V.tab=t;V.mantenerScroll=true;render()},
 _liga(k){V.f.ligaSel=k;V.mantenerScroll=true;render()},_pais(p){V.f.paisSel=p;V.mantenerScroll=true;render()},
 _q(v){if(!V.f){V.vista='nuevo';V.f=nuevoForm()}V.paso=2;V.tab='buscar';V.q=v;V.mantenerScroll=true;render();const i=document.querySelector('#mcTor input.bus');if(i){i.focus();i.setSelectionRange(v.length,v.length)}},
 _toggle(c,si){const f=V.f;if(si){if(!f.equipos.includes(c)){if(f.equipos.length>=f.n){V.err=`Ya elegiste ${f.n} equipos. Sacá uno o subí la cantidad en el paso 1.`}else f.equipos.push(c)}}else{f.equipos=f.equipos.filter(x=>x!==c);if(f.club===c)f.club=''}V.mantenerScroll=true;render()},
 _todos(){const f=V.f;(V.visibles||[]).forEach(c=>{if(!f.equipos.includes(c)&&f.equipos.length<f.n)f.equipos.push(c)});V.mantenerScroll=true;render()},
 _vaciar(){V.f.equipos=[];V.f.club='';V.mantenerScroll=true;render()},
 _azar(){const f=V.f;const pool=[];ORD().filter(enRegion).forEach(p=>CL()[p].forEach(c=>{if(!f.equipos.includes(c)&&!pool.includes(c))pool.push(c)}));
  pool.sort((a,b)=>grlClub(b)-grlClub(a)+(Math.random()-.5)*14);while(f.equipos.length<f.n&&pool.length)f.equipos.push(pool.splice(Math.floor(Math.random()*Math.min(40,pool.length)),1)[0]);V.mantenerScroll=true;render()},
 _crit(i,v){const d=V.f.desempate;const j=d.indexOf(v);if(j>=0&&j!==i)d[j]=d[i];d[i]=v;V.mantenerScroll=true;render()},
 _moverCrit(i,j){const d=V.f.desempate;const [x]=d.splice(i,1);d.splice(j,0,x);V.mantenerScroll=true;render()},
 _hoja(k){V.modal=hoja(k);render()},_cerrarHoja(){V.modal='';V.mantenerScroll=true;render()},
 _info(t){V.modal=`<div class="tmenu" onclick="MCTorneos._cerrarHoja()"><div class="b"><p>${esc(t)}</p><button class="s">Entendido</button></div></div>`;render()},
 _premioOn(i){V.f.premiosOn[i]=!V.f.premiosOn[i];V.mantenerScroll=true;render()},_premio(i,v){V.f.premios[i]=v},
 _crear(){const f=V.f;for(let k=1;k<=3;k++){const e=validarPaso(k);if(e){V.err=e;V.paso=k;render();return}}
  try{const T=crear(Object.assign({},f,{nombre:f.nombre||'Mi torneo'}));V.vista='ver';V.id=T.id;V.sub='partidos';render();const el=document.getElementById('mcTor');if(el)el.scrollTop=0}catch(e){V.err=e.message;render()}},
 _fecha(){jugarFecha(V.id);V.mantenerScroll=true;render()},_todo(){simularTodo(V.id);render()},
 _regla(k){const T=obtener(V.id);T.reglas=T.reglas||{};T.reglas[k]=!T.reglas[k];actualizar(T);V.mantenerScroll=true;render()},
 _fichar(j,de,a){if(!a)return;try{fichar(V.id,j,de,a);V.mantenerScroll=true;render()}catch(e){alert(e.message)}},
 /* el mismo asistente crea una liga o un torneo online (js/online/online.js) */
 _online(si){V.online=!!si;V.err='';render()},
 async _crearOnline(){const f=V.f;for(let k=1;k<=3;k++){const e=validarPaso(k);if(e){V.err=e;V.paso=k;render();return}}
  if(!f.club){V.err='Elegí «Tu equipo» (en Opciones adicionales): es el club que vas a manejar.';render();return}
  if(!window.MCOnline){V.err='El online no está disponible en esta versión.';render();return}
  V.err='Creando…';render();try{const r=await MCOnline.crear(Object.assign({},f,{nombre:f.nombre||'Liga online'}),descDe(f));cerrar();MCOnline.abrir('online',{comp:r.id})}catch(e){V.err=e.message;render()}}});
/* piezas internas para la zona del torneo (js/competiciones/torneo-zona.js) */
window.MCTorneos._int={IC,esc,fold,badge,F,grlClub,fuerzaDe,obtener,actualizar,leer,guardar,crear,borrar,faseTxt,tercero,fechaDe,rngDe,hash,lgName,
 V:()=>V,render,CRITN};
})();
