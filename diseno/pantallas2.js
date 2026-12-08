/* MODO CARRERA · maqueta · segunda tanda de pantallas (usa los helpers de maqueta.html) */
const sh=(img,t,s,rt='',pos)=>`<div class="p sh">${ph(img,0,pos)}<div class="tt">${t}</div><div class="ts">${s}</div>${rt?`<div class="rt">${rt}</div>`:''}</div>`;
const kpi=(l,v,c='')=>`<div class="kpi"><small>${l}</small><b class="${c}">${v}</b></div>`;
const sub=(l,on)=>`<nav class="sub">${l.map(t=>`<a class="${t==on?'on':''}">${t}</a>`).join('')}</nav>`;
const SUBP=['Plantel','Equipo titular','Tácticas','Entrenamiento','Estadísticas'],SUBF=['Mercado','Negociaciones','Lista de deseos','Ventas','Historial'],SUBO=['Finanzas','Noticias','Infraestructura','Ajustes'],SUBT=['Resumen','Tabla','Resultados','Calendario','Estadísticas','Copas','Mundo'];
const band=`<div class="band"><b>River Plate</b><i class="x"></i><b>Boca Juniors</b></div>`;
const ptabs=on=>`<div class="ptabs">${['PREVIA','ALINEACIONES'].map(t=>`<a class="${t==on?'on':''}">${t}</a>`).join('')}</div>`;
const rb=`<div class="rb"><a><span>${I('shirt')}</span>Camiseta</a><a><span>${I('stad')}</span>Estadio</a><a class="go"><span>${I('whis')}</span>¡A jugar!</a><a><span>${I('board')}</span>Plan de juego</a><a><span>${I('gear')}</span>Ajustes</a></div>`;
const helpP=V?'':`<footer class="help"><span>${I('back')}Volver</span><span class="ver">MODO CARRERA 13</span></footer>`;
const figL=()=>fig('l','#D0142C','#D0142C',0,'Ríos'),figR=()=>fig('r','#1E4FA3','#F2C230',0,'Méndez');

/* 6 · ALINEACIONES */
const L1=[['POR','Ledesma',84],['LD','Paz',79],['DFC','Funes',80],['DFC','Rojas',81],['LI','Sosa',78],['MC','Vera',82],['MCD','Luna',83],['MC','Castro',80],['ED','Molina',81],['DC','Ríos',85],['EI','Acosta',82]];
const L2=[['POR','Méndez',83],['LD','Arce',77],['DFC','Quiroga',80],['DFC','Ibáñez',79],['LI','Coria',78],['MC','Salas',81],['MCD','Ojeda',80],['MC','Bustos',79],['ED','Leiva',80],['DC','Farías',84],['EI','Toledo',81]];
const pc=p=>p=='POR'?'#F0A03C':/^(LD|LI|DFC)$/.test(p)?'#4DA3FF':/^M/.test(p)?'#3ECF6E':'#E5484D';
const lin=(cr,nm,rol,l)=>`<div class="p lu"><div class="luh"><img src="${E(cr)}"><div><b>${nm}</b><small>${rol} · 4-3-3</small></div></div>${l.map(p=>`<div class="lur"><i style="background:${pc(p[0])}"></i><em>${p[0]}</em><span>${p[1]}</span><b>${p[2]}</b></div>`).join('')}</div>`;
S.alineaciones=()=>band+ptabs('ALINEACIONES')+`<main><div class="pv al">${V?'':figL()}<div class="lus">${lin('river-plate','River Plate','Local',L1)}${lin('boca-juniors','Boca Juniors','Visitante',L2)}</div>${V?'':figR()}</div>${rb}</main>`+helpP;

