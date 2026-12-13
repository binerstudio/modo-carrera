/* MODO CARRERA · «Estadio de noche» · FICHAJES (mercado, negociación)
   Render del área con el marcado de la maqueta (clases en-, css/en/fichajes.css) y datos reales. Se carga después de
   js/fifa/fifa.js y se cuelga de window.FXP.

   MERCADO — diseno/objetivo/fichajes-h.jpg y fichajes-v.jpg (maqueta: S.fichajes en diseno/pantallas2.js:39).
   Render nuevo (#enMk, hijo directo de #market) en las vistas «Mercado» (buy) y «Lista de deseos» (wish):
     cabecera con la foto `fichajes`, el conteo real y Presupuesto / Margen salarial · fila de búsqueda (buscador, posición,
     liga, edad, Filtros) · panel de filtros (si está abierto) · lista (favorito, foto, jugador, club, posición, edad, GRL,
     potencial, valor, Fichar) · Mostrar más.
   El #m12K2 de la 12.x (js/mc12-diseno.js: mkt2) queda vivo y oculto mientras se ve #enMk: de él se lee qué vista está abierta
   (.tabs1 .on), los jugadores que muestra (.lst .mc: el id sale del onclick de Fichar), los favoritos (.st.on), el conteo (.cnt),
   «Mostrar más» (.more), si el panel de filtros está abierto (.fb.on) y los controles del panel (.flt, que se copian tal cual:
   cada uno lleva su onchange de siempre). Las otras vistas (Ofertas, Ventas, Historial) siguen en #m12K2 como en la 13.0.
   Solo presentación. Cada control llama a lo que ya existía: MC12.k2F (buscador, posición, liga, edad y el panel), MC12.k2Filt,
   MC12.k2Reset, MC12.k2Seg (favorito), MC12.nego (Fichar; en el celular, toda la fila) y MC12.k2More.
   Para saber el valor de cada filtro (el estado K de mc12-diseno.js es privado) se envuelven MC12.k2F y MC12.k2Reset: anotan lo
   que pasa por ellas y llaman a la original (ver `S`).
   No se dibuja (el juego no lo calcula): «El mercado cierra en N días» (no hay ventana de pases) → va el conteo de jugadores.
   Se repinta solo: un MutationObserver sobre #market (mkt2 reescribe #m12K2 en cada cambio); cada parte se repinta solo si su
   HTML cambió, y el buscador no se repinta nunca (no pierde el foco ni el cursor).

   NEGOCIACIÓN — (la hace el agente siguiente: #m12N, MC12.nego). Ganchos útiles de acá: `pinta`, `jug(id)`, `S`. */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const F = () => window.FX;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CAR = () => { try { return typeof career !== 'undefined' ? career : null } catch (e) { return null } };
const seguro = (f, d) => { try { const r = f(); return r == null ? d : r } catch (e) { return d } };
const plata = v => seguro(() => mcMoney(v), '$' + v + 'M');
const pinta = (el, html) => { if (el && el.__h !== html) { el.__h = html; el.innerHTML = html; return true } return false };
const q = s => esc("'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'");   /* argumento de texto dentro de un onclick="…" (como M.q de la 12.x) */

/* ---------- estado de los filtros: lo que pasa por MC12.k2F / k2Reset (mismos valores por defecto que K) ---------- */
const BASE = { q: '', pos: '', nat: '', lg: '', a0: 15, a1: 45 };
const S = Object.assign({}, BASE);
if (window.MC12 && MC12.k2F && !MC12.k2F.__fxm) {
  const o = MC12.k2F, w = function (k, v) { if (k in S) S[k] = v; return o.apply(this, arguments) }; w.__fxm = 1; MC12.k2F = w;
  const r = MC12.k2Reset; if (r) { const w2 = function () { Object.assign(S, BASE); return r.apply(this, arguments) }; w2.__fxm = 1; MC12.k2Reset = w2 }
}

