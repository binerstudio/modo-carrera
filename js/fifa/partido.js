/* MODO CARRERA · «Estadio de noche» · PARTIDO (previa, alineaciones, menú, final)
   PREVIA (#fxPrev en la página match, mientras match.phase === 'pre'): banda LOCAL ╳ VISITANTE, la figura de cada equipo
   (foto del pack o jugador-brazos-v), escudo V escudo y 5 botones redondos: CAMISETA, ESTADIO, ¡A JUGAR!, PLAN DE JUEGO y
   AJUSTES. ALINEACIONES: dos columnas enfrentadas con los titulares. ¡A JUGAR! hace lo mismo que COMENZAR PARTIDO
   (mcVerPartido). Solo presentación. Se carga después de js/fifa/fifa.js y se cuelga de window.FXP: FXP.previa() (la llama
   FX.revisar()), FXP.vista('previa' | 'ali'), FXP.jugar(), FXP.camiseta(), FXP.estadio().
   (Mudanza desde js/fifa/pantallas.js sin rediseño: el marcado nuevo de la maqueta lo pone el agente del área.) */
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

const vistos = new WeakSet(); let vistaPrev = 'previa';
function lados(m) { const c = CAR(); const own = (m.own || []).map(x => ({ name: (x.p || x).name, pos: x.g || (x.p || x).pos, role: x.role || x.g, num: (x.p || x).number })), riv = (m.riv || []).map(x => ({ name: x.name, pos: x.g || x.pos, role: x.role || x.g }));
  /* m.home es siempre tu club y m.away el rival; m.venue dice quién es local de verdad */
  const yo = { club: (c && c.club) || m.home, xi: own }, el = { club: yo.club === m.home ? m.away : m.home, xi: riv };
  return m.venue === 'a' ? { L: el, V: yo } : { L: yo, V: el } }
function figuraDe(lado) { const xi = lado.xi || []; const f = xi.find(x => x.pos === 'DEL') || xi.find(x => x.pos === 'MED') || xi[0] || {}; return { html: F().figura(f.name, lado.club, f.num, 'brazos'), name: f.name } }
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
   <div class="bts">${BT.map(([k, t, ic, fn]) => `<button class="cb ${k}" onclick="${fn}"><span class="o">${ic}</span><span class="l">${t}</span></button>`).join('')}</div>`;
  if (el.__h !== html) { el.__h = html; el.innerHTML = html }
}
const FXP = window.FXP = window.FXP || {};
Object.assign(FXP, {
  vista(v) { vistaPrev = v; previa() },
  jugar() { const m = MAT(); if (m) vistos.add(m); document.body.classList.remove('fx-previa'); const el = $('fxPrev'); if (el) el.remove(); window.scrollTo(0, 0); try { mcVerPartido() } catch (e) { console.warn(e) } },
  camiseta() { const m = MAT(); if (!m || !window.MCCamisetas) return; let k = null; try { k = MCCamisetas.partido(m.home, m.away) } catch (e) { }
    const kit = (club, o) => `<div class="fx-kitbox">${F().camiseta(club, { num: 10 })}<b>${esc(club)}</b><small>${o}</small></div>`;
    openModal(`<div class="fx-mod"><h2>Camisetas del partido</h2><div class="fx-kits">${kit(m.home, 'Titular · local')}${kit(m.away, k && k.usa !== 'titular' ? (k.usa === 'suplente' ? 'Suplente' : 'Tercera') + ' · visitante' : 'Titular · visitante')}</div><p class="fx-sub">El visitante usa la camiseta que más contrasta con la del local.</p><button class="fx-btn pri" onclick="closeModal()">Aceptar</button></div>`) },
  estadio() { const m = MAT(), c = CAR(); if (!m) return; const ent = /Clima:/.test(clima(m)) ? clima(m).split('·').map(s => s.trim()).filter(Boolean) : [];
    openModal(`<div class="fx-mod"><h2>Estadio de ${esc(m.home)}</h2><div class="fx-ests">${ent.map(x => `<div>${esc(x.replace(/\.$/, ''))}</div>`).join('')}${c && m.home === c.club ? `<div>Infraestructura · nivel ${+c.stadium || 1}</div>` : ''}<div>${esc(compDe(m))}</div></div><button class="fx-btn pri" onclick="closeModal()">Aceptar</button></div>`) },
  previa
});

try { previa() } catch (e) { }
})();