/* 7 · TÁCTICAS */
const sld=(l,v)=>`<div class="sl"><span>${l}</span><i><u style="--v:${v}%"></u></i><b>${v}</b></div>`;
S.tacticas=()=>topCarrera+tabs(TC,'PLANTEL')+sub(SUBP,'Tácticas')+`<main><div class="pl"><div class="plL">
 <div class="p pbar"><div class="sel">4-3-3 Equilibrado ${I('chev')}</div><div class="sg" style="margin-left:auto"><a class="on">Con balón</a><a>Sin balón</a></div></div>
 <div class="pitch"><div class="grass"><i class="mid"></i><i class="cir"></i><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i></div><div class="cards">${XI.map(p=>card([p[0],p[1],p[2],0,0,0,p[6]],`left:${p[3]}%;top:${p[4]}%`)).join('')}</div></div>
</div>
<div class="p tac">${sh('tacticas','Plan de juego','4-3-3 · Equilibrado')}
 <div class="car"><a>${I('back')}</a><div><b>Equilibrado</b><small>Ordenado, alterna ataques y defensa según el partido.</small></div><a style="transform:scaleX(-1)">${I('back')}</a></div>
 <div class="blk"><div class="kick">Mentalidad</div><div class="sg"><a>Defensiva</a><a class="on">Equilibrada</a><a>Ofensiva</a></div></div>
 <div class="blk"><div class="kick">Ajustes tácticos</div>${sld('Presión',60)}${sld('Anchura',50)}${sld('Línea defensiva',55)}${sld('Ritmo',65)}</div>
 <div class="blk"><div class="kick">Instrucciones</div><div class="chips"><span class="on">Salir jugando</span><span class="on">Laterales suben</span><span>Juego directo</span><span>Pressing tras pérdida</span><span>Perder tiempo</span></div></div>
 <div class="acts2" style="grid-template-columns:1fr 1fr"><a class="btn">Restablecer</a><a class="btn y">Guardar táctica</a></div></div>
</div></main>`+help+bnav(NC,'Plantel');

/* 8 · FICHAJES · MERCADO */
const MK=[['T. Acosta','Vélez Sarsfield','velez-sarsfield','EI',21,82,88,'$6,5M',1],['L. Benítez','Talleres','talleres','MC',24,80,83,'$4,2M'],['J. Cardozo','Lanús','lanus','DFC',19,76,86,'$2,8M',1],['M. Duarte','Racing Club','racing-club','DC',27,83,83,'$9,0M'],['F. Giménez','Independiente','independiente','LD',23,78,82,'$3,1M'],['A. Maidana','Huracán','huracan','POR',25,79,81,'$2,4M'],['N. Pereyra','San Lorenzo','san-lorenzo','MCD',22,77,84,'$3,6M']];
S.fichajes=()=>topCarrera+tabs(TC,'FICHAJES')+sub(SUBF,'Mercado')+`<main>
${sh('fichajes','Mercado de fichajes','El mercado cierra en 6 días.',kpi('PRESUPUESTO','$154M')+kpi('SALARIOS LIBRES','$12,4M'))}
<div class="frow"><div class="fld" style="flex:2.2">${I('user')}Buscar jugador…</div><div class="fld">Todas las posiciones ${I('chev')}</div><div class="fld">Todas las ligas ${I('chev')}</div><div class="fld">Edad ${I('chev')}</div><a class="btn" style="height:38px">${I('gear')}Filtros</a></div>
<div class="p mk fill"><div class="lh"><span></span><span></span><span>Jugador</span><span>Club</span><span>Pos.</span><span>Edad</span><span>GRL</span><span>Pot.</span><span style="text-align:right">Valor</span><span></span></div>
${MK.map(m=>V?`<div class="lr"><i class="th"></i><div>${m[0]}<small>${m[3]} · ${m[4]} años · ${m[1]}</small></div><span class="ovb">${m[5]}</span><span class="val">${m[7]}</span></div>`
 :`<div class="lr"><svg class="i st ${m[8]?'on':''}" viewBox="0 0 24 24"><path d="M12 3l2.700 5.700 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.800z"/></svg><i class="th"></i><span>${m[0]}</span><span style="display:flex;align-items:center;gap:8px;color:#C3CAC6;font-weight:600"><img src="${E(m[2])}">${m[1]}</span><span style="color:var(--y)">${m[3]}</span><span>${m[4]}</span><span class="ovb">${m[5]}</span><span class="ovb p">${m[6]}</span><span class="val">${m[7]}</span><a class="btn y">Fichar</a></div>`).join('')}</div>
</main>`+help+bnav(NC,'Fichajes');

