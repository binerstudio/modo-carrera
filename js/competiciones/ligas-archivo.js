/* ===== MODO CARRERA · ETAPA 6 · LIGAS NUEVAS: UN ARCHIVO DE DATOS POR LIGA =====
   Cada liga nueva es un archivo data/ligas/<pais>.js que llama a MC_LIGA_ADD({...}) y se lista en data/ligas/indice.js.
   MC_LIGA_ADD agrega la liga a la base mundial (window.MC_WORLD) ANTES de que js/mc10-datos.js la procese, así que la liga
   nueva entra por el mismo camino que todas las demás: tabla, fixture, copas nacionales, mercado, carrera con sus clubes.
   El formato se escribe con un descriptor de js/competiciones/formatos.js (liga, liga-playoff; ver INFORME_ETAPA_6.md).

   MC_LIGA_ADD({
     pais:'Nombre del país', iso:'XX', confederacion:'UEFA'|'CONMEBOL'|'CONCACAF'|'AFC'|'CAF'|'OFC', region:'Europa',
     liga:{nombre:'Nombre real de la liga', formato:{tipo:'liga', ruedas:2, descenso:2, ...}, copas:['Copa nacional'], nota:''},
     fuente:'de dónde salen los datos (obligatorio)',
     clubes:[{nombre:'Club', jugadores:[[nombre, posición POR|DEF|MED|DEL, GRL, edad, nacionalidad, valor en M€, marcas]]}]
   })
   marcas (opcional, se suman): 1 edad estimada · 2 valor estimado · 4 nacionalidad estimada · 8 posición estimada ·
   16 GRL estimado · 32 jugador generado (no es una persona real). Los datos que no estén se cargan con un valor genérico
   y su marca, como pide la regla de no inventar datos reales.
   Si el país ya tiene liga en el juego, el archivo se ignora (no pisa nada) salvo que traiga reemplazar:true. */
(function(){
'use strict';
const W=window.MC_WORLD;const reg=window.MC_LIGAS_ARCHIVO=window.MC_LIGAS_ARCHIVO||{cargadas:[],ignoradas:[],errores:[]};
function aMc10(nombre,fmt,copas,nota){const F=window.MCFormatos;const d=F?F.normalizar(fmt||{tipo:'liga'}):Object.assign({ruedas:2},fmt);
 if(d.tipo!=='liga'&&d.tipo!=='liga-playoff')throw new Error('una liga usa el formato "liga" o "liga-playoff"');
 return{n:nombre,legs:d.ruedas,grp:d.segundaFase?d.segundaFase.map(g=>[g.desde,g.hasta,g.ruedas]):null,po:d.tipo==='liga-playoff'?d.playoff.equipos:0,apcl:d.torneosCortos?1:0,
  rel:d.descenso||0,cups:copas&&copas.length?copas:['Copa nacional'],ok:1,note:nota||'',_d:d}}
window.MC_LIGA_ADD=function(x){
 try{if(!W)throw new Error('falta data/mundo.js');
  if(!x||!x.pais||!x.liga||!x.liga.nombre)throw new Error('faltan pais o liga.nombre');
  if(!x.fuente)throw new Error('falta la fuente de los datos');
  const pais=x.pais;
  if(W.leagues[pais]&&!x.reemplazar){reg.ignoradas.push(pais+' (ya tiene liga en el juego)');return false}
  const m=aMc10(x.liga.nombre,x.liga.formato,x.liga.copas,x.liga.nota);const d=m._d;delete m._d;
  /* datos de formato que el motor guarda por país (mitad de puntos, playoff a un partido) */
  const F=window.MCFormatos;
  if(F&&d.segundaFase){const h=d.segundaFase.map((g,i)=>g.mitadPuntos?i:-1).filter(i=>i>=0);if(h.length)F.LIGA_MITAD[pais]=h}
  if(F&&d.playoff&&d.playoff.partidos===1&&!F.LIGA_PO_UNICO.includes(pais))F.LIGA_PO_UNICO.push(pais);
  let ci=W.countries.findIndex(c=>c[0]===pais);
  if(ci<0){ci=W.countries.length;W.countries.push([pais,x.iso||'',x.confederacion||'',x.region||''])}
  const ni=n=>{let i=W.nats.indexOf(n);if(i<0){i=W.nats.length;W.nats.push(n)}return i};
  const nombres=new Set(W.clubs.map(c=>c[0]));let nc=0,nj=0;
  (x.clubes||[]).forEach(c=>{if(!c||!c.nombre)return;if(nombres.has(c.nombre)){reg.errores.push(pais+': el club '+c.nombre+' ya existe en otro país (se saltea)');return}
   const k=W.clubs.length;W.clubs.push([c.nombre,ci,0]);nombres.add(c.nombre);nc++;
   (c.jugadores||[]).forEach((j,i)=>{if(!Array.isArray(j)||!j[0])return;let fl=+j[6]||0;
    const pos=['POR','DEF','MED','DEL'].includes(j[1])?j[1]:(fl|=8,'MED'),grl=+j[2]||(fl|=16,60),edad=+j[3]||(fl|=1,26),nac=j[4]||(fl|=4,pais),val=j[5]!=null&&j[5]!==''?+j[5]:(fl|=2,0.1);
    W.rows.push([String(j[0]),pos,grl,edad,ni(nac),val,k,i+1,fl]);nj++})});
  W.leagues[pais]=m;reg.cargadas.push({pais,liga:x.liga.nombre,clubes:nc,jugadores:nj,fuente:x.fuente});return true
 }catch(e){reg.errores.push((x&&x.pais||'?')+': '+e.message);console.warn('MC_LIGA_ADD',e);return false}};
})();
