/* ===== MODO CARRERA 12.3 · AJUSTES SIN EFECTO OCULTOS =====
   La pantalla Configuración mostraba interruptores que ningún código usaba (clima, desgaste,
   sanciones, sonido, gráficos, notificaciones, etc.). Se ocultan hasta que tengan una función real.
   Los valores guardados NO se borran (siguen en mc_settings_ui) para poder reactivarlos después. */
(function(){
'use strict';
const SIN_EFECTO=new Set(['speed','seasons','sanc','clima','desg','real','ofert','dura','inv','vib','ayuda','fx','sombras','fps','mus','sfx','comm','notif','notipart','notimerc','auto']);
try{
 if(typeof SS==='undefined'||typeof CAT==='undefined')return;
 Object.keys(SS).forEach(n=>{const rows=SS[n][2];for(let i=rows.length-1;i>=0;i--){if(rows[i][0]==='g'||rows[i][0]==='s'||rows[i][0]==='t'){if(SIN_EFECTO.has(rows[i][3]))rows.splice(i,1)}}});
 Object.keys(CAT).forEach(k=>{CAT[k]=CAT[k].filter(n=>SS[n]&&SS[n][2].length);if(!CAT[k].length)delete CAT[k]});
}catch(e){console.warn('MC ajustes',e)}
})();
/* registro de la app instalable (PWA) */
/* 12.16.2 · actualización: el navegador busca sw.js sin caché cada vez que se abre o se vuelve al juego. Cuando hay una
   versión nueva se activa sola; en el inicio (sin partido en juego) la página se recarga sola, y en cualquier otra
   pantalla aparece "Hay una versión nueva" con el botón ACTUALIZAR (así no se corta un partido). */
if('serviceWorker' in navigator&&location.protocol!=='file:'){window.addEventListener('load',()=>{
 let habia=!!navigator.serviceWorker.controller,recargando=false;
 const enJuego=()=>{try{return typeof match!=='undefined'&&match&&!match.done&&match.phase!=='pre'}catch(e){return false}};
 const aviso=()=>{if(document.getElementById('mcNueva'))return;const d=document.createElement('div');d.id='mcNueva';d.setAttribute('role','status');
  d.innerHTML='<span>Hay una versión nueva del juego</span><button type="button">ACTUALIZAR</button>';
  d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(76px + env(safe-area-inset-bottom));z-index:2147483000;display:flex;align-items:center;gap:12px;background:#101c32;color:#fff;border:1.5px solid #f3c84b;border-radius:14px;padding:10px 12px 10px 16px;font:600 15px "Barlow Semi Condensed",Arial;box-shadow:0 8px 24px rgba(0,0,0,.55);max-width:92vw';
  const b=d.querySelector('button');b.style.cssText='border:0;border-radius:10px;padding:9px 14px;font:800 14px "Barlow Semi Condensed",Arial;color:#160f02;background:linear-gradient(180deg,#ffe58f,#f3c84b 45%,#d99d1e)';
  b.onclick=()=>{recargando=true;location.reload()};document.body.appendChild(d)};
 window.mcAvisoVersion=aviso;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!habia){habia=true;return}if(recargando)return;   // el primer control (primera visita) no es una versión nueva
  const enInicio=!!document.querySelector('#home.active')&&!document.getElementById('mcTor')&&!document.getElementById('mcOn');
  if(enInicio&&!enJuego()){recargando=true;location.reload()}else aviso()});
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
  const revisar=()=>{reg.update().catch(()=>{})};
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')revisar()});
  setInterval(revisar,30*60*1000)}).catch(e=>console.warn('MC sw',e))})}
