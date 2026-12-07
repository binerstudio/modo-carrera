/* ===== MODO CARRERA 12.19 · EL PARTIDO DE LA CARRERA PARA CUALQUIER PARTIDO (torneos personalizados y liga online) =====
   Los partidos de los torneos y del online se juegan con EXACTAMENTE el mismo componente que el modo carrera: la pantalla
   del partido (#match) con la cancha 2D de js/partido2d/vista2d.js (figuras, camisetas de cada club, árbitro, pelota con
   sombra, estadio, gráfica de TV, carteles, festejos, repeticiones, escena final, pantalla completa, cámaras TV /
   Seguimiento / Cenital / Táctica, velocidades, cambios y tácticas) y el menú Partido completo / Mejores jugadas /
   Simular partido. El reloj lo mueve el mismo motor que en la carrera.
   Cómo: mientras dura el partido se arma una carrera de mentira EN MEMORIA (no se guarda nunca: save() no hace nada) con
   el club propio y su plantel, y el rival del partido; se juega con las funciones del juego (createMatch, el v3 en vivo,
   el 2D) y al salir se vuelve todo como estaba (la carrera real, el partido real, la pantalla y lo guardado).
   - Torneo personalizado: el partido se juega en vivo (cambios y tácticas cambian el partido) y el resultado vuelve al torneo.
   - Liga online (opción forzar): el partido lo decidió el servidor; se juega en vivo con sus mismos equipos, semilla y
     matemática determinista, sin cambios ni tácticas (darían otro partido), así que se ve exactamente el del servidor.
   MCPartido.jugar({local, visitante, propio:'local'|'visitante', plantel:{local:[{name,pos,grl,age}],visitante:[...]},
                    tactica:{local:{formation,style}}, neutral, forzar:{semilla, equipos:{local,visitante}}, titulo,
                    volver:'Volver al torneo', alTerminar(res)})                                                          */
