/* MODO CARRERA · «Estadio de noche» · PLANTEL (equipo titular) y TÁCTICAS
   PLANTEL — diseno/objetivo/plantel-h.jpg y plantel-v.jpg (maqueta: S.plantel en diseno/index.html).
   Render nuevo (#enPl, hijo directo de #squad) con el marcado de la maqueta y los datos de la carrera:
     barra (formación, Alinear mejor once, GRL del equipo) · cancha en perspectiva con las 11 cartas · suplentes / reservas ·
     ficha del elegido (foto, posiciones, media en el rombo, forma / moral / estado físico, atributos con barra y diferencia
     contra el promedio del plantel, datos, Cambiar y Detalles). En el celular la ficha es una hoja que sube al tocar una carta
     (body.fx-hoja), con velo, tirador y ✕.
   El #m12Q de la 12.x queda vivo y oculto mientras se ve el equipo titular: de él se lee quién está elegido (.pnq.sel .ob),
   si la tira muestra suplentes o reservas (.bt2 .on) y las formaciones que ofrece (.fsel select). En la vista «Plantel»
   (lista: MC12.sqView('list')) #enPl se esconde y se ve #m12Q como siempre.
   Solo presentación. Cada control llama a lo que ya existía: setFormation, autoLineup + MC12.sqView('xi'), MC12.q2Sel,
   MC12.q2Bt, mcPlayerMenu (Cambiar; también con doble clic en una carta) y openPlayer (Detalles).
   Lo que la objetivo muestra y el juego no calcula no se dibuja: capitán, Regate, últimos 5 partidos del jugador.
   Se carga después de js/fifa/fifa.js y se cuelga de window.FXP: FXP.plantel() (la llama FX.revisar() después de cada go()
   y cada vez que el juego redibuja algo dentro de main: por eso cada parte se repinta solo si su HTML cambió).
   TÁCTICAS — diseno/objetivo/tacticas-h.jpg y tacticas-v.jpg (maqueta: S.tacticas en diseno/pantallas2.js).
   Render nuevo (#enTa, hijo directo de #tactics) con la misma cancha y las mismas cartas del equipo titular:
     barra con el selector de formación · cancha (clic en una carta = selectSpot: elegir / intercambiar) · plan de juego (cabecera
     con la foto `tacticas`, estilo con flechas, mentalidad, 4 deslizadores, instrucciones, Alinear mejor once y Guardar táctica).
   El #m12T de la 12.x queda vivo y oculto (las pruebas leen sus camisetas, #m12T .tk svg): de él se leen las formaciones, el estilo
   con su descripción, las 5 mentalidades, los deslizadores y las instrucciones con su estado. Cada control llama a lo que ya
   existía: setFormation, selectSpot, MC12.tStyle, xSlide + MC12.tac, MC12.tIns, autoLineup + MC12.tac y xApply.
   No se dibuja (el juego no lo tiene): «Con balón / Sin balón», el capitán y «Restablecer». */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const F = () => window.FX;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CAR = () => { try { return typeof career !== 'undefined' ? career : null } catch (e) { return null } };
const vert = () => F().vert();
const seguro = (f, d) => { try { const r = f(); return r == null ? d : r } catch (e) { return d } };
const m12 = (f, a, d) => seguro(() => window.MC12[f](a), d);

