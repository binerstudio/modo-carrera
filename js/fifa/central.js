/* MODO CARRERA · «Estadio de noche» · CENTRAL
   La pantalla central de la carrera (#fxHub dentro de la página dashboard): barra del último correo con LEER, panel AVANZAR
   con el mes y los días de la semana, «Para seguir de cerca», red de fichajes, noticias, tabla y los cuatro accesos.
   Solo presentación, con los datos que el juego ya tiene. Se carga después de js/fifa/fifa.js y se cuelga de window.FX:
   FX.hub() (la llama despues() al entrar a dashboard), FX.avanzar(), FX.proximo(), FX.verJugador(), FX.diaLargo().
   (Mudanza desde js/fifa/fifa.js sin rediseño: el marcado nuevo de la maqueta lo pone el agente del área.) */
(function () {
'use strict';
const FX = window.FX; if (!FX) return;
const $ = id => document.getElementById(id);
const { esc, badge, I, foto, figura, sinLeer } = FX;
const CAR = () => { try { return typeof career !== 'undefined' ? career : null } catch (e) { return null } };
const toast = m => { try { window.xToast ? xToast(m) : alert(m) } catch (e) { } };

const DIA = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'], MES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
function proximo() {
  const c = CAR(); if (!c || !window.MC12) return null; let ev = [];
  try { ev = (MC12.calEvents ? MC12.calEvents(c) : []) || [] } catch (e) { ev = [] }
  ev = ev.filter(e => e && e.d).sort((a, b) => a.d - b.d); const nx = ev.find(e => !e.played);
  let cur = null; try { cur = MC12.current && MC12.current() } catch (e) { }
  return { ev, nx, cur };
}
function ventana(c) { return true }
function dias(P, c) {
  /* hoy, entrenamiento, mercado, entrenamiento, PARTIDO (el próximo de verdad) y descanso */
  const base = P && P.nx ? new Date(P.nx.d) : new Date(c.season, 7, 1); const d0 = new Date(base); d0.setDate(d0.getDate() - 3);
  const T = ['e', 'm', 'e', 'p', 'd'], out = [];
  for (let i = 0; i < 5; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i); out.push({ d, tipo: T[i], par: i === 3 && P ? P.nx : null }) }
  return out;
}
function seguir(c) {
  /* el mejor jugador joven (hasta 27 años) de los demás clubes de tu liga: sale de los planteles de la partida */
  let best = null;
  try { const li = MC12.leagueInfo(); const teams = ((li && li.L && li.L.teams) || []).filter(t => t !== c.club);
    teams.forEach(t => (window.rosterFor ? rosterFor(t) : []).forEach(r => { if (r && r[2] && (+r[3] || 30) <= 27 && (!best || r[2] > best.p.rating)) best = { p: { name: r[0], pos: r[1], rating: r[2], age: r[3] }, club: t } })) } catch (e) { }
  return best;
}
function mercadoTop(c) { const tr = (c.transferHistory || []).slice(-3).reverse(); return tr }
function hub() {
  const pg = $('dashboard'), c = CAR(); if (!pg || !c) return;
  let el = $('fxHub'); if (!el) { el = document.createElement('div'); el.id = 'fxHub'; pg.appendChild(el) }
  const P = proximo(), D = dias(P, c), msg = (c.inbox || [])[0], nl = sinLeer();
  const ev = { p: I('ball'), e: I('gym'), m: I('swap'), d: I('moon') };
  const evT = { p: 'Partido', e: 'Entrenamiento', m: 'Mercado', d: 'Descanso' };
  const li = (() => { try { return MC12.leagueInfo() } catch (e) { return null } })();
  /* tabla: tu equipo con 3 arriba y 3 abajo */
  let filas = ''; try { const T = li && li.t;
    if (T && T.length) { const ui = Math.max(0, li.pos); const a = Math.max(0, Math.min(T.length - 7, ui - 3));
      filas = T.slice(a, a + 7).map((r, i) => `<tr class="${r.name === c.club ? 'yo' : ''}"><td class="n">${a + i + 1}</td><td class="c"><span class="cl">${badge(r.name, 18)}<span>${esc(r.name)}</span></span></td><td>${r.pj}</td><td><b>${r.pts}</b></td></tr>`).join('') } } catch (e) { filas = '' }
  if (!filas) { const tb = document.querySelector('#m12DashTable table'); if (tb) filas = [...tb.querySelectorAll('tr')].slice(1, 8).map(tr => { const td = tr.querySelectorAll('td'); return `<tr class="${tr.classList.contains('you') ? 'yo' : ''}"><td class="n">${td[0] ? td[0].textContent : ''}</td><td class="c"><span class="cl">${td[1] ? td[1].innerHTML : ''}</span></td><td>${td[2] ? td[2].textContent : ''}</td><td><b>${td[4] ? td[4].textContent : ''}</b></td></tr>` }).join('') }
  const S = seguir(c); let ojo;
  if (S) { const p = S.p; ojo = `<div class="fx-panel fx-tile ojo" onclick="FX.verJugador('${esc(String(p.name).replace(/'/g, ''))}')" role="button" tabindex="0"><div class="fx-tx"><span class="fx-mini">Para seguir de cerca</span><h2 class="fx-h2" style="margin-top:6px">${esc(p.name)} – ${esc(S.club)}</h2></div>
     <div class="fx-art">${figura(p.name, S.club, '', 'silueta')}</div><div class="sts"><div><b>${p.rating}</b><small>Media</small></div><div><b>${esc(p.pos || '')}</b><small>Posición</small></div><div><b>${p.age || '—'}</b><small>Edad</small></div></div>
     <div class="dt">${esc(diaLargo(P && P.nx ? P.nx.d : new Date(c.season, 7, 1)))}</div><div class="fx-dots"><i class="on"></i><i></i><i></i><i></i><i></i></div></div>` }
  else ojo = `<div class="fx-panel fx-tile ojo" onclick="go('market')" role="button" tabindex="0"><div class="fx-tx"><span class="fx-mini">Para seguir de cerca</span><h2 class="fx-h2" style="margin-top:6px">Mercado de pases</h2><p class="fx-sub">Buscá jugadores para reforzar el plantel.</p></div>${foto('fichajes', { m: true })}</div>`;
  const tr = mercadoTop(c), nNuevos = (c.transferHistory || []).length;
  let news = []; try { news = (MC12.news ? MC12.news() : []).slice(0, 3) } catch (e) { news = [] }
  if (!news.length) news = (c.inbox || []).slice(0, 3).map(t => ({ title: t }));
  const mesTxt = (() => { const d = D[0].d; return MES[d.getMonth()] + ' ' + d.getFullYear() })();
  el.innerHTML = `
  <div class="fx-panel mail" onclick="FX.bandeja()" role="button" tabindex="0">${I('mail')}<div class="t"><b>${esc(c.club)} · Bandeja de entrada${nl ? ` (${nl})` : ''}</b><small>${esc(String(msg || 'Sin mensajes nuevos').replace(/^[^\wÁÉÍÓÚáéíóúÑñ¡¿]+/, ''))}</small></div><span class="ler">Leer</span></div>
  <button class="fx-panel av" onclick="FX.avanzar()"><div class="hd"><b>Avanzar</b><span>${mesTxt}</span></div>
   <div class="dias">${D.map(x => `<div class="dia" title="${evT[x.tipo]}${x.par ? ' · ' + esc(x.par.comp || '') : ''}"><b>${DIA[x.d.getDay()]}</b><small>${x.d.getDate()}</small><span class="ev ${x.tipo === 'p' ? 'p' : ''}">${ev[x.tipo]}</span></div>`).join('')}</div></button>
  ${ojo}
  <div class="fx-panel red" onclick="go('market')" role="button" tabindex="0"><h2 class="fx-h2">Red mundial de fichajes</h2>
   <svg class="mapa" viewBox="0 0 200 110" aria-hidden="true">${mapa()}</svg>
   <div class="cnt"><span><i></i>${nNuevos} Movimientos</span><span><i class="b"></i>${(c.negos || c.offers || []).length || 0} Ofertas</span></div>
   <div class="lst">${tr.length ? tr.map(t => `<div class="jr"><span class="ph">${figura(t.name || t.player, t.to || c.club)}</span><div><b>${esc(t.name || t.player || '')}</b><small><i></i>${esc(t.pos || '')} ${esc(t.from ? '· ' + t.from : '')}</small></div></div>`).join('')
     : `<p class="fx-sub" style="max-width:60%">El mercado ${ventana(c) ? 'está abierto' : 'abre en el próximo libro de pases'}. Tus ojeadores siguen a los mejores jugadores de cada liga.</p>`}</div></div>
  <div class="fx-panel not"><h2 class="fx-h2">Noticias</h2><div style="margin-top:8px">${news.map(n => `<div class="it" onclick="go('news')">${esc(String(n.title || n.tit || '').replace(/^[^\wÁÉÍÓÚáéíóúÑñ¡¿]+/, ''))}</div>`).join('')}</div></div>
  <div class="fx-panel tab" onclick="MC12.leagueTab('table')" role="button" tabindex="0"><h2 class="fx-h2">Tablas</h2><table class="fx-tbl"><tr><th class="n"></th><th class="c"></th><th>PJ</th><th>PTS</th></tr>${filas}</table><div class="fx-dots"><i class="on"></i><i></i><i></i></div></div>
  <div class="q">
   <button class="fx-panel fx-tile" onclick="go('tactics')"><div class="fx-tx"><h2>Tácticas</h2><p>Formación y plan de juego</p></div>${foto('tacticas', { m: true })}</button>
   <button class="fx-panel fx-tile" onclick="MC12.leagueTab('calendar')"><div class="fx-tx"><h2>Calendario</h2><p>Partidos y resultados</p></div>${foto('calendario', { m: true })}</button>
   <button class="fx-panel fx-tile" onclick="go('board')"><div class="fx-tx"><h2>Finanzas</h2><p>${esc(window.mcMoney ? mcMoney(c.budget) : '$' + c.budget + 'M')} · Directiva ${+c.board || 0}%</p></div>${foto('finanzas', { m: true })}</button>
   <button class="fx-panel fx-tile" onclick="go('advanced')"><div class="fx-tx"><h2>Academia</h2><p>Juveniles y cantera</p></div>${foto('academia', { m: true })}</button>
  </div>`;
  el.querySelectorAll('.fx-tile h2').forEach(h => h.classList.add('fx-h2'));
}
function diaLargo(d) { try { const s = d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); return s.charAt(0).toUpperCase() + s.slice(1) } catch (e) { return '' } }
/* mapa del mundo simplificado: puntos (sin texto) */
function mapa() {
  const R = ['....######.......########...', '..##########....###########.', '..#########....#############', '...#######.....############.', '....####........##########..', '.....###.........######.....', '.....####........####....##.', '......###.........##.....###', '.......##................##.', '.......#....................'];
  let s = ''; R.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '#') s += `<circle class="pt" cx="${8 + x * 6.8}" cy="${8 + y * 10}" r="2.2"/>` })); return s }
function avanzar() { try { if (window.MC12 && MC12.current && !MC12.current()) { toast('No hay partidos pendientes esta temporada'); return } openMatch() } catch (e) { try { openMatch() } catch (e2) { } } }
function verJugador(n) { try { if (window.mcFichaJugador && mcFichaJugador(n)) return } catch (e) { } go('market') }

Object.assign(FX, { hub, avanzar, proximo, verJugador, diaLargo });
/* si la central ya está abierta cuando carga este archivo, se dibuja */
try { if (CAR() && document.querySelector('#dashboard.active')) hub() } catch (e) { }
})();
