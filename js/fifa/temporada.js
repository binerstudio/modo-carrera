/* MODO CARRERA · «Estadio de noche» · TEMPORADA (tabla; copas la sigue otro agente en este mismo archivo)
   TABLA — diseno/objetivo/temporada-h.jpg y temporada-v.jpg (maqueta: S.temporada en diseno/pantallas2.js:82).
   Render nuevo (#enTp, hijo directo de #league) con el marcado de la maqueta y los datos que el juego ya calcula:
     tabla completa (MC12.leagueInfo().t = MC10L.table: en Apertura / Clausura, la mitad en juego; en la 2ª fase, los grupos)
     con la zona de cada club (mcZonasLiga + mcZonaTexto, js/carrera/etapa-a.js) como barra de color a la izquierda, la fila
     del equipo resaltada y la forma (r.form, últimos 5) en puntos · Próximo partido (MC12.calEvents: el primero sin jugar) ·
     Goleadores de la liga (mcWorld().stats[temporada].liga.g, los mismos de la vista Estadísticas).
   Solo en la vista «Tabla» (MC12.lg('table')): Resultados, Calendario, Estadísticas y Copas siguen en el #m12L de la 12.x.
   El #m12L queda vivo y oculto mientras se ve la tabla (las pruebas leen #league tr[class*=" z-"], #league .rf,
   #league .hdr .clb); de su fila .tt se lee qué vista está abierta (la misma que usa FX.sub para #enSub).
   Acciones (todas existían): club de otra fila → su ficha (td.cl: lo atiende js/plantel/ficha.js:180) · Próximo partido →
   FX.avanzar() (openMatch) · Goleadores → MC12.lg('scorers') · enlaces de la leyenda: Temporadas (MCTemporadas.abrir),
   Otras ligas (MCOtras.abrir), Internacional (MCInter.abrir): estaban en la cabecera del #m12L y no hay otro camino.
   No se dibuja (el juego no lo tiene): la hora del próximo partido.
   Se pinta solo: un MutationObserver sobre #league (el juego redibuja #m12L en cada cambio de vista) + la clase active de la
   página; cada parte se repinta solo si su HTML cambió. CSS: css/en/temporada.css (después de PORTADO:FIN).
   PARA COPAS: la vista 'cup' hoy no toca nada de acá (vista() devuelve 'cup' y tabla() esconde #enTp); sumá su render
   en pintar() con su propia raíz (por ejemplo #enCp) y su clase en #league, igual que en-tabla. */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const F = () => window.FX;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CAR = () => { try { return typeof career !== 'undefined' ? career : null } catch (e) { return null } };
const seguro = (f, d) => { try { const r = f(); return r == null ? d : r } catch (e) { return d } };
const pinta = (el, html) => { if (el && el.__h !== html) { el.__h = html; el.innerHTML = html; return true } return false };
const badge = (n, z) => seguro(() => F().badge(n, z), '');
const nom = n => seguro(() => mcShowName(n), n);
/* «M. Duarte» (como js/fifa/central.js y js/mc12-diseno.js:699) */
const corto = n => { n = String(nom(n) || '').trim().split(/\s+/); return n.length > 1 ? n[0][0] + '. ' + n.slice(1).join(' ') : n[0] };
const DIA = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/* vista abierta dentro de #league: la dice la fila .tt del #m12L (oculta), como FX.sub */
function vista() {
  const b = document.querySelector('#m12L .tt button.on'), m = b && /(?:lg|leagueTab)\('(\w+)'\)/.exec(b.getAttribute('onclick') || '');
  if (m) return m[1];
  return seguro(() => leagueView, 'table');
}

/* zona → barra de color: copas principales en verde, segundas en azul, terceras en azul tenue, ascenso en verde (tenue si
   la liga también reparte copas) y descenso en rojo. Las claves y los textos son los del juego (mcZonasLiga / mcZonaTexto). */
