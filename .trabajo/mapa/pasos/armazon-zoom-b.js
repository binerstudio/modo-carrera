await crear(); await jugar(3); go('dashboard'); limpiar(); await esperar(200);
const z = innerHeight / 680; const st = document.createElement('style');
st.textContent = `body{zoom:${z}} #fxHelp{display:none!important} body.fx main{padding-bottom:18px!important;max-width:none!important}`;
document.head.appendChild(st); await esperar(300);
const b = s => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };
openModal('<h2>Ventana de prueba</h2><p>La ventana también se escala.</p><button class="btn" onclick="closeModal()">Cerrar</button>');
return { z, header: b('body>header'), nav: b('nav.nav'), main: b('main'), hub: b('#fxHub'), docH: document.documentElement.scrollHeight, sheet: b('#sheet'), vw: (() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh'; document.body.appendChild(d); const r = d.getBoundingClientRect(); d.remove(); return [Math.round(r.width), Math.round(r.height)] })() };
