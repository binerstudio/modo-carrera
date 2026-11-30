/* ===== MODO CARRERA · ETAPA 7 · PANTALLA ONLINE (cuenta, nube, amigos, ligas y torneos con amigos) =====
   Se abre desde el botón ☁️ del inicio. Todo es opcional: sin cuenta y sin internet el juego sigue igual.
   Ligas y torneos online: los arma uno con el formulario de los torneos personalizados (mismo formato de la etapa 6),
   invita con un código, cada uno elige su club y se juega por fechas. Cada usuario manda SOLO su alineación y su
   táctica; el partido lo simula el servidor (supabase/functions/liga-online) con el motor del juego y una semilla
   secreta. Después cualquiera puede verificarlo acá: el juego vuelve a simularlo con la semilla y los equipos que se
   publican y tiene que dar exactamente el mismo resultado. */
(function () {
'use strict';
const N = () => window.MCNube;
let NU = null; const nucleo = () => NU ? Promise.resolve(NU) : import(new URL('supabase/functions/liga-online/nucleo.js', document.baseURI).href).then(m => (NU = m));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const badge = (n, s) => { try { return window.clubBadge ? clubBadge(n, s) : '' } catch (e) { return '' } };
const fecha = s => { try { return new Date(s).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) } catch (e) { return s || '' } };
const toast = m => { try { window.xToast ? xToast(m) : 0 } catch (e) { } };
let V = { tab: 'cuenta', modo: 'entrar', msg: '', err: '', comp: null, sub: 'partido' }, D = {}, timer = null;

/* ---------- abrir / cerrar ---------- */
function abrir(tab, o) {
  o = o || {}; if (!document.getElementById('mcOnCss')) { const s = document.createElement('style'); s.id = 'mcOnCss'; s.textContent = CSS; document.head.appendChild(s) }
  let el = document.getElementById('mcOn'); if (!el) { el = document.createElement('div'); el.id = 'mcOn'; document.body.appendChild(el) }
  V = Object.assign({ tab: tab || (N() && N().sesion() ? 'online' : 'cuenta'), modo: 'entrar', msg: '', err: '', comp: null, sub: 'partido' }, o.comp ? { comp: o.comp, tab: 'online' } : {}, o.recuperar ? { modo: 'nueva' } : {});
  D = {}; render(); cargar(); clearInterval(timer); timer = setInterval(() => { if (V.comp && document.getElementById('mcOn')) cargar(true) }, 30000);
}
function cerrar() { clearInterval(timer); const el = document.getElementById('mcOn'); if (el) el.remove() }
function render() { const el = document.getElementById('mcOn'); if (!el) return;
  const ses = N() && N().sesion(), tabs = [['cuenta', 'Cuenta'], ['nube', 'Nube'], ['amigos', 'Amigos'], ['online', 'Ligas y torneos']];
  el.innerHTML = `<div class="w"><div class="top"><h1>☁️ Online</h1><button class="x" onclick="MCOnline.cerrar()" title="Cerrar">✕</button></div>
  ${!N() || !N().configurado() ? '<div class="card">El online no está configurado en esta versión. El juego funciona igual.</div>' :
    `${!N().enLinea() ? '<div class="aviso">Sin conexión. El juego sigue funcionando igual; lo online vuelve cuando haya internet.</div>' : ''}
  <div class="tabs">${tabs.map(([k, l]) => `<button class="${V.tab === k ? 'on' : ''}" onclick="MCOnline._tab('${k}')">${l}</button>`).join('')}</div>
  ${V.msg ? `<div class="ok">${esc(V.msg)}</div>` : ''}${V.err ? `<div class="err">${esc(V.err)}</div>` : ''}
  ${V.tab === 'cuenta' ? cuenta(ses) : !ses ? `<div class="card"><p>Para usar esto necesitás una cuenta (es gratis y opcional).</p><button class="btn" onclick="MCOnline._tab('cuenta')">Crear cuenta o entrar</button></div>` :
      V.tab === 'nube' ? nube() : V.tab === 'amigos' ? amigos() : V.comp ? comp() : online()}`}</div>`;
}
function hecho(m) { V.msg = m || ''; V.err = ''; render() }
function fallo(e) { V.err = (e && e.message) || String(e); V.msg = ''; render() }
async function cargar(silencio) {
  const ses = N() && N().sesion(); if (!ses || !N().enLinea()) return;
  try {
    if (V.tab === 'cuenta') D.perfil = await N().miPerfil(true);
    if (V.tab === 'nube') D.nube = await N().enLaNube();
    if (V.tab === 'amigos') await cargarAmigos();
    if (V.tab === 'online') { if (V.comp) await cargarComp(V.comp); else await cargarMias() }
    if (!silencio) V.err = ''; render();
  } catch (e) { if (!silencio) fallo(e) }
}

/* ---------- cuenta ---------- */
function cuenta(ses) {
  if (ses) { const p = D.perfil;
    return `<div class="card"><p>Entraste como <b>${esc(ses.user && ses.user.email)}</b>${p ? ` · usuario <b>@${esc(p.usuario)}</b>` : ''}.</p>
    ${!p ? `<label>Elegí tu nombre de usuario (lo usan tus amigos para encontrarte)</label><input id="onUsr" placeholder="ej: el_diego10" maxlength="20"><button class="btn" onclick="MCOnline._perfil()">Guardar nombre de usuario</button>` : ''}
    ${V.modo === 'nueva' ? `<label>Contraseña nueva</label><input id="onP1" type="password" autocomplete="new-password"><button class="btn" onclick="MCOnline._nuevaClave()">Cambiar contraseña</button>` : ''}
    <p class="muted">Tus carreras siguen en este dispositivo como siempre. Con la cuenta además se suben a la nube y las podés seguir en otro dispositivo (pestaña Nube).</p>
    <button class="btn2" onclick="MCOnline._salir()">Salir de la cuenta</button></div>` }
  const C = N().config, m = V.modo;
  return `<div class="card"><p class="muted">La cuenta es <b>opcional</b>: sin cuenta jugás igual que siempre, con tus carreras guardadas en este dispositivo. Con cuenta podés guardar en la nube, agregar amigos y jugar ligas y torneos online.</p>
  <div class="tabs s"><button class="${m === 'entrar' ? 'on' : ''}" onclick="MCOnline._modo('entrar')">Entrar</button><button class="${m === 'registro' ? 'on' : ''}" onclick="MCOnline._modo('registro')">Crear cuenta</button><button class="${m === 'olvido' ? 'on' : ''}" onclick="MCOnline._modo('olvido')">Olvidé la contraseña</button></div>
  <label>Email</label><input id="onEm" type="email" autocomplete="email">
  ${m !== 'olvido' ? `<label>Contraseña</label><input id="onPw" type="password" autocomplete="${m === 'registro' ? 'new-password' : 'current-password'}">` : ''}
  ${m === 'registro' ? `<label>Nombre de usuario (3 a 20: letras minúsculas, números o _)</label><input id="onUs" maxlength="20" autocomplete="username">` : ''}
  <button class="btn" onclick="MCOnline._${m === 'entrar' ? 'entrar' : m === 'registro' ? 'registrar' : 'olvido'}()">${m === 'entrar' ? 'Entrar' : m === 'registro' ? 'Crear cuenta' : 'Mandarme el link'}</button>
  ${C.google ? `<button class="btn2" onclick="MCOnline._google()">Entrar con Google</button>` : ''}</div>`;
}
const val = id => (document.getElementById(id) || {}).value || '';

/* ---------- nube ---------- */
function nube() {
  const locales = (window.mcSlots ? mcSlots() : []).filter(Boolean), enN = D.nube || [], meta = N().metas(), ids = new Set(locales.map(x => x.id));
  const fila = (x, n) => { const loc = N().local(x.id), k = N().clasificar(loc, n, meta[x.id]);
    const est = { subir: 'Falta subir', bajar: 'Hay una versión más nueva en la nube', conflicto: 'Cambió acá y en la nube', igual: 'Al día', nada: '' }[k];
    return `<div class="card li"><div><b>${esc(x.name || x.club)}</b><div class="muted">${esc(x.club)} · temporada ${x.season} · fecha ${x.round}${n ? ` · en la nube: ${Math.round((n.bytes || 0) / 1024)} KB → ${meta[x.id] && meta[x.id].kb ? meta[x.id].kb + ' KB comprimido' : 'comprimido'}` : ''}</div><div class="est ${k}">${est}</div></div>
    <div class="bt">${k === 'subir' || k === 'igual' ? `<button class="btn2" onclick="MCOnline._subir('${esc(x.id)}')">Subir</button>` : ''}${k === 'bajar' ? `<button class="btn2" onclick="MCOnline._bajar('${esc(x.id)}')">Bajar</button>` : ''}${k === 'conflicto' ? `<button class="btn2" onclick="MCOnline._resolver('${esc(x.id)}')">Elegir</button>` : ''}</div></div>` };
  return `<p class="muted">Con la cuenta, cada vez que guardás la carrera se sube sola (comprimida) un rato después, si hay conexión. Para seguirla en otro dispositivo, entrá con la misma cuenta y bajala.</p>
  <h2>En este dispositivo</h2>${locales.length ? locales.map(x => fila(x, enN.find(n => n.carrera === x.id))).join('') : '<div class="card muted">No tenés carreras en este dispositivo.</div>'}
  <h2>Solo en la nube</h2>${enN.filter(n => !ids.has(n.carrera)).map(n => `<div class="card li"><div><b>${esc(n.nombre || n.club)}</b><div class="muted">${esc(n.club)} · temporada ${n.temporada} · fecha ${n.fecha} · ${esc(n.dispositivo || '')} · ${fecha(n.actualizado)}</div></div>
    <div class="bt"><button class="btn2" onclick="MCOnline._bajar('${esc(n.carrera)}')">Bajar a este dispositivo</button><button class="btn2" onclick="MCOnline._borrarNube('${esc(n.carrera)}')">Borrar</button></div></div>`).join('') || '<div class="card muted">Nada más.</div>'}`;
}

/* ---------- amigos ---------- */
async function cargarAmigos() {
  const yo = N().sesion().user.id; const a = await N().rest('amistades', 'select=de,para,estado,creado');
  const ids = [...new Set(a.flatMap(x => [x.de, x.para]).filter(i => i !== yo))];
  const ps = ids.length ? await N().rest('perfiles', 'select=id,usuario&id=in.(' + ids.join(',') + ')') : []; const nom = new Map(ps.map(p => [p.id, p.usuario]));
  D.amigos = a.map(x => ({ ...x, otro: x.de === yo ? x.para : x.de, nombre: nom.get(x.de === yo ? x.para : x.de) || '?', mia: x.de === yo }));
  D.perfil = await N().miPerfil();
}
function amigos() {
  const L = D.amigos || [], ac = L.filter(x => x.estado === 'aceptada'), rec = L.filter(x => x.estado === 'pendiente' && !x.mia), env = L.filter(x => x.estado === 'pendiente' && x.mia);
  return `${!D.perfil ? '<div class="aviso">Primero elegí tu nombre de usuario en la pestaña Cuenta.</div>' : `<p class="muted">Tu usuario: <b>@${esc(D.perfil.usuario)}</b></p>`}
  <div class="card"><label>Buscar por nombre de usuario</label><input id="onBus" value="${esc(V.q || '')}" placeholder="ej: el_diego10" onkeydown="if(event.key==='Enter')MCOnline._buscar()"><button class="btn2" onclick="MCOnline._buscar()">Buscar</button>
  ${(D.busca || []).map(p => `<div class="li"><span>@${esc(p.usuario)}</span><button class="btn2" onclick="MCOnline._agregar('${esc(p.usuario)}')">Agregar</button></div>`).join('')}</div>
  ${rec.length ? `<h2>Solicitudes que te mandaron</h2>${rec.map(x => `<div class="card li"><span>@${esc(x.nombre)}</span><div class="bt"><button class="btn" onclick="MCOnline._aceptar('${x.de}')">Aceptar</button><button class="btn2" onclick="MCOnline._borrarAmistad('${x.de}','${x.para}')">Rechazar</button></div></div>`).join('')}` : ''}
  <h2>Amigos</h2>${ac.map(x => `<div class="card li"><span>@${esc(x.nombre)}</span><button class="btn2" onclick="MCOnline._borrarAmistad('${x.de}','${x.para}')">Eliminar</button></div>`).join('') || '<div class="card muted">Todavía no tenés amigos agregados.</div>'}
  ${env.length ? `<h2>Solicitudes enviadas</h2>${env.map(x => `<div class="card li"><span>@${esc(x.nombre)} <small class="muted">(esperando)</small></span><button class="btn2" onclick="MCOnline._borrarAmistad('${x.de}','${x.para}')">Cancelar</button></div>`).join('')}` : ''}`;
}

/* ---------- ligas y torneos online: lista ---------- */
async function cargarMias() {
  const yo = N().sesion().user.id; const m = await N().rest('comp_miembros', 'select=competencia,club&usuario=eq.' + yo);
  D.mias = m.length ? await N().rest('competencias', 'select=id,nombre,tipo,codigo,estado,fecha,fecha_limite,creador,equipos,formato&id=in.(' + m.map(x => x.competencia).join(',') + ')&order=creado.desc') : [];
  D.mias.forEach(c => { c.miClub = (m.find(x => x.competencia === c.id) || {}).club });
}
function online() {
  const L = D.mias || [];
  return `<div class="card"><p class="muted">Armá una liga o un torneo con clubes de cualquier liga, pasale el código a tus amigos y jueguen por fechas. Cada uno juega su partido (o lo simula) y la fecha pasa cuando jugaron todos o se vence el plazo.</p>
  <div class="bt"><button class="btn" onclick="MCOnline._crearForm('liga')">+ Liga online</button><button class="btn" onclick="MCOnline._crearForm('torneo')">+ Torneo online</button></div>
  <label>¿Te pasaron un código?</label><div class="bt"><input id="onCod" maxlength="6" placeholder="ABC123" style="text-transform:uppercase"><button class="btn2" onclick="MCOnline._verCodigo()">Buscar</button></div>
  ${D.codigo ? unirse(D.codigo) : ''}</div>
  <h2>Mis ligas y torneos</h2>${L.map(c => `<div class="card li" onclick="MCOnline._comp('${c.id}')"><div><b>${esc(c.nombre)}</b> <small class="tag">${c.tipo === 'liga' ? 'Liga' : 'Torneo'}</small><div class="muted">Tu club: ${esc(c.miClub || '-')} · ${c.estado === 'abierta' ? 'esperando que empiece · código ' + esc(c.codigo) : c.estado === 'en_juego' ? 'fecha ' + (c.fecha + 1) + ' en juego' : 'terminada'}</div></div><span>›</span></div>`).join('') || '<div class="card muted">Todavía no jugás ninguna.</div>'}`;
}
function unirse(x) {
  if (!x.id) return '<div class="err">No hay ninguna liga ni torneo con ese código.</div>';
  const tom = new Map((x.tomados || []).map(t => [t.club, t.usuario]));
  return `<div class="card"><b>${esc(x.nombre)}</b> <small class="tag">${x.tipo === 'liga' ? 'Liga' : 'Torneo'}</small><div class="muted">Creada por @${esc(x.creador)} · ${x.estado === 'abierta' ? 'se puede entrar' : 'ya empezó'}</div>
  ${x.estado === 'abierta' ? `<label>Elegí tu club</label><select id="onClub">${x.equipos.filter(c => !tom.has(c)).map(c => `<option>${esc(c)}</option>`).join('')}</select><button class="btn" onclick="MCOnline._unirse('${esc(x.codigo || '')}')">Entrar con ese club</button>` : ''}
  <div class="muted">Ya eligieron: ${[...tom].map(([c, u]) => esc(c) + ' (@' + esc(u) + ')').join(', ') || 'nadie'}</div></div>`;
}

/* planteles BASE del juego (los de la base de datos, sin los fichajes de tu carrera): se arman un instante sin la
   carrera abierta y después se la deja exactamente como estaba (no se guarda nada) */
function plantelesBase(equipos) {
  const out = {}; let c = null; const hay = typeof career !== 'undefined';
  try { if (hay) { c = career; career = null } window.__mcNoCareer = true; equipos.forEach(e => { out[e] = (window.rosterFor ? rosterFor(e) : []).map(r => r.slice()) }) }
  finally { window.__mcNoCareer = false; if (hay) career = c }
  return out;
}
/* crear: arma los planteles del juego de cada club (los controla el servidor) y la registra */
async function crear(f, formato) {
  if (!N() || !N().sesion()) throw new Error('Entrá a tu cuenta (Inicio → ☁️ Online) para jugar con amigos.');
  if (!(await N().miPerfil())) throw new Error('Primero elegí tu nombre de usuario (☁️ Online → Cuenta).');
  const planteles = [], base = plantelesBase(f.equipos);
  for (const club of f.equipos) {
    const rows = (base[club] || []).filter(r => ['POR', 'DEF', 'MED', 'DEL'].includes(r[1])).slice(0, 30);
    if (rows.length < 14) throw new Error(`${club} tiene pocos jugadores en el juego (${rows.length}); elegí otro club.`);
    rows.forEach(r => planteles.push({ club, nombre: String(r[0]).slice(0, 60), pos: r[1], grl: Math.max(30, Math.min(99, Math.round(+r[2] || 60))), edad: Math.max(14, Math.min(50, Math.round(+r[3] || 26))), valor: Math.max(0, Math.min(250, +(+r[5] || 0.5).toFixed(2))) }));
  }
  const r = await N().rpc('crear_competencia', { p: { nombre: f.nombre, tipo: f.onlineTipo || 'liga', formato, equipos: f.equipos, club: f.club, plazo_horas: f.plazo || 24,
    presupuesto: f.presupuesto == null ? 50 : f.presupuesto, premios: (f.premios || []).filter(Boolean), version: (window.MCStore && MCStore.APP_VERSION) || '', planteles } });
  return r;
}

/* ---------- una competencia ---------- */
async function cargarComp(id) {
  const [c] = await N().rest('competencias', 'select=*&id=eq.' + id); if (!c) { V.comp = null; return cargarMias() }
  const yo = N().sesion().user.id;
  const [mi, ps, js, of] = await Promise.all([N().rest('comp_miembros', 'select=usuario,club,presupuesto&competencia=eq.' + id), N().rest('comp_partidos', 'select=*&competencia=eq.' + id + '&order=fecha.desc'),
    N().rest('comp_jugadores', 'select=id,club,nombre,pos,grl,edad,valor&competencia=eq.' + id), N().rest('comp_ofertas', 'select=*&competencia=eq.' + id + '&order=creado.desc')]);
  const us = mi.length ? await N().rest('perfiles', 'select=id,usuario&id=in.(' + mi.map(m => m.usuario).join(',') + ')') : [];
  const nom = new Map(us.map(u => [u.id, u.usuario])); mi.forEach(m => { m.nombre = nom.get(m.usuario) || '?' });
  D.c = c; D.mi = mi; D.ps = ps; D.js = js.map(j => ({ ...j, id: +j.id })); D.of = of; D.yo = mi.find(m => m.usuario === yo) || null;
  const nu = await nucleo(); D.nu = nu;
  if (!D.alin && D.yo) D.alin = nu.alineacionAuto(D.js.filter(j => j.club === D.yo.club));
  if (D.huella == null) { N().fn('liga-online', { accion: 'huella' }).then(h => { D.huella = h && h.huella === nu.huellaMotores() ? 'ok' : 'distinta'; render() }).catch(() => { D.huella = 'sin-datos' }) }
}
function comp() {
  const c = D.c; if (!c) return '<div class="card muted">Cargando…</div>'; const S = c.estado_juego, nu = D.nu, yo = D.yo, creador = N().sesion().user.id === c.creador;
  const subs = [['partido', 'Mi partido'], ['tabla', c.tipo === 'liga' ? 'Tabla' : 'Cuadro'], ['resultados', 'Resultados'], ['mercado', 'Mercado'], ['info', 'Info']];
  return `<div class="top2"><button class="btn2" onclick="MCOnline._comp(null)">‹ Volver</button><b>${esc(c.nombre)}</b></div>
  <div class="card"><div class="muted">${c.tipo === 'liga' ? 'Liga' : 'Torneo'} online · ${esc(window.MCFormatos ? MCFormatos.describir(c.formato) : '')}</div>
  ${c.estado === 'abierta' ? `<p>Código para invitar: <b class="cod">${esc(c.codigo)}</b> <button class="btn2" onclick="MCOnline._copiar('${esc(c.codigo)}')">Copiar</button></p><p class="muted">Pasáselo a tus amigos: entran en ☁️ Online → Ligas y torneos → código, y eligen su club. Los clubes que no elija nadie los maneja la IA.</p>
   ${creador ? `<button class="btn" onclick="MCOnline._iniciar()">EMPEZAR</button>` : '<p class="muted">Esperando que el creador la empiece.</p>'}<button class="btn2" onclick="MCOnline._salirComp()">${creador ? 'Borrar' : 'Salir'}</button>` :
    c.estado === 'en_juego' ? `<p><b>Fecha ${c.fecha + 1}</b> · plazo hasta ${fecha(c.fecha_limite)}</p>` : `<p>🏆 Terminó. Campeón: <b>${esc(S && S.campeon)}</b></p>${(c.premios || []).length ? `<p class="muted">Premios: ${c.premios.map(esc).join(' · ')}</p>` : ''}`}
  ${D.huella === 'distinta' ? '<div class="aviso">El servidor usa una versión del motor distinta a la de tu juego: la verificación de los partidos puede no coincidir.</div>' : ''}</div>
  <div class="tabs s">${subs.map(([k, l]) => `<button class="${V.sub === k ? 'on' : ''}" onclick="MCOnline._sub('${k}')">${l}</button>`).join('')}</div>
  ${V.sub === 'partido' ? miPartido(c, S, nu, yo) : V.sub === 'tabla' ? tabla(S, nu, yo) : V.sub === 'resultados' ? resultados() : V.sub === 'mercado' ? mercado(yo) : info(c)}`;
}
function miPartido(c, S, nu, yo) {
  if (!yo) return '<div class="card muted">No jugás esta competencia.</div>';
  if (c.estado !== 'en_juego') return `<div class="card muted">${c.estado === 'abierta' ? 'Todavía no empezó.' : 'La competencia terminó.'}</div>`;
  const p = (window.MCFormatos ? MCFormatos.partidosProximos(S) : []).find(x => x.h === yo.club || x.a === yo.club);
  const humanos = new Set(D.mi.map(m => m.club));
  const pend = (window.MCFormatos ? MCFormatos.partidosProximos(S) : []).filter(x => (humanos.has(x.h) || humanos.has(x.a)) && !D.ps.some(q => q.fecha === c.fecha && q.local === x.h && q.visitante === x.a));
  const pie = `<div class="card"><p class="muted">${pend.length ? `Faltan ${pend.length} partido(s) de usuarios en esta fecha. Si se vence el plazo, se juegan con la alineación automática.` : 'Todos jugaron: la fecha ya puede pasar.'}</p><button class="btn2" onclick="MCOnline._avanzar()">Pasar de fecha</button></div>`;
  if (!p) return `<div class="card muted">Tu club no juega esta fecha${S && S.fases && S.fases[S.fi] && S.fases[S.fi].tipo === 'ko' ? ' (quedó libre o eliminado)' : ''}.</div>` + pie;
  const ya = D.ps.find(q => q.fecha === c.fecha && q.local === p.h && q.visitante === p.a);
  const head = `<div class="vs">${badge(p.h, 34)}<b>${esc(p.h)}</b><span>${ya ? ya.gl + ' - ' + ya.gv : 'vs'}</span><b>${esc(p.a)}</b>${badge(p.a, 34)}</div>`;
  if (ya) return `<div class="card">${head}<button class="btn" onclick="MCOnline._relato('${esc(ya.local)}','${esc(ya.visitante)}',${ya.fecha})">Ver el relato</button><button class="btn2" onclick="MCOnline._verificar('${esc(ya.local)}','${esc(ya.visitante)}',${ya.fecha})">Verificar resultado</button></div>` + pie;
  const js = D.js.filter(j => j.club === yo.club).sort((a, b) => 'PDMF'.indexOf(a.pos[0]) - 'PDMF'.indexOf(b.pos[0]) || b.grl - a.grl), A = D.alin || { once: [], banco: [], tactica: {} }, once = new Set(A.once);
  const opt = (v, L) => L.map(x => `<option${x === v ? ' selected' : ''}>${esc(x)}</option>`).join('');
  return `<div class="card">${head}<p class="muted">Elegí tu once y tu táctica y mandalos. El partido lo juega el servidor con el motor del juego (nadie puede tocar el resultado) y lo mirás en vivo.</p>
  <div class="row"><div><label>Táctica</label><select onchange="MCOnline._tac('estilo',this.value)">${opt(A.tactica.estilo || 'Equilibrado', Object.keys(nu.ESTILOS))}</select></div><div><label>Formación</label><select onchange="MCOnline._tac('formacion',this.value)">${opt(A.tactica.formacion || '4-3-3', nu.FORMACIONES)}</select></div></div>
  <label>Titulares (${once.size} de 11)</label><div class="plantel">${js.map(j => `<label class="jg${once.has(j.id) ? ' on' : ''}"><input type="checkbox"${once.has(j.id) ? ' checked' : ''} onchange="MCOnline._tit(${j.id},this.checked)"><span class="ps">${j.pos}</span>${esc(j.nombre)}<b>${j.grl}</b></label>`).join('')}</div>
  <div class="bt"><button class="btn" onclick="MCOnline._jugar(true)">▶ JUGAR (verlo en vivo)</button><button class="btn2" onclick="MCOnline._jugar(false)">⏩ Simular</button><button class="btn2" onclick="MCOnline._auto()">Once automático</button></div></div>` + pie;
}
function tablaHTML(rows, me) { return `<table><tr><th>#</th><th style="text-align:left">Club</th><th>PJ</th><th>DG</th><th>PTS</th></tr>${rows.map((r, i) => `<tr class="${r.name === me ? 'me' : ''}"><td>${i + 1}</td><td style="text-align:left">${badge(r.name, 16)} ${esc(r.name)}</td><td>${r.pj}</td><td>${r.dg > 0 ? '+' : ''}${r.dg}</td><td><b>${r.pts}</b></td></tr>`).join('')}</table>` }
function tabla(S, nu, yo) {
  if (!S) return '<div class="card muted">Todavía no empezó.</div>'; const me = yo && yo.club; let h = '';
  nu.tablas(S).forEach(t => t.grupos.forEach((g, i) => { h += `<div class="card"><b>${esc(t.nombre)}${t.grupos.length > 1 ? ' · Grupo ' + String.fromCharCode(65 + i) : ''}</b>${tablaHTML(g, me)}</div>` }));
  S.fases.filter(f => f.tipo === 'ko').forEach(K => { h += `<div class="card"><b>${esc(K.nombre)}</b>${K.rondas.map(r => `<div class="rd"><small>${esc(r.nombre)}</small>${r.cruces.filter(x => !x.bye || x.a).map(x => `<div class="cr${x.w ? '' : ' pen'}">${esc(x.a)} ${x.bye ? '(pasa directo)' : `<b>${x.agg ? x.agg.join('-') : x.partidos.map(p => p.gh + '-' + p.ga).join(', ')}</b> ${esc(x.b)}${x.pen ? ` (pen. ${x.pen.join('-')})` : ''}${x.w ? ' → ' + esc(x.w) : ''}`}</div>`).join('')}</div>`).join('') || '<div class="muted">Se arma cuando termine la fase anterior.</div>'}</div>` });
  if (S.campeon) h = `<div class="card camp">🏆 Campeón: <b>${esc(S.campeon)}</b></div>` + h; return h || '<div class="card muted">Sin datos.</div>';
}
function resultados() {
  const ps = D.ps || []; if (!ps.length) return '<div class="card muted">Todavía no se jugó ningún partido.</div>';
  const fs = [...new Set(ps.map(p => p.fecha))].sort((a, b) => b - a);
  return fs.map(f => `<div class="card"><b>Fecha ${f + 1}</b>${ps.filter(p => p.fecha === f).map(p => `<div class="li rs"><span>${esc(p.local)} <b>${p.gl} - ${p.gv}</b> ${esc(p.visitante)}</span><span><button class="btn2 c" onclick="MCOnline._relato('${esc(p.local)}','${esc(p.visitante)}',${p.fecha})">Relato</button><button class="btn2 c" onclick="MCOnline._verificar('${esc(p.local)}','${esc(p.visitante)}',${p.fecha})">Verificar</button></span></div>`).join('')}</div>`).join('');
}
function mercado(yo) {
  if (!yo) return '<div class="card muted">No jugás esta competencia.</div>'; if (D.c.estado === 'terminada') return '<div class="card muted">La competencia terminó.</div>';
  const q = (V.mq || '').toLowerCase(), mios = new Set([yo.club]), dueno = new Map(D.mi.map(m => [m.club, m.nombre]));
  const L = D.js.filter(j => !mios.has(j.club) && (!q || j.nombre.toLowerCase().includes(q) || j.club.toLowerCase().includes(q))).sort((a, b) => b.grl - a.grl).slice(0, 40);
  const rec = (D.of || []).filter(o => o.estado === 'pendiente' && o.para_usuario === yo.usuario), mis = (D.of || []).filter(o => o.de_usuario === yo.usuario).slice(0, 10), jn = id => D.js.find(j => j.id === +id) || {};
  return `<div class="card"><p>Tu presupuesto: <b>${(+yo.presupuesto).toFixed(1)} M</b> · plantel ${D.js.filter(j => j.club === yo.club).length} jugadores</p><p class="muted">Los clubes de la IA venden si ofrecés al menos lo que vale el jugador. A los de tus amigos les llega la oferta y la aceptan o la rechazan. Nadie puede quedar con menos de 16 ni pasar de 32.</p>
  <input placeholder="Buscar jugador o club" value="${esc(V.mq || '')}" onchange="MCOnline._mq(this.value)"></div>
  ${rec.length ? `<h2>Ofertas que te hicieron</h2>${rec.map(o => `<div class="card li"><span>${esc(jn(o.jugador).nombre)} · <b>${o.monto} M</b></span><div class="bt"><button class="btn" onclick="MCOnline._responder(${o.id},true)">Aceptar</button><button class="btn2" onclick="MCOnline._responder(${o.id},false)">Rechazar</button></div></div>`).join('')}` : ''}
  <h2>Jugadores</h2>${L.map(j => `<div class="card li"><div><b>${esc(j.nombre)}</b> <small class="tag">${j.pos} ${j.grl}</small><div class="muted">${esc(j.club)}${dueno.has(j.club) ? ' (@' + esc(dueno.get(j.club)) + ')' : ' (IA)'} · ${j.edad} años · vale ${j.valor} M</div></div><div class="bt"><input type="number" step="0.1" min="0.1" value="${j.valor || 0.1}" id="of${j.id}" style="width:80px"><button class="btn2" onclick="MCOnline._ofertar(${j.id})">Ofertar</button></div></div>`).join('')}
  ${mis.length ? `<h2>Mis ofertas</h2>${mis.map(o => `<div class="card li"><span>${esc(jn(o.jugador).nombre)} · ${o.monto} M · ${o.estado}</span>${o.estado === 'pendiente' ? `<button class="btn2" onclick="MCOnline._cancelar(${o.id})">Cancelar</button>` : ''}</div>`).join('')}` : ''}`;
}
function info(c) { return `<div class="card"><p>Jugadores:</p>${D.mi.map(m => `<div class="li"><span>${badge(m.club, 18)} ${esc(m.club)}</span><span>@${esc(m.nombre)}</span></div>`).join('')}
  <p class="muted">Clubes de la IA: ${c.equipos.filter(e => !D.mi.some(m => m.club === e)).map(esc).join(', ') || 'ninguno'}.</p><p class="muted">Plazo de cada fecha: ${c.plazo_horas} h · Código: ${esc(c.codigo)} · Versión del juego del creador: ${esc(c.version_juego || '?')}</p>
  <p class="muted">Seguridad: los resultados los calcula el servidor con una semilla secreta; cada usuario solo manda su alineación. Después de jugado, cada partido publica su semilla y los equipos para que cualquiera lo verifique.</p></div>` }

/* ---------- relato en vivo y verificación ---------- */
function partido(l, v, f) { return (D.ps || []).find(p => p.local === l && p.visitante === v && p.fecha === f) }
const TXT = (e, p) => { const club = e.s === 'o' ? p.local : p.visitante;
  return e.t === 'gol' ? `⚽ ¡Gol de ${club}! ${e.j}${e.as ? ` (asistencia de ${e.as})` : ''}` : e.t === 'amarilla' ? `🟨 Amarilla para ${e.j} (${club})` : e.t === 'roja' ? `🟥 Roja para ${e.j} (${club})` : e.t === 'lesion' ? `🚑 Se lesiona ${e.j} (${club})` : e.t === 'cambio' ? `🔁 ${club}: entra ${e.j} por ${e.sale}` : '' };
function relato(l, v, f, vivo) {
  const p = partido(l, v, f); if (!p) return; const ev = (p.eventos || []).slice().sort((a, b) => a.m - b.m);
  const el = document.createElement('div'); el.id = 'mcOnRel';
  el.innerHTML = `<div class="b"><div class="vs">${badge(p.local, 30)}<b>${esc(p.local)}</b><span id="rlMar">0 - 0</span><b>${esc(p.visitante)}</b>${badge(p.visitante, 30)}</div><div class="rl" id="rlMin">0'</div><div class="ev" id="rlEv"></div>
  <div class="bt"><button class="btn2" id="rlX">x2</button><button class="btn2" id="rlFin">Ver el final</button><button class="btn" id="rlCerrar">Cerrar</button></div><div id="rlSt" class="muted"></div></div>`;
  document.body.appendChild(el); let min = 0, i = 0, g = [0, 0], vel = 1, t = null;
  const vivoEl = () => document.body.contains(el);
  const pintar = () => { if (!vivoEl()) { clearInterval(t); return } document.getElementById('rlMin').textContent = (min > 90 ? '90+' : min) + "'"; document.getElementById('rlMar').textContent = g[0] + ' - ' + g[1] };
  const fin = () => { clearInterval(t); if (!vivoEl()) return; while (i < ev.length) paso(ev[i++]); min = 90; g = [p.gl, p.gv]; pintar(); const s = p.stats || {};
    document.getElementById('rlSt').innerHTML = `Final · remates ${(s.remates || []).join('-')} · al arco ${(s.alArco || []).join('-')} · posesión ${s.posesion}% - ${100 - (s.posesion || 50)}%`; document.getElementById('rlFin').remove() };
  const paso = e => { if (!vivoEl()) return; if (e.t === 'gol') g[e.s === 'o' ? 0 : 1]++; const d = document.createElement('div'); d.className = 'e ' + e.t; d.textContent = `${e.m}' ${TXT(e, p)}`; const box = document.getElementById('rlEv'); box.insertBefore(d, box.firstChild) };
  const tick = () => { if (!vivoEl()) { clearInterval(t); return } min++; while (i < ev.length && ev[i].m <= min) paso(ev[i++]); pintar(); if (min >= 93) fin() };
  if (vivo === false) fin(); else t = setInterval(tick, 260);
  el.querySelector('#rlX').onclick = () => { vel = vel === 1 ? 3 : 1; clearInterval(t); t = setInterval(tick, 260 / vel); el.querySelector('#rlX').textContent = vel === 1 ? 'x2' : 'x1' };
  el.querySelector('#rlFin').onclick = fin; el.querySelector('#rlCerrar').onclick = () => { clearInterval(t); el.remove() };
}
/* el juego vuelve a jugar el partido con la semilla y los equipos que publicó el servidor: tiene que dar lo mismo */
async function verificar(l, v, f) {
  const p = partido(l, v, f); if (!p) return null; const nu = await nucleo();
  if (!p.semilla || !p.equipos) return { ok: false, motivo: 'el partido no publicó su semilla' };
  const r = nu.jugarEquipos(JSON.parse(JSON.stringify(p.equipos.local)), JSON.parse(JSON.stringify(p.equipos.visitante)), p.semilla, p.neutral);
  /* la base guarda el JSON con las claves en otro orden: se compara jugada por jugada, campo por campo */
  const canon = L => (L || []).map(e => [e.m, e.t, e.s, e.j, e.as || '', e.sale || ''].join('|')).join('\n');
  return { ok: r.gl === p.gl && r.gv === p.gv && canon(r.eventos) === canon(p.eventos), local: [r.gl, r.gv], servidor: [p.gl, p.gv] };
}

/* ---------- acciones ---------- */
const accion = fnc => async (...a) => { try { V.err = ''; await fnc(...a) } catch (e) { fallo(e) } };
const MO = window.MCOnline = {
  abrir, cerrar, crear, verificar, _render: render, _datos: () => D,
  _tab(t) { V.tab = t; V.comp = null; V.msg = ''; V.err = ''; render(); cargar() },
  _modo(m) { V.modo = m; V.err = ''; V.msg = ''; render() },
  _entrar: accion(async () => { await N().entrar(val('onEm').trim(), val('onPw')); V.msg = '¡Entraste!'; D.perfil = await N().miPerfil(true); render() }),
  _registrar: accion(async () => { const r = await N().registrar(val('onEm').trim(), val('onPw'), val('onUs')); if (r.confirmar) hecho('Listo: te mandamos un mail para confirmar la cuenta. Después entrá con tu email y contraseña.'); else { D.perfil = await N().miPerfil(true); hecho('¡Cuenta creada!') } }),
  _olvido: accion(async () => { await N().recuperar(val('onEm').trim()); hecho('Te mandamos un link para elegir una contraseña nueva.') }),
  _nuevaClave: accion(async () => { await N().nuevaClave(val('onP1')); V.modo = 'entrar'; hecho('Contraseña cambiada.') }),
  _google: accion(async () => N().google()),
  _salir: accion(async () => { await N().salir(); D = {}; hecho('Saliste de la cuenta. Tus carreras siguen en este dispositivo.') }),
  _perfil: accion(async () => { D.perfil = await N().crearPerfil(val('onUsr')); hecho('Nombre de usuario guardado.') }),
  _subir: accion(async id => { const r = await N().subir(id, { forzar: false }); if (r.conflicto || r.masNueva) { N().preguntar(id, r); return } D.nube = await N().enLaNube(); hecho(r.igual ? 'Ya estaba al día.' : `Subida: ${r.originalKB} KB → ${r.comprimidoKB} KB comprimida.`) }),
  _bajar: accion(async id => { const r = await N().bajar(id); D.nube = await N().enLaNube(); hecho(`Bajada: ${r.resumen.club}, temporada ${r.resumen.temporada}, fecha ${r.resumen.fecha}. Abrila desde Cargar partida.`) }),
  _resolver: accion(async id => { const n = await N().estadoNube(id); N().preguntar(id, { conflicto: true, nube: n }) }),
  _borrarNube: accion(async id => { if (!confirm('¿Borrar esta carrera de la nube? (en los dispositivos donde la bajaste queda)')) return; await N().borrarNube(id); D.nube = await N().enLaNube(); hecho('Borrada de la nube.') }),
  _buscar: accion(async () => { V.q = val('onBus').toLowerCase().trim(); if (V.q.length < 2) { D.busca = []; render(); return } D.busca = (await N().rest('perfiles', 'select=usuario&usuario=ilike.' + encodeURIComponent(V.q.replace(/[%*,()]/g, '')) + '*&limit=10')).filter(p => !D.perfil || p.usuario !== D.perfil.usuario); render() }),
  _agregar: accion(async u => { const r = await N().rpc('solicitar_amistad', { p_usuario: u }); await cargarAmigos(); hecho({ enviada: 'Solicitud enviada a @' + u, aceptada: '¡Ahora son amigos!', ya_existe: 'Ya le mandaste una solicitud o ya son amigos.', no_existe: 'No existe ese usuario.', sos_vos: 'Ese sos vos.' }[r] || r) }),
  _aceptar: accion(async de => { await N().rest('amistades', 'de=eq.' + de + '&para=eq.' + N().sesion().user.id, { method: 'PATCH', body: JSON.stringify({ estado: 'aceptada' }) }); await cargarAmigos(); hecho('¡Ahora son amigos!') }),
  _borrarAmistad: accion(async (de, para) => { await N().rest('amistades', 'de=eq.' + de + '&para=eq.' + para, { method: 'DELETE' }); await cargarAmigos(); hecho('Listo.') }),
  _crearForm(tipo) { if (!window.MCTorneos) return fallo(new Error('Falta el módulo de torneos.')); cerrar(); MCTorneos.abrir({ online: true, tipo }) },
  _verCodigo: accion(async () => { const c = val('onCod').trim().toUpperCase(); D.codigo = (await N().rpc('ver_competencia', { p_codigo: c })) || {}; D.codigo.codigo = c; render() }),
  _unirse: accion(async cod => { const r = await N().rpc('unirse_competencia', { p_codigo: cod, p_club: val('onClub') }); D.codigo = null; V.comp = r.id; D.alin = null; await cargar(); hecho('¡Adentro! Ahora esperá que el creador la empiece.') }),
  _comp: accion(async id => { V.comp = id; V.sub = 'partido'; D.alin = null; D.c = null; D.huella = null; render(); await cargar() }),
  _sub(s) { V.sub = s; render() },
  _copiar(c) { try { navigator.clipboard.writeText(c); toast('Código copiado: ' + c) } catch (e) { } },
  _iniciar: accion(async () => { await N().fn('liga-online', { accion: 'iniciar', competencia: V.comp }); await cargar(); hecho('¡Empezó! Ya pueden jugar la fecha 1.') }),
  _salirComp: accion(async () => { if (!confirm('¿Seguro?')) return; await N().rpc('salir_competencia', { p_comp: V.comp }); V.comp = null; await cargar(); hecho('Listo.') }),
  _tac(k, v) { D.alin.tactica[k] = v; },
  _tit(id, si) { const s = new Set(D.alin.once); if (si) s.add(id); else s.delete(id); D.alin.once = [...s]; D.alin.banco = D.js.filter(j => j.club === D.yo.club && !s.has(j.id)).sort((a, b) => b.grl - a.grl).slice(0, 7).map(j => j.id); render() },
  _auto() { D.alin = D.nu.alineacionAuto(D.js.filter(j => j.club === D.yo.club)); render() },
  _jugar: accion(async vivo => {
    if ((D.alin.once || []).length !== 11) throw new Error(`Elegiste ${D.alin.once.length} titulares: tienen que ser 11.`);
    V.msg = 'Jugando…'; render();
    const r = await N().fn('liga-online', { accion: 'jugar', competencia: V.comp, alineacion: D.alin });
    await cargar(true);
    if (r.estado === 'esperando') return hecho(`Tu alineación quedó lista. Falta que ${r.rival} mande la suya: cuando la mande se juega el partido.`);
    if (r.estado === 'sin_partido') return hecho('Tu club no juega esta fecha.');
    hecho(r.avance && r.avance.avanzo ? `Partido jugado. ¡Jugaron todos: pasó la fecha!` : 'Partido jugado.');
    const p = r.partido; if (p) relato(p.local, p.visitante, p.fecha, vivo);
  }),
  _avanzar: accion(async () => { const r = await N().fn('liga-online', { accion: 'avanzar', competencia: V.comp }); await cargar(true); hecho(r.avanzo ? (r.campeon ? '🏆 ¡Terminó! Campeón: ' + r.campeon : `Pasó la fecha${r.porPlazo ? ' (se venció el plazo)' : ''}.`) : 'Todavía no: ' + (r.motivo || '')) }),
  _relato(l, v, f) { relato(l, v, f, true) },
  _verificar: accion(async (l, v, f) => { const r = await verificar(l, v, f); hecho(r && r.ok ? `✅ Verificado: el juego lo volvió a simular y dio ${r.local.join('-')}, igual que el servidor.` : `❌ No coincide (${r ? (r.motivo || 'juego ' + r.local.join('-') + ' / servidor ' + r.servidor.join('-')) : 'sin datos'})`) }),
  _mq(v) { V.mq = v; render() },
  _ofertar: accion(async id => { const m = +val('of' + id); const r = await N().rpc('ofertar', { p_comp: V.comp, p_jugador: id, p_monto: m }); await cargar(true); hecho(r.estado === 'aceptada' ? '¡Fichado!' : r.estado === 'pendiente' ? 'Oferta enviada: el dueño del club la tiene que aceptar.' : 'Rechazada: ' + (r.motivo || '')) }),
  _responder: accion(async (id, si) => { await N().rpc('responder_oferta', { p_oferta: id, p_acepta: si }); await cargar(true); hecho(si ? 'Vendido.' : 'Rechazada.') }),
  _cancelar: accion(async id => { await N().rpc('cancelar_oferta', { p_oferta: id }); await cargar(true); hecho('Cancelada.') }),
};
if (N()) N().alCambiar(() => { if (document.getElementById('mcOn')) render() });

/* ---------- botón ☁️ en el inicio (su estilo se carga al abrir la página; el de la pantalla, al abrirla) ---------- */
const stB = document.createElement('style'); stB.id = 'mcOnBtnCss'; stB.textContent = `#m12H .top .mc-on-b{position:absolute;right:12px;top:calc(100% + 8px);z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;width:44px;height:44px;box-sizing:border-box;background:rgba(5,10,24,.72);border:1px solid #2b4a78;border-radius:12px;color:#fff;padding:2px;cursor:pointer;line-height:1}#m12H .mc-on-b span{font-size:17px}#m12H .mc-on-b small{font:800 7px/1.3 system-ui,sans-serif;letter-spacing:.04em}`; document.head.appendChild(stB);
function boton() { const top = document.querySelector('#m12H .top'); if (!top || top.querySelector('.mc-on-b')) return; const gr = top.querySelector('.gr');
  const b = document.createElement('button'); b.className = 'mc-on-b'; b.title = 'Online: cuenta, nube y amigos'; b.setAttribute('aria-label', 'Online'); b.onclick = () => abrir();
  const s = N() && N().sesion(); b.innerHTML = `<span>☁️</span><small>${s ? 'ONLINE' : 'CUENTA'}</small>`; top.appendChild(b) }
const ob = new MutationObserver(() => boton()); const go2 = () => { try { ob.observe(document.body, { childList: true, subtree: true }); boton() } catch (e) { } };
if (document.body) go2(); else document.addEventListener('DOMContentLoaded', go2);

const CSS = `#mcOn{position:fixed;inset:0;z-index:2147483000;background:#08111e;color:#eaf1ff;overflow:auto;font:14px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
#mcOn .w{max-width:720px;margin:0 auto;padding:14px 16px 60px}#mcOn .top{display:flex;align-items:center;justify-content:space-between}#mcOn h1{font-size:20px;margin:6px 0}#mcOn h2{font-size:15px;margin:16px 0 6px;opacity:.9}
#mcOn .x{background:#1b2a44;border:0;color:#fff;border-radius:10px;width:36px;height:36px;font-size:16px}#mcOn .card{background:#0f1b2e;border:1px solid #20365a;border-radius:12px;padding:12px;margin:8px 0}
#mcOn .muted{opacity:.72;font-size:13px}#mcOn label{display:block;font-size:12px;opacity:.8;margin:8px 0 3px}#mcOn input,#mcOn select{width:100%;box-sizing:border-box;background:#14243d;border:1px solid #2b4a78;color:#fff;border-radius:9px;padding:9px;font-size:14px}
#mcOn .btn,#mcOn .btn2{border:0;border-radius:10px;padding:10px 14px;font-weight:700;font-size:14px;margin:8px 6px 0 0;cursor:pointer}#mcOn .btn{background:#2f6bff;color:#fff}#mcOn .btn2{background:#1e3354;color:#dbe7ff}#mcOn .btn2.c{padding:6px 9px;font-size:12px;margin:0 0 0 4px}
#mcOn .tabs{display:flex;gap:6px;overflow-x:auto;margin:8px 0}#mcOn .tabs button{flex:0 0 auto;background:#13223a;border:1px solid #23406a;color:#cfe0ff;border-radius:20px;padding:7px 12px;font-weight:600}#mcOn .tabs button.on{background:#2f6bff;color:#fff;border-color:#2f6bff}#mcOn .tabs.s button{padding:5px 10px;font-size:13px}
#mcOn .ok{background:#123a26;border:1px solid #1f7a49;border-radius:10px;padding:9px;margin:8px 0}#mcOn .err{background:#3a1616;border:1px solid #8a2b2b;border-radius:10px;padding:9px;margin:8px 0}#mcOn .aviso{background:#3a2f12;border:1px solid #8a6b1f;border-radius:10px;padding:9px;margin:8px 0}
#mcOn .li{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 0}#mcOn .card.li{cursor:pointer}#mcOn .bt{display:flex;flex-wrap:wrap;align-items:center;gap:4px}#mcOn .bt input{width:auto;flex:1}
#mcOn .row{display:grid;grid-template-columns:1fr 1fr;gap:8px}#mcOn .tag{background:#23406a;border-radius:6px;padding:1px 6px;font-size:11px}#mcOn .cod{font-size:22px;letter-spacing:.15em;color:#ffd54a}
#mcOn .est{font-size:12px;margin-top:3px}#mcOn .est.conflicto{color:#ffb04a}#mcOn .est.bajar{color:#7fc4ff}#mcOn .est.subir{color:#ffd54a}#mcOn .est.igual{color:#6be39a}
#mcOn .vs{display:flex;align-items:center;justify-content:center;gap:8px;margin:6px 0 10px;text-align:center}#mcOn .vs span{font-size:22px;font-weight:800;min-width:70px}
#mcOn .plantel{display:grid;grid-template-columns:1fr 1fr;gap:4px;max-height:340px;overflow:auto}#mcOn .jg{display:flex;align-items:center;gap:6px;background:#13223a;border-radius:8px;padding:6px;margin:0;font-size:13px;opacity:1}#mcOn .jg.on{background:#1d3e72}#mcOn .jg input{width:auto}#mcOn .jg b{margin-left:auto}#mcOn .ps{font-size:10px;background:#2b4a78;border-radius:5px;padding:1px 4px}
#mcOn table{width:100%;border-collapse:collapse;margin-top:6px;font-size:13px}#mcOn td,#mcOn th{padding:5px 4px;text-align:center;border-bottom:1px solid #1a2d4b}#mcOn tr.me td{background:#1d3e72}#mcOn .rd{margin-top:8px}#mcOn .cr{font-size:13px;padding:3px 0}#mcOn .camp{font-size:16px}#mcOn .top2{display:flex;align-items:center;gap:10px}#mcOn .rs{font-size:13px;border-bottom:1px solid #1a2d4b}
#mcOnRel{position:fixed;inset:0;z-index:2147483100;background:rgba(3,8,18,.86);display:flex;align-items:center;justify-content:center;padding:16px;font:14px/1.4 system-ui,sans-serif;color:#eaf1ff}#mcOnRel .b{background:#0f1b2e;border:1px solid #2b4a78;border-radius:14px;max-width:460px;width:100%;padding:16px}#mcOnRel .vs{display:flex;align-items:center;justify-content:center;gap:8px;text-align:center}#mcOnRel .vs span{font-size:26px;font-weight:800;min-width:80px}
#mcOnRel .rl{text-align:center;font-size:18px;color:#ffd54a;margin:4px 0}#mcOnRel .ev{height:240px;overflow:auto;background:#0a1424;border-radius:10px;padding:8px;font-size:13px}#mcOnRel .e{padding:3px 0;border-bottom:1px solid #15243c}#mcOnRel .e.gol{font-weight:800;color:#7dffb0}#mcOnRel .bt{display:flex;gap:6px;margin-top:10px}#mcOnRel button{flex:1;border:0;border-radius:10px;padding:10px;font-weight:700;background:#1e3354;color:#fff}#mcOnRel button.btn{background:#2f6bff}
`;
})();