/* 9 · NEGOCIACIÓN */
const opt=(h,p,c)=>`<div class="opt"><div class="tx"><h5>${h}</h5>${p?`<p>${p}</p>`:''}</div>${c}</div>`;
const stp=v=>`<div class="stp"><a>−</a><b>${v}</b><a>+</a></div>`;
S.negociacion=()=>topCarrera+tabs(TC,'FICHAJES')+sub(SUBF,'Negociaciones')+`<main><div class="g2c ng2">
<div class="p fi"><div class="hero"><div class="ph" style="background-image:url(../assets/ui/jugador-busto.webp)"></div><div class="kick">EI · ED · 21 años</div><h2>T. Acosta</h2><div class="meta"><i class="flag"></i>Argentina<img src="${E('velez-sarsfield')}">Vélez Sarsfield</div><div class="dia"><b>82</b></div></div>
 <div class="st3"><div><small>VALOR</small><b>$6,5M</b></div><div><small>SALARIO ACTUAL</small><b>$0,4M / año</b></div><div><small>CONTRATO</small><b>Jun 2028</b></div></div>
 <div class="blk hx" style="padding-top:14px"><div class="kick">Interés del jugador en venir</div><div class="rowm"><div class="mt"><u style="--v:82%"></u></div><b class="g">Alto</b></div></div>
 <div class="blk hx"><div class="kick">También lo quieren</div><div class="crs"><img src="${E('racing-club')}"><img src="${E('talleres')}"><span style="font:600 12.5px 'BSC';color:#C3CAC6">Racing ofreció $6,0M</span></div></div>
 <div class="blk hx"><div class="kick">Informe del ojeador</div><p style="font:500 13px/1.4 'BSC';color:#D5DAD6">Extremo rápido y desequilibrante. Puede ser titular desde el primer día y tiene margen para crecer.</p></div>
 <div class="blk hx"><div class="kick">Historial</div><div class="br" style="padding:6px 0"><span>Ayer · Ofreciste $5,0M</span><b class="rd">Rechazada</b></div><div class="br" style="padding:6px 0"><span>Hace 3 días · Lo agregaste a seguimiento</span><b></b></div></div></div>
<div class="p" style="display:flex;flex-direction:column"><div class="hd">Tu oferta</div>
 ${opt('Tipo de operación','',`<div class="sg"><a class="on">Compra</a><a>Préstamo</a></div>`)}
 ${opt('Monto','Vélez pide $6,5M.',stp('$6,0M'))}${opt('Bono por objetivos','Se paga si juega 20 partidos.',stp('$0,5M'))}
 ${opt('Contrato','',stp('4 años'))}${opt('Salario anual','Pide al menos $0,5M.',stp('$0,6M'))}
 <div class="blk" style="padding-top:12px"><div class="kick">Probabilidad de que acepten</div><div class="rowm" style="margin-bottom:8px"><span>El club</span><div class="mt"><u style="--v:64%;--c:#F0A03C"></u></div><b class="o">64 %</b></div><div class="rowm"><span>El jugador</span><div class="mt"><u style="--v:82%"></u></div><b class="g">82 %</b></div></div>
 <div class="sum" style="margin-top:12px"><div>Pagás ahora<b>$6,0M</b></div><div>Te queda<b>$148M</b></div><div>Salarios libres<b>$11,8M</b></div></div>
 <div class="acts2" style="padding-top:8px"><a class="btn">Cancelar</a><a class="btn y">Enviar oferta</a></div></div>
</div></main>`+help+bnav(NC,'Fichajes');

