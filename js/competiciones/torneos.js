/* ===== MODO CARRERA · ETAPA 6 · TORNEOS PERSONALIZADOS =====
   El usuario arma un torneo con clubes de cualquier liga, elige formato (liga, liga con playoffs, grupos + eliminación,
   eliminación directa), cantidad de equipos, ida/vuelta y premios, y lo juega aparte de su carrera:
   - se guarda en localStorage 'mc_torneos_v1' (la carrera sigue en 'modo_carrera_41' y no se toca),
   - los partidos se simulan con el mismo simulador de resultados del juego (mcSimScore, según la fuerza de cada club);
     no se modifican jugadores, ni estadísticas, ni la economía de ninguna carrera,
   - el motor de las fases, cruces y desempates es el de js/competiciones/formatos.js.
   Se abre desde Inicio → "Torneos personalizados" (funciona aunque no haya ninguna carrera). */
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
function leer(){try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d&&Array.isArray(d.lista))return d}catch(e){}return{v:1,lista:[]}}
function guardar(d){try{localStorage.setItem(KEY,JSON.stringify(d));return true}catch(e){console.warn('torneos: no se pudo guardar',e);return false}}
const TIPOS=[['liga','Liga (todos contra todos)'],['liga-playoff','Liga con playoffs'],['grupos-ko','Grupos + eliminación directa'],['ko','Eliminación directa']];
/* ---- crear / jugar (API, también la usan las pruebas) ---- */
function descDe(o){const t=o.tipo;const ko={partidos:+o.koPartidos||1,final:+o.finalPartidos||1,alargue:o.alargue!==false,penales:true,neutralFinal:o.neutral!==false,sorteo:!!o.sorteo};
 if(t==='liga')return{tipo:t,ruedas:+o.ruedas||2,desempate:['pts','dg','gf','dir','sorteo']};
 if(t==='liga-playoff')return{tipo:t,ruedas:+o.ruedas||2,playoff:Object.assign({equipos:+o.playoff||4},ko),desempate:['pts','dg','gf','dir','sorteo']};
 if(t==='grupos-ko')return{tipo:t,ruedas:+o.ruedas||1,grupos:{cantidad:+o.grupos||2,clasifican:+o.clasifican||2},playoff:ko,desempate:['pts','dg','gf','dir','sorteo']};
 return{tipo:'ko',ko}}
function crear(o){const desc=descDe(o);const eq=(o.equipos||[]).slice();const err=F().validar(desc,eq.length);if(err.length)throw new Error(err.join(' '));
 const id='t'+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36);
 const S=F().crear(desc,eq,o.semilla!=null?o.semilla:id);
 const T={id,nombre:String(o.nombre||'Mi torneo').slice(0,60),creado:Date.now(),club:o.club&&eq.includes(o.club)?o.club:null,premios:(o.premios||[]).map(p=>String(p||'').slice(0,60)),estado:S};
 const d=leer();d.lista.unshift(T);guardar(d);return T}
function obtener(id){return leer().lista.find(t=>t.id===id)||null}
function actualizar(T){const d=leer();const i=d.lista.findIndex(t=>t.id===T.id);if(i>=0)d.lista[i]=T;else d.lista.unshift(T);guardar(d)}
function borrar(id){const d=leer();d.lista=d.lista.filter(t=>t.id!==id);guardar(d)}
function jugarFecha(id){const T=obtener(id);if(!T||T.estado.campeon)return T;F().avanzar(T.estado,{});actualizar(T);return T}
function simularTodo(id){const T=obtener(id);if(!T)return null;F().simularTodo(T.estado,{});actualizar(T);return T}
window.MCTorneos={KEY,listo,leer,crear,obtener,jugarFecha,simularTodo,borrar,descDe,abrir,cerrar};