/* ---------- datos ---------- */
const jug = id => seguro(() => mcDB().byId.get(id), null) || seguro(() => (CAR().mkt.extra || []).find(x => x.id === id), null);
const nomCorto = n => { n = String(seguro(() => window.mcShowName ? mcShowName(n) : n, n) || '').trim(); const p = n.split(/\s+/); return p.length < 2 ? n : p[0].charAt(0) + '. ' + p.slice(1).join(' ') };
const margen = c => +c.wageBudget > 0 ? +c.wageBudget : Math.max(5, (+c.budget || 0) * .18);   /* el de la negociación (js/mercado/negociacion.js:46) */
let LIGAS = null;
const nomLiga = l => seguro(() => LEAGUES[l].nombre, l) || l;
function ligas() {
  if (LIGAS) return LIGAS;
  const L = seguro(() => mcDB().list, []); if (!L.length) return [];
  LIGAS = [...new Set(L.map(p => p.league).filter(Boolean))].map(l => [l, String(nomLiga(l))]).sort((a, b) => a[1].localeCompare(b[1], 'es'));
  return LIGAS;
}
const POS = [['', 'Todas las posiciones'], ['POR', 'Arqueros'], ['DEF', 'Defensores'], ['MED', 'Mediocampistas'], ['DEL', 'Delanteros']];
const EDAD = [['15-45', 'Edad'], ['15-21', 'Hasta 21 años'], ['22-25', '22 a 25 años'], ['26-29', '26 a 29 años'], ['30-45', '30 años o más']];
const opt = (v, t, cur) => `<option value="${esc(v)}"${String(cur) === String(v) ? ' selected' : ''}>${esc(t)}</option>`;
/* un selector de la maqueta: se ve el rótulo; el <select> de verdad va encima, invisible */
const selector = (cls, rot, ops, cur, cambio) => { const I = F().I, a = ops.find(o => String(o[0]) === String(cur)) || ops[0];
  return `<label class="en-fld en-sel ${cls}"><span>${esc(a ? a[1] : '')}</span>${I('chev')}<select aria-label="${esc(rot)}" onchange="${cambio}">${ops.map(o => opt(o[0], o[1], cur)).join('')}</select></label>` };
function edad(v) { const m = /^(\d+)-(\d+)$/.exec(v || ''); if (!m) return; MC12.k2F('a0', +m[1]); MC12.k2F('a1', +m[2]) }

/* ---------- fila de la lista ---------- */
const ESTRELLA = '<svg class="en-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.700 5.700 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.800z"/></svg>';
function fila(p, fav) {
  const id = q(p.id), nom = nomCorto(p.name);
  return `<div class="en-lr" data-id="${esc(p.id)}"><button type="button" class="en-st${fav ? ' en-on' : ''}" aria-pressed="${fav}" aria-label="${fav ? 'Quitar de la lista de deseos' : 'Agregar a la lista de deseos'}" onclick="FXP.mkFav(${id})">${ESTRELLA}</button>`
    + `<span class="en-th">${F().figura(p.name, p.club)}</span><div class="en-nm" title="${esc(p.name)}">${esc(nom)}<small>${esc(p.pos)} · ${esc(p.age)} años · ${esc(p.club)}</small></div>`
    + `<span class="en-cl">${F().badge(p.club, 24)}<span>${esc(p.club)}</span></span><span class="en-pos">${esc(p.pos)}</span><span class="en-ed">${esc(p.age)}</span>`
    + `<span class="en-ovb">${esc(p.rating)}</span><span class="en-ovb en-p">${esc(p.potential || p.rating)}</span><span class="en-val">${esc(plata(p.value))}</span>`
    + `<button type="button" class="en-btn en-y" onclick="MC12.nego(${id})" aria-label="Fichar a ${esc(p.name)}">Fichar</button></div>`;
}

