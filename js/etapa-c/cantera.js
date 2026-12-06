/* ===== MODO CARRERA 12.22 · ETAPA C · RESERVA Y JUVENILES =====
   - Plantel de reserva (career.reserva) y juveniles de la cantera (career.academyPlayers, la misma lista de antes).
   - Juveniles nuevos cada temporada según la cantera: cuántos y qué tan buenos dependen del nivel de la academia
     del club (career.academy, se mejora en Instalaciones) y del nivel del club. Nombres con el estilo de cada país
     (nombres y apellidos de futbolistas reales de esa nacionalidad, combinados; nunca rótulos como "Prospecto 1").
   - Subir y bajar entre primera y reserva, subir juveniles y cederlos a otros clubes por una temporada (el cedido
     juega en ese club: aparece en su plantel y vuelve al terminar la temporada).
   Se guarda compacto (los juveniles y los de reserva sin los datos del partido; se completan al subir a primera). */
(function () {
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CAR = () => { try { return typeof career !== 'undefined' ? career : null } catch (e) { return null } };
const fold = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const hash = s => window.mcHash ? mcHash(String(s)) : 7;
const rng = seed => window.mcRng ? mcRng(seed) : Math.random;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const L = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { atras: L('<path d="M15 18l-6-6 6-6"/>') };
const MAX1 = 30, MAXR = 30, MAXJ = 24, MIN1 = 18;

function nac(c) { return String(c.country || 'Argentina').split(' · ')[0] }
/* nombres y apellidos de futbolistas reales de ese país, para combinarlos */
const POOLS = {};
function poolNombres(nat) { if (POOLS[nat]) return POOLS[nat]; const fn = [], ln = []; let d = { list: [] }; try { d = mcDB() } catch (e) { }
  d.list.forEach(o => { if (o.nat !== nat) return; const p = String(o.name).replace(/\s*\(.*\)$/, '').split(' '); if (p.length >= 2 && p[0].length > 2 && !/\./.test(p[0])) { fn.push(p[0]); ln.push(p[p.length - 1]) } });
  if (fn.length < 8) { const a = POOLS.__ar || poolNombres('Argentina'); return POOLS[nat] = a } return POOLS[nat] = { fn, ln } }
function nombre(nat, R, usados) { const P = poolNombres(nat); for (let k = 0; k < 30; k++) { const n = P.fn[Math.floor(R() * P.fn.length)] + ' ' + P.ln[Math.floor(R() * P.ln.length)];
    if (!usados.has(fold(n)) && !(window.mcIsFakePlayerName && mcIsFakePlayerName(n))) { usados.add(fold(n)); return n } } return null }
function fuerza(c) { try { return window.mcClubStrength ? mcClubStrength(c.club) : 65 } catch (e) { return 65 } }
/* cuántos juveniles y de qué nivel trae la cantera esta temporada */
function nivelCantera(c) { const a = clamp(+c.academy || 1, 1, 5), f = fuerza(c); return { a, n: 2 + a + (f >= 76 ? 1 : 0), base: 42 + a * 3 + Math.round((f - 62) * .25), pot: 10 + a * 3 } }
function generar(c, s) { const N = nivelCantera(c), R = rng(hash('cantera|' + c.id + '|' + s)), nat = nac(c), usados = new Set();
  [].concat(c.players || [], c.reserva || [], c.academyPlayers || []).forEach(p => usados.add(fold(p.name)));
  const pos = ['POR', 'DEF', 'DEF', 'MED', 'MED', 'DEL', 'DEL', 'DEF', 'MED', 'DEL'], out = [];
  for (let i = 0; i < N.n; i++) { const otra = R() < .12; let nn = nat; if (otra) { try { const l = (MC10 && MC10.META) ? Object.keys(MC10.META).filter(k => MC10.confOf(k) === MC10.confOf(nat)) : []; if (l.length) nn = l[Math.floor(R() * l.length)] } catch (e) { } }
    const name = nombre(nn, R, usados); if (!name) continue; const r = clamp(Math.round(N.base + (R() - .5) * 10), 38, 68), age = 16 + (R() < .45 ? 1 : 0);
    const pot = clamp(r + N.pot + Math.round(R() * 14), r + 4, 92); c.canteraN = (c.canteraN || 0) + 1;
    out.push({ id: 800000 + c.canteraN, name, pos: i === 0 && s % 2 === 0 ? 'POR' : pos[Math.floor(R() * pos.length)], rating: r, potential: pot, age, nat: nn, value: +(Math.max(.05, (pot - 55) * .04)).toFixed(2), wage: .1, contract: 3, cantera: s }) }
  return out }
/* juveniles nuevos (una vez por temporada) */
function intake(c, aviso) { if (!c) return []; c.academyPlayers = c.academyPlayers || []; c.reserva = c.reserva || []; if (c.canteraS === c.season) return [];
  c.canteraS = c.season; const nuevos = generar(c, c.season); c.academyPlayers.push(...nuevos);
  if (c.academyPlayers.length > MAXJ) { c.academyPlayers.sort((a, b) => (b.potential - a.potential)); c.academyPlayers.length = MAXJ }
  if (aviso !== false && nuevos.length) c.inbox.unshift(`🌱 Cantera: ${nuevos.length} juveniles nuevos (${nuevos.map(p => p.name + ' ' + p.pos).join(', ')}). Mirá Reserva y juveniles.`);
  return nuevos }
/* paso de una temporada para reserva, juveniles y cedidos */
function evolucion(p, extra) { const a = (p.age || 18) + 1, h = (hash(p.name + a) % 100) / 100; p.age = a;
  const d = a <= 18 ? 2 + Math.round(h * 4) : a <= 21 ? 1 + Math.round(h * 3) : a <= 26 ? Math.round(h * 2) : a <= 30 ? Math.round(h * 2 - 1) : -1 - Math.round(h * 2);
  const pot = p.potential || p.rating; p.rating = clamp(p.rating + d + (extra || 0), 30, Math.max(p.rating, Math.min(99, a <= 27 ? pot : p.rating + d))); if (p.value != null) p.value = +(Math.max(.02, p.value * Math.pow(1.15, d))).toFixed(2) }
function nuevaTemporada(c) { if (!c) return; c.reserva = c.reserva || []; c.academyPlayers = c.academyPlayers || [];
  /* cedidos vuelven a la reserva (jugaron: progresan un poco más) */
  c.reserva.forEach(p => evolucion(p)); c.academyPlayers.forEach(p => evolucion(p));
  const vuelven = []; (c.cedidos || []).filter(x => x.hasta <= c.season - 1).forEach(x => { evolucion(x.p, 1); c.reserva.push(x.p); vuelven.push(x.p.name + ' (' + x.club + ')');
    if (c.mkt && Array.isArray(c.mkt.extra)) c.mkt.extra = c.mkt.extra.filter(e => !(e.ced && fold(e.name) === fold(x.p.name))) });
  (c.cedidos || []).filter(x => x.hasta > c.season - 1).forEach(x => evolucion(x.p));
  c.cedidos = (c.cedidos || []).filter(x => x.hasta > c.season - 1); if (vuelven.length) c.inbox.unshift('↩ Volvieron de sus préstamos: ' + vuelven.join(', ') + '.');
  /* los juveniles de 19 pasan a la reserva */
  const suben = c.academyPlayers.filter(p => p.age >= 19); if (suben.length) { c.academyPlayers = c.academyPlayers.filter(p => p.age < 19); c.reserva.push(...suben); c.inbox.unshift('🎓 Pasan de juveniles a reserva: ' + suben.map(p => p.name).join(', ') + '.') }
  /* retiros y tope de la reserva */
  c.reserva = c.reserva.filter(p => !(p.age >= 36));
  if (c.reserva.length > MAXR) { c.reserva.sort((a, b) => b.rating - a.rating); const fuera = c.reserva.splice(MAXR); c.inbox.unshift('Quedaron libres de la reserva: ' + fuera.map(p => p.name).join(', ') + '.') }
  intake(c) }

/* ------------------------------------------------------------------ movimientos */
const compacto = p => ({ id: p.id, name: p.name, pos: p.pos, rating: p.rating, potential: p.potential || p.rating, age: p.age, nat: p.nat, value: p.value, wage: p.wage, contract: p.contract, full: p.fitness != null ? p : undefined });
function completo(c, p) { if (p.full) { const f = p.full; f.rating = p.rating; f.age = p.age; f.potential = p.potential; f.value = p.value; return f }
  const r = p.rating, pos = p.pos, i = (hash(p.name) % 17);
  return { id: Date.now() + Math.floor(Math.random() * 1000), name: p.name, pos, rating: r, potential: p.potential || r, age: p.age, nat: p.nat || '—', value: p.value, fitness: 95, morale: 78, goals: 0, assists: 0, apps: 0, contract: p.contract || 3, wage: p.wage || .2,
    number: Math.min(99, 30 + (c.players || []).length), pace: 55 + ((i * 7 + r) % 35), shooting: pos === 'DEL' ? r - 3 : 50 + ((i * 3 + r) % 25), passing: pos === 'MED' ? r - 3 : 50 + ((i * 5 + r) % 25), defending: pos === 'DEF' ? r - 3 : 40 + ((i * 5) % 25),
    stamina: 65 + ((i * 4) % 25), strength: 60 + ((i * 6) % 25), injury: null, personality: 'Profesional', foot: i % 4 ? 'Derecho' : 'Izquierdo', weakFoot: 2 + (i % 3), transferListed: false, cantera: p.cantera } }
function msg(t) { const o = document.getElementById('ecAviso'); if (o) o.remove(); const d = document.createElement('div'); d.id = 'ecAviso'; d.className = 'ecAviso'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600) }
function guardar() { try { if (window.mcClearGRL) mcClearGRL() } catch (e) { } try { save() } catch (e) { } }
function bajar(id) { const c = CAR(), i = c.players.findIndex(p => p.id === id); if (i < 0) return false; const p = c.players[i];
  if (c.players.length <= MIN1) { msg(`El primer equipo necesita al menos ${MIN1} jugadores.`); return false } if (p.pos === 'POR' && c.players.filter(x => x.pos === 'POR').length <= 2) { msg('El primer equipo necesita 2 arqueros.'); return false }
  if ((c.reserva || []).length >= MAXR) { msg('La reserva está completa.'); return false }
  c.players.splice(i, 1); (c.reserva = c.reserva || []).push(compacto(p)); try { if (window.mcReplaceUnavailable) mcReplaceUnavailable() } catch (e) { } guardar(); return true }
function subir(id, de) { const c = CAR(), L = de === 'j' ? (c.academyPlayers || []) : (c.reserva || []), i = L.findIndex(p => p.id === id); if (i < 0) return false;
  if (c.players.length >= MAX1) { msg(`El primer equipo ya tiene ${MAX1} jugadores.`); return false } const p = L.splice(i, 1)[0]; c.players.push(completo(c, p)); if (de === 'j') c.youthIntake = (c.youthIntake || 0) + 1; guardar(); return true }
function aReserva(id) { const c = CAR(), L = c.academyPlayers || [], i = L.findIndex(p => p.id === id); if (i < 0) return false; if ((c.reserva || []).length >= MAXR) { msg('La reserva está completa.'); return false } (c.reserva = c.reserva || []).push(L.splice(i, 1)[0]); guardar(); return true }
/* destinos para ceder: clubes de menor nivel (primero de tu país) */
function destinos(c, p) { const f = fuerza(c), out = []; let cl = []; try { cl = Object.keys(CLUBS).flatMap(k => (CLUBS[k] || []).map(x => [x, k])) } catch (e) { }
  const loc = nac(c); cl.forEach(([x, k]) => { if (x === c.club) return; let s = 60; try { s = mcClubStrength(x) } catch (e) { } const d = f - s; if (d < 3 || d > 18) return; out.push({ club: x, pais: k, s, prio: (k === c.country || k.startsWith(loc) ? 0 : 1) * 100 + Math.abs(d - (p.rating >= s ? 4 : 9)) }) });
  return out.sort((a, b) => a.prio - b.prio).slice(0, 4) }
function ceder(id, de, club) { const c = CAR(), L = de === 'p' ? c.players : de === 'j' ? (c.academyPlayers || []) : (c.reserva || []), i = L.findIndex(p => p.id === id); if (i < 0 || !club) return false;
  if (de === 'p' && c.players.length <= MIN1) { msg(`El primer equipo necesita al menos ${MIN1} jugadores.`); return false }
  const p = L.splice(i, 1)[0], cp = de === 'p' ? compacto(p) : p; c.cedidos = c.cedidos || []; c.cedidos.push({ p: cp, club, hasta: c.season });
  c.mkt = c.mkt || {}; c.mkt.extra = c.mkt.extra || []; c.mkt.extra.push({ id: 'ced' + cp.id, name: cp.name, club, pos: cp.pos, rating: cp.rating, age: cp.age, nat: cp.nat, value: cp.value, ced: 1 });
  c.inbox.unshift(`🤝 ${cp.name} se va cedido a ${club} hasta el final de la temporada.`); guardar(); return true }
function liberar(id, de) { const c = CAR(), L = de === 'j' ? (c.academyPlayers || []) : (c.reserva || []), i = L.findIndex(p => p.id === id); if (i < 0) return false; const p = L.splice(i, 1)[0]; c.inbox.unshift(`${p.name} quedó libre.`); guardar(); return true }

/* ------------------------------------------------------------------ pantalla */
const V = { tab: 'res', ced: null };
const fila = (p, acc) => `<div class="ecJug ecJ2"><div class="n"><b>${esc(p.name)}</b><small>${p.age} años${p.nat ? ' · ' + esc(p.nat) : ''}${p.cantera ? ' · cantera ' + p.cantera : ''}</small></div><span class="ps">${esc(p.pos)}</span><span class="gr">${p.rating}</span><span class="ps pt" title="Potencial">${p.potential || ''}</span><span class="acs">${acc}</span></div>`;
const b = (t, f) => `<button class="ac" onclick="${f}">${t}</button>`;
function cuerpo(c) { const N = nivelCantera(c), R = c.reserva || [], J = c.academyPlayers || [], C = c.cedidos || [];
  let h = `<div class="ecKpi"><div><small>Primer equipo</small><b>${c.players.length}</b></div><div><small>Reserva</small><b>${R.length}</b></div><div><small>Juveniles</small><b>${J.length}</b></div><div><small>Cantera</small><b>Nivel ${N.a}</b></div></div>`;
  const T = [['pri', 'Primera'], ['res', 'Reserva'], ['juv', 'Juveniles'], ['ced', 'Cedidos']];
  h += `<div class="ecTabs" role="tablist">${T.map(t => `<button role="tab" class="${V.tab === t[0] ? 'on' : ''}" onclick="MCCantera.tab('${t[0]}')">${t[1]}</button>`).join('')}</div>`;
  const cab = `<div class="ecJug ecJ2 cab"><span>Jugador</span><span>Pos</span><span class="gr">GRL</span><span class="pt">POT</span></div>`;
  if (V.ced) { const L = V.ced.de === 'p' ? c.players : V.ced.de === 'j' ? J : R, p = L.find(x => x.id === V.ced.id); if (p) { const D = destinos(c, p);
      return h + `<h2>Ceder a ${esc(p.name)}</h2><p class="ecNota">Clubes de menor nivel donde va a jugar. Vuelve al terminar la temporada.</p><div class="ecLst">${D.map(d => `<button class="ecIt" onclick="MCCantera.ceder(${p.id},'${V.ced.de}',${esc(JSON.stringify(d.club))})"><div class="t"><b>${esc(d.club)}</b><small>${esc(d.pais)} · nivel ${Math.round(d.s)}</small></div><span class="tag">Ceder</span></button>`).join('') || '<p class="vacio">No hay clubes disponibles.</p>'}</div><button class="ecBtn" onclick="MCCantera.noCeder()">Cancelar</button>` } V.ced = null }
  if (V.tab === 'pri') h += `<p class="ecNota">Bajá a la reserva a los que no vas a usar (mínimo ${MIN1} en primera).</p><div class="ecBox">${cab}${c.players.slice().sort((a, b) => b.rating - a.rating).map(p => fila(p, b('A reserva', `MCCantera.bajar(${p.id})`) + b('Ceder', `MCCantera.elegir(${p.id},'p')`))).join('')}</div>`;
  else if (V.tab === 'res') h += R.length ? `<div class="ecBox">${cab}${R.slice().sort((a, b) => b.rating - a.rating).map(p => fila(p, b('A primera', `MCCantera.subir(${p.id},'r')`) + b('Ceder', `MCCantera.elegir(${p.id},'r')`))).join('')}</div>` : '<p class="vacio">La reserva está vacía. Bajá jugadores del primer equipo o subí juveniles.</p>';
  else if (V.tab === 'juv') h += `<p class="ecNota">Cada temporada llegan ${N.n} juveniles (nivel de la academia ${N.a}; mejorala en Instalaciones). A los 19 pasan a la reserva.</p>` + (J.length ? `<div class="ecBox">${cab}${J.slice().sort((a, b) => b.potential - a.potential).map(p => fila(p, b('A primera', `MCCantera.subir(${p.id},'j')`) + b('A reserva', `MCCantera.aReserva(${p.id})`) + b('Ceder', `MCCantera.elegir(${p.id},'j')`))).join('')}</div>` : '<p class="vacio">No hay juveniles.</p>');
  else h += C.length ? `<div class="ecLst">${C.map(x => `<div class="ecIt"><div class="t"><b>${esc(x.p.name)}</b><small>${esc(x.p.pos)} · ${x.p.rating} · en ${esc(x.club)} hasta el final de ${x.hasta}/${String(x.hasta + 1).slice(-2)}</small></div></div>`).join('')}</div>` : '<p class="vacio">No tenés jugadores cedidos.</p>';
  return h }
function abrir() { const c = CAR(); if (!c) return; intake(c); let el = document.getElementById('ecCantera'); const y = el ? el.scrollTop : 0; if (el) el.remove();
  el = document.createElement('div'); el.id = 'ecCantera'; el.className = 'ebPan'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Reserva y juveniles');
  el.innerHTML = `<div class="ebIn"><header class="ebHd"><button class="bk" onclick="MCCantera.cerrar()" aria-label="Volver">${IC.atras}</button><h1>Reserva y juveniles</h1><span></span></header><div class="ebBody">${cuerpo(c)}</div></div>`;
  document.body.appendChild(el); el.scrollTop = y }
const re = r => { if (r !== false) abrir() };
window.MCCantera = { abrir, cerrar() { const e = document.getElementById('ecCantera'); if (e) e.remove() }, tab(t) { V.tab = t; V.ced = null; abrir() },
  bajar: id => re(bajar(id)), subir: (id, de) => re(subir(id, de)), aReserva: id => re(aReserva(id)), elegir(id, de) { V.ced = { id, de }; abrir() }, noCeder() { V.ced = null; abrir() },
  ceder(id, de, club) { V.ced = null; re(ceder(id, de, club)) }, liberar: (id, de) => re(liberar(id, de)), intake, nuevaTemporada, generar, nivelCantera, destinos, _ceder: ceder, _bajar: bajar, _subir: subir };

/* ---------- enganches ---------- */
/* temporada nueva: progresión, cedidos que vuelven y juveniles nuevos */
(function () { const o = window.mcNewSeason; if (typeof o !== 'function' || o.__cant) return; const w = function () { const c = CAR(), s0 = c && c.season; const r = o.apply(this, arguments);
    const fin = () => { try { const c2 = CAR(); if (c2 && c2.season !== s0) nuevaTemporada(c2) } catch (e) { console.warn('MCCantera', e) } };
    if (r && typeof r.then === 'function') return r.then(v => { fin(); return v }); fin(); return r }; w.__cant = 1; window.mcNewSeason = w })();
/* carrera nueva: la primera camada de juveniles */
(function () { const o = window.createCareer; if (typeof o !== 'function' || o.__cant) return; const w = function () { const r = o.apply(this, arguments); try { const c = CAR(); if (c && !c.__aparte) intake(c, false) } catch (e) { } return r }; w.__cant = 1; window.createCareer = w })();
(function () { const o = window.go; if (typeof o !== 'function' || o.__cant) return; const w = function () { try { MCCantera.cerrar() } catch (e) { } return o.apply(this, arguments) }; w.__cant = 1; window.go = w })();
})();
