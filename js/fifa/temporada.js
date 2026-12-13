/* MODO CARRERA · «Estadio de noche» · TEMPORADA (tabla y copas; copas: ver el bloque COPAS más abajo)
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
   COPAS (vista 'cup'): raíz propia #enCp y clase en-copa en #league; pintar() llama a tabla() y a copas(). */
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

/* ===== RESULTADOS (vista 'results': MC12.lg('results')) — sin objetivo propio: la misma composición de la Tabla (panel + Próximo
   partido + Goleadores); en el panel, los partidos de la fecha que muestra el juego (la de resultsHTML, js/mc12-diseno.js:912: su
   número se lee del #m12L oculto) con ‹ › → MC12.lgRound(∓1). Tocar un club abre su ficha (td.cl, js/plantel/ficha.js:180). */
function hResultados(c) {
  const L = c.league, b = document.querySelector('#m12L .nv b'), m = b && /(\d+)\s+de\s+(\d+)/.exec(b.textContent);
  if (!L || !m || !L.rounds[m[1] - 1]) return null;
  const r = m[1] - 1, n = +m[2], ui = L.teams.indexOf(c.club), T = i => L.teams[i];
  const fl = f => { const pl = f[2] != null; return `<tr class="${f[0] === ui || f[1] === ui ? 'en-yo' : ''}"><td class="cl en-lo"><b>${esc(T(f[0]))}</b>${badge(T(f[0]), 18)}</td><td class="en-mk"><b${pl ? '' : ' class="en-pj"'}>${pl ? f[2] + ' - ' + f[3] : 'vs'}</b></td><td class="cl">${badge(T(f[1]), 18)}<b>${esc(T(f[1]))}</b></td></tr>` };
  const bt = (d, i, t) => `<button type="button" class="en-nvb" onclick="MC12.lgRound(${d})" aria-label="${t}"${(d < 0 ? r <= 0 : r >= n - 1) ? ' disabled' : ''}>${F().I(i)}</button>`;
  const jug = L.rounds[r].some(f => f[2] != null);
  return [`<span class="en-tn">Resultados</span><span class="en-nv">${bt(-1, 'back', 'Fecha anterior')}<small>FECHA ${r + 1} DE ${n}</small>${bt(1, 'der', 'Fecha siguiente')}</span>`,
    `<table class="en-tb en-rs"><tbody>${L.rounds[r].map(fl).join('')}</tbody></table>`, `<span>${jug ? 'Resultados de la fecha' : 'Fecha por jugar'}</span>`];
}

/* ===== CALENDARIO y ESTADÍSTICAS (vistas 'calendar' y 'scorers') — sin objetivo propio. Raíz #enLv antes del #m12L:
   cabecera de sección (calendario / gol) con los enlaces Temporadas · Otras ligas · Internacional (estaban en la cabecera del #m12L).
   Calendario: el DOM del juego (calHTML, js/mc12-diseno.js:917 + MCCal de js/etapa-c/competiciones.js) sigue a la vista, con su
   cabecera vieja oculta y los componentes de la guía por CSS (las pruebas tocan #m12L .ci .sb, .ecSel .pri, .d.m). Estadísticas:
   los mismos cuatro rankings de mcScorersHTML (js/mc10-ui.js:159) en paneles con filas de lista; el #m12L queda oculto. */