/* 10 · OFICINA · FINANZAS */
const br=(a,b,c='')=>`<div class="br ${c}"><span>${a}</span><b class="${b[0]=='+'?'g':b[0]=='−'?'rd':''}">${b}</b></div>`;
const bar=(a,b,v)=>`<div><span>${a}<b>${b}</b></span><div class="mt"><u style="--v:${v}%;--c:var(--y)"></u></div></div>`;
S.finanzas=()=>topCarrera+tabs(TC,'OFICINA')+sub(SUBO,'Finanzas')+`<main>
${sh('finanzas','Directiva y finanzas','Objetivo de la temporada: clasificar a la copa.',kpi('CAJA','$154M')+kpi('SALARIOS / AÑO','$88,6M')+kpi('CONFIANZA','82 %','g'))}
<div class="g3c">
 <div class="p"><div class="hd">Balance del mes</div>${br('Entradas','+$4,2M')}${br('Sponsors','+$6,0M')}${br('Premios','+$1,5M')}${br('Ventas de jugadores','+$3,0M')}${br('Salarios','−$7,4M')}${br('Fichajes','−$6,5M')}${br('Resultado','+$0,8M','tot')}</div>
 <div class="p hx"><div class="hd">Salarios por línea</div><div class="bars">${bar('Arqueros','$7,2M',23)}${bar('Defensores','$24,1M',76)}${bar('Mediocampistas','$31,5M',100)}${bar('Delanteros','$25,8M',82)}</div></div>
 <div class="p hx"><div class="hd">Objetivos de la directiva</div><div class="ob ok"><i>✓</i><div>Mantener el balance positivo<small>Cumplido</small></div></div><div class="ob go"><i></i><div>Clasificar a la copa internacional<small>En camino · vas 2.º</small></div></div><div class="ob go"><i></i><div>Promover 2 juveniles<small>1 de 2</small></div></div><div class="ob"><i></i><div>Llegar a cuartos de la Copa<small>Pendiente · jugás octavos</small></div></div></div>
</div>
<div class="c3 two"><div class="p tile">${ph('estadio-exterior')}<div><div class="tt">Estadio</div><div class="ts">Nivel 2 · más lugares y más ingresos</div></div><a class="btn">Mejorar · $8M</a></div><div class="p tile">${ph('academia')}<div><div class="tt">Academia</div><div class="ts">Nivel 3 · mejores juveniles</div></div><a class="btn">Mejorar · $5M</a></div></div>
</main>`+help+bnav(NC,'Oficina');

/* 11 · TEMPORADA · TABLA */
const TB=[['boca-juniors','Boca Juniors',3,1,0,7,2,'GGEG'],['river-plate','River Plate',3,0,1,8,3,'GPGG',1],['racing-club','Racing Club',2,2,0,6,3,'EGEG'],['velez-sarsfield','Vélez Sarsfield',2,1,1,5,4,'GEPG'],['talleres','Talleres',2,1,1,4,3,'PGEG'],['lanus','Lanús',2,0,2,5,5,'GPGP'],['independiente','Independiente',2,0,2,4,5,'GGPP'],['huracan','Huracán',1,2,1,3,3,'EPEG'],['san-lorenzo','San Lorenzo',1,2,1,4,5,'EGPE'],['estudiantes-de-la-plata','Estudiantes',1,1,2,3,4,'PEGP'],['rosario-central','Rosario Central',1,1,2,2,4,'PGEP'],['belgrano','Belgrano',1,0,3,3,6,'PPGP'],['newells-old-boys',"Newell's",0,2,2,2,5,'EPEP']];
const zc=i=>i<3?'z1':i<6?'z2':i>10?'z3':'';
S.temporada=()=>topCarrera+tabs(TC,'TEMPORADA')+sub(V?SUBT.slice(0,5):SUBT,'Tabla')+`<main><div class="g2c tp">
<div class="p"><div class="hd" style="display:flex;justify-content:space-between;align-items:baseline">Liga Profesional<small style="font:700 11px 'BSC';color:var(--mut);letter-spacing:.1em">FECHA 4 DE 27</small></div>
 <table class="tb full"><tr><th></th><th>CLUB</th><th>PJ</th>${V?'':'<th>G</th><th>E</th><th>P</th><th>GF</th><th>GC</th>'}<th>DG</th><th>PTS</th>${V?'':'<th>FORMA</th>'}</tr>
 ${TB.map((t,i)=>{const dg=t[5]-t[6];return `<tr class="${t[8]?'yo':''}"><td class="${zc(i)}">${i+1}</td><td><img src="${E(t[0])}">${t[1]}</td><td>4</td>${V?'':`<td>${t[2]}</td><td>${t[3]}</td><td>${t[4]}</td><td>${t[5]}</td><td>${t[6]}</td>`}<td>${dg>0?'+':''}${dg}</td><td class="pts">${t[2]*3+t[3]}</td>${V?'':`<td><span class="fm">${[...t[7]].map(c=>`<i class="${c}"></i>`).join('')}</span></td>`}</tr>`}).join('')}</table>
 <div class="leg"><span><i style="background:var(--ok)"></i>Copa internacional</span><span><i style="background:#4DA3FF"></i>Copa continental</span><span><i style="background:var(--red)"></i>Descenso</span></div></div>
<div class="col hx"><div class="p tile npx">${ph('calendario')}<div class="tt" style="font-size:22px">Próximo partido</div><div class="vs"><img src="${E('river-plate')}"><span>VS</span><img src="${E('boca-juniors')}"></div><div class="ts" style="margin-top:8px">Fecha 5 · Dom 23 de agosto · 21:00</div></div>
 <div class="p gl fill"><div class="hd">Goleadores</div>${[['Ríos','river-plate',5],['Farías','boca-juniors',4],['M. Duarte','racing-club',4],['T. Acosta','velez-sarsfield',3]].map(g=>`<div class="lr"><i class="th"></i><span>${g[0]}</span><img src="${E(g[1])}"><b>${g[2]}</b></div>`).join('')}</div></div>
</div></main>`+help+bnav(NC,'Temporada');