const ZORD = ['ucl', 'lib', 'uel', 'sud', 'uecl', 'po', 'rel'];
function zclase(z, todas) {
  if (z === 'ucl' || z === 'lib') return 'en-z1';
  if (z === 'uel' || z === 'sud') return 'en-z2';
  if (z === 'uecl') return 'en-z2 en-zt';
  if (z === 'po') return todas.some(x => x === 'ucl' || x === 'lib') ? 'en-z1 en-zt' : 'en-z1';
  if (z === 'rel') return 'en-z3';
  return '';
}
const forma = f => `<span class="en-fm">${(f || []).slice(-5).map(x => `<i class="${x === 'W' ? 'en-G' : x === 'L' ? 'en-P' : ''}" title="${x === 'W' ? 'Ganó' : x === 'L' ? 'Perdió' : 'Empató'}"></i>`).join('')}</span>`;

function hTabla(c, li) {
  const L = li.L, t = li.t, z = seguro(() => window.mcZonasLiga ? mcZonasLiga(c, t) : {}, {}), zs = Object.values(z);
  const fila = (r, i) => { const zc = zclase(z[r.name], zs), dg = (r.dg > 0 ? '+' : '') + r.dg, h = 'class="en-hv"';
    return `<tr class="${r.name === c.club ? 'en-yo' : ''}${i && r.grp != null && t[i - 1].grp !== r.grp ? ' en-gcut' : ''}"><td class="${zc}">${i + 1}</td><td class="cl">${badge(r.name, 18)}<b>${esc(r.name)}</b></td><td>${r.pj}</td><td ${h}>${r.g}</td><td ${h}>${r.e}</td><td ${h}>${r.p}</td><td ${h}>${r.gf}</td><td ${h}>${r.gc}</td><td>${dg}</td><td class="en-pts">${r.pts}</td><td class="en-hv">${forma(r.form)}</td></tr>` };
  const leg = ZORD.filter(k => zs.includes(k)).map(k => { const zc = zclase(k, zs); return `<span><i class="${zc}"></i>${esc(seguro(() => mcZonaTexto(k, c), k))}</span>` }).join('');
  const lk = (f, t) => `<button type="button" class="en-lk" onclick="${f}">${t}${F().I('der')}</button>`;
  return [`<table class="en-tb en-full"><thead><tr><th></th><th>CLUB</th><th>PJ</th><th class="en-hv">G</th><th class="en-hv">E</th><th class="en-hv">P</th><th class="en-hv">GF</th><th class="en-hv">GC</th><th>DG</th><th>PTS</th><th class="en-hv">FORMA</th></tr></thead><tbody>${t.map(fila).join('')}</tbody></table>`,
    `${leg}<span class="en-lks">${lk('MCTemporadas.abrir()', 'Temporadas')}${window.MCOtras ? lk('MCOtras.abrir()', 'Otras ligas') : ''}${window.MCInter ? lk('MCInter.abrir()', 'Internacional') : ''}</span>`];
}
function titulo(c, li) {
  const L = li.L, n = seguro(() => LEAGUES[c.country].nombre, '') || seguro(() => String(MC12.lgName(c.country)), c.country);
  const fase = L.fmt && L.fmt.apcl ? (L.stage === 'A' || L.stage === 'PA' ? 'Apertura' : 'Clausura') : L.stage === 'G' ? '2ª fase' : '';
  const tot = Math.max(L.total || 0, L.rounds.length), f = Math.min(c.round || 0, tot);
  return `<span class="en-tn">${esc(n)}${fase ? ` · ${fase}` : ''}</span><small>FECHA ${f} DE ${tot}</small>`;
}
function hProximo(c) {
  const ev = seguro(() => MC12.calEvents().filter(e => e && e.d && !e.played).sort((a, b) => a.d - b.d)[0], null);
  const cab = `<span class="en-ph" style="background-image:url(${F().fotoUrl('calendario', { m: true })})"></span><span class="en-tt">Próximo partido</span>`;
  if (!ev) return cab + '<span class="en-ts">No hay partidos pendientes esta temporada.</span>';
  const [a, b] = ev.home ? [c.club, ev.opp] : [ev.opp, c.club], d = ev.d;
  const que = ev.key === 'liga' ? ev.sub : [ev.comp, ev.sub].filter(Boolean).join(' · ');
  return `${cab}<span class="en-vs">${badge(a, 52)}<span>VS</span>${badge(b, 52)}</span><span class="en-ts">${esc(que)} · ${DIA[d.getDay()]} ${d.getDate()} de ${MES[d.getMonth()]}</span>`;
}
function hGoleadores(c) {
  const g = seguro(() => ((mcWorld().stats[c.season] || {}).liga || {}).g, {}) || {};
  const top = Object.entries(g).filter(x => x[1] && x[1][1] > 0).sort((a, b) => b[1][1] - a[1][1]).slice(0, 4);
  const cara = n => { const u = seguro(() => F().cara(n), null); return u ? `<i class="en-th en-cara" style="background-image:url(${esc(u)})"></i>` : '<i class="en-th"></i>' };
  return `<div class="en-hd">Goleadores</div>${top.map(([n, v]) => `<div class="en-lr${v[0] === c.club ? ' en-yo' : ''}">${cara(n)}<span>${esc(corto(n))}</span>${badge(v[0], 24)}<b>${v[1]}</b></div>`).join('') || '<p class="en-vac">Se completa a medida que se juegan las fechas.</p>'}`;
}