function hStats(c) {
  const B = seguro(() => (mcWorld().stats[c.season] || {}).liga, null) || { g: {}, a: {}, cs: {} };
  const cara = n => { const u = seguro(() => F().cara(n), null); return u ? `<i class="en-th en-cara" style="background-image:url(${esc(u)})"></i>` : '<i class="en-th"></i>' };
  const fila = (i, n, club, val, sub) => `<div class="en-lr${club === c.club ? ' en-yo' : ''}"><em>${i}</em>${cara(n)}<span><b>${esc(nom(n))}</b><small>${esc(sub)}</small></span>${badge(club, 22)}<b class="en-val">${val}</b></div>`;
  const vac = '<p class="en-vac">Se completa a medida que se juegan las fechas.</p>';
  const top = (t, o, u) => `<div class="en-p en-stq"><div class="en-hd">${t}</div>${Object.entries(o || {}).sort((a, b) => b[1][1] - a[1][1]).slice(0, 15).map(([n, v], i) => fila(i + 1, n, v[0], v[1], v[0] + (u ? ' · ' + u : ''))).join('') || vac}</div>`;
  const pl = [...(c.players || [])].sort((a, b) => b.goals - a.goals).slice(0, 10);
  return top('Goleadores de la liga', B.g, 'goles') + top('Asistidores', B.a, 'asistencias') + top('Vallas invictas', B.cs, '') +
    `<div class="en-p en-stq"><div class="en-hd">Tu plantel</div>${pl.map((p, i) => fila(i + 1, p.name, c.club, p.goals, `${p.goals} goles · ${p.assists || 0} asist.`)).join('') || vac}</div>`;
}
function liga2() {
  const sec = $('league'), c = CAR(); if (!sec || !c) return;
  const v = sec.classList.contains('active') ? vista() : '', ok = v === 'calendar' || v === 'scorers';
  let R = $('enLv');
  sec.classList.toggle('en-cal', v === 'calendar'); sec.classList.toggle('en-est', v === 'scorers');
  if (!ok) { if (R && !R.hidden) R.hidden = true; return }
  if (!R) { R = document.createElement('div'); R.id = 'enLv'; R.setAttribute('data-tema', 'fijo'); R.innerHTML = '<div class="en-lvc"></div><div class="en-stg2"></div>' }
  const m = $('m12L'); if (R.nextSibling !== m || R.parentNode !== sec) sec.insertBefore(R, m || sec.firstChild);
  R.hidden = false; R.className = 'en-r en-lv en-s-' + (v === 'calendar' ? 'calendario' : 'estadisticas');
  const n = seguro(() => LEAGUES[c.country].nombre, '') || seguro(() => String(MC12.lgName(c.country)), c.country);
  const lk = (f, t) => `<button type="button" class="en-lk" onclick="${f}">${t}${F().I('der')}</button>`;
  const der = lk('MCTemporadas.abrir()', 'Temporadas') + (window.MCOtras ? lk('MCOtras.abrir()', 'Otras ligas') : '') + (window.MCInter ? lk('MCInter.abrir()', 'Internacional') : '');
  pinta(R.firstChild, v === 'calendar' ? F().cab('calendario', 'Calendario', `${n} · Temporada ${c.season}/${String(c.season + 1).slice(-2)}`, der)
    : F().cab('gol', 'Estadísticas', `${n} · Temporada ${c.season}/${String(c.season + 1).slice(-2)}`, der, 'center 40%'));
  pinta(R.lastChild, v === 'scorers' ? hStats(c) : '');
}