/* 12 · COPAS */
const bm=(a,b,sa,sb,yo,nota)=>`<div class="bm ${yo?'yo':''}"><div class="${sa>sb||sa==='w'?'w':''}">${a[0]?`<img src="${E(a[0])}">`:''}${a[1]}<b>${sa==='w'||sa===''?'':sa}</b></div><div class="${sb>sa?'w':''}">${b[0]?`<img src="${E(b[0])}">`:''}${b[1]}<b>${sb===''?'':sb}</b></div>${nota?`<small>${nota}</small>`:''}</div>`;
const R=['river-plate','River Plate'],B=['boca-juniors','Boca Juniors'],H=['huracan','Huracán'],RA=['racing-club','Racing Club'],PD=['','Por definir'];
const oct=bm(R,['belgrano','Belgrano'],2,0,1)+bm(H,['lanus','Lanús'],'w','',0,'1-1 · 4-3 en penales')+bm(B,['tigre','Tigre'],3,1)+bm(['talleres','Talleres'],RA,0,1);
const cua=bm(R,H,'','',1,'Mié 26 de agosto · 21:30')+bm(B,RA,'','',0,'Jue 27 de agosto · 19:00');
S.copas=()=>topCarrera+tabs(TC,'TEMPORADA')+sub(V?['Tabla','Resultados','Calendario','Copas','Mundo']:SUBT,'Copas')+`<main><div class="g2c cp">
<div class="col ctr"><div class="p tile ct on">${ph('torneo',0,'right 30%')}<div class="tt">Copa Argentina</div><div class="ts">Cuartos de final</div></div><div class="p tile ct">${ph('victoria')}<div class="tt">Copa continental</div><div class="ts">Grupos · Fecha 2</div></div><div class="p tile ct hx">${ph('selecciones')}<div class="tt">Selecciones</div><div class="ts">Eliminatorias · Fecha 7</div></div></div>
<div class="p" style="display:flex;flex-direction:column"><div class="hd" style="padding-bottom:16px">Copa Argentina · Cuadro</div>
 ${V?`<div class="rnd"><div class="kick">Cuartos de final</div>${cua}<div class="kick">Octavos de final</div>${oct}</div>`
 :`<div class="bk"><div class="bc"><small>OCTAVOS</small>${oct}</div><div class="bc"><small>CUARTOS</small>${cua}</div><div class="bc"><small>SEMIFINAL</small>${bm(PD,PD,'','')}</div><div class="bc bfin"><small>FINAL</small>${I('cup')}<b>12 DE OCTUBRE</b></div></div>`}</div>
</div></main>`+help+bnav(NC,'Temporada');

