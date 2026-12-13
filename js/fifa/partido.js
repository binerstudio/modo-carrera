/* MODO CARRERA · «Estadio de noche» · PARTIDO: previa y alineaciones (#fxPrev en la página match mientras match.phase === 'pre').
   Solo presentación; el detalle está en la cabecera de css/en/partido.css. FXP.previa() (la llama FX.revisar()),
   FXP.vista('previa' | 'ali'), FXP.jugar() (= mcVerPartido), FXP.camiseta(), FXP.estadio(). */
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
function previa() {
  const sec = $('match'), m = MAT(), c = CAR(), B = D.body; let el = $('fxPrev');
  const ver = !!(sec && sec.classList.contains('active') && m && c && m.phase === 'pre');
  B.classList.toggle('fx-previa', ver);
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
  camiseta() { const m = MAT(), c = CAR(); if (!m || !c) return; const S = lados(m, c), u = seg(() => MCCamisetas.partido(S[0].club, S[1].club).usa, ''),
      kit = (L, o) => `<div>${F().camiseta(L.club, { num: 10 })}<b>${esc(L.club)}</b><small>${o}</small></div>`;
    hoja('Camisetas del partido', `<div class="en-kits">${kit(S[0], 'Titular · local')}${kit(S[1], (u === 'suplente' ? 'Suplente' : u === 'tercera' ? 'Tercera' : 'Titular') + ' · visitante')}</div><p>El visitante usa la camiseta que más contrasta con la del local.</p>`) },
  estadio() { const m = MAT(), c = CAR(); if (!m || !c) return; const S = lados(m, c);
    hoja(est(m, S[0]), `<div class="en-dat">${[...ctx(m).t.split(/[·.]/), S[0].o && 'Infraestructura: nivel ' + (+c.stadium || 1), comp(m, c)].map(x => x && x.trim() ? `<div>${esc(x.trim())}</div>` : '').join('')}</div>`) }
});
/* al menú del partido (lo arma y lo repinta js/partido2d/ver-partido.js) se le sacan los dibujitos de los títulos */
const sh = $('sheet'); if (sh) new MutationObserver(() => sh.querySelectorAll('.vp-op>b').forEach(b => { b.textContent = b.textContent.replace(/^[^\p{L}¿¡]+/u, '') })).observe(sh, { childList: true });
try { matchMedia('(max-width:600px)').addEventListener('change', previa) } catch (e) { }
})();