/* ---- pantalla ---- */
const CSS=`#mcTor{position:fixed;inset:0;z-index:9000;background:#070b16;color:#e9eefb;overflow-y:auto;font:14px/1.4 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}
#mcTor .w{max-width:760px;margin:0 auto;padding:14px 16px 90px}#mcTor h1{font:900 20px/1.1 system-ui;letter-spacing:.02em;margin:4px 0 12px;text-transform:uppercase}
#mcTor h2{font:800 15px system-ui;margin:16px 0 8px;text-transform:uppercase;letter-spacing:.04em;color:#f3c64a}#mcTor .top{display:flex;align-items:center;gap:10px;justify-content:space-between}
#mcTor .card{background:#0f1730;border:1px solid #23305a;border-radius:12px;padding:12px;margin:8px 0}#mcTor label{display:block;font-size:12px;color:#9fb0d6;margin:8px 0 4px}
#mcTor input,#mcTor select{width:100%;box-sizing:border-box;background:#0a1124;color:#fff;border:1px solid #2b3a6a;border-radius:8px;padding:9px 10px;font-size:14px}
#mcTor .row{display:grid;grid-template-columns:1fr 1fr;gap:10px}#mcTor .btn{background:#f3c64a;color:#1a1300;border:0;border-radius:10px;padding:11px 14px;font-weight:800;cursor:pointer}
#mcTor .btn2{background:#1b2648;color:#e9eefb;border:1px solid #2f3f72;border-radius:10px;padding:9px 12px;font-weight:700;cursor:pointer}#mcTor .x{background:none;border:0;color:#9fb0d6;font-size:22px;cursor:pointer}
#mcTor .chips{display:flex;flex-wrap:wrap;gap:6px}#mcTor .chip{display:inline-flex;align-items:center;gap:5px;background:#16214a;border:1px solid #2b3a6a;border-radius:20px;padding:3px 8px 3px 4px;font-size:12px}
#mcTor .chip button{background:none;border:0;color:#ff8a8a;cursor:pointer;font-weight:800}#mcTor .res{max-height:220px;overflow:auto;margin-top:6px}#mcTor .res div{display:flex;align-items:center;gap:8px;padding:5px;border-bottom:1px solid #1b2648;cursor:pointer}
#mcTor .res small{color:#8a9bc4;margin-left:auto}#mcTor table{width:100%;border-collapse:collapse;font-size:13px}#mcTor th,#mcTor td{padding:5px 4px;border-bottom:1px solid #1b2648;text-align:center}#mcTor td.c{text-align:left;display:flex;align-items:center;gap:6px}
#mcTor tr.me td{background:rgba(243,198,74,.12)}#mcTor .fx{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid #1b2648;font-size:13px}
#mcTor .fx .h{display:flex;justify-content:flex-end;align-items:center;gap:6px;text-align:right}#mcTor .fx .a{display:flex;align-items:center;gap:6px}#mcTor .fx b{min-width:54px;text-align:center}
#mcTor .muted{color:#8a9bc4;font-size:12px}#mcTor .camp{text-align:center;padding:16px}#mcTor .camp b{display:block;font:900 22px system-ui;color:#f3c64a;margin-top:6px}
#mcTor .li{display:flex;align-items:center;justify-content:space-between;gap:8px}#mcTor .err{color:#ff8a8a;font-size:13px;margin-top:6px}`;
let V={vista:'lista',id:null,f:null,q:'',err:'',online:false};
function nuevoForm(){return{nombre:'Mi torneo',tipo:'liga',n:8,ruedas:2,playoff:4,grupos:2,clasifican:2,koPartidos:1,finalPartidos:1,alargue:true,neutral:true,sorteo:false,equipos:[],club:'',premios:['Trofeo de campeón','Medallas de subcampeón','']}}
function abrir(o){if(!document.getElementById('mcTorCss')){const s=document.createElement('style');s.id='mcTorCss';s.textContent=CSS;document.head.appendChild(s)}
 let el=document.getElementById('mcTor');if(!el){el=document.createElement('div');el.id='mcTor';document.body.appendChild(el)}V={vista:'lista',id:null,f:null,q:'',err:'',online:false};
 if(o&&o.online){V.vista='nuevo';V.f=nuevoForm();V.online=true;if(o.tipo)V.f.onlineTipo=o.tipo}
 /* 12.13: las divisiones de ascenso de todo el mundo se bajan por demanda; se cargan para poder elegir sus clubes */
 const DR=window.MC_DIVR;if(DR&&DR.pendientes&&DR.pendientes().length){V.cargando=true;listo().then(()=>{V.cargando=false;render()})}
 render()}
