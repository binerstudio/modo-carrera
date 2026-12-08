/* ===== MODO CARRERA 13.0 · DISEÑO "ESTADIO" · PANTALLAS (parte 2) =====
   Solo presentación, con los datos que el juego ya tiene:
   - PLANTEL (FC 26 + FIFA 15 Squad): cancha en perspectiva con cartas (media arriba a la derecha, barra de estado
     físico abajo), suplentes en grilla y ficha del jugador elegido (posiciones, media/potencial, forma, moral, estado
     físico, atributos con ± contra el promedio del plantel, edad, pie hábil y estrellas del pie malo). En vertical la
     ficha sube desde abajo como una hoja.
   - PREVIA DEL PARTIDO (PES 2012): barra LOCAL ╳ VISITANTE, figura de cada equipo (foto del pack o camiseta),
     escudo V escudo y 5 botones circulares: CAMISETA, ESTADIO, ¡A JUGAR!, PLAN DE JUEGO y AJUSTES.
   - ALINEACIONES (PES 2013): dos columnas enfrentadas con los titulares (posición en color + nombre), con la
     competición y el escudo arriba de cada una.
   ¡A JUGAR! hace lo mismo que COMENZAR PARTIDO (mcVerPartido). */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const F = () => window.FX;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CAR = () => { try { return typeof career !== 'undefined' ? career : null } catch (e) { return null } };
const MAT = () => { try { return typeof match !== 'undefined' ? match : null } catch (e) { return null } };
const badge = (n, z) => { try { return window.clubBadge ? clubBadge(n, z) : '' } catch (e) { return '' } };
const nm = n => { try { return window.mcShowName ? mcShowName(n) : n } catch (e) { return n } };
const sur = n => { const s = String(nm(n) || '').trim().split(/\s+/); return s.length > 1 ? s.slice(1).join(' ') : s[0] };
const vert = () => matchMedia('(max-width:760px),(orientation:portrait) and (max-width:900px)').matches;

