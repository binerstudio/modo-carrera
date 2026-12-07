/* ===== MODO CARRERA 12.23 · ETAPA D · CELEBRACIONES Y ANIMACIONES =====
   · Título ganado (liga, Apertura/Clausura, copa nacional, copa internacional): pantalla de celebración con el trofeo,
     confeti y colores del club, su escudo y el resumen de la campaña (partidos, goles, goleador y figura), tomados de la
     partida. Queda guardada en "Mis títulos" (sección Celebraciones) para volver a verla.
   · Ascenso, clasificación a una copa internacional y logro nuevo: animación corta (cartel que entra y se va).
   · Sorteo de cruces: usa la animación del sorteo de la etapa A (MCSorteoVer); sin animaciones, el sorteo se muestra completo.
   · Transiciones suaves entre pantallas y notificaciones. Configuración › Imágenes y animaciones › "Animaciones y
     transiciones" las apaga (celulares lentos); también se respeta "reducir movimiento" del sistema.
   Guardado: career.celeb = { v:1, k:[claves ya celebradas], l:[{k, comp, s, club, r:{pj,w,d,l,gf,gc,gol,fig}}] }.
   Una carrera de antes marca como vistos los títulos que ya tenía (no se celebran de golpe al actualizar). */
(function () {
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const C = () => { try { return career } catch (e) { return null } };
const W = () => { try { return window.mcWorld ? mcWorld() : (C() && C().world) } catch (e) { return null } };
const badge = (n, z) => { try { return window.clubBadge ? clubBadge(n, z) : '' } catch (e) { return '' } };
const colores = n => { try { const k = window.MCEscudo && MCEscudo.colores(n); if (k && k[0]) return k } catch (e) { } return ['#2a3550', '#e8e8e8'] };
const temp = s => s ? s + '/' + String(+s + 1).slice(-2) : '';
const lg = c => { try { return window.lgName ? lgName(c) : c } catch (e) { return c } };
const L = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { sube: L('<path d="M12 19V5M6 11l6-6 6 6"/>'), mundo: L('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>'), estrella: L('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'), copa: L('<path d="M8 4h8v5a4 4 0 01-8 0V4zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8 20h8M9 17h6"/>') };

/* ---------- animaciones: encendidas o no ---------- */
function animOn() { let u = {}; try { u = JSON.parse(localStorage.getItem('mc_settings_ui')) || {} } catch (e) { } if (u.anim === 0 || u.anim === false) return false; try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false } catch (e) { } return true }
function aplicarAnim() { const on = animOn(); document.documentElement.classList.toggle('md-sinanim', !on); if (!on && window.MC_SORTEO_MS == null) { window.MC_SORTEO_MS = 0; window.__mdSorteo0 = 1 } else if (on && window.__mdSorteo0) { delete window.MC_SORTEO_MS; window.__mdSorteo0 = 0 } }
aplicarAnim();
if (typeof window.sSave === 'function') { const o = window.sSave; window.sSave = function () { const r = o.apply(this, arguments); try { aplicarAnim() } catch (e) { } return r } }

/* ---------- títulos ---------- */
function estado(c) { c = c || C(); if (!c) return null; if (!c.celeb || c.celeb.v !== 1) { c.celeb = { v: 1, k: [], l: [] }; sembrar(c) } return c.celeb }
const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
/* títulos de la temporada actual que se pueden ver en la partida (ligas en curso y copas terminadas) */
function actuales(c) {
  const out = [], s = c.season, club = c.club;
  try { const Lg = c.league; (Lg && Lg.champs || []).forEach(x => { if (x && x.name === club) out.push({ k: 'L|' + s + '|' + fold(x.title), comp: lg(c.country) + (x.title ? ' · ' + x.title : ''), s, tipo: 'liga' }) }) } catch (e) { }
  try { const w = W(); ((w && w.comps && w.comps.list) || []).forEach(k => { if (k && k.champ === club && (!k.season || k.season === s)) out.push({ k: 'C|' + s + '|' + fold(k.name), comp: k.name, s, tipo: k.kind === 'cont' ? 'cont' : 'copa', comp_: k }) }) } catch (e) { }
  return out }
/* títulos que quedaron en el historial al cerrar la temporada (liga a una sola tabla) */
function delHistorial(c) {
  const out = [], w = W(), club = c.club; ((w && w.hist) || []).slice(0, 2).forEach(e => { if ((e.club || club) !== club) return;
    String(e.league || '').split(' · ').forEach(part => { const m = part.match(/^([^:]*):\s*(.*)$/), nom = (m ? m[2] : part).trim(), tt = m ? m[1].trim() : '';
      if (nom === club) out.push({ k: 'L|' + e.season + '|' + fold(tt), comp: lg(e.country) + (tt ? ' · ' + tt : ''), s: e.season, tipo: 'liga', hist: e }) }) });
  return out }
function sembrar(c) { const E = c.celeb; try { actuales(c).concat(delHistorial(c)).forEach(t => E.k.includes(t.k) || E.k.push(t.k)) } catch (e) { }
  try { ((W() || {}).hist || []).forEach(e => { if ((e.club || c.club) === c.club) String(e.league || '').split(' · ').forEach(part => { const m = part.match(/^([^:]*):\s*(.*)$/); if ((m ? m[2] : part).trim() === c.club) { const k = 'L|' + e.season + '|' + fold(m ? m[1].trim() : ''); E.k.includes(k) || E.k.push(k) } }) }) } catch (e) { } }

/* resumen de la campaña con los datos de la partida */
function resumen(c, s, t) {
  const H = (c.history || []).filter(h => h.season === s || (h.season == null && s === c.season));
  const comp = t && t.comp_ ? t.comp_ : null;
  let pj = 0, w = 0, d = 0, l = 0, gf = 0, gc = 0;
  H.forEach(h => { const mio = h.venue === 'a' ? [h.a, h.h] : [h.h, h.a]; if (mio[0] == null) return; pj++; gf += +mio[0] || 0; gc += +mio[1] || 0; if (h.result === 'W') w++; else if (h.result === 'D') d++; else l++ });
  const P = (c.players || []).slice(); let gol = null, fig = null;
  P.forEach(p => { if ((p.goals || 0) > 0 && (!gol || p.goals > gol[1])) gol = [p.name, p.goals] });
  P.forEach(p => { const v = (p.goals || 0) * 3 + (p.assists || 0) * 2 + (p.apps || 0) * 0.5; if (v > 0 && (!fig || v > fig[2])) fig = [p.name, (p.goals || 0) + (p.assists || 0), v] });
  /* si el goleador del club no está en el plantel (vendido), se busca en las estadísticas de la liga */
  if (!gol) { try { const B = ((W().stats || {})[s] || {}).liga || { g: {} }; Object.entries(B.g).forEach(([n, v]) => { if (v[0] === c.club && (!gol || v[1] > gol[1])) gol = [n, v[1]] }) } catch (e) { } }
  return { pj, w, d, l, gf, gc, gol, fig: fig ? [fig[0], fig[1]] : null } }

let cola = [], mostrando = false;
const fuera = c => !c || c.__aparte || !!(window.MCPartido && MCPartido.activo && MCPartido.activo());   /* torneo personalizado u online: no es la carrera */
function revisar(fuente) {
  const c = C(); if (!c || !c.club || fuera(c)) return []; const E = estado(c), nuevos = [];
  actuales(c).concat(delHistorial(c)).forEach(t => { if (E.k.includes(t.k)) return; E.k.push(t.k);
    const r = resumen(c, t.s, t); const it = { k: t.k, comp: t.comp, s: t.s, club: c.club, tipo: t.tipo, r }; E.l.unshift(it); nuevos.push(it) });
  if (E.k.length > 200) E.k.splice(0, E.k.length - 200); if (E.l.length > 50) E.l.length = 50;
  if (nuevos.length) { nuevos.slice().reverse().forEach(n => cola.unshift(['titulo', n])); siguiente() }   /* los títulos van antes que las animaciones cortas */
  return nuevos }

/* ---------- pantalla de celebración ---------- */
const TROFEO = (c1, c2) => `<svg class="mdTrofeo" viewBox="0 0 120 140" aria-hidden="true"><path d="M30 14h60v26c0 22-13 38-30 38S30 62 30 40z" fill="${c1}"/><path d="M30 22H14c0 18 8 28 20 30M90 22h16c0 18-8 28-20 30" fill="none" stroke="${c1}" stroke-width="7" stroke-linecap="round"/><rect x="54" y="76" width="12" height="22" fill="${c1}"/><rect x="36" y="98" width="48" height="12" rx="3" fill="${c2}"/><rect x="28" y="110" width="64" height="16" rx="3" fill="${c1}"/></svg>`;
function claro(hex) { const m = String(hex).replace('#', ''); if (m.length < 6) return false; const r = parseInt(m.slice(0, 2), 16), g = parseInt(m.slice(2, 4), 16), b = parseInt(m.slice(4, 6), 16); return (r * 299 + g * 587 + b * 114) / 1000 > 150 }
function celebrar(it) {
  cerrar(); const [c1, c2] = colores(it.club), r = it.r || {}, tx = claro(c1) ? '#111' : '#fff';
  const el = document.createElement('div'); el.id = 'mdCel'; el.className = 'mdCel'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Campeón: ' + it.comp);
  if (claro(c1)) el.classList.add('claro'); el.style.setProperty('--c1', c1); el.style.setProperty('--c2', c2); el.style.setProperty('--ctx', tx);
  el.innerHTML = `<canvas class="mdConf" aria-hidden="true"></canvas><div class="mdCelIn">
    <div class="mdCelTop"><div class="mdCelEsc">${badge(it.club, 64)}</div>${TROFEO(claro(c1) ? '#c9a227' : c2 && !/^#?f{3,6}$/i.test(c2) ? '#d8b23a' : '#d8b23a', c1)}<small>Campeón · ${esc(temp(it.s))} · números de la temporada</small><h1>${esc(it.comp)}</h1><p>${esc(it.club)}</p></div>
    <div class="mdCelRes"><div><b>${r.pj || 0}</b><small>Partidos</small></div><div><b>${r.w || 0}-${r.d || 0}-${r.l || 0}</b><small>G-E-P</small></div><div><b>${r.gf || 0}-${r.gc || 0}</b><small>Goles</small></div></div>
    <div class="mdCelPl">${r.gol ? `<div><small>Goleador</small><b>${esc(r.gol[0])}</b><span>${r.gol[1]} ${r.gol[1] === 1 ? 'gol' : 'goles'}</span></div>` : ''}${r.fig ? `<div><small>Figura</small><b>${esc(r.fig[0])}</b><span>${r.fig[1]} goles + asistencias</span></div>` : ''}</div>
    <div class="mdCelAcc"><button type="button" class="sec" onclick="MCCeleb.cerrar();MCTitulos&&MCTitulos.abrir()">Mis títulos</button><button type="button" class="pri" onclick="MCCeleb.cerrar()">Continuar</button></div></div>`;
  document.body.appendChild(el); if (animOn()) confeti(el.querySelector('.mdConf'), [c1, c2, '#d8b23a']);
  try { save() } catch (e) { } }
function confeti(cv, cols) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), W2 = cv.clientWidth || innerWidth, H2 = cv.clientHeight || innerHeight; cv.width = W2 * dpr; cv.height = H2 * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
  const n = Math.min(110, Math.round(W2 / 6)), P = Array.from({ length: n }, () => ({ x: Math.random() * W2, y: -20 - Math.random() * H2 * .5, vx: (Math.random() - .5) * 1.4, vy: 2 + Math.random() * 2.6, r: Math.random() * 6.3, vr: (Math.random() - .5) * .2, w: 5 + Math.random() * 5, h: 8 + Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now(); (function f(t) { if (!cv.isConnected) return; const k = t - t0; g.clearRect(0, 0, W2, H2); g.globalAlpha = k > 2600 ? Math.max(0, 1 - (k - 2600) / 900) : 1;
    P.forEach(p => { p.x += p.vx; p.y += p.vy; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore() });
    if (k < 3500) requestAnimationFrame(f); else g.clearRect(0, 0, W2, H2) })(t0) }
function cerrar() { const e = document.getElementById('mdCel'); if (e) { e.remove(); mostrando = false; setTimeout(siguiente, 250) } }

/* ---------- animación corta (ascenso, clasificación, logro) ---------- */
function flash(ic, kick, txt, club) {
  const el = document.createElement('div'); el.className = 'mdFlash'; el.setAttribute('role', 'status');
  el.innerHTML = `<span class="mdFlIc">${club ? badge(club, 34) : ic}</span><div><small>${esc(kick)}</small><b>${esc(txt)}</b></div>`;
  if (club) { const [c1] = colores(club); el.style.setProperty('--fl', c1) }
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => { el.classList.remove('in'); el.classList.add('out'); setTimeout(() => { el.remove(); mostrando = false; siguiente() }, animOn() ? 380 : 0) }, 2600) }
function siguiente() {
  if (mostrando || !cola.length) return; if (document.getElementById('mdCel') || document.querySelector('.mdFlash')) return;
  /* solo en las pantallas del modo carrera (nunca en torneos, online, cuenta ni el inicio): si no, espera */
  if (window.mdEnCarrera && !mdEnCarrera()) { setTimeout(siguiente, 1500); return }
  /* con otro panel abierto (torneos, configuración, fichas...) la celebración espera */
  if (cola[0] && cola[0][0] === 'titulo' && (window.mdOtroPanel ? mdOtroPanel('#mdCel') : otroPanel())) { setTimeout(siguiente, 1500); return }
  /* durante un partido en curso se espera a que termine */
  try { if (typeof match !== 'undefined' && match && !match.done && match.phase !== 'pre' && document.body.dataset.page === 'match') { setTimeout(siguiente, 1500); return } } catch (e) { }
  const [t, x] = cola.shift(); mostrando = true;
  if (t === 'titulo') celebrar(x); else flash(x.ic, x.kick, x.txt, x.club) }
function corta(kick, txt, ic, club, key) {
  const c = C(); if (c && fuera(c)) return false; if (key && c) { const E = estado(c); if (E.k.includes(key)) return false; E.k.push(key) }
  cola.push(['flash', { kick, txt, ic: ic || IC.estrella, club }]); siguiente(); return true }

/* logro nuevo: el cartel de logros de siempre (js/cuenta/datos.js) entra con la animación corta (ver css/etapa-d.css) */

/* ascenso (divisiones) y clasificación a copas internacionales, con los datos de la partida */
function revisarTemporada() {
  const c = C(); if (fuera(c)) return; const w = W() || {}, d = (w.dvLog || [])[0];
  if (d && d.mine && d.sube && d.s != null) corta('Ascenso', `${c.club} asciende a ${d.nom || 'la categoría superior'}`, IC.sube, c.club, 'A|' + d.s);
  try { ((w.comps && w.comps.list) || []).forEach(k => { if (k && k.kind === 'cont' && (k.teams || []).includes(c.club)) corta('Clasificación', `${c.club} juega la ${k.name} ${temp(c.season)}`, IC.mundo, null, 'Q|' + c.season + '|' + fold(k.name)) }) } catch (e) { } }

/* ---------- Mis títulos: sección "Celebraciones" ---------- */
function verGuardada(i) { const E = estado(); const it = E && E.l[i]; if (it) { try { MCTitulos.cerrar() } catch (e) { } celebrar(it) } }
if (window.MCTitulos && MCTitulos.abrir) { const oA = MCTitulos.abrir; MCTitulos.abrir = function () { const r = oA.apply(this, arguments); try { const c = C(), E = c && estado(c), box = document.querySelector('#ebTit .ebIn');
    if (box && E && E.l.length) box.insertAdjacentHTML('beforeend', `<section class="sec mdCelSec"><h2>Celebraciones</h2>${E.l.map((it, i) => `<button type="button" class="fila" onclick="MCCeleb.ver(${i})"><span class="cp">${IC.copa}</span><span class="tx"><b>${esc(it.comp)}</b><small>${badge(it.club, 16)}${esc(it.club)} · ${esc(temp(it.s))} · ${it.r ? it.r.pj + ' partidos, ' + it.r.gf + ' goles' : ''}</small></span><span class="n">Ver</span></button>`).join('')}</section>`) } catch (e) { } return r } }

/* ---------- ganchos ---------- */
const oAfter = window.mcAfterRound; window.mcAfterRound = function () { const r = typeof oAfter === 'function' ? oAfter.apply(this, arguments) : undefined; try { revisar() } catch (e) { } return r };
const oEnd = window.mcSeasonEnd; if (typeof oEnd === 'function') window.mcSeasonEnd = function (c) {
  /* antes del cierre (se reinician los goles de la temporada) se anota el resumen de los títulos ya visibles */
  try { revisar() } catch (e) { } const pre = (c && c.players || []).map(p => [p.name, p.goals || 0, p.assists || 0, p.apps || 0]), hist0 = (c && c.history || []).length;
  const r = oEnd.apply(this, arguments);
  try { const P = c.players || []; const bak = P.map(p => [p.goals, p.assists, p.apps]); const M2 = new Map(pre.map(x => [x[0], x]));
    P.forEach(p => { const x = M2.get(p.name); if (x) { p.goals = x[1]; p.assists = x[2]; p.apps = x[3] } });   /* resumen con los números de la temporada que terminó */
    revisar(); P.forEach((p, i) => { p.goals = bak[i][0]; p.assists = bak[i][1]; p.apps = bak[i][2] }) } catch (e) { }
  return r };
const oNew = window.mcNewSeason; if (typeof oNew === 'function') window.mcNewSeason = function () { const r = oNew.apply(this, arguments); const fin = () => { try { revisar(); revisarTemporada() } catch (e) { } }; if (r && typeof r.then === 'function') return r.then(x => { fin(); return x }); fin(); return r };
const oCreate = window.createCareer; if (typeof oCreate === 'function') window.createCareer = function () { const r = oCreate.apply(this, arguments); try { const c = C(); if (c) { c.celeb = null; estado(c) } } catch (e) { } return r };
/* las copas pueden terminar en fechas sin jornada de liga: se mira cada 2 s (barato) */
setInterval(() => { try { const c = C(); if (c && c.club) revisar() } catch (e) { } }, 2000);
/* otro panel a pantalla completa abierto encima (o un cambio de pantalla) cierra la celebración: queda en Mis títulos */
function otroPanel() { for (const n of document.body.children) { if (n.id === 'mdCel' || n.classList.contains('mdFlash') || n.id === 'mdPrensa') continue;
    try { const c = getComputedStyle(n); if (c.position === 'fixed' && c.display !== 'none' && c.visibility !== 'hidden' && n.offsetWidth >= innerWidth * .9 && n.offsetHeight >= innerHeight * .6) return true } catch (e) { } } return false }
try { new MutationObserver(ms => { if (!document.getElementById('mdCel')) return; for (const m of ms) for (const n of m.addedNodes) { if (n.nodeType !== 1 || n.id === 'mdCel' || n.classList.contains('mdFlash')) continue;
    if (n.id === 'mcTor' || n.matches('.ebPan,.mdPan,.modal,[role=dialog]') || (getComputedStyle(n).position === 'fixed' && n.offsetWidth >= innerWidth * .9)) { cerrar(); return } } }).observe(document.body, { childList: true }) } catch (e) { }
if (typeof window.go === 'function') { const oGo = window.go; window.go = function () { if (document.getElementById('mdCel')) cerrar(); return oGo.apply(this, arguments) } }

window.MCCeleb = { revisar, celebrar, cerrar, corta, ver: verGuardada, estado, resumen, animOn, aplicarAnim, revisarTemporada, _cola: () => cola.length };
})();