function listo(){const DR=window.MC_DIVR;return DR&&DR.cargarTodo?DR.cargarTodo().catch(e=>console.warn('torneos: ligas',e)):Promise.resolve()}
function cerrar(){const el=document.getElementById('mcTor');if(el)el.remove()}
function render(){const el=document.getElementById('mcTor');if(!el)return;el.innerHTML=`<div class="w">${V.vista==='lista'?lista():V.vista==='nuevo'?form():ver()}</div>`}
function lista(){const L=leer().lista;
 return `<div class="top"><h1>Torneos personalizados</h1><button class="x" onclick="MCTorneos.cerrar()" title="Cerrar">✕</button></div>
 <p class="muted">Armá tu torneo con clubes de cualquier liga y jugalo aparte: no afecta tu carrera.</p>
 <button class="btn" onclick="MCTorneos._nuevo()">+ CREAR TORNEO</button>
 ${L.length?L.map(t=>`<div class="card li"><div><b>${esc(t.nombre)}</b><div class="muted">${esc(F().describir(t.estado.desc))} · ${t.estado.equipos.length} equipos · ${t.estado.campeon?'Campeón: '+esc(t.estado.campeon):'En juego'}</div></div><div style="display:flex;gap:6px"><button class="btn2" onclick="MCTorneos._ver('${t.id}')">Abrir</button><button class="btn2" onclick="MCTorneos._borrar('${t.id}')" title="Borrar">🗑</button></div></div>`).join(''):'<div class="card muted">Todavía no armaste ningún torneo.</div>'}`}