(function () {
'use strict';
let A = null;   // partido aparte en curso
const ls = () => { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k) } } catch (e) { } return o };
const fila = x => [String(x.name || x.nombre), x.pos, +x.grl || +x.rating || 60, +x.age || +x.edad || 26, 0, +x.valor || 1];
function paisDe(club) { try { for (const k of Object.keys(CLUBS)) if ((CLUBS[k] || []).includes(club)) return k } catch (e) { } return null }
function toast(t) { try { window.xToast ? xToast(t) : alert(t) } catch (e) { } }
function aviso(t) { const d = document.createElement('div'); d.className = 'ctoast'; d.textContent = t; d.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:2147483600;background:#14223d;color:#fff;border:1.5px solid #f3c84b;border-radius:12px;padding:10px 14px;font:600 14px "Barlow Semi Condensed",system-ui;max-width:90vw'; document.body.appendChild(d); setTimeout(() => d.remove(), 3500) }

function jugar(cfg) {
  if (A) return false;
  const propio = cfg.propio === 'visitante' ? 'visitante' : 'local', club = cfg[propio], rival = cfg[propio === 'local' ? 'visitante' : 'local'];
  const plProp = (cfg.plantel && cfg.plantel[propio]) || [], plRiv = (cfg.plantel && cfg.plantel[propio === 'local' ? 'visitante' : 'local']) || [];
  A = { cfg, propio, club, rival, G: { career: typeof career !== 'undefined' ? career : null, match: typeof match !== 'undefined' ? match : null, speed: typeof matchSpeed !== 'undefined' ? matchSpeed : 1,
    page: (document.querySelector('.page.active') || {}).id || 'home', ls: ls(), overlays: [] }, o: {}, res: null, fin: false };
  /* las pantallas superpuestas (torneo / online) se esconden mientras se juega y vuelven al final */
  ['mcTor', 'mcLig', 'mcCta', 'mcOn', 'mcFed'].forEach(id => { const el = document.getElementById(id); if (el) { A.G.overlays.push([el, el.style.display]); el.style.display = 'none' } });
  /* lo que se reemplaza mientras dura (y se devuelve al salir) */
  const O = A.o; const rep = (k, f) => { O[k] = window[k]; window[k] = f };
  rep('save', function () { });   // la carrera de mentira nunca se guarda
  rep('opponent', () => rival);
  rep('mcVenue', () => cfg.neutral && !cfg.forzar ? 'n' : propio === 'local' ? 'h' : 'a');   // forzado: el lado del motor tiene que ser el del servidor (la cancha neutral la pasa forzar.neutral)
  const oRoster = window.rosterFor; rep('rosterFor', (c, ...r) => c === rival && plRiv.length ? plRiv.map(fila) : oRoster(c, ...r));
  rep('mcIAPlantel', (c, r) => r);
  window.__mcPartidoForzar = cfg.forzar ? Object.assign({ propio }, cfg.forzar) : null;
  const eqs = cfg.forzar ? cfg.forzar.equipos : cfg.equipos; window.__mcPartidoInicial = !cfg.forzar && eqs ? { propio: eqs[propio], rival: eqs[propio === 'local' ? 'visitante' : 'local'] } : null;
  try {
    /* carrera de mentira con el club propio */
    go('newcareer'); const pais = paisDe(club) || Object.keys(CLUBS)[0], sel = document.getElementById('country');
    if (sel && ![...sel.options].some(o => o.value === pais)) { const op = document.createElement('option'); op.value = op.textContent = pais; sel.appendChild(op) }
    if (sel) sel.value = pais; try { fillClubs() } catch (e) { }
    const cc = document.getElementById('clubChoice'); if (cc) { if (![...cc.options].some(o => o.value === club)) { const op = document.createElement('option'); op.value = op.textContent = club; cc.appendChild(op) } cc.value = club }
    const mg = document.getElementById('manager'); if (mg) mg.value = cfg.titulo || 'Partido';
    window.MC_IA_NUEVAS = window.MC_IA_NUEVAS || 'v2'; createCareer();
    if (!career || career.club !== club) throw new Error('no se pudo armar el partido de ' + club);
    career.__aparte = true;
    if (plProp.length >= 11) career.players = plProp.map((x, i) => ({ id: i + 1, name: String(x.name || x.nombre), pos: x.pos, rating: +x.grl || +x.rating || 60, potential: +x.grl || 60, age: +x.age || +x.edad || 26, fitness: 95, morale: 80, goals: 0, assists: 0, apps: 0,
      contract: 2, wage: 1, value: +x.valor || 1, number: i + 1, form: 6.5 }));
    const t = (cfg.tactica || {})[propio]; if (t) { if (t.formation) career.formation = t.formation; if (t.style) career.style = t.style;
      ['mentality', 'width', 'depth', 'pressing', 'rhythm'].forEach(k => { if (t[k] != null && isFinite(+t[k])) career[k] = +t[k] }) }
    match = null; openMatch();
    if (!match || match.away !== rival) throw new Error('no se pudo armar el partido contra ' + rival);
    const tR = (cfg.tactica || {})[propio === 'local' ? 'visitante' : 'local']; if (tR) match.tacR = Object.assign({}, match.tacR, tR);   // la táctica del rival (la cabecera la muestra)
    match.__aparte = true; match.__volver = cfg.volver || 'Volver'; match.__titulo = cfg.competicion || cfg.titulo || ''; if (cfg.forzar) { match.autoSubs = false; match.rivSubPlan = []; match.ownAutoPlan = [] }
  } catch (e) { console.warn('MCPartido', e); terminar(true); toast('No se pudo abrir el partido: ' + e.message); return false }
  /* al terminar el partido, "Continuar" (o salir a otra pantalla) vuelve al torneo / a la liga */
  rep('nextFixture', () => terminar());
  const oGo = window.go; rep('go', function (p) { if (A && !A.fin && p !== 'match' && p !== 'newcareer') { terminar(); return } return oGo.apply(this, arguments) });
  /* en el online no se puede cambiar nada durante el partido (lo decidió el servidor) */
  if (cfg.forzar) { const no = () => aviso('En la liga online el partido lo decide el servidor: los cambios y la táctica se eligen antes, en Plantilla.');
    ['openMatchSubs', 'mcOpenSubs', 'openMatchTactics', 'mcTacticaPartido'].forEach(k => { if (window[k]) rep(k, no) }) }
  barra(); try { O.go ? O.go('match') : go('match') } catch (e) { }
  A.reloj = setInterval(revisar, 400);
  return true;
}
/* barra arriba: título y "Volver" */
function barra() { const b = document.createElement('div'); b.id = 'mcPartBarra'; b.innerHTML = `<button aria-label="${A.cfg.volver || 'Volver'}">‹ <span>${(A.cfg.volver || 'Volver').replace(/[<>&]/g, '')}</span></button><b>${String(A.cfg.titulo || '').replace(/[<>&]/g, '')}</b>`;
  b.querySelector('button').onclick = () => { if (match && !match.done && match.phase !== 'pre' && !confirm('¿Salir del partido? No se guarda el resultado.')) return; terminar() }; document.body.appendChild(b) }
/* el partido terminó: se guarda el resultado (desde el lado local / visitante) */
function revisar() { if (!A || A.res) return; const m = match; if (!m || !(m.done || m.phase === 'done')) return;
  const own = m.h, rv = m.a, gl = A.propio === 'local' ? own : rv, gv = A.propio === 'local' ? rv : own;
  let v3 = null; try { const vv = window.MCV3TV && MCV3TV.vivo(m); v3 = vv ? vv.resultado() : null } catch (e) { }
  A.res = { gl, gv, local: A.cfg.local, visitante: A.cfg.visitante, eventos: (m.events || []).map(e => ({ min: e.min, lbl: e.lbl, title: e.title, msg: e.msg, side: e.side })), v3,
    stats: { tiros: [m.shotsH, m.shotsA], posesion: m.pos, corners: [m.cornersH, m.cornersA] }, minuto: m.minute, propio: A.propio };
  const b = document.getElementById('mcPartBarra'); if (b) b.classList.add('fin'); }
function terminar(error) {
  if (!A) return; const S = A; S.fin = true; clearInterval(S.reloj); try { window.mcStopMatchTimer && mcStopMatchTimer() } catch (e) { }
  if (!error) revisar();
  for (const [k, f] of Object.entries(S.o)) { if (f === undefined) delete window[k]; else window[k] = f }
  window.__mcPartidoForzar = null; window.__mcPartidoInicial = null;
  try { career = S.G.career; match = S.G.match; matchSpeed = S.G.speed } catch (e) { }
  try { if (window.MC_DIVR && MC_DIVR.setActivo) MC_DIVR.setActivo(S.G.career ? S.G.career.country : null) } catch (e) { }
  /* lo guardado queda como estaba (la carrera de mentira no dejó nada) */
  try { const ahora = ls(); for (const k of Object.keys(ahora)) if (!(k in S.G.ls)) localStorage.removeItem(k); for (const [k, v] of Object.entries(S.G.ls)) if (ahora[k] !== v) localStorage.setItem(k, v) } catch (e) { }
  const b = document.getElementById('mcPartBarra'); if (b) b.remove();
  A = null;
  try { go(S.G.page === 'match' || S.G.page === 'newcareer' ? 'home' : S.G.page) } catch (e) { }
  S.G.overlays.forEach(([el, d]) => { el.style.display = d });
  try { if (S.cfg.alTerminar) S.cfg.alTerminar(S.res) } catch (e) { console.warn('MCPartido alTerminar', e) }
}
window.MCPartido = { jugar, terminar: () => terminar(), activo: () => !!A, estado: () => A ? { club: A.club, rival: A.rival, propio: A.propio, res: A.res, forzado: !!A.cfg.forzar } : null };
const st = document.createElement('style');
st.textContent = `#mcPartBarra{position:fixed;left:0;right:0;top:0;z-index:2147483000;display:flex;align-items:center;gap:10px;height:calc(40px + env(safe-area-inset-top));padding:env(safe-area-inset-top) 10px 0;background:linear-gradient(180deg,rgba(4,10,26,.96),rgba(4,10,26,.85));border-bottom:1px solid rgba(243,200,75,.35);font-family:"Barlow Semi Condensed",system-ui,sans-serif;color:#fff}
#mcPartBarra button{display:flex;align-items:center;gap:4px;height:30px;padding:0 12px;border-radius:16px;border:1.5px solid #f3c84b;background:rgba(6,11,22,.8);color:#fff;font:700 14px inherit;font-family:inherit;cursor:pointer}
#mcPartBarra b{flex:1;min-width:0;font:700 14px/1 inherit;font-family:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#f3c84b}
#mcPartBarra.fin button{background:linear-gradient(180deg,#ffe58f,#f3c84b 45%,#d99d1e);color:#160f02;border-color:#fff0b0}
body:has(#mcPartBarra) #match{padding-top:calc(40px + env(safe-area-inset-top))}`;
document.head.appendChild(st);
})();