/* ===== TABLA ===== */
function tabla() {
  const sec = $('league'), c = CAR(); if (!sec || !c) return;
  let R = $('enTp');
  const v = vista(), li = sec.classList.contains('active') && (v === 'table' || v === 'results') ? seguro(() => MC12.leagueInfo(), null) : null;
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
  const q = s => R.querySelector(s), res = v === 'results' && hResultados(c);
  R.classList.toggle('en-s-resultados', !!res);
  pinta(q('.en-tph'), res ? res[0] : titulo(c, li));
  const w = q('.en-tbw'), [tb, leg] = hTabla(c, li);
  pinta(w, res ? res[1] : tb); pinta(q('.en-leg'), res ? res[2] + leg.slice(leg.indexOf('<span class="en-lks">')) : leg);
  if (R.__v !== v) { R.__v = v; if (res) w.scrollTop = 0; else if (visible) nuevo = true }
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

/* ===== COPAS (vista 'cup': MC12.lg('cup')) — diseno/objetivo/copas-h.jpg y copas-v.jpg (maqueta: S.copas, pantallas2.js:101).
   Raíz #enCp (hija de #league); el #m12L de la 12.x queda vivo y oculto: de su .cp2 se lee la copa elegida (select / h1) y
   sus tablas de grupos (.ea-copa, mcCopaTablas de js/carrera/etapa-a.js) se MUDAN a la derecha (no se duplican: las pruebas
   las cuentan). Datos: MC12.userComps / allComps (etapas, cruces, k.plan), MC12.calEvents (tu camino y tu próximo cruce),
   MC12.current. El orden del cuadro es el de bracketHTML (js/mc12-diseno.js:355) y la fecha de cada ronda, la del calendario
   del juego (roundDate, js/mc12-diseno.js:879, sobre stage.at o, para las rondas por sortear, k.plan como lo consume
   js/mc10-mundo.js:257,269). Acciones: tarjeta / segmentado → MC12.cupSel · Ver previa → FX.avanzar() (openMatch) ·
   línea de rondas y «Ver octavos…» → la ronda elegida en grilla (estado de la vista, FXP.copaFoco) · Ver el sorteo (de .ea-copa).
   No hay hora de partido en el juego: no se muestra. */
const MESC = MES.map(m => m.slice(0, 3)), pow2 = x => x > 0 && !(x & (x - 1));
const RCOR = [[/treintaidos/i, '32avos'], [/dieciseis/i, '16avos'], [/octavos/i, 'Octavos'], [/cuartos/i, 'Cuartos'], [/semi/i, 'Semis'], [/^final/i, 'Final'], [/grupo|liga/i, 'Grupos'], [/previa/i, 'Previa']];
const rcor = n => (RCOR.find(x => x[0].test(n)) || [0, String(n).split(' ')[0]])[1];
let foco = null, focoK = null;
function cuadro(k, c) {
  const kos = (k.stages || []).filter(s => s.type === 'ko' && s.ties && s.ties.length), ord = kos.map(s => s.ties.slice());
  for (let i = ord.length - 1; i > 0; i--) { const u = new Set(), o = []; ord[i].forEach(t => [t.a, t.b].forEach(n => { const s = n && ord[i - 1].find(x => x.w === n && !u.has(x)); if (s) { u.add(s); o.push(s) } })); ord[i - 1].forEach(x => { if (!u.has(x)) o.push(x) }); ord[i - 1] = o }
  const rd = r => { if (r == null) return null; const d = new Date(c.season, 7, 1); while (d.getDay()) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7 * r - 4); return d };
  const R = kos.map((s, i) => ({ name: s.name, st: s, ties: ord[i], d: rd(s.at && s.at[0]), hecha: s.ties.every(t => t.w) }));
  const u = kos[kos.length - 1];
  if (u && !k.champ) { let ix = k.pi || 0; for (let t = (u.ties.length + ((u.direct && u.direct.length) || 0)) / 2; pow2(t) && t >= 1; t /= 2) { R.push({ name: seguro(() => MC10W.koName(t * 2), t === 1 ? 'Final' : 'Ronda'), ties: Array(t).fill(null), d: rd(k.plan && k.plan[ix]), fut: 1 }); ix += k.kind === 'cup' || t === 1 ? 1 : 2 } }
  let f = R.findIndex(r => r.ties.length === 1), w0 = f;
  while (w0 > 0 && f - w0 < 3 && R[w0 - 1].ties.length === 2 * R[w0].ties.length) w0--;
  return { R, f, w0 };
}
const fcorta = d => d ? `${DIA[d.getDay()]} ${d.getDate()} ${MESC[d.getMonth()]}` : '';
const score = t => { if (t.agg) return t.agg; const l = t.legs && t.legs[0]; return l ? (l[0] === t.a ? [l[2], l[3]] : [l[3], l[2]]) : ['', ''] };
function cruceH(t, c, o) {
  const s = t ? score(t) : [], jug = t && t.legs && t.legs.length;
  const fila = (n, g, p) => n ? `<div class="${t.w === n ? 'en-w' : ''}">${badge(n, 15)}<span>${esc(n)}</span>${jug ? `<b>${g}${p != null ? `<sup>${p}</sup>` : ''}</b>` : ''}</div>` : '<div><span class="en-pd">Por definir</span></div>';
  const yo = t && (t.a === c.club || t.b === c.club), nota = !t || !t.w ? fcorta(o.d) : '';
  return `<div class="en-bm2${yo ? ' en-yo' : ''} ${o.pos || ''}">${o.in ? '<i class="en-ln"></i>' : ''}${t ? fila(t.a, s[0], t.pen && t.pen[0]) + fila(t.b, s[1], t.pen && t.pen[1]) : fila() + fila()}${nota ? `<small>${nota}</small>` : ''}</div>`;
}
function copaSel(c) {
  const all = seguro(() => MC12.allComps(), []), cp = document.querySelector('#m12L .cp2'), sel = cp && cp.querySelector('select'), h = cp && cp.querySelector('h1');
  const k = (sel && all.find(x => (x.id || x.name) === sel.value)) || (h && all.find(x => x.name === h.textContent.trim()));
  const mias = all.filter(x => x.teams && x.teams.includes(c.club));
  if (k && !mias.includes(k)) mias.push(k);
  return { k, mias };
}
function estado(k, c) {
  if (k.champ) return 'Campeón: ' + k.champ;
  const st = k.stages[k.stages.length - 1]; if (!st) return 'Por empezar';
  if (st.type !== 'ko') { const j = seguro(() => MC12.calEvents().filter(e => e.key === k.id && e.sub === st.name && e.played).length, 0); return st.name + (j && st.mds ? ` · Fecha ${j} de ${st.mds}` : '') }
  return st.name;
}
function copas() {
  const sec = $('league'), c = CAR(); if (!sec || !c) return;
  let R = $('enCp');
  const S = sec.classList.contains('active') && vista() === 'cup' && document.querySelector('#m12L .cp2') ? copaSel(c) : null;
  if (!S || !S.k) { if (R && !R.hidden) R.hidden = true; if (sec.classList.contains('en-copa')) sec.classList.remove('en-copa'); return }
  const k = S.k, V = F().vert(), q = s => R.querySelector(s);
  if (!R) { R = document.createElement('div'); R.id = 'enCp'; R.className = 'en-r en-main en-s-copas'; R.setAttribute('data-tema', 'fijo'); sec.insertBefore(R, sec.firstChild) }
  if (R.hidden) R.hidden = false; if (!sec.classList.contains('en-copa')) sec.classList.add('en-copa');
  if (R.__v !== V) { R.__v = V; R.__h = null;
    R.innerHTML = V ? '<div class="en-sg en-cpsg"></div><div class="en-p en-sh en-cph en-noche"></div><div class="en-p en-nx"></div><div class="en-p en-cpr"><div class="en-hd"></div><div class="en-cpb"></div><div class="en-cpgr"></div></div>'
      : '<div class="en-g2c en-cp"><div class="en-col en-cpl"><div class="en-cpts"></div><div class="en-p en-nx"></div></div><div class="en-p en-cpr"><div class="en-hd en-cph2"></div><div class="en-cpb"><div class="en-cpbr"></div><div class="en-cpgr"></div></div></div></div>' }
  if (focoK !== k.id) { foco = null; focoK = k.id }
  const B = cuadro(k, c), { R: Rs, f, w0 } = B, vis = f < 0 ? [] : Rs.slice(V && f - w0 === 3 ? w0 + 1 : w0, f + 1);
  const fo = foco != null && Rs[foco] && !vis.includes(Rs[foco]) ? foco : vis.length > 1 || !Rs.length ? null : act < 0 ? Rs.length - 1 : act;
  /* línea de rondas: las jugadas en amarillo, la actual con aro; cada una abre su ronda */
  const act = Rs.findIndex(r => !r.hecha), gr = (k.stages || []).filter(s => s.type !== 'ko'), g0 = gr[0], fut = [];
  /* fase de grupos sin cuadro todavía: las rondas que vienen, como el cuadro por jugarse de mcCopaTablas (etapa-a.js:1252) */
  if (g0 && !Rs.length && !k.champ) for (let n = g0.swiss ? (k.fmt === 'swiss' ? 16 : 8) : g0.groups.length * (g0.adv || 2); n >= 2; n /= 2) fut.push(seguro(() => MC10W.koName(n), ''));
  const stg = `<div class="en-stg">${gr.map(s => `<span class="${Rs.length || k.champ ? 'en-ok' : 'en-now'}">${esc(rcor(s.name))}</span>`).join('')}${Rs.map((r, i) => `<span role="button" tabindex="0" class="${k.champ || i < act || act < 0 ? 'en-ok' : i === act ? 'en-now' : ''}" onclick="FXP.copaFoco(${i})" title="${esc(r.name)}">${esc(rcor(r.name))}</span>`).join('')}${fut.map(n => `<span>${esc(rcor(n))}</span>`).join('')}</div>`;
  /* tarjetas por competición (h) o segmentado (v) */
  const ft = x => x.kind === 'cup' ? ['torneo', 'right 30%'] : x.kind === 'cont' ? ['victoria'] : ['selecciones'];
  if (V) {
    if (pinta(q('.en-cpsg'), S.mias.map(x => `<button type="button" class="${x === k ? 'en-on' : ''}" onclick="MC12.cupSel('${esc(x.id || x.name)}')">${esc(x.name)}</button>`).join('')) && window.MCMov) try { MCMov.marcador(q('.en-cpsg')) } catch (e) { }
    const cur = Rs[act], vivos = k.champ ? 0 : cur ? cur.ties.filter(Boolean).length * 2 + ((cur.st && cur.st.direct && cur.st.direct.length) || 0) : (k.teams || []).length;
    pinta(q('.en-cpr>.en-hd'), Rs.length ? 'Cuadro' : 'Grupos');
    pinta(q('.en-cph'), `${F().foto(ft(k)[0], { pos: ft(k)[1] })}<div class="en-tt">${esc(k.name)}</div><div class="en-ts">${esc(estado(k, c))}${vivos && cur && cur.ties[0] ? ` · quedan ${vivos} equipos` : ''}</div>${stg}`);
  } else {
    pinta(q('.en-cpts'), S.mias.map(x => `<button type="button" class="en-p en-tile en-ct en-noche${x === k ? ' en-on' : ''}" onclick="MC12.cupSel('${esc(x.id || x.name)}')">${F().foto(ft(x)[0], { pos: ft(x)[1], m: true })}<span class="en-tt">${esc(x.name)}</span><span class="en-ts">${esc(estado(x, c))}</span></button>`).join(''));
    pinta(q('.en-cph2'), `<span>${esc(k.name)} · ${Rs.length ? 'Cuadro' : 'Grupos'}</span>${stg}`);
  }
  /* tu camino (h) y tu próximo cruce */
  const ev = seguro(() => MC12.calEvents().filter(e => e && e.key === k.id), []), jug = ev.filter(e => e.played), nx = ev.filter(e => !e.played).sort((a, b) => a.d - b.d)[0];
  let h = V || !jug.length ? '' : `<div class="en-kick" style="margin-bottom:6px">Tu camino</div><div class="en-cam">${jug.slice(-4).map(e => `<div><em>${esc(rcor(e.sub).toUpperCase())}</em>${badge(e.opp, 16)}<span>${esc(e.opp)}</span><b class="en-r${e.res}">${e.gf} - ${e.ga}</b></div>`).join('')}</div>`;
  if (nx) {
    const st = (k.stages || []).find(s => s.name === nx.sub), [a, b] = nx.home ? [c.club, nx.opp] : [nx.opp, c.club], d = nx.d;
    const cu = seguro(() => MC12.current(), null), es = cu && cu.ev && cu.ev.compId === k.id && [cu.home, cu.away].includes(nx.opp);
    h += `<div class="en-kick">Tu próximo cruce · ${esc(nx.sub)}</div><div class="en-nxr">${badge(a, V ? 34 : 40)}<span>VS</span>${badge(b, V ? 34 : 40)}<div><b>${esc(a)} – ${esc(b)}</b><small>${DIA[d.getDay()]} ${d.getDate()} de ${MES[d.getMonth()]}${st && st.type === 'ko' ? ` · ${st.legs === 2 ? 'Ida y vuelta' : 'Partido único'}` : ` · ${nx.home ? 'Local' : 'Visitante'}`}</small></div></div><button type="button" class="en-btn en-y" onclick="FX.avanzar()">${es ? 'Ver previa' : 'Ir al próximo partido'}</button>`;
  } else h += `<div class="en-kick">Tu próximo cruce</div><p class="en-vac">${esc(k.champ ? 'Campeón: ' + k.champ : !(k.teams || []).includes(c.club) ? 'Tu club no juega esta copa.' : (x => x ? `Quedaste afuera en ${x.name.toLowerCase()}.` : '')(Rs.find(r => r.ties.some(t => t && t.w && (t.a === c.club || t.b === c.club) && t.w !== c.club))) || seguro(() => k.stages[k.stages.length - 1].direct.includes(c.club), 0) && Rs[act + 1] ? `Pasás directo a ${Rs[act + 1].name.toLowerCase()}.` : 'Sin partidos pendientes: se define en el próximo sorteo.')}</p>`;
  pinta(q('.en-nx'), h);
  /* el cuadro: de la ventana de rondas hasta la final, unidas con líneas; o la ronda elegida en grilla */
  const hb = V ? q('.en-cpb') : q('.en-cpbr');
  if (fo != null) {
    const r = Rs[fo];
    pinta(hb, `<div class="en-cpgh"><span>${esc(r.name)} · ${r.ties.length} cruce${r.ties.length > 1 ? 's' : ''}</span>${vis.length > 1 ? `<button type="button" class="en-lk" onclick="FXP.copaFoco(null)">Ver el cuadro${F().I('der')}</button>` : ''}</div><div class="en-cpg">${r.ties.map(t => cruceH(t, c, { d: r.d })).join('')}</div>`);
  } else if (vis.length > 1) {
    const pre = V && f - w0 === 3 ? Rs[w0] : null, cols = V ? ['1.3fr', '1.12fr', '.66fr'] : ['1.12fr', '1.12fr', '1fr', '.7fr'], fin = vis[vis.length - 1], ft0 = fin.ties[0];
    const col = (r, i) => i === vis.length - 1 ? `<div class="en-bc2 en-nof"><small class="en-rn">FINAL</small><div class="en-bfin2${ft0 && (ft0.a === c.club || ft0.b === c.club) ? ' en-yo' : ''}"><i class="en-ln"></i>${F().I('cup')}<b>${k.champ ? 'Campeón' : 'Final'}</b>${k.champ ? `<small>${esc(k.champ)}</small>` : ft0 ? `<small class="en-fx">${esc(ft0.a)}${ft0.legs && ft0.legs.length ? ` ${score(ft0).join(' - ')} ` : ' – '}${esc(ft0.b)}</small>` : ''}${!k.champ && fin.d && !(ft0 && ft0.w) ? `<small>${fin.d.getDate()} de ${MES[fin.d.getMonth()]}</small>` : ''}</div></div>`
      : `<div class="en-bc2" style="--n:${r.ties.length}"><small class="en-rn">${esc((V ? r.name.replace(/ de final$/i, '') : r.name).toUpperCase())}${r.ties.length > 4 && r.d && !r.hecha ? ` · ${fcorta(r.d)}` : ''}</small>${r.ties.map((t, j) => cruceH(t, c, { d: r.ties.length > 4 ? null : r.d, in: i > 0 || pre, pos: j % 2 ? 'en-b' : 'en-t' })).join('')}</div>`;
    pinta(hb, `<div class="en-bk2" style="grid-template-columns:${cols.slice(-vis.length).join(' ')}">${vis.map(col).join('')}</div>${pre ? `<button type="button" class="en-btn en-vb" onclick="FXP.copaFoco(${w0})">${F().I('back')}Ver ${esc(pre.name.toLowerCase())}</button>` : ''}`);
  } else pinta(hb, '');
  /* las tablas de grupos del juego (.ea-copa) se mudan acá: una sola copia en el DOM */
  const gs = q('.en-cpgr'), nueva = document.querySelector('#m12L .cp2 .ea-copa');
  if (nueva) { gs.textContent = ''; gs.appendChild(nueva) }
  gs.hidden = !gs.firstChild || fo != null;
  R.classList.toggle('en-cpsk', !Rs.length);
}