function form(){const f=V.f;const t=f.tipo;const opt=(v,arr)=>arr.map(([k,l])=>`<option value="${k}"${String(v)===String(k)?' selected':''}>${esc(l)}</option>`).join('');
 const res=V.q.length>=2?buscar(V.q).slice(0,40):[];
 return `<div class="top"><h1>Nuevo torneo</h1><button class="x" onclick="MCTorneos._lista()">✕</button></div>
 <div class="card"><label>Nombre</label><input id="tNom" value="${esc(f.nombre)}" oninput="MCTorneos._set('nombre',this.value,1)">
 <label>Formato</label><select onchange="MCTorneos._set('tipo',this.value)">${opt(t,TIPOS)}</select>
 <div class="row"><div><label>Cantidad de equipos</label><input type="number" min="2" max="64" value="${f.n}" onchange="MCTorneos._set('n',Math.max(2,Math.min(64,+this.value||2)))"></div>
 ${t!=='ko'?`<div><label>${t==='grupos-ko'?'Partidos en los grupos':'Ruedas'}</label><select onchange="MCTorneos._set('ruedas',+this.value)">${opt(f.ruedas,[[1,'Una rueda (solo ida)'],[2,'Ida y vuelta']])}</select></div>`:'<div></div>'}</div>
 ${t==='liga-playoff'?`<label>Equipos que juegan el playoff</label><input type="number" min="2" max="${f.n}" value="${f.playoff}" onchange="MCTorneos._set('playoff',+this.value)">`:''}
 ${t==='grupos-ko'?`<div class="row"><div><label>Grupos</label><input type="number" min="1" max="16" value="${f.grupos}" onchange="MCTorneos._set('grupos',+this.value)"></div><div><label>Clasifican por grupo</label><input type="number" min="1" max="8" value="${f.clasifican}" onchange="MCTorneos._set('clasifican',+this.value)"></div></div>`:''}
 ${t!=='liga'?`<div class="row"><div><label>Cruces</label><select onchange="MCTorneos._set('koPartidos',+this.value)">${opt(f.koPartidos,[[1,'A un partido'],[2,'Ida y vuelta']])}</select></div><div><label>Final</label><select onchange="MCTorneos._set('finalPartidos',+this.value)">${opt(f.finalPartidos,[[1,'A un partido (cancha neutral)'],[2,'Ida y vuelta']])}</select></div></div>
 <div class="row"><div><label>Empate en el global</label><select onchange="MCTorneos._set('alargue',this.value==='1')">${opt(f.alargue?1:0,[[1,'Alargue y penales'],[0,'Penales directo']])}</select></div>${t==='ko'?`<div><label>Llave</label><select onchange="MCTorneos._set('sorteo',this.value==='1')">${opt(f.sorteo?1:0,[[0,'Por orden de la lista (1º vs último)'],[1,'Sorteada']])}</select></div>`:'<div></div>'}</div>`:''}</div>
 <h2>Equipos (${f.equipos.length} de ${f.n})</h2>
 ${V.cargando?'<div class="card" style="opacity:.8">Cargando las ligas de ascenso del mundo…</div>':''}<div class="card"><input placeholder="Buscar club o liga (2 letras o más)" value="${esc(V.q)}" oninput="MCTorneos._q(this.value)" autocomplete="off">
 ${res.length?`<div class="res">${res.map(r=>r.liga?`<div onclick="MCTorneos._addLiga('${esc(r.liga)}')">🏆 <b>${esc(lgName(r.liga))}</b><small>agregar la liga entera (${CL()[r.liga].length})</small></div>`:`<div onclick="MCTorneos._add('${esc(r.club)}')">${badge(r.club,20)}<span>${esc(r.club)}</span><small>${esc(lgName(r.pais))}</small></div>`).join('')}</div>`:''}
 <div style="display:flex;gap:6px;margin:8px 0"><button class="btn2" onclick="MCTorneos._azar()">Completar al azar</button><button class="btn2" onclick="MCTorneos._set('equipos',[])">Vaciar</button></div>
 <div class="chips">${f.equipos.map(c=>`<span class="chip">${badge(c,18)}${esc(c)}<button onclick="MCTorneos._del('${esc(c)}')">×</button></span>`).join('')}</div>
 <label>Tu equipo en el torneo (opcional, se resalta)</label><select onchange="MCTorneos._set('club',this.value)"><option value="">— ninguno —</option>${f.equipos.map(c=>`<option${f.club===c?' selected':''}>${esc(c)}</option>`).join('')}</select></div>
 <h2>Premios</h2><div class="card">${['Campeón','Subcampeón','Tercero'].map((l,i)=>`<label>${l}</label><input value="${esc(f.premios[i]||'')}" placeholder="Ej.: trofeo, $10 M, medallas..." oninput="MCTorneos._premio(${i},this.value)">`).join('')}</div>
 ${V.online?`<h2>Online con amigos</h2><div class="card"><p class="muted">Se juega por fechas: cada uno juega o simula su partido y la fecha pasa cuando jugaron todos o se vence el plazo. Tus amigos entran con el código que te da el juego y eligen su club. Hace falta cuenta (Inicio → ☁️ Online).</p>
 <div class="row"><div><label>Tipo</label><select onchange="MCTorneos._set('onlineTipo',this.value,1)">${opt(f.onlineTipo||'liga',[['liga','Liga online'],['torneo','Torneo online']])}</select></div><div><label>Plazo de cada fecha</label><select onchange="MCTorneos._set('plazo',+this.value,1)">${opt(f.plazo||24,[[6,'6 horas'],[12,'12 horas'],[24,'1 día'],[48,'2 días'],[72,'3 días'],[168,'1 semana']])}</select></div></div>
 <label>Presupuesto de cada uno para el mercado (M)</label><input type="number" min="0" max="1000" value="${f.presupuesto==null?50:f.presupuesto}" onchange="MCTorneos._set('presupuesto',Math.max(0,Math.min(1000,+this.value||0)),1)">
 <p class="muted">Elegí arriba «Tu equipo»: es el club que vas a manejar vos.</p></div>`:''}
 ${V.err?`<div class="err">${esc(V.err)}</div>`:''}
 ${V.online?`<button class="btn" style="width:100%;margin-top:10px" onclick="MCTorneos._crearOnline()">CREAR ONLINE E INVITAR AMIGOS</button><button class="btn2" style="width:100%;margin-top:8px" onclick="MCTorneos._online(false)">Volver a torneo para jugar solo</button>`
 :`<button class="btn" style="width:100%;margin-top:10px" onclick="MCTorneos._crear()">CREAR Y EMPEZAR</button><button class="btn2" style="width:100%;margin-top:8px" onclick="MCTorneos._online(true)">☁️ Jugarlo online con amigos</button>`}`}
function buscar(q){const k=fold(q),out=[];ORD().forEach(p=>{if(fold(lgName(p)).includes(k)||fold(p).includes(k))out.push({liga:p});CL()[p].forEach(c=>{if(fold(c).includes(k))out.push({club:c,pais:p})})});
 /* primero las ligas y después los clubes (con las divisiones de ascenso hay muchos clubes con nombres parecidos) */
 return out.filter(x=>x.liga).concat(out.filter(x=>x.club))}
