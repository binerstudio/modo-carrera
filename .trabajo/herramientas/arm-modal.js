await crear(); limpiar();
openModal('<h2>Confirmar venta</h2><p class="muted">Vas a vender a Driussi por $4,2M. El jugador deja el club hoy.</p><div class="actions"><button class="btn primary">Aceptar</button><button class="btn" onclick="closeModal()">Cancelar</button></div>');
await esperar(500);
const s = document.querySelector('#sheet'), r = s.getBoundingClientRect(), cs = getComputedStyle(s);
return { hoja: s.className, rect: [r.x|0, r.y|0, r.width|0, r.height|0], radio: cs.borderRadius, grab: !!s.querySelector(':scope>.en-grab'), grabVis: s.querySelector('.en-grab') ? getComputedStyle(s.querySelector('.en-grab')).display : null, anim: cs.animationName, velo: getComputedStyle(document.querySelector('#modal')).backgroundColor, acostado: document.documentElement.className, z: getComputedStyle(document.documentElement).getPropertyValue('--en-z') };
