/* ===== MODO CARRERA 12.23 · ETAPA D · CONFERENCIAS DE PRENSA =====
   Antes de los partidos importantes (clásicos, finales y semifinales, partidos decisivos del cierre de la liga) y después
   de algunos partidos (goleadas, clásicos, finales, derrotas que duelen y, de vez en cuando, uno cualquiera) el DT
   responde 2 o 3 preguntas con 3 respuestas cada una (confiado, prudente, desafiante, según la pregunta).
   Las respuestas cambian de verdad:
     · la moral del plantel (p.morale, la usa el motor del partido),
     · la confianza de la directiva (career.board),
     · el ánimo de la afición (career.prensa.afi, 0-100; se muestra en la conferencia y en la directiva).
   Algunas respuestas generan noticias (MCNoticias, tipo P). Las promesas se cobran: si antes de un partido se promete
   ganar y se pierde, la afición y la directiva lo notan después.
   Se puede saltear: el asistente responde de forma neutra (sin cambios).
   Guardado compacto: career.prensa = { v:1, afi, h:[[temporada, ronda, pre|post, tonos, dMoral, dDir, dAfi]], hechas:[claves], promesa } */
(function () {
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const C = () => { try { return career } catch (e) { return null } };
const M = () => { try { return typeof match !== 'undefined' ? match : null } catch (e) { return null } };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 };
const L = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { micro: L('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>') };

function estado(c) { c = c || C(); if (!c) return null; const P = c.prensa = c.prensa && c.prensa.v === 1 ? c.prensa : { v: 1, afi: 60, h: [], hechas: [], promesa: null }; if (typeof P.afi !== 'number') P.afi = 60; return P }
/* solo modo carrera: nunca en un partido de torneo personalizado ni de la liga online (carrera de mentira de partido-aparte.js) */
const aparte = (c, m) => { try { return !!((c && c.__aparte) || (m && m.__aparte) || (window.MCPartido && MCPartido.activo && MCPartido.activo()) || document.getElementById('mcPartBarra')) } catch (e) { return true } };
const rival = m => m.home === C().club ? m.away : m.home;
const clasico = m => { try { return window.MCClasicos && MCClasicos.es(m.home, m.away) } catch (e) { return null } };

/* ---------- ¿qué partido es? ---------- */
function contexto(m) {
  const c = C(), lab = String(m.compLabel || ''), d = clasico(m), fin = /\bFINAL\b/i.test(lab) && !/SEMI|CUARTOS|OCTAVOS/i.test(lab), semi = /SEMI/i.test(lab);
  let dec = null; try { const li = MC12.leagueInfo(); if (!m.ko && li && li.L && li.pos >= 0) { const tot = Math.max(li.L.total || 0, li.L.rounds.length), quedan = tot - (c.round || 0), n = li.t.length;
      if (quedan <= 3) { const lider = li.t[0], pts = li.row ? li.row.pts : 0; if (li.pos === 0 || (lider && lider.pts - pts <= 3)) dec = 'titulo'; else if (li.pos >= n - 3) dec = 'descenso' } } } catch (e) { }
  return { d, fin, semi, dec, ko: !!m.ko, lab, riv: rival(m) } }
function importante(m) { const x = contexto(m); return !!(x.d || x.fin || x.semi || x.dec) }
function postImportante(m) { const x = contexto(m), mio = m.home === C().club, gf = mio ? m.h : m.a, gc = mio ? m.a : m.h;
  return !!(x.d || x.fin || x.semi || Math.abs(gf - gc) >= 3 || (gc > gf && x.dec) || hash(C().season + ':' + C().round + ':' + x.riv) % 6 === 0) }

/* ---------- preguntas ---------- */
/* efectos: [moral, directiva, afición]; n: noticia (título, texto) o nada */
function preguntasPre(m) {
  const c = C(), x = contexto(m), r = x.riv, que = x.fin ? 'la final' : x.semi ? 'la semifinal' : x.d ? 'el ' + (x.d.nombre || 'clásico') : x.dec === 'titulo' ? 'un partido que define el campeonato' : x.dec === 'descenso' ? 'un partido clave para no descender' : 'el partido';
  const q = [];
  q.push({ q: `¿Cómo llega el equipo ${que.startsWith("el ") ? "al " + que.slice(3) : "a " + que} ante ${r}?`, o: [
    { t: 'confiado', l: 'Vamos a ganar. Estamos mejor que ellos.', e: [4, 0, 4], promesa: 1, n: [`"Vamos a ganar": el DT de ${c.club} se tiene fe ante ${r}`, `El entrenador de ${c.club} habló antes de ${que} y prometió una victoria.`] },
    { t: 'prudente', l: 'Partido a partido. Hay que respetarlos.', e: [1, 2, 0] },
    { t: 'desafiante', l: 'Que hablen ellos. Nosotros respondemos en la cancha.', e: [3, -1, 3], n: [`${c.club} no se guarda nada antes de enfrentar a ${r}`, `Declaraciones picantes del DT en la previa de ${que}.`] }] });
  if (x.d) q.push({ q: `Es un clásico. ¿Qué le dice a la gente?`, o: [
    { t: 'confiado', l: 'Que vengan a festejar.', e: [2, 0, 5], promesa: 1 },
    { t: 'prudente', l: 'Que nos alienten los 90 minutos.', e: [1, 1, 2] },
    { t: 'desafiante', l: 'Este partido no se juega, se gana.', e: [4, -2, 4], n: [`Clima de clásico: el DT de ${c.club} calentó la previa`, `"Este partido no se juega, se gana", dijo antes de recibir a ${r}.`] }] });
  else if (x.fin || x.semi) q.push({ q: '¿Siente presión por el resultado?', o: [
    { t: 'confiado', l: 'Ninguna. El grupo está preparado.', e: [3, 1, 2] },
    { t: 'prudente', l: 'La normal. Es una oportunidad enorme.', e: [1, 1, 1] },
    { t: 'desafiante', l: 'La presión la tienen ellos.', e: [3, -1, 3] }] });
  else q.push({ q: '¿Cambia algo en el equipo?', o: [
    { t: 'confiado', l: 'No. Confío en los que vienen jugando.', e: [3, 0, 1] },
    { t: 'prudente', l: 'Vamos a ver cómo llegan todos.', e: [0, 1, 0] },
    { t: 'desafiante', l: 'El que no rinda, sale.', e: [-3, 2, 1], n: [`Advertencia al plantel de ${c.club}`, '"El que no rinda, sale", avisó el entrenador antes de un partido decisivo.'] }] });
  q.push({ q: '¿Qué espera la directiva de este partido?', o: [
    { t: 'confiado', l: 'Lo mismo que yo: el triunfo.', e: [1, 2, 1], promesa: 1 },
    { t: 'prudente', l: 'Que el equipo compita con su idea.', e: [0, 1, 0] },
    { t: 'desafiante', l: 'Eso pregúntenselo a ellos.', e: [1, -4, 1], n: [`Tensión entre el DT y la directiva de ${c.club}`, `El entrenador esquivó una pregunta sobre la dirigencia antes de jugar con ${r}.`] }] });
  return q }
function preguntasPost(m) {
  const c = C(), x = contexto(m), mio = m.home === c.club, gf = mio ? m.h : m.a, gc = mio ? m.a : m.h, r = x.riv, res = gf > gc ? 'W' : gf === gc ? 'D' : 'L', mg = gf - gc;
  const q = [];
  if (res === 'W') q.push({ q: mg >= 3 ? `Goleada ${gf}-${gc} ante ${r}. ¿Qué le dejó?` : `Victoria ${gf}-${gc}. ¿Cómo la vio?`, o: [
    { t: 'confiado', l: 'Somos candidatos. Este equipo va por todo.', e: [3, 1, 4], n: [`"Vamos por todo": ${c.club} se ilusiona tras vencer a ${r}`, `El DT habló tras el ${gf}-${gc} y se animó a pensar en grande.`] },
    { t: 'prudente', l: 'Tres puntos. Mañana ya pensamos en el próximo.', e: [1, 2, 0] },
    { t: 'desafiante', l: 'Al que dudaba de nosotros, ahí tiene.', e: [2, -1, 3] }] });
  else if (res === 'D') q.push({ q: `Empate ${gf}-${gc} con ${r}. ¿Le alcanza?`, o: [
    { t: 'confiado', l: 'Merecimos ganar. Lo vamos a revertir.', e: [2, 0, 1] },
    { t: 'prudente', l: 'Es un punto. Hay cosas para corregir.', e: [0, 1, 0] },
    { t: 'desafiante', l: 'El arbitraje nos perjudicó.', e: [2, -2, 2], n: [`Enojo en ${c.club}: el DT apuntó contra el arbitraje`, `Tras el ${gf}-${gc} ante ${r}, el entrenador cuestionó al árbitro.`] }] });
  else q.push({ q: mg <= -3 ? `Derrota ${gf}-${gc}. ¿Qué pasó?` : `Cayeron ${gf}-${gc} ante ${r}. ¿Qué análisis hace?`, o: [
    { t: 'confiado', l: 'Fue un mal día. Este grupo se levanta.', e: [3, -1, 0] },
    { t: 'prudente', l: 'La responsabilidad es mía. Hay que trabajar.', e: [1, 2, 1], n: [`El DT de ${c.club} se hizo cargo de la derrota`, `"La responsabilidad es mía", dijo después de caer ante ${r}.`] },
    { t: 'desafiante', l: 'Algunos no estuvieron a la altura.', e: [-4, 1, 1], n: [`Palos al plantel después de caer con ${r}`, `El entrenador de ${c.club} apuntó contra algunos jugadores tras el ${gf}-${gc}.`] }] });
  q.push({ q: '¿Cómo está el vestuario?', o: [
    { t: 'confiado', l: 'Más unido que nunca.', e: [3, 0, 1] },
    { t: 'prudente', l: 'Tranquilo. Sabemos lo que hay que hacer.', e: [1, 1, 0] },
    { t: 'desafiante', l: 'Hay jugadores que tienen que dar más.', e: [-3, 1, 0] }] });
  if (x.d || x.fin || mg >= 3 || mg <= -3) q.push({ q: '¿Un mensaje para la afición?', o: [
    { t: 'confiado', l: 'Que sigan ilusionados: esto recién empieza.', e: [1, 0, 3] },
    { t: 'prudente', l: 'Gracias por el apoyo de siempre.', e: [0, 0, 2] },
    { t: 'desafiante', l: 'Que confíen o que no vengan.', e: [1, -2, -5], n: [`Polémica: el DT de ${c.club} le habló duro a la gente`, '"Que confíen o que no vengan", lanzó en conferencia.'] }] });
  return q }

/* ---------- aplicar ---------- */
function aplicar(e, c) {
  c = c || C(); const P = estado(c), [dm, dd, da] = e;
  if (dm) (c.players || []).forEach(p => { p.morale = clamp(Math.round((p.morale == null ? 70 : p.morale) + dm), 20, 99) });
  if (dd) c.board = clamp(Math.round((+c.board || 50) + dd), 5, 99);
  if (da) P.afi = clamp(Math.round(P.afi + da), 0, 100) }
function noticia(t, txt, tono, imp) { try { if (window.MCNoticias) MCNoticias.agregar('P', imp || 1, [t, txt, tono], 'P' + hash(t + C().season + C().round)) } catch (e) { } }

/* la promesa de ganar se cobra al terminar el partido */
function cobrarPromesa(m) { const c = C(), P = estado(c); if (!P || !P.promesa) return; const pr = P.promesa; if (pr.k !== clave(m)) return; P.promesa = null;
  const mio = m.home === c.club, gf = mio ? m.h : m.a, gc = mio ? m.a : m.h;
  if (gf > gc) { aplicar([1, 1, 2], c) }
  else if (gf < gc) { aplicar([-1, -2, -4], c); noticia(`Promesa incumplida en ${c.club}`, `El DT había prometido ganarle a ${rival(m)} y el equipo perdió ${gf}-${gc}. La gente no lo olvida.`, 'Promesa', 2) }
  else aplicar([0, -1, -1], c) }

const clave = m => C().season + ':' + (m.compLabel || '') + ':' + m.home + '-' + m.away;   /* no usa la ronda: cambia al terminar el partido */

/* ---------- panel ---------- */
let abierto = null;
function abrir(tipo, m) {
  m = m || M(); const c = C(); if (!c || !m || aparte(c, m)) return false; const P = estado(c), k = tipo + '|' + clave(m);
  if (P.hechas.includes(k)) return false;
  const Q = tipo === 'pre' ? preguntasPre(m) : preguntasPost(m), sel = Q.map(() => null);
  abierto = { tipo, m, k, Q, sel }; pintar(); return true }
function pintar() {
  const A = abierto; if (!A) return; const c = C(), P = estado(c), x = contexto(A.m), prev = document.getElementById('mdPrensa');
  const t = A.tipo === 'pre' ? 'Conferencia previa' : 'Conferencia posterior', sub = `${esc(A.m.home)} vs ${esc(A.m.away)}${x.d ? ' · clásico' : x.fin ? ' · final' : x.semi ? ' · semifinal' : x.dec ? ' · partido decisivo' : ''}`;
  const todas = A.sel.every(v => v != null);
  const h = `<div class="ebIn mdPrIn"><header class="ebHd"><span></span><h1>${t}</h1><span></span></header><div class="ebBody">
    <div class="mdPrCab">${IC.micro}<div><b>${sub}</b><small>Moral ${moral(c)} · Directiva ${Math.round(+c.board || 0)} · Afición ${P.afi}</small></div></div>
    ${A.Q.map((q, i) => `<section class="mdPrQ"><p>${esc(q.q)}</p><div class="mdPrOp" role="radiogroup">${q.o.map((o, j) => `<button type="button" role="radio" aria-checked="${A.sel[i] === j}" class="${A.sel[i] === j ? 'on' : ''}" onclick="MCPrensa._elegir(${i},${j})"><small>${o.t}</small>${esc(o.l)}</button>`).join('')}</div></section>`).join('')}
    <div class="mdPrAcc"><button type="button" class="sec" onclick="MCPrensa.saltear()">Saltear</button><button type="button" class="pri" data-pri ${todas ? '' : 'disabled'} onclick="MCPrensa.responder()">Responder</button></div>
    <p class="mdNota">Si la salteás, el asistente responde de forma neutra.</p></div></div>`;
  const el = prev || document.createElement('div'); el.id = 'mdPrensa'; el.className = 'ebPan mdPan mdPrensa'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', t);
  const y = prev ? prev.scrollTop : 0; el.innerHTML = h; if (!prev) document.body.appendChild(el); el.scrollTop = y }
const moral = c => { const l = (c.players || []).filter(p => p.morale != null); return l.length ? Math.round(l.reduce((a, p) => a + p.morale, 0) / l.length) : 70 };
function cerrar() { const e = document.getElementById('mdPrensa'); if (e) e.remove(); abierto = null }
function terminar(tonos, ef) {
  const A = abierto, c = C(), P = estado(c); if (!A) return null;
  P.hechas.push(A.k); if (P.hechas.length > 40) P.hechas.splice(0, P.hechas.length - 40);
  P.h.push([c.season, c.round, A.tipo, tonos, ef[0], ef[1], ef[2]]); if (P.h.length > 60) P.h.splice(0, P.h.length - 60);
  cerrar(); try { save() } catch (e) { } return ef }
function responder() {
  const A = abierto; if (!A || A.sel.some(v => v == null)) return null; const c = C(), P = estado(c), ef = [0, 0, 0]; let prom = 0, nota = null;
  const antes = { moral: moral(c), board: +c.board, afi: P.afi };
  A.Q.forEach((q, i) => { const o = q.o[A.sel[i]]; aplicar(o.e, c); if (o.promesa) prom = 1; if (o.n && !nota) nota = [o.n[0], o.n[1], o.t] });
  ef[0] = moral(c) - antes.moral; ef[1] = Math.round(+c.board - antes.board); ef[2] = P.afi - antes.afi;
  if (A.tipo === 'pre' && prom) P.promesa = { k: clave(A.m) };
  if (nota) noticia(nota[0], nota[1], nota[2][0].toUpperCase() + nota[2].slice(1), 1);
  const tonos = A.Q.map((q, i) => q.o[A.sel[i]].t[0]).join('');
  terminar(tonos, ef); aviso(ef); return ef }
function saltear() { if (!abierto) return null; return terminar('n', [0, 0, 0]) }
function aviso(ef) { const f = (n, v) => v ? `${n} ${v > 0 ? '+' : ''}${v}` : ''; const t = [f('Moral', ef[0]), f('Directiva', ef[1]), f('Afición', ef[2])].filter(Boolean).join(' · ');
  try { if (t) (window.MCAviso || xToast)(t) } catch (e) { } }

/* ---------- cuándo aparece ----------
   Se mira cada 0,7 s: la conferencia aparece solo si la previa (o el final) del partido queda en pantalla más de 1 s,
   así no interrumpe las simulaciones de varias fechas. */
let visto = '', desde = 0;
function vigilar() {
  try { if (abierto || window.MC_PRENSA_OFF) return; const c = C(), m = M(); if (!c || !m || aparte(c, m) || document.body.dataset.page !== 'match' || document.hidden) { visto = ''; return }
    if (document.querySelector('.modal.show, #modal.show, .mdCel, .mdPack') || (window.mdOtroPanel && mdOtroPanel('#mdPrensa'))) return;
    const fase = m.done ? 'post' : m.phase === 'pre' && !m.minute ? 'pre' : ''; if (!fase) { visto = ''; return }
    if (fase === 'post') cobrarPromesa(m);
    const k = fase + '|' + clave(m); if (k !== visto) { visto = k; desde = Date.now(); return }
    if (Date.now() - desde < 1000) return;
    if (fase === 'pre' ? importante(m) : postImportante(m)) abrir(fase, m); else estado(c).hechas.includes(k) || (estado(c).hechas.push(k)) } catch (e) { } }
setInterval(vigilar, 700);
/* al cambiar de pantalla: la conferencia posterior queda salteada (respuesta neutra); la previa se cierra y vuelve si se regresa a la previa */
function alSalir() { if (!abierto) return; if (abierto.tipo === 'post') saltear(); else cerrar() }
if (typeof window.go === 'function') { const oGo = window.go; window.go = function (id) { if (id !== 'match') alSalir(); return oGo.apply(this, arguments) } }
try { new MutationObserver(ms => { if (!abierto) return; for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.id !== 'mdPrensa' && (n.id === 'mcTor' || n.matches('.ebPan,.mdPan,.modal'))) { alSalir(); return } }).observe(document.body, { childList: true }) } catch (e) { }
/* si se simula sin ver el partido, la promesa se cobra igual al cerrar la fecha */
const oAfter = window.mcAfterRound; window.mcAfterRound = function (c) { const r = typeof oAfter === 'function' ? oAfter.apply(this, arguments) : undefined; try { const m = M(); if (m && m.done && !aparte(C(), m)) cobrarPromesa(m) } catch (e) { } return r };

window.MCPrensa = { abrir, cerrar, responder, saltear, aplicar, estado, importante, postImportante, contexto, moral, cobrarPromesa, preguntasPre, preguntasPost, abierta: () => !!abierto,
  _elegir(i, j) { if (!abierto) return; abierto.sel[i] = j; pintar() } };
})();