/* ===== MUNDO (#world: renderWorld de js/mc10-ui.js + worldDecor de js/mc12-diseno.js). Se conserva su DOM (las pruebas leen
   #world .mc4-club / .mc4-pl); se le pone la cabecera de sección con 'selecciones' (#enWc, en lugar del .m12-hero) y su fila de
   pestañas (#mc10WTabs: Torneos … Traspasos → mc10World(k)) pasa a ser una fila de sub-pestañas (.en-subs). El resto, en el CSS. */
function mundo() {
  const s = $('world'), c = CAR(); if (!s || !c) return;
  const t = $('mc10WTabs');
  if (!s.__enW) { s.__enW = 1; const o = new MutationObserver(pedir); o.observe(s, { childList: true }); if (t) o.observe(t, { childList: true }) }
  let R = $('enWc');
  if (!R) { R = document.createElement('div'); R.id = 'enWc'; R.className = 'en-r en-s-mundo'; R.setAttribute('data-tema', 'fijo') }
  if (s.firstChild !== R) s.insertBefore(R, s.firstChild);
  pinta(R, F().cab('selecciones', 'Mundo', `Mundo del fútbol · Temporada ${c.season}/${String(c.season + 1).slice(-2)}`));
  if (!t) return; t.classList.add('en-subs');
  const on = t.querySelector('button.on'); if (on && t.__on !== on.textContent) { t.__on = on.textContent; t.scrollLeft = Math.max(0, on.offsetLeft - t.offsetLeft - 70) }
}