/* ================= PLANTEL ================= */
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
  /* cartas: camiseta con el número si no hay foto del pack */
  Q.querySelectorAll('.pcd').forEach(b => { const i = idxDe(b), p = c.players[i]; const fo = b.querySelector('.fo'); if (!fo || !p) return;
    if (!fo.querySelector('img,.fx-kit')) fo.innerHTML = F().camiseta(c.club, { num: p.number || '' });
    if (p.injury && !b.querySelector('.fx-inj')) b.insertAdjacentHTML('beforeend', '<span class="fx-inj" title="Lesionado">+</span>') });
  /* ficha del jugador elegido */
  const sel = Q.querySelector('.pnq.sel'); if (sel) {
    const ob = sel.querySelector('.ob'); const m = ob && String(ob.getAttribute('onclick') || '').match(/\((\d+)\)/); const i = m ? +m[1] : -1, p = c.players[i];
    if (p && sel.dataset.fxi !== String(i) + ':' + p.rating + ':' + p.fitness + ':' + p.morale) {
      sel.dataset.fxi = String(i) + ':' + p.rating + ':' + p.fitness + ':' + p.morale;
      sel.querySelectorAll('.fx-ext,.fx-x').forEach(x => x.remove());
      const av = sel.querySelector('.sh .m12-av'); if (av && !av.querySelector('img')) av.outerHTML = `<span class="m12-av fx-av">${F().camiseta(c.club, { num: p.number || '' })}</span>`;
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

/* ================= PREVIA Y ALINEACIONES ================= */
const vistos = new WeakSet(); let vistaPrev = 'previa';
function lados(m) { const c = CAR(); const own = (m.own || []).map(x => ({ name: (x.p || x).name, pos: x.g || (x.p || x).pos, role: x.role || x.g, num: (x.p || x).number })), riv = (m.riv || []).map(x => ({ name: x.name, pos: x.g || x.pos, role: x.role || x.g }));
  /* m.home es siempre tu club y m.away el rival; m.venue dice quién es local de verdad */
  const yo = { club: (c && c.club) || m.home, xi: own }, el = { club: yo.club === m.home ? m.away : m.home, xi: riv };
  return m.venue === 'a' ? { L: el, V: yo } : { L: yo, V: el } }
function figuraDe(lado) { const xi = lado.xi || []; const f = xi.find(x => x.pos === 'DEL') || xi.find(x => x.pos === 'MED') || xi[0] || {}; return { html: F().figura(f.name, lado.club, f.num || 10), name: f.name } }
const POSC = { POR: 'po', DEF: 'de', MED: 'me', DEL: 'dl' };
function clima(m) { const e = (m.events || []).find(x => /PREVIA/.test(x.title || '')); return e ? String(e.msg || '') : '' }
function compDe(m) { return String(m.compLabel || 'Partido').replace(/·/g, '-') }
function previa() {
  const sec = $('match'), m = MAT(), c = CAR();
  let el = $('fxPrev');
  const ver = sec && sec.classList.contains('active') && m && c && m.phase === 'pre' && !vistos.has(m);
  document.body.classList.toggle('fx-previa', !!ver);
  if (!ver) { if (el) el.remove(); return }
  if (!el) { el = document.createElement('div'); el.id = 'fxPrev'; sec.insertBefore(el, sec.firstChild) }
  const S = lados(m), fL = figuraDe(S.L), fV = figuraDe(S.V), lig = compDe(m);
  const BT = [['cam', 'Camiseta', `<svg viewBox="0 0 24 24"><path d="M8 3l-5 3 2 4 2-1v12h10V9l2 1 2-4-5-3c-1 2-2.4 3-4 3S9 5 8 3z" fill="currentColor"/></svg>`, 'FXP.camiseta()'],
    ['est', 'Estadio', `<svg viewBox="0 0 24 24"><path d="M2 10c4-3 16-3 20 0v7c-4 3-16 3-20 0z" fill="none" stroke="currentColor" stroke-width="1.8"/><ellipse cx="12" cy="10" rx="10" ry="2.6" fill="currentColor" opacity=".35"/><path d="M5 5v4M19 5v4M12 4v4" stroke="currentColor" stroke-width="1.8"/></svg>`, 'FXP.estadio()'],
    ['jug', '¡A jugar!', `<svg viewBox="0 0 24 24"><circle cx="9" cy="14" r="5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M13 11l8-4v4l-6 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9" cy="14" r="1.6" fill="currentColor"/></svg>`, 'FXP.jugar()'],
    ['plan', 'Plan de juego', `<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="14" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 4v14M7 9l2 2M9 9l-2 2M15 13h3" stroke="currentColor" stroke-width="1.8"/><path d="M8 18l-2 3M16 18l2 3" stroke="currentColor" stroke-width="1.8"/></svg>`, "go('tactics')"],
    ['aj', 'Ajustes', `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`, "window.MCCuenta?MCCuenta.abrir('ajustes'):go('more')"]];
  const col = (lado, ali) => `<div class="col ${ali}"><div class="ch"><span class="lg">${esc(lig)}</span><b>${esc(lado.club)}</b><span class="lv">${ali === 'l' ? 'Local' : 'Visitante'}</span>${badge(lado.club, 30)}</div><div class="tt">Titulares</div>
     ${(lado.xi || []).slice(0, 11).map(x => `<div class="r"><span class="ps ${POSC[x.pos] || 'me'}">${esc(x.role || x.pos)}</span><span class="n">${esc(String(sur(x.name)).toUpperCase())}</span></div>`).join('')}</div>`;
  el.className = vistaPrev === 'ali' ? 'ali' : '';
  const html = `<div class="bar"><span class="t">${esc(S.L.club)}</span><span class="x" aria-hidden="true"></span><span class="t">${esc(S.V.club)}</span></div>
   <div class="fx-tabs vt" role="tablist"><button role="tab" class="${vistaPrev !== 'ali' ? 'on' : ''}" onclick="FXP.vista('previa')">Previa</button><button role="tab" class="${vistaPrev === 'ali' ? 'on' : ''}" onclick="FXP.vista('ali')">Alineaciones</button></div>
   <div class="esc">
    <div class="fig l">${fL.html}<span class="fn">${esc(sur(fL.name || ''))}</span></div>
    ${vistaPrev === 'ali' ? `<div class="alis">${col(S.L, 'l')}<span class="v">V</span>${col(S.V, 'r')}</div>`
      : `<div class="vs"><div class="cr">${badge(S.L.club, 120)}</div><span class="v">V</span><div class="cr">${badge(S.V.club, 120)}</div><div class="cp">${esc(lig)}</div><div class="cl">${esc(clima(m))}</div></div>`}
    <div class="fig r">${fV.html}<span class="fn">${esc(sur(fV.name || ''))}</span></div>
   </div>
   <div class="bts">${BT.map(([k, t, ic, fn]) => `<button class="cb ${k}" onclick="${fn}"><span class="o">${ic}</span><span class="l">${t}</span></button>`).join('')}</div>
   <div class="ay"><span><span class="fx-key">A</span>Confirmar</span><span><span class="fx-key">B</span>Atrás</span></div>`;
  if (el.__h !== html) { el.__h = html; el.innerHTML = html }
}
const FXP = window.FXP = {
  vista(v) { vistaPrev = v; previa() },
  jugar() { const m = MAT(); if (m) vistos.add(m); document.body.classList.remove('fx-previa'); const el = $('fxPrev'); if (el) el.remove(); window.scrollTo(0, 0); try { mcVerPartido() } catch (e) { console.warn(e) } },
  camiseta() { const m = MAT(); if (!m || !window.MCCamisetas) return; let k = null; try { k = MCCamisetas.partido(m.home, m.away) } catch (e) { }
    const kit = (club, o) => `<div class="fx-kitbox">${F().camiseta(club, { num: 10 })}<b>${esc(club)}</b><small>${o}</small></div>`;
    openModal(`<div class="fx-mod"><h2>Camisetas del partido</h2><div class="fx-kits">${kit(m.home, 'Titular · local')}${kit(m.away, k && k.usa !== 'titular' ? (k.usa === 'suplente' ? 'Suplente' : 'Tercera') + ' · visitante' : 'Titular · visitante')}</div><p class="fx-sub">El visitante usa la camiseta que más contrasta con la del local.</p><button class="fx-btn pri" onclick="closeModal()">Aceptar</button></div>`) },
  estadio() { const m = MAT(), c = CAR(); if (!m) return; const ent = /Clima:/.test(clima(m)) ? clima(m).split('·').map(s => s.trim()).filter(Boolean) : [];
    openModal(`<div class="fx-mod"><h2>Estadio de ${esc(m.home)}</h2><div class="fx-ests">${ent.map(x => `<div>${esc(x.replace(/\.$/, ''))}</div>`).join('')}${c && m.home === c.club ? `<div>Infraestructura · nivel ${+c.stadium || 1}</div>` : ''}<div>${esc(compDe(m))}</div></div><button class="fx-btn pri" onclick="closeModal()">Aceptar</button></div>`) },
  previa, plantel
};

/* ================= enganches ================= */
let pend = 0;
function revisar() { pend = 0; try { plantel() } catch (e) { console.warn('FX plantel', e) } try { previa() } catch (e) { console.warn('FX previa', e) } }
const obs = new MutationObserver(() => { if (!pend) pend = requestAnimationFrame(revisar) });
const arr = () => { const mn = document.querySelector('main'); if (mn) obs.observe(mn, { childList: true, subtree: true }); revisar() };
const oGo = window.go; if (typeof oGo === 'function') window.go = function (id) { if (id !== 'squad') document.body.classList.remove('fx-hoja'); const r = oGo.apply(this, arguments); try { revisar() } catch (e) { } return r };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(arr, 0)); else setTimeout(arr, 0);
})();