/* ---------- panel de filtros: los controles del .flt de la 12.x, copiados (cada uno con su onchange de siempre) ---------- */
function panel(K, el) {
  const flt = K.querySelector('.flt'), nat = K.querySelector('.qf .sl select[aria-label="Nacionalidad"]');
  if (!flt) { if (!el.hidden) el.hidden = true; el.__h = ''; return }
  const firma = [...flt.querySelectorAll('input,select')].map(x => x.type === 'checkbox' ? x.checked : x.value).join('|') + '|' + (nat ? nat.value : '');
  if (!el.hidden && el.__h === firma) return;
  const foco = document.activeElement && el.contains(document.activeElement) ? [[...el.querySelectorAll('input,select')].indexOf(document.activeElement), document.activeElement.selectionStart] : null;
  const caja = document.createElement('div'); caja.className = 'en-fg';
  if (nat) { const l = document.createElement('label'); l.innerHTML = `<span>Nacionalidad</span><div class="sl">${F().I('chev')}</div>`; const s = nat.cloneNode(true); s.value = nat.value; l.lastChild.prepend(s); caja.appendChild(l) }
  [...flt.children].forEach(n => {
    const t = (n.firstChild && n.firstChild.nodeType === 3 ? n.firstChild.textContent : '').trim();
    if (t === 'Liga') return;   /* ya está en la fila de búsqueda */
    const c = n.cloneNode(true); [...n.querySelectorAll('input,select')].forEach((x, i) => { const y = c.querySelectorAll('input,select')[i]; if (x.type === 'checkbox') y.checked = x.checked; else y.value = x.value });
    if (n.matches('label:not(.ck)')) { const s = document.createElement('span'); s.textContent = t; c.firstChild.replaceWith(s) }
    if (n.matches('button.lk')) c.className = 'en-btn en-lk';
    caja.appendChild(c);
  });
  el.replaceChildren(caja); el.__h = firma; if (el.hidden) el.hidden = false;
  if (foco && foco[0] >= 0) { const x = el.querySelectorAll('input,select')[foco[0]]; if (x) { x.focus(); try { if (foco[1] != null) x.setSelectionRange(foco[1], foco[1]) } catch (e) { } } }
}

