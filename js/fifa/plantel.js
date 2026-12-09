/* MODO CARRERA · «Estadio de noche» · PLANTEL y TÁCTICAS
   PLANTEL: decora la pantalla del plantel de la 12.x (#m12Q): cancha en perspectiva con cartas, suplentes y ficha del
   jugador elegido (posiciones, media / potencial, forma, moral, estado físico, atributos con ± contra el promedio del
   plantel, edad, pie hábil…). En vertical la ficha sube desde abajo como una hoja (body.fx-hoja).
   Solo presentación, con los datos que el juego ya tiene. Se carga después de js/fifa/fifa.js y se cuelga de window.FXP:
   FXP.plantel() (la llama FX.revisar() cada vez que el juego redibuja algo dentro de main).
   (Mudanza desde js/fifa/pantallas.js sin rediseño: el marcado nuevo de la maqueta lo pone el agente del área.) */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const F = () => window.FX;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CAR = () => { try { return typeof career !== 'undefined' ? career : null } catch (e) { return null } };
const vert = () => F().vert();

const PROM = ['pace', 'shooting', 'passing', 'defending', 'stamina', 'strength'];
const ATN = { Ritmo: 'pace', Tiro: 'shooting', Pase: 'passing', Defensa: 'defending', Resistencia: 'stamina', Físico: 'strength' };
function prom(c) { const o = {}; PROM.forEach(k => { const v = c.players.map(p => +p[k] || 0).filter(Boolean); o[k] = v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0 }); return o }
const estrellas = n => { n = Math.max(0, Math.min(5, +n || 0)); return `<span class="fx-stars">${'★'.repeat(n)}<span class="o">${'★'.repeat(5 - n)}</span></span>` };
const moral = m => m >= 80 ? ['Muy feliz', 'b'] : m >= 65 ? ['Contento', 'b'] : m >= 45 ? ['Normal', 'm'] : ['Disconforme', 'r'];
const fisico = f => f >= 90 ? ['Óptimo', 'b'] : f >= 75 ? ['Bien', 'b'] : f >= 60 ? ['Cansado', 'm'] : ['Agotado', 'r'];
function forma(c) { let R = []; try { R = (MC12.userFixtures() || []).filter(f => f.played).slice(-5).map(f => f.res) } catch (e) { } if (!R.length) return ['Sin partidos', 'm']; const p = R.reduce((a, r) => a + (r === 'W' ? 3 : r === 'D' ? 1 : 0), 0) / R.length; return p >= 2 ? ['Muy buena', 'b'] : p >= 1.2 ? ['Buena', 'b'] : p >= .7 ? ['Regular', 'm'] : ['Mala', 'r'] }
function idxDe(btn) { const m = String(btn.getAttribute('onclick') || '').match(/q2Sel\((\d+)\)/); return m ? +m[1] : -1 }
function plantel() {
  const sec = $('squad'), c = CAR(); if (!sec || !c || !sec.classList.contains('active')) return; const Q = $('m12Q'); if (!Q) return;
  Q.classList.add('fx-sq');
  /* cancha en perspectiva: las cartas se acercan al centro arriba y se achican con la distancia */
  const fld = Q.querySelector('.fld');
  if (fld) {
    if (!fld.querySelector('.fx-pitch')) fld.insertAdjacentHTML('afterbegin', `<svg class="fx-pitch" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="fxPg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d5a39"/><stop offset="1" stop-color="#2a7a4b"/></linearGradient></defs>
      <path d="M14 0H86L100 100H0Z" fill="url(#fxPg)"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => i % 2).map(i => { const y0 = i * 10, y1 = y0 + 10, a = 14 - 14 * y0 / 100, b = 14 - 14 * y1 / 100; return `<path d="M${a} ${y0}H${100 - a}L${100 - b} ${y1}H${b}Z" fill="#fff" opacity=".04"/>` }).join('')}
      <g fill="none" stroke="#f5f5f0" stroke-opacity=".55" stroke-width=".35" vector-effect="non-scaling-stroke"><path d="M14 0H86L100 100H0Z"/><path d="M7 50H93"/><ellipse cx="50" cy="50" rx="11" ry="8"/><path d="M33.5 0L31.8 16H68.2L66.5 0"/><path d="M27 100L29.3 82H70.7L73 100"/></g></svg>`);
    fld.querySelectorAll('.pcd').forEach(b => {
      const st = b.style, L = parseFloat(b.dataset.fxl || st.left), T = parseFloat(b.dataset.fxt || st.top); if (isNaN(L) || isNaN(T)) return;
      b.dataset.fxl = L; b.dataset.fxt = T; const k = .74 + .26 * T / 100; st.left = (50 + (L - 50) * k).toFixed(2) + '%'; st.setProperty('--fxs', (.82 + .18 * T / 100).toFixed(3));
    });
  }
  /* cartas: la foto del pack o, si no hay, la del busto de la guía */
  Q.querySelectorAll('.pcd').forEach(b => { const i = idxDe(b), p = c.players[i]; const fo = b.querySelector('.fo'); if (!fo || !p) return;
    if (!fo.querySelector('img')) fo.innerHTML = F().figura(p.name, c.club);
    if (p.injury && !b.querySelector('.fx-inj')) b.insertAdjacentHTML('beforeend', '<span class="fx-inj" title="Lesionado">+</span>') });
  /* ficha del jugador elegido */
  const sel = Q.querySelector('.pnq.sel'); if (sel) {
    const ob = sel.querySelector('.ob'); const m = ob && String(ob.getAttribute('onclick') || '').match(/\((\d+)\)/); const i = m ? +m[1] : -1, p = c.players[i];
    if (p && sel.dataset.fxi !== String(i) + ':' + p.rating + ':' + p.fitness + ':' + p.morale) {
      sel.dataset.fxi = String(i) + ':' + p.rating + ':' + p.fitness + ':' + p.morale;
      sel.querySelectorAll('.fx-ext,.fx-x').forEach(x => x.remove());
      const av = sel.querySelector('.sh .m12-av'); if (av && !av.querySelector('img')) av.outerHTML = `<span class="m12-av fx-av">${F().figura(p.name, c.club)}</span>`;
      const P = prom(c), rol = (sel.querySelector('.sn span') || {}).textContent || '';
      const fo = forma(c), mo = moral(+p.morale || 0), fi = fisico(+p.fitness || 0), ini = +(String(p.vFir || '').split('|')[0]) || p.rating, dg = p.rating - ini;
      sel.querySelectorAll('.ats .at').forEach(a => { const k = ATN[(a.querySelector('span') || {}).textContent]; const b = a.querySelector('b'); if (!k || !b || a.querySelector('.fx-d')) return; const d = Math.round((+p[k] || 0) - P[k]); b.insertAdjacentHTML('afterend', `<small class="fx-d ${d >= 0 ? 'b' : 'r'}" title="Contra el promedio del plantel">${d >= 0 ? '+' : '−'}${Math.abs(d)}</small>`) });
      sel.querySelector('.sh').insertAdjacentHTML('afterend', `<div class="fx-ext">
        <div class="pos"><span class="fx-mini">Posiciones</span><b>${esc(String(rol).replace(/[^A-ZÁÉÍÓÚ ]/g, '').trim() || p.pos)}${String(rol).indexOf(p.pos) < 0 ? ' · ' + esc(p.pos) : ''}</b></div>
        <div class="mp"><div><span class="fx-mini">Media</span><b>${p.rating}${dg ? `<small class="${dg > 0 ? 'b' : 'r'}">${dg > 0 ? '+' : '−'}${Math.abs(dg)}</small>` : ''}</b></div><div><span class="fx-mini">Potencial</span><b>${p.potential || p.rating}</b></div></div>
        <div class="est"><div><span class="fx-mini">Forma</span><b class="${fo[1]}">${fo[0]}</b></div><div><span class="fx-mini">Moral</span><b class="${mo[1]}">${mo[0]}</b></div><div><span class="fx-mini">Estado físico</span><b class="${fi[1]}">${fi[0]} · ${Math.round(+p.fitness || 0)}%</b></div></div>
        <div class="dt"><div><span>Edad</span><b>${p.age}</b></div><div><span>Pie hábil</span><b>${esc(p.foot || '—')}</b></div><div><span>Pie malo</span><b>${estrellas(p.weakFoot)}</b></div><div><span>Perfil</span><b>${esc(p.personality || '—')}</b></div><div><span>Contrato</span><b>${p.contract != null ? p.contract + (p.contract === 1 ? ' año' : ' años') : '—'}</b></div><div><span>Valor</span><b>${esc(window.mcMoney ? mcMoney(p.value) : '$' + p.value + 'M')}</b></div></div>
        ${p.injury ? `<div class="les">Lesionado${p.injury.weeks || p.injury.rounds ? ' · ' + (p.injury.weeks || p.injury.rounds) + ' fechas' : ''}</div>` : ''}</div>`);
      sel.insertAdjacentHTML('afterbegin', '<button class="fx-x" onclick="document.body.classList.remove(\'fx-hoja\')" aria-label="Cerrar">✕</button>');
    }
  }
}
if (window.MC12 && MC12.q2Sel && !MC12.q2Sel.__fx) { const o = MC12.q2Sel; MC12.q2Sel = function () { const r = o.apply(this, arguments); try { if (vert()) document.body.classList.add('fx-hoja') } catch (e) { } return r }; MC12.q2Sel.__fx = 1 }

const FXP = window.FXP = window.FXP || {};
FXP.plantel = plantel;
try { plantel() } catch (e) { }
})();
