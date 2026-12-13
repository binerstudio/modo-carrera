/* «Estadio de noche» (diseno/index.html S.noticias): a la izquierda la fecha grande, Avanzar, las categorías y 4 notas con la
   foto de su tipo; a la derecha (arriba en vertical) el posteo destacado. Mismos datos y acciones que la 13.0; si el pack
   tiene fotos del club, va esa foto en lugar de la de la guía. CSS: css/en/noticias.css */
const FT = { R: 'gol', G: 'gol', S: 'gol', K: 'gol', T: 'fichajes', M: 'fichajes', X: 'fichajes', U: 'fichajes', I: 'lesion', C: 'victoria', L: 'victoria', N: 'selecciones', V: 'selecciones', O: 'calendario', F: 'derrota', P: 'prensa' };
const TG = { I: 'r', F: 'r', P: 'b', N: 'b', V: 'b', T: '', M: '', X: '', U: '', C: '', L: '' };
const malo = v => (v.t === 'A' && v.kick === 'Descenso') || (v.t === 'S' && v.kick === 'Racha' && /perdió/.test(v.tit));
function foto(v, m) { const g = v.g || {}, club = g.club || g.a || v.club, pk = window.MCPack && club ? MCPack.imagenClub(club, hash(v.id)) : null;
  if (pk) return `<img class="en-ph en-pk" src="${pk}" alt="" loading="lazy">`;
  const f = malo(v) ? 'derrota' : v.t === 'A' ? 'victoria' : FT[v.t] || 'gol';
  return `<span class="en-ph" style="background-image:url(${window.FX ? FX.fotoUrl(f, { m }) : 'assets/ui/' + f + '-m.webp'})"></span>` }
function render() {
  const sec = document.getElementById('news'); if (!sec) return; const c = CAR(); if (!c) return;
  const V = todas(), sel = P.tab === 'todo' ? V : V.filter(v => v.cat === P.tab);
  const lead = (P.sel && sel.find(v => v.id === P.sel)) || (P.tab === 'todo' ? (sel.find(v => v.imp >= 2) || sel[0]) : sel[0]);
  const resto = sel.filter(v => v !== lead), d = hoy(), i = lead ? sel.indexOf(lead) : -1, sig = sel.length > 1 ? sel[(i + 1) % sel.length] : null;
  const nota = v => `<button type="button" class="en-p en-nc en-noche" onclick="MCNoticias.elegir('${v.id}')">${foto(v, true)}<span class="en-tx"><span class="en-tag ${malo(v) ? 'en-r' : TG[v.t] == null ? 'en-n' : TG[v.t] ? 'en-' + TG[v.t] : ''}">${esc(v.kick)}</span><h4>${esc(v.tit)}</h4><small>${esc(v.txt)}</small><small>${esc(hace(v))}</small></span></button>`;
  const g = lead && lead.g || {}, cs = lead ? (g.k === 'marcador' ? `${badge(g.a, 30)}<b>${g.x} - ${g.y}</b>${badge(g.b, 30)}` : clubesDe(lead).map(x => badge(x, 30)).join('')) : '';
  const h = lead ? hash(lead.id) : 0, imp = lead ? (lead.imp || 0) + 1 : 0, I = n => window.FX ? FX.I(n) : '';
  sec.innerHTML = `<div class="en-r en-main en-s-noticias" data-tema="fijo"><div class="en-nt"><div class="en-ntL">
   <div class="en-date"><div><h1>${esc(DIAS[d.getDay()])} ${d.getDate()} de ${esc(MESES[d.getMonth()])}</h1><p>Temporada ${temp(c.season)} · Fecha ${c.round || 0} · ${esc(c.club)}</p></div><button type="button" class="en-btn en-y" onclick="window.FX?FX.avanzar():openMatch()">Avanzar</button></div>
   <div class="en-cats" role="tablist">${TABS.map(t => `<button type="button" role="tab" aria-selected="${P.tab === t[0]}" class="${P.tab === t[0] ? 'en-on' : ''}" onclick="MCNoticias.tab('${t[0]}')">${t[1]}</button>`).join('')}</div>
   <div class="en-ng">${resto.map(nota).join('')}</div></div>
   ${lead ? `<div class="en-p en-post en-noche" role="button" tabindex="0" onclick="MCNoticias.ver('${lead.id}')" onkeydown="if(event.key==='Enter')this.click()">
    <div class="en-hd2"><span class="en-av2">${window.MCMarca ? MCMarca.simbolo({ px: 24 }) : ''}</span><div><b>Diario de la Carrera <i aria-label="cuenta verificada">✓</i></b><small>@DiarioCarrera · ${esc(lead.kick)}</small></div><time>${esc(hace(lead))}</time>${sig ? `<button type="button" class="en-sig" aria-label="Siguiente noticia" onclick="event.stopPropagation();MCNoticias.elegir('${sig.id}')">${I('chev')}</button>` : ''}</div>
    <p><b>${esc(lead.tit)}</b>. ${esc(lead.txt)}</p>
    <div class="en-pic">${foto(lead, FX.vert())}${cs ? `<div class="en-cs">${cs}</div>` : ''}</div>
    <div class="en-ft"><span>${I('msg')}${num(12 * imp + h % 90)}</span><span>${I('rep')}${num(8 * imp + h % 40)}</span><span>${I('heart')}${num(60 * imp * imp + h % 900)}</span><em>Red social</em></div></div>`
    : '<div class="en-p en-post en-vacio"><p>Todavía no hay noticias en esta sección. Se llena sola a medida que avanza la temporada.</p></div>'}</div></div>`;
  try { const k = sec.querySelector('.en-cats'); window.MCMov && MCMov.marcador(k) } catch (e) { } }