/* ---------- la pantalla ---------- */
function mercado() {
  const sec = $('market'), c = CAR(), K = $('m12K2'); let R = $('enMk');
  const tab = K && (/k2Tab\('(\w+)'\)/.exec((K.querySelector('.tabs1 button.on') || { getAttribute: () => '' }).getAttribute('onclick') || '') || [])[1];
  const ver = !!(sec && c && K && sec.classList.contains('active') && (tab === 'buy' || tab === 'wish') && K.querySelector('.lst'));
  if (!ver) { if (R && !R.hidden) R.hidden = true; if (sec && sec.classList.contains('en-mk')) sec.classList.remove('en-mk'); return }
  const I = F().I;
  if (!R) {
    R = document.createElement('div'); R.id = 'enMk'; R.className = 'en-r en-main en-s-fichajes'; R.setAttribute('data-tema', 'fijo');
    R.innerHTML = `<div class="en-p en-sh en-noche"></div>
 <div class="en-frow"><label class="en-fld en-bus">${I('user')}<input type="search" placeholder="Buscar jugador…" aria-label="Buscar jugador" autocomplete="off" autocapitalize="off" spellcheck="false" oninput="MC12.k2F('q',this.value,1)"></label><span class="en-fsel"></span><button type="button" class="en-btn en-fb" onclick="MC12.k2Filt()">${I('gear')}Filtros</button></div>
 <div class="en-p en-mkf" hidden></div>
 <div class="en-p en-mk en-fill"></div>`;
    sec.insertBefore(R, K.nextSibling);
  }
  if (R.hidden) R.hidden = false; if (!sec.classList.contains('en-mk')) sec.classList.add('en-mk');
  const deseos = tab === 'wish', r = s => R.querySelector(s), cnt = (K.querySelector('.cnt') || {}).textContent || '';
  R.classList.toggle('en-deseos', deseos);
  /* cabecera */
  pinta(r('.en-sh'), `${F().foto('fichajes')}<div class="en-tt">${deseos ? 'Lista de deseos' : 'Mercado de fichajes'}</div>${cnt ? `<div class="en-ts">${esc(cnt.trim())}.</div>` : ''}<div class="en-rt">${F().kpi('PRESUPUESTO', plata(c.budget))}${F().kpi('MARGEN SALARIAL', plata(margen(c)))}</div>`);
  /* fila de búsqueda: el buscador se toca solo si no tiene el foco (y no se repinta nunca) */
  const bus = r('.en-bus input'); if (document.activeElement !== bus && bus.value !== S.q) bus.value = S.q;
  const ed = `${S.a0}-${S.a1}`, eds = EDAD.some(e => e[0] === ed) ? EDAD : EDAD.concat([[ed, `${S.a0} a ${S.a1} años`]]);
  pinta(r('.en-fsel'), selector('en-fpos', 'Posición', POS, S.pos, "MC12.k2F('pos',this.value)") + selector('en-flg', 'Liga', [['', 'Todas las ligas']].concat(ligas()), S.lg, "MC12.k2F('lg',this.value)") + selector('en-fed', 'Edad', eds, ed, 'FXP.mkEdad(this.value)'));
  const fb = K.querySelector('.srow .fb'), abierto = !!(fb && fb.classList.contains('on'));
  r('.en-fb').classList.toggle('en-on', abierto); r('.en-fb').setAttribute('aria-expanded', abierto); R.classList.toggle('en-abierto', abierto);
  panel(K, r('.en-mkf'));
  /* lista */
  const tarjetas = [...K.querySelectorAll('.lst .mc')].map(m => { const b = m.querySelector('.fc'), id = b && (/nego\((["'])(.+?)\1\)/.exec(b.getAttribute('onclick') || '') || [])[2]; return id && [jug(id), !!m.querySelector('.st.on')] }).filter(x => x && x[0]);
  const vacio = (K.querySelector('.lst .em') || {}).textContent || '', mas = K.querySelector('.more');
  pinta(r('.en-mk'), `<div class="en-lh"><span></span><span></span><span>Jugador</span><span>Club</span><span>Pos.</span><span>Edad</span><span>GRL</span><span>Pot.</span><span class="en-der">Valor</span><span></span></div>
${tarjetas.map(t => fila(t[0], t[1])).join('') || `<p class="en-vac">${esc(vacio || 'No hay jugadores con esos filtros.')}</p>`}${mas ? `<button type="button" class="en-mas" onclick="MC12.k2More()">${esc(mas.textContent.trim())}${I('chev')}</button>` : ''}`);
}

/* favorito: la estrella se llena (la lista se repinta) y hace su rebote */
function fav(id) {
  MC12.k2Seg(id);
  try { mercado() } catch (e) { }
  const b = [...document.querySelectorAll('#enMk .en-lr')].find(x => x.dataset.id === String(id));
  if (b && window.MCMov) try { MCMov.rebote(b.querySelector('.en-st')) } catch (e) { }
}

/* mkt2 reescribe #m12K2 en cada cambio (filtro, pestaña, favorito, más): se repinta en el cuadro siguiente */
let pend = 0;
const revisar = () => { pend = 0; try { mercado() } catch (e) { console.warn('FX mercado', e) } };
const mirar = () => { const s = $('market'); if (!s || s.__fxObs) return; s.__fxObs = 1;
  new MutationObserver(L => { if (pend) return; if (L.every(m => { const t = m.target; return t.nodeType === 1 && t.closest && t.closest('#enMk') })) return; pend = requestAnimationFrame(revisar) }).observe(s, { childList: true, subtree: true });
  /* entrar o salir de la página (clase active) también */
  new MutationObserver(() => { if (!pend) pend = requestAnimationFrame(revisar) }).observe(s, { attributes: true, attributeFilter: ['class'] }) };

const FXP = window.FXP = window.FXP || {};
FXP.mercado = mercado; FXP.mkFav = fav; FXP.mkEdad = edad;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { mirar(); revisar() }); else { mirar(); revisar() }
})();
