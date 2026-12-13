/* MODO CARRERA · «Estadio de noche» · PARTIDO: previa y alineaciones (#fxPrev en la página match mientras match.phase === 'pre')
   y final del partido (#fxFin cuando match.done). Solo presentación; el detalle está en css/en/partido.css. FXP.previa() (la llama
   FX.revisar(); dibuja la previa o el final), FXP.vista('previa' | 'ali'), FXP.jugar() (= mcVerPartido), FXP.camiseta(),
   FXP.estadio(), FXP.finTab('res' | 'est' | 'pts'), FXP.resumen(1 | 0). */
(function () {
'use strict';
const D = document, $ = id => D.getElementById(id), F = () => window.FX, esc = s => F().esc(s), R = Math.round;
const seg = (f, d) => { try { const v = f(); return v == null ? d : v } catch (e) { return d } };
const CAR = () => seg(() => career), MAT = () => seg(() => match);
const sur = n => { const s = String(seg(() => mcShowName(n), n) || '').trim().split(/\s+/); return s.length > 1 ? s.slice(1).join(' ') : s[0] };
const pinta = (e, h) => e.__h !== h && (e.__h = h, e.innerHTML = h, true);
const PC = { POR: '#F0A03C', DEF: '#4DA3FF', MED: '#3ECF6E', DEL: '#E5484D' }, CE = { Perfecto: 'en perfecto estado', Bueno: 'en buen estado' };
const BT = [['shirt', 'Camiseta', 'FXP.camiseta()'], ['stad', 'Estadio', 'FXP.estadio()'], ['whis', '¡A jugar!', 'FXP.jugar()'], ['board', 'Plan de juego', "go('tactics')"], ['gear', 'Ajustes', "window.MCCuenta?MCCuenta.abrir('ajustes'):go('more')"]];
let vis = 'previa';

/* [local, visitante]: m.home es siempre tu club y m.away el rival; m.venue dice quién es local de verdad */
function lados(m, c) {
  const yo = { o: 1, club: c.club || m.home, f: c.formation, g: m.grlO, xi: (m.own || []).map(x => { const p = x.p || x; return { name: p.name, pos: x.g || p.pos, role: x.role || x.g, r: seg(() => effRating(p, x.g), p.rating) } }) },
    el = { club: yo.club === m.home ? m.away : m.home, f: (m.tacR || {}).formation, g: m.grlR, xi: (m.riv || []).map(x => ({ name: x.name, pos: x.g || x.pos, role: x.role || x.g, r: x.r })) };
  return m.venue === 'a' ? [el, yo] : [yo, el];
}
/* colores del club que no son casi blanco ni casi negro: tiñen la figura y subrayan el nombre */
function col(club) { const k = seg(() => MCEscudo.colores(club), []).filter(h => { const n = parseInt(String(h).slice(1), 16), l = (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255; return l > .12 && l < .82 }); return [k[0] || '#C9CFCB', k[1] || k[0] || '#C9CFCB'] }
/* la figura: el primer delantero (si no, un medio); con foto del pack va la foto */
function fig(L, d) { const f = L.xi.find(x => x.pos === 'DEL') || L.xi.find(x => x.pos === 'MED') || L.xi[0] || {}, k = col(L.club), u = f.name && F().cara(f.name);
  return `<div class="en-fig en-${d}" style="--k:${k[0]};--k2:${k[1]}"><div class="en-im${u ? ' en-pk' : ''}">${u ? `<img src="${esc(u)}" alt="">` : ''}</div><div class="en-nm">${esc(sur(f.name || ''))}</div></div>` }
/* clima, césped, árbitro y química: los del evento «PREVIA» (js/motor/conexion.js) */
function ctx(m) { const t = String(((m.events || []).find(x => /PREVIA/.test(x.title || '')) || {}).msg || ''), g = r => (r.exec(t) || [])[1] || ''; return { t, cl: g(/Clima: ([^·.]+)/).trim(), ce: g(/Césped: ([^·.]+)/).trim(), ar: g(/Árbitro (\p{L}+)/u), qu: g(/(\d+) ?%/) } }
function comp(m, c) { const t = String(m.compLabel || 'Partido'); return m.__titulo || (/^LIGA/i.test(t) ? seg(() => MC12.lgName(c.country) + ' · ', '') + t.replace(/^LIGA\s*·\s*/i, '').replace(/^FECHA/i, 'Fecha') : t) }
/* el nombre del estadio solo existe para los clubes del ascenso (js/divisiones/registro.js) */
const est = (m, L) => m.venue === 'n' ? 'Cancha neutral' : seg(() => MC_DIVR.club.get(L.club).estadio) || 'Estadio de ' + L.club;
/* fuerza de cada línea según el motor, sobre copias (no le deja nada escrito al partido) */
const FZ = new WeakMap();
function fz(m) { if (!FZ.has(m)) FZ.set(m, seg(() => { const cp = a => a.map(e => Object.assign({}, e, { _at: 0, _inf: 0 })), t = { own: cp(m.own), riv: cp(m.riv), v2: m.v2 }; return [MCMotor.fuerzas(t, 'o'), MCMotor.fuerzas(t, 'r')] }, 0)); return FZ.get(m) }

function cuerpo(m, c, S, v) {
  const b = F().badge, t = ctx(m), fl = v ? '' : fig(S[0], 'l'), fr = v ? '' : fig(S[1], 'r');
  if (vis !== 'ali') return `<div class="en-pv">${fl}<div class="en-mid"><div class="en-cr">${b(S[0].club, 128)}<span>V</span>${b(S[1].club, 128)}</div><h3>${esc(comp(m, c))}</h3><p>${esc(est(m, S[0]))}${t.cl ? '<br>' + esc(t.cl + (t.ce ? ' · Césped ' + (CE[t.ce] || t.ce.toLowerCase()) : '')) : ''}</p></div>${v ? `<div class="en-figs">${fig(S[0], 'l')}${fig(S[1], 'r')}</div>` : fr}</div>`;
  const lin = (L, i) => `<div class="en-p en-lu"><div class="en-luh">${b(L.club, 34)}<div><b>${esc(L.club)}</b><small>${i ? 'Visitante' : 'Local'}${L.f ? ' · ' + esc(L.f) : ''}</small></div></div>${L.xi.slice(0, 11).map(x => `<div class="en-lur"><i style="background:${PC[x.pos] || PC.MED}"></i><em>${esc(x.role || '')}</em><span>${esc(sur(x.name))}</span><b>${R(x.r) || ''}</b></div>`).join('')}</div>`;
  let h = `<div class="en-pv en-al">${fl}<div class="en-lus">${lin(S[0], 0)}${lin(S[1], 1)}</div>${fr}</div>`;
  if (v) { const z = fz(m), a = z && z[S[0].o ? 0 : 1], d = z && z[S[0].o ? 1 : 0], K = F().kpi,
      stt = (l, x, y) => (x = R(x), y = R(y), x > 0 && y > 0 ? `<div class="en-stt"><span>${x}</span><div><small>${l}</small><i><u style="--v:${R(x / (x + y) * 100)}%"></u></i></div><span>${y}</span></div>` : ''),
      cmp = stt('MEDIA', S[0].g, S[1].g) + (z ? stt('ATAQUE', a.att, d.att) + stt('MEDIOCAMPO', a.mid, d.mid) + stt('DEFENSA', a.def, d.def) : ''),
      inf = (t.cl && K('CLIMA', t.cl)) + (t.ce && K('CÉSPED', t.ce)) + (t.ar && K('ÁRBITRO', t.ar)) + (t.qu && K('QUÍMICA', t.qu + ' %', t.qu > 50 ? 'en-g' : ''));
    h += `<div class="en-vo en-cmpw">${cmp ? `<div class="en-p en-cmp"><div class="en-hd">Comparación</div>${cmp}</div>` : ''}${inf ? `<div class="en-inf4">${inf}</div>` : ''}</div>` }
  return h;
}
/* ---------- FINAL DEL PARTIDO: #fxFin, primer hijo de la página match cuando match.done y ya se vio todo en la cancha ----------
   Todo sale del partido que el juego ya jugó: match.h / a (goles propios / del rival), los goles del relato (events[].gol),
   las estadísticas del motor (pos, shots, on, corners, fouls; H = tu club) y los puntajes de finishMatch (match.ratings). */
const FIN = new WeakMap(), TABS = [['res', 'Resumen'], ['est', 'Estadísticas'], ['pts', 'Puntajes']];
const finE = m => { let e = FIN.get(m); if (!e) FIN.set(m, e = { tab: 'res', res: 0 }); return e };
/* con el 2D: el final se muestra recién cuando terminaron las mejores jugadas y el marcador de la cancha llegó al del motor */
/* MOVIMIENTO.md, regla 11: el partido que se simula (mcSimEnd) llega al final sin coreografía. Si después se miran las mejores
   jugadas en la cancha (el final espera a que terminen: E.jug), el final sí trae su momento. Volver a entrar no lo repite (E.vio). */
const SIM = new WeakSet();
{ const o = window.mcSimEnd; if (typeof o === 'function' && !o.__fx) { const w = function () { const m = MAT(); if (m && !m.done) SIM.add(m); return o.apply(this, arguments) }; w.__fx = 1; window.mcSimEnd = w } }
function visto(m) { const T = window.MC2D; if (!T) return true; return seg(() => !(T.etiqueta && T.etiqueta(m)) && (!T.marcador || String(T.marcador(m)) === String([m.h, m.a])), true) }
const pl = (n, a, b) => n + ' ' + (n === 1 ? a : b);
function finHTML(m, c) {
  const b = F().badge, S = lados(m, c), yoL = !!S[0].o, res = m.h > m.a ? 'victoria' : m.h < m.a ? 'derrota' : 'empate';
  const g = yoL ? [m.h, m.a] : [m.a, m.h], lr = (o, r) => yoL ? [o, r] : [r, o], N = v => +v || 0;
  const gl = (m.events || []).filter(e => e && e.gol).map(e => `<span>${F().I('ball')}${esc(sur(e.gol.autor || ''))} ${esc(e.lbl != null ? e.lbl : e.min)}′</span>`).join('');
  const po = Math.round(N(m.pos) || 50), fil = [['POSESIÓN', po, 100 - po, ' %'], ['TIROS', N(m.shotsH), N(m.shotsA)], ['AL ARCO', N(m.onH), N(m.onA)], ['CÓRNERS', N(m.cornersH), N(m.cornersA)], ['FALTAS', N(m.foulsH), N(m.foulsA)]];
  const stt = fil.map(([l, o, r, u]) => { const [x, y] = lr(o, r); return `<div class="en-stt"><span>${x}${u || ''}</span><div><small>${l}</small><i><u style="--v:${x + y ? R(x / (x + y) * 100) : 50}%"></u></i></div><span>${y}${u || ''}</span></div>` }).join('');
  const Rt = m.ratings || {}, todos = [].concat(Rt.o || [], Rt.r || []).filter(x => x && x.name), fg = todos.slice().sort((a, z) => (z.rating || 0) - (a.rating || 0))[0];
  const club = x => x.side === 'o' ? S[yoL ? 0 : 1].club : S[yoL ? 1 : 0].club;
  let mvp = '';
  if (fg) { const u = F().cara(fg.name), d = [N(fg.gl) && pl(N(fg.gl), 'gol', 'goles'), N(fg.a) && pl(N(fg.a), 'asistencia', 'asistencias'), N(fg.sv) && pl(N(fg.sv), 'atajada', 'atajadas')].filter(Boolean);
    mvp = `<div class="en-p en-mvp en-noche"><div class="en-ph${u ? ' en-pk' : ''}" style="background-image:url(${esc(u || F().fotoUrl('jugador-busto', { m: F().vert() }))})"></div><div class="en-kick">Figura del partido</div><h4>${esc(sur(fg.name))}</h4><p>${esc((d.length ? d : [club(fg)]).join(' · '))}</p><div class="en-dia"><b>${(+fg.rating || 0).toFixed(1)}</b></div></div>` }
  const pts = (L, i) => { const l = (L.o ? Rt.o : Rt.r) || []; return l.length ? `<div class="en-ptl"><div class="en-luh">${b(L.club, 26)}<div><b>${esc(L.club)}</b><small>${i ? 'Visitante' : 'Local'}</small></div></div>${l.map(x => `<div class="en-lur"><i style="background:${PC[x.pos] || PC.MED}"></i><em>${esc(x.pos || '')}</em><span>${esc(sur(x.name))}</span><b>${(+x.rating || 0).toFixed(1)}</b></div>`).join('')}</div>` : '' };
  const ptsH = pts(S[0], 0) + pts(S[1], 1);
  return { res, h: `<div class="en-fin en-${res}"><div class="en-kick">Final del partido · ${esc(comp(m, c))}</div><h1>${res}</h1>
<div class="en-sco">${b(S[0].club, 96)}<b>${g[0]} - ${g[1]}</b>${b(S[1].club, 96)}</div>${gl ? `<div class="en-gls">${gl}</div>` : ''}
<div class="en-sg en-vo en-ftab" role="tablist">${TABS.map(t => `<button type="button" role="tab" data-t="${t[0]}" onclick="FXP.finTab('${t[0]}')">${t[1]}</button>`).join('')}</div>
<div class="en-f3"><div class="en-p en-fst"><div class="en-hd">Estadísticas</div>${stt}</div>${mvp}${ptsH ? `<div class="en-p en-fpt">${ptsH}</div>` : ''}</div>
<div class="en-fbt"><button type="button" class="en-btn" onclick="FXP.resumen(1)">Ver resumen</button><button type="button" class="en-btn en-y" data-pri onclick="mcMainAction()">Continuar</button></div></div>` };
}
let finT = 0;
function final(m, c, sec) {
  let el = $('fxFin'); const B = D.body;
  if (!m) { if (el) el.remove(); B.classList.remove('fx-final'); if (/^(victoria|derrota)$/.test(B.dataset.enFondo || '')) F().fondo(); return }
  const E = finE(m), nuevo = !el || el.__m !== m, M = window.MCMov;
  if (!el) { el = D.createElement('div'); el.id = 'fxFin'; el.setAttribute('data-tema', 'fijo'); sec.insertBefore(el, sec.firstChild) }
  else if (el !== sec.firstElementChild) sec.insertBefore(el, sec.firstChild);
  el.__m = m;
  const H = finHTML(m, c);
  if ((B.dataset.enFondo || '') !== (H.res === 'empate' ? '' : H.res)) F().fondo(H.res === 'empate' ? null : H.res);
  B.classList.toggle('fx-final', !E.res);
  if (E.res) { el.className = 'en-r en-finres'; pinta(el, `<button type="button" onclick="FXP.resumen(0)">${F().I('back')}Final del partido</button><b>${esc(H.h.match(/<b>(\d+ - \d+)<\/b>/)[1])}</b>`); return }
  el.className = 'en-r en-main en-s-final';
  const p = pinta(el, H.h), f3 = el.querySelector('.en-f3'), tb = el.querySelector('.en-ftab');
  if (!el.querySelector(`.en-f3>.en-${E.tab === 'est' ? 'fst' : E.tab === 'pts' ? 'fpt' : 'mvp'}`)) E.tab = el.querySelector('.en-mvp') ? 'res' : 'est';
  f3.dataset.tab = E.tab;
  tb.querySelectorAll('button').forEach(x => { const on = x.dataset.t === E.tab; x.classList.toggle('en-on', on); x.setAttribute('aria-selected', on) });
  if (M && (nuevo || p)) { if (nuevo) { M.momento('final', el, { resultado: H.res, derrota: H.res === 'derrota', rapido: !!E.vio || SIM.has(m) && !E.jug }); E.vio = 1 } M.marcador(tb); M.barras(f3) }
}
function previa() {
  const sec = $('match'), m = MAT(), c = CAR(), B = D.body; let el = $('fxPrev');
  const act = !!(sec && sec.classList.contains('active') && m && c), ver = act && m.phase === 'pre', hecho = act && !!m.done, E = hecho ? finE(m) : null, v = hecho && visto(m);
  let fin = v;
  /* «Mejores jugadas»: el partido se simula y recién después arranca la cancha. El final espera un cuadro a que arranque:
     si no, se vería el resultado antes que las jugadas */
  if (fin && !E.jug && !E.esp && m.ver && m.ver.modo === 'mejores') { E.esp = 1; fin = false; requestAnimationFrame(previa) }
  try { final(fin ? m : null, c, sec) } catch (e) { console.warn('FX final', e) }
  if (hecho && !v) E.jug = 1;   /* se están mirando las jugadas en la cancha */
  if (hecho && !fin && !finT) finT = setTimeout(() => { finT = 0; previa() }, 600);
  B.classList.toggle('fx-previa', ver || (fin && !finE(m).res));
  if (!ver) { if (el) el.remove(); if (B.dataset.enFondo === 'previa') F().fondo(); return }
  const ali = vis === 'ali', S = lados(m, c), M = window.MCMov, nuevo = !el;
  if (nuevo) { el = D.createElement('div'); el.id = 'fxPrev'; el.setAttribute('data-tema', 'fijo');
    const bt = BT.map((x, i) => `<button${i === 2 ? ' class="en-go" data-pri' : ''} onclick="${x[2]}"><span>${F().I(x[0])}</span>${x[1]}</button>`).join('');
    el.innerHTML = `<div class="en-band"></div><div class="en-ptabs" role="tablist"><button role="tab" onclick="FXP.vista('previa')">Previa</button><button role="tab" onclick="FXP.vista('ali')">Alineaciones</button></div><div class="en-pvc"></div><div class="en-rb">${bt}</div><nav class="en-dock">${bt}</nav><footer class="en-help"><button onclick="FX.volver()">${F().I('back')}Volver</button><span>MODO CARRERA 13</span></footer>`;
    sec.insertBefore(el, sec.firstChild) }
  if (B.dataset.enFondo !== 'previa') F().fondo('previa');
  el.className = 'en-r en-main en-s-' + (ali ? 'alineaciones' : 'previa');
  const k = el.children; pinta(k[0], `<b>${esc(S[0].club)}</b><i class="en-x"></i><b>${esc(S[1].club)}</b>`);
  k[1].querySelectorAll('button').forEach((b, i) => { const on = !i !== ali; b.classList.toggle('en-on', on); b.setAttribute('aria-selected', on) });
  const p = pinta(k[2], cuerpo(m, c, S, F().vert()));
  if (M && (nuevo || p)) { if (nuevo) M.momento('previa', el); M.marcador(k[1]); if (ali) M.barras(k[2]) }
}
const hoja = (t, h) => openModal(`<div class="en-r en-hj" data-tema="fijo"><h3>${esc(t)}</h3>${h}<div class="en-acts2"><button class="en-btn en-y" onclick="closeModal()">Aceptar</button></div></div>`);
Object.assign(window.FXP = window.FXP || {}, {
  previa,
  vista(v) { const a = vis, el = $('fxPrev'), M = window.MCMov; vis = v; if (M && el && a !== v) M.cambio(el.children[2], previa, { dir: v === 'ali' ? 1 : -1 }); else previa() },
  jugar() { try { mcVerPartido() } catch (e) { console.warn(e) } },
  /* final: pestañas del celular (Resumen / Estadísticas / Puntajes) y «Ver resumen» (la vista 13.0 del partido terminado:
     cancha, marcador, estadísticas, formaciones, tácticas y eventos; una barra arriba vuelve al final) */
  finTab(t) { const m = MAT(), el = $('fxFin'); if (!m || !el) return; const E = finE(m), a = E.tab, f3 = el.querySelector('.en-f3'), M = window.MCMov, o = TABS.map(x => x[0]);
    E.tab = t; if (M && f3 && a !== t) M.cambio(f3, previa, { dir: o.indexOf(t) > o.indexOf(a) ? 1 : -1 }); else previa() },
  resumen(si) { const m = MAT(); if (!m) return; finE(m).res = si ? 1 : 0; previa(); try { scrollTo(0, 0) } catch (e) { } },
  camiseta() { const m = MAT(), c = CAR(); if (!m || !c) return; const S = lados(m, c), u = seg(() => MCCamisetas.partido(S[0].club, S[1].club).usa, ''),
      kit = (L, o) => `<div>${F().camiseta(L.club, { num: 10 })}<b>${esc(L.club)}</b><small>${o}</small></div>`;
    hoja('Camisetas del partido', `<div class="en-kits">${kit(S[0], 'Titular · local')}${kit(S[1], (u === 'suplente' ? 'Suplente' : u === 'tercera' ? 'Tercera' : 'Titular') + ' · visitante')}</div><p>El visitante usa la camiseta que más contrasta con la del local.</p>`) },
  estadio() { const m = MAT(), c = CAR(); if (!m || !c) return; const S = lados(m, c);
    hoja(est(m, S[0]), `<div class="en-dat">${[...ctx(m).t.split(/[·.]/), S[0].o && 'Infraestructura: nivel ' + (+c.stadium || 1), comp(m, c)].map(x => x && x.trim() ? `<div>${esc(x.trim())}</div>` : '').join('')}</div>`) }
});
/* al menú del partido (lo arma y lo repinta js/partido2d/ver-partido.js) se le sacan los dibujitos de los títulos */
const sh = $('sheet'), sinDib = b => { const t = b.textContent.replace(/^[^\p{L}\d¿¡]+/u, ''); if (t !== b.textContent) b.textContent = t };
/* además, a dos ventanas de otros módulos se les ponen los componentes de la guía (solo dibujo): los cambios del partido
   (js/core/07-mc7-match.js) y el cierre de temporada (js/mc10-liga.js), que lleva la cabecera de sección con su foto:
   «victoria» si salió campeón o asciende, «derrota» si desciende, «calendario» si no */
function ventanas() {
  sh.querySelectorAll('.vp-op>b').forEach(sinDib);
  const h2 = sh.querySelector(':scope>.between>h2'), ey = sh.querySelector(':scope>.eyebrow'), cie = !!ey && /^FIN DE TEMPORADA/i.test(ey.textContent);
  sh.classList.toggle('en-cambios', !!h2 && /^(Cambios|Entra por)/.test(h2.textContent)); sh.classList.toggle('en-cierre', cie);
  if (!cie || sh.querySelector(':scope>.en-sh')) return;
  const h = sh.querySelector(':scope>h2'), c = CAR(), fil = [...sh.querySelectorAll('.statsrow')].map(r => r.textContent), cl = c && c.club;
  const f = fil.some(t => /Descend/.test(t)) ? 'derrota' : fil.some(t => /^Campe/.test(t) && cl && t.endsWith(cl)) || fil.some(t => /Ascend/.test(t)) ? 'victoria' : 'calendario';
  if (h) sinDib(h); ey.insertAdjacentHTML('beforebegin', F().cab(f, h ? h.textContent : '', ey.textContent.trim().replace(/\S+/g, (x, i) => i ? x.toLowerCase() : x[0] + x.slice(1).toLowerCase())));
}
if (sh) new MutationObserver(ventanas).observe(sh, { childList: true, subtree: true });

/* ---------- partido en vivo (#m12M lo repinta entero js/mc12-diseno.js en cada renderMatch: se decora después) ----------
   · entretiempo: #m12M.en-ht (el vestuario detrás del marcador, css/en/partido.css)
   · el resultado va en dos números (<i>) y, cuando uno cambia mientras se MIRA el partido (no al simular ni al saltar),
     MCMov.momento('gol'): el número rebota y el marcador toma un instante el color del club que marcó */
let GOL = null;
function vivo() {
  const box = $('m12M'), m = MAT(); if (!box || !m) return;
  box.classList.toggle('en-ht', m.phase === 'ht');
  const st = box.querySelector('.cl strong'); if (!st) return;
  const k = /^(\d+) - (\d+)$/.exec(st.textContent.trim()); if (!k) return;
  if (!st.firstElementChild) st.innerHTML = `<i>${k[1]}</i> - <i>${k[2]}</i>`;
  const s = [+k[1], +k[2]], a = GOL && GOL.m === m ? GOL.s : null; GOL = { m, s };
  if (!a || (a[0] === s[0] && a[1] === s[1])) return;
  const T = window.MC2D, mejores = seg(() => !!T.etiqueta(m)), M = window.MCMov;
  if ((m.done && !mejores) || SIM.has(m) && !mejores || s[0] + s[1] - a[0] - a[1] !== 1 || !M) return;
  const i = s[0] > a[0] ? 0 : 1, club = (m.venue !== 'a') === !i ? m.home : m.away;
  try { M.momento('gol', box.querySelector('.cl'), { num: st.children[i], color: col(club)[0] }) } catch (e) { }
}
{ const sec = $('match'); if (sec) new MutationObserver(vivo).observe(sec, { childList: true, subtree: true }) }

/* ---------- ventanas y momentos de otros módulos: solo el movimiento (MOVIMIENTO.md) ----------
   · «Tácticas y cambios» (js/carrera/etapa-a.js): MCMov.ventana al abrir; en el celular es hoja y se cierra arrastrándola
     (cada cambio de táctica repinta el panel entero: a la caja nueva se le vuelve a dar el arrastre); la salida, en css/en/partido.css
   · sorteo (#eaSorteo, js/carrera/etapa-a.js): el juego ya revela los cruces de a uno con su ritmo (MC_SORTEO_MS); a cada
     bolilla que cae se le da su entrada con MCMov.momento('sorteo') */
{ const P = window.MCPartidoPanel; if (P && P.abrir && !P.abrir.__en) { const o = P.abrir, w = function () { const ya = seg(() => P.abierto()), r = o.apply(this, arguments), M = window.MCMov, v = $('eaPanel');
      if (!ya && M && v && seg(() => P.abierto())) try { const pn = v.firstElementChild, hj = () => { const x = v.firstElementChild; if (x && F().vert()) M.hoja(x, { cerrar: () => P.cerrar() }) };
        M.ventana(pn, v); hj(); if (!v.__en) { v.__en = 1; new MutationObserver(hj).observe(v, { childList: true }) } } catch (e) { } return r }; w.__en = 1; P.abrir = w } }
const bolillas = ms => { const M = window.MCMov; if (M) ms.forEach(x => { const t = x.target; if (x.attributeName === 'class' && t.classList.contains('slot') && t.classList.contains('in') && !t.__en) { t.__en = 1; try { M.momento('sorteo', $('eaSorteo'), { bolillas: [t] }) } catch (e) { } } }) };
const sorteo = () => { const s = $('eaSorteo'); if (s && !s.__en) { s.__en = 1; new MutationObserver(bolillas).observe(s, { subtree: true, attributes: true, attributeFilter: ['class'] }) } return !!s };
if (!sorteo()) { const o = new MutationObserver(() => { if (sorteo()) o.disconnect() }); o.observe(D.body, { childList: true }) }
try { matchMedia('(max-width:600px)').addEventListener('change', previa) } catch (e) { }
})();