/* ===== TABLA ===== */
function tabla() {
  const sec = $('league'), c = CAR(); if (!sec || !c) return;
  let R = $('enTp');
  const li = sec.classList.contains('active') && vista() === 'table' ? seguro(() => MC12.leagueInfo(), null) : null;
  if (!li || !li.t || !li.t.length) { if (R && !R.hidden) R.hidden = true; if (sec.classList.contains('en-tabla')) sec.classList.remove('en-tabla'); return }
  let nuevo = false;
  if (!R) {
    R = document.createElement('div'); R.id = 'enTp'; R.className = 'en-r en-main en-s-temporada'; R.setAttribute('data-tema', 'fijo');
    R.innerHTML = `<div class="en-g2c en-tp"><div class="en-p en-tbp"><div class="en-hd en-tph"></div><div class="en-tbw"></div><div class="en-leg"></div></div>
 <div class="en-col en-hx"><button type="button" class="en-p en-tile en-npx en-noche" onclick="FX.avanzar()"></button><div class="en-p en-gl en-fill" role="button" tabindex="0" onclick="MC12.lg('scorers')" onkeydown="if(event.key==='Enter')this.click()"></div></div></div>`;
    sec.insertBefore(R, sec.firstChild); nuevo = true;
  }
  const visible = !R.hidden || nuevo;
  if (R.hidden) R.hidden = false; if (!sec.classList.contains('en-tabla')) sec.classList.add('en-tabla');
  const q = s => R.querySelector(s);
  pinta(q('.en-tph'), titulo(c, li));
  const w = q('.en-tbw'), [tb, leg] = hTabla(c, li);
  pinta(w, tb); pinta(q('.en-leg'), leg);
  pinta(q('.en-npx'), hProximo(c));
  pinta(q('.en-gl'), hGoleadores(c));
  /* en horizontal la tabla desliza dentro de su panel: al llegar, la fila del equipo queda a la vista */
  if (nuevo || !visible) {
    const fs = [...w.querySelectorAll('tbody tr')], yo = fs.findIndex(x => x.classList.contains('en-yo')), th = w.querySelector('thead'), hh = th ? th.offsetHeight : 0;
    let top = 0;
    if (yo >= 0 && w.scrollHeight > w.clientHeight + 1) { const rh = fs[0].offsetHeight || 31, cab = Math.floor((w.clientHeight - hh) / rh), i = Math.max(0, yo - Math.floor(cab / 2)); top = fs[i].offsetTop - hh }
    w.scrollTop = Math.max(0, top);   /* arranca justo en una fila, debajo de la cabecera de columnas */
  }
}

/* se repinta cuando el juego redibuja algo en #league (cambio de vista, fecha jugada) o la página se activa */
let pend = 0;
const pintar = () => { pend = 0; try { tabla() } catch (e) { console.warn('FX temporada', e) } };
const pedir = () => { if (!pend) pend = requestAnimationFrame(pintar) };
function vigilar() {
  const sec = $('league'); if (!sec || sec.__enTp) return; sec.__enTp = 1;
  new MutationObserver(ms => { if (ms.some(m => !(m.target.closest && m.target.closest('#enTp')))) pedir() }).observe(sec, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
}
const FXP = window.FXP = window.FXP || {};
FXP.temporada = pintar;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { vigilar(); pintar() }); else { vigilar(); pintar() }
})();