function tablaHTML(rows,me,clasif){return `<table><tr><th>#</th><th style="text-align:left">Club</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>DG</th><th>PTS</th></tr>${rows.map((r,i)=>`<tr class="${r.name===me?'me':''}"><td>${i+1}${clasif&&i<clasif?' ✓':''}</td><td class="c">${badge(r.name,18)}${esc(r.name)}</td><td>${r.pj}</td><td>${r.g}</td><td>${r.e}</td><td>${r.p}</td><td>${r.dg>0?'+':''}${r.dg}</td><td><b>${r.pts}</b></td></tr>`).join('')}</table>`}
const res=p=>`${p.gh}-${p.ga}${p.alargue?` <small>(alarg. ${p.gh+p.eh}-${p.ga+p.ea})</small>`:''}${p.pen?` <small>(pen. ${p.pen[0]}-${p.pen[1]})</small>`:''}`;
function ver(){const T=obtener(V.id);if(!T){V.vista='lista';return lista()}const S=T.estado,me=T.club;const nx=F().proximaFecha(S);
 let h=`<div class="top"><h1>${esc(T.nombre)}</h1><button class="x" onclick="MCTorneos._lista()">✕</button></div><p class="muted">${esc(F().describir(S.desc))} · ${S.equipos.length} equipos · Se juega aparte de tu carrera.</p>`;
 if(S.campeon){const pr=T.premios;const ter=tercero(S);h+=`<div class="card camp">🏆 Campeón<b>${badge(S.campeon,46)} ${esc(S.campeon)}</b>${pr[0]?`<div class="muted">Premio: ${esc(pr[0])}</div>`:''}
  <div style="margin-top:10px">🥈 ${esc(S.subcampeon||'—')}${pr[1]?` · <span class="muted">${esc(pr[1])}</span>`:''}</div>${ter?`<div>🥉 ${esc(ter)}${pr[2]?` · <span class="muted">${esc(pr[2])}</span>`:''}</div>`:''}</div>`}
 else h+=`<div class="card"><b>Próxima: ${esc(nx.fase)}${nx.de>1?` · ${S.fases[S.fi].tipo==='ko'?(nx.fecha===1?'ida':'vuelta'):'fecha '+nx.fecha+' de '+nx.de}`:''}</b>
  ${nx.partidos?nx.partidos.slice(0,40).map(p=>`<div class="fx"><span class="h">${esc(p.h)}${badge(p.h,18)}</span><b>vs</b><span class="a">${badge(p.a,18)}${esc(p.a)}</span></div>`).join(''):''}
  <div style="display:flex;gap:8px;margin-top:10px"><button class="btn" onclick="MCTorneos._fecha()">JUGAR ${S.fases[S.fi].tipo==='ko'?'PARTIDOS':'FECHA'}</button><button class="btn2" onclick="MCTorneos._todo()">Simular hasta el final</button></div></div>`;
 /* llave */
 S.fases.filter(f=>f.tipo==='ko').forEach(F2=>{F2.rondas.slice().reverse().forEach(rd=>{h+=`<h2>${esc(rd.nombre)}</h2><div class="card">${rd.cruces.filter(c=>!c.bye||c.a).map(c=>c.bye?`<div class="muted">${esc(c.a)} pasa directo</div>`:`<div class="fx"><span class="h">${esc(c.a)}${badge(c.a,18)}</span><b>${c.partidos.map(res).join(' / ')||'—'}</b><span class="a">${badge(c.b,18)}${esc(c.b)}</span></div>${c.w?`<div class="muted" style="text-align:center">Pasa ${esc(c.w)}${c.agg&&c.partidos.length>1?` (global ${c.agg[0]}-${c.agg[1]})`:''}</div>`:''}`).join('')}</div>`})});
 /* tablas */
 F().tablas(S).forEach(tb=>{h+=`<h2>${esc(tb.nombre)}</h2>`;tb.grupos.forEach((g,gi)=>{h+=`<div class="card">${tb.grupos.length>1?`<b>Grupo ${String.fromCharCode(65+gi)}</b>`:''}${tablaHTML(g,me,S.desc.tipo==='grupos-ko'?S.desc.grupos.clasifican:S.desc.tipo==='liga-playoff'?S.desc.playoff.equipos:0)}</div>`})});
 /* resultados de la fase de liga/grupos (última fecha jugada) */
 const FL=S.fases.find(f=>f.tipo==='liga');if(FL&&FL.ff>0){const f0=FL.ff-1;h+=`<h2>Resultados · fecha ${f0+1}</h2><div class="card">${FL.fx.filter(x=>x.f===f0).map(p=>`<div class="fx"><span class="h">${esc(p.h)}${badge(p.h,18)}</span><b>${p.gh}-${p.ga}</b><span class="a">${badge(p.a,18)}${esc(p.a)}</span></div>`).join('')}</div>`}
 return h}