/* 13 · JUGAR */
const LG=[['argentina','Argentina'],['espana','España'],['inglaterra','Inglaterra'],['italia','Italia'],['alemania','Alemania'],['francia','Francia'],['brasil','Brasil'],['portugal','Portugal'],['paises-bajos','Países Bajos'],['mexico','México'],['uruguay','Uruguay'],['estados-unidos','Estados Unidos'],['colombia','Colombia'],['chile','Chile']];
S.jugar=()=>topInicio+tabs(TI,'JUGAR')+`<main>
<div class="j1"><div class="p tile">${ph('modo-carrera')}<div class="tt">Modo carrera</div><div class="stat" style="margin-top:8px"><img src="${E('river-plate')}">River Plate · Fecha 4</div><div class="row" style="margin-top:auto"><a class="btn y">Continuar</a><a class="btn">Nueva partida</a></div></div>
 <div class="p tile">${ph('torneo',0,'right 30%')}<div class="tt">Torneo</div><div class="ts">Armá tu torneo: clubes, formato y reglas.</div><div class="stat" style="margin-top:auto">Copa de Verano · Semifinal</div></div></div>
<div class="lbl"><span>Ligas</span><a>Ver todas ›</a></div>
<div class="lgs">${(V?LG.slice(0,9):LG).map(l=>`<div class="p lg"><img src="../assets/ligas/top-${l[0]}.webp"><div><b>${l[1]}</b><small>Primera división</small></div></div>`).join('')}</div>
<div class="p tile strip">${ph('titulos',0,'right 34%')}${I('cup')}<div class="tt">Mis títulos</div><div class="ts">3 títulos · vitrina de carrera y online</div><span class="go">${I('back').replace('class="i"','class="i" style="transform:scaleX(-1)"')}</span></div>
</main>`+help+bnav(NI,'Jugar');

/* 14 · NUEVA CARRERA */
const CK=['river-plate|River Plate','boca-juniors|Boca Juniors','racing-club|Racing Club','independiente|Independiente','san-lorenzo|San Lorenzo','velez-sarsfield|Vélez Sarsfield','estudiantes-de-la-plata|Estudiantes','talleres|Talleres','lanus|Lanús','huracan|Huracán','rosario-central|Rosario Central','newells-old-boys|Newell\'s','belgrano|Belgrano','argentinos-juniors|Argentinos','banfield|Banfield','tigre|Tigre','platense|Platense','union|Unión'].map(x=>x.split('|'));
S.nuevacarrera=()=>topInicio+`<main>
${sh('modo-carrera','Nueva carrera','Elegí tu equipo.')}
<div class="frow"><div class="fld" style="flex:2">${I('user')}Buscar equipo…</div><div class="fld">Sudamérica ${I('chev')}</div><div class="fld">Argentina · Liga Profesional ${I('chev')}</div></div>
<div class="g2c nc2"><div class="cks">${(V?CK.slice(0,12):CK).map((c,i)=>`<div class="p ck ${i==0?'on':''}"><img src="${E(c[0])}"><b>${c[1]}</b></div>`).join('')}</div>
 <div class="p clb hx"><img src="${E('river-plate')}"><h2>River Plate</h2><small>Liga Profesional · Argentina</small><div class="kv"><div>Plantel<b>82 GRL</b></div><div>Presupuesto<b>$154M</b></div><div>Objetivo<b>Pelear el título</b></div><div>Dificultad<b class="stars">★★<i>★★★</i></b></div></div><a class="btn y">Empezar carrera</a></div></div>
<div class="selb"><img src="${E('river-plate')}"><div><b>River Plate</b><small>82 GRL · $154M</small></div><a class="btn y">Empezar</a></div>
</main>`+(V?'':`<footer class="help"><span>${I('back')}Volver</span><span class="ver">MODO CARRERA 13</span></footer>`);

