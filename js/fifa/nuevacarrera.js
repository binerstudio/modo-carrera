/* MODO CARRERA · «Estadio de noche» · NUEVA CARRERA (#newcareer)
   El marcado de la maqueta (diseno/pantallas2.js, S.nuevacarrera) con datos reales; solo presentación. CSS: css/en/nuevacarrera.css
   El «motor» sigue siendo #m12NC (js/mc12-diseno.js, ncBuild): queda vivo y oculto, y este dibujo lo lee y lo maneja:
     región → MC12.ncR · país / división → MC12.ncC(liga) · escudo → clic en su .cc · buscador → MC12.ncQ ·
     Empezar → MC12.ncGo() (copia todo a #country, #clubChoice, #manager, #saveName, #difficulty y llama a createCareer()).
   La tarjeta de la 12.x (#country, #clubChoice, #manager, #difficulty, fillClubs, createCareer) no se toca.
   Media del plantel: mcTeamGRL (js/mc10-liga.js:27). Presupuesto inicial: mcPresupuestoInicial (js/carrera/etapa-a.js:611). */
(function () {
'use strict';
const FX = window.FX; if (!FX) return;
const $ = id => document.getElementById(id), { esc, badge, I } = FX;
const DR = () => window.MC_DIVR || null;
const LG = c => { try { return (LEAGUES[c] || {}) } catch (e) { return {} } };
const pais = c => { const R = DR(); try { return R && R.esDiv(c) ? R.paisDe(c) : c } catch (e) { return c } };
const corto = c => { const n = String(LG(c).nombre || c), p = pais(c); return (n.replace(new RegExp('\\s*' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'), '') || n).replace(/ · (Zona|Grupo) /, ' · ') };
const logo = c => { try { return DR() ? DR().logoLiga(c) : null } catch (e) { return null } };
const grl = k => { try { return Math.round(mcTeamGRL(k)) } catch (e) { return null } };
const plata = v => { try { return window.mcMoney ? mcMoney(v) : '$' + v + 'M' } catch (e) { return '' } };
const DIF = ['Normal', 'Difícil', 'Experto'];
let ORD = 'media';

const opts = (l, v) => l.map(o => `<option value="${esc(o[0])}"${o[0] === v ? ' selected' : ''}>${esc(o[1])}</option>`).join('');
const sel = (k, rot, l, v, f) => { const a = l.find(o => o[0] === v) || l[0] || ['', '']; return `<label class="en-fld en-sel" data-k="${k}"><span>${esc(a[1])}</span>${I('chev')}<select aria-label="${rot}" onchange="${f}">${opts(l, v)}</select></label>` };

/* esqueleto: se arma una vez; el buscador no se vuelve a dibujar (no pierde el foco mientras se escribe) */
function raiz() {
  const pg = $('newcareer'); if (!pg) return null;
  let el = $('enNC'); if (el && el.parentNode === pg) return el;
  el = document.createElement('div'); el.id = 'enNC'; el.className = 'en-r en-main en-s-nuevacarrera'; el.dataset.tema = 'fijo';
  el.innerHTML = FX.cab('modo-carrera', 'Nueva carrera', 'Elegí país, liga y equipo.')
    + `<div class="en-frow"><label class="en-fld en-bus">${I('user')}<input id="enNCq" type="search" placeholder="Buscar equipo…" aria-label="Buscar equipo" autocomplete="off" autocapitalize="off" spellcheck="false" oninput="MC12.ncQ(this.value)"></label><span class="en-fsel"></span></div>
    <div class="en-lrow"><div class="en-chips" role="group" aria-label="División"></div><div class="en-ord"></div></div>
    <div class="en-g2c en-nc2"><div class="en-cks"></div><div class="en-p en-clb"></div></div>
    <div class="en-selb" data-en-fijo></div>`;
  pg.appendChild(el); return el;
}

function pintar(entrar) {
  const pg = $('newcareer'), M = $('m12NC'); if (!pg || !M || !pg.classList.contains('active')) return;
  const el = raiz(); if (!el) return;
  const R = $('m12ncR'), L = $('m12ncL'), q = $('m12ncq');
  const liga = L ? L.value : '', pa = pais(liga), ligas = L ? [...L.options].map(o => o.value) : [];
  const paises = [...new Set(ligas.map(pais))];
  /* buscador: si el juego lo cambió (al cambiar de liga lo vacía) se copia; mientras se escribe, no */
  const qi = $('enNCq'); if (qi && q && document.activeElement !== qi && qi.value !== q.value) qi.value = q.value;
  el.querySelector('.en-fsel').innerHTML = sel('r', 'Región', R ? [...R.options].map(o => [o.value, o.value ? o.text : 'Todas las regiones']) : [], R ? R.value : '', 'MC12.ncR(this.value)')
    + sel('p', 'País', paises.map(p => [p, p]), pa, 'FX.ncPais(this.value)');
  const divs = ligas.filter(c => pais(c) === pa);
  el.querySelector('.en-chips').innerHTML = divs.map((c, i) => { const u = i ? null : logo(c); return `<button type="button" class="${c === liga ? 'en-on' : ''}" onclick="MC12.ncC(${esc(JSON.stringify(c))})">${u ? `<img src="${esc(u)}" alt="" loading="lazy" decoding="async">` : ''}${esc(corto(c))}</button>` }).join('');
  /* los escudos: los botones .cc de #m12NC (su clic elige el club) */
  const cc = [...M.querySelectorAll('.cgr > .cc')], buscando = !!(q && q.value.trim().length >= 3);
  let cl = cc.map((b, i) => { const n = (b.querySelector('b') || {}).textContent || ''; return { i, n, g: grl(n), on: b.classList.contains('on'), sm: (b.querySelector('small') || {}).textContent || '' } });
  if (ORD === 'media') cl.sort((a, b) => (b.g || 0) - (a.g || 0) || a.i - b.i); else cl.sort((a, b) => a.n.localeCompare(b.n, 'es'));
  el.querySelector('.en-ord').innerHTML = `<b>${cl.length} equipo${cl.length === 1 ? '' : 's'}</b><label class="en-osel">· Ordenar: <span>${ORD === 'media' ? 'Media' : 'Nombre'}</span><select aria-label="Ordenar" onchange="FX.ncOrden(this.value)">${opts([['media', 'Media'], ['nombre', 'Nombre']], ORD)}</select></label>${I('chev')}`;
  el.querySelector('.en-cks').innerHTML = cl.map(c => `<button type="button" class="en-p en-ck${c.on ? ' en-on' : ''}" data-i="${c.i}" onclick="FX.ncClub(${c.i})">${badge(c.n, 46)}<b>${esc(c.n)}</b><small>${c.g ? c.g + ' GRL' : ''}${buscando && c.sm ? (c.g ? ' · ' : '') + esc(pais(c.sm)) : ''}</small></button>`).join('') || '<p class="en-vac">No se encontraron equipos.</p>';
  /* el elegido */
  const e = cl.find(c => c.on), dif = ($('difficulty') || {}).value || 'Normal';
  const ligaE = e && buscando ? e.sm : liga, g = e ? e.g : null;
  let pr = null; try { if (e && window.mcPresupuestoInicial) pr = mcPresupuestoInicial(e.n, ligaE, dif) } catch (x) { }
  const C = el.querySelector('.en-clb'), S = el.querySelector('.en-selb');
  const inp = (id, rot, ph, f) => `<div class="en-in"><span>${rot}</span><input value="${esc(($(id) || {}).value || '')}" placeholder="${esc(ph)}" aria-label="${rot}" maxlength="40" autocomplete="off" oninput="${f}(this.value)"></div>`;
  C.innerHTML = e ? `${badge(e.n, 96)}<h2>${esc(e.n)}</h2><small>${esc(corto(ligaE))} · ${esc(pais(ligaE))}</small>
    <div class="en-kv">${g ? `<div>Plantel<b>${g} GRL</b></div>` : ''}${pr != null ? `<div>Presupuesto<b>${esc(plata(pr))}</b></div>` : ''}
     <div class="en-dif">Dificultad<span class="en-sg">${DIF.map(d => `<a role="button" tabindex="0" class="${d === dif ? 'en-on' : ''}" onclick="FX.ncDif('${d}')">${d}</a>`).join('')}</span></div>
     ${inp('manager', 'Entrenador', 'Tu nombre', 'FX.ncMan')}${inp('saveName', 'Partida', e.n + ' ' + new Date().getFullYear(), 'FX.ncSav')}</div>
    <button type="button" class="en-btn en-y" onclick="MC12.ncGo()">Empezar carrera</button>` : '<p class="en-vac">Elegí un equipo.</p>';
  S.innerHTML = e ? `${badge(e.n, 44)}<div><b>${esc(e.n)}</b><small>${[g ? g + ' GRL' : '', pr != null ? plata(pr) : '', corto(ligaE)].filter(Boolean).map(esc).join(' · ')}</small></div><button type="button" class="en-btn en-y" onclick="MC12.ncGo()">Empezar</button>` : '';
  S.hidden = !e;
  if (window.MCMov) try { el.querySelectorAll('.en-chips,.en-sg').forEach(x => MCMov.marcador(x)); if (entrar) MCMov.entrar(el, { escalonado: true }) } catch (x) { }
}

/* acciones: siempre sobre los controles de siempre */
const pon = (ids, v) => ids.forEach(id => { const x = $(id); if (x) x.value = v });
Object.assign(FX, {
  nuevacarrera: pintar,
  ncClub: i => { const b = document.querySelectorAll('#m12NC .cgr > .cc')[i]; if (b) b.click() },
  ncPais: p => { const L = $('m12ncL'); const c = L && [...L.options].map(o => o.value).find(c => pais(c) === p); if (c) MC12.ncC(c) },
  ncOrden: v => { ORD = v === 'nombre' ? 'nombre' : 'media'; pintar() },
  ncDif: d => { pon(['difficulty', 'm12ncD'], d); pintar() },
  ncMan: v => pon(['manager', 'm12ncM'], v),
  ncSav: v => pon(['saveName', 'm12ncS'], v)
});

/* cuándo se dibuja: al entrar (go) y cada vez que #m12NC se rehace (región, liga, club, buscador con su demora) */
let mo = null;
function vigilar() {
  const M = $('m12NC'); if (!M || M.__en) return; M.__en = 1;
  mo = new MutationObserver(() => pintar()); mo.observe(M, { childList: true });
}
function enganchar() {
  const o = window.go; if (typeof o !== 'function' || o.__nc) return;
  const w = function (id) { const r = o.apply(this, arguments); if (id === 'newcareer') try { vigilar(); pintar(true) } catch (e) { console.warn('FX nuevacarrera', e) } return r };
  Object.keys(o).forEach(k => { w[k] = o[k] }); w.__nc = 1; window.go = w;
}
if (document.readyState === 'complete') setTimeout(enganchar, 0); else addEventListener('load', () => setTimeout(enganchar, 0));
/* este archivo se pide recién al salir del inicio (FX.js): si llega con la pantalla ya abierta, se dibuja */
try { if (document.querySelector('#newcareer.active')) { vigilar(); pintar(true) } } catch (e) { console.warn('FX nuevacarrera', e) }
})();
