/* ===== MODO CARRERA · «ESTADIO DE NOCHE» · SISTEMA (cargar partida, ajustes de la partida, copia de seguridad, editor de jugadores) =====
   Solo dibujo: cada control llama a la función que ya existía. Se carga a demanda (FX.js()). CSS: css/en/sistema.css.
   Cada página lleva su raíz .en-r.en-sys (la crea este archivo: index.html no cambia):
   - #saves   (cargar partida) · dibujo nuevo con mcSlots(); el DOM viejo (#savesList, #mcSavesNote) queda vivo y oculto.
              Continuar → mcContinue(id) · Eliminar → mcAskDelete(id) · renombrar → mcRename(id) · Nueva carrera → mcNewCareer() · copias → go('backup').
   - #more    (ajustes) · #xsPanel (lo toca etapa-d.mjs con un clic real) pasa a la raíz y sRender() lo rehace con filas de opciones
              (los mismos SS / CAT / draft / OP / sStep / sSave / sReset / sCancel de js/core/04-mc6-ui-js.js); las categorías, sub-pestañas.
   - #backup  (copia de seguridad) · dibujo nuevo que lee #mcBackupBody (renderBackup, js/core/05-mc9-datos.js), vivo y oculto:
              sus botones repiten el onclick de los viejos (mcExportBackup, mcPickImport, mcSnapshotNow, mcAskPersist, mcRestoreSnapshot…).
   - #players (editor de jugadores) · #mcPlayersBody pasa a la raíz, con la cabecera y la foto de cada jugador (FX.figura). */
