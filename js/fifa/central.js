/* MODO CARRERA · «Estadio de noche» · CENTRAL (#fxHub, en la página dashboard)
   El marcado de la maqueta (diseno/index.html, S.central) con los datos que el juego ya tiene; solo presentación.
   correo → FX.bandeja() · AVANZAR → FX.avanzar() · «Para seguir de cerca» → FX.verJugador() · red de fichajes → go('market') ·
   noticias → go('news') · tabla y calendario → MC12.leagueTab() · accesos → go('tactics' | 'board' | 'advanced').
   En vertical la guía pide AVANZAR, correo, 2 noticias, tabla de 4 filas y los 4 accesos: «Para seguir de cerca» y la red de
   fichajes no van (el CSS los oculta).
   Va después de js/fifa/fifa.js y cuelga de window.FX: hub, avanzar, proximo, verJugador, diaLargo. CSS: css/en/central.css */
(function () {
'use strict';
const FX = window.FX; if (!FX) return;
const $ = id => document.getElementById(id), { esc, badge, I, fotoUrl } = FX;
const CAR = () => { try { return career } catch (e) { return null } };
const toast = m => { try { window.xToast ? xToast(m) : alert(m) } catch (e) { } };
const DIA = 'DOM,LUN,MAR,MIÉ,JUE,VIE,SÁB'.split(','), MES = 'ENE,FEB,MAR,ABR,MAY,JUN,JUL,AGO,SEP,OCT,NOV,DIC'.split(',');
const POSL = { POR: 'Arquero', DEF: 'Defensor', MED: 'Mediocampista', DEL: 'Delantero' };
const nom = n => { try { return mcShowName(n) } catch (e) { return n } };
const limpio = t => String(t || '').replace(/^[^\wÁÉÍÓÚáéíóúÑñ¡¿]+/, '');   /* sin el emoji del principio */
const pl = n => n === 1 ? '' : 's';
/* «T. Acosta» (js/mc12-diseno.js:699) y la sigla del marcador (js/partido2d/vista2d.js:604) */
const corto = n => { n = String(nom(n) || '').trim().split(/\s+/); return n.length > 1 ? n[0][0] + '. ' + n.slice(1).join(' ') : n[0] };
const sigla = n => String(n || '').replace(/^(Club |CA |CD |FC |AC |SS |RC |Real |Atlético |Deportivo )/i, '').slice(0, 3).toUpperCase();
const ph = (n, o) => `<span class="en-ph" style="background-image:url(${fotoUrl(n, o || { m: true })})"></span>`;
const B = 'button type="button" class="en-p ';

function proximo() {
  const c = CAR(); if (!c || !window.MC12) return null; let ev = [], cur = null;
  try { ev = MC12.calEvents(c).filter(e => e && e.d).sort((a, b) => a.d - b.d) } catch (e) { }
  try { cur = MC12.current() } catch (e) { }
  return { ev, nx: ev.find(e => !e.played), cur };
}
/* la semana de la 13.0: hoy (3 días antes del próximo partido, como Noticias), mercado, entrenamiento, PARTIDO y descanso */
function dias(P, c) {
  const d0 = P && P.nx ? new Date(P.nx.d) : new Date(c.season, 7, 1); d0.setDate(d0.getDate() - 3);
  return [...'emepd'].map((tipo, i) => { const d = new Date(d0); d.setDate(d0.getDate() + i); return { d, tipo, par: i === 3 && P ? P.nx : null } });
}
/* el mejor jugador de hasta 27 años de los otros clubes de tu liga; el potencial sale de la base del mercado */
function seguir(c) {
  let s = null;
  try { MC12.leagueInfo().L.teams.forEach(t => t !== c.club && rosterFor(t).forEach(r => { if (r && r[2] && (+r[3] || 30) <= 27 && (!s || r[2] > s.rating)) s = { name: r[0], pos: r[1], rating: r[2], age: r[3], club: t } })) } catch (e) { }
  if (s) try { s.pot = +mcDB().list.find(x => x.name === s.name && x.club === s.club).potential } catch (e) { }
  return s;
}
function hSeguir(s, cl) {
  const k = '<span class="en-kick">Para seguir de cerca</span><span class="en-nm">';
  if (!s) return `<${B}en-seg ${cl}" onclick="go('market')">${ph('fichajes')}${k}Mercado de pases</span><span class="en-cl">Buscá jugadores para reforzar el plantel.</span></button>`;
  const u = FX.cara(s.name), n = (v, t) => `<span><b>${v}</b><small>${t}</small></span>`;
  return `<${B}en-seg ${cl}" data-j="${esc(s.name)}" onclick="FX.verJugador(this.dataset.j)">${u ? `<span class="en-ph en-cara" style="background-image:url(${esc(u)})"></span>` : ph('jugador-silueta', { v: true, m: true })}${k}${esc(nom(s.name))}</span><span class="en-cl">${esc(s.club)} · ${POSL[s.pos] || esc(s.pos || '')}</span>
   <span class="en-nums">${n(s.rating, 'MEDIA')}${s.pot ? n(s.pot, 'POTENCIAL') : ''}${n(s.age || '—', 'EDAD')}</span><span class="en-dots"><i class="en-on"></i><i></i><i></i></span></button>`;
}
function hub() {
  const pg = $('dashboard'), c = CAR(); if (!pg || !c) return;
  let el = $('fxHub'); if (!el) { el = document.createElement('div'); el.id = 'fxHub'; pg.appendChild(el) }
  el.className = 'en-r en-main en-s-central'; el.dataset.tema = 'fijo';
  const P = proximo(), S = seguir(c), D = dias(P, c), nl = FX.sinLeer(), TH = c.transferHistory || [];
  /* AVANZAR: el nombre del partido es real (el rival); los otros días, el plan fijo de la 13.0 */
  const IC = { p: 'ball', e: 'gym', m: 'swap', d: 'moon' }, EV = { p: 'Partido', e: 'Entrenamiento', m: 'Mercado', d: 'Descanso' }, EN = { e: 'Entreno', m: 'Mercado', d: 'Descanso' };
  const dia = (x, i) => { const p = x.par, n = p ? 'vs ' + sigla(p.opp) : EN[x.tipo];
    return `<span class="en-day${i ? '' : ' en-on'}" title="${esc(EV[x.tipo] + (p ? ' · ' + [p.comp, p.sub, (p.home ? 'vs ' : 'en ') + p.opp].filter(Boolean).join(' · ') : ''))}"><b>${DIA[x.d.getDay()]}</b><small>${x.d.getDate()}</small><span class="en-ev">${I(IC[x.tipo])}${n ? `<span>${esc(n)}</span>` : ''}</span></span>` };
  /* red de fichajes: ofertas recibidas = las pendientes del mercado (pestaña Ofertas); movimientos = el historial */
  const of = (c.marketDeals || []).filter(d => d && d.status === 'PENDIENTE').length;
  const mov = x => { const d = String(x.detail || ''), al = /^ENTRADA/.test(d), pr = /^PR.STAMO/.test(d), a = (d.match(/^SALIDA a (.+?) ·/) || [])[1], j = al || pr ? (c.players || []).find(p => p.name === x.name) : 0, k = d.lastIndexOf('·');
    return `<span class="en-mvr">${badge(a || c.club, 22)}<span><b>${esc(corto(x.name))}</b> · ${esc(pr ? 'Préstamo' + (j ? ' · ' + j.pos : '') : j ? j.pos + ' · ' + j.age + ' años' : al ? 'Alta' : a ? 'a ' + a : 'Baja')}</span>${k < 0 ? '' : `<em>${esc(d.slice(k + 1).trim())}</em>`}</span>` };
  let news = []; try { news = MC12.news().slice(0, 3) } catch (e) { }
  if (!news.length) news = (c.inbox || []).slice(0, 3).map(t => ({ title: t }));
  /* tabla: 6 filas alrededor de tu equipo; en vertical se ven 4 (las otras llevan en-x) */
  let filas = '', liga = '';
  try { liga = LEAGUES[c.country].nombre.toUpperCase() } catch (e) { }
  try { const li = MC12.leagueInfo(), T = li.t, n = Math.min(6, T.length), a = Math.max(0, Math.min(T.length - n, li.pos - 2)), b = Math.max(a, Math.min(a + n - 4, li.pos - 1));
    filas = T.slice(a, a + n).map((r, i) => `<tr class="${r.name === c.club ? 'en-yo' : ''}${a + i < b || a + i > b + 3 ? ' en-x' : ''}"><td>${a + i + 1}</td><td>${badge(r.name, 18)}<span>${esc(r.name)}</span></td><td>${r.pj}</td><td>${r.pts}</td></tr>`).join('') } catch (e) { }
  const t = (ir, f, tit, sub) => `<${B}en-tile" onclick="${ir}">${ph(f)}<span class="en-tt">${tit}</span><span class="en-ts">${esc(sub)}</span></button>`;
  el.innerHTML = `<${B}en-mail fx-panel mail" onclick="FX.bandeja()">${I('mail')}<b>Bandeja de entrada${nl ? ` (${nl})` : ''}</b><span>${esc(limpio((c.inbox || [])[0] || 'Sin mensajes nuevos'))}</span><b class="en-leer">LEER</b></button>
  <div class="en-c1"><${B}en-av" onclick="FX.avanzar()"><span class="en-h"><span>Avanzar</span><small>${MES[D[0].d.getMonth()]} ${D[0].d.getFullYear()}</small></span><span class="en-days">${D.map(dia).join('')}</span></button>${hSeguir(S, '')}</div>
  <div class="en-c2"><${B}en-fx" onclick="go('market')">${ph('fichajes')}<span class="en-hd">Red mundial de fichajes</span><span class="en-badges"><span><i></i>${of} oferta${pl(of)} recibida${pl(of)}</span><span><i class="en-b"></i>${TH.length} movimiento${pl(TH.length)}</span></span>
   ${TH.length ? `<span class="en-mv">${TH.slice(-3).reverse().map(mov).join('')}</span>` : '<span class="en-mvt">El mercado está abierto. Tus ojeadores siguen a los mejores jugadores de cada liga.</span>'}</button>
   <div class="en-p en-cnw"><div class="en-hd">Noticias</div><div class="en-nw">${news.map(n => `<button type="button" onclick="go('news')">${n.kick ? `<small>${esc(n.kick)}</small>` : ''}<span>${esc(limpio(n.title))}</span></button>`).join('')}</div></div>
   <div class="en-p en-ctb" role="button" tabindex="0" onclick="MC12.leagueTab('table')" onkeydown="if(event.key==='Enter')this.click()"><div class="en-hd">Tablas</div><table class="en-tb"><tr><th></th><th>${esc(liga)}</th><th>PJ</th><th>PTS</th></tr>${filas}</table></div></div>
  <div class="en-c3">${t("go('tactics')", 'tacticas', 'Tácticas', [c.formation, c.style].filter(Boolean).join(' · ') || 'Formación y plan de juego')}${t("MC12.leagueTab('calendar')", 'calendario', 'Calendario', 'Partidos y resultados')}${t("go('board')", 'finanzas', 'Finanzas', (window.mcMoney ? mcMoney(c.budget) : '$' + c.budget + 'M') + ' · Directiva ' + (+c.board || 0) + '%')}${t("go('advanced')", 'academia', 'Academia', 'Juveniles y cantera')}</div>`;
  marcar(); const h = $('en-css-central'); if (h && !h.sheet) h.addEventListener('load', marcar, { once: true });
}
/* movimiento: el día marcado se desliza (MCMov.marcador); se vuelve a medir si cambia la ventana o si la hoja llega tarde */
function marcar() { try { const d = document.querySelector('#dashboard.active #fxHub .en-days'); if (d && window.MCMov) MCMov.marcador(d) } catch (e) { } }
addEventListener('resize', marcar);

function diaLargo(d) { try { d = d.toLocaleDateString('es-AR', { dateStyle: 'full' }); return d[0].toUpperCase() + d.slice(1) } catch (e) { return '' } }
function avanzar() { try { if (window.MC12 && MC12.current && !MC12.current()) { toast('No hay partidos pendientes esta temporada'); return } openMatch() } catch (e) { try { openMatch() } catch (e2) { } } }
function verJugador(n) { try { if (window.mcFichaJugador && mcFichaJugador(n)) return } catch (e) { } go('market') }

Object.assign(FX, { hub, avanzar, proximo, verJugador, diaLargo });
try { if (CAR() && document.querySelector('#dashboard.active')) hub() } catch (e) { }   /* si ya está abierta */
})();