function tercero(S){const K=S.fases.find(f=>f.tipo==='ko');if(K&&K.rondas.length>=2){const semi=K.rondas[K.rondas.length-2];const perd=semi.cruces.filter(c=>!c.bye&&c.w).map(c=>c.w===c.a?c.b:c.a);
  if(perd.length===2){const t=F().tabla(S.equipos,S.fases.filter(f=>f.tipo==='liga').flatMap(f=>f.fx),['pts','dg','gf','nombre']);const ix=n=>t.findIndex(r=>r.name===n);return perd.sort((a,b)=>ix(a)-ix(b))[0]}return null}
 if(S.desc.tipo==='liga'){const t=F().tablas(S)[0];return t&&t.grupos[0][2]?t.grupos[0][2].name:null}return null}
/* ---- acciones de la pantalla ---- */
Object.assign(window.MCTorneos,{
 _lista(){V.vista='lista';render()},_nuevo(){V.vista='nuevo';V.f=nuevoForm();V.q='';V.err='';render()},_ver(id){V.vista='ver';V.id=id;render()},
 _borrar(id){if(confirm('¿Borrar este torneo?')){borrar(id);render()}},
 _set(k,v,quiet){V.f[k]=v;if(k==='n'&&V.f.equipos.length>v)V.f.equipos=V.f.equipos.slice(0,v);V.err='';if(!quiet)render()},
 _premio(i,v){V.f.premios[i]=v},_q(v){V.q=v;render();const i=document.querySelector('#mcTor input[placeholder^="Buscar"]');if(i){i.focus();i.setSelectionRange(v.length,v.length)}},
 _add(c){const f=V.f;if(!f.equipos.includes(c)&&f.equipos.length<f.n)f.equipos.push(c);render()},
 _addLiga(p){const f=V.f;CL()[p].forEach(c=>{if(!f.equipos.includes(c)&&f.equipos.length<f.n)f.equipos.push(c)});V.q='';render()},
 _del(c){V.f.equipos=V.f.equipos.filter(x=>x!==c);if(V.f.club===c)V.f.club='';render()},
 _azar(){const f=V.f;const pool=[];ORD().forEach(p=>CL()[p].forEach(c=>{if(!f.equipos.includes(c))pool.push(c)}));
  /* clubes fuertes primero, con algo de azar */pool.sort((a,b)=>(window.mcClubStrength?mcClubStrength(b)-mcClubStrength(a):0)+(Math.random()-.5)*14);
  while(f.equipos.length<f.n&&pool.length)f.equipos.push(pool.splice(Math.floor(Math.random()*Math.min(40,pool.length)),1)[0]);render()},
 _crear(){const f=V.f;if(f.equipos.length!==f.n){V.err=`Elegiste ${f.equipos.length} equipos y el torneo es de ${f.n}.`;render();return}
  try{const T=crear(f);V.vista='ver';V.id=T.id;render()}catch(e){V.err=e.message;render()}},
 _fecha(){jugarFecha(V.id);render()},_todo(){simularTodo(V.id);render()},
 /* etapa 7: el mismo formulario sirve para crear una liga o un torneo online (js/online/online.js) */
 _online(si){V.online=!!si;V.err='';render()},
 async _crearOnline(){const f=V.f;if(f.equipos.length!==f.n){V.err=`Elegiste ${f.equipos.length} equipos y son ${f.n}.`;render();return}
  if(!f.club){V.err='Elegí «Tu equipo»: es el club que vas a manejar.';render();return}
  if(!window.MCOnline){V.err='El online no está disponible en esta versión.';render();return}
  V.err='Creando…';render();try{const r=await MCOnline.crear(f,descDe(f));cerrar();MCOnline.abrir('online',{comp:r.id})}catch(e){V.err=e.message;render()}}});
/* ---- botón del inicio: "Torneos personalizados" abre esta pantalla (antes pedía una carrera y mostraba las copas) ---- */
function engancharInicio(){document.querySelectorAll('#m12H .tl > *').forEach(b=>{const t=b.textContent||'';if(/TORNEOS/i.test(t)&&/PERSONALIZADOS/i.test(t)&&!b.dataset.tor){b.dataset.tor='1';b.setAttribute('onclick','MCTorneos.abrir()')}})}
const ob=new MutationObserver(()=>engancharInicio());const go2=()=>{try{ob.observe(document.body,{childList:true,subtree:true});engancharInicio()}catch(e){}};
if(document.body)go2();else document.addEventListener('DOMContentLoaded',go2);
})();
