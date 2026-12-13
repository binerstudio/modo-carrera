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
  const otro = !ver && !!(sec && c && K && sec.classList.contains('active') && /^(sell|deals|hist)$/.test(tab || ''));
  if (otro) mercadoOtros(sec, c, K, tab); else ocultar('enMo');
  if (!ver) { if (R && !R.hidden) R.hidden = true; if (sec && sec.classList.contains('en-mk') !== otro) sec.classList.toggle('en-mk', otro); return }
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
  new MutationObserver(L => { if (pend) return; if (L.every(m => { const t = m.target; return t.nodeType === 1 && t.closest && t.closest('#enMk,#enMo') })) return; pend = requestAnimationFrame(revisar) }).observe(s, { childList: true, subtree: true });
  /* entrar o salir de la página (clase active) también */
  new MutationObserver(() => { if (!pend) pend = requestAnimationFrame(revisar) }).observe(s, { attributes: true, attributeFilter: ['class'] }) };

/* ================= NEGOCIACIÓN (#enNg, hijo directo de #negos; maqueta S.negociacion en diseno/pantallas2.js:50) ================= */
const num = v => { v = String(v || '').replace(/[^0-9.,]/g, ''); if (v.indexOf(',') >= 0) v = v.replace(/\./g, '').replace(',', '.'); return parseFloat(v) };   /* parseM de mc12-diseno.js */
const IMP = { clave: 'Jugador clave', titular: 'Titular', suplente: 'Suplente' };
const nivel = x => x >= .7 ? ['g', 'var(--en-ok)'] : x >= .4 ? ['o', 'var(--en-nar)'] : ['rd', 'var(--en-red)'];
const opc = (h, p, ctl) => `<div class="en-opt"><div class="en-tx"><h5>${h}</h5>${p ? `<p>${p}</p>` : ''}</div>${ctl}</div>`;
const stp = (k, v, menos, mas) => `<div class="en-stp" data-k="${k}"><button type="button" aria-label="Menos"${menos ? ` onclick="${menos}"` : ' disabled'}>−</button><b>${esc(v)}</b><button type="button" aria-label="Más"${mas ? ` onclick="${mas}"` : ' disabled'}>+</button></div>`;
const prob = (t, x) => { const v = Math.round(x * 100), n = nivel(x); return `<div class="en-rowm"><span>${t}</span><div class="en-mt"><u data-en-barra style="--v:${v}%;--c:${n[1]}"></u></div><b class="en-${n[0]}">${v} %</b></div>` };
function negociacion() {
  const sec = $('negos'), c = CAR(), N = $('m12N'); let R = $('enNg');
  const on = N && N.querySelector('.st button.on'), tab = on && (/negoTab\('(\w+)'\)/.exec(on.getAttribute('onclick') || '') || [])[1];
  const sg = N && N.querySelector('.pc2 .sg'), id = sg && (/seg\((["'])(.+?)\1\)/.exec(sg.getAttribute('onclick') || '') || [])[2], p = id && jug(id);
  if (!(sec && c && p && tab === 'fichajes' && sec.classList.contains('active'))) { if (R && !R.hidden) R.hidden = true; return }   /* la clase en-ng la decide negos() */
  if (!R) { R = document.createElement('div'); R.id = 'enNg'; R.className = 'en-r en-main en-s-negociacion'; R.setAttribute('data-tema', 'fijo'); R.innerHTML = '<div class="en-g2c en-ng2"><div class="en-p en-fi"></div><div class="en-p en-of"></div></div><div class="en-p en-ngx"></div>'; sec.insertBefore(R, N.nextSibling) }
  if (R.hidden) R.hidden = false; if (!sec.classList.contains('en-ng')) sec.classList.add('en-ng');
  /* lo que el formulario de la 12.x tiene ahora (NG es privado): tipo, monto, años y salario */
  const v = s => (N.querySelector(s) || {}).value, def = v('select[onchange*="nType"]') !== 'loan';
  const fee = num(v('#m12n_fee')) || 0, wage = num(v('#m12n_wage')) || +p.wage || 0, anos = +(/(\d+) temporadas/.exec(($('m12nRes') || {}).textContent || '') || [])[1] || +v('select[onchange*="nYears"]') || 3;   /* MC12.nYears no mueve el <select>: el resumen sí */
  const ch = seguro(() => MCE5.chance(p, def ? fee : p.value, wage), { club: .5, pl: .5 }), cx = seguro(() => MCE5.ctxClub(p), null);
  const pide = seguro(() => MCReglas.pideJugador(p, MCE5.ctxJugador(p)).sueldo, 0), n = seguro(() => c.e5.neg[id], null), cl = esc(p.club);
  const band = seguro(() => MC10.flag(p.nat), ''), u = F().cara(p.name), I = F().I, seg = sg.classList.contains('on');
  const deals = (c.marketDeals || []).filter(d => d.player === p.name && /Fichaje|Pr.stamo/i.test(d.kind || '')).slice(-3).reverse();
  const hist = (n && n.contra ? [`<div class="en-br"><span>Contraoferta de ${cl}: pide ${esc(plata(n.contra.monto))}</span><b class="en-o">Pendiente</b></div>`] : [])
    .concat(deals.map(d => `<div class="en-br"><span>${esc(d.kind)} · ${esc(d.detail || '')}</span><b class="en-${/ACEPT|ACUERDO/.test(d.status) ? 'g' : /RECHAZ/.test(d.status) ? 'rd' : 'o'}">${esc(String(d.status || '').charAt(0) + String(d.status || '').slice(1).toLowerCase())}</b></div>`));
  /* lo de abajo de la ficha: informe del ojeador, historial y la lista de objetivos / sugeridos de la 12.x (sus botones .oi2, ocultos).
     En horizontal va dentro de la ficha (.en-hx); en el celular, en un panel propio debajo de la oferta (.en-ngx). */
  const obs = [...N.querySelectorAll('.ob2 .oi2')].map(b => { const i2 = (/nego\((["'])(.+?)\1\)/.exec(b.getAttribute('onclick') || '') || [])[2]; return i2 && [jug(i2), b.classList.contains('on')] }).filter(x => x && x[0]);
  const sigo = seguro(() => JSON.parse(localStorage.getItem('mc12_seguimiento_' + (c.saveName || c.club || 'x')) || '[]'), []);   /* la lista que lee targets() de la 12.x: si los objetivos salen de ahí, son «Objetivos de Fichaje» */
  const tObs = (obs.length && sigo.includes(obs[0][0].id) ? 'Objetivos de Fichaje' : 'Sugeridos por tus ojeadores') + ' (' + obs.length + ')';
  const extra = `${cx ? `<div class="en-blk"><div class="en-kick">Informe del ojeador</div><div class="en-br"><span>Importancia en ${cl}</span><b>${esc(IMP[cx.imp] || cx.imp)}</b></div><div class="en-br"><span>Economía de ${cl}</span><b>${esc(seguro(() => MCReglas.ecoTexto(cx.eco.b, cx.eco.sv), ''))}</b></div><div class="en-br"><span>Cláusula de rescisión (estimada)</span><b>${esc(plata(cx.clausula))}</b></div></div>` : ''}
 ${hist.length ? `<div class="en-blk"><div class="en-kick">Historial</div>${hist.join('')}</div>` : ''}
 ${obs.length ? `<div class="en-blk en-obs"><div class="en-kick">${esc(tObs)}</div>${obs.map(([o, on]) => `<button type="button" class="en-oi${on ? ' en-on' : ''}"${on ? ' aria-current="true"' : ''} onclick="MC12.nego(${q(o.id)})">${F().badge(o.club, 20)}<span class="en-nm" title="${esc(o.name)}">${esc(nomCorto(o.name))}<small>${esc(o.pos)} · ${esc(o.age)} años · ${esc(o.club)}</small></span><span class="en-ovb">${esc(o.rating)}</span></button>`).join('')}</div>` : ''}`;
  pinta(R.querySelector('.en-fi'), `<div class="en-hero en-noche">${u ? `<div class="en-ph en-cara"><img src="${esc(u)}" alt=""></div>` : F().foto('jugador-busto')}<div class="en-kick">${esc(p.pos)} · ${esc(p.age)} años${p.free ? ' · Libre' : p.listed ? ' · Transferible' : ''}</div><h2 title="${esc(p.name)}">${esc(nomCorto(p.name))}</h2>
 <div class="en-meta">${p.nat && p.nat !== '—' ? `${band ? `<span class="en-bd">${band}</span>` : ''}${esc(p.nat)}` : ''}${F().badge(p.club, 20)}${cl}</div><div class="en-dia"><b>${esc(p.rating)}</b></div>
 <button type="button" class="en-st${seg ? ' en-on' : ''}" aria-pressed="${seg}" aria-label="${seg ? 'Dejar de seguir' : 'Seguir'}" title="${seg ? 'Dejar de seguir' : 'Seguir'}" onclick="FXP.ngSeg(${q(id)})">${ESTRELLA}</button></div>
 <div class="en-st3"><div><small>VALOR</small><b>${esc(plata(p.value))}</b></div><div><small>SALARIO ACTUAL</small><b>${esc(plata(p.wage))} / año</b></div><div><small>CONTRATO</small><b>${p.contract ? 'Jun ' + (c.season + (+p.contract)) : '—'}</b></div></div>
 <div class="en-hx">${extra}</div>`);
  pinta(R.querySelector('.en-ngx'), extra);
  const te = (+c.budget || 0) - fee, adj = (k, d) => `FXP.ngAdj('${k}',${d})`;
  pinta(R.querySelector('.en-of'), `<div class="en-hd">Tu oferta</div>
 ${opc('Tipo de operación', '', `<div class="en-sg" role="group" aria-label="Tipo de operación"><button type="button"${def ? ' class="en-on" aria-pressed="true"' : ' aria-pressed="false"'} onclick="MC12.nType('def')">Compra</button><button type="button"${def ? ' aria-pressed="false"' : ' class="en-on" aria-pressed="true"'} onclick="MC12.nType('loan')">Préstamo</button></div>`)}
 ${def ? opc('Monto', n && n.contra ? `${cl} pide ${esc(plata(n.contra.monto))}.` : `Valor de mercado: ${esc(plata(p.value))}.`, stp('fee', plata(fee), fee > 0 && adj('fee', -1), adj('fee', 1)))
    + opc('Contrato', '', stp('anos', `${anos} años`, anos > 2 && `FXP.ngAnos(${anos - 1},-1)`, anos < 5 && `FXP.ngAnos(${anos + 1},1)`))
    + opc('Salario anual', pide ? `Su agente pide cerca de ${esc(plata(pide))}.` : '', stp('wage', plata(wage), wage > .1 && adj('wage', -1), adj('wage', 1)))
    : opc('Préstamo', esc((N.querySelector('.of2 .hint') || {}).textContent || ''), '')}
 <div class="en-blk"><div class="en-kick">Probabilidad de que acepten</div>${prob('El club', ch.club)}${prob('El jugador', ch.pl)}</div>
 ${def ? `<div class="en-sum"><div>Pagás<b>${esc(plata(fee))}</b></div><div>Te queda<b${te < 0 ? ' class="en-rd"' : ''}>${te < 0 ? '−' : ''}${esc(plata(Math.abs(te)))}</b></div><div>Margen salarial<b>${esc(plata(margen(c)))}</b></div></div>` : ''}
 <div class="en-acts2"><button type="button" class="en-btn" onclick="go('market')">Cancelar</button><button type="button" class="en-btn en-y" onclick="MC12.nSend()">${def ? 'Enviar oferta' : 'Armar préstamo'}</button></div>`);
  if (window.MCMov) try { MCMov.marcador(R.querySelector('.en-sg')); MCMov.barras(R) } catch (e) { }
}
/* − / +: llaman a lo de siempre (MC12.nAdj, MC12.nYears) y el número nuevo entra desde abajo o desde arriba */
function paso(k, d, f) { f(); try { negociacion() } catch (e) { } const b = document.querySelector(`#enNg [data-k="${k}"] b`); if (b && window.MCMov) try { MCMov.paso(b, d > 0) } catch (e) { } }
const ngAdj = (k, d) => paso(k, d, () => MC12.nAdj(k, d)), ngAnos = (a, d) => paso('anos', d, () => MC12.nYears(a));
function ngSeg(id) { MC12.seg(id); try { negociacion() } catch (e) { } const b = document.querySelector('#enNg .en-hero .en-st'); if (b && window.MCMov) try { MCMov.rebote(b) } catch (e) { } }
let pendN = 0, intentos = 0;
const revisarN = () => { pendN = 0; try { negociacion() } catch (e) { console.warn('FX negociación', e) } try { negos() } catch (e) { console.warn('FX negociaciones', e) } };
const mirarN = () => { const s = $('negos'); if (!s) { if (intentos++ < 20) setTimeout(mirarN, 500); return } if (s.__fxObs) return; s.__fxObs = 1;
  new MutationObserver(L => { if (pendN || L.every(m => m.target.closest && m.target.closest('#enNg,#enNo'))) return; pendN = requestAnimationFrame(revisarN) }).observe(s, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  revisarN() };

/* ================= EL RESTO: Ventas / Ofertas / Historial del mercado (#enMo, hijo de #market) y las otras pestañas de
   Negociaciones (#enNo, hijo de #negos: Renovaciones / Ventas / Cedidos / Seguimiento). Cabecera `fichajes`, lista de la guía
   (.en-lh / .en-lr con foto, nombre y su renglón chico), etiquetas de estado en texto de color y botones de la guía. Los datos son
   los mismos que lee la 12.x (career.players / marketDeals / transferHistory; el seguimiento, de los botones del #m12N), y cada
   botón llama a lo de siempre: toggleTransferListing, generateClubBid, renewPlayer, MC12.nego, MC12.seg, MC12.negoTab. ========== */
const nom = n => String(seguro(() => window.mcShowName ? mcShowName(n) : n, n) || '');
const et = (t, k) => `<span class="en-et${k ? ' en-' + k : ''}">${esc(t)}</span>`;
const estDe = s => { s = String(s || ''); return et(s.charAt(0) + s.slice(1).toLowerCase(), /ACEPT|ACUERDO/.test(s) ? 'g' : /RECHAZ|CANCEL|FALL|DESCART|RETIR/.test(s) ? 'rd' : 'o') };
const lr = (cls, p, small, celdas) => `<div class="en-lr ${cls}"><span class="en-th">${F().figura(p.name, p.club)}</span><div class="en-nm" title="${esc(nom(p.name))}">${esc(nom(p.name))}<small>${small}</small></div>${celdas}</div>`;
const lt = (titulo, cuenta, der) => `<div class="en-lt"><span class="en-hd">${esc(titulo)}</span>${cuenta ? `<span class="en-kick">${esc(cuenta)}</span>` : ''}<i></i>${der || ''}</div>`;
const lh = cols => `<div class="en-lh">${cols.map(c => `<span${c[1] ? ` class="${c[1]}"` : ''}>${esc(c[0])}</span>`).join('')}</div>`;
const vac = t => `<p class="en-vac">${esc(t)}</p>`;
const valorDe = p => p.value != null ? +p.value : Math.max(1, Math.round(p.rating * p.rating / 100));
const BOT = (t, f, y, x) => `<button type="button" class="en-btn${y ? ' en-y' : ''}${x ? ' ' + x : ''}" onclick="${f}">${esc(t)}</button>`;
const CONSULTAR = BOT('Consultar ofertas de clubes', 'generateClubBid()', 0, 'en-cons');
/* lista de ventas (la misma en el mercado y en Negociaciones): primero los transferibles, después por valor (como la 12.x) */
function ventas(c, rep, titulo) {
  const L = c.players.map((p, i) => ({ p, i })).sort((a, b) => (b.p.transferListed ? 1 : 0) - (a.p.transferListed ? 1 : 0) || valorDe(b.p) - valorDe(a.p));
  const pend = (c.marketDeals || []).filter(d => d.status === 'PENDIENTE'), n = c.players.filter(p => p.transferListed).length;
  return lt(titulo || 'Ventas', `${n} ${n === 1 ? 'transferible' : 'transferibles'}`, CONSULTAR)
    + (pend.length ? `<div class="en-br en-pend"><span>Ofertas pendientes</span><b>${pend.map(d => esc(nom(d.player)) + ' (' + esc(d.detail) + ')').join(' · ')}</b></div>` : '')
    + lh([['', ''], ['Jugador'], ['Valor', 'en-der'], ['Estado'], ['']])
    + L.map(({ p, i }) => lr('en-l-sell', p, `${esc(p.pos)} · ${esc(p.age)} años · GRL ${esc(p.rating)}<em> · ${esc(plata(valorDe(p)))}</em>`,
      `<span class="en-val">${esc(plata(valorDe(p)))}</span>${p.transferListed ? et('En venta', 'y') : et('En plantilla')}${BOT(p.transferListed ? 'Quitar' : 'Publicar', `toggleTransferListing(${i})${rep ? ';' + rep : ''}`, !p.transferListed)}`)).join('');
}
const tarjetaDeal = d => lr('en-l-deal', { name: d.player, club: '' }, `${esc(d.kind)} · ${esc(d.detail)}`, estDe(d.status));
/* una raíz del resto: cabecera con su foto y una lista en un panel */
function raizResto(sec, id, cls, antes) {
  let R = $(id);
  if (!R) { R = document.createElement('div'); R.id = id; R.className = 'en-r en-main en-s-fichajes ' + cls; R.setAttribute('data-tema', 'fijo'); R.innerHTML = '<div class="en-p en-sh en-noche"></div><div class="en-p en-mk en-ls"></div>'; sec.insertBefore(R, antes ? antes.nextSibling : null) }
  if (R.hidden) R.hidden = false;
  return R;
}
const cabResto = (R, c, titulo, sub) => pinta(R.querySelector('.en-sh'), `${F().foto('fichajes')}<div class="en-tt">${esc(titulo)}</div>${sub ? `<div class="en-ts">${esc(sub)}</div>` : ''}<div class="en-rt">${F().kpi('PRESUPUESTO', plata(c.budget))}${F().kpi('MARGEN SALARIAL', plata(margen(c)))}</div>`);
const ocultar = id => { const R = $(id); if (R && !R.hidden) R.hidden = true };

/* Mercado: Ventas / Ofertas / Historial */
function mercadoOtros(sec, c, K, tab) {
  const R = raizResto(sec, 'enMo', 'en-s-mkotros', K), l = R.querySelector('.en-ls');
  R.dataset.tab = tab;
  if (tab === 'sell') {
    const n = c.players.filter(p => p.transferListed).length;
    cabResto(R, c, 'Ventas', `${c.players.length} jugadores · ${n} en venta.`);
    pinta(l, ventas(c, '', 'Tu plantel'));
  } else if (tab === 'deals') {
    const D = (c.marketDeals || []).slice().reverse(), pend = D.filter(d => d.status === 'PENDIENTE').length;
    cabResto(R, c, 'Ofertas', D.length ? `${D.length} ${D.length === 1 ? 'negociación' : 'negociaciones'}${pend ? ` · ${pend} ${pend === 1 ? 'pendiente' : 'pendientes'}` : ''}.` : '');
    pinta(l, lt('Negociaciones', '', CONSULTAR) + (D.length ? lh([['', ''], ['Jugador'], ['Estado']]) + D.map(tarjetaDeal).join('') : vac('Todavía no hay negociaciones. Las ofertas que hagas o recibas aparecen acá con su estado.')));
  } else {
    const H = (c.transferHistory || []).slice().reverse();
    cabResto(R, c, 'Historial', H.length ? `${H.length} ${H.length === 1 ? 'movimiento' : 'movimientos'}.` : '');
    pinta(l, lt('Altas y bajas', '') + (H.length ? lh([['', ''], ['Jugador'], ['']]) + H.map(x => { const d = String(x.detail || ''), inn = /^ENTRADA|^PR.STAMO/.test(d); return lr('en-l-deal', { name: x.name, club: '' }, esc(d), inn ? et('Alta', 'g') : et('Baja', 'o')) }).join('') : vac('No hay movimientos registrados todavía.')));
  }
}

/* Negociaciones: Renovaciones / Ventas / Cedidos / Seguimiento (y Fichajes cuando no hay a quién ofertar) */
function negosOtros(sec, c, N, tab) {
  const R = raizResto(sec, 'enNo', 'en-s-negos', $('enNg') || N), l = R.querySelector('.en-ls');   /* la pestaña la marca #enSub (base) */
  R.dataset.tab = tab;
  const SUB = { fichajes: 'Fichajes', renov: 'Renovaciones', ventas: 'Ventas', cedidos: 'Cedidos', seg: 'Seguimiento' };
  if (tab === 'renov') {
    const P = c.players.map((p, i) => ({ p, i })).sort((a, b) => (a.p.contract || 0) - (b.p.contract || 0) || b.p.rating - a.p.rating), vence = P.filter(x => (x.p.contract || 0) <= 1).length;
    cabResto(R, c, SUB[tab], `${vence} ${vence === 1 ? 'contrato vence' : 'contratos vencen'} esta temporada.`);
    pinta(l, lt('Renovaciones y contratos', `${P.length} jugadores`) + lh([['', ''], ['Jugador'], ['Salario', 'en-der'], ['Hasta'], ['Quedan'], ['']])
      + P.map(({ p, i }) => { const y = p.contract || 0; return lr('en-l-renov', p, `${esc(p.pos)} · ${esc(p.age)} años · GRL ${esc(p.rating)}<em> · hasta Jun ${c.season + y}</em>`,
        `<span class="en-val">${esc(plata(+p.wage || 0))}<small>/ año</small></span><span class="en-ed">Jun ${c.season + y}</span>${et(y + ' ' + (y === 1 ? 'año' : 'años'), y <= 1 ? 'rd' : y === 2 ? 'o' : '')}${BOT('Renovar', `FXP.ngRenov(${i})`)}`) }).join(''));
  } else if (tab === 'ventas') {
    { const n = c.players.filter(p => p.transferListed).length; cabResto(R, c, SUB[tab], `${n} ${n === 1 ? 'jugador' : 'jugadores'} en venta.`) }
    pinta(l, ventas(c, 'MC12.negoRender()'));
  } else if (tab === 'cedidos') {
    const D = (c.marketDeals || []).filter(d => /Pr.stamo|Cesi/i.test(d.kind || '')).slice().reverse(), inn = c.players.filter(p => p.loan || p.onLoan || p.loanFrom);
    cabResto(R, c, SUB[tab], inn.length ? `${inn.length} ${inn.length === 1 ? 'jugador' : 'jugadores'} a préstamo en tu plantel.` : 'Cedidos y préstamos.');
    pinta(l, lt('Cedidos y préstamos', '') + (inn.length + D.length ? lh([['', ''], ['Jugador'], ['Estado']]) + inn.map(p => lr('en-l-deal', p, `${esc(p.pos)} · GRL ${esc(p.rating)} · a préstamo${p.loanFrom ? ' desde ' + esc(p.loanFrom) : ''}`, et('En tu plantel', 'g'))).join('') + D.map(tarjetaDeal).join('')
      : vac('Todavía no hay préstamos. Podés pedir uno desde el mercado, eligiendo «Préstamo» en la oferta de cada jugador.')));
  } else if (tab === 'seg') {
    const ids = [...N.querySelectorAll('.li2 button[onclick*="MC12.seg("]')].map(b => (/seg\((["'])(.+?)\1\)/.exec(b.getAttribute('onclick')) || [])[2]).filter(Boolean), L = ids.map(jug).filter(Boolean);
    cabResto(R, c, SUB[tab], `Seguís a ${L.length} ${L.length === 1 ? 'jugador' : 'jugadores'}.`);
    pinta(l, lt('Seguimiento', `${L.length} ${L.length === 1 ? 'jugador' : 'jugadores'}`) + (L.length ? lh([['', ''], ['Jugador'], ['Club'], ['Valor', 'en-der'], ['GRL'], [''], ['']])
      + L.map(p => lr('en-l-seg', p, `${esc(p.pos)} · ${esc(p.age)} años<em> · ${esc(p.club)} · ${esc(plata(p.value))}</em>`, `<span class="en-cl">${F().badge(p.club, 24)}<span>${esc(p.club)}</span></span><span class="en-val">${esc(plata(p.value))}</span><span class="en-ovb">${esc(p.rating)}</span>${BOT('Negociar', `MC12.nego(${q(p.id)})`, 1)}${BOT('Quitar', `MC12.seg(${q(p.id)})`)}`)).join('')
      : vac('No seguís a ningún jugador. Abrí una negociación y tocá la estrella para agregarlo.')));
  } else {
    cabResto(R, c, 'Negociaciones', '');
    pinta(l, lt('Fichajes', '') + vac(((N.querySelector('.em') || {}).textContent || 'No hay jugadores al alcance de tu presupuesto.').trim()));
  }
}
function negos() {
  const sec = $('negos'), c = CAR(), N = $('m12N'), ng = $('enNg');
  const on = N && N.querySelector('.st button.on'), tab = on && (/negoTab\('(\w+)'\)/.exec(on.getAttribute('onclick') || '') || [])[1];
  const nuevo = !!(ng && !ng.hidden), otro = !nuevo && !!(sec && c && N && tab && sec.classList.contains('active'));
  if (otro) negosOtros(sec, c, N, tab); else ocultar('enNo');
  if (sec && sec.classList.contains('en-ng') !== (nuevo || otro)) sec.classList.toggle('en-ng', nuevo || otro);
}
/* Renovar: lo de siempre (renewPlayer: pregunta los años y abre la ficha) y la lista se repinta con el contrato nuevo */
function ngRenov(i) { try { renewPlayer(i) } finally { try { negos() } catch (e) { } } }

/* ================= MOMENTO «FICHAJE CERRADO» (MOVIMIENTO.md: el tilde se dibuja y la tarjeta del jugador sube) =================
   La hoja la abre la lógica (js/mercado/negociacion.js: openModal con «FICHAJE CONFIRMADO»). Acá solo se decora: arriba, un tilde de
   línea en un círculo (.en-tilde) y la carta del jugador de la guía (.en-card, la del plantel) con su foto, media, posición y nombre;
   el texto de la lógica queda entero debajo. El momento corre una vez por apertura (openModal reescribe la hoja). */
const colorClub = club => seguro(() => MCEscudo.colores(club), []).find(h => { const n = parseInt(String(h).slice(1), 16), l = (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255; return l > .12 && l < .82 }) || '#C9CFCB';
function fichajeCerrado() {
  const sh = $('sheet'), ey = sh && sh.querySelector('.eyebrow'), c = CAR();
  if (!ey || !/FICHAJE CONFIRMADO/.test(ey.textContent) || sh.querySelector('.en-fcm') || !c) return;
  const nombre = ((sh.querySelector('h2') || {}).textContent || '').trim(), p = (c.players || []).find(x => x.name === nombre); if (!p) return;
  const u = F().cara(p.name), fit = Math.max(0, Math.min(100, +p.fitness || 0)), box = document.createElement('div');
  box.className = 'en-fcm'; box.setAttribute('data-tema', 'fijo');
  box.innerHTML = `<div class="en-tilde" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21"/><path d="M14.5 24.5l6.5 6.5 12.5-13"/></svg></div>`
    + `<div class="en-card en-fc" data-en-tarjeta style="--k:${esc(colorClub(c.club))};--v:${fit}%"><span class="en-f">${u ? `<img src="${esc(u)}" alt="">` : ''}<span class="en-ov">${esc(p.rating)}</span><span class="en-po">${esc(p.pos)}</span></span><span class="en-nm">${esc(nomCorto(p.name))}</span><span class="en-fb"></span></div>`;
  sh.insertBefore(box, ey);
  if (window.MCMov) try { MCMov.momento('fichaje', box) } catch (e) { }
}
let pendH = 0;
const mirarH = () => { const m = $('modal'); if (!m || m.__fxFc) return; m.__fxFc = 1;
  new MutationObserver(() => { if (!pendH) pendH = requestAnimationFrame(() => { pendH = 0; try { fichajeCerrado() } catch (e) { console.warn('FX fichaje', e) } }) }).observe(m, { childList: true, subtree: true }) };

const FXP = window.FXP = window.FXP || {};
FXP.fichajeCerrado = fichajeCerrado;
FXP.ngRenov = ngRenov; FXP.negos = negos;
FXP.mercado = mercado; FXP.mkFav = fav; FXP.mkEdad = edad; FXP.negociacion = negociacion; FXP.ngAdj = ngAdj; FXP.ngAnos = ngAnos; FXP.ngSeg = ngSeg;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { mirar(); revisar(); mirarN(); mirarH() }); else { mirar(); revisar(); mirarN(); mirarH() }
})();