(function () {
'use strict';
const FX = window.FX; if (!FX) return;
const $ = id => document.getElementById(id), { esc, I } = FX;
const CAR = () => { try { return typeof career !== 'undefined' ? career : null } catch (e) { return null } };
const G = n => { try { return window[n] || eval(n) } catch (e) { return null } };   /* SS, CAT, OP, draft, sc: globales de script (let/const) */
const ago = t => { if (!t) return 'nunca'; const d = Date.now() - t; if (d < 6e4) return 'hace instantes'; if (d < 36e5) return 'hace ' + Math.round(d / 6e4) + ' min'; if (d < 864e5) return 'hace ' + Math.round(d / 36e5) + ' h'; return 'hace ' + Math.round(d / 864e5) + ' días' };
const fl = (t, s, d, cls) => `<div class="en-opt${cls ? ' ' + cls : ''}"><span class="en-tx"><h5>${t}</h5>${s ? `<p>${s}</p>` : ''}</span>${d || ''}</div>`;
const bt = (t, on, cls, x) => `<button type="button" class="en-btn${cls ? ' ' + cls : ''}" onclick="${esc(on)}"${x || ''}>${t}</button>`;
const lbl = (t, d) => `<div class="en-lbl">${t}${d || ''}</div>`;
const plata = v => '$' + v + 'M';

function raiz(id, s) {
  const pg = $(id); if (!pg) return null; let el = pg.querySelector(':scope>.en-sys'); if (el) return el;
  el = document.createElement('div'); el.className = 'en-r en-main en-sys en-s-' + s; el.dataset.tema = 'fijo'; pg.prepend(el); pg.classList.add('en-sysp'); return el;
}
const entrar = (el, e) => { if (e && window.MCMov) try { MCMov.entrar(el, { escalonado: true }) } catch (x) { } };

/* ---------- CARGAR PARTIDA ---------- */
function saves(e) {
  const el = raiz('saves', 'cargar'); if (!el) return;
  let a = []; try { a = mcSlots().slice().sort((x, y) => y.updated - x.updated) } catch (x) { }
  const act = (CAR() || {}).id, le = +localStorage.getItem('mc_last_export') || 0;
  const card = m => { let L = {}; try { L = LEAGUES[m.country] || {} } catch (x) { } const tot = L.fecha || 38, id = JSON.stringify(m.id), on = m.id === act;
    return `<div class="en-p en-sv${on ? ' en-on' : ''}"><div class="en-svh">${FX.badge(m.club, 46)}<span class="en-tx"><h5>${esc(m.name)}${on ? ' <i class="en-tag">ACTIVA</i>' : ''}</h5><p>${esc(m.club)} · ${esc(L.nombre || m.country)}</p></span>${bt(I('brush'), `mcRename(${id})`, 'en-ic', ' title="Renombrar" aria-label="Renombrar"')}</div>
      <div class="en-kpis">${FX.kpi('TEMPORADA', m.season + '/' + String(m.season + 1).slice(-2))}${FX.kpi('FECHAS', Math.min(m.round, tot) + '/' + tot)}${FX.kpi('PRESUPUESTO', plata(m.budget))}</div>
      <p class="en-nota">Última partida: ${ago(m.updated)}</p><div class="en-acts">${bt('Continuar', `mcContinue(${id})`, 'en-y')}${bt('Eliminar', `mcAskDelete(${id})`, 'en-r2')}</div></div>` };
  el.innerHTML = FX.cab('modo-carrera', 'Cargar partida', a.length + (a.length === 1 ? ' carrera guardada' : ' carreras guardadas'), bt(I('play') + 'Nueva carrera', 'mcNewCareer()', 'en-y'))
    + `<div class="en-p en-lst">${fl('Copias de seguridad', 'Última copia exportada: ' + ago(le), bt('Abrir', "go('backup')"), le && Date.now() - le < 7 * 864e5 ? '' : 'en-al')}</div>`
    + lbl('Tus carreras') + (a.length ? `<div class="en-svs">${a.map(card).join('')}</div>` : '<p class="en-p en-vacio">Todavía no tenés carreras guardadas. Creá la primera con «Nueva carrera».</p>');
  entrar(el, e);
}

/* ---------- AJUSTES (sRender) ---------- */
function ajustes(e) {
  const el = raiz('more', 'ajustes'), P = $('xsPanel'), SS = G('SS'), CAT = G('CAT'), OP = G('OP') || {}, d = G('draft') || {}, sc = G('sc');
  if (!el || !P || !SS || !CAT) return;
  if (!el.firstChild) el.innerHTML = FX.cab('vestuario', 'Ajustes', 'La partida, el partido, el guardado y el idioma.') + '<div class="en-subs" role="group" aria-label="Categorías"></div><div class="en-aj"></div>'
    + `<div class="en-acts en-ajb">${bt('Restablecer', 'sReset()')}${bt('Cancelar', 'sCancel()')}${bt('Guardar', 'sSave()', 'en-y')}<span></span>${bt('Borrar partida guardada', 'resetGame()', 'en-r2')}</div>`;
  if (P.parentNode !== el.querySelector('.en-aj')) el.querySelector('.en-aj').appendChild(P);
  const sub = el.querySelector('.en-subs');
  sub.innerHTML = Object.keys(CAT).map(k => `<button type="button" class="${k === sc ? 'en-on' : ''}" onclick="sc=${esc(JSON.stringify(k))};sRender()">${esc(k)}</button>`).join('');
  const ops = k => (OP[k] || []).map(o => Array.isArray(o) ? o : [o, o]);
  const fila = r => { const [t, , l, k] = r, kk = esc(JSON.stringify(k));
    if (t === 'a') return fl(esc(l), '', bt('Abrir', r[3]));
    if (t === 't') return fl(esc(l), '', `<input class="en-in" value="${esc(d[k] || '')}" aria-label="${esc(l)}" oninput="draft[${kk}]=this.value">`);
    if (t === 'g') return fl(esc(l), '', `<button type="button" role="switch" aria-checked="${!!d[k]}" aria-label="${esc(l)}" class="en-tg${d[k] ? ' en-on' : ''}" onclick="draft[${kk}]=draft[${kk}]?0:1;sRender()"></button>`);
    const o = ops(k), cur = o.find(x => x[0] === d[k]) || [d[k], d[k]];
    if (o.length <= 3 && o.every(x => String(x[1]).length <= 8)) return fl(esc(l), '', `<div class="en-sg" role="group" aria-label="${esc(l)}">${o.map(x => `<button type="button" class="${x[0] === d[k] ? 'en-on' : ''}" aria-pressed="${x[0] === d[k]}" onclick="draft[${kk}]=${esc(JSON.stringify(x[0]))};sRender()">${esc(x[1])}</button>`).join('')}</div>`);
    return fl(esc(l), '', `<span class="en-stp"><button type="button" aria-label="Anterior" onclick="sStep(${kk},-1)">‹</button><b>${esc(cur[1])}</b><button type="button" aria-label="Siguiente" onclick="sStep(${kk},1)">›</button></span>`) };
  const on = sub.querySelector('.en-on'); if (on && sub.scrollWidth > sub.clientWidth) sub.scrollLeft = Math.max(0, on.offsetLeft - 70);   /* la activa a la vista (regla de los 70 px) */
  const secs = (CAT[sc] || []).filter(n => SS[n]);
  P.className = 'en-ajg' + (secs.length > 1 ? ' en-2' : '');
  P.innerHTML = secs.map(n => `<div class="en-col">${lbl(esc(SS[n][1]))}<div class="en-p en-lst">${SS[n][2].map(fila).join('')}</div></div>`).join('');
  if (window.MCMov) try { MCMov.marcador(sub); P.querySelectorAll('.en-sg').forEach(x => MCMov.marcador(x)) } catch (x) { }
  entrar(el, e);
}

/* ---------- COPIA DE SEGURIDAD (lee #mcBackupBody) ---------- */
function backup(e) {
  const el = raiz('backup', 'copia'), B = $('mcBackupBody'); if (!el || !B) return;
  const tx = n => n ? n.textContent.trim() : '', on = n => n ? n.getAttribute('onclick') || '' : '';
  /* los colores de aviso de la 13.0 (naranja / verde) los aplana tema.js: se repite su regla (última copia > 7 días o nunca; protegido Sí / No) */
  const le = +localStorage.getItem('mc_last_export') || 0;
  const est = [...B.querySelectorAll('.card:first-child .statsrow')].map(r => { const b = r.querySelector('b'), k = r.querySelector('button'), v = k ? tx(b).replace(tx(k), '').trim() : tx(b);
    const cl = b && b.id === 'mcPersist' ? (v === 'Sí' ? ' ok' : v === 'No' ? ' al' : '') : r === r.parentNode.lastElementChild && (!le || Date.now() - le > 7 * 864e5) ? ' al' : '';
    return fl(esc(tx(r.querySelector('span'))), '', `<b class="en-dato${cl}">${esc(v)}</b>${k ? bt(esc(tx(k).toLowerCase()), on(k), 'sec') : ''}`) }).join('');
  const acc = [...B.querySelectorAll(':scope>.btn')].map(b => { const o = on(b); return bt(/true/.test(o) ? 'Compartir' : /Export/.test(o) ? I('save') + 'Exportar copia' : 'Importar copia', o, /Export.*false/.test(o) ? 'en-y' : '') }).join('');
  const L = $('mcSnapList'), sn = L ? [...L.querySelectorAll('.x-panel')] : [];
  const snap = sn.length ? `<div class="en-p en-lst">${sn.map(x => fl(esc(tx(x.querySelector('b'))), esc(tx(x.querySelector('.tiny'))), [...x.querySelectorAll('button')].map(b => bt(esc(tx(b).toLowerCase()), on(b), 'sec')).join(''))).join('')}</div>` : `<p class="en-p en-vacio">${esc(tx(L && L.querySelector('p')) || '')}</p>`;
  const cr = B.querySelector('.card .between .btn'), cards = B.querySelectorAll(':scope>.card'), imp = cards[cards.length - 1];
  el.innerHTML = FX.cab('vestuario', 'Copia de seguridad', 'Exportá e importá tus partidas.', acc)
    + `<div class="en-g2c en-cp2"><div class="en-col">${lbl('Estado de tus datos')}<div class="en-p en-lst">${est}</div></div>
      <div class="en-col">${lbl('Copias automáticas', cr ? bt('Crear ahora', on(cr), 'en-lk') : '')}<p class="en-nota">${esc(tx(B.querySelector('#mcSnapList') && B.querySelector('#mcSnapList').previousElementSibling))}</p>${snap}
      ${imp && imp !== cards[0] ? `${lbl('Importante')}<div class="en-p en-vacio">${imp.querySelector('p') ? imp.querySelector('p').innerHTML : ''}</div>` : ''}</div></div>`;
  entrar(el, e);
}

/* ---------- EDITOR DE JUGADORES (#mcPlayersBody en la raíz) ---------- */
function jugadores(e) {
  const el = raiz('players', 'jugadores'), B = $('mcPlayersBody'); if (!el || !B) return;
  const p = B.querySelector(':scope>p'), sub = p ? p.textContent.trim() : '';
  let h = el.querySelector(':scope>.en-sh'); const nh = FX.cab('vestuario', 'Editor de jugadores', sub, bt(I('team') + 'Agregar jugador', "mcEditPlayer('')", 'en-y'));
  if (!h) { el.insertAdjacentHTML('afterbegin', nh); h = el.firstElementChild } else if (h.dataset.s !== sub) { h.outerHTML = nh; h = el.firstElementChild } h.dataset.s = sub;
  if (B.parentNode !== el) el.appendChild(B);
  fotos(); entrar(el, e);
}
/* la foto de cada jugador (la del pack o la de la guía) en lugar del avatar dibujado */
function fotos() {
  const L = $('mcPlList'); if (!L) return;
  L.querySelectorAll('.x-pc').forEach(r => { const ph = r.querySelector('.ph'), b = r.querySelector('b'); if (!ph || !b || ph.dataset.en) return; ph.dataset.en = 1; ph.innerHTML = FX.figura(b.textContent.trim()) });
}

/* ---------- cuándo se dibuja ---------- */
const PINTA = { saves, more: ajustes, backup, players: jugadores };
let pend = 0;
function vigilar() {
  const o = (id, f, sub) => { const n = $(id); if (!n || n.__en) return; n.__en = 1; new MutationObserver(() => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; f() }) }).observe(n, { childList: true, subtree: !!sub, characterData: !!sub }) };
  o('savesList', () => saves()); o('mcBackupBody', () => backup(), 1); o('mcPlayersBody', () => { const pg = $('players'); if (pg && pg.classList.contains('active')) jugadores() }, 1);
}
function enganchar() {
  const g = window.go; if (typeof g === 'function' && !g.__sis) { const w = function (id) { const r = g.apply(this, arguments); if (PINTA[id]) try { vigilar(); PINTA[id](true) } catch (x) { console.warn('FX sistema', x) } return r };
    Object.keys(g).forEach(k => { w[k] = g[k] }); w.__sis = 1; window.go = w }
  const s = window.sRender; if (typeof s === 'function' && !s.__sis) { const w = function () { const r = s.apply(this, arguments); try { ajustes() } catch (x) { console.warn('FX ajustes', x) } return r }; w.__sis = 1; window.sRender = w }
}
if (document.readyState === 'complete') setTimeout(enganchar, 0); else addEventListener('load', () => setTimeout(enganchar, 0));
/* este archivo llega recién al salir del inicio (FX.js): si la página ya está abierta, se dibuja */
try { vigilar(); const a = document.querySelector('main>.page.active'); if (a && PINTA[a.id]) PINTA[a.id](true) } catch (x) { console.warn('FX sistema', x) }
})();