/* 15 · TORNEOS */
const tc=(t,m,tag,cr,v,b)=>`<div class="p tc"><h4>${t}</h4><small>${m}</small><span class="tag">${tag}</span><div class="crs">${cr.map(c=>`<img src="${E(c)}">`).join('')}</div><div class="mt"><u style="--v:${v}%;--c:var(--y)"></u></div><small>${v} % jugado</small><a class="btn ${b?'y':''}">Continuar</a></div>`;
S.torneos=()=>topInicio+tabs(TI,'JUGAR')+`<main>
${sh('torneo','Torneos personalizados','Armá tu torneo con clubes de cualquier liga. No afecta tu carrera.',`<a class="btn y" style="height:42px;font-size:15px">+ Crear torneo</a>`,'right 30%')}
<div class="lbl"><span>Mis torneos</span></div>
<div class="tcs">${tc('Copa de Verano','8 equipos · Eliminación directa','SEMIFINAL',['river-plate','boca-juniors','racing-club','independiente'],75,1)}${tc('Liga de amigos','10 equipos · Todos contra todos','FECHA 6 DE 18',['velez-sarsfield','talleres','lanus','huracan'],33)}<div class="p tc new"><b>+</b><span>Nuevo torneo</span></div></div>
<div class="lbl hx"><span>Formatos rápidos</span></div>
<div class="fq">${[['cup','Copa','Eliminación directa'],['team','Liga','Todos contra todos'],['board','Grupos + llaves','Como un Mundial'],['globe','Apertura y Clausura','Dos torneos y final']].map(f=>`<div class="p">${I(f[0])}<div>${f[1]}<small>${f[2]}</small></div></div>`).join('')}</div>
</main>`+help+bnav(NI,'Jugar');

/* 16 · CUENTA */
S.cuenta=()=>topInicio+tabs(TI,'ONLINE')+`<main><div class="g2c cu">
<div class="p cuh">${ph('cuenta')}<div class="tt">Jugá online</div><ul><li>Guardá tu progreso en la nube</li><li>Ligas y torneos con amigos</li><li>Tus títulos en todos tus dispositivos</li></ul></div>
<div class="p fm2"><div class="sg"><a class="on">Iniciar sesión</a><a>Crear cuenta</a></div><div class="fld">${I('mail')}Correo electrónico</div><div class="fld">${I('gear')}Contraseña</div>
 <div class="rw2"><span><i class="ckb">✓</i>Recordarme</span><a>¿Olvidaste tu contraseña?</a></div><a class="btn y">Iniciar sesión</a><div class="or">o continuá con</div>
 <div class="soc"><a class="btn">Google<em>PRÓXIMAMENTE</em></a><a class="btn">Apple<em>PRÓXIMAMENTE</em></a></div></div>
</div></main>`+help+bnav(NI,'Online');

/* 17 · FEDERACIÓN */
const TF=['INICIO','SELECCIÓN','LIGAS','PROYECTOS','HISTORIAL'],NF=[['Inicio','home'],['Selección','shirt'],['Ligas','cup'],['Proyectos','board'],['Historial','cal']];
S.federacion=()=>topInicio+tabs(TF,'LIGAS')+sub(['Pirámide','Niveles 1 y 2','Formato','Calendario','Clubes'],'Niveles 1 y 2')+`<main>
${sh('federacion','Ascensos y descensos','Entre Liga Profesional y Primera Nacional · rige desde 2027/28',kpi('SUBEN','3','g')+kpi('BAJAN','4','rd'),'right 80%')}
<div class="g2c fe"><div class="p">
 ${opt('Liga cerrada','Sin ascensos ni descensos entre estos niveles.','<i class="tg"></i>')}${opt('Ascensos directos','',stp('2'))}${opt('Descensos','',stp('4'))}
 ${opt('Cómo se decide quién baja','',`<div class="sg"><a class="on">Por la tabla</a><a>Por promedios</a></div>`)}
 ${opt('Reducido por un ascenso','Los que siguen a los ascensos directos juegan una llave.',`<div class="sg"><a>No</a><a>2</a><a>4</a><a>6</a><a class="on">8</a></div>`)}
 ${opt('Final entre los ganadores de zona','El ganador sube; el resto sale de las tablas.','<i class="tg on"></i>')}${opt('Promoción','El último que se salva juega contra el mejor de abajo.','<i class="tg"></i>')}</div>
<div class="col"><div class="p"><div class="hd">Resumen</div><div class="br"><span>Suben</span><b>2 directos + 1 reducido = 3</b></div><div class="br" style="margin-bottom:8px"><span>Bajan</span><b>4</b></div><div class="warn">El nivel 1 pasa de 28 a 27 equipos en 2027/28.</div></div>
 <div class="p fill" style="display:flex;flex-direction:column"><div class="hd">Pirámide</div><div class="pyr"><div><em>NIVEL 1</em><span>Liga Profesional<small>2 zonas de 14</small></span><b>28</b></div><p><span class="g">▲ 3</span><span class="rd">▼ 4</span></p><div><em>NIVEL 2</em><span>Primera Nacional<small>2 zonas de 18</small></span><b>36</b></div><p><span class="g">▲ 2</span><span class="rd">▼ 2</span></p><div><em>NIVEL 3</em><span>Federal A<small>4 zonas</small></span><b>34</b></div></div>
 <div class="acts2" style="grid-template-columns:1fr 1.4fr;padding:2px 16px 12px"><a class="btn" style="height:36px">Deshacer</a><a class="btn y" style="height:36px">Guardar cambios</a></div></div></div>
</div></main>`+help+bnav(NF,'Ligas');

