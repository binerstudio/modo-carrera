/* ===== MODO CARRERA · ZONA DE UN TORNEO PERSONALIZADO (12.16, según las 10 imágenes de referencia) =====
   Pantalla de un torneo ya creado: encabezado (logo editable, nombre, temporada, resumen y pestañas Partidos, Tabla,
   Calendario, Equipos y Ajustes), eliminatorias, cuadro, resumen de cada partido, previa con el motor v3, editar
   equipo (alineación, plantilla, tácticas, capitán y roles: valen solo dentro del torneo) y el menú ⋮.
   Motores (igual que en la carrera):
   - los partidos que jugás con ▶ van con el motor v3 (la cancha: 22 jugadores y la pelota). La cinta no se guarda: se
     guarda la semilla y los equipos, y "Ver resumen del partido" la vuelve a generar idéntica (el v3 es determinista);
   - el resto de la fecha se simula con el motor v2 del juego, con los planteles, la alineación y la táctica de cada
     equipo en el torneo. De cada partido se guardan goles, tarjetas, cambios, estadísticas, formaciones y destacados.
   Se engancha a js/competiciones/torneos.js (MCTorneos._zona) y usa sus piezas internas (MCTorneos._int). */
(function(){
'use strict';
if(!window.MCTorneos||!window.MCTorneos._int)return;
const MT=window.MCTorneos,I=MT._int;
const esc=I.esc,badge=(n,s)=>I.badge(n,s),F=()=>window.MCFormatos;
const V=()=>{const v=I.V();v.z=v.z||{};return v};
const Z=()=>V().z;
const ren=()=>I.render();
const rnd=s=>I.rngDe(s);
const FORMS=['4-3-3','4-2-3-1','4-4-2','4-1-4-1','3-5-2','3-4-3','5-3-2'];
const ESTILOS=[['Equilibrado','Ordenado: alterna ataque y defensa.'],['Ofensivo','Muchos jugadores en ataque.'],['Defensivo','Bloque bajo y poco riesgo.'],['Posesión','Pases cortos y pelota al pie.'],['Contraataque','Espera y sale rápido.'],['Presión alta','Recupera arriba, cerca del arco rival.']];
const SLIDERS=[['mentalidad','Mentalidad','Defensiva','Ofensiva'],['presion','Presión','Baja','Alta'],['ancho','Amplitud','Cerrado','Abierto'],['profundidad','Línea defensiva','Baja','Alta'],['ritmo','Ritmo','Lento','Rápido']];
const ROLES=[['capitan','Capitán','C'],['penales','Pateador de penales','P'],['libres','Tiros libres','TL'],['corners','Córners','CK']];
const TIPOS_HL=[['goles','Goles'],['penales','Penales'],['tirosLibres','Tiros libres'],['corners','Córners'],['peligro','Jugadas peligrosas'],['atajadas','Atajadas'],['faltas','Faltas y tarjetas'],['cambios','Lesiones y cambios']];
const VER_KEY='mc_ver_partido',VER_DEF={modo:'completo',min:5,tipos:['goles','penales','peligro','atajadas']};
const leerVer=()=>{let v={};try{v=JSON.parse(localStorage.getItem(VER_KEY))||{}}catch(e){}return Object.assign({},VER_DEF,v)};
const guardarVer=v=>{try{localStorage.setItem(VER_KEY,JSON.stringify(v))}catch(e){}};
const corto=n=>{n=String(n||'');const a=n.split(' ');return a.length>1?a[a.length-1]:n};
const letra=i=>String.fromCharCode(65+i);
const r1=x=>Math.round(x*10)/10;
const toast=t=>{try{if(window.xToast)return xToast(t)}catch(e){}const d=document.createElement('div');d.className='ztoast';d.textContent=t;(document.getElementById('mcTor')||document.body).appendChild(d);setTimeout(()=>d.remove(),2200)};

/* ---------- íconos de línea (como las referencias) ---------- */
const sv=(p,vb)=>`<svg viewBox="${vb||'0 0 24 24'}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC={
 atras:sv('<path d="M15 4l-8 8 8 8"/>'),izq:sv('<path d="M15 5l-7 7 7 7"/>'),der:sv('<path d="M9 5l7 7-7 7"/>'),abajo:sv('<path d="M6 9l6 6 6-6"/>'),
 puntos:'<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2.2" fill="currentColor"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><circle cx="12" cy="19" r="2.2" fill="currentColor"/></svg>',
 play:'<svg viewBox="0 0 24 24"><path d="M7 4.5l12.5 7.5L7 19.5z" fill="currentColor"/></svg>',
 tabla:sv('<path d="M4 20v-4M8 20v-7M12 20V9M16 20V6M20 20V3"/>'),
 cal:sv('<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15.5l2 1.5 3.5-4"/>'),
 gente:sv('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.8 2.9-6.3 6.5-6.3s6.5 2.5 6.5 6.3M16 4.6a3.5 3.5 0 010 6.8M18 14c2.2.6 3.5 2.8 3.5 6"/>'),
 engr:sv('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8l1.6 2.3 2.7-.7.7 2.7 2.6 1.1-.9 2.6 1.6 2.3-2.3 1.6.3 2.8-2.8.2-1.2 2.5-2.5-1.3-2.5 1.3-1.2-2.5-2.8-.2.3-2.8-2.3-1.6 1.6-2.3-.9-2.6 2.6-1.1.7-2.7 2.7.7z"/>'),
 capas:sv('<path d="M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 16.5l9 5 9-5"/>'),
 cuadro:sv('<rect x="2.5" y="3.5" width="6" height="5" rx="1.2"/><rect x="2.5" y="15.5" width="6" height="5" rx="1.2"/><rect x="15.5" y="3.5" width="6" height="5" rx="1.2"/><rect x="15.5" y="15.5" width="6" height="5" rx="1.2"/><path d="M8.5 6h2.5v12H8.5M15.5 6H13v12h2.5M11 12h2"/>'),
 lista:sv('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>'),
 lupa:sv('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>'),
 lapiz:sv('<path d="M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4"/>'),
 imagen:sv('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9.5" r="2"/><path d="M3 17l5-5 4 4 3-3 6 6"/>'),
 sliders:sv('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.3"/><circle cx="9" cy="17" r="2.3"/><path d="M4 12h3M11 12h9"/><circle cx="9" cy="12" r="2.3"/>'),
 tacho:sv('<path d="M4 6.5h16M9 6.5V4h6v2.5M6 6.5l1 14h10l1-14M10 10.5v7M14 10.5v7"/>'),
 compartir:sv('<path d="M12 15V3M7.5 7.5L12 3l4.5 4.5M5 12v8h14v-8"/>'),
 bajar:sv('<path d="M12 3v12M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>'),
 copiar:sv('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>'),
 archivo:sv('<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9M12 12v5M9.5 14.5h5"/>'),
 tilde:sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),candado:sv('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 018 0v3"/><circle cx="12" cy="15.5" r="1"/>'),
 copa:sv('<path d="M7 3.5h10v5a5 5 0 01-10 0zM7 5.5H4c0 3 1.6 5 4 5.3M17 5.5h3c0 3-1.6 5-4 5.3M12 13.5v3.5M8 20.5h8M9.5 17h5v3.5h-5z"/>'),
 cancha:sv('<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M12 5v14M2.5 9.5h3v5h-3M21.5 9.5h-3v5h3"/><circle cx="12" cy="12" r="2.2"/>'),
 tactica:sv('<path d="M4 5l3 3M7 5L4 8M17 17l3 3M17 20l3-3"/><circle cx="6" cy="18" r="2.2"/><path d="M8 16.5c4-1 7-4.5 8.5-9.5M14 7.5l2.5-.5.5 2.5"/>'),
 capitan:sv('<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M14.5 10a3 3 0 100 4"/>'),
 estadio:sv('<path d="M2.5 9c0-2.5 4.3-4 9.5-4s9.5 1.5 9.5 4v7c0 2.5-4.3 4-9.5 4s-9.5-1.5-9.5-4zM2.5 9c0 2.5 4.3 4 9.5 4s9.5-1.5 9.5-4M7 12.5V19M17 12.5V19"/>'),
 publico:sv('<circle cx="12" cy="8" r="3"/><circle cx="5" cy="9.5" r="2.2"/><circle cx="19" cy="9.5" r="2.2"/><path d="M6.5 19c0-3.2 2.4-5.3 5.5-5.3s5.5 2.1 5.5 5.3M1.5 17.5c0-2.2 1.4-3.8 3.5-3.8M22.5 17.5c0-2.2-1.4-3.8-3.5-3.8"/>'),
 silbato:sv('<path d="M3 12a5 5 0 005 5h4l8.5-5V8H8a5 5 0 00-5 4z"/><circle cx="8" cy="12" r="1.6"/>'),
 estrella:'<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z" fill="currentColor"/></svg>',
 video:sv('<rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="M15.5 10.5l6-3.5v10l-6-3.5"/><path d="M7.5 10v4l3-2z" fill="currentColor"/>'),
 pelota:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#fff" stroke="#111" stroke-width="1"/><path d="M12 7.5l3.6 2.6-1.4 4.3H9.8L8.4 10.1z" fill="#111"/><path d="M12 7.5V3M15.6 10.1l4.2-1.4M14.2 14.4l2.6 3.7M9.8 14.4l-2.6 3.7M8.4 10.1L4.2 8.7" stroke="#111" stroke-width="1"/></svg>',
 ojo:sv('<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
 mas:sv('<path d="M12 5v14M5 12h14"/>'),cambio:sv('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),
 copaOro:'<svg viewBox="0 0 64 64"><defs><linearGradient id="zgO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b3"/><stop offset=".45" stop-color="#f0bd3c"/><stop offset="1" stop-color="#9c6a0b"/></linearGradient></defs><path d="M20 7h24v13c0 8-5.3 14-12 14S20 28 20 20z" fill="url(#zgO)"/><path d="M20 11h-8c0 7 3.5 11.5 9.5 12M44 11h8c0 7-3.5 11.5-9.5 12" fill="none" stroke="url(#zgO)" stroke-width="3.2"/><path d="M28.5 33h7v8h-7zM22 41h20v4H22zM19 45h26v7H19z" fill="url(#zgO)"/><ellipse cx="32" cy="17" rx="5" ry="7" fill="#fff3c4" opacity=".35"/></svg>',
 laurel:'<svg viewBox="0 0 40 80"><g fill="#e2a72e">'+[0,1,2,3,4,5].map(i=>`<ellipse cx="${12+i*1.2}" cy="${68-i*11}" rx="4" ry="8" transform="rotate(${-35+i*6} ${12+i*1.2} ${68-i*11})"/>`).join('')+'</g><path d="M30 76C14 66 8 40 18 6" fill="none" stroke="#e2a72e" stroke-width="2.2"/></svg>'
};
const AVATAR='<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="#22324f"/><circle cx="24" cy="19" r="8" fill="#9fb0cc"/><path d="M9 42c1.5-8 7.5-12 15-12s13.5 4 15 12" fill="#9fb0cc"/></svg>';
/* foto del jugador: solo la que cargó el usuario (window.MC_FOTOS); si no, un avatar genérico. Nunca fotos de internet. */
function foto(n){try{const f=window.MC_FOTOS&&MC_FOTOS[n];if(f&&!/^https?:/i.test(f))return `<img src="${esc(f)}" alt="">`}catch(e){}return AVATAR}

/* ---------- registro de valores para los botones (nombres con apóstrofos, etc.) ---------- */
let REG=[];const rg=v=>{REG.push(v);return REG.length-1};

/* =================================================================================================
   EQUIPOS DEL TORNEO: plantel, alineación, táctica y roles (lo que se edita en "Editar equipo")
   ================================================================================================= */
const lineas=f=>{const n=String(f||'4-3-3').split('-').map(Number);return{DEF:n[0],MED:n.slice(1,-1).reduce((a,b)=>a+b,0),DEL:n[n.length-1]}};
function plantel(T,c){let P=(T.planteles&&T.planteles[c])||[];
 if(P.length<11){const g=I.grlClub(c),pos=['POR','DEF','DEF','DEF','DEF','MED','MED','MED','DEL','DEL','DEL','POR','DEF','MED','DEL','DEF','MED','DEL'];
  P=P.concat(pos.slice(P.length).map((p,i)=>[`${corto(c)} ${p} ${P.length+i+1}`,p,g]))}
 return P}
function mejorOnce(P,form,usar){const L=lineas(form),usados=new Set(usar||[]),out=[];
 const tomar=(pos,n)=>{P.filter(r=>r[1]===pos&&!usados.has(r[0])).sort((a,b)=>b[2]-a[2]).slice(0,n).forEach(r=>{usados.add(r[0]);out.push(r[0])})};
 tomar('POR',1);tomar('DEF',L.DEF);tomar('MED',L.MED);tomar('DEL',L.DEL);
 P.filter(r=>!usados.has(r[0])).sort((a,b)=>b[2]-a[2]).forEach(r=>{if(out.length<11){usados.add(r[0]);out.push(r[0])}});return out}
const CFG0={form:'4-3-3',estilo:'Equilibrado',mentalidad:50,presion:50,ancho:50,profundidad:50,ritmo:50,capitan:'',penales:'',libres:'',corners:''};
/* configuración del club en el torneo (la guardada o la de base), siempre válida: 11 titulares que están en el plantel */
function cfgDe(T,c){const P=plantel(T,c),g=(T.eq||{})[c],cfg=Object.assign({},CFG0,g||{});if(!FORMS.includes(cfg.form))cfg.form='4-3-3';
 const nombres=new Set(P.map(r=>r[0]));let xi=(cfg.xi||[]).filter((n,i,a)=>nombres.has(n)&&a.indexOf(n)===i).slice(0,11);
 if(!g||!g.xi)xi=ordenarXI(P,mejorOnce(P,cfg.form),cfg.form);
 else if(xi.length<11){const extra=mejorOnce(P,cfg.form,xi).filter(n=>!xi.includes(n));xi=xi.concat(extra).slice(0,11)}
 cfg.xi=xi;ROLES.forEach(([k])=>{if(cfg[k]&&!xi.includes(cfg[k]))cfg[k]=''});
 if(!cfg.capitan){const m=xi.map(n=>P.find(r=>r[0]===n)).sort((a,b)=>b[2]-a[2])[0];cfg.capitan=m?m[0]:''}
 return cfg}
/* orden de los titulares para los puestos de la formación: arquero, defensores, medios y delanteros */
function ordenarXI(P,xi,form){const L=lineas(form),pos=n=>(P.find(r=>r[0]===n)||[])[1]||'MED';const q=xi.slice(),out=[];
 const sacar=(p,n)=>{for(let i=0;i<n;i++){let k=q.findIndex(x=>pos(x)===p);if(k<0)k=0;if(q.length)out.push(q.splice(k,1)[0])}};
 sacar('POR',1);sacar('DEF',L.DEF);sacar('MED',L.MED);sacar('DEL',L.DEL);return out.concat(q).slice(0,11)}
const posEnPuesto=(form,i)=>{if(i===0)return 'POR';const L=lineas(form);return i<=L.DEF?'DEF':i<=L.DEF+L.MED?'MED':'DEL'};
/* el equipo que juega un partido del torneo (para los motores v2 y v3) */
function equipoDe(T,c,R){const P=plantel(T,c),cfg=cfgDe(T,c),RS=T.reglasSim||{};
 let aj=0;if(c===T.club)aj=RS.dificultad==='facil'?4:RS.dificultad==='dificil'?-4:0;
 if(RS.realismo==='sorpresas'&&R)aj+=Math.round((R()-.5)*10);
 let media=null;if(RS.balance==='parejo'){const L=T.estado.equipos.map(e=>I.fuerzaDe(T,e));media=L.reduce((a,b)=>a+b,0)/L.length}
 const g=x=>{let v=x;if(media!=null)v=media+(v-media)*.5;return Math.max(30,Math.min(99,Math.round(v+aj)))};
 const fila=n=>P.find(r=>r[0]===n);
 const tit=cfg.xi.map(n=>{const r=fila(n);return{name:r[0],pos:r[1],grl:g(r[2]),age:26,cap:cfg.capitan===n?1:0,pen:cfg.penales===n?1:0,tl:cfg.libres===n?1:0,ck:cfg.corners===n?1:0}});
 const banco=P.filter(r=>!cfg.xi.includes(r[0])).sort((a,b)=>b[2]-a[2]).slice(0,7).map(r=>({name:r[0],pos:r[1],grl:g(r[2]),age:26}));
 const sty=cfg.estilo;
 return{name:c,players:tit.concat(banco),tac:{style:sty,mentality:+cfg.mentalidad,width:+cfg.ancho,depth:+cfg.profundidad,pressing:+cfg.presion,rhythm:+cfg.ritmo,formation:cfg.form}}}

/* =================================================================================================
   MOTORES: v2 para simular (con detalle), v3 para los partidos que jugás con ▶
   ================================================================================================= */
function neutralDe(T,h,a){const S=T.estado;if(S.desc.sede==='neutral')return true;const K=S.fases[S.fi];
 if(K&&K.tipo==='ko'){const tot=K.ri>=0?K.rondas[K.ri].partidos:(K.slots.length===2?K.reglas.final:K.reglas.partidos);const fin=K.ri>=0?K.rondas[K.ri].final:K.slots.length===2;return !!(fin&&K.reglas.neutralFinal&&tot===1)}
 return false}
function destacar(lista){return lista.sort((a,b)=>b[2]-a[2]).slice(0,3).map(x=>[x[0],x[1],Math.min(10,r1(x[2]))])}
function jugarV2(T,h,a,neutral,clave){const R=rnd(T.estado.semilla+'|v2|'+clave),LOG=[];
 const eh=equipoDe(T,h,R),ea=equipoDe(T,a,R);const reg=T.reglas||{};
 const r=MCMotor.simular(eh,ea,{rng:R,neutral:!!neutral,eventos:LOG,arbitro:reg.arbitros===false?{severidad:.01,precision:1}:undefined});
 const sd=s=>s==='o'?0:1;
 const ev=LOG.map(e=>{const t={gol:'g',amarilla:'a',roja:'r',lesion:'l',cambio:'c'}[e.t];return t?[Math.max(1,Math.min(95,Math.round(e.m||1))),t,sd(e.s),e.j||'',e.as||e.sale||null]:null}).filter(Boolean);
 /* notas: base 6, goles, asistencias, resultado, valla invicta y tarjetas (un poco de azar propio, sin tocar el resultado) */
 const N=new Map();[eh,ea].forEach((E,s)=>E.players.slice(0,11).forEach(p=>N.set(s+'|'+p.name,[s,p.name,6.2+(R()-.5)*.9+((s?r.a-r.h:r.h-r.a)>0?.4:(s?r.a-r.h:r.h-r.a)<0?-.3:0)+((s?r.h:r.a)===0&&(p.pos==='POR'||p.pos==='DEF')?.6:0)])));
 ev.forEach(([m,t,s,j,x])=>{const k=N.get(s+'|'+j);if(t==='g'&&k)k[2]+=1.15;if(t==='g'&&x){const q=N.get(s+'|'+x);if(q)q[2]+=.6}if(t==='a'&&k)k[2]-=.2;if(t==='r'&&k)k[2]-=1.6});
 return{m:'v2',gh:r.h,ga:r.a,ev,st:{pos:[r.pos,100-r.pos],tir:r.shots,arc:r.on,cor:r.corners,fal:r.fouls,am:r.yellows,ro:r.reds,off:r.offsides,xg:r.xg},
  f:[eh.tac.formation,ea.tac.formation],xi:[eh.players.slice(0,11).map(p=>p.name),ea.players.slice(0,11).map(p=>p.name)],dest:destacar([...N.values()]),n:neutral?1:0}}
/* v3: semilla fija por partido; con cinta para verlo (no se guarda) */
function semillaV3(T,h,a){return T.estado.semilla+'|v3|'+T.estado.jugadas+'|'+h+'|'+a}
function correrV3(sem,eh,ea,neutral,cinta){return MCMotorV3.simular(eh,ea,{semilla:sem,neutral:!!neutral,cinta:!!cinta,cintaCada:2})}
function detV3(r,eh,ea,sem,neutral){const ev=[];
 (r.eventos||[]).forEach(e=>{const m=Math.min(95,(e.min||1)+(e.anadido?0:0));const mt=e.anadido?`${e.min}+${e.anadido}`:e.min;
  if(e.tipo==='gol')ev.push([m,'g',e.equipo,e.enContra?(e.jugador||'')+' (e.c.)':e.jugador||'',e.asistencia||null,mt]);
  else if(e.tipo==='amarilla')ev.push([m,'a',e.equipo,e.jugador||'',null,mt]);
  else if(e.tipo==='roja')ev.push([m,'r',e.equipo,e.jugador||'',null,mt]);
  else if(e.tipo==='lesion')ev.push([m,'l',e.equipo,e.jugador||'',null,mt]);
  else if(e.tipo==='cambio')ev.push([m,'c',e.equipo,e.entra||e.jugador||'',e.sale||null,mt])});
 const st=r.stats,gd=s=>s?r.a-r.h:r.h-r.a;
 const dest=(r.jugadores||[]).filter(j=>j.entro===0||j.entro==null||j.goles||j.asist).map(j=>[j.equipo,j.nombre,6+(j.goles||0)*1.15+(j.asist||0)*.6+(j.remates||0)*.06+((j.quites||0)+(j.intercepciones||0))*.05+((j.pasesOk||0)>30?.3:0)+(gd(j.equipo)>0?.4:gd(j.equipo)<0?-.3:0)+(j.pos==='POR'&&(j.equipo?r.h:r.a)===0?.7:0)-(j.expulsado?1.6:0)]);
 return{m:'v3',gh:r.h,ga:r.a,ev,st:{pos:st.posesion,tir:st.remates,arc:st.alArco,cor:st.corners,fal:st.faltas,am:st.amarillas,ro:st.rojas,off:st.offsides,xg:st.xg,pas:st.pases},
  f:[eh.tac.formation,ea.tac.formation],xi:[eh.players.slice(0,11).map(p=>p.name),ea.players.slice(0,11).map(p=>p.name)],dest:destacar(dest),n:neutral?1:0,sem,eq:[eh,ea]}}
/* opciones para MCFormatos.avanzar: cada partido con el v2 (o el resultado del ▶ si ya se jugó) */
function opciones(T){const S=T.estado;T.det=T.det||{};T.pre=T.pre||{};const hechos=new Set();
 return{fuerza:n=>I.fuerzaDe(T,n),sim(h,a,R,neutral){const j=S.jugadas-1,k=j+'|'+h+'|'+a;
  if(hechos.has(k)){/* alargue: 90' del v2 que el motor de formatos reduce a 30' */const r=jugarV2(T,h,a,neutral,'al|'+k);const d=T.det[k];if(d)d.alEv=r.ev.filter(x=>x[1]==='g');return[r.gh,r.ga]}
  hechos.add(k);const pk=h+'|'+a;
  if(T.pre&&T.pre[pk]){const d=T.pre[pk];delete T.pre[pk];T.det[k]=d;return[d.gh,d.ga]}
  const d=jugarV2(T,h,a,neutral,k);T.det[k]=d;
  if(d.st.ro[0]||d.st.ro[1]){(T.tarjetas=T.tarjetas||[]).push({j,h,a,roja:d.st.ro[0]?h:a})}
  return[d.gh,d.ga]}}}

/* =================================================================================================
   JORNADAS (en el mismo orden en que las juega MCFormatos.avanzar: una por llamada)
   ================================================================================================= */
const p2=n=>{let P=1;while(P<n)P*=2;return P};
const KO_N=n=>n===2?'Final':n===4?'Semifinales':n===8?'Cuartos de final':n===16?'Octavos de final':n===32?'Dieciseisavos de final':'Ronda de '+n;
const KO_C=n=>({'Final':'Final','Semifinales':'Semifinales','Cuartos de final':'Cuartos','Octavos de final':'Octavos','Dieciseisavos de final':'16avos'}[n]||n.replace('Ronda de ','R'));
function rondasFuturas(desde,reglas){const out=[];for(let n=desde;n>=2;n/=2)out.push({nombre:KO_N(n),n,partidos:n===2?reglas.final:reglas.partidos,cruces:[]});return out}
/* rondas de la llave (las jugadas y las que faltan): [{nombre, n, partidos, cruces:[{a,b,w,partidos,bye}], futura}] */
function rondasKO(S){const d=S.desc,K=S.fases.find(f=>f.tipo==='ko');
 if(K){const R=K.rondas.map(r=>Object.assign({},r,{n:r.cruces.length*2}));
  if(K.ri<0){const c=[];for(let i=0;i<K.slots.length;i+=2){const a=K.slots[i],b=K.slots[i+1];if(a==null&&b==null)c.push({bye:true,partidos:[]});else if(a==null||b==null)c.push({a:a==null?b:a,b:null,w:a==null?b:a,bye:true,partidos:[]});else c.push({a,b,w:null,partidos:[]})}
   const n=K.slots.length;R.push({nombre:KO_N(n),n,partidos:n===2?K.reglas.final:K.reglas.partidos,cruces:c,pend:true});return R.concat(rondasFuturas(n/2,K.reglas).map(r=>Object.assign(r,{futura:true})))}
  const ult=R[R.length-1];if(!ult.final)return R.concat(rondasFuturas(ult.n/2,K.reglas).map(r=>Object.assign(r,{futura:true})));return R}
 if(d.tipo==='grupos-ko'||d.tipo==='liga-playoff'){const q=d.tipo==='grupos-ko'?(d.grupos.suizo?(d.grupos.clasifican||8):d.grupos.cantidad*d.grupos.clasifican):d.playoff.equipos;
  const reg=Object.assign({partidos:1,final:1},d.playoff||{});return rondasFuturas(p2(q),reg).map(r=>Object.assign(r,{futura:true}))}
 return[]}
function jornadas(T){const S=T.estado,out=[];
 S.fases.forEach(Fa=>{if(Fa.tipo==='liga'){for(let f=0;f<Fa.fechas;f++)out.push({fase:Fa.nombre,etapa:'liga',n:f+1,de:Fa.fechas,ps:Fa.fx.filter(x=>x.f===f).map(x=>({h:x.h,a:x.a,gh:x.gh,ga:x.ga,g:x.g||0}))})}});
 rondasKO(S).forEach(rd=>{for(let i=0;i<rd.partidos;i++){const leg=rd.partidos>1?(i?' · vuelta':' · ida'):'';
  out.push({fase:rd.nombre,etapa:'ko',ronda:rd.nombre,leg:i,n:i+1,de:rd.partidos,titulo:rd.nombre+leg,futura:!!rd.futura,
   ps:rd.cruces.filter(c=>!c.bye).map(c=>{const p=c.partidos[i];if(p)return{h:p.h,a:p.a,gh:p.gh,ga:p.ga,p,c};const h=rd.partidos===1||i===1?c.a:c.b;return{h,a:h===c.a?c.b:c.a,gh:null,ga:null,c}})})}});
 out.forEach((x,j)=>{x.j=j;x.jugada=j<S.jugadas});return out}
const curJ=T=>T.estado.campeon?Math.max(0,T.estado.jugadas-1):T.estado.jugadas;
const detDe=(T,j,h,a)=>(T.det||{})[j+'|'+h+'|'+a]||(j===T.estado.jugadas&&T.pre?T.pre[h+'|'+a]:null)||null;
function grupoDe(S,c){const G=S.fases.find(f=>f.tipo==='liga'&&f.grupos.length>1);if(!G)return '';const i=G.grupos.findIndex(g=>g.includes(c));return i>=0?'Grupo '+letra(i):''}
function fmtLbl(d){return d.tipo==='liga'?'Todos contra todos':d.tipo==='ko'?'Eliminación directa':d.tipo==='liga-playoff'?'Liga + playoffs':'Eliminación directa'}
function marcador(p){if(!p||p.gh==null)return null;let s=`${p.gh+(p.eh||0)} - ${p.ga+(p.ea||0)}`;return s}

/* =================================================================================================
   PANTALLAS
   ================================================================================================= */
function barra(){const z=Z();const sinMenu=z.ed||z.previa||z.res;
 return `<div class="zbar"><button class="zatr" onclick="MCTorneos._atras()" aria-label="Atrás">${IC.atras}</button><a class="zlg" onclick="MCTorneos.cerrar();go('home')"><span class="cr">${I.IC.corona}</span><b>MODO CARRERA</b></a>${sinMenu&&!z.res?'<span></span>':`<button class="zdots" onclick="MCTorneos._z('menu')" aria-label="Más opciones">${IC.puntos}</button>`}</div>`}
function logoT(T,cls){return `<button class="zlogo ${cls||''}" onclick="MCTorneos._z('imagen')" aria-label="Cambiar imagen del torneo">${T.logo?`<img src="${esc(T.logo)}" alt="">`:IC.copaOro}</button>`}
function encabezado(T,conResumen){const S=T.estado,d=S.desc,temp=T.temporada?`${T.temporada}/${+T.temporada+1}`:'2026/2027';
 let seg2;if(d.tipo==='grupos-ko')seg2=d.grupos.suizo?['1','Fase liga']:[d.grupos.cantidad,d.grupos.cantidad===1?'Grupo':'Grupos'];
 else if(d.tipo==='liga'||d.tipo==='liga-playoff')seg2=[jornadas(T).filter(x=>x.etapa==='liga').length,'Jornadas'];else seg2=[rondasKO(S).length,'Rondas'];
 const sub=V().sub;const tabs=[['partidos','Partidos',IC.play],['tabla','Tabla',IC.tabla],['calendario','Calendario',IC.cal],['equipos','Equipos',IC.gente],['ajustes','Ajustes',IC.engr]];
 return `<div class="zhead">${logoT(T)}<div class="zht"><small>Torneo Personalizado</small><h1>${esc(T.nombre)}</h1><span class="ztemp">${IC.cal}Temporada ${temp}</span></div></div>
 ${conResumen?`<div class="zres"><div>${IC.gente}<span><b>${S.equipos.length}</b>Equipos</span></div><i></i><div>${IC.capas}<span><b>${seg2[0]}</b>${seg2[1]}</span></div><i></i><div>${IC.cuadro}<span class="fm">${fmtLbl(d).replace(' ','<br>')}</span></div></div>`:''}
 <div class="ztabs">${tabs.map(([k,l,ic])=>`<button class="${sub===k?'on':''}" onclick="MCTorneos._sub('${k}')">${ic}<span>${l}</span></button>`).join('')}</div>`}
function ver(T){REG=[];const z=Z();
 if(z.visor)return '<div class="zvwait"></div>';
 if(z.ed)return editar(T);   // también desde la previa: al guardar o volver, se vuelve a la previa
 if(z.previa)return previa(T);
 if(z.res)return resumen(T);
 if(z.cuadro)return cuadro(T);
 if(z.gestion)return gestion(T);
 const sub=V().sub;let h=encabezado(T,sub==='partidos'||sub==='tabla');
 if(sub==='partidos')h+=partidos(T);else if(sub==='tabla')h+=z.ko?eliminatorias(T):tabla(T);else if(sub==='calendario')h+=calendario(T);else if(sub==='equipos')h+=equipos(T);else h+=ajustes(T);
 return h}

/* ---------- 1) PARTIDOS ---------- */
function filaPartido(T,x,p,cur){const me=T.club,d=detDe(T,x.j,p.h,p.a),sc=p.gh!=null?marcador(p.p||p):d?`${d.gh} - ${d.ga}`:null;const i=rg({j:x.j,h:p.h,a:p.a});
 const yo=p.h===me||p.a===me?' yo':'';
 const der=sc?`<button class="zsc" onclick="MCTorneos._z('res',${i})" aria-label="Ver resumen">${sc}${p.p&&p.p.pen?`<small>(${p.p.pen[0]}-${p.p.pen[1]} pen.)</small>`:''}</button>`:
  cur?`<button class="zpl" onclick="MCTorneos._z('previa',${i})" aria-label="Jugar ${esc(p.h)} vs ${esc(p.a)}">${IC.play}</button>`:`<span class="zlk">${IC.candado}</span>`;
 return `<div class="zfx${yo}${sc?' jug':''}"><span class="e">${badge(p.h,34)}<b>${esc(p.h)}</b></span><span class="vs">${sc&&!cur?'':'VS'}</span><span class="e">${badge(p.a,34)}<b>${esc(p.a)}</b></span>${der}</div>`}
function partidos(T){const S=T.estado,z=Z(),J=jornadas(T),cur=curJ(T);let h='';
 if(S.campeon)h+=`<div class="zcamp sm">${IC.copaOro}<div><small>Campeón</small><b>${esc(S.campeon)}</b></div>${badge(S.campeon,52)}</div>`;
 if(S.jugadas>0)h+=`<button class="zant" onclick="MCTorneos._z('anterior')">${IC.lista}<span>Ver resultados de la fecha anterior</span>${IC.der}</button>`;
 if(z.ant&&S.jugadas>0){const x=J[S.jugadas-1];h+=`<div class="zcard"><div class="zct">${IC.lista}<b>Resultados · ${esc(x.titulo||x.fase+' · Jornada '+x.n)}</b><span class="zchip">${IC.cal}${I.fechaDe(T,x.j)}</span></div>${x.ps.map(p=>filaPartido(T,x,p,false)).join('')}</div>`}
 if(z.ji==null||z.ji>=J.length)z.ji=Math.min(cur,J.length-1);const x=J[z.ji];if(!x)return h+'<div class="zcard muted">Sin partidos.</div>';
 const esCur=x.j===S.jugadas&&!S.campeon;
 h+=`<div class="zsel"><button onclick="MCTorneos._z('ji',-1)" aria-label="Jornada anterior"${z.ji<=0?' disabled':''}>${IC.izq}</button><div><b>${esc(x.fase)}</b><span>${x.etapa==='liga'?`Jornada ${x.n} de ${x.de}`:x.de>1?(x.leg?'Vuelta':'Ida'):'Partido único'}</span></div><button onclick="MCTorneos._z('ji',1)" aria-label="Jornada siguiente"${z.ji>=J.length-1?' disabled':''}>${IC.der}</button></div>`;
 const tit=esCur?'Próxima jornada':x.jugada?'Resultados':'Jornada '+(x.j+1);
 let ps=x.ps;if(esCur){const pp=F().partidosProximos(S);ps=pp.map(q=>({h:q.h,a:q.a,gh:null,ga:null}))}
 h+=`<div class="zcard zpjd"><div class="zct">${IC.cal}<b>${tit}</b><span class="zchip">${IC.cal}${I.fechaDe(T,x.j)}</span></div>
 ${ps.length?ps.map(p=>filaPartido(T,x,p,esCur)).join(''):`<div class="zvacio">${x.futura?'Los cruces se definen cuando termine la fase anterior.':'Sin partidos.'}</div>`}</div>`;
 if(!S.campeon){const n=Object.keys(T.pre||{}).length;h+=`<button class="zsim" onclick="MCTorneos._z('simfecha')">${IC.play}<span>Simular fecha</span></button>${n?`<p class="zmut c">Ya jugaste ${n} partido${n>1?'s':''} de esta fecha con ▶; se simulan los que faltan.</p>`:''}
 <button class="zlink" onclick="MCTorneos._z('simtodo')">Simular hasta el final</button>`}
 return h}

/* ---------- 2) TABLA ---------- */
function tablaHTML(T,rows,clasif){const me=T.club;return `<div class="ztab"><table><thead><tr><th>#</th><th class="l">Equipo</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>GF</th><th>GC</th><th>DG</th><th class="pts">Pts</th></tr></thead><tbody>
 ${rows.map((r,i)=>`<tr class="${i<clasif?'cl':''}${r.name===me?' yo':''}"><td class="pos"><span>${i+1}</span></td><td class="l"><div>${badge(r.name,30)}<b>${esc(r.name)}</b></div></td><td>${r.pj}</td><td>${r.g}</td><td>${r.e}</td><td>${r.p}</td><td>${r.gf}</td><td>${r.gc}</td><td>${r.dg>0?'+':''}${r.dg}</td><td class="pts"><span>${r.pts}</span></td></tr>`).join('')}</tbody></table></div>`}
function segFase(T,ko){const d=T.estado.desc;if(d.tipo!=='grupos-ko'&&d.tipo!=='liga-playoff')return '';const n1=d.tipo==='liga-playoff'?'Liga':d.grupos.suizo?'Fase liga':'Fase de grupos';
 return `<div class="zseg2"><button class="${ko?'':'on'}" onclick="MCTorneos._z('ko',0)">${n1}</button><button class="${ko?'on':''}" onclick="MCTorneos._z('ko',1)">${IC.copa}<span>Ver ${d.tipo==='liga-playoff'?'playoffs':'eliminatorias'}</span>${ko?'':IC.der}</button></div>`}
function tabla(T){const S=T.estado,d=S.desc,z=Z();if(d.tipo==='ko'){z.ko=1;return eliminatorias(T)}
 const tb=F().tablas(S)[0];if(!tb)return '<div class="zcard zvacio">Todavía no hay tabla.</div>';const G=tb.grupos;
 const cl=d.tipo==='grupos-ko'?(d.grupos.suizo?(d.grupos.clasifican||8):d.grupos.clasifican):d.tipo==='liga-playoff'?d.playoff.equipos:1;
 if(z.gi==null||z.gi>=G.length)z.gi=0;
 let h=segFase(T,false);
 if(G.length>1)h+=`<div class="zsel g"><button onclick="MCTorneos._z('gi',-1)" aria-label="Grupo anterior">${IC.izq}</button><label class="zgsel"><b>Grupo ${letra(z.gi)}</b>${IC.abajo}<select onchange="MCTorneos._z('gi',0,+this.value)" aria-label="Elegir grupo">${G.map((g,i)=>`<option value="${i}"${i===z.gi?' selected':''}>Grupo ${letra(i)}</option>`).join('')}</select></label><button onclick="MCTorneos._z('gi',1)" aria-label="Grupo siguiente">${IC.der}</button></div>`;
 h+=tablaHTML(T,G[z.gi],cl);
 if(G.length>1)h+=`<div class="zdots2"><button onclick="MCTorneos._z('gi',-1)" aria-label="Grupo anterior">${IC.izq}</button><span>${G.map((g,i)=>`<i class="${i===z.gi?'on':''}" onclick="MCTorneos._z('gi',0,${i})"></i>`).join('')}</span><button onclick="MCTorneos._z('gi',1)" aria-label="Grupo siguiente">${IC.der}</button></div>`;
 h+=`<p class="zmut">${d.tipo==='liga'?'En verde, el puntero.':`En verde, los que clasifican (${cl} por ${G.length>1?'grupo':'tabla'}).`}${d.puntos?` Puntos ${d.puntos.join('-')}.`:''}</p>`;
 return h}

/* ---------- 7) ELIMINATORIAS ---------- */
function eliminatorias(T){const S=T.estado,z=Z(),R=rondasKO(S);let h=segFase(T,true);
 if(!R.length)return h+'<div class="zcard zvacio">Este torneo no tiene eliminatorias.</div>';
 if(z.ri==null){const k=R.findIndex(r=>!r.futura&&r.cruces.some(c=>!c.bye&&!c.w));z.ri=k>=0?k:Math.max(0,R.filter(r=>!r.futura).length-1)}if(z.ri>=R.length)z.ri=R.length-1;
 const rd=R[z.ri];
 h+=`<div class="zcard"><div class="zct">${IC.cuadro}<b>${S.desc.tipo==='liga-playoff'?'Playoffs':'Eliminatorias'}</b><button class="zvc" onclick="MCTorneos._z('cuadro')">${IC.cuadro}<span>Ver cuadro</span></button></div>
 <div class="zrt">${R.map((r,i)=>`<button class="${i===z.ri?'on':''}" onclick="MCTorneos._z('ri',${i})">${KO_C(r.nombre)}</button>`).join('')}</div>
 ${rd.futura||!rd.cruces.length?`<div class="zvacio">${IC.candado}<br>Se define cuando termine ${z.ri?'la ronda anterior':'la fase anterior'}.</div>`:rd.cruces.filter(c=>!c.bye||c.a).map(c=>{
  if(c.bye)return `<div class="zko bye"><span class="e">${badge(c.a,34)}<b>${esc(c.a)}</b></span><span class="zbx s">pasa</span><span class="e r"><b>—</b></span></div>`;
  const ps=c.partidos,ult=ps[ps.length-1];let sc='vs';if(ps.length){const ga=c.agg?c.agg[0]:ps.reduce((s,p)=>s+(p.h===c.a?p.gh+(p.eh||0):p.ga+(p.ea||0)),0),gb=c.agg?c.agg[1]:ps.reduce((s,p)=>s+(p.h===c.b?p.gh+(p.eh||0):p.ga+(p.ea||0)),0);sc=`${ga} - ${gb}`}
  const pj=ult?jornadas(T).find(x=>x.etapa==='ko'&&x.ronda===rd.nombre&&x.leg===ps.length-1):null;const i=pj?rg({j:pj.j,h:ult.h,a:ult.a}):-1;
  return `<button class="zko${c.w?' fin':''}" ${i>=0?`onclick="MCTorneos._z('res',${i})"`:'disabled'}><span class="e${c.w&&c.w!==c.a?' out':''}">${badge(c.a,34)}<b>${esc(c.a)}</b></span><span class="zbx">${sc}${c.pen?`<small>${c.pen[0]}-${c.pen[1]} pen.</small>`:ult&&ult.alargue?'<small>alargue</small>':ps.length>1?'<small>global</small>':''}</span><span class="e r${c.w&&c.w!==c.b?' out':''}"><b>${esc(c.b)}</b>${badge(c.b,34)}</span>${i>=0?IC.der:'<i></i>'}</button>`}).join('')}</div>`;
 return h}

/* ---------- 9) CUADRO ---------- */
function cuadro(T){const S=T.estado,z=Z(),R=rondasKO(S),cz=z.cuadro;if(!R.length){z.cuadro=null;return ver(T)}
 const sel=`<label class="zver"><span>Ver:</span><b>${cz.modo==='ronda'?esc(KO_C(R[cz.r||0].nombre)):'Cuadro completo'}</b>${IC.abajo}<select onchange="MCTorneos._z('cmodo',0,this.value)" aria-label="Ver cuadro"><option value="c"${cz.modo!=='ronda'?' selected':''}>Cuadro completo</option>${R.map((r,i)=>`<option value="${i}"${cz.modo==='ronda'&&cz.r===i?' selected':''}>${esc(r.nombre)}</option>`).join('')}</select></label>`;
 let h=`<div class="zch">${logoT(T,'p')}<div><h1>${esc(T.nombre)}</h1><small>Cuadro de Eliminatorias</small></div>${sel}</div>`;
 const caja=(rd,c,fin)=>{const ps=c.partidos||[];const gl=x=>ps.length?ps.reduce((s,p)=>s+(p.h===x?p.gh+(p.eh||0):p.a===x?p.ga+(p.ea||0):0),0):'';
  const fila=x=>`<div class="${c.w&&x&&c.w!==x?'out':''}">${x?badge(x,22):'<i class="q">?</i>'}<span>${x?esc(corto2(x)):'A definir'}</span><b>${x&&ps.length?gl(x):''}</b></div>`;
  if(fin)return `<div class="zfin"><div class="t">${IC.copa}Final</div>${c.a?badge(c.a,40):'<i class="q">?</i>'}<span>${c.a?esc(corto2(c.a)):'A definir'}</span><div class="sc">${ps.length?`${gl(c.a)} - ${gl(c.b)}`:'vs'}</div>${c.b?badge(c.b,40):'<i class="q">?</i>'}<span>${c.b?esc(corto2(c.b)):'A definir'}</span>${c.pen?`<small>${c.pen[0]}-${c.pen[1]} pen.</small>`:''}</div>`;
  return `<div class="zbk${c.bye?' bye':''}">${fila(c.a)}${c.bye?`<div class="pd">pasa directo</div>`:fila(c.b)}</div>`};
 const cruces=rd=>rd.cruces.length?rd.cruces:Array.from({length:rd.n/2},()=>({partidos:[]}));
 if(cz.modo==='ronda'){const k=cz.r||0,rd=R[k];h+=`<div class="zsel"><button onclick="MCTorneos._z('cr',-1)" aria-label="Ronda anterior"${k<=0?' disabled':''}>${IC.izq}</button><div><b>${esc(rd.nombre)}</b><span>${rd.partidos>1?'Ida y vuelta':'Partido único'}</span></div><button onclick="MCTorneos._z('cr',1)" aria-label="Ronda siguiente"${k>=R.length-1?' disabled':''}>${IC.der}</button></div>
  <div class="zbr1">${cruces(rd).map(c=>caja(rd,c,rd.n===2)).join('')}</div>`}
 else{const CW=164,GAP=30,BH=62,U=78,n0=R[0].n/2,H=Math.max(1,n0)*U,W=R.length*(CW+GAP);
  let lin='',cajas='';R.forEach((rd,ri)=>{const L=cruces(rd),k=Math.pow(2,ri),x=ri*(CW+GAP);
   L.forEach((c,i)=>{const yc=U*k*(i+.5),fin=rd.n===2;const bh=fin?150:BH;cajas+=`<div class="zpos${fin?' f':''}" style="left:${x}px;top:${yc-bh/2}px;width:${CW}px">${caja(rd,c,fin)}</div>`;
    if(ri<R.length-1){const yn=U*k*2*(Math.floor(i/2)+.5),xm=x+CW+GAP/2;lin+=`<path d="M${x+CW} ${yc}H${xm}V${yn}H${x+CW+GAP}"/>`}})});
  h+=`<div class="zbrx"><div class="zrhd" style="width:${W-GAP}px">${R.map(r=>`<span style="width:${CW}px">${KO_C(r.nombre)}</span>`).join('')}</div><div class="zbr" style="width:${W-GAP}px;height:${H+10}px"><svg width="${W}" height="${H+10}">${lin}</svg>${cajas}</div></div>`}
 if(S.campeon)h+=`<div class="zcamp">${IC.laurel}<div><small>${IC.copa}Campeón</small><b>${esc(S.campeon)}</b></div>${badge(S.campeon,70)}<span class="lr">${IC.laurel}</span></div>`;
 return h}
/* nombre corto para el cuadro: "Atlético M.", "Bayern M." (como en la referencia) */
const corto2=n=>{n=String(n).replace(/^(Club |CA |CD |FC |AC |SC |SL |CF |UD |RC |RCD |SK |FK |NK |AS |SS |SV |VfB |VfL |TSG |1\. )/,'').replace(/ (FC|CF|SC|AC|FK|SK)$/,'');if(n.length<=11)return n;const w=n.split(' ');
 if(w.length>1&&w[0].length<=11)return w[0]+' '+w[1][0]+'.';return n.slice(0,10)+'.'};

/* ---------- 3) CALENDARIO ---------- */
function calendario(T){const S=T.estado,z=Z(),J=jornadas(T),cur=curJ(T);const hayKO=J.some(x=>x.etapa==='ko'),hayL=J.some(x=>x.etapa==='liga');
 if(!z.ct)z.ct=hayL&&(!hayKO||J[cur]&&J[cur].etapa==='liga')?'liga':'ko';
 const n1=S.desc.tipo==='liga-playoff'||S.desc.tipo==='liga'?'Liga':S.desc.grupos&&S.desc.grupos.suizo?'Fase liga':'Fase de grupos';
 let h=`<div class="zcard zcal"><div class="zct">${IC.cal}<b>Calendario del torneo</b></div>${hayKO&&hayL?`<div class="zseg"><button class="${z.ct==='liga'?'on':''}" onclick="MCTorneos._z('ct','liga')">${n1}</button><button class="${z.ct==='ko'?'on':''}" onclick="MCTorneos._z('ct','ko')">${S.desc.tipo==='liga-playoff'?'Playoffs':'Eliminatorias'}</button></div>`:''}
 ${J.filter(x=>x.etapa===z.ct).map(x=>{const est=x.jugada?'ok':x.j===cur&&!S.campeon?'act':'lock';const ab=z.cs===x.j;
  return `<button class="zjr ${est}${ab?' ab':''}" onclick="MCTorneos._z('cs',${x.j})">${IC.cal}<span><b>${x.etapa==='liga'?`Jornada ${x.n} de ${x.de}`:esc(x.titulo)}</b><small>${I.fechaDe(T,x.j)}</small></span><i class="st">${est==='ok'?IC.tilde:est==='act'?IC.play:IC.candado}</i>${ab?IC.abajo:IC.der}</button>
  ${ab?`<div class="zjp">${x.ps.length?x.ps.map(p=>filaPartido(T,x,p,est==='act')).join(''):`<div class="zvacio">Los cruces se definen cuando termine la fase anterior.</div>`}</div>`:''}`}).join('')}</div>`;
 return h}

/* ---------- 4) EQUIPOS ---------- */
function equipos(T){const S=T.estado,z=Z(),q=I.fold(z.eq||''),POR=10;
 const L=S.equipos.filter(c=>!q||I.fold(c).includes(q)).map(c=>({c,g:grupoDe(S,c)})).sort((a,b)=>(a.g||'').localeCompare(b.g||'')||0);
 const pags=Math.max(1,Math.ceil(L.length/POR));if(!z.pag||z.pag>pags)z.pag=1;const vis=L.slice((z.pag-1)*POR,z.pag*POR);
 return `<div class="zcard zeqs"><div class="zct">${IC.gente}<b>Equipos del torneo</b><span class="zchip">${S.equipos.length} equipos</span></div>
 <label class="zbus">${IC.lupa}<input placeholder="Buscar equipo..." value="${esc(z.eq||'')}" oninput="MCTorneos._z('eqq',0,this.value)" autocomplete="off" aria-label="Buscar equipo"></label>
 ${vis.map(({c,g})=>`<div class="zeq${c===T.club?' yo':''}">${badge(c,38)}<b>${esc(c)}</b><span class="g">${g||((T.reglas||{}).mostrarGRL!==false?'GRL '+Math.round(I.fuerzaDe(T,c)):'')}</span><button onclick="MCTorneos._z('editar',${rg(c)})">${IC.lapiz}<span>Editar</span></button></div>`).join('')||'<div class="zvacio">No hay equipos con ese nombre.</div>'}
 ${pags>1?`<div class="zpag"><button onclick="MCTorneos._z('pag',-1)" aria-label="Página anterior"${z.pag<=1?' disabled':''}>${IC.izq}</button><span>${z.pag} de ${pags}</span><button onclick="MCTorneos._z('pag',1)" aria-label="Página siguiente"${z.pag>=pags?' disabled':''}>${IC.der}</button></div>`:''}</div>`}

/* ---------- 5) EDITAR EQUIPO ---------- */
function editar(T){const z=Z(),E=z.ed,c=E.club,P=plantel(T,c),D=E.draft,g=grupoDe(T.estado,c);const R=T.reglas||{};
 const fila=n=>P.find(r=>r[0]===n)||[n,'MED',60];
 if(!E.sub)return `<div class="zedh"><small>Editar equipo</small><div>${badge(c,92)}<span><h1>${esc(c)}</h1>${g?`<em>${g}</em>`:''}</span></div></div>
 ${[['xi',IC.cancha,'Alineación titular','Define los 11 titulares'],['plantilla',IC.gente,'Plantilla','Gestiona todos los jugadores'],['tac',IC.tactica,'Tácticas','Formación, estilo de juego y ajustes'],['roles',IC.capitan,'Capitán y roles','Capitán, penales, tiros libres y córners']].map(([k,ic,t,s])=>`<button class="zop" onclick="MCTorneos._z('esub','${k}')">${ic}<span><b>${t}</b><small>${s}</small></span>${IC.der}</button>`).join('')}
 <p class="zmut c">Los cambios valen solo dentro de este torneo.</p>
 <button class="zsim" onclick="MCTorneos._z('eguardar')">${IC.tilde}<span>Guardar cambios</span></button>`;
 const vol=t=>`<div class="zsubh"><button onclick="MCTorneos._z('esub','')" aria-label="Volver">${IC.izq}</button><b>${t}</b><span>${badge(c,28)}</span></div>`;
 if(E.sub==='xi'){const pos=(window.positions?positions(D.form):null)||[[50,88]];const banco=P.filter(r=>!D.xi.includes(r[0])).sort((a,b)=>b[2]-a[2]);
  return vol('Alineación titular')+`<div class="zforms">${FORMS.map(f=>`<button class="${D.form===f?'on':''}" onclick="MCTorneos._z('eform',${rg(f)})">${f}</button>`).join('')}</div>
  <div class="zpitch"><svg viewBox="0 0 100 100" preserveAspectRatio="none" class="cn"><rect x="2" y="2" width="96" height="96" rx="2"/><path d="M2 50h96M30 2v14h40V2M30 98V84h40v14"/><circle cx="50" cy="50" r="10"/></svg>
  ${D.xi.map((n,i)=>{const p=pos[i]||[50,50],r=fila(n),mal=r[1]!==posEnPuesto(D.form,i);return `<button class="zpj${E.sel===i?' sel':''}${mal?' mal':''}" style="left:${p[0]}%;top:${p[1]}%" onclick="MCTorneos._z('eslot',${i})"><i>${R.mostrarGRL!==false?r[2]:posEnPuesto(D.form,i)}</i><span>${esc(corto(n))}</span>${D.capitan===n?'<em>C</em>':''}</button>`}).join('')}</div>
  <p class="zmut c">${E.sel!=null?'Tocá un suplente para que entre, o a otro titular para cambiarlos de lugar.':'Tocá un titular para cambiarlo.'}</p>
  <div class="zcard"><div class="zct">${IC.gente}<b>Suplentes</b></div>${banco.map(r=>`<button class="zjg" onclick="MCTorneos._z('ebanco',${rg(r[0])})"><span class="ps ${r[1]}">${r[1]}</span><b>${esc(r[0])}</b>${R.mostrarGRL!==false?`<em>${r[2]}</em>`:''}</button>`).join('')}</div>`}
 if(E.sub==='plantilla'){const otros=T.estado.equipos.filter(x=>x!==c);
  return vol('Plantilla')+`<div class="zcard">${P.slice().sort((a,b)=>['POR','DEF','MED','DEL'].indexOf(a[1])-['POR','DEF','MED','DEL'].indexOf(b[1])||b[2]-a[2]).map(r=>`<div class="zjg"><span class="ps ${r[1]}">${r[1]}</span><b>${esc(r[0])}</b>${D.xi.includes(r[0])?'<small class="tit">Titular</small>':''}${R.mostrarGRL!==false?`<em>${r[2]}</em>`:''}
  ${R.fichajes&&T.planteles?`<label class="zpas">${IC.cambio}<select onchange="MCTorneos._z('efichar',${rg(r[0])},this.value)" aria-label="Pasar a otro club"><option value="">Pasar a…</option>${otros.map(x=>`<option>${esc(x)}</option>`).join('')}</select></label>`:''}</div>`).join('')}</div>
  <p class="zmut c">${R.fichajes?'Fichajes activados: pasá jugadores a otro club del torneo (cambia la fuerza de los dos).':'Los fichajes están desactivados en este torneo (Ajustes → Reglas de simulación).'}</p>`}
 if(E.sub==='tac')return vol('Tácticas')+`<div class="zcard"><div class="zct">${IC.cancha}<b>Formación</b></div><div class="zforms">${FORMS.map(f=>`<button class="${D.form===f?'on':''}" onclick="MCTorneos._z('eform',${rg(f)})">${f}</button>`).join('')}</div></div>
  <div class="zcard"><div class="zct">${IC.tactica}<b>Estilo de juego</b></div><div class="zest">${ESTILOS.map(([k,d])=>`<button class="${D.estilo===k?'on':''}" onclick="MCTorneos._z('eset',${rg(['estilo',k])})"><b>${k}</b><small>${d}</small></button>`).join('')}</div></div>
  <div class="zcard"><div class="zct">${IC.sliders}<b>Ajustes</b></div>${SLIDERS.map(([k,l,a,b])=>`<div class="zsl"><span><b>${l}</b><em>${D[k]}</em></span><input type="range" min="0" max="100" step="5" value="${D[k]}" oninput="this.previousElementSibling.lastChild.textContent=this.value" onchange="MCTorneos._z('eset',${rg([k,null])},+this.value)" aria-label="${l}"><small><i>${a}</i><i>${b}</i></small></div>`).join('')}</div>`;
 if(E.sub==='roles')return vol('Capitán y roles')+`<div class="zcard">${ROLES.map(([k,l,s])=>`<div class="zrol"><span class="ic">${s}</span><b>${l}</b><label class="zselx"><select onchange="MCTorneos._z('eset',${rg([k,null])},this.value)" aria-label="${l}"><option value="">${k==='capitan'?'— elegir —':'Automático (el mejor)'}</option>${D.xi.map(n=>`<option${D[k]===n?' selected':''}>${esc(n)}</option>`).join('')}</select>${IC.abajo}</label></div>`).join('')}</div>
  <p class="zmut c">Los elegís entre los titulares. En el partido, el motor v3 le da la pelota parada a quien marques.</p>`;
 return ''}

/* ---------- 6) AJUSTES ---------- */
function ajustes(T){const op=(a,ic,t,s,cl)=>`<button class="zop${cl?' '+cl:''}" onclick="MCTorneos._z('${a}')">${ic}<span><b>${t}</b><small>${s}</small></span>${IC.der}</button>`;
 return `<div class="zcard zaj"><div class="zct">${IC.engr}<b>Ajustes del torneo</b></div>
 ${op('nombre',IC.lapiz,'Editar nombre','Cambia el nombre del torneo')}${op('imagen',IC.imagen,'Cambiar imagen','Actualiza el logo del torneo')}${op('temporada',IC.cal,'Editar temporada','Cambia la temporada actual')}
 ${op('gestion',IC.gente,'Gestionar equipos','Agregar, quitar o reemplazar equipos')}${op('reglas',IC.sliders,'Reglas de simulación','Ajusta dificultad, realismo y balance')}<i class="zhr"></i>
 ${op('eliminar',IC.tacho,'Eliminar torneo','Borra este torneo y todos sus datos','rojo')}</div>`}
function gestion(T){const z=Z(),G=z.gestion,S=T.estado,emp=S.jugadas>0||Object.keys(T.pre||{}).length;const q=I.fold(G.q||'');
 let cand=[];if(q.length>=2){const CL=window.CLUBS||{};Object.keys(CL).forEach(k=>(CL[k]||[]).forEach(c=>{if(I.fold(c).includes(q)&&!G.lista.includes(c)&&!cand.includes(c))cand.push(c)}));cand=cand.slice(0,30)}
 const err=F().validar(S.desc,G.lista.length);
 return `<div class="zsubh"><button onclick="MCTorneos._z('gestion')" aria-label="Volver">${IC.izq}</button><b>Gestionar equipos</b><span class="zchip">${G.lista.length} equipos</span></div>
 ${emp?`<div class="zaviso">⚠ El torneo ya empezó. Si cambiás los equipos, se vuelve a armar desde la primera fecha y se pierden los resultados jugados.</div>`:''}
 <div class="zcard">${G.lista.map((c,i)=>`<div class="zeq${G.rep===i?' yo':''}">${badge(c,32)}<b>${esc(c)}</b><button onclick="MCTorneos._z('grep',${i})">${IC.cambio}<span>${G.rep===i?'Elegí abajo':'Reemplazar'}</span></button><button class="rojo" onclick="MCTorneos._z('gquitar',${i})" aria-label="Quitar ${esc(c)}">${IC.tacho}</button></div>`).join('')}</div>
 <div class="zcard"><div class="zct">${IC.mas}<b>${G.rep!=null?'Reemplazar por…':'Agregar equipo'}</b></div><label class="zbus">${IC.lupa}<input placeholder="Buscar club (2 letras o más)" value="${esc(G.q||'')}" oninput="MCTorneos._z('gq',0,this.value)" autocomplete="off" aria-label="Buscar club para agregar"></label>
 ${cand.map(c=>`<button class="zjg" onclick="MCTorneos._z('gagregar',${rg(c)})">${badge(c,26)}<b>${esc(c)}</b><em>${G.rep!=null?'Reemplazar':'Agregar'}</em></button>`).join('')}</div>
 ${err.length?`<div class="zaviso">${esc(err.join(' '))}</div>`:''}
 <button class="zsim" onclick="MCTorneos._z('gaplicar')"${err.length?' disabled':''}>${IC.tilde}<span>Aplicar cambios</span></button>`}

/* ---------- PREVIA DEL PARTIDO (▶) ---------- */
function kits(h,a){try{const k=MCCamisetas.partido(h,a);return[k.local,k.visita,k.arqL,k.arqV]}catch(e){return[{c1:'#f4f4f4',c2:'#d3212f'},{c1:'#1747b0',c2:'#fff'},{c1:'#2fd06a',c2:'#111'},{c1:'#ff8a1a',c2:'#111'}]}}
function cancha2(T,h,a){const K=kits(h,a),eq=[equipoDe(T,h),equipoDe(T,a)];const pl=(E,s)=>{const pos=(window.positions?positions(E.tac.formation):null)||[];
  return E.players.slice(0,11).map((p,i)=>{const q=pos[i]||[50,50];const x=s?100-q[0]:q[0],y=s?(q[1]-8)*.47+2:100-(q[1]-8)*.47-2;const k=i===0?K[2+s]:K[s];
   return `<div class="zpp" style="left:${x}%;top:${y}%"><i style="background:${k.c1};border-color:${k.c2};color:${k.c2}">${i+1}</i><span>${esc(corto(p.name))}</span></div>`}).join('')};
 return `<div class="zprev-c"><svg viewBox="0 0 68 105" preserveAspectRatio="none" class="cn"><rect x="1" y="1" width="66" height="103" rx="1"/><path d="M1 52.5h66M14 1v16.5h40V1M14 104V87.5h40V104M25 1v5.5h18V1M25 104v-5.5h18V104"/><circle cx="34" cy="52.5" r="9.15"/></svg>${pl(eq[1],1)}${pl(eq[0],0)}
 <span class="fm t">${esc(eq[1].tac.formation)}</span><span class="fm b">${esc(eq[0].tac.formation)}</span></div>`}
function previa(T){const z=Z(),P=z.previa,{h,a}=P,S=T.estado,x=jornadas(T)[S.jugadas]||{};const v=P.ver;
 const tarjeta=(k,t,s,extra)=>`<div class="zvo${v.modo===k?' on':''}"><button class="hd" onclick="MCTorneos._z('pver',${rg(k)})"><i class="rd"></i><span><b>${t}</b><small>${s}</small></span></button>${v.modo===k&&extra?`<div class="ex">${extra}</div>`:''}</div>`;
 return `<div class="zsubh"><button onclick="MCTorneos._z('previa')" aria-label="Volver">${IC.izq}</button><b>Previa del partido</b><span></span></div>
 <p class="zmut c">${esc(T.nombre)} · ${esc(x.titulo||((x.fase||'')+(x.etapa==='liga'?' · Jornada '+x.n:'')))} · ${I.fechaDe(T,S.jugadas)}</p>
 <div class="zvs"><div>${badge(h,64)}<b>${esc(h)}</b><small>${(T.reglas||{}).mostrarGRL!==false?'GRL '+Math.round(I.fuerzaDe(T,h)):''}</small></div><span>VS</span><div>${badge(a,64)}<b>${esc(a)}</b><small>${(T.reglas||{}).mostrarGRL!==false?'GRL '+Math.round(I.fuerzaDe(T,a)):''}</small></div></div>
 ${cancha2(T,h,a)}
 <div class="zprev-ed"><button onclick="MCTorneos._z('editar',${rg(h)})">${IC.lapiz}Editar ${esc(corto(h))}</button><button onclick="MCTorneos._z('editar',${rg(a)})">${IC.lapiz}Editar ${esc(corto(a))}</button></div>
 <div class="zcard zvp"><div class="zct">${IC.play}<b>¿Cómo querés ver el partido?</b><small class="mv">Motor v3</small></div>
 ${tarjeta('completo','▶ Partido completo','Se ve en la cancha; lo que no tiene peligro pasa rápido.',`<div class="zsl"><span><b>Duración</b><em>${v.min} min</em></span><input type="range" min="3" max="15" step="1" value="${v.min}" oninput="this.previousElementSibling.lastChild.textContent=this.value+' min'" onchange="MCTorneos._z('pmin',0,+this.value)" aria-label="Duración en minutos reales"></div>`)}
 ${tarjeta('mejores','⭐ Mejores jugadas','Se simula entero y ves solo lo que marcás.',`<div class="zck">${TIPOS_HL.map(([k,t])=>`<label><input type="checkbox" ${v.tipos.includes(k)?'checked':''} onchange="MCTorneos._z('ptipo',${rg(k)},this.checked)">${t}</label>`).join('')}</div>`)}
 ${tarjeta('simular','⏭ Simular partido','Directo al resultado con todas las estadísticas.')}</div>
 <button class="zsim" onclick="MCTorneos._z('pjugar')">${IC.play}<span>JUGAR</span></button>`}

/* ---------- 8) RESUMEN DEL PARTIDO ---------- */
function infoPartido(T,j,h,a){const x=jornadas(T)[j];const p=x?x.ps.find(q=>q.h===h&&q.a===a):null;return{x,p}}
function resumen(T){const z=Z(),R=z.res,{x,p}=infoPartido(T,R.j,R.h,R.a);const d=detDe(T,R.j,R.h,R.a);const S=T.estado;
 if(!x){z.res=null;return ver(T)}
 const gh=p&&p.gh!=null?p.gh:d?d.gh:null,ga=p&&p.ga!=null?p.ga:d?d.ga:null;const pp=p&&p.p;const eh=pp&&pp.eh||0,ea=pp&&pp.ea||0;
 const evs=(d&&d.ev||[]).slice();if(pp&&pp.alargue&&d&&d.alEv){let k0=0,k1=0;d.alEv.forEach(e=>{if(e[2]===0&&k0<eh){k0++;evs.push([90+Math.round(e[0]/3),'g',0,e[3],e[4]])}else if(e[2]===1&&k1<ea){k1++;evs.push([90+Math.round(e[0]/3),'g',1,e[3],e[4]])}})}
 const gl=s=>evs.filter(e=>e[1]==='g'&&e[2]===s);const mt=e=>(e[5]||e[0])+"'";
 const tabs=[['resumen','Resumen'],['stats','Estadísticas'],['xi','Alineaciones'],['eventos','Eventos'],['coment','Comentarios']];const rt=z.rt||'resumen';
 const lista=x.ps.map(q=>[q.h,q.a]);const i0=lista.findIndex(q=>q[0]===R.h&&q[1]===R.a);
 let h=`<p class="zmut c zrtit">${esc(T.nombre)} · ${esc(x.titulo||x.fase+(x.etapa==='liga'?' · Jornada '+x.n:''))}</p>
 <div class="zsc2"><div class="tm">${badge(R.h,74)}<b>${esc(R.h)}</b></div><div class="mid"><span class="est">${gh==null?'Por jugar':p&&p.gh==null?'Jugado':'Finalizado'}</span><div class="box">${gh==null?'vs':`${gh+eh} - ${ga+ea}`}</div>${pp&&pp.alargue?`<small>Alargue</small>`:''}${pp&&pp.pen?`<small>Penales ${pp.pen[0]}-${pp.pen[1]}</small>`:''}</div><div class="tm">${badge(R.a,74)}<b>${esc(R.a)}</b></div>
 <div class="gls"><div>${gl(0).map(e=>`<p>${IC.pelota}${esc(corto(e[3]))} ${mt(e)}</p>`).join('')}</div><div>${gl(1).map(e=>`<p>${IC.pelota}${esc(corto(e[3]))} ${mt(e)}</p>`).join('')}</div></div></div>
 <div class="zrtabs">${tabs.map(([k,l])=>`<button class="${rt===k?'on':''}" onclick="MCTorneos._z('rt',${rg(k)})">${l}</button>`).join('')}</div>`;
 if(!d){h+=`<div class="zcard zvacio">${gh==null?'Este partido todavía no se jugó.':'Este partido se simuló sin detalle (torneo de una versión anterior): solo está el resultado.'}</div>`}
 else{const st=d.st,rows=[['Posesión',st.pos,'%'],['Tiros',st.tir],['Tiros al arco',st.arc],['Corners',st.cor],['Faltas',st.fal],['Tarjetas amarillas',st.am,'','am'],['Tarjetas rojas',st.ro,'','ro']];
  const statsH=(all)=>(all?rows.concat([['Offsides',st.off],['xG (goles esperados)',st.xg]].concat(st.pas?[['Pases',st.pas]]:[])):rows).filter(r=>r[1]).map(([l,v,u,k])=>{const t=(+v[0]||0)+(+v[1]||0)||1;
   return `<div class="zst${k?' '+k:''}"><b>${v[0]}${u||''}</b><div><span>${l}</span>${k?`<i class="tj"></i>`:`<i class="br"><em style="width:${100*(+v[0]||0)/t}%"></em></i>`}</div><b>${v[1]}${u||''}</b></div>`}).join('');
  const estadio=d.n?'Cancha neutral':'Estadio de '+R.h,afi=8000+(I.hash(R.h+'|af')%9000)+Math.max(0,Math.round((I.fuerzaDe(T,R.h)-55)*1400));
  const arb=arbitro(T.estado.semilla+'|'+R.j+'|'+R.h);
  const datos=`<div class="zcard zdat"><div class="zct">${IC.cal}<b>Datos del partido</b></div><p>${IC.estadio}${esc(estadio)}</p><p>${IC.publico}${(d.n?Math.round(afi*.7):afi).toLocaleString('es-AR')} espectadores</p><p>${IC.silbato}${esc(arb)}</p><p>${IC.copa}${esc(x.titulo||x.fase)}</p><p class="mv">${d.m==='v3'?'Jugado con el motor v3 (la cancha)':'Simulado con el motor v2'}</p></div>`;
  const xiC=`<div class="zcard"><div class="zct">${IC.cuadro}<b>Alineaciones (1-11)</b></div>${[0,1].map(s=>`<button class="zfm" onclick="MCTorneos._z('rt',${rg('xi')})">${badge(s?R.a:R.h,36)}<b>${esc(d.f[s])}</b>${IC.der}</button>`).join('')}</div>`;
  const dest=`<div class="zcard zdest"><div class="zct">${IC.estrella}<b>Jugadores destacados</b></div>${(d.dest||[]).slice(0,2).map(([s,n,nt])=>`<div class="zdj"><span class="av">${foto(n)}</span><span><b>${esc(n)}</b><small>${esc(s?R.a:R.h)}</small></span><em>${IC.estrella}${nt.toFixed(1)}</em></div>`).join('')}</div>`;
  if(rt==='resumen')h+=`<div class="zgr2"><div>${datos}${xiC}</div><div><div class="zcard zsts"><div class="zct">${IC.tabla}<b>Estadísticas</b></div>${statsH(false)}</div>${dest}</div></div>`;
  else if(rt==='stats')h+=`<div class="zcard zsts">${statsH(true)}</div>`;
  else if(rt==='xi')h+=`<div class="zgr2">${[0,1].map(s=>`<div class="zcard"><div class="zct">${badge(s?R.a:R.h,26)}<b>${esc(s?R.a:R.h)}</b><span class="zchip">${esc(d.f[s])}</span></div>${d.xi[s].map((n,i)=>`<div class="zjg"><span class="ps ${posEnPuesto(d.f[s],i)}">${posEnPuesto(d.f[s],i)}</span><b>${esc(n)}</b>${evs.some(e=>e[1]==='g'&&e[2]===s&&e[3]===n)?IC.pelota:''}</div>`).join('')}
   ${evs.filter(e=>e[1]==='c'&&e[2]===s).map(e=>`<div class="zjg cb"><span class="ps">${mt(e)}</span><b>↑ ${esc(e[3])}</b><small>↓ ${esc(e[4]||'')}</small></div>`).join('')}</div>`).join('')}</div>`;
  else if(rt==='eventos')h+=`<div class="zcard zevs">${evs.length?evs.sort((a,b)=>a[0]-b[0]).map(e=>`<div class="zev s${e[2]}"><b>${mt(e)}</b><span>${{g:IC.pelota,a:'<i class="tj am"></i>',r:'<i class="tj ro"></i>',l:'✚',c:IC.cambio}[e[1]]}</span><p>${esc(e[3])}${e[1]==='g'&&e[4]?` <small>(asist. ${esc(e[4])})</small>`:''}${e[1]==='c'&&e[4]?` <small>por ${esc(e[4])}</small>`:''}<small> · ${esc(e[2]?R.a:R.h)}</small></p></div>`).join(''):'<div class="zvacio">Sin goles ni tarjetas.</div>'}</div>`;
  else h+=`<div class="zcard zcom">${relato(T,R,d,evs,gh+eh,ga+ea).map(([m,t,b])=>`<p class="${b?'b':''}"><b>${m}</b>${esc(t)}</p>`).join('')}</div>`;
  h+=`<button class="zres-v" onclick="MCTorneos._z('resver')">${IC.play}<span>Ver resumen del partido</span>${IC.video}</button>`}
 h+=`<div class="znav"><button onclick="MCTorneos._z('rnav',-1)"${i0<=0?' disabled':''}>${IC.izq}<span>Partido anterior</span></button><button onclick="MCTorneos._z('rnav',1)"${i0>=lista.length-1?' disabled':''}><span>Siguiente partido</span>${IC.der}</button></div>`;
 return h}
const ARB_N=['Martín','Facundo','Andrés','Pablo','Diego','Hernán','Darío','Javier','Nicolás','Sergio','Leandro','Fernando','Gustavo','Mariano','Raúl','Ramiro'],ARB_A=['Herrera','Lunati','Mastrángelo','Echenique','Ferreyra','Bassi','Rapallini','Merlos','Tello','Zunino','Arasa','Espinoza','Delfino','Loustau','Pitana','Vigliano'];
function arbitro(s){const k=I.hash(s);return ARB_N[k%ARB_N.length]+' '+ARB_A[(k>>>5)%ARB_A.length]}
function relato(T,R,d,evs,gh,ga){const out=[["0'",`Arranca el partido entre ${R.h} y ${R.a}${d.n?' en cancha neutral':' en el estadio de '+R.h}.`,1]];let h=0,a=0;
 evs.slice().sort((x,y)=>x[0]-y[0]).forEach(e=>{const cl=e[2]?R.a:R.h,m=(e[5]||e[0])+"'";
  if(e[1]==='g'){if(e[2])a++;else h++;out.push([m,`¡GOOOL de ${cl}! ${e[3]}${e[4]?`, a pase de ${e[4]}`:''}. ${R.h} ${h} - ${a} ${R.a}.`,1])}
  else if(e[1]==='a')out.push([m,`Amarilla para ${e[3]} (${cl}).`]);else if(e[1]==='r')out.push([m,`¡Roja! ${e[3]} se va expulsado y ${cl} queda con uno menos.`,1]);
  else if(e[1]==='l')out.push([m,`${e[3]} (${cl}) se lesiona y no puede seguir.`]);else if(e[1]==='c')out.push([m,`Cambio en ${cl}: entra ${e[3]}${e[4]?' por '+e[4]:''}.`])});
 out.splice(1+evs.filter(e=>e[0]<=45).length,0,["45'",`Final del primer tiempo.`]);
 out.push(["90'",`¡Final! ${R.h} ${gh} - ${ga} ${R.a}.${d.st?` Posesión ${d.st.pos[0]}%-${d.st.pos[1]}%, remates ${d.st.tir[0]}-${d.st.tir[1]}.`:''}`,1]);return out}

/* ---------- 10) MENÚ ⋮ ---------- */
function menu(id){const z=Z();if(z.hoja)return hoja(id);
 return `<div class="zmn-bg" onclick="if(event.target===this)MCTorneos._menu(null)"><div class="zmn">
 <button onclick="MCTorneos._z('compartir')">${IC.compartir}<span>Compartir torneo</span></button><button onclick="MCTorneos._z('exportar')">${IC.bajar}<span>Exportar resultados</span></button>
 <button onclick="MCTorneos._z('duplicar')">${IC.copiar}<span>Duplicar torneo</span></button><button onclick="MCTorneos._z('archivar')">${IC.archivo}<span>Archivar torneo</span></button>
 <button class="rojo" onclick="MCTorneos._z('eliminar')">${IC.tacho}<span>Eliminar torneo</span></button></div></div>`}
function hoja(id){const z=Z(),T=MT.obtener(id)||{},k=z.hoja;const B=(t,body)=>`<div class="tmenu" onclick="if(event.target===this)MCTorneos._z('cerrarHoja')"><div class="b zh"><h3>${t}</h3>${body}<button class="s" onclick="MCTorneos._z('cerrarHoja')">Cancelar</button></div></div>`;
 if(k==='eliminar')return B('¿Eliminar torneo?',`<p>Se borra «${esc(T.nombre)}» con todos sus partidos. No se puede deshacer.</p><button class="rojo" onclick="MCTorneos._z('eliminarSi')"><b>Sí, eliminar</b></button>`);
 if(k==='compartir')return B('Compartir torneo',`<button onclick="MCTorneos._z('compTexto')"><b>Como texto</b><small>Tabla o cuadro y últimos resultados</small></button><button onclick="MCTorneos._z('compImg','tabla')"><b>Imagen de la tabla</b><small>PNG para mandar por chat</small></button><button onclick="MCTorneos._z('compImg','cuadro')"><b>Imagen del cuadro</b><small>Eliminatorias</small></button>`);
 if(k==='nombre')return B('Editar nombre',`<input id="zNom" maxlength="60" value="${esc(T.nombre)}"><button class="gd" onclick="MCTorneos._z('nombreOk')"><b>Guardar</b></button>`);
 if(k==='temporada'){const t=z.tmp;return B('Editar temporada',`<div class="zstp"><button onclick="MCTorneos._z('tmp',-1)" aria-label="Temporada anterior">${IC.izq}</button><b>${t}/${t+1}</b><button onclick="MCTorneos._z('tmp',1)" aria-label="Temporada siguiente">${IC.der}</button></div><button class="gd" onclick="MCTorneos._z('temporadaOk')"><b>Guardar</b></button>`)}
 if(k==='reglas'){const rs=z.rs;const seg=(c,l,ops)=>`<div class="zrg"><b>${l}</b><div class="zseg">${ops.map(([v,t])=>`<button class="${rs[c]===v?'on':''}" onclick="MCTorneos._z('rs',${rg([c,v])})">${t}</button>`).join('')}</div></div>`;
  const tg=(c,l)=>`<div class="zrg t"><b>${l}</b><button class="sw${rs[c]?' on':''}" role="switch" aria-checked="${!!rs[c]}" aria-label="${l}" onclick="MCTorneos._z('rs',${rg([c,!rs[c]])})"><i></i></button></div>`;
  return B('Reglas de simulación',seg('dificultad','Dificultad (tu equipo)',[['facil','Fácil'],['normal','Normal'],['dificil','Difícil']])+seg('realismo','Realismo',[['realista','Realista'],['sorpresas','Con sorpresas']])+seg('balance','Balance',[['real','Real'],['parejo','Más parejo']])
   +tg('arbitros','Árbitros realistas')+tg('fichajes','Permitir fichajes')+tg('mostrarGRL','Mostrar GRL')+`<p class="zmut">Dificultad: tu equipo (el que marcaste al crear) juega con +4 / 0 / −4 de GRL. Con sorpresas: cada equipo tiene un día mejor o peor. Más parejo: acerca a todos al promedio.</p><button class="gd" onclick="MCTorneos._z('reglasOk')"><b>Guardar</b></button>`)}
 return ''}

/* ---------- compartir y exportar ---------- */
function textoTorneo(T){const S=T.estado;let t=`🏆 ${T.nombre} (Temporada ${T.temporada||2026}/${(+T.temporada||2026)+1})\n`;
 if(S.campeon)t+=`Campeón: ${S.campeon}\n`;const tb=F().tablas(S)[0];
 if(tb)tb.grupos.forEach((g,i)=>{t+=`\n${tb.grupos.length>1?'Grupo '+letra(i):tb.nombre}\n`+g.map((r,k)=>`${k+1}. ${r.name} ${r.pts} pts (${r.pj} PJ, ${r.dg>0?'+':''}${r.dg})`).join('\n')+'\n'});
 const R=rondasKO(S).filter(r=>!r.futura&&r.cruces.length);R.forEach(r=>{t+=`\n${r.nombre}\n`+r.cruces.filter(c=>!c.bye).map(c=>`${c.a} ${c.agg?c.agg[0]:'-'} - ${c.agg?c.agg[1]:'-'} ${c.b}${c.pen?` (pen. ${c.pen[0]}-${c.pen[1]})`:''}`).join('\n')+'\n'});
 return t+'\nHecho con MODO CARRERA'}
function csv(T){const J=jornadas(T),L=[['jornada','fecha','fase','local','goles_local','goles_visitante','visitante','alargue','penales','motor']];
 J.filter(x=>x.jugada).forEach(x=>x.ps.forEach(p=>{if(p.gh==null)return;const pp=p.p||{};const d=detDe(T,x.j,p.h,p.a);L.push([x.j+1,I.fechaDe(T,x.j),x.titulo||x.fase,p.h,p.gh+(pp.eh||0),p.ga+(pp.ea||0),p.a,pp.alargue?'sí':'',pp.pen?pp.pen.join('-'):'',d?d.m:''])}));
 return '﻿'+L.map(r=>r.map(v=>{v=String(v==null?'':v);return /[",;\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')).join('\n')}
function bajar(nombre,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nombre;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
const nombreArch=T=>String(T.nombre||'torneo').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase()||'torneo';
function imagen(T,que){const S=T.estado,cv=document.createElement('canvas'),W=900;let filas=[];
 if(que==='cuadro'){rondasKO(S).filter(r=>!r.futura).forEach(r=>{filas.push(['h',r.nombre]);r.cruces.filter(c=>!c.bye).forEach(c=>filas.push(['c',`${c.a}  ${c.agg?c.agg[0]+' - '+c.agg[1]:'vs'}  ${c.b}${c.pen?`  (pen. ${c.pen[0]}-${c.pen[1]})`:''}`]))})}
 else{const tb=F().tablas(S)[0];if(tb)tb.grupos.forEach((g,i)=>{filas.push(['h',tb.grupos.length>1?'Grupo '+letra(i):'Tabla']);g.forEach((r,k)=>filas.push(['t',[k+1,r.name,r.pj,r.dg,r.pts]]))})}
 if(!filas.length)filas.push(['h','Todavía no hay '+(que==='cuadro'?'eliminatorias':'tabla')]);
 const H=130+filas.length*38+(S.campeon?50:0)+30;cv.width=W;cv.height=H;const x=cv.getContext('2d');
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b1730');g.addColorStop(1,'#050b17');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.fillStyle='#f3c84b';x.font='italic 900 26px "Barlow Semi Condensed",Arial';x.fillText('MODO CARRERA',30,44);x.fillStyle='#fff';x.font='800 40px "Barlow Semi Condensed",Arial';x.fillText(T.nombre,30,92);
 let y=140;if(S.campeon){x.fillStyle='#f3c84b';x.font='800 28px "Barlow Semi Condensed",Arial';x.fillText('🏆 Campeón: '+S.campeon,30,y);y+=50}
 filas.forEach(([k,v])=>{if(k==='h'){x.fillStyle='#f3c84b';x.font='800 26px "Barlow Semi Condensed",Arial';x.fillText(v,30,y)}else if(k==='c'){x.fillStyle='#eef2fa';x.font='600 24px "Barlow Semi Condensed",Arial';x.fillText(v,40,y)}
  else{x.font='600 24px "Barlow Semi Condensed",Arial';x.fillStyle='#eef2fa';x.fillText(v[0]+'. '+v[1],40,y);x.fillStyle='#a9b6cc';x.fillText(v[2]+' PJ   '+(v[3]>0?'+':'')+v[3],600,y);x.fillStyle='#f3c84b';x.fillText(v[4]+' pts',780,y)}y+=38});
 return new Promise(r=>cv.toBlob(b=>r(b),'image/png'))}
async function compartir(T,que){try{
 if(que==='texto'){const t=textoTorneo(T);if(navigator.share){try{await navigator.share({title:T.nombre,text:t});return}catch(e){if(e&&e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(t);toast('Texto copiado: pegalo donde quieras')}catch(e){bajar(nombreArch(T)+'.txt',new Blob([t],{type:'text/plain'}))}return}
 const b=await imagen(T,que);const f=new File([b],nombreArch(T)+'-'+que+'.png',{type:'image/png'});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:T.nombre});return}catch(e){if(e&&e.name==='AbortError')return}}
 bajar(f.name,b);toast('Imagen guardada')}catch(e){toast('No se pudo compartir: '+e.message)}}
/* imagen del torneo: se achica a 160 px y se guarda en el torneo (no sale del dispositivo) */
function elegirImagen(id){const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.style.display='none';inp.id='zImg';
 inp.onchange=()=>{const f=inp.files&&inp.files[0];inp.remove();if(!f)return;const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const s=160,cv=document.createElement('canvas');cv.width=cv.height=s;const c=cv.getContext('2d');
  const k=Math.max(s/im.width,s/im.height),w=im.width*k,h=im.height*k;c.drawImage(im,(s-w)/2,(s-h)/2,w,h);let u='';try{u=cv.toDataURL('image/webp',.85)}catch(e){}if(!/^data:image\/webp/.test(u))u=cv.toDataURL('image/png');
  const T=MT.obtener(id);if(T){T.logo=u;MT.actualizar(T);toast('Imagen del torneo actualizada')}ren()};im.onerror=()=>toast('No se pudo leer esa imagen');im.src=rd.result};rd.readAsDataURL(f)};
 document.body.appendChild(inp);inp.click()}

/* =================================================================================================
   VISOR DEL PARTIDO (cinta del motor v3)
   ================================================================================================= */
let VZ=null;
function abrirVisor(T,o){/* o: {r (resultado v3 con cinta), h, a, modo:'completo'|'mejores', min, tipos, alFin} */
 cerrarVisor(true);const cin=o.r.cinta;if(!cin||!cin.frames){o.alFin&&o.alFin();return}
 const K=kits(o.h,o.a),J=o.r.jugadores,eqDe=new Map(J.map(j=>[j.id,j.equipo])),ev=o.r.eventos||[];
 const dorsal=new Map();[0,1].forEach(e=>J.filter(j=>j.equipo===e&&(j.entro===0||j.entro==null)).slice(0,11).forEach((j,i)=>dorsal.set(j.id,i+1)));
 const nombres=new Map(J.map(j=>[j.id,j.nombre]));const t0=cin.t[0],tN=cin.t[cin.frames-1];
 /* tramos a mostrar */
 let tramos=[];const add=(a,b,tipo,pri,t)=>{a=Math.max(t0,a);b=Math.min(tN,b);const L=tramos[tramos.length-1];if(L&&a<=L.b+20){L.b=Math.max(L.b,b);if(pri>L.pri){L.pri=pri;L.tipo=tipo;L.t=t}return}tramos.push({a,b,tipo,pri,t})};
 if(o.modo==='mejores'){const ty=new Set(o.tipos||VER_DEF.tipos);let libre=null,pen=null;
  ev.forEach(x=>{if(libre&&x.t-libre.t>150)libre=null;if(libre&&x.tipo==='remate'&&!x.penal&&x.equipo===libre.e){add(libre.t-30,x.t+30,libre.tipo,2.5,libre.t);libre=null}
   switch(x.tipo){case 'gol':if(ty.has('goles'))add(x.t-120,x.t+50,'goles',6,x.t);break;case 'penal':pen=x.t;break;
    case 'remate':if(x.penal&&pen!=null){if(ty.has('penales'))add(pen-10,x.t+40,'penales',4,x.t);pen=null}else if(x.xg>=.25&&ty.has('peligro'))add(x.t-80,x.t+25,'peligro',5+x.xg,x.t);break;
    case 'palo':if(ty.has('peligro'))add(x.t-80,x.t+30,'peligro',5.4,x.t);break;case 'atajada':if(!x.penal&&ty.has('atajadas'))add(x.t-60,x.t+25,'atajadas',x.p!=null&&x.p<.85?5.2:.8,x.t);break;
    case 'tiro_libre':if(x.modo&&x.modo!=='pase'&&ty.has('tirosLibres'))libre={e:x.equipo,t:x.t,tipo:'tirosLibres'};break;case 'corner':if(ty.has('corners'))libre={e:x.equipo,t:x.t,tipo:'corners'};break;
    case 'amarilla':case 'roja':if(ty.has('faltas'))add(x.t-60,x.t+40,'faltas',1.5,x.t);break;case 'lesion':case 'cambio':if(ty.has('cambios'))add(x.t-30,x.t+70,'cambios',1,x.t);break}});
  tramos=tramos.slice().sort((p,q)=>q.pri-p.pri||p.a-q.a).slice(0,12).sort((p,q)=>p.a-q.a);
  if(!tramos.length)tramos=[{a:t0,b:Math.min(tN,t0+300),tipo:'inicio',pri:0,t:t0}]}
 else{/* partido completo: los momentos de peligro a velocidad real y el resto rápido, para que entre en los minutos elegidos */
  ev.forEach(x=>{if(x.tipo==='gol')add(x.t-150,x.t+60,'goles',6,x.t);else if((x.tipo==='remate'&&x.xg>=.12)||x.tipo==='palo'||x.tipo==='penal'||x.tipo==='roja')add(x.t-80,x.t+30,'peligro',3,x.t)})}
 const est={o,cin,K,eqDe,dorsal,nombres,ev,tramos,ti:0,t:o.modo==='mejores'?tramos[0].a:t0,t0,tN,k:0,vel:1,ultEv:0,cartel:null,fin:false,titulo:o.modo==='mejores'?1.4:0,raf:0,last:0,slotN:new Map()};
 if(o.modo!=='mejores'){const dentro=tramos.reduce((s,x)=>s+(x.b-x.a),0),fuera=Math.max(1,tN-t0-dentro),T=o.min*60;let ve=1;if(dentro/10>T*.75)ve=(dentro/10)/(T*.75);
  est.vIn=ve;est.vOut=Math.max(1,(fuera/10)/Math.max(10,T-dentro/10/ve))}
 const div=document.createElement('div');div.className='zvisor';div.innerHTML=`<div class="zvtop"><span class="tm">${badge(o.h,26)}<b>${esc(corto2(o.h))}</b></span><span class="mk" id="zvMk">0 - 0</span><span class="tm r"><b>${esc(corto2(o.a))}</b>${badge(o.a,26)}</span><span class="mn" id="zvMin">0'</span></div>
 <canvas id="zvCv"></canvas><div class="zvbt"><button onclick="MCTorneos._z('vvel')" id="zvVel">×1</button><button onclick="MCTorneos._z('vsaltar')">Saltar al final ⏭</button></div><div class="zvfin" id="zvFin"></div>`;
 (document.getElementById('mcTor')||document.body).appendChild(div);VZ=Object.assign(est,{div,cv:div.querySelector('canvas')});
 VZ.raf=requestAnimationFrame(cuadroVisor)}
function cerrarVisor(silencio){if(!VZ)return;cancelAnimationFrame(VZ.raf);VZ.div.remove();const f=VZ.o.alFin;VZ=null;if(!silencio&&f)f()}
function frameEn(cin,t){/* índice del cuadro anterior a t (búsqueda binaria) */let lo=0,hi=cin.frames-1;while(lo<hi){const m=(lo+hi+1)>>1;if(cin.t[m]<=t)lo=m;else hi=m-1}return lo}
function cuadroVisor(ts){const S=VZ;if(!S)return;S.raf=requestAnimationFrame(cuadroVisor);if(!S.div.isConnected){cerrarVisor(true);return}
 const real=S.last?Math.min(.1,(ts-S.last)/1000):0;S.last=ts;
 if(!S.fin){
  if(S.o.modo==='mejores'){if(S.titulo>0){S.titulo-=real*S.vel}else{S.t+=real*10*S.vel;const tr=S.tramos[S.ti];if(S.t>=tr.b){S.ti++;if(S.ti>=S.tramos.length){S.t=S.tN;terminarVisor()}else{S.t=S.tramos[S.ti].a;S.titulo=1.2}}}}
  else{const dentro=S.tramos.some(x=>S.t>=x.a&&S.t<=x.b);S.t+=real*10*S.vel*(dentro?S.vIn:S.vOut);if(S.t>=S.tN){S.t=S.tN;terminarVisor()}}}
 /* eventos que ya pasaron: marcador, minuto, carteles y cambios */
 while(S.ultEv<S.ev.length&&S.ev[S.ultEv].t<=S.t){const e=S.ev[S.ultEv++];if(e.tipo==='gol')S.cartel={txt:'¡GOL! '+corto(e.jugador||''),d:2.5};else if(e.tipo==='roja')S.cartel={txt:'ROJA · '+corto(e.jugador||''),d:2};if(e.tipo==='cambio'&&e.sid!=null)S.slotN.set(e.sid,e.entra||e.jugador)}
 if(S.cartel){S.cartel.d-=real;if(S.cartel.d<=0)S.cartel=null}
 const ult=S.ev[S.ultEv-1];let g=[0,0];for(let i=0;i<S.ultEv;i++)if(S.ev[i].tipo==='gol'){g=S.ev[i].marcador||g}
 const mk=document.getElementById('zvMk'),mn=document.getElementById('zvMin');if(mk)mk.textContent=g[0]+' - '+g[1];if(mn&&ult)mn.textContent=(ult.anadido?`${ult.min}+${ult.anadido}`:ult.min)+"'";
 dibujar(S)}
function dibujar(S){const cv=S.cv,dpr=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth||600,H=cv.clientHeight||380;if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
 const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);const m=12,vert=H>W*1.1;/* celular vertical: la cancha se dibuja parada */
 const sc=vert?Math.min((W-2*m)/68,(H-2*m)/105):Math.min((W-2*m)/105,(H-2*m)/68),ox=vert?(W-68*sc)/2:(W-105*sc)/2,oy=vert?(H-105*sc)/2:(H-68*sc)/2;
 const P=(a,b)=>vert?[ox+(68-b)*sc,oy+a*sc]:[ox+a*sc,oy+b*sc];
 const rect=(a,b,w,h,fill)=>{const p=P(a,b),q=P(a+w,b+h),X0=Math.min(p[0],q[0]),Y0=Math.min(p[1],q[1]),ww=Math.abs(q[0]-p[0]),hh=Math.abs(q[1]-p[1]);if(fill)x.fillRect(X0,Y0,ww,hh);else x.strokeRect(X0,Y0,ww,hh)};
 x.fillStyle='#164f2a';x.fillRect(0,0,W,H);x.fillStyle='#1d6b33';rect(-3,-3,111,74,1);for(let i=0;i<10;i+=2){x.fillStyle='rgba(255,255,255,.05)';rect(i*10.5,0,10.5,68,1)}
 x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=1.4;rect(0,0,105,68);{const a=P(52.5,0),b=P(52.5,68);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();const c=P(52.5,34);x.beginPath();x.arc(c[0],c[1],9.15*sc,0,7);x.stroke()}
 rect(0,13.84,16.5,40.32);rect(88.5,13.84,16.5,40.32);rect(0,24.84,5.5,18.32);rect(99.5,24.84,5.5,18.32);x.fillStyle='rgba(255,255,255,.9)';rect(-1.2,30.34,1.2,7.32,1);rect(105,30.34,1.2,7.32,1);
 const C=S.cin,k=frameEn(C,S.t),k2=Math.min(C.frames-1,k+1),f=C.t[k2]>C.t[k]?Math.max(0,Math.min(1,(S.t-C.t[k])/(C.t[k2]-C.t[k]))):0,n=C.porCuadro,d=C.datos,A=k*n,B=k2*n;
 const L=(i)=>{const a=d[A+i],b=d[B+i];return a===-32768?null:b===-32768?a/10:(a+(b-a)*f)/10};
 const fin=C.arbitro||n,owner=d[A+3],rad=Math.max(8,1.25*sc);
 for(let j=0;5+j*2<fin;j++){const px=L(5+j*2),py=L(6+j*2);if(px==null)continue;const e=S.eqDe.get(j),gk=S.dorsal.get(j)===1&&!S.slotN.has(j);const kk=gk?S.K[2+(e||0)]:S.K[e||0];const q=P(px,py);
  x.beginPath();x.arc(q[0],q[1],rad,0,7);x.fillStyle=kk.c1;x.fill();x.lineWidth=2;x.strokeStyle=kk.c2||'#000';x.stroke();
  const num=S.dorsal.get(j);if(num&&rad>=6){x.fillStyle=kk.c2||'#000';x.font=`800 ${Math.round(rad*1.15)}px "Barlow Semi Condensed",Arial`;x.textAlign='center';x.textBaseline='middle';x.fillText(num,q[0],q[1]+.5)}
  if(j===owner){x.fillStyle='#fff';x.font=`700 ${Math.max(11,Math.round(rad*1.2))}px "Barlow Semi Condensed",Arial`;x.textAlign='center';x.textBaseline='bottom';x.fillText(corto(S.slotN.get(j)||S.nombres.get(j)||''),q[0],q[1]-rad-2)}}
 if(C.arbitro){const rx=L(fin),ry=L(fin+1);if(rx!=null){const q=P(rx,ry);x.beginPath();x.arc(q[0],q[1],Math.max(3.5,rad*.6),0,7);x.fillStyle='#ffd400';x.fill()}}
 const bx=L(0),by=L(1),bz=L(2)||0,qb=P(bx,by);x.beginPath();x.ellipse(qb[0]+bz*sc*.25,qb[1]+bz*sc*.25,Math.max(3,.55*sc),Math.max(2,.4*sc),0,0,7);x.fillStyle='rgba(0,0,0,.35)';x.fill();
 x.beginPath();x.arc(qb[0],qb[1]-bz*sc*.6,Math.max(3.5,.6*sc+bz*.15*sc),0,7);x.fillStyle='#fff';x.fill();x.strokeStyle='#111';x.lineWidth=1;x.stroke();
 const cartel=S.titulo>0&&S.o.modo==='mejores'?(()=>{const tr=S.tramos[S.ti];if(!tr)return null;const e=S.ev.find(q=>q.t>=tr.t-1);const mi=e?(e.anadido?`${e.min}+${e.anadido}`:e.min)+"' · ":'';return mi+({goles:'GOL',penales:'PENAL',peligro:'JUGADA DE PELIGRO',atajadas:'ATAJADA',tirosLibres:'TIRO LIBRE',corners:'CÓRNER',faltas:'FALTA Y TARJETA',cambios:'CAMBIO',inicio:'INICIO'}[tr.tipo]||'')})():S.cartel&&S.cartel.txt;
 if(S.titulo>0&&S.o.modo==='mejores'){x.fillStyle='rgba(4,8,20,.72)';x.fillRect(0,0,W,H)}
 if(cartel){x.font='italic 900 '+Math.round(Math.min(44,W*.09))+'px "Barlow Semi Condensed",Arial';x.textAlign='center';x.textBaseline='middle';const tw=Math.min(W-10,x.measureText(cartel).width+40);x.fillStyle='rgba(4,8,20,.82)';x.fillRect(W/2-tw/2,H*.42-30,tw,60);x.fillStyle='#f3c84b';x.fillText(cartel,W/2,H*.42,W-20)}}
function terminarVisor(){const S=VZ;if(!S||S.fin)return;S.fin=true;S.ultEv=0;S.t=S.tN;while(S.ultEv<S.ev.length)S.ultEv++;
 const r=S.o.r,el=document.getElementById('zvFin');if(el)el.innerHTML=`<div><small>Final</small><b>${esc(corto2(S.o.h))} ${r.h} - ${r.a} ${esc(corto2(S.o.a))}</b><button onclick="MCTorneos._z('vcerrar')">${IC.lista}Ver resumen</button></div>`}

/* =================================================================================================
   ACCIONES
   ================================================================================================= */
function T0(){return MT.obtener(V().id)}
function jugarPrevia(){const T=T0(),z=Z(),P=z.previa;if(!T||!P)return;const v=Object.assign({},P.ver);guardarVer(v);
 if(!window.MCMotorV3)toast('El motor v3 no está disponible: se simula con el v2');
 const {h,a}=P,neutral=neutralDe(T,h,a),eh=equipoDe(T,h),ea=equipoDe(T,a),sem=semillaV3(T,h,a);
 z.cargando=true;const el=document.getElementById('mcTor');if(el){const w=document.createElement('div');w.className='zcarga';w.innerHTML='<div><i></i>Preparando el partido en la cancha…</div>';el.appendChild(w)}
 setTimeout(()=>{let r=null;try{r=window.MCMotorV3?correrV3(sem,eh,ea,neutral,v.modo!=='simular'):null}catch(e){console.warn('torneo v3',e)}
  const T2=T0();if(!T2)return;T2.pre=T2.pre||{};
  const d=r?detV3(r,eh,ea,sem,neutral):jugarV2(T2,h,a,neutral,'pre|'+T2.estado.jugadas+'|'+h+'|'+a);T2.pre[h+'|'+a]=d;MT.actualizar(T2);
  z.cargando=false;z.previa=null;const j=T2.estado.jugadas;z.res={j,h,a};z.rt='resumen';
  if(r&&v.modo!=='simular'){z.visor=1;ren();abrirVisor(T2,{r,h,a,modo:v.modo,min:v.min,tipos:v.tipos,alFin:()=>{z.visor=0;ren()}})}else ren()},40)}
function verCinta(){const T=T0(),z=Z(),R=z.res;const d=detDe(T,R.j,R.h,R.a);if(!d)return;
 if(d.m!=='v3'||!d.sem||!d.eq||!window.MCMotorV3){z.rt='coment';ren();toast('Este partido se simuló con el v2: no tiene cinta. Acá está el relato.');return}
 const el=document.getElementById('mcTor');if(el){const w=document.createElement('div');w.className='zcarga';w.innerHTML='<div><i></i>Armando las mejores jugadas…</div>';el.appendChild(w)}
 setTimeout(()=>{let r=null;try{r=correrV3(d.sem,d.eq[0],d.eq[1],d.n,true)}catch(e){}
  if(!r||r.h!==d.gh||r.a!==d.ga){z.rt='coment';ren();toast('No se pudo rearmar la cinta: acá está el relato.');return}
  z.visor=1;ren();abrirVisor(T,{r,h:R.h,a:R.a,modo:'mejores',tipos:leerVer().tipos,alFin:()=>{z.visor=0;ren()}})},40)}
function cerrarHojas(){const v=V();v.z.hoja=null;v.menu=null}
MT._z=function(act,i,val){const v=V(),z=v.z,T=T0();if(!T&&act!=='vcerrar')return;const R0=REG;const arg=i!=null&&R0[i]!==undefined?R0[i]:i;const sc=()=>{v.mantenerScroll=true};
 switch(act){
  case 'menu':v.menu=T.id;z.hoja=null;break;
  case 'cerrarHoja':z.hoja=null;v.menu=null;sc();break;
  case 'compartir':z.hoja='compartir';v.menu=T.id;break;
  case 'compTexto':cerrarHojas();compartir(T,'texto');break;
  case 'compImg':cerrarHojas();compartir(T,i);break;
  case 'exportar':cerrarHojas();bajar(nombreArch(T)+'-resultados.csv',new Blob([csv(T)],{type:'text/csv;charset=utf-8'}));toast('Resultados exportados (CSV)');break;
  case 'duplicar':{cerrarHojas();const N=MT.duplicar(T.id);if(N){v.id=N.id;v.z={};v.sub='partidos';toast('Torneo duplicado: «'+N.nombre+'»')}break}
  case 'archivar':cerrarHojas();T.archivado=true;MT.actualizar(T);v.vista='lista';toast('Torneo archivado');break;
  case 'eliminar':z.hoja='eliminar';v.menu=T.id;break;
  case 'eliminarSi':cerrarHojas();MT.borrar(T.id);v.vista='lista';toast('Torneo eliminado');break;
  case 'nombre':z.hoja='nombre';v.menu=T.id;setTimeout(()=>{const e=document.getElementById('zNom');if(e)e.focus()},50);break;
  case 'nombreOk':{const e=document.getElementById('zNom');MT.renombrar(T.id,e?e.value:T.nombre);cerrarHojas();break}
  case 'temporada':z.tmp=+T.temporada||2026;z.hoja='temporada';v.menu=T.id;break;
  case 'tmp':z.tmp=Math.max(2000,Math.min(2100,z.tmp+i));break;
  case 'temporadaOk':T.temporada=z.tmp;MT.actualizar(T);cerrarHojas();break;
  case 'reglas':z.rs=Object.assign({dificultad:'normal',realismo:'realista',balance:'real'},T.reglasSim||{},{arbitros:!!(T.reglas||{}).arbitros,fichajes:!!(T.reglas||{}).fichajes,mostrarGRL:(T.reglas||{}).mostrarGRL!==false});z.hoja='reglas';v.menu=T.id;break;
  case 'rs':z.rs[arg[0]]=arg[1];break;
  case 'reglasOk':{const rs=z.rs;T.reglasSim={dificultad:rs.dificultad,realismo:rs.realismo,balance:rs.balance};T.reglas=Object.assign({},T.reglas||{},{arbitros:rs.arbitros,fichajes:rs.fichajes,mostrarGRL:rs.mostrarGRL});MT.actualizar(T);cerrarHojas();toast('Reglas guardadas');break}
  case 'imagen':elegirImagen(T.id);return;
  case 'gestion':if(z.gestion){z.gestion=null}else z.gestion={lista:T.estado.equipos.slice(),q:'',rep:null};break;
  case 'gq':z.gestion.q=val;sc();ren();{const e=document.querySelector('#mcTor .zbus input');if(e){e.focus();e.setSelectionRange(val.length,val.length)}}return;
  case 'grep':z.gestion.rep=z.gestion.rep===i?null:i;sc();break;
  case 'gquitar':z.gestion.lista.splice(i,1);z.gestion.rep=null;sc();break;
  case 'gagregar':{const G=z.gestion;if(G.rep!=null)G.lista[G.rep]=arg;else G.lista.push(arg);G.rep=null;G.q='';sc();break}
  case 'gaplicar':{const G=z.gestion,emp=T.estado.jugadas>0||Object.keys(T.pre||{}).length;
   if(emp&&!confirm('El torneo se vuelve a armar desde la primera fecha y se pierden los resultados. ¿Seguir?'))return;
   try{const S=F().crear(T.estado.desc,G.lista,T.estado.semilla+'|r'+Date.now().toString(36));T.estado=S;T.det={};T.pre={};T.tarjetas=[];
    const nuevos=G.lista.filter(c=>!(T.planteles||{})[c]);if(nuevos.length&&T.planteles){const P=MT._plantelesDe?MT._plantelesDe(nuevos,!!(T.reglas||{}).plantillas):{};Object.assign(T.planteles,P)}
    Object.keys(T.eq||{}).forEach(c=>{if(!G.lista.includes(c))delete T.eq[c]});if(T.club&&!G.lista.includes(T.club))T.club=null;
    MT.actualizar(T);z.gestion=null;z.ji=null;toast('Equipos actualizados')}catch(e){toast(e.message)}break}
  case 'anterior':z.ant=!z.ant;sc();break;
  case 'ji':z.ji=Math.max(0,(z.ji||0)+i);sc();break;
  case 'simfecha':MT.jugarFecha(T.id);z.ji=null;z.ant=false;sc();break;
  case 'simtodo':MT.simularTodo(T.id);z.ji=null;break;
  case 'previa':if(z.previa&&i==null){z.previa=null;break}z.previa={h:arg.h,a:arg.a,ver:leerVer()};{const el=document.getElementById('mcTor');if(el)setTimeout(()=>el.scrollTop=0)}break;
  case 'pver':z.previa.ver.modo=arg;sc();break;
  case 'pmin':z.previa.ver.min=val;sc();break;
  case 'ptipo':{const L=z.previa.ver.tipos.filter(x=>x!==arg);if(val)L.push(arg);z.previa.ver.tipos=L.length?L:[arg];sc();break}
  case 'pjugar':jugarPrevia();return;
  case 'res':z.res={j:arg.j,h:arg.h,a:arg.a};z.rt='resumen';{const el=document.getElementById('mcTor');if(el)setTimeout(()=>el.scrollTop=0)}break;
  case 'rt':z.rt=arg;sc();break;
  case 'rnav':{const x=jornadas(T)[z.res.j];const L=x.ps;const k=L.findIndex(q=>q.h===z.res.h&&q.a===z.res.a)+i;if(L[k])z.res={j:z.res.j,h:L[k].h,a:L[k].a};break}
  case 'resver':verCinta();return;
  case 'ko':z.ko=!!i;sc();break;
  case 'ri':z.ri=i;sc();break;
  case 'cuadro':z.cuadro={modo:'completo',r:0};{const el=document.getElementById('mcTor');if(el)setTimeout(()=>el.scrollTop=0)}break;
  case 'cmodo':z.cuadro=val==='c'?{modo:'completo',r:0}:{modo:'ronda',r:+val};break;
  case 'cr':z.cuadro.r=Math.max(0,(z.cuadro.r||0)+i);break;
  case 'gi':{const tb=F().tablas(T.estado)[0];const n=tb?tb.grupos.length:1;z.gi=val!=null?val:((z.gi||0)+i+n)%n;sc();break}
  case 'ct':z.ct=i;z.cs=null;sc();break;
  case 'cs':z.cs=z.cs===i?null:i;sc();break;
  case 'eqq':z.eq=val;z.pag=1;sc();ren();{const e=document.querySelector('#mcTor .zbus input');if(e){e.focus();e.setSelectionRange(val.length,val.length)}}return;
  case 'pag':z.pag=(z.pag||1)+i;sc();break;
  case 'editar':{const c=arg;z.ed={club:c,draft:JSON.parse(JSON.stringify(cfgDe(T,c))),sub:null,sel:null,desde:z.previa?'previa':null};{const el=document.getElementById('mcTor');if(el)setTimeout(()=>el.scrollTop=0)}break}
  case 'esub':z.ed.sub=i||null;z.ed.sel=null;break;
  case 'eslot':{const E=z.ed;if(E.sel==null)E.sel=i;else if(E.sel===i)E.sel=null;else{const x=E.draft.xi;[x[E.sel],x[i]]=[x[i],x[E.sel]];E.sel=null}sc();break}
  case 'ebanco':{const E=z.ed;if(E.sel==null){toast('Primero tocá el titular que sale');break}const sale=E.draft.xi[E.sel];E.draft.xi[E.sel]=arg;ROLES.forEach(([k])=>{if(E.draft[k]===sale)E.draft[k]=''});E.sel=null;sc();break}
  case 'eform':{const E=z.ed;E.draft.form=arg;E.draft.xi=ordenarXI(plantel(T,E.club),E.draft.xi,arg);sc();break}
  case 'eset':z.ed.draft[arg[0]]=arg[1]!=null?arg[1]:val;sc();break;
  case 'efichar':{if(!val)return;try{MT.fichar(T.id,arg,z.ed.club,val);toast(arg+' pasó a '+val);const T2=T0();z.ed.draft=Object.assign(z.ed.draft,{xi:cfgDe(Object.assign({},T2,{eq:Object.assign({},T2.eq,{[z.ed.club]:z.ed.draft})}),z.ed.club).xi})}catch(e){toast(e.message)}sc();break}
  case 'eguardar':{const E=z.ed;T.eq=T.eq||{};T.eq[E.club]=JSON.parse(JSON.stringify(E.draft));MT.actualizar(T);toast('Cambios guardados para '+E.club);z.ed=null;break}
  case 'vvel':if(VZ){VZ.vel=VZ.vel>=4?1:VZ.vel*2;const b=document.getElementById('zvVel');if(b)b.textContent='×'+VZ.vel}return;
  case 'vsaltar':if(VZ){terminarVisor()}return;
  case 'vcerrar':cerrarVisor(false);return;
 }
 ren()};
/* atrás dentro de la zona: cierra la sub-pantalla abierta (true) o deja que torneos.js vuelva a la lista (false) */
function atras(){const v=V(),z=v.z;if(VZ){cerrarVisor(false);return true}
 if(z.ed){if(z.ed.sub){z.ed.sub=null;z.ed.sel=null}else z.ed=null;return true}
 if(z.previa){z.previa=null;return true}if(z.res){z.res=null;return true}if(z.cuadro){z.cuadro=null;return true}if(z.gestion){z.gestion=null;return true}
 if(z.ko&&v.sub==='tabla'&&T0()&&T0().estado.desc.tipo!=='ko'){z.ko=false;return true}
 return false}
/* 12.18: el mismo visor de la cinta v3 para otras pantallas (ligas online): si no hay un torneo abierto, arma su propio
   contenedor (con el estilo de la zona) y lo saca al cerrar */
window.MCVisorV3={abrir(r,h,a,o){o=o||{};let host=document.getElementById('mcTor'),propio=false;
  if(!host){host=document.createElement('div');host.id='mcTor';host.className='zona visorsolo';document.body.appendChild(host);propio=true}
  abrirVisor(null,{r,h,a,modo:o.modo||'mejores',min:o.min||3,tipos:o.tipos,alFin:()=>{if(propio&&host.isConnected)host.remove();o.alFin&&o.alFin()}})},
 cerrar(){cerrarVisor(false)},estado:()=>VZ?{t:VZ.t,tN:VZ.tN,fin:VZ.fin,modo:VZ.o.modo,tramos:VZ.tramos.length}:null};
MT._zona={barra,ver,menu,atras,opciones,despues(){},_jornadas:jornadas,_cfgDe:cfgDe,_equipoDe:equipoDe,_detDe:detDe,_rondasKO:rondasKO,_textoTorneo:textoTorneo,_csv:csv,visor:()=>VZ?{t:VZ.t,tN:VZ.tN,fin:VZ.fin,modo:VZ.o.modo,tramos:VZ.tramos.length}:null};
})();