/* se repinta cuando el juego redibuja algo en #league (cambio de vista, fecha jugada) o la página se activa */
let pend = 0;
const pintar = () => { pend = 0; try { tabla() } catch (e) { console.warn('FX temporada', e) } try { copas() } catch (e) { console.warn('FX copas', e) } try { liga2() } catch (e) { console.warn('FX liga', e) } try { mundo() } catch (e) { console.warn('FX mundo', e) } };
const pedir = () => { if (!pend) pend = requestAnimationFrame(pintar) };
function vigilar() {
  const sec = $('league'); if (!sec || sec.__enTp) return; sec.__enTp = 1;
  new MutationObserver(ms => { if (ms.some(m => !(m.target.closest && m.target.closest('#enTp,#enCp,#enLv')))) pedir() }).observe(sec, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  /* #world se crea la primera vez que se entra (ensureWorldPage, js/mc10-ui.js:89) */
  const m = sec.parentNode; if (m) new MutationObserver(() => { if ($('world') && !$('world').__enW) pedir() }).observe(m, { childList: true });
}
const FXP = window.FXP = window.FXP || {};
FXP.temporada = pintar;
FXP.copaFoco = i => { foco = i; pintar() };
addEventListener('resize', pedir);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { vigilar(); pintar() }); else { vigilar(); pintar() }
})();
