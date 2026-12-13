/* MODO CARRERA · «Estadio de noche» · OFICINA · FINANZAS (#enOf, en la página board)
   El marcado de la maqueta (diseno/pantallas2.js, S.finanzas) con los datos que el juego ya tiene; solo presentación.
   Cabecera: caja, masa salarial y confianza; el subtítulo es el objetivo deportivo de MCClub.objetivos (js/etapa-b/etapa-b.js).
   Balance: ingresos y gastos de la TEMPORADA que anota etapa-b (career.ebFin); el juego no lleva balance por mes ni por rubro.
   «Compromisos ›» abre en la hoja el panel del mercado de siempre (MCE5.panelHTML: cuotas, bonos, cláusulas, recompras);
   «Contratos ›» → setMarketTab('contracts'); Estadio / Academia / Entrenamiento → upgrade() con el precio del botón de la 13.0.
   El DOM de la 13.0 (#objectives, #facilities, #m12Fin, #e5Fin, #inbox) queda vivo y oculto. CSS: css/en/oficina.css */
(function () {
'use strict';
const FX = window.FX; if (!FX) return;
const $ = id => document.getElementById(id), { esc, foto, kpi } = FX;
const CAR = () => { try { return career } catch (e) { return null } };
const din = v => { try { return mcMoney(v) } catch (e) { return '$' + v + 'M' } };
const cero = () => din(0).replace(/\s*mil$/, '');
const r1 = v => Math.round((+v || 0) * 10) / 10;
const sg = v => { v = r1(v); return v ? (v < 0 ? '−' : '+') + din(Math.abs(v)) : cero() };
/* precio de cada mejora: el rótulo del botón de la 13.0 (js/core/01-base-v4.js:204) */
const costo = t => { const b = document.querySelector(`#facilities button[onclick*="upgrade('${t}')"]`), m = b && /\$\s?[\d.,]+\s?M/.exec(b.textContent); return m ? ' · ' + m[0].replace(/\s/g, '') : '' };
const btn = (t, txt, tit) => `<button type="button" class="en-btn" onclick="upgrade('${t}')"${tit ? ` title="${esc(tit)}"` : ''}>${esc(txt + costo(t))}</button>`;
const lk = (f, t) => `<button type="button" class="en-lk" onclick="${f}">${t} ›</button>`;
const EST = { 'En camino': 'en-go', 'Ajustado': 'en-go', 'En riesgo': 'en-mal' };

function oficina() {
  const pg = $('board'), c = CAR(); if (!pg || !c) return;
  let el = $('enOf'); if (!el) { el = document.createElement('div'); el.id = 'enOf'; pg.appendChild(el) }
  el.className = 'en-r en-main en-s-finanzas'; el.dataset.tema = 'fijo';
  const P = c.players || [], sal = P.reduce((a, p) => a + (+p.wage || 0), 0), conf = +c.board || 0;
  let O = []; try { O = MCClub.objetivos(c) || [] } catch (e) { }
  const dep = O.length > 2 ? O[0][0] : '';   /* el deportivo va primero solo si el juego lo pudo calcular */
  const T = (c.ebFin && c.ebFin.t && c.ebFin.t[c.season]) || {}, ing = +T.ing || 0, gas = +T.gas || 0;
  const G = [['POR', 'Arqueros'], ['DEF', 'Defensores'], ['MED', 'Mediocampistas'], ['DEL', 'Delanteros']].map(g => [g[1], P.filter(p => p.pos === g[0]).reduce((a, p) => a + (+p.wage || 0), 0)]);
  const mx = Math.max(...G.map(g => g[1])) || 1;
  const br = (k, v, cl, tot) => `<div class="en-br${tot ? ' en-tot' : ''}"><span>${k}</span><b class="${cl}">${v}</b></div>`;
  const tile = (img, t, n, ts, bt) => `<div class="en-p en-tile">${foto(img, { m: true })}<div><div class="en-tt">${t}</div><div class="en-ts">Nivel ${+n || 1} · ${ts}</div></div><div class="en-row">${bt}</div></div>`;
  el.innerHTML = FX.cab('finanzas', 'Directiva y finanzas', dep ? 'Objetivo de la temporada: ' + dep[0].toLowerCase() + dep.slice(1) + '.' : '', kpi('CAJA', din(c.budget)) + kpi('SALARIOS / AÑO', din(r1(sal))) + kpi('CONFIANZA', conf + ' %', conf >= 70 ? 'en-g' : conf < 45 ? 'en-rd' : ''))
   + `<div class="en-g3c">
   <div class="en-p en-bal"><div class="en-hd">Balance de la temporada${window.MCE5 && MCE5.panelHTML ? lk('FX.compromisos()', 'Compromisos') : ''}</div>${br('Ingresos', sg(ing), ing ? 'en-g' : '')}${br('Gastos', sg(-gas), gas ? 'en-rd' : '')}${br('Resultado', sg(ing - gas), ing - gas < 0 ? 'en-rd' : ing - gas ? 'en-g' : '', 1)}</div>
   <div class="en-p en-hx"><div class="en-hd">Salarios por línea${lk("setMarketTab('contracts');go('market')", 'Contratos')}</div><div class="en-bars">${G.map(g => `<div><span>${g[0]}<b>${din(r1(g[1]))}</b></span><div class="en-mt"><u style="--v:${Math.round(g[1] / mx * 100)}%;--c:var(--en-y)"></u></div></div>`).join('')}</div></div>
   <div class="en-p en-hx"><div class="en-hd">Objetivos de la directiva</div>${O.map(o => `<div class="en-ob ${EST[o[2]] || ''}"><i></i><div>${esc(o[0])}<small>${esc(o[2])} · ${esc(o[1])}</small></div></div>`).join('')}</div>
  </div>
  <div class="en-c3 en-two">${tile('estadio-exterior', 'Estadio', c.stadium, 'más lugares y más ingresos', btn('stadium', 'Mejorar'))}${tile('academia', 'Academia', c.academy, 'mejores juveniles · entrenamiento nivel ' + (+c.training || 1), btn('training', 'Entreno', 'Mejorar el centro de entrenamiento') + btn('academy', 'Mejorar'))}</div>`;
  try { window.MCMov && MCMov.barras(el) } catch (e) { }
}
/* los compromisos del mercado (cuotas, bonos, cláusulas, recompras): el panel de js/mercado/finanzas.js, en la hoja */
function compromisos() { try { openModal(`<div class="en-comp">${MCE5.panelHTML()}</div>`); window.MC12 && MC12.icons && MC12.icons($('sheet')) } catch (e) { } }

function enganchar() { const o = window.renderBoard; if (typeof o !== 'function' || o.__en) return; const f = function () { const r = o.apply(this, arguments); try { oficina() } catch (e) { console.warn('FX oficina', e) } return r }; f.__en = 1; window.renderBoard = f }
if (document.readyState === 'complete') setTimeout(enganchar, 0); else addEventListener('load', () => setTimeout(enganchar, 0));
Object.assign(FX, { oficina, compromisos });
try { if (CAR() && document.querySelector('#board.active')) oficina() } catch (e) { }
})();