/* los 6 atributos que tiene un jugador de la carrera (los mismos de la 12.x, con su valor por defecto) */
const ATR = [['pace', 'Ritmo', 60], ['shooting', 'Tiro', 60], ['passing', 'Pase', 60], ['defending', 'Defensa', 60], ['stamina', 'Resistencia', 70], ['strength', 'Físico', 65]];
function prom(c) { const o = {}; ATR.forEach(([k]) => { const v = c.players.map(p => +p[k] || 0).filter(Boolean); o[k] = v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0 }); return o }
const moral = m => m >= 80 ? ['Muy feliz', 'g'] : m >= 65 ? ['Contento', 'g'] : m >= 45 ? ['Normal', 'o'] : ['Disconforme', 'rd'];
const fisico = f => f >= 90 ? ['Óptimo', 'g'] : f >= 75 ? ['Bien', 'g'] : f >= 60 ? ['Cansado', 'o'] : ['Agotado', 'rd'];
function forma() { const R = seguro(() => (MC12.userFixtures() || []).filter(f => f.played).slice(-5).map(f => f.res), []); if (!R.length) return ['Sin partidos', '']; const p = R.reduce((a, r) => a + (r === 'W' ? 3 : r === 'D' ? 1 : 0), 0) / R.length; return p >= 2 ? ['Muy buena', 'g'] : p >= 1.2 ? ['Buena', 'g'] : p >= .7 ? ['Regular', 'o'] : ['Mala', 'rd'] }
const estrellas = n => { n = Math.max(0, Math.min(5, +n || 0)); return `<span class="en-est">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>` };
/* el color del club para el degradado de la carta: el primero de sus dos colores que no sea casi blanco ni casi negro */
function colorClub(club) {
  const L = seguro(() => MCEscudo.colores(club), []) || [];
  const luz = h => { const m = /^#?([0-9a-f]{6})$/i.exec(String(h).trim()); if (!m) return -1; const n = parseInt(m[1], 16); return (.299 * (n >> 16 & 255) + .587 * (n >> 8 & 255) + .114 * (n & 255)) / 255 };
  return L.find(h => { const l = luz(h); return l > .12 && l < .82 }) || '';
}

/* dónde va cada carta: positions() del juego llevado a la cancha de la maqueta (más angosta arriba). Si dos cartas se pisan
   (el arquero con el central del medio en las líneas de 3 y de 5, el volante con los centrales), sube la línea entera */
function lugares(co, v) {
  const cw = v ? 15.2 : 9, ch = v ? 16.4 : 21.4;   /* ancho y alto de una carta en % de la cancha, en el tamaño más apretado */
  const X = o => Math.max(cw / 2, Math.min(100 - cw / 2, 50 + (o.x - 50) * Math.max(.66, Math.min(1.12, v ? .88 + .0037 * o.t : .59 + .0058 * o.t))));
  const L = co.map((q, i) => ({ i, x: +q[0], y: +q[1], t: v ? q[1] * 1.055 - 2.8 : q[1] * 1.014 + 1.8 })), ord = L.slice().sort((a, b) => b.y - a.y), ya = [];
  for (let k = 0; k < ord.length;) {
    let n = k + 1; while (n < ord.length && ord[n - 1].y - ord[n].y <= 6) n++;   /* una línea: cartas a la misma altura (±6) */
    const lin = ord.slice(k, n); let sube = 0;
    lin.forEach(a => ya.forEach(b => { if (Math.abs(X(a) - X(b)) < cw && b.t - a.t < ch) sube = Math.max(sube, ch - (b.t - a.t)) }));
    lin.forEach(a => { a.t -= sube; ya.push(a) }); k = n;
  }
  return L.map(o => [X(o), Math.max(ch / 2 - 4, o.t)]);
}

/* la carta de la maqueta; `en-nl` = apellido de 10 letras o más (va un punto más chico para que entre) */
function carta(p, i, lab, r, estilo, doble, clic) {
  const fit = Math.max(0, Math.min(100, +p.fitness || 0)), u = F().cara(p.name), nom = String(m12('short', p.name, p.name));
  return `<button type="button" class="en-card${fit < 60 ? ' en-flo' : fit < 80 ? ' en-fmd' : ''}${nom.length >= 10 ? ' en-nl' : ''}" data-i="${i}" style="${estilo || ''}--v:${fit}%" onclick="${clic || `MC12.q2Sel(${i})`}"${doble ? ` ondblclick="mcPlayerMenu(${i})"` : ''} title="${esc(m12('nm', p.name, p.name))}">`
    + `<span class="en-f">${u ? `<img src="${esc(u)}" alt="">` : ''}<span class="en-ov">${esc(r)}</span><span class="en-po">${esc(lab)}</span>${p.injury ? '<span class="en-cap en-les" title="Lesionado">+</span>' : p.suspended ? '<span class="en-cap en-sus" title="Suspendido"></span>' : ''}</span>`
    + `<span class="en-nm">${esc(nom)}</span><span class="en-fb"></span></button>`;
}

function ficha(c, i, lab, er) {
  const p = c.players[i], I = F().I, u = F().cara(p.name), P = prom(c);
  const fo = forma(), mo = moral(+p.morale || 0), fi = fisico(+p.fitness || 0), cls = k => k ? ` class="en-${k}"` : '';
  const ini = +(String(p.vFir || '').split('|')[0]) || p.rating, dg = p.rating - ini;   /* cuánto cambió su media desde que llegó (13.0) */
  const band = m12('flag', p.nat, ''), baja = p.injury ? ['Lesión', String(p.injury)] : p.suspended ? ['Suspendido', (+p.suspended || 1) + (+p.suspended === 1 ? ' partido' : ' partidos')] : null;
  return `<i class="en-grab" aria-hidden="true"></i><button type="button" class="en-fix" aria-label="Cerrar" onclick="FXP.cerrarFicha()">✕</button>
 <div class="en-hero">${u ? `<div class="en-ph en-cara"><img src="${esc(u)}" alt=""></div>` : F().foto('jugador-busto')}<div class="en-kick">${esc(lab)}${lab !== p.pos ? ' · ' + esc(p.pos) : ''}</div><h2>${esc(m12('sur', p.name, p.name))}</h2>
  <div class="en-meta">${p.nat && p.nat !== '—' ? `${band ? `<span class="en-bd">${band}</span>` : ''}${esc(p.nat)}` : ''}${F().badge(c.club, 20)}${esc(c.club)}</div>${baja ? `<div class="en-baja"><span class="en-tag en-r">${baja[0]}</span>${esc(baja[1])}</div>` : ''}<div class="en-dia"><b>${esc(er)}</b></div></div>
 <div class="en-st3"><div><small>FORMA</small><b${cls(fo[1])}>${fo[0]}</b></div><div><small>MORAL</small><b${cls(mo[1])}>${mo[0]}</b></div><div><small>ESTADO FÍSICO</small><b${cls(fi[1])}>${fi[0]} · ${Math.round(+p.fitness || 0)}%</b></div></div>
 <div class="en-at">${ATR.map(([k, n, def]) => { const v = +p[k] || def, d = Math.round(v - P[k]); return `<div><span>${n}</span><i><u data-en-barra style="--v:${Math.max(0, Math.min(100, v))}%"></u></i><b>${v}</b><em class="${d > 0 ? 'en-g' : d < 0 ? 'en-rd' : ''}" title="Contra el promedio del plantel">${d ? (d > 0 ? '+' : '−') + Math.abs(d) : ''}</em></div>` }).join('')}</div>
 <div class="en-kv"><div>Edad<b>${esc(p.age)}</b></div><div>Pie hábil<b>${esc(p.foot || '—')}</b></div><div>Media<b>${esc(p.rating)}${dg ? `<small class="${dg > 0 ? 'en-g' : 'en-rd'}">${dg > 0 ? '+' : '−'}${Math.abs(dg)}</small>` : ''}</b></div><div>Potencial<b>${esc(p.potential || p.rating)}</b></div>
  <div>Contrato<b>${p.contract != null ? esc(p.contract) + (+p.contract === 1 ? ' año' : ' años') : '—'}</b></div><div>Valor<b>${esc(seguro(() => mcMoney(p.value), '$' + p.value + 'M'))}</b></div><div>Pie malo<b>${estrellas(p.weakFoot)}</b></div><div>Perfil<b>${esc(p.personality || '—')}</b></div></div>
 <div class="en-acts"><button type="button" class="en-btn" onclick="mcPlayerMenu(${i})">${I('swap')}Cambiar</button><button type="button" class="en-btn en-y" onclick="openPlayer(${i})">Detalles</button></div>`;
}

const pinta = (el, html) => { if (el && el.__h !== html) { el.__h = html; el.innerHTML = html; return true } return false };
function cerrarFicha() { document.body.classList.remove('fx-hoja') }
const nivelF = f => f < 60 ? 'rd' : f < 80 ? 'o' : 'g';
const plata = v => seguro(() => mcMoney(v), '$' + v + 'M');

/* ===== PLANTEL · LISTA (vista «Plantel»: MC12.sqView('list')) =====
   #enPlL (hijo directo de #squad): tabla del plantel (foto, jugador, posición, edad, estado físico, media, valor; la fila abre la ficha:
   openPlayer) y al costado el club (GRL del equipo, valor, edad promedio, salarios) con suplentes y reservas (mcPlayerMenu), como la 12.x.
   El #m12Q de la 12.x queda vivo y oculto. */
function lista(sec, c, Q) {
  let L = $('enPlL'); const on = !!(c && Q && seguro(() => MC12.sqMode(), 'xi') === 'list');
  if (sec.classList.contains('en-ls') !== on) sec.classList.toggle('en-ls', on);
  if (!on) { if (L && !L.hidden) L.hidden = true; return }
  if (!L) { L = document.createElement('div'); L.id = 'enPlL'; L.className = 'en-r en-main en-s-lista'; L.setAttribute('data-tema', 'fijo'); sec.insertBefore(L, Q.nextSibling) }
  if (L.hidden) L.hidden = false;
  const P = c.players || [], I = F().I, zona = i => seguro(() => zoneOf(i), i < 11 ? 'xi' : 'bench'), zn = i => seguro(() => MC_ZN[zona(i)], '') || '';
  const suma = k => P.reduce((a, p) => a + (+p[k] || 0), 0), edad = (suma('age') / Math.max(1, P.length)).toFixed(1).replace('.', ',');
  const fila = (p, i) => { const f = Math.round(+p.fitness || 0), baja = (p.injury ? ' · lesionado' : '') + (p.suspended ? ' · suspendido' : '');
    return `<button type="button" class="en-lr" onclick="openPlayer(${i})"><span class="en-th">${F().figura(p.name, c.club)}</span><span class="en-nm">${esc(m12('nm', p.name, p.name))}<small><b class="en-sv">${esc(p.pos)} · ${esc(p.age)} años · ${f}% · </b>${esc(zn(i))}${baja}</small></span>`
      + `<span class="en-pos">${esc(p.pos)}</span><span class="en-ed">${esc(p.age)}</span><span class="en-fis en-${nivelF(f)}">${f}%</span><span class="en-ovb">${esc(p.rating)}</span><span class="en-val">${esc(plata(p.value))}</span></button>` };
  const chica = i => `<button type="button" class="en-lr" onclick="mcPlayerMenu(${i})"><span class="en-th">${F().figura(P[i].name, c.club)}</span><span class="en-nm">${esc(m12('sur', P[i].name, P[i].name))}</span><span class="en-pos">${esc(P[i].pos)}</span><span class="en-ovb">${esc(P[i].rating)}</span></button>`;
  const ban = P.map((p, i) => i).filter(i => zona(i) === 'bench'), res = P.map((p, i) => i).filter(i => zona(i) !== 'bench' && zona(i) !== 'xi');
  pinta(L, `<div class="en-lsg"><div class="en-p en-lsm"><div class="en-hd">Plantel completo<small>${P.length} jugadores</small></div>
 <div class="en-lh"><span></span><span>Jugador</span><span>Pos.</span><span>Edad</span><span>Físico</span><span>GRL</span><span class="en-der">Valor</span></div>${P.map(fila).join('')}</div>
 <div class="en-lss"><div class="en-p en-lst"><div class="en-lc">${F().badge(c.club, 44)}<b>${esc(c.club)}</b><div class="en-grl">GRL DEL EQUIPO <b>${esc(seguro(() => avgRating(), 0))}</b></div></div>
  <div class="en-kv"><div>Valor del plantel<b>${esc(plata(+suma('value').toFixed(2)))}</b></div><div>Edad promedio<b>${edad} años</b></div><div>Salarios<b>${esc(plata(+suma('wage').toFixed(2)))}</b></div></div></div>
  <div class="en-p en-lsb"><div class="en-hd">Suplentes${window.MCCantera ? `<button type="button" class="en-lk" onclick="MCCantera.abrir()">Reserva y juveniles${I('der')}</button>` : ''}</div>${ban.map(chica).join('') || '<p class="en-vac">Sin suplentes.</p>'}
  ${res.length ? `<div class="en-kick">Reservas (${res.length})</div>${res.map(chica).join('')}` : ''}</div></div></div>`);
}

function plantel() {
  const sec = $('squad'), c = CAR(); if (!sec || !c || !sec.classList.contains('active')) return;
  const Q = $('m12Q'); let R = $('enPl');
  const ob = Q && seguro(() => MC12.sqMode(), 'xi') !== 'list' && Q.querySelector('.pnq.sel .ob'), m = ob && /\((\d+)\)/.exec(ob.getAttribute('onclick') || '');
  const P = c.players || [], sel = m ? +m[1] : -1;
  if (!m || !P[sel]) {   /* vista «Plantel» (lista) o sin equipo titular dibujado */
    if (R && !R.hidden) R.hidden = true; if (sec.classList.contains('en-xi')) sec.classList.remove('en-xi'); cerrarFicha(); lista(sec, c, Q); return;
  }
  lista(sec);
  if (!R) {
    R = document.createElement('div'); R.id = 'enPl'; R.className = 'en-r en-main en-s-plantel'; R.setAttribute('data-tema', 'fijo');
    R.innerHTML = `<div class="en-pl"><div class="en-plL"><div class="en-p en-pbar"></div>
 <div class="en-pitch"><div class="en-grass"><i class="en-mid"></i><i class="en-cir"></i><i class="en-b1"></i><i class="en-b2"></i><i class="en-b3"></i><i class="en-b4"></i></div><div class="en-cards"></div></div>
 <div class="en-p en-subs"></div></div><button type="button" class="en-fiv" aria-label="Cerrar la ficha" onclick="FXP.cerrarFicha()"></button><div class="en-p en-fi"></div></div>`;
    sec.insertBefore(R, Q.nextSibling);
    if (window.MCMov) try { MCMov.hoja(R.querySelector('.en-fi'), { cerrar: cerrarFicha }) } catch (e) { }
  }
  if (R.hidden) R.hidden = false; if (!sec.classList.contains('en-xi')) sec.classList.add('en-xi');
  const v = vert(), I = F().I, q = s => R.querySelector(s), k = colorClub(c.club); if (R.__k !== k) { R.__k = k; if (k) R.style.setProperty('--k', k); else R.style.removeProperty('--k') }
  const co = seguro(() => positions(c.formation || '4-3-3'), []), G = seguro(() => slotGroups(c.formation), []);
  const rol = i => i < 11 ? seguro(() => slotLabel(i), P[i].pos) : P[i].pos, med = i => i < 11 ? seguro(() => effRating(P[i], G[i]), P[i].rating) : P[i].rating;
  const zona = i => seguro(() => zoneOf(i), i < 11 ? 'xi' : 'bench');
  /* barra: formación (las que ofrece el selector de la 12.x), alinear mejor once, GRL del equipo */
  const ops = [...Q.querySelectorAll('.fsel select option')], act = ops.find(o => o.selected) || ops[0];
  pinta(q('.en-pbar'), `<label class="en-sel"><span>${esc(act ? act.textContent : (c.formation || '') + ' ' + (c.style || ''))}</span>${I('chev')}<select aria-label="Formación" onchange="setFormation(this.value)">${ops.map(o => `<option value="${esc(o.value)}"${o === act ? ' selected' : ''}>${esc(o.textContent)}</option>`).join('')}</select></label>
 <button type="button" class="en-btn" onclick="autoLineup();MC12.sqView('xi')">Alinear mejor once</button><div class="en-grl">GRL DEL EQUIPO <b>${esc(seguro(() => avgRating(), 0))}</b></div>`);
  /* cancha: los 11 titulares */
  const lg = lugares(P.slice(0, 11).map((p, i) => co[i] || [50, 50]), v);
  pinta(q('.en-cards'), P.slice(0, 11).map((p, i) => carta(p, i, rol(i), med(i), `left:${lg[i][0].toFixed(1)}%;top:${lg[i][1].toFixed(1)}%;`, true)).join(''));
  /* tira: suplentes o reservas */
  const res = !!Q.querySelector('.bns .bt2 button.on[onclick*="res"]'), tira = P.map((p, i) => i).filter(i => res ? zona(i) !== 'bench' && zona(i) !== 'xi' : zona(i) === 'bench'), otra = P.length - 11 - tira.length;
  pinta(q('.en-subs'), `<div class="en-subh"><div class="en-kick">${res ? 'Reservas' : 'Suplentes'}</div><button type="button" class="en-lk" onclick="MC12.q2Bt('${res ? 'bench' : 'res'}')">${res ? 'Suplentes' : 'Reservas'} (${Math.max(0, otra)})${I('der')}</button></div>
 <div class="en-rw">${tira.map(i => carta(P[i], i, P[i].pos, P[i].rating)).join('') || '<p class="en-vac">No hay jugadores acá.</p>'}</div>`);
  /* la carta elegida (sin repintar las demás) y su ficha */
  R.querySelectorAll('.en-card[data-i]').forEach(b => { const on = +b.dataset.i === sel; if (b.classList.contains('en-on') !== on) b.classList.toggle('en-on', on) });
  const fi = q('.en-fi'); if (pinta(fi, ficha(c, sel, rol(sel), med(sel))) && window.MCMov) try { MCMov.barras(fi) } catch (e) { }
}
/* ===== TÁCTICAS ===== */
const may = t => { t = String(t || '').trim().toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1) };   /* «Presión Alta» → «Presión alta» (como la maqueta) */
const ROT = { depth: 'Línea defensiva' };   /* «Líneas» de la 12.x mueve la línea defensiva (xSlide: career.line) */
function tacticas() {
  const sec = $('tactics'), c = CAR(); if (!sec || !c || !sec.classList.contains('active')) return;
  const T = $('m12T'); if (!T || !T.querySelector('.tk')) return;
  let R = $('enTa');
  if (!R) {
    R = document.createElement('div'); R.id = 'enTa'; R.className = 'en-r en-main en-s-tacticas'; R.setAttribute('data-tema', 'fijo');
    R.innerHTML = `<div class="en-pl"><div class="en-plL"><div class="en-p en-pbar"></div>
 <div class="en-pitch"><div class="en-grass"><i class="en-mid"></i><i class="en-cir"></i><i class="en-b1"></i><i class="en-b2"></i><i class="en-b3"></i><i class="en-b4"></i></div><div class="en-cards"></div></div></div>
 <div class="en-p en-tac"></div></div>`;
    sec.insertBefore(R, T.nextSibling);
  }
  if (!sec.classList.contains('en-ta')) sec.classList.add('en-ta');
  const v = vert(), I = F().I, q = s => R.querySelector(s), k = colorClub(c.club); if (R.__k !== k) { R.__k = k; if (k) R.style.setProperty('--k', k); else R.style.removeProperty('--k') }
  const P = c.players || [], co = seguro(() => positions(c.formation || '4-3-3'), []), G = seguro(() => slotGroups(c.formation), []);
  const tx = (s, d) => { const e = T.querySelector(s); return e ? e.textContent.trim() : d };
  /* barra: el selector de formación de la 12.x */
  const ops = [...T.querySelectorAll('.pn.xi .fs select option')], act = ops.find(o => o.selected) || ops[0];
  pinta(q('.en-pbar'), `<label class="en-sel"><span>${esc(act ? act.textContent : (c.formation || '') + ' ' + (c.style || ''))}</span>${I('chev')}<select aria-label="Formación" onchange="setFormation(this.value)">${ops.map(o => `<option value="${esc(o.value)}"${o === act ? ' selected' : ''}>${esc(o.textContent)}</option>`).join('')}</select></label>`);
  /* cancha: los 11 titulares; clic = selectSpot (elegir y, con el segundo, intercambiar) */
  const sel = seguro(() => selectedSpot, null), lg = lugares(P.slice(0, 11).map((p, i) => co[i] || [50, 50]), v);
  pinta(q('.en-cards'), P.slice(0, 11).map((p, i) => carta(p, i, seguro(() => slotLabel(i), p.pos), seguro(() => effRating(p, G[i]), p.rating), `left:${lg[i][0].toFixed(1)}%;top:${lg[i][1].toFixed(1)}%;`, false, `selectSpot(${i})`)).join(''));
  R.querySelectorAll('.en-cards .en-card[data-i]').forEach(b => { const on = +b.dataset.i === sel; if (b.classList.contains('en-on') !== on) b.classList.toggle('en-on', on) });
  /* plan de juego: todo lo que el #m12T ya calcula */
  const est = tx('.pn.es .sc b', c.style || ''), des = tx('.pn.es .sc p', '');
  const men = [...T.querySelectorAll('.pn.aj .mt select option')];
  const sl = [...T.querySelectorAll('.pn.aj .sl')].map(d => { const n = d.querySelector('input'), m = /xSlide\('(\w+)'/.exec(n && n.getAttribute('onchange') || ''); return m && [m[1], ROT[m[1]] || ((d.querySelector('span') || {}).textContent || m[1]).trim(), Math.max(0, Math.min(100, +n.value || 0))] }).filter(Boolean);
  const ins = [...T.querySelectorAll('.pn.ins .ig button')].map(b => [may(b.textContent), b.getAttribute('onclick') || '', b.classList.contains('on')]);
  pinta(q('.en-tac'), `${F().cab('tacticas', 'Plan de juego', [c.formation, c.style].filter(Boolean).join(' · '))}
 <div class="en-car"><button type="button" aria-label="Estilo anterior" onclick="MC12.tStyle(-1)">${I('back')}</button><div><b>${esc(est)}</b><small>${esc(des)}</small></div><button type="button" aria-label="Estilo siguiente" onclick="MC12.tStyle(1)" style="transform:scaleX(-1)">${I('back')}</button></div>
 <div class="en-blk"><div class="en-kick">Mentalidad</div><div class="en-sg en-men" role="radiogroup" aria-label="Mentalidad">${men.map(o => `<button type="button" role="radio" aria-checked="false" data-v="${+o.value}" onclick="xSlide('mentality',${+o.value});MC12.tac()">${esc(o.textContent)}</button>`).join('')}</div></div>
 <div class="en-blk"><div class="en-kick">Ajustes tácticos</div>${sl.map(([k, n, x]) => `<div class="en-sl"><span>${esc(n)}</span><i><u style="--v:${x}%"></u><input type="range" min="0" max="100" value="${x}" aria-label="${esc(n)}" oninput="this.previousElementSibling.style.setProperty('--v',this.value+'%');this.parentNode.nextElementSibling.textContent=this.value" onchange="xSlide('${k}',this.value);MC12.tac()"></i><b>${x}</b></div>`).join('')}</div>
 <div class="en-blk"><div class="en-kick">Instrucciones</div><div class="en-chips">${ins.map(([n, a, on]) => `<button type="button" aria-pressed="${on}"${on ? ' class="en-on"' : ''} onclick="${esc(a)}">${esc(n)}</button>`).join('')}</div></div>
 <div class="en-acts2"><button type="button" class="en-btn" onclick="autoLineup();MC12.tac()">Alinear mejor once</button><button type="button" class="en-btn en-y" onclick="xApply()">Guardar táctica</button></div>`);
  /* la mentalidad elegida se marca en el lugar (sin repintar el plan): así el marcador amarillo se desliza hasta la nueva */
  const mo = men.find(o => o.selected), sg = q('.en-sg');
  sg.querySelectorAll('button[data-v]').forEach(b => { const on = !!mo && b.dataset.v === String(+mo.value); if (b.classList.contains('en-on') !== on) { b.classList.toggle('en-on', on); b.setAttribute('aria-checked', on) } });
  if (window.MCMov) try { MCMov.marcador(sg) } catch (e) { }
}

/* en el celular, tocar una carta sube la ficha como hoja */
if (window.MC12 && MC12.q2Sel && !MC12.q2Sel.__fx) { const o = MC12.q2Sel; MC12.q2Sel = function () { const r = o.apply(this, arguments); try { if (vert()) document.body.classList.add('fx-hoja') } catch (e) { } return r }; MC12.q2Sel.__fx = 1 }
/* la cancha cambia de proporción entre parado y acostado / compu: al cruzar el corte se recolocan las cartas */
try { window.matchMedia('(max-width:600px)').addEventListener('change', () => { cerrarFicha(); try { plantel() } catch (e) { } }) } catch (e) { }

/* ===== FICHA DEL JUGADOR (página #player: la arma MC12.openPlayer12 en #playerProfile .ebFi; js/plantel/ficha.js le suma atributos,
   PlayStyles y «Marcar fijo»; js/etapa-d/pack.js, «Cambiar foto»). Se re-estila el DOM de siempre (las pruebas lo leen y lo tocan) con
   la cabecera de la ficha del plantel: foto del pack o busto fundida a la derecha y la media en el rombo. Las pestañas son sub-pestañas. */
function fichaPag() {
  const sec = $('player'), c = CAR(); if (!sec || !c || !sec.classList.contains('active')) return;
  const E = sec.querySelector('#playerProfile .ebFi'), fh = E && E.querySelector('.fh'); if (!fh || fh.querySelector('.en-ph')) return;
  E.classList.add('en-s-ficha'); E.setAttribute('data-tema', 'fijo'); fh.classList.add('en-noche');
  const h = fh.querySelector('h1'), n = h ? h.textContent.trim() : '', p = (c.players || []).find(x => m12('nm', x.name, x.name) === n || x.name === n), u = p && F().cara(p.name);
  fh.insertAdjacentHTML('afterbegin', u ? `<div class="en-ph en-cara"><img src="${esc(u)}" alt=""></div>` : F().foto('jugador-busto'));
  const g = fh.querySelector('.fg'); if (g) g.classList.add('en-dia');
  fiActiva(E);
}
/* pestañas: si la fila desborda (celular), la elegida queda a la vista (a 70 px del borde, como #enSub) */
const fiActiva = E => { const t = E && E.querySelector('.ftabs'), b = t && t.querySelector('button.on'); if (b && t.scrollWidth > t.clientWidth) t.scrollLeft = Math.max(0, b.offsetLeft - t.offsetLeft - 70) };
if (window.MC12 && MC12.fiTab && !MC12.fiTab.__fx) { const o = MC12.fiTab; MC12.fiTab = function () { const r = o.apply(this, arguments); try { fiActiva(document.querySelector('#playerProfile .ebFi')) } catch (e) { } return r }; MC12.fiTab.__fx = 1 }

/* ===== ENTRENAMIENTO (#training > #mcEnt: lo arma js/carrera/etapa-a.js y lo rehace entero en cada acción). Se re-estila el DOM de
   siempre (las pruebas leen #eaCntEnt, #eaCntRec y .ea-tabs): la cabecera .ea-top pasa a ser la cabecera de sección con la foto
   `academia` y los contadores como datos; la lista, filas con la foto del pack o el busto. Los botones son los mismos. */
function entreno() {
  const sec = $('training'), c = CAR(); if (!sec || !c || !sec.classList.contains('active')) return;
  const B = $('mcEnt'), top = B && B.querySelector('.ea-top'); if (!top) return;
  if (!B.classList.contains('en-s-entreno')) { B.classList.add('en-s-entreno'); B.setAttribute('data-tema', 'fijo') }
  if (!top.querySelector('.en-ph')) { top.classList.add('en-p', 'en-sh', 'en-noche'); top.insertAdjacentHTML('afterbegin', F().foto('academia')); const l = B.querySelector('.ea-list'); if (l) l.classList.add('en-p') }
  B.querySelectorAll('.ea-pl').forEach(r => { const a = r.firstElementChild; if (!a || a.classList.contains('en-th') || a.classList.contains('ea-pi')) return; const p = (c.players || []).find(x => 'eaP' + x.id === r.id); if (p) a.outerHTML = `<span class="en-th">${F().figura(p.name, c.club)}</span>` });
}

const FXP = window.FXP = window.FXP || {};
/* FX.revisar() llama solo a FXP.plantel: de acá salen las pantallas del área */
const area = () => { plantel(); try { tacticas() } catch (e) { console.warn('FX tacticas', e) } try { fichaPag() } catch (e) { console.warn('FX ficha', e) } try { entreno() } catch (e) { console.warn('FX entreno', e) } };
FXP.plantel = area; FXP.tacticas = tacticas; FXP.cerrarFicha = cerrarFicha;
try { area() } catch (e) { }
})();