/* 18 · MENÚ DEL PARTIDO */
S.menu=()=>S.previa()+`<div class="dim"></div><div class="p mod"><h3>¿Cómo querés ver el partido?</h3>
<div class="mo on"><i></i><div><h5>Partido completo</h5><p>Se ve en vivo, de principio a fin.</p></div><div class="ex"><div class="sl"><span>Duración</span><i><u style="--v:20%"></u></i><b>5 min</b></div></div></div>
<div class="mo"><i></i><div><h5>Mejores jugadas</h5><p>Se simula entero y ves solo lo que marcás.</p></div><div class="ex cks2"><span><i class="on">✓</i>Goles</span><span><i class="on">✓</i>Ocasiones</span><span><i></i>Tarjetas</span><span><i></i>Lesiones</span></div></div>
<div class="mo"><i></i><div><h5>Simular partido</h5><p>Directo al resultado, con todas las estadísticas.</p></div></div>
<div class="acts2"><a class="btn">Cancelar</a><a class="btn y">Jugar</a></div></div>`;

/* 19 · FINAL DEL PARTIDO */
const stt=(l,a,b,v)=>`<div class="stt"><span>${a}</span><div><small>${l}</small><i><u style="--v:${v}%"></u></i></div><span>${b}</span></div>`;
S.final=()=>`<main><div class="fin"><div class="kick">Final del partido · Liga Profesional · Fecha 5</div><h1>Victoria</h1>
<div class="sco"><img src="${E('river-plate')}"><b>2 - 0</b><img src="${E('boca-juniors')}"></div><div class="gls">Ríos 23′ y 67′</div>
<div class="f3"><div class="p"><div class="hd">Estadísticas</div>${stt('POSESIÓN','56 %','44 %',56)}${stt('TIROS',14,8,64)}${stt('AL ARCO',6,2,75)}${stt('PASES','87 %','81 %',52)}${stt('FALTAS',9,13,41)}</div>
 <div class="p mvp"><div class="ph" style="background-image:url(../assets/ui/jugador-busto${V?'-m':''}.webp)"></div><div class="kick">Figura del partido</div><h4>Ríos</h4><p>2 goles · 4 tiros · 31 pases</p><div class="dia"><b>9.0</b></div></div>
 <div class="p chgp"><div class="hd">Lo que cambió</div><div class="chg"><div>Tabla<small>Pasaste a Boca</small></div><b class="g">2.º → 1.º</b></div><div class="chg"><div>Moral del plantel<small>Ganar un clásico suma</small></div><b class="g">▲ Muy alta</b></div><div class="chg"><div>Confianza de la directiva</div><b class="g">82 → 85 %</b></div><div class="chg"><div>Caja<small>Entradas y premio</small></div><b class="g">+$0,4M</b></div></div></div>
<div class="fbt"><a class="btn">Ver resumen</a><a class="btn y">Continuar</a></div></div></main>`;
