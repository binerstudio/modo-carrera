/* ===== MODO CARRERA 12.18 · LIGAS ONLINE (referencias 1 a 9) =====
   Se entra desde el modo "MODO CARRERA ONLINE" del inicio. Hace falta sesión: sin sesión abre Iniciar sesión y vuelve.
   - Principal: crear liga, unirse (código o lista de ligas públicas), mis ligas e historial.
   - Asistente de 5 pasos (General, Equipos, Formato, Reglas, Confirmar) → liga creada con su código de 7 caracteres.
   - Liga: Resumen, Tabla, Calendario, Plantilla, Mercado, Estadísticas, Participantes y Gestionar (administrador).
   - Cómo se juega: cada usuario manda su alineación y su partido lo resuelve el SERVIDOR con el motor v3 y una semilla
     secreta (nadie puede inventar su resultado). Después el juego lo vuelve a simular con la misma semilla para mostrarlo
     (partido completo o mejores jugadas) y comprueba que da lo mismo. La jornada avanza sola cuando jugaron todos o
     vence el plazo (pg_cron en el servidor). Tabla, mercado y actividad se actualizan en tiempo real (Supabase Realtime).
   Todo el dibujo (fondo, luces, íconos, logos de la galería) es CSS y SVG. Escudos y logos de ligas: los del juego. */
(function () {
'use strict';
const N = () => window.MCNube, F = () => window.MCFormatos;
const LS = window.localStorage;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fold = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const badge = (c, s) => { try { return window.clubBadge ? clubBadge(c, s) : '' } catch (e) { return '' } };
const corto = n => { n = String(n || ''); return n.length <= 13 ? n : n.split(' ').length > 1 ? n.split(' ')[0].slice(0, 9) + ' ' + n.split(' ').slice(-1)[0][0] + '.' : n.slice(0, 12) + '.' };
const toast = t => { const d = document.createElement('div'); d.className = 'ctoast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3000) };
const yo = () => { try { return N().sesion().user.id } catch (e) { return null } };
const CL = () => typeof CLUBS !== 'undefined' ? CLUBS : {};
const ORD = () => (typeof LEAGUE_ORDER !== 'undefined' ? LEAGUE_ORDER : Object.keys(CL())).filter(k => (CL()[k] || []).length >= 2);
const lgName = k => { try { return (typeof LEAGUES !== 'undefined' && LEAGUES[k] && LEAGUES[k].nombre) || k } catch (e) { return k } };
const lgLogo = k => { const lo = (window.MC_LOGOS_TOP || {})[k]; return lo ? `assets/ligas/${lo}.webp` : '' };
const version = () => { try { return (window.MCStore && MCStore.APP_VERSION) || '' } catch (e) { return '' } };
let NU = null; const nucleo = () => NU ? Promise.resolve(NU) : import(new URL('supabase/functions/liga-online/nucleo.js', document.baseURI).href).then(m => (NU = m));

/* ---------- íconos ---------- */
const sv = (p, vb) => `<svg viewBox="${vb || '0 0 24 24'}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ORO = id => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".45" stop-color="#f3c84b"/><stop offset="1" stop-color="#a8740c"/></linearGradient></defs>`;
const IC = {
  atras: sv('<path d="M15 4l-8 8 8 8"/>'), izq: sv('<path d="M15 5l-7 7 7 7"/>'), der: sv('<path d="M9 5l7 7-7 7"/>'), abajo: sv('<path d="M6 9l6 6 6-6"/>'),
  puntos: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2.2" fill="currentColor"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><circle cx="12" cy="19" r="2.2" fill="currentColor"/></svg>',
  mas: sv('<path d="M12 5v14M5 12h14"/>'), x: sv('<path d="M6 6l12 12M18 6L6 18"/>'), check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  gente: sv('<circle cx="12" cy="7.5" r="3"/><circle cx="5" cy="9" r="2.4"/><circle cx="19" cy="9" r="2.4"/><path d="M6.5 19c0-3.2 2.4-5.4 5.5-5.4s5.5 2.2 5.5 5.4M1.5 17.5c0-2.2 1.4-3.8 3.5-3.8M22.5 17.5c0-2.2-1.4-3.8-3.5-3.8"/>'),
  persona: sv('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>'), personaMas: sv('<circle cx="10" cy="8" r="4"/><path d="M2.5 21c0-4.2 3.4-7 7.5-7 1.6 0 3 .4 4.2 1.1M18 14v6M15 17h6"/>'),
  cal: sv('<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M9.5 15h5M12 12.5v5"/>'), reloj: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  joy: sv('<rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4M15.5 11.5h.01M17.5 13.5h.01"/>'), play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5l12.5 7.5L7 19.5z" fill="currentColor"/></svg>',
  lista: sv('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>'), tabla: sv('<path d="M4 6h2M4 12h2M4 18h2M9 6h11M9 12h11M9 18h11"/>'),
  camiseta: sv('<path d="M8 3l-5 3 2 5 3-1v11h8V10l3 1 2-5-5-3c-.5 1.6-2 2.5-4 2.5S8.5 4.6 8 3z"/>'), cambio: sv('<path d="M4 8h14l-3-3M20 16H6l3 3"/>'),
  barras: sv('<path d="M5 20v-6M10 20V9M15 20v-8M20 20V4"/>'), engr: sv('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8l1.6 2.3 2.7-.7.7 2.7 2.6 1.1-.9 2.6 1.6 2.3-2.3 1.6.3 2.8-2.8.2-1.2 2.5-2.5-1.3-2.5 1.3-1.2-2.5-2.8-.2.3-2.8-2.3-1.6 1.6-2.3-.9-2.6 2.6-1.1.7-2.7 2.7.7z"/>'),
  casa: sv('<path d="M3 11l9-7 9 7M5 9.5V20h5v-6h4v6h5V9.5"/>'), campana: sv('<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 20a2 2 0 004 0"/>'), escudo: sv('<path d="M12 3l8 3v6c0 5-3.5 8-8 9.5C7.5 20 4 17 4 12V6z"/><path d="M8.5 12l2.5 2.5L16 9.5"/>'),
  copa: sv('<path d="M7 3.5h10v5a5 5 0 01-10 0zM7 5.5H4c0 3 1.6 5 4 5.3M17 5.5h3c0 3-1.6 5-4 5.3M12 13.5v3.5M8 20.5h8M9.5 17h5v3.5h-5z"/>'), globo: sv('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>'),
  candado: sv('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 018 0v3"/><circle cx="12" cy="15.5" r="1"/>'), lapiz: sv('<path d="M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4"/>'),
  copiar: sv('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>'), compartir: sv('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 11l7.6-4.6M8.2 13l7.6 4.6"/>'),
  estadio: sv('<path d="M2.5 9c0-2.5 4.3-4 9.5-4s9.5 1.5 9.5 4v7c0 2.5-4.3 4-9.5 4s-9.5-1.5-9.5-4zM2.5 9c0 2.5 4.3 4 9.5 4s9.5-1.5 9.5-4M7 12.5V19M17 12.5V19"/>'), monedas: sv('<ellipse cx="9" cy="7" rx="6" ry="2.5"/><path d="M3 7v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V7M3 11v4c0 1.4 2.7 2.5 6 2.5"/><ellipse cx="16" cy="15" rx="5" ry="2"/><path d="M11 15v3c0 1.1 2.2 2 5 2s5-.9 5-2v-3"/>'),
  sliders: sv('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.3"/><circle cx="9" cy="17" r="2.3"/>'), lupa: sv('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>'),
  azar: sv('<path d="M3 7h3l9 10h6M3 17h3l3-3.5M15 7h6M18 4l3 3-3 3M18 14l3 3-3 3"/>'), dado: sv('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>'),
  estrella: sv('<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>'), cancha: sv('<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M12 5v14M2.5 9.5h3v5h-3M21.5 9.5h-3v5h3"/><circle cx="12" cy="12" r="2.2"/>'),
  grupos: sv('<rect x="3" y="3.5" width="7" height="5" rx="1"/><rect x="14" y="3.5" width="7" height="5" rx="1"/><rect x="8.5" y="15.5" width="7" height="5" rx="1"/><path d="M6.5 8.5v3h11v-3M12 11.5v4"/>'),
  ida: sv('<path d="M4 12h15M14 7l5 5-5 5"/>'), idavuelta: sv('<path d="M4 8h14l-3-3M20 16H6l3 3"/>'), doc: sv('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.5h6V4M8.5 10l2 2 4-4M8.5 16h7"/>'),
  info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'), pelota: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#fff" stroke="#111"/><path d="M12 7.5l3.6 2.6-1.4 4.3H9.8L8.4 10.1z" fill="#111"/><path d="M12 7.5V3M15.6 10.1l4.2-1.4M14.2 14.4l2.6 3.7M9.8 14.4l-2.6 3.7M8.4 10.1L4.2 8.7" stroke="#111"/></svg>',
  mano: sv('<path d="M2 11l4-4 4 2 3-2 4 1 5 4-5 5-3-1-2 2-3-1-2 1-2-2-2 1-1-3z"/>'), tacho: sv('<path d="M4 6.5h16M9 6.5V4h6v2.5M6 6.5l1 14h10l1-14M10 10.5v7M14 10.5v7"/>'), pausa: sv('<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>'),
  corona: sv('<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>'), salir: sv('<path d="M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4M10 8l-4 4 4 4M6 12h10"/>'), voto: sv('<rect x="3" y="11" width="18" height="10" rx="2"/><path d="M8 11V5h8v6M10 8l1.5 1.5L14 7"/>')
};
const AVATAR = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#22324f"/><circle cx="24" cy="19" r="8" fill="#9fb0cc"/><path d="M9 42c1.5-8 7.5-12 15-12s13.5 4 15 12" fill="#9fb0cc"/></svg>';
const foto = n => { try { const f = window.MC_FOTOS && MC_FOTOS[n]; if (f && !/^https?:/i.test(f)) return `<img src="${esc(f)}" alt="">` } catch (e) { } return AVATAR };
/* galería de logos (SVG dorado) */
const GAL = {
  copa: '<path d="M30 18h40v20c0 13-9 22-20 22S30 51 30 38zM30 24H18c0 12 6 19 15 20M70 24h12c0 12-6 19-15 20M44 60h12v12H44zM34 72h32v8H34z"/>',
  escudo: '<path d="M50 12l32 12v26c0 20-14 32-32 40C32 82 18 70 18 50V24z"/><path d="M50 32l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#0b1426"/>',
  corona: '<path d="M14 34l18 16 18-26 18 26 18-16-6 40H20z"/><circle cx="50" cy="20" r="5"/><circle cx="14" cy="32" r="4"/><circle cx="86" cy="32" r="4"/>',
  estrella: '<path d="M50 10l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z"/>',
  pelota: '<circle cx="50" cy="50" r="36" fill="none" stroke="url(#G)" stroke-width="7"/><path d="M50 30l15 11-6 18H41l-6-18z"/>',
  rayo: '<path d="M58 8L22 56h26l-6 36 36-50H52z"/>'
};
const logoSVG = (k, id) => `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".45" stop-color="#f3c84b"/><stop offset="1" stop-color="#a8740c"/></linearGradient></defs><g fill="url(#${id})">${(GAL[k] || GAL.copa).replace(/url\(#G\)/g, `url(#${id})`)}</g></svg>`;
let LID = 0;
function logoHTML(logo, liga) {
  const l = logo || (liga ? 'liga:' + liga : 'galeria:copa');
  if (l.startsWith('logos/') && N()) return `<img src="${esc(N().config.url + '/storage/v1/object/public/' + l)}" alt="">`;
  if (l.startsWith('liga:')) { const u = lgLogo(l.slice(5)); if (u) return `<img src="${esc(u)}" alt="" class="lglo">` }
  return logoSVG(l.startsWith('galeria:') ? l.slice(8) : 'copa', 'lgG' + (LID++));
}

/* ---------- estado ---------- */
let V = { p: 'principal', pila: [] }, D = {}, RT = null, POLL = null;
const host = () => document.getElementById('mcLig');
function abrir(p, o) {
  o = o || {};
  if (!N() || !N().configurado()) { toast('El online no está configurado en esta versión'); return }
  if (!N().sesion()) { if (window.MCCuenta) MCCuenta.abrir('login', { volver: () => abrir(p, o) }); toast('Iniciá sesión para jugar online'); return }
  let el = host(); if (!el) { el = document.createElement('div'); el.id = 'mcLig'; document.body.appendChild(el);
    /* la piel «Estadio de noche» (css/en/online.css) es perezosa: la capa no se ve hasta que llega, para no mostrarla a medio vestir */
    const l = window.FX && FX.css && FX.css('online'); if (l && !l.sheet) { const ya = () => { el.style.visibility = '' }; el.style.visibility = 'hidden'; l.addEventListener('load', ya, { once: true }); l.addEventListener('error', ya, { once: true }); setTimeout(ya, 2500) } }
  V = { p: p || 'principal', pila: [], codigo: o.codigo || '', id: o.id || null, tab: 'resumen' }; D = {};
  if (V.p === 'crear') nuevoForm();
  render(); el.scrollTop = 0; cargar();
}
const pest = () => { try { window.FX && FX.pestInicio && FX.pestInicio() } catch (e) { } };   // ONLINE queda marcada en las pestañas del inicio mientras la capa está abierta
function cerrar() { pararRT(); const el = host(); if (el) el.remove(); try { if (window.MCInicio && document.querySelector('#home.active')) MCInicio.build() } catch (e) { } pest() }
function ir(p, extra) { V.pila.push({ p: V.p, tab: V.tab, id: V.id, paso: V.paso }); V.p = p; V.hoja = null; Object.assign(V, extra || {}); render(); const el = host(); if (el) el.scrollTop = 0; cargar() }
function atras() { if (V.hoja) { V.hoja = null; render(); return } if (V.p === 'crear' && V.paso > 1) { V.paso--; render(); return }
  const x = V.pila.pop(); if (x) { V.solo = false; Object.assign(V, x); if (V.p !== 'liga') pararRT(); render(); cargar(); return } cerrar() }
const ocupado = async (t, f) => { V.cargando = t; render(); try { return await f() } finally { V.cargando = ''; render() } };
const fallo = e => { toast((e && e.message) || String(e)); render() };

/* ---------- datos ---------- */
async function cargar() {
  try {
    if (V.p === 'principal' || V.p === 'historial') {
      const [cs, ms] = await Promise.all([N().rest('competencias', 'select=id,nombre,logo,liga_base,estado,equipos,temporada,temporada_n,creador,codigo,publica,pausada,fecha,tipo,estado_juego&order=actualizado.desc'),
        N().rest('comp_miembros', 'select=competencia,usuario,club')]);
      D.mias = cs.map(c => Object.assign(c, { miembros: ms.filter(m => m.competencia === c.id) }));
      /* 12.21: Mis títulos (vitrina del inicio) guarda las ligas online que ganaste */
      try { if (window.MCTitulos) MCTitulos.guardarOnline(D.mias.filter(c => c.estado_juego && c.estado_juego.campeon).map(c => ({ c, mc: (c.miembros.find(m => m.usuario === yo()) || {}).club }))
        .filter(x => x.mc && x.c.estado_juego.campeon === x.mc).map(x => ({ comp: x.c.nombre || 'Liga online', club: x.mc, temporada: x.c.temporada || null, temporadaTxt: tempTxt(x.c) }))) } catch (e) { }
      render();
    } else if (V.p === 'unirse') {
      D.publicas = await N().rpc('listar_publicas', {}); if (V.codigo && !D.ver) await buscarCodigo(V.codigo); render();
    } else if (['liga', 'creada', 'gestionar', 'elegir', 'previa'].includes(V.p) && V.id) { await cargarLiga(V.id); render(); if (V.p === 'liga' || V.p === 'creada') conectarRT(V.id) }
  } catch (e) { V.err = e.message; render() }
}
async function cargarLiga(id) {
  const [c] = await N().rest('competencias', 'select=*&id=eq.' + id); if (!c) { D.liga = null; return }
  const [mi, js, ps, of, ac] = await Promise.all([N().rest('comp_miembros', 'select=usuario,club,presupuesto,listo,voto,unido&competencia=eq.' + id),
    N().rest('comp_jugadores', 'select=id,club,nombre,pos,grl,edad,valor,clausula,prestado_de,en_venta,en_prestamo,origen&competencia=eq.' + id),
    N().rest('comp_partidos', 'select=fecha,local,visitante,gl,gv,eventos,stats,semilla,equipos,neutral,jugado&competencia=eq.' + id + '&order=fecha.asc'),
    N().rest('comp_ofertas', 'select=*&competencia=eq.' + id + '&order=creado.desc'),
    N().rest('comp_actividad', 'select=tipo,texto,usuario,creado&competencia=eq.' + id + '&order=creado.desc&limit=40')]);
  const ids = [...new Set(mi.map(m => m.usuario).concat([c.creador]))];
  const pf = ids.length ? await N().rest('perfiles', 'select=id,usuario,avatar&id=in.(' + ids.join(',') + ')') : [];
  const nom = new Map(pf.map(p => [p.id, p.usuario]));
  D.liga = Object.assign(c, { miembros: mi.map(m => Object.assign(m, { nombre: nom.get(m.usuario) || '—' })), jugadores: js, partidos: ps, ofertas: of, actividad: ac, admin: c.creador === yo(), adminNombre: nom.get(c.creador) || '—' });
  D.miClub = (mi.find(m => m.usuario === yo()) || {}).club || null;
  /* 12.19: terminó una jornada desde la última vez que la viste → resumen con los resultados y la tabla */
  try { const kv = 'mc_liga_vista_' + id, marca = (c.temporada_n || 1) * 1000 + (c.fecha || 0), antes = LS.getItem(kv);
    if (c.estado !== 'abierta' && antes !== null && +antes < marca && V.p === 'liga' && !V.hoja && !document.getElementById('mcTor')) {
      const f = (c.fecha || 0) - 1; if (f >= 0 && c.partidos.some(p => p.fecha === f)) { V.jorRes = f; V.hoja = 'jornada' } }
    if (c.estado !== 'abierta') LS.setItem(kv, String(marca)) } catch (e) { }
}
async function buscarCodigo(cod) { cod = String(cod || '').trim().toUpperCase(); if (!/^[A-Z0-9]{6,7}$/.test(cod)) { D.ver = null; V.errCod = 'El código tiene 7 letras o números.'; return }
  const r = await N().rpc('ver_competencia', { p_codigo: cod }); D.ver = r || null; V.errCod = r ? '' : 'No hay ninguna liga con ese código.' }

/* ---------- tiempo real (Supabase Realtime, protocolo Phoenix) con respaldo por consulta cada 30 s ---------- */
function conectarRT(id) {
  if (RT && RT.id === id) return; pararRT();
  let t = null; const refrescar = () => { clearTimeout(t); t = setTimeout(async () => { if (V.id !== id || !host()) return; try { await cargarLiga(id); render() } catch (e) { } }, 400) };
  POLL = setInterval(refrescar, 30000);
  try {
    const C = N().config, s = N().sesion(); if (!window.WebSocket || !s) return;
    const ws = new WebSocket(C.url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(C.clave) + '&vsn=1.0.0');
    let ref = 1; const tabla = (t, f) => ({ event: '*', schema: 'public', table: t, filter: f });
    ws.onopen = () => { ws.send(JSON.stringify({ topic: 'realtime:liga-' + id, event: 'phx_join', ref: String(ref++), join_ref: '1',
      payload: { config: { broadcast: { self: false }, presence: { key: '' }, postgres_changes: [tabla('comp_actividad', 'competencia=eq.' + id), tabla('comp_partidos', 'competencia=eq.' + id), tabla('comp_miembros', 'competencia=eq.' + id), tabla('comp_ofertas', 'competencia=eq.' + id), tabla('competencias', 'id=eq.' + id)] }, access_token: s.access_token } }));
      RT.hb = setInterval(() => { try { ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(ref++) })) } catch (e) { } }, 25000) };
    ws.onmessage = ev => { let m = null; try { m = JSON.parse(ev.data) } catch (e) { } if (!m) return; if (m.event === 'postgres_changes') { RT.eventos++; refrescar() } else if (m.event === 'phx_reply' && m.payload && m.payload.status === 'ok') RT.unido = true };
    ws.onclose = () => { if (RT) RT.cerrado = true };
    RT = { id, ws, eventos: 0, unido: false };
  } catch (e) { RT = { id, error: e.message } }
}
/* 12.19: al volver a la app (el celular corta el WebSocket en segundo plano) se recarga la liga y se reconecta */
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible' || !host() || !V.id || !['liga', 'creada', 'previa'].includes(V.p)) return;
  if (RT && (RT.cerrado || !RT.ws || RT.ws.readyState > 1)) { const id = V.id; pararRT(); conectarRT(id) } cargarLiga(V.id).then(render).catch(() => { }) });
function pararRT() { clearInterval(POLL); POLL = null; if (RT) { clearInterval(RT.hb); try { RT.ws && RT.ws.close() } catch (e) { } } RT = null }

/* ---------- formulario del asistente ---------- */
function nuevoForm() {
  const ligaIni = ORD().includes('Inglaterra') ? 'Inglaterra' : ORD()[0];
  V.paso = 1; V.f = { nombre: '', temporada: 2026, logo: '', logoArchivo: null, descripcion: '', publica: false, liga: ligaIni, n: Math.min(20, (CL()[ligaIni] || []).length || 20), equipos: [], q: '', elegir: true, club: '', auto: false,
    formato: 'liga', sistema: 'todos', ruedas: 2, temporadas: 1, desempate: 'dg', ventanaOn: true, calendario: true, grupos: 4, clasifican: 2, koPartidos: 1,
    reglas: { horario: 'fijo', hora: 20, frecuencia: 24, ventana: 'calendario', presupuesto: 'estandar', clausulas: true, compras: true, prestamos: true, libres: true, limite: null, faltas: 'normal' } };
}
const DESEMP = [['dg', 'Diferencia de gol'], ['gf', 'Goles a favor'], ['dir', 'Enfrentamiento directo']];
function descDe(f) {
  const des = ['pts', f.desempate].concat(['dg', 'gf', 'dir'].filter(x => x !== f.desempate)).concat(['sorteo']);
  const ko = { partidos: f.ruedas === 2 ? 2 : 1, final: 1, alargue: true, penales: true, neutralFinal: true, sorteo: true };
  if (f.formato === 'copa') return { tipo: 'ko', ko };
  if (f.formato === 'ligacopa') return { tipo: 'liga-playoff', ruedas: f.ruedas, playoff: Object.assign({ equipos: f.n >= 12 ? 8 : 4 }, ko, { partidos: 1 }), desempate: des };
  if (f.formato === 'personal' || f.sistema === 'grupos') { const g = Math.max(1, Math.min(+f.grupos || 2, Math.floor(f.n / 2))); return { tipo: 'grupos-ko', ruedas: f.ruedas, grupos: { cantidad: g, clasifican: Math.max(1, Math.min(+f.clasifican || 2, Math.floor(f.n / g) - 1 || 1)) }, playoff: Object.assign({}, ko, { partidos: +f.koPartidos || 1 }), desempate: des } }
  return { tipo: 'liga', ruedas: f.ruedas, desempate: des };
}
const FMT_LBL = { liga: 'Liga', copa: 'Copa', ligacopa: 'Liga + Copa', personal: 'Torneo personalizado' };
const sistemaTxt = f => f.formato === 'copa' ? 'Eliminación directa' + (f.ruedas === 2 ? ' (ida y vuelta)' : '') : f.formato === 'ligacopa' ? 'Liga y playoffs' : (f.formato === 'personal' || f.sistema === 'grupos') ? `Grupos + eliminatorias` : `Todos contra todos (${f.ruedas === 2 ? 'ida y vuelta' : 'solo ida'})`;
/* presupuesto inicial: "estándar" según el nivel de la liga elegida */
function presupuestoDe(f) { const r = f.reglas.presupuesto; let base = 60; try { const lv = window.MC_DIVR ? MC_DIVR.nivel(f.liga) : 1; base = lv === 1 ? (['Inglaterra', 'España', 'Italia', 'Alemania', 'Francia'].includes(f.liga) ? 120 : 70) : lv === 2 ? 35 : 20 } catch (e) { }
  return r === 'bajo' ? Math.round(base / 2) : r === 'alto' ? base * 2 : base }
const PRES_LBL = { estandar: 'Estándar (según liga)', bajo: 'Bajo', alto: 'Alto', igual: 'Igual para todos (50 M)' };
const HOR_LBL = { fijo: 'Fijo (UTC)', anfitrion: 'Lo define el anfitrión', votacion: 'Flexible (votación)' };
const VENT_LBL = { calendario: 'Activada (según calendario)', siempre: 'Siempre abierta', cerrada: 'Cerrada' };
/* hora UTC → hora en Argentina, Nueva York y Madrid (calculada con el huso real de cada lugar, horario de verano incluido) */
function equivalencias(hora) { const d = new Date(); d.setUTCHours(hora, 0, 0, 0); const f = tz => { try { return d.toLocaleTimeString('es-AR', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }) } catch (e) { return '—' } };
  return `${f('America/Argentina/Buenos_Aires')} (ARG) · ${f('America/New_York')} (EST) · ${f('Europe/Madrid')} (ESP)` }
function validarPaso(k) { const f = V.f;
  if (k === 1) { if (!f.nombre.trim()) return 'Poné un nombre para la liga.'; if (f.descripcion.length > 200) return 'La descripción tiene más de 200 caracteres.'; return '' }
  if (k === 2) { if (f.equipos.length !== f.n) return `Elegiste ${f.equipos.length} equipos de ${f.n}.`; if (f.elegir && !f.club) return 'Elegí tu club (abajo, "Tu club").'; return '' }
  if (k === 3) { const e = F().validar(descDe(f), f.n); return e.join(' ') }
  return '' }

/* =================================================================================================
   PANTALLAS
   ================================================================================================= */
function render() {
  const el = host(); if (!el) return; const y = el.scrollTop; pest();
  const hv = HOJA && !V.hoja ? el.querySelector(':scope>.lhj:not([data-en-sale])') : null;   /* la hoja que se cierra: sale (MCMov.cierra) */
  const P = { principal, unirse, crear: asistente, creada, liga, gestionar, historial, elegir: elegirClub, previa }[V.p] || principal;
  el.className = 'lv-' + V.p + ' ebPan en-capa';
  el.innerHTML = `<div class="lw ebIn">${cab()}${V.err ? `<div class="lerr">${esc(V.err)} <button onclick="MCLigas._reintentar()">Reintentar</button></div>` : ''}${P()}</div>${V.hoja ? hoja() : ''}${V.cargando ? `<div class="lcarga"><div><i></i>${esc(V.cargando)}</div></div>` : ''}`;
  if (V.mantener !== false) el.scrollTop = y; V.mantener = true;
  /* movimiento: marcador en pestañas y segmentados; la hoja entra solo al abrirse (no en cada respuesta del servidor) */
  const M = window.MCMov, hj = el.querySelector('.lhj>.b');
  if (M) try { el.querySelectorAll('.ltabs,.lseg,.ljt').forEach(M.marcador); if (hj) { if (V.hoja !== HOJA) M.ventana(hj, hj.parentNode); M.hoja(hj, { cerrar: () => MCLigas._hoja(null) }) } if (hv && M.cierra) M.cierra(hv, el) } catch (e) { }
  HOJA = V.hoja;
}
/* «Estadio de noche»: cabecera de sección con la foto `online` (FX.cabCapa); «⋮» (más opciones) a la derecha y la flecha
   de volver (solo en el celular) que vuelve un paso. La capa (.en-capa) deja a la vista las barras del armazón */
let HOJA = null;
/* título de sección dentro del cuerpo (la cabecera de la capa ya lleva el nombre de la liga) */
const secc = (i, t, s) => `<div class="lsec"><b>${t}</b>${s ? `<span>${s}</span>` : ''}</div>`;
const CABS = { principal: ['Ligas online', 'Creá o uníte a una liga y competí con otros jugadores en tiempo real.'], historial: ['Historial', 'Tus ligas terminadas, con el campeón y tu puesto.'],
  unirse: ['Unirse a una liga', 'Ingresá el código de invitación o elegí una liga pública.'], crear: ['Crear liga online', 'Configurá tu liga paso a paso y jugá con tus amigos.'],
  creada: ['¡Liga creada con éxito!', 'Tu liga online ya está activa y lista para invitar jugadores.'], elegir: ['Elegí tu equipo', 'Los que ya tienen dueño no se pueden elegir.'], gestionar: ['Gestionar liga', 'Editá la configuración y reglas de tu liga.'] };
function cab() { const c = D.liga, F = window.FX; let [t, s] = CABS[V.p] || ['Ligas online', ''], der = '';
  if (c && V.p === 'previa') { t = 'Jugar mi partido'; s = 'Jornada ' + (c.fecha + 1) + ' · ' + c.nombre }
  if (c && V.p === 'liga') { if (V.solo) { t = (TABS.find(x => x[0] === V.tab) || [0, 'Liga'])[1]; s = c.nombre }
    else { const [k, e] = estadoLiga(c); t = c.nombre; s = `Temporada ${tempTxt(c)}${c.temporada_n > 1 ? ' (' + c.temporada_n + 'ª)' : ''} · ${c.tipo === 'liga' ? 'Liga' : 'Torneo'} (${c.equipos.length} equipos)`;
      der = `<span class="lg">${logoHTML(c.logo, c.liga_base)}</span>${F ? F.kpi('Estado', k === 'espera' ? 'Activa' : e, 'lk-' + k) + F.kpi('Jugadores', c.miembros.length + '/' + c.equipos.length) : ''}` } }
  const dt = `<button type="button" class="ldt" onclick="MCLigas._hoja('menu')" aria-label="Más opciones">${IC.puntos}</button>`;
  return F && F.cabCapa ? F.cabCapa('online', t, s, 'MCLigas._atras()', der).replace('aria-label="Volver"', 'aria-label="Atrás"').replace(/<\/header>$/, dt + '</header>') : `<h1>${esc(t)}</h1>${der}${dt}` }
const estadoLiga = c => c.estado === 'terminada' ? ['fin', 'Finalizada'] : c.pausada ? ['pausa', 'Pausada'] : c.estado === 'en_juego' ? ['curso', 'En curso'] : ['espera', 'Esperando jugadores'];
const tempTxt = c => c.temporada ? (c.temporada + '/' + (c.temporada + 1)) : '—';

/* ---------- 1) principal ---------- */
function principal() {
  const L = (D.mias || []).filter(c => c.estado !== 'terminada'), T = (D.mias || []).filter(c => c.estado === 'terminada');
  return `  <div class="l2b"><button class="lbig oro" onclick="MCLigas._crear()"><span class="mas">${IC.mas}</span><span><b>Crear liga online</b><small>Configurá tu liga, invitá amigos y empezá a jugar.</small></span></button>
   <button class="lbig" onclick="MCLigas._ir('unirse')"><span class="ig">${IC.gente}</span><span><b>Unirse a una liga</b><small>Ingresá el código de invitación para unirte.</small></span></button></div>
  <div class="lsep"></div>
  <div class="lsec"><span class="ic">${IC.joy}</span><b>Mis ligas online</b><button class="lhist" onclick="MCLigas._ir('historial')">${IC.reloj}<span>Historial</span></button></div>
  ${D.mias == null ? '<div class="lvac">Cargando…</div>' : L.length ? L.map(filaLiga).join('') : '<div class="lvac">Todavía no estás en ninguna liga: creá una o uníte con un código.</div>'}
  ${T.length ? `<p class="lnota">Terminadas: ${T.length} (en Historial).</p>` : ''}`;
}
function filaLiga(c) { const [k, t] = estadoLiga(c), n = c.miembros.length, N2 = (c.equipos || []).length;
  return `<button class="lfila" onclick="MCLigas._abrirLiga('${c.id}')"><span class="lg">${logoHTML(c.logo, c.liga_base)}</span><span class="tx"><b>${esc(c.nombre)}</b><small>${IC.gente}${n} jugador${n === 1 ? '' : 'es'} <i>|</i> ${IC.cal}Temporada ${tempTxt(c)}</small></span>
  <span class="lest ${k}">${k === 'curso' ? IC.play : k === 'fin' ? IC.check : k === 'pausa' ? IC.pausa : IC.reloj}${t}</span>${IC.der}</button>` }
function historial() {
  const T = (D.mias || []).filter(c => c.estado === 'terminada');
  return `  ${D.mias == null ? '<div class="lvac">Cargando…</div>' : T.length ? T.map(c => { const mc = (c.miembros.find(m => m.usuario === yo()) || {}).club; let pos = '—';
    try { const tb = F().tablas(c.estado_juego)[0]; if (tb && mc) { const L = tb.grupos.flat ? tb.grupos.flat() : [].concat(...tb.grupos); const i = L.findIndex(r => r.name === mc); if (i >= 0) pos = (i + 1) + 'º' } } catch (e) { }
    if (c.estado_juego && c.estado_juego.campeon === mc) pos = '🏆 Campeón';
    return `<button class="lfila" onclick="MCLigas._abrirLiga('${c.id}')"><span class="lg">${logoHTML(c.logo, c.liga_base)}</span><span class="tx"><b>${esc(c.nombre)}</b><small>${IC.copa}Campeón: ${esc((c.estado_juego || {}).campeon || '—')} <i>|</i> Tu puesto: ${esc(pos)}${mc ? ' (' + esc(mc) + ')' : ''}</small></span><span class="lest fin">${IC.check}Finalizada</span>${IC.der}</button>` }).join('') : '<div class="lvac">Todavía no terminaste ninguna liga.</div>'}`;
}

/* ---------- unirse: código o lista de públicas ---------- */
function unirse() {
  const v = D.ver, lib = v ? (v.equipos || []).filter(c => !(v.tomados || []).some(t => t.club === c)) : [];
  return `  <div class="lcard"><div class="lct">${IC.candado}<b>Código de invitación</b></div>
   <div class="lcod"><input id="lCod" maxlength="7" autocomplete="off" autocapitalize="characters" placeholder="Ej: PRM27A6" value="${esc(V.codigo || '')}" oninput="MCLigas._v('codigo',this.value.toUpperCase())"><button class="lbtn" onclick="MCLigas._buscar()">${IC.lupa}<span>Buscar</span></button></div>
   ${V.errCod ? `<div class="lerr">${esc(V.errCod)}</div>` : ''}
   ${v ? `<div class="lver"><span class="lg">${logoHTML(v.logo, v.liga_base)}</span><div><b>${esc(v.nombre)}</b><small>de ${esc(v.creador)} · ${(v.tomados || []).length}/${(v.equipos || []).length} jugadores · ${v.publica ? 'Pública' : 'Privada'} · Temporada ${esc(v.temporada || '—')}</small>${v.descripcion ? `<p>${esc(v.descripcion)}</p>` : ''}</div></div>
    ${v.estado !== 'abierta' ? '<div class="lerr">Esta liga ya empezó: no se puede unir nadie más.</div>' : v.elegir_equipo ? `<div class="lct sm">${IC.camiseta}<b>Elegí tu club</b><small>(los que quedan libres)</small></div>
     <div class="lclubs">${lib.map(c => `<button class="${V.clubUnirse === c ? 'on' : ''}" onclick="MCLigas._v('clubUnirse',${JSON.stringify(c).replace(/"/g, '&quot;')},1)">${badge(c, 30)}<span class="n">${esc(c)}</span></button>`).join('')}</div>
     <button class="lbtn grande" onclick="MCLigas._unirse()">${IC.personaMas}<span>Unirme${V.clubUnirse ? ' con ' + esc(V.clubUnirse) : ' (elijo el club después)'}</span></button>`
     : `<p class="lnota">En esta liga el club se asigna al azar entre los que quedan libres.</p><button class="lbtn grande" onclick="MCLigas._unirse()">${IC.personaMas}<span>Unirme</span></button>`}` : ''}</div>
  <div class="lsec"><span class="ic">${IC.globo}</span><b>Ligas públicas</b></div>
  ${D.publicas == null ? '<div class="lvac">Cargando…</div>' : D.publicas.length ? D.publicas.map(p => `<button class="lfila" onclick="MCLigas._publica('${esc(p.codigo)}')"><span class="lg">${logoHTML(p.logo, p.liga_base)}</span><span class="tx"><b>${esc(p.nombre)}</b><small>${IC.gente}${p.jugadores}/${p.equipos} jugadores <i>|</i> de ${esc(p.creador)}</small></span><span class="lest espera">${IC.mas}Unirse</span>${IC.der}</button>`).join('') : '<div class="lvac">No hay ligas públicas con lugar en este momento.</div>'}`;
}

/* ---------- 2) asistente ---------- */
function asistente() { const f = V.f, k = V.paso;
  const pasos = ['General', 'Equipos', 'Formato', 'Reglas', 'Confirmar'];
  return `  <div class="lpasos">${pasos.map((n, i) => { const j = i + 1, e = j < k ? 'ok' : j === k ? 'act' : ''; return `${i ? `<i class="ln${j <= k ? ' on' : ''}"></i>` : ''}<button class="pz ${e}" onclick="MCLigas._paso(${j})" aria-label="Paso ${j}: ${n}"><span>${j < k ? IC.check : j}</span><small>${n}</small></button>` }).join('')}</div>
  ${[0, paso1, paso2, paso3, paso4, paso5][k]()}${V.errPaso ? `<div class="lerr">${esc(V.errPaso)}</div>` : ''}
  ${k === 5 ? `<button class="lbtn grande" onclick="MCLigas._confirmar()">${IC.check}<span>Crear liga online</span></button><button class="lbtn2 ancho" onclick="MCLigas._paso(4)">${IC.izq}<span>Anterior: Reglas</span></button>`
   : `<div class="lnav">${k > 1 ? `<button class="lbtn2" onclick="MCLigas._paso(${k - 1})">${IC.izq}<span>Anterior: ${pasos[k - 2]}</span></button>` : '<span></span>'}<button class="lbtn${k === 1 ? ' grande' : ''}" onclick="MCLigas._paso(${k + 1})"><span>Siguiente: ${pasos[k]}</span>${IC.der}</button></div>`}` }
function paso1() { const f = V.f;
  return `<div class="lcard"><div class="lct">${IC.doc}<b>Datos generales</b></div>
  <div class="lg2"><label class="lfld"><span>Nombre de la liga</span><input id="lNom" maxlength="60" placeholder="Liga Amigos" value="${esc(f.nombre)}" oninput="MCLigas._f('nombre',this.value)"></label>
   <label class="lfld"><span>Temporada</span><span class="lsel">${IC.cal}<select onchange="MCLigas._f('temporada',+this.value,1)">${[2025, 2026, 2027, 2028].map(t => `<option value="${t}"${t === f.temporada ? ' selected' : ''}>${t}/${t + 1}</option>`).join('')}</select>${IC.abajo}</span></label></div>
  <div class="lg2 l13"><div class="lfld"><span>Logo de la liga</span><button class="llogo" onclick="MCLigas._hoja('logo')" aria-label="Elegir logo">${f.logoArchivo ? `<img src="${f.logoArchivo.url}" alt="">` : logoHTML(f.logo, null)}<i>${IC.lapiz}</i></button></div>
   <label class="lfld"><span>Descripción (opcional)</span><span class="ltxt"><textarea id="lDesc" maxlength="200" placeholder="Liga entre amigos de Modo Carrera." oninput="MCLigas._f('descripcion',this.value);this.nextElementSibling.textContent=this.value.length+'/200'">${esc(f.descripcion)}</textarea><em>${f.descripcion.length}/200</em></span></label></div></div>
  <div class="lcard"><div class="lct">${IC.globo}<b>Privacidad de la liga</b></div><div class="lpriv">
   ${[[false, IC.candado, 'Privada', 'Solo pueden unirse con código de invitación'], [true, IC.globo, 'Pública', 'Aparece en la lista de ligas disponibles para unirse']].map(([v, i, t, s]) => `<button class="${f.publica === v ? 'on' : ''}" onclick="MCLigas._f('publica',${v})">${i}<span><b>${t}</b><small>${s}</small></span><em class="rd">${f.publica === v ? IC.check : ''}</em></button>`).join('')}</div></div>` }
function paso2() { const f = V.f, sel = new Set(f.equipos), q = fold(f.q);
  let disp = (CL()[f.liga] || []).slice().sort((x, y) => x.localeCompare(y)); if (q.length >= 2) { const out = []; ORD().forEach(k => (CL()[k] || []).forEach(c => { if (fold(c).includes(q) && !out.includes(c)) out.push(c) })); disp = out.slice(0, 60) }
  const elegidos = f.equipos.slice().sort((x, y) => x.localeCompare(y));
  return `<div class="lcard"><div class="lct big">${IC.escudo}<div><b>Selección de equipos</b><small>Elegí la liga y los equipos que estarán disponibles en tu liga online.</small></div></div>
  <div class="lg2"><label class="lfld"><span>Liga / Competición</span><span class="lsel">${lgLogo(f.liga) ? `<img src="${lgLogo(f.liga)}" alt="" class="mini">` : IC.copa}<select onchange="MCLigas._liga(this.value)">${ORD().map(k => `<option value="${esc(k)}"${k === f.liga ? ' selected' : ''}>${esc(lgName(k))}</option>`).join('')}</select>${IC.abajo}</span></label>
   <label class="lfld"><span>Cantidad de equipos</span><span class="lsel"><select onchange="MCLigas._n(+this.value)">${Array.from({ length: 39 }, (_, i) => i + 2).map(n => `<option value="${n}"${n === f.n ? ' selected' : ''}>${n} equipos</option>`).join('')}</select>${IC.abajo}</span></label></div>
  <div class="ldual"><div class="lcol"><label class="lbus">${IC.lupa}<input placeholder="Buscar equipo..." value="${esc(f.q)}" oninput="MCLigas._q(this.value)" autocomplete="off" aria-label="Buscar equipo"></label>
    <div class="llst">${disp.length ? disp.map(c => sel.has(c) ? `<div class="lit ya">${badge(c, 28)}<span>${esc(c)}</span><i class="ok" title="Ya está en tu liga">${IC.check}</i></div>` : `<div class="lit">${badge(c, 28)}<span>${esc(c)}</span><button onclick="MCLigas._eq(${JSON.stringify(c).replace(/"/g, '&quot;')},1)" aria-label="Agregar ${esc(c)}">${IC.mas}</button></div>`).join('') : '<div class="lvac">No hay equipos con ese nombre.</div>'}</div></div>
   <div class="lflechas"><button class="oro" onclick="MCLigas._todos(1)" aria-label="Pasar todos">${IC.der}</button><button onclick="MCLigas._todos(0)" aria-label="Sacar todos">${IC.izq}</button></div>
   <div class="lcol"><div class="lselh">${IC.gente}<b>Equipos seleccionados</b><em class="${f.equipos.length === f.n ? '' : 'mal'}">(${f.equipos.length}/${f.n})</em></div>
    <div class="llst">${elegidos.length ? elegidos.map(c => `<div class="lit${f.club === c ? ' yo' : ''}">${badge(c, 28)}<span>${esc(c)}</span><button class="x" onclick="MCLigas._eq(${JSON.stringify(c).replace(/"/g, '&quot;')},0)" aria-label="Sacar ${esc(c)}">${IC.x}</button></div>`).join('') : '<div class="lvac">Tocá ➕ para agregar.</div>'}</div></div></div>
  <div class="l3op"><button class="${f.auto ? 'on' : ''}" onclick="MCLigas._auto()">${IC.azar}<span><b>Asignación automática</b><small>Distribuye los equipos al azar</small></span></button>
   <button onclick="MCLigas._aleatorios()">${IC.dado}<span><b>Equipos aleatorios</b><small>Selecciona equipos automáticamente</small></span></button>
   <div class="tg">${IC.estrella}<span><b>Permitir elegir equipo</b><small>Cada jugador elige su equipo</small></span><button class="lsw${f.elegir ? ' on' : ''}" role="switch" aria-checked="${f.elegir}" aria-label="Permitir elegir equipo" onclick="MCLigas._f('elegir',${!f.elegir})"><i></i></button></div></div>
  ${f.elegir ? `<label class="lfld tu"><span>Tu club</span><span class="lsel">${f.club ? badge(f.club, 22) : IC.camiseta}<select onchange="MCLigas._f('club',this.value,1)"><option value="">— elegí tu club —</option>${f.equipos.map(c => `<option${c === f.club ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>${IC.abajo}</span></label>`
   : '<p class="lnota">Sin elección: a cada jugador (vos incluido) le toca un club libre al azar al unirse.</p>'}</div>` }
function paso3() { const f = V.f, g = f.formato === 'personal' || f.sistema === 'grupos';
  const op = (k, v, ic, t, s) => `<button class="lop${f[k] === v ? ' on' : ''}" onclick="MCLigas._f('${k}',${typeof v === 'number' ? v : `'${v}'`})">${ic}<span><b>${t}</b><small>${s}</small></span><em class="rd">${f[k] === v ? IC.check : ''}</em></button>`;
  return `<div class="lcard"><div class="lct big">${IC.cancha}<div><b>Formato del torneo</b><small>Elegí cómo se jugará la competencia en tu liga.</small></div></div>
  <span class="lsub">Tipo de competición</span>
  <div class="l4t">${[['liga', IC.copa, 'Liga'], ['copa', IC.copa, 'Copa'], ['ligacopa', IC.copa, 'Liga + Copa'], ['personal', IC.globo, 'Torneo Personalizado']].map(([k, i, t]) => `<button class="${f.formato === k ? 'on' : ''}" onclick="MCLigas._f('formato','${k}')">${i}<span>${t}</span>${f.formato === k ? `<em>${IC.check}</em>` : ''}</button>`).join('')}</div>
  <div class="lg2 sep"><div><span class="lsub">Sistema de ${f.formato === 'copa' ? 'copa' : 'liga'}</span>
    ${f.formato === 'copa' ? op('ruedas', 1, IC.ida, 'Eliminación directa', 'A un partido, alargue y penales') + op('ruedas', 2, IC.idavuelta, 'Ida y vuelta', 'Cruces a dos partidos')
     : f.formato === 'ligacopa' ? `<div class="lop on">${IC.grupos}<span><b>Liga + playoffs</b><small>Los ${f.n >= 12 ? 8 : 4} mejores juegan la copa</small></span><em class="rd">${IC.check}</em></div>`
     : op('sistema', 'todos', IC.cal, 'Todos contra todos', 'Cada equipo juega contra todos (ida o vuelta según configuración)') + op('sistema', 'grupos', IC.grupos, 'Por grupos + eliminatorias', 'Fase de grupos y luego playoffs')}</div>
   ${f.formato !== 'copa' ? `<div><span class="lsub">Partidos</span>${op('ruedas', 2, IC.idavuelta, 'Ida y vuelta', 'Cada equipo juega 2 veces (local y visitante)')}${op('ruedas', 1, IC.ida, 'Solo ida', 'Cada equipo juega 1 vez')}</div>` : '<div></div>'}</div>
  ${g ? `<div class="l3c"><label class="lmini">${IC.grupos}<span><b>Grupos</b><span class="lsel"><select onchange="MCLigas._f('grupos',+this.value,1)">${[1, 2, 4, 6, 8].filter(x => x <= Math.floor(f.n / 2)).map(x => `<option${x === f.grupos ? ' selected' : ''}>${x}</option>`).join('')}</select>${IC.abajo}</span></span></label>
   <label class="lmini">${IC.check}<span><b>Pasan por grupo</b><span class="lsel"><select onchange="MCLigas._f('clasifican',+this.value,1)">${[1, 2, 3, 4].map(x => `<option${x === f.clasifican ? ' selected' : ''}>${x}</option>`).join('')}</select>${IC.abajo}</span></span></label>
   <label class="lmini">${IC.idavuelta}<span><b>Cruces</b><span class="lsel"><select onchange="MCLigas._f('koPartidos',+this.value,1)"><option value="1"${f.koPartidos === 1 ? ' selected' : ''}>A un partido</option><option value="2"${f.koPartidos === 2 ? ' selected' : ''}>Ida y vuelta</option></select>${IC.abajo}</span></span></label></div>` : ''}
  <div class="l3c"><label class="lmini">${IC.cal}<span><b>Duración de temporada</b><span class="lsel"><select onchange="MCLigas._f('temporadas',+this.value,1)">${[1, 2, 3, 4, 5].map(x => `<option value="${x}"${x === f.temporadas ? ' selected' : ''}>${x} temporada${x > 1 ? 's' : ''}</option>`).join('')}</select>${IC.abajo}</span></span></label>
   <label class="lmini">${IC.copa}<span><b>Desempates</b><span class="lsel"><select onchange="MCLigas._f('desempate',this.value,1)">${DESEMP.map(([k, l]) => `<option value="${k}"${k === f.desempate ? ' selected' : ''}>${l}</option>`).join('')}</select>${IC.abajo}</span></span></label>
   <div class="lmini">${IC.cambio}<span><b>Ventana de fichajes</b><span class="lswl"><em>${f.ventanaOn ? 'Activada' : 'Cerrada'}</em><button class="lsw${f.ventanaOn ? ' on' : ''}" role="switch" aria-checked="${f.ventanaOn}" aria-label="Ventana de fichajes" onclick="MCLigas._ventana()"><i></i></button></span></span></div></div>
  <div class="ltg">${IC.cal}<span><b>Calendario automático</b><small>${f.calendario ? 'Se generará automáticamente al empezar la liga, con las fechas y horarios de las reglas' : 'Sin fechas fijas: el anfitrión avanza cada jornada'}</small></span><button class="lsw${f.calendario ? ' on' : ''}" role="switch" aria-checked="${f.calendario}" aria-label="Calendario automático" onclick="MCLigas._calendario()"><i></i></button></div>
  <p class="lnota">${esc(F().describir(descDe(f)))} · ${(() => { try { return MCTorneos.jornadasDe(descDe(f), f.n) } catch (e) { return '—' } })()} jornadas por temporada.</p></div>` }
function paso4() { const r = V.f.reglas, f = V.f;
  const tg = (k, ic, t, s) => `<div class="lrow">${ic}<span><b>${t}</b><small>${s}</small></span><button class="lsw${r[k] ? ' on' : ''}" role="switch" aria-checked="${!!r[k]}" aria-label="${t}" onclick="MCLigas._r('${k}',${!r[k]})"><i></i></button></div>`;
  const sel = (k, opts, lbl) => `<span class="lsel"><select onchange="MCLigas._r('${k}',this.value==='null'?null:(isNaN(+this.value)||this.value===''?this.value:+this.value))" aria-label="${lbl}">${opts.map(([v, l]) => `<option value="${v}"${String(r[k]) === String(v) ? ' selected' : ''}>${l}</option>`).join('')}</select>${IC.abajo}</span>`;
  return `<div class="lcard"><div class="lct big">${IC.doc}<div><b>Reglas de la liga</b><small>Definí las reglas y la dinámica de tu competencia online.</small></div></div>
  <div class="lrow col">${IC.reloj}<span><b>Horarios de los partidos</b><small>¿Cómo se programan las jornadas?</small></span>
   <div class="l3s">${[['fijo', IC.cal, 'Fijo (UTC)'], ['anfitrion', IC.persona, 'Lo define el anfitrión'], ['votacion', IC.barras, 'Flexible (votación)']].map(([k, i, t]) => `<button class="${r.horario === k ? 'on' : ''}${!f.calendario && k !== 'anfitrion' ? ' off' : ''}" onclick="MCLigas._r('horario','${k}')">${i}<span>${t}</span>${r.horario === k ? `<em>${IC.check}</em>` : ''}</button>`).join('')}</div></div>
  ${r.horario === 'fijo' ? `<div class="lrow">${IC.globo}<span><b>Hora de los partidos (UTC)</b><small>Hora exacta en la que se juegan todas las jornadas.</small><small class="eq">Equivale a: ${equivalencias(r.hora)}</small></span>${sel('hora', Array.from({ length: 24 }, (_, h) => [h, String(h).padStart(2, '0') + ':00 (UTC)']), 'Hora UTC')}</div>
  <div class="lrow col">${IC.cal}<span><b>Frecuencia de partidos</b><small>Cada cuánto se juega una nueva jornada.</small></span><div class="l4s">${[12, 24, 48, 72].map(h => `<button class="${r.frecuencia === h ? 'on' : ''}" onclick="MCLigas._r('frecuencia',${h})">Cada ${h} h${r.frecuencia === h ? IC.check : ''}</button>`).join('')}</div></div>`
   : `<p class="lnota">${r.horario === 'anfitrion' ? 'El administrador decide cuándo se pasa a la jornada siguiente (Gestionar liga → Avanzar jornada). Si todos jugaron, avanza sola.' : 'Cada participante vota "Avanzar" en el resumen: con la mayoría, la jornada se cierra y los partidos que faltan se simulan.'}</p>`}
  <div class="lrow">${IC.cambio}<span><b>Ventana de fichajes</b><small>Habilitá los períodos de transferencias.</small></span>${sel('ventana', Object.entries(VENT_LBL), 'Ventana de fichajes')}</div>
  <div class="lrow">${IC.monedas}<span><b>Presupuesto inicial</b><small>Dinero con el que inician todos los clubes: ${presupuestoDe(f)} M.</small></span>${sel('presupuesto', Object.entries(PRES_LBL), 'Presupuesto inicial')}</div>
  ${tg('clausulas', IC.escudo, 'Cláusulas de rescisión', 'Permitir cláusulas en los contratos (se paga y se lleva al jugador).')}${tg('compras', IC.gente, 'Compras entre participantes', 'Permitir transferencias entre usuarios de la liga.')}
  ${tg('prestamos', IC.mano, 'Préstamos', 'Permitir cesiones de jugadores entre clubes.')}${tg('libres', IC.lupa, 'Mercado libre de agentes', 'Permitir fichar jugadores libres.')}
  <div class="lrow">${IC.gente}<span><b>Límite de plantilla</b><small>Máximo de jugadores en el plantel.</small></span>${sel('limite', [['null', 'Sin límite'], [25, '25 jugadores'], [30, '30 jugadores'], [35, '35 jugadores']], 'Límite de plantilla')}</div>
  <button class="lrow btn" onclick="MCLigas._hoja('otras')">${IC.sliders}<span><b>Otras reglas</b><small>Faltas, sanciones, requisitos y reglas especiales.</small></span>${IC.der}</button></div>` }
function paso5() { const f = V.f, r = f.reglas, d = descDe(f);
  const c = (k, ic, t, s, der) => `<div class="lconf">${ic}<span class="a"><b>${t}</b><small>${s}</small></span><span class="b">${der}</span><button onclick="MCLigas._paso(${k})" aria-label="Editar ${t}">${IC.lapiz}</button></div>`;
  return `<div class="lcard"><div class="lct big">${IC.doc}<div><b>Confirmación de la liga</b><small>Revisá toda la configuración antes de crear tu liga online.</small></div></div>
  ${c(1, IC.copa, 'Datos generales', 'Nombre, temporada y privacidad', `<b>${esc(f.nombre)}</b><small>Temporada ${f.temporada}/${String(f.temporada + 1).slice(2)} · ${f.publica ? 'Pública' : 'Privada'}</small>`)}
  ${c(2, IC.escudo, 'Equipos', 'Liga y clubes seleccionados', `<span class="lgc">${lgLogo(f.liga) ? `<img src="${lgLogo(f.liga)}" alt="">` : ''}<span><b>${esc(lgName(f.liga))}</b><small>${f.equipos.length} equipos · ${f.elegir ? 'tu club: ' + esc(f.club) : 'clubes al azar'}</small></span></span>`)}
  ${c(3, IC.cancha, 'Formato', 'Tipo de competencia y sistema', `<b>${FMT_LBL[f.formato]}</b><small>${esc(sistemaTxt(f))}${f.temporadas > 1 ? ' · ' + f.temporadas + ' temporadas' : ''}</small>`)}
  ${c(4, IC.sliders, 'Reglas principales', 'Horarios, frecuencia y mercado', `<ul><li>${IC.reloj}<b>Hora de los partidos:</b> ${HOR_LBL[r.horario]}</li>${r.horario === 'fijo' ? `<li>${IC.cal}<b>Horario:</b> ${String(r.hora).padStart(2, '0')}:00 (UTC)</li><li>${IC.idavuelta}<b>Frecuencia:</b> Cada ${r.frecuencia} h</li>` : ''}<li>${IC.cambio}<b>Ventana de fichajes:</b> ${VENT_LBL[r.ventana]}</li><li>${IC.monedas}<b>Presupuesto inicial:</b> ${PRES_LBL[r.presupuesto].split(' (')[0]} (${presupuestoDe(f)} M)</li></ul>`)}
  <div class="lconf res">${IC.info}<span class="a"><b>Resumen</b><small>Se creará una liga online de ${f.equipos.length} equipos, formato ${FMT_LBL[f.formato]}${r.horario === 'fijo' ? `, con jornadas cada ${r.frecuencia} horas` : r.horario === 'anfitrion' ? ', con jornadas que avanza el anfitrión' : ', con jornadas que se cierran por votación'} y mercado de fichajes ${r.ventana === 'cerrada' ? 'cerrado' : 'activado'}. ${esc(F().describir(d))}.</small></span></div></div>` }

/* ---------- 3) liga creada ---------- */
function creada() { const c = D.liga; if (!c) return '<div class="lvac">Cargando…</div>'; const r = c.reglas || {}, [k, t] = estadoLiga(c);
  return `  <div class="lcab"><span class="lg">${logoHTML(c.logo, c.liga_base)}</span><div><b>${esc(c.nombre)}</b><span class="lest ${k === 'espera' ? 'act' : k} sm">${k === 'espera' ? 'Activa' : t}</span><small>Temporada ${tempTxt(c)} | ${FMT_LBL[(c.reglas || {}).formatoUI] || (c.tipo === 'liga' ? 'Liga' : 'Torneo')} (${c.equipos.length} equipos)</small></div>${c.admin ? `<button class="lgear" onclick="MCLigas._ir('gestionar')" aria-label="Gestionar liga">${IC.engr}</button>` : ''}</div>
  <div class="l5d">${[[IC.gente, 'Equipos', c.equipos.length], [IC.cal, 'Frecuencia', r.horario === 'fijo' ? 'Cada ' + r.frecuencia + ' h' : r.horario === 'votacion' ? 'Votación' : 'Anfitrión'], [IC.reloj, 'Horario (UTC)', r.horario === 'fijo' ? String(r.hora).padStart(2, '0') + ':00' : '—'], [IC.cambio, 'Fichajes', r.ventana === 'cerrada' ? 'Cerrados' : 'Activada'], [IC.monedas, 'Presupuesto', PRES_LBL[r.presupuesto] ? PRES_LBL[r.presupuesto].split(' (')[0] : c.presupuesto + ' M']].map(([i, l, v]) => `<div>${i}<small>${l}</small><b>${esc(v)}</b></div>`).join('')}</div>
  <div class="lcard linv"><div class="lct c">${IC.gente}<b>Invitar jugadores</b></div><p>Compartí el código de tu liga para que otros se unan.</p>
   <div class="linv2"><div class="lcodbox"><small>Código de la liga</small><b id="lCodigo">${esc(c.codigo)}</b><button onclick="MCLigas._copiar()" aria-label="Copiar código">${IC.copiar}</button></div><button class="lbtn" onclick="MCLigas._compartir()">${IC.compartir}<span>Compartir invitación</span></button></div></div>
  <div class="l6a">${[['gestionar', IC.estadio, 'Gestionar liga', 'Editar reglas, horarios y configuración', c.admin], ['participantes', IC.gente, `Participantes (${c.miembros.length}/${c.equipos.length})`, 'Ver jugadores y equipos', 1], ['calendario', IC.cal, 'Calendario', 'Ver jornadas y partidos', 1],
    ['tabla', IC.lista, 'Tabla de posiciones', 'Seguí la clasificación', 1], ['mercado', IC.cambio, 'Mercado', 'Transferencias, compras y préstamos', 1], ['estadisticas', IC.barras, 'Estadísticas', 'Goles, asistentes y más', 1]].filter(x => x[4]).map(([k, i, t, s]) => `<button onclick="MCLigas._${k === 'gestionar' ? "ir('gestionar')" : `irTab('${k}')`}">${i}<span><b>${t}</b><small>${s}</small></span>${IC.der}</button>`).join('')}</div>
  <button class="lbtn grande" onclick="MCLigas._irTab('resumen')">${IC.pelota}<span>Ir a la liga</span></button>` }

/* ---------- 5) inicio de la liga y pestañas ---------- */
const TABS = [['resumen', 'Resumen', IC.casa], ['tabla', 'Tabla', IC.tabla], ['calendario', 'Calendario', IC.cal], ['plantilla', 'Plantilla', IC.camiseta], ['mercado', 'Mercado', IC.cambio], ['estadisticas', 'Estadísticas', IC.barras], ['participantes', 'Participantes', IC.gente]];
function liga() { const c = D.liga; if (!c) return D.liga === null ? '<div class="lvac">Esa liga ya no existe o no sos parte.</div>' : '<div class="lvac">Cargando…</div>'; const [k, t] = estadoLiga(c);
  const cuerpo = ({ resumen, tabla: tablaV, calendario, plantilla, mercado, estadisticas, participantes })[V.tab]();
  if (V.solo) return cuerpo;   /* el nombre, la temporada y el estado van en la cabecera (cab); las pestañas, como sub-pestañas */
  return `<div class="ltabs en-subs">${TABS.map(([k2, l]) => `<button type="button" class="${V.tab === k2 ? 'on en-on' : ''}" onclick="MCLigas._tab('${k2}')">${l}</button>`).join('')}</div>
  ${cuerpo}` }
function proximos(c) { const S = c.estado_juego; if (!S || c.estado !== 'en_juego') return []; try { return F().partidosProximos(S) } catch (e) { return [] } }
function fechaJornada(c, k) { const r = c.reglas || {}, f = +r.frecuencia || 24;
  const jug = c.partidos.filter(p => p.fecha === k); if (jug.length) return new Date(jug[0].jugado);
  if (c.fecha_limite) return new Date(Date.parse(c.fecha_limite) + (k - c.fecha) * f * 3600e3);
  return null }
const fechaTxt = d => d ? d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' }).replace(/^\w/, x => x.toUpperCase()).replace('.', '') + ' (UTC ' + String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0') + ')' : 'Fecha a definir';
const hace = s => { const m = Math.max(0, Math.round((Date.now() - Date.parse(s)) / 60000)); return m < 1 ? 'Recién' : m < 60 ? `Hace ${m} min` : m < 1440 ? `Hace ${Math.round(m / 60)} h` : `Hace ${Math.round(m / 1440)} d` };
function resumen() { const c = D.liga, mc = D.miClub, ps = proximos(c), mio = ps.find(p => p.h === mc || p.a === mc);
  const jugado = mio && c.partidos.find(p => p.fecha === c.fecha && p.local === mio.h && p.visitante === mio.a);
  if (V.pi == null) V.pi = Math.max(0, ps.indexOf(mio)); if (V.pi >= ps.length) V.pi = 0; const pp = ps[V.pi];
  const tb = tablaDe(c), r = c.reglas || {}, yoM = c.miembros.find(m => m.usuario === yo()) || {};
  let h = `<div class="lclub">${mc ? badge(mc, 64) : `<span class="vac">${IC.camiseta}</span>`}<div><b>${esc(mc || 'Sin club todavía')}</b><small>${IC.persona}${esc(yoM.nombre || '')}</small></div>${mc ? `<button class="lbtn2 sm" onclick="MCLigas._tab('plantilla')"><span>Ver club</span>${IC.der}</button>` : ''}</div>`;
  if (!mc) h += `<div class="laviso">${IC.escudo}<span><b>Elegí tu equipo</b><small>La liga ya está creada. Ahora seleccioná el equipo con el que vas a jugar.</small></span><button class="lbtn sm" onclick="MCLigas._ir('elegir')">${IC.camiseta}<span>Elegir equipo</span>${IC.der}</button></div>`;
  if (c.estado === 'abierta') h += `<div class="laviso az">${IC.reloj}<span><b>Esperando jugadores (${c.miembros.length}/${c.equipos.length})</b><small>Los clubes sin dueño los maneja la IA. ${c.admin ? 'Cuando quieras, empezá la liga: se arma el calendario y arranca la jornada 1.' : 'El administrador empieza la liga cuando están todos.'}</small></span>${c.admin ? `<button class="lbtn sm" onclick="MCLigas._iniciar()">${IC.play}<span>Empezar liga</span></button>` : ''}</div>`;
  if (c.pausada) h += `<div class="laviso rojo">${IC.pausa}<span><b>Liga pausada</b><small>El administrador la pausó: no se juegan partidos ni se cierran jornadas.</small></span></div>`;
  if (c.estado === 'terminada') h += `<div class="laviso">${IC.copa}<span><b>Liga terminada</b><small>Campeón: ${esc((c.estado_juego || {}).campeon || '—')}</small></span></div>`;
  if (mio && !c.pausada) h += `<div class="lmio">${badge(mio.h, 34)}<b>${esc(corto(mio.h))}</b><span class="vs">${jugado ? `${jugado.gl} - ${jugado.gv}` : 'VS'}</span><b>${esc(corto(mio.a))}</b>${badge(mio.a, 34)}
    ${jugado ? `<button class="lbtn2 sm" onclick="MCLigas._verPartido(${c.fecha},${JSON.stringify(mio.h).replace(/"/g, '&quot;')},${JSON.stringify(mio.a).replace(/"/g, '&quot;')})">${IC.play}<span>Ver</span></button>` : yoM.listo ? '<span class="lnota">Alineación enviada: esperando al rival</span>' : `<button class="lbtn sm" onclick="MCLigas._ir('previa')">${IC.play}<span>Jugar mi partido</span></button>`}</div>`;
  if (c.estado === 'en_juego' && r.horario === 'votacion' && !c.pausada) { const v = c.miembros.filter(m => m.voto).length; h += `<div class="laviso az">${IC.voto}<span><b>Votación para avanzar (${v}/${c.miembros.filter(m => m.club).length})</b><small>Con la mayoría se cierra la jornada y se simula lo que falte.</small></span>${yoM.voto ? '<span class="lnota">Ya votaste</span>' : `<button class="lbtn sm" onclick="MCLigas._votar()">${IC.voto}<span>Votar avanzar</span></button>`}</div>` }
  h += `<div class="l2c"><div class="lcard"><div class="lct">${IC.cal}<b>Próxima jornada</b></div>${c.estado === 'en_juego' ? `<div class="ljor"><b>Jornada ${c.fecha + 1}</b><small>${IC.reloj}${fechaTxt(c.fecha_limite ? new Date(c.fecha_limite) : null)}</small></div>
    ${pp ? `<div class="lpp"><button onclick="MCLigas._pi(-1)" aria-label="Partido anterior">${IC.izq}</button><span>${badge(pp.h, 44)}<b>${esc(corto(pp.h))}</b></span><em>VS</em><span>${badge(pp.a, 44)}<b>${esc(corto(pp.a))}</b></span><button onclick="MCLigas._pi(1)" aria-label="Partido siguiente">${IC.der}</button></div>` : '<div class="lvac">Sin partidos.</div>'}`
    : '<div class="lvac">' + (c.estado === 'abierta' ? 'El calendario se genera al empezar la liga.' : 'La liga terminó.') + '</div>'}<button class="lbtn2 ancho" onclick="MCLigas._tab('calendario')"><span>Ver calendario</span>${IC.der}</button></div>
   <div class="lcard"><div class="lct">${IC.lista}<b>Tabla de posiciones</b></div>${tb ? miniTabla(tb.rows.slice(0, 5), tb.zona) : '<div class="lvac">Todavía no hay tabla.</div>'}<button class="lbtn2 ancho" onclick="MCLigas._tab('tabla')"><span>Ver tabla completa</span>${IC.der}</button></div></div>
  <div class="l2c acc"><button class="lacc des" onclick="MCLigas._tab('plantilla')">${IC.camiseta}<span><b>Plantilla</b><small>Gestioná tu equipo, formación y tácticas.</small></span></button><button class="lacc" onclick="MCLigas._tab('mercado')">${IC.cambio}<span><b>Mercado</b><small>Compras, ventas y préstamos.</small></span></button>
   <button class="lacc" onclick="MCLigas._tab('estadisticas')">${IC.barras}<span><b>Estadísticas</b><small>Goleadores, asistencias y más.</small></span></button><button class="lacc" onclick="MCLigas._tab('participantes')">${IC.gente}<span><b>Participantes</b><small>Jugadores y equipos de la liga.</small></span></button></div>
  ${c.admin ? `<button class="lfila g" onclick="MCLigas._ir('gestionar')"><span class="ic">${IC.engr}</span><span class="tx"><b>Gestionar liga</b><small>Ajustes, reglas y administración.</small></span>${IC.der}</button>` : ''}
  <div class="lcard"><div class="lct">${IC.campana}<b>Actividad de la liga</b>${RT && RT.unido ? '<em class="lvivo">● en vivo</em>' : ''}</div>${(c.actividad || []).slice(0, 12).map(a => `<div class="lact"><span>${{ creada: IC.persona, union: IC.personaMas, club: IC.camiseta, resultado: IC.pelota, jornada: IC.cal, fichaje: IC.cambio, inicio: IC.cal, fin: IC.copa, voto: IC.voto, pausa: IC.pausa, admin: IC.corona, salida: IC.salir, mercado: IC.cambio, edicion: IC.engr, temporada: IC.cal }[a.tipo] || IC.info}</span><p>${esc(a.texto)}</p><small>${hace(a.creado)}</small></div>`).join('') || '<div class="lvac">Sin actividad.</div>'}</div>`;
  return h }
function tablaDe(c) { const S = c.estado_juego; if (!S) return null; let t; try { t = F().tablas(S)[0] } catch (e) { return null } if (!t) return null;
  const gi = Math.min(V.gi || 0, t.grupos.length - 1), d = S.desc || {}; const cl = d.tipo === 'grupos-ko' ? d.grupos.clasifican : d.tipo === 'liga-playoff' ? d.playoff.equipos : 1;
  return { rows: t.grupos[gi], grupos: t.grupos.length, gi, zona: cl, nombre: t.nombre } }
function miniTabla(rows, zona) { const mc = D.miClub; return `<div class="lmt"><div class="h"><span>#</span><span>Equipo</span><span>Pts</span></div>${rows.map((r, i) => `<div class="${i < zona ? 'z' : ''}${r.name === mc ? ' yo' : ''}"><span class="p">${i + 1}</span><span class="e">${badge(r.name, 20)}${esc(corto(r.name))}</span><span class="pt">${r.pts}</span></div>`).join('')}</div>` }
function tablaV() { const c = D.liga, tb = tablaDe(c); if (!tb) return `<div class="lcard"><div class="lvac">${c.estado === 'abierta' ? 'La tabla aparece cuando empieza la liga.' : 'Todavía no hay tabla.'}</div></div>`; const mc = D.miClub;
  return `${secc(IC.lista, 'Tabla de posiciones', 'Clasificación de la liga.')}<div class="lcard ltabc">
  ${tb.grupos > 1 ? `<div class="lgsel"><button onclick="MCLigas._gi(-1)" aria-label="Grupo anterior">${IC.izq}</button><b>Grupo ${String.fromCharCode(65 + tb.gi)}</b><button onclick="MCLigas._gi(1)" aria-label="Grupo siguiente">${IC.der}</button></div>` : ''}
  <div class="ltab"><table><thead><tr><th>#</th><th class="l">Equipo</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>GF</th><th>GC</th><th>DG</th><th>Pts</th></tr></thead><tbody>
  ${tb.rows.map((r, i) => `<tr class="${i < tb.zona ? 'z' : ''}${r.name === mc ? ' yo' : ''}"><td class="p"><span>${i + 1}</span></td><td class="l"><span>${badge(r.name, 24)}<b>${esc(corto(r.name))}</b></span></td><td>${r.pj}</td><td>${r.g}</td><td>${r.e}</td><td>${r.p}</td><td>${r.gf}</td><td>${r.gc}</td><td>${r.dg > 0 ? '+' : ''}${r.dg}</td><td class="pts">${r.pts}</td></tr>`).join('')}</tbody></table></div>
  <p class="lnota"><i class="lzv"></i>${tb.zona === 1 ? 'Campeón' : 'Clasifican (' + tb.zona + ')'}${tb.grupos > 1 ? ' · ' + tb.grupos + ' grupos' : ''}</p></div>` }
function jornadasLista(c) { const S = c.estado_juego; if (!S) return []; const out = [];
  S.fases.forEach(Fa => { if (Fa.tipo === 'liga') for (let f = 0; f < Fa.fechas; f++) out.push({ ps: Fa.fx.filter(x => x.f === f).map(x => ({ h: x.h, a: x.a })) }) });
  const nKO = Math.max(0, (S.jugadas || 0) + (S.campeon ? 0 : 1) - out.length); for (let i = 0; i < nKO; i++) out.push({ ps: null });
  return out }
function calendario() { const c = D.liga, J = jornadasLista(c); if (!J.length) return `<div class="lcard"><div class="lvac">${c.estado === 'abierta' ? 'El calendario se genera al empezar la liga.' : 'Sin calendario.'}</div></div>`;
  if (V.cj == null || V.cj >= J.length) V.cj = Math.min(c.fecha || 0, J.length - 1); const k = V.cj, x = J[k], jug = c.partidos.filter(p => p.fecha === k);
  const ps = jug.length && (!x.ps || jug.length >= x.ps.length) ? jug.map(p => ({ h: p.local, a: p.visitante, p })) : (x.ps || (k === c.fecha ? proximos(c) : [])).map(q => ({ h: q.h, a: q.a, p: jug.find(p => p.local === q.h && p.visitante === q.a) }));
  return `${secc(IC.cal, 'Calendario', 'Jornadas y partidos de la liga.')}<div class="lcard lcalc">
  <div class="ljt">${J.map((_, i) => `<button class="${i === k ? 'on' : ''}${i < c.fecha ? ' ok' : ''}" onclick="MCLigas._cj(${i})">Jornada ${i + 1}</button>`).join('')}</div>
  <div class="ldia">${IC.cal}${fechaTxt(fechaJornada(c, k))}</div>
  ${ps.length ? ps.map(q => `<div class="lpar${q.h === D.miClub || q.a === D.miClub ? ' yo' : ''}"><span class="e r"><b>${esc(corto(q.h))}</b>${badge(q.h, 28)}</span>${q.p ? `<button class="sc" onclick="MCLigas._verPartido(${k},${JSON.stringify(q.h).replace(/"/g, '&quot;')},${JSON.stringify(q.a).replace(/"/g, '&quot;')})">${q.p.gl} - ${q.p.gv}</button>` : k === c.fecha && c.estado === 'en_juego' && (q.h === D.miClub || q.a === D.miClub) && !c.pausada ? `<button class="sc jugar" onclick="MCLigas._ir('previa')">Jugar</button>` : '<em>VS</em>'}<span class="e">${badge(q.a, 28)}<b>${esc(corto(q.a))}</b></span></div>`).join('') : '<div class="lvac">Los cruces se definen cuando termine la ronda anterior.</div>'}</div>` }
/* plantilla: mi club, formación, estilo y once (se manda con "Jugar mi partido") */
const KAL = id => 'mc_liga_alin_' + id;
function alinDe(c) { const mc = D.miClub, js = c.jugadores.filter(j => j.club === mc); let a = null; try { a = JSON.parse(LS.getItem(KAL(c.id))) } catch (e) { }
  const ids = new Set(js.map(j => j.id)); if (!a || !a.once || a.once.filter(i => ids.has(i)).length !== 11) { a = NU ? NU.alineacionAuto(js.map(j => Object.assign({}, j, { id: Number(j.id) }))) : null } return a }
function plantilla() { const c = D.liga, mc = D.miClub; if (!mc) return `<div class="lcard"><div class="lvac">Primero elegí tu club.</div><button class="lbtn grande" onclick="MCLigas._ir('elegir')">${IC.camiseta}<span>Elegir equipo</span></button></div>`;
  if (!NU) { nucleo().then(() => render()); return '<div class="lvac">Cargando…</div>' }
  const js = c.jugadores.filter(j => j.club === mc).map(j => Object.assign({}, j, { id: Number(j.id) })), a = alinDe(c), on = new Set(a.once), m = c.miembros.find(x => x.usuario === yo()) || {};
  const pos = (window.positions ? positions(a.tactica.formacion) : null) || [];
  return `<div class="lcard"><div class="lct">${badge(mc, 30)}<b>${esc(mc)}</b><small>${js.length} jugadores · presupuesto ${(+m.presupuesto || 0).toFixed(1)} M</small></div>
  <div class="lforms">${NU.FORMACIONES.map(f => `<button class="${a.tactica.formacion === f ? 'on' : ''}" onclick="MCLigas._alin('formacion','${f}')">${f}</button>`).join('')}</div>
  <div class="lforms">${Object.keys(NU.ESTILOS).map(e => `<button class="${a.tactica.estilo === e ? 'on' : ''}" onclick="MCLigas._alin('estilo','${e}')">${e}</button>`).join('')}</div>
  <div class="lpitch"><svg viewBox="0 0 100 100" preserveAspectRatio="none" class="cn"><rect x="2" y="2" width="96" height="96" rx="2"/><path d="M2 50h96M30 2v14h40V2M30 98V84h40v14"/><circle cx="50" cy="50" r="10"/></svg>
   ${a.once.map((id, i) => { const j = js.find(x => x.id === id) || {}; const p = pos[i] || [50, 50]; return `<button class="lpj${V.selJ === id ? ' sel' : ''}" style="left:${p[0]}%;top:${p[1]}%" onclick="MCLigas._selJ(${id})"><i>${j.grl || ''}</i><span>${esc(corto(j.nombre || ''))}</span></button>` }).join('')}</div>
  <p class="lnota">${V.selJ != null ? 'Tocá otro jugador (titular o suplente) para cambiarlos.' : 'Tocá un titular y después el que entra. El once se manda al jugar tu partido.'}</p></div>
  <div class="lcard"><div class="lct">${IC.gente}<b>Plantel</b></div>${js.sort((x, y) => ['POR', 'DEF', 'MED', 'DEL'].indexOf(x.pos) - ['POR', 'DEF', 'MED', 'DEL'].indexOf(y.pos) || y.grl - x.grl).map(j => `<div class="ljf"><button class="ljg${on.has(j.id) ? ' tit' : ''}${V.selJ === j.id ? ' sel' : ''}" onclick="MCLigas._selJ(${j.id})"><span class="ps ${j.pos}">${j.pos}</span><b>${esc(j.nombre)}</b>${j.prestado_de ? '<small>a préstamo</small>' : ''}${j.en_venta != null ? '<small class="t">En venta</small>' : j.en_prestamo != null ? '<small class="t">A préstamo</small>' : ''}${on.has(j.id) ? '<small class="t">Titular</small>' : ''}<em>${j.grl}</em></button><button class="lven" onclick="MCLigas._venderHoja(${j.id})" aria-label="Vender o prestar a ${esc(j.nombre)}">${IC.monedas}</button></div>`).join('')}</div>` }
/* mercado (12.19): fichajes en la liga y en TODAS las ligas del mundo (con filtros), vender y prestar, ofertas con
   contraofertas por turnos (entre usuarios y con clubes de la IA), préstamos e historial */
/* el mundo: todos los jugadores del juego (los mismos del catálogo del servidor: misma clave) */
let MUNDO = null;
const claveMundo = (club, nom) => { const h = s => { let x = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) } return (x >>> 0).toString(36) }; return h(club + '|' + nom) + h(nom + '|' + club) };
async function mundo() { if (MUNDO) return MUNDO;
  try { if (window.MC_DIVR && MC_DIVR.cargarTodo) await MC_DIVR.cargarTodo() } catch (e) { }
  const out = [], hay = typeof career !== 'undefined'; let cc = null;
  try { if (hay) { cc = career; career = null } window.__mcNoCareer = true;
    for (const k of Object.keys(CL())) { let pais = k; try { pais = MC_DIVR.esDiv(k) ? MC_DIVR.paisDe(k) : k } catch (e) { } const liga = lgName(k);
      for (const c of CL()[k]) { let r = []; try { r = (window.rosterFor ? rosterFor(c) : []) || [] } catch (e) { }
        for (const x of r) if (['POR', 'DEF', 'MED', 'DEL'].includes(x[1])) out.push({ clave: claveMundo(c, x[0]), nombre: String(x[0]).slice(0, 60), pos: x[1], grl: Math.max(30, Math.min(99, Math.round(+x[2] || 60))), edad: Math.round(+x[3] || 26), valor: +(+x[5] || .5).toFixed(2), club: c, liga, lk: k, pais }) } } }
  finally { window.__mcNoCareer = false; if (hay) career = cc }
  return (MUNDO = out) }
const mon = v => (+v || 0).toFixed(1) + ' M';
function mercado() { const c = D.liga, t = V.mt || 'fichajes', yoId = yo(), mc = D.miClub, m = c.miembros.find(x => x.usuario === yoId) || {};
  const tabs = [['fichajes', 'Fichajes'], ['ofertas', 'Mis ofertas'], ['vender', 'Vender'], ['prestamos', 'Préstamos'], ['historial', 'Historial']];
  const pend = c.ofertas.filter(o => o.estado === 'pendiente' && turnoDe(o) === yoId).length;
  let h = `${secc(IC.cambio, 'Mercado', c.mercado_abierto ? 'Transferencias, compras y préstamos.' : 'La ventana de fichajes está cerrada.')}<div class="lpres">${IC.monedas}<span>Tu presupuesto</span><b>${mon(m.presupuesto)}</b></div>
  <div class="lseg">${tabs.map(([k, l]) => `<button class="${t === k ? 'on' : ''}" onclick="MCLigas._mt('${k}')">${l}${k === 'ofertas' && pend ? ` <i class="lnum">${pend}</i>` : ''}</button>`).join('')}</div>`;
  const dueno = new Map(c.miembros.filter(x => x.club).map(x => [x.club, x.nombre])), enLiga = new Set(c.equipos.concat('__libres__'));
  if (t === 'fichajes') { const fu = V.mfu || 'liga', q = fold(V.mq || ''), pf = V.mpos || '', mx = +V.mmax || 0, gmin = +V.mgrl || 0, emax = +V.medad || 0;
    h += `<div class="lban"><i class="lz"></i>${IC.mano}<b>Mercado de fichajes</b><small>Comprá en tu liga o en cualquier liga del mundo (${fu === 'mundo' && MUNDO ? MUNDO.length.toLocaleString('es-AR') + ' jugadores' : '326 ligas'}).</small>
     <div class="lseg mini">${[['liga', 'En la liga'], ['mundo', 'Todo el mundo']].map(([k, l]) => `<button class="${fu === k ? 'on' : ''}" onclick="MCLigas._fuente('${k}')">${l}</button>`).join('')}</div></div>
    <div class="lfil"><label class="lbus">${IC.lupa}<input placeholder="Buscar jugador o club" value="${esc(V.mq || '')}" oninput="MCLigas._v('mq',this.value,2)" aria-label="Buscar jugadores"></label>
     <span class="lsel"><select onchange="MCLigas._v('mpos',this.value,1)" aria-label="Posición"><option value="">Posición</option>${['POR', 'DEF', 'MED', 'DEL'].map(p => `<option${pf === p ? ' selected' : ''}>${p}</option>`).join('')}</select>${IC.abajo}</span>
     <span class="lsel"><select onchange="MCLigas._v('mmax',this.value,1)" aria-label="Precio máximo"><option value="">Precio</option>${[1, 3, 5, 10, 20, 40, 80].map(v => `<option value="${v}"${+V.mmax === v ? ' selected' : ''}>Hasta ${v} M</option>`).join('')}</select>${IC.abajo}</span>
     <span class="lsel"><select onchange="MCLigas._v('mgrl',this.value,1)" aria-label="GRL mínimo"><option value="">GRL</option>${[60, 65, 70, 75, 80, 85].map(v => `<option value="${v}"${+V.mgrl === v ? ' selected' : ''}>${v}+</option>`).join('')}</select>${IC.abajo}</span>
     <span class="lsel"><select onchange="MCLigas._v('medad',this.value,1)" aria-label="Edad máxima"><option value="">Edad</option>${[19, 21, 23, 25, 28, 31].map(v => `<option value="${v}"${+V.medad === v ? ' selected' : ''}>Hasta ${v}</option>`).join('')}</select>${IC.abajo}</span>
     ${fu === 'mundo' ? `<span class="lsel"><select onchange="MCLigas._v('mpais',this.value,1)" aria-label="País"><option value="">País</option>${[...new Set((MUNDO || []).map(x => x.pais))].sort().map(v => `<option${V.mpais === v ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select>${IC.abajo}</span>
      <span class="lsel"><select onchange="MCLigas._v('mliga',this.value,1)" aria-label="Liga"><option value="">Liga</option>${[...new Map((MUNDO || []).filter(x => !V.mpais || x.pais === V.mpais).map(x => [x.lk, x.liga])).entries()].sort((a, b) => a[1].localeCompare(b[1])).map(([k, l]) => `<option value="${esc(k)}"${V.mliga === k ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>${IC.abajo}</span>` : ''}</div>`;
    const ok = x => (!q || fold(x.nombre + ' ' + x.club).includes(q)) && (!pf || x.pos === pf) && (!mx || +x.valor <= mx) && (!gmin || x.grl >= gmin) && (!emax || x.edad <= emax);
    if (fu === 'liga') { const L = c.jugadores.filter(j => j.club !== mc && enLiga.has(j.club) && ok(j)).sort((a, b) => b.grl - a.grl).slice(0, 80);
      h += L.map(j => `<button class="ljg" onclick="MCLigas._ofertarHoja(${j.id})"><span class="ps ${j.pos}">${j.pos}</span><b>${esc(j.nombre)}</b>${j.en_venta != null ? '<small class="t">En venta</small>' : j.en_prestamo != null ? '<small class="t">A préstamo</small>' : ''}<small>${j.club === '__libres__' ? 'Agente libre' : esc(j.club) + (dueno.has(j.club) ? ' (@' + esc(dueno.get(j.club)) + ')' : ' (IA)')} · ${j.edad} años · ${mon(j.valor)}${j.en_venta != null ? ' · pide ' + mon(j.en_venta) : ''}${j.clausula ? ' · cláusula ' + mon(j.clausula) : ''}</small><em>${j.grl}</em></button>`).join('') || '<div class="lvac">No hay jugadores con esos filtros.<br><button class="lbtn2 sm" onclick="MCLigas._limpiar()">Limpiar filtros</button></div>' }
    else if (!MUNDO) { h += '<div class="lvac">Cargando los jugadores de todas las ligas…</div>'; mundo().then(() => { if (V.mt === 'fichajes' && V.mfu === 'mundo') render() }) }
    else { const yaEsta = new Set(c.jugadores.map(j => j.origen).filter(Boolean));
      const L = MUNDO.filter(x => !enLiga.has(x.club) && !yaEsta.has(x.clave) && (!V.mpais || x.pais === V.mpais) && (!V.mliga || x.lk === V.mliga) && ok(x)).sort((a, b) => b.grl - a.grl || a.valor - b.valor).slice(0, 80);
      h += L.map(x => `<button class="ljg" onclick="MCLigas._mundoHoja('${x.clave}')"><span class="ps ${x.pos}">${x.pos}</span><b>${esc(x.nombre)}</b><small>${badge(x.club, 14)}${esc(x.club)} · ${esc(x.liga)}${x.pais !== x.liga ? ' (' + esc(x.pais) + ')' : ''} · ${x.edad} años · ${mon(x.valor)}</small><em>${x.grl}</em></button>`).join('') || '<div class="lvac">No hay jugadores con esos filtros.<br><button class="lbtn2 sm" onclick="MCLigas._limpiar()">Limpiar filtros</button></div>' } }
  if (t === 'ofertas') { const O = c.ofertas.filter(o => o.estado === 'pendiente'), J = new Map(c.jugadores.map(j => [j.id, j]));
    const mias = O.filter(o => turnoDe(o) === yoId), espera = O.filter(o => turnoDe(o) !== yoId && (o.de_usuario === yoId || o.para_usuario === yoId));
    const fila = o => { const j = J.get(o.jugador) || (o.mundo_clave && MUNDO ? MUNDO.find(x => x.clave === o.mundo_clave) : null) || { nombre: o.mundo_clave ? 'Jugador de otra liga' : '—' }, toca = turnoDe(o) === yoId, compro = o.de_usuario === yoId;
      const otro = o.de_club ? o.de_club + ' (IA)' : compro ? (dueno.get(j.club) ? '@' + dueno.get(j.club) : (j.club || 'club de la IA') + ' (IA)') : '@' + ((c.miembros.find(x => x.usuario === o.de_usuario) || {}).nombre || '');
      return `<div class="lof"><span class="ps ${j.pos || ''}">${j.pos || '·'}</span><span><b>${esc(j.nombre)}</b><small>${compro ? 'Comprás' : 'Vendés'} · ${o.tipo === 'prestamo' ? 'préstamo' : 'traspaso'} · <b>${mon(o.monto)}</b> · ${esc(otro)} · ronda ${o.ronda || 1} de 3${toca ? '' : ' · le toca al otro'}</small></span>
      ${toca ? `<button class="lbtn sm" onclick="MCLigas._responder(${o.id},true)">Aceptar</button><button class="lbtn2 sm" onclick="MCLigas._contraHoja(${o.id})"${(o.ronda || 1) >= 3 ? ' disabled' : ''}>Contraofertar</button><button class="lbtn2 sm rojo" onclick="MCLigas._responder(${o.id},false)">Rechazar</button>` : compro ? `<button class="lbtn2 sm" onclick="MCLigas._cancelar(${o.id})">Cancelar</button>` : ''}</div>` };
    h += `<span class="lsub">Te toca responder (${mias.length})</span>${mias.map(fila).join('') || '<div class="lvac">No tenés ofertas para responder.</div>'}<span class="lsub">Esperando al otro (${espera.length})</span>${espera.map(fila).join('') || '<div class="lvac">No hay ofertas esperando respuesta.</div>'}` }
  if (t === 'vender') { const L = c.jugadores.filter(j => j.club === mc).sort((a, b) => (b.en_venta != null || b.en_prestamo != null) - (a.en_venta != null || a.en_prestamo != null) || b.grl - a.grl);
    h += `<p class="lnota">Poné un jugador en venta o a préstamo con el precio que pedís: le pueden ofertar los otros participantes y clubes de la IA (de tu liga y de todo el mundo). Tocá "Buscar compradores" para recibir ofertas.</p>` +
      L.map(j => `<button class="ljg" onclick="MCLigas._venderHoja(${j.id})"><span class="ps ${j.pos}">${j.pos}</span><b>${esc(j.nombre)}</b>${j.en_venta != null ? `<small class="t">En venta ${mon(j.en_venta)}</small>` : j.en_prestamo != null ? `<small class="t">A préstamo ${mon(j.en_prestamo)}</small>` : ''}<small>${j.edad} años · vale ${mon(j.valor)}${j.prestado_de ? ' · a préstamo' : ''}</small><em>${j.grl}</em></button>`).join('') }
  if (t === 'prestamos') { const L = c.jugadores.filter(j => j.prestado_de && (j.club === mc || j.prestado_de === mc));
    h += L.map(j => `<div class="ljg"><span class="ps ${j.pos}">${j.pos}</span><b>${esc(j.nombre)}</b><small>${j.club === mc ? 'Lo tenés a préstamo de ' + esc(j.prestado_de) : 'Cedido a ' + esc(j.club)}</small><em>${j.grl}</em></div>`).join('') || `<div class="lvac">${c.reglas && c.reglas.prestamos === false ? 'Esta liga no permite préstamos.' : 'No tenés jugadores a préstamo. Pedí uno desde Fichajes o cedé uno desde Vender.'}</div>` }
  if (t === 'historial') h += (c.actividad || []).filter(a => a.tipo === 'fichaje' || a.tipo === 'mercado').map(a => `<div class="lact"><span>${IC.cambio}</span><p>${esc(a.texto)}</p><small>${hace(a.creado)}</small></div>`).join('') || '<div class="lvac">Todavía no hubo fichajes.</div>';
  return h }
/* a quién le toca responder una oferta pendiente */
function turnoDe(o) { if (o.turno === 'comprador') return o.de_usuario; if (o.para_usuario) return o.para_usuario; return null }
/* estadísticas: de los partidos guardados (goles y asistencias de cada relato) */
function estadisticas() { const c = D.liga, t = V.et || 'goleadores';
  const tabs = [['goleadores', 'Goleadores'], ['asistencias', 'Asistencias'], ['valor', 'Valor de mercado'], ['rendimiento', 'Rendimiento']];
  const g = new Map(), a = new Map(), clubDe = new Map(c.jugadores.map(j => [j.nombre, j.club]));
  c.partidos.forEach(p => (p.eventos || []).forEach(e => { if (e.t !== 'gol' || !e.j || /\(e\.c\.\)/.test(e.j)) return; const club = e.s === 'o' ? p.local : p.visitante;
    const k = e.j + '|' + club; g.set(k, (g.get(k) || 0) + 1); if (e.as) { const k2 = e.as + '|' + club; a.set(k2, (a.get(k2) || 0) + 1) } }));
  const top = M => [...M.entries()].sort((x, y) => y[1] - x[1]).slice(0, 15).map(([k, v]) => { const [n, cl] = k.split('|'); return { n, cl, v } });
  let filas = [];
  if (t === 'goleadores') filas = top(g).map(x => [x.n, x.cl, x.v, IC.pelota]);
  else if (t === 'asistencias') filas = top(a).map(x => [x.n, x.cl, x.v, IC.mano]);
  else if (t === 'valor') filas = c.jugadores.filter(j => j.club !== '__libres__').sort((x, y) => y.valor - x.valor).slice(0, 15).map(j => [j.nombre, j.club, (+j.valor).toFixed(1) + ' M', IC.monedas]);
  else { const tb = tablaDe(c); filas = tb ? tb.rows.slice().sort((x, y) => (y.pts / (y.pj || 1)) - (x.pts / (x.pj || 1))).slice(0, 15).map(r => [r.name, `${r.gf} GF · ${r.gc} GC`, ((r.pts / ((r.pj || 1) * 3)) * 100).toFixed(0) + '%', IC.barras]) : [] }
  return `${secc(IC.barras, 'Estadísticas', 'Datos y líderes de la liga.')}<div class="lseg">${tabs.map(([k, l]) => `<button class="${t === k ? 'on' : ''}" onclick="MCLigas._et('${k}')">${l}</button>`).join('')}</div><div class="lcard lstc">
  ${filas.length ? filas.map(([n, cl, v, ic], i) => `<div class="lst"><b class="n">${i + 1}</b>${t === 'rendimiento' ? badge(n, 40) : `<span class="av">${foto(n)}</span>`}<span class="tx"><b>${esc(t === 'rendimiento' ? n : corto(n))}</b><small>${t === 'rendimiento' ? esc(cl) : badge(cl, 18) + esc(cl)}</small></span><em>${ic}${esc(v)}</em></div>`).join('') : '<div class="lvac">Todavía no hay datos: se completan a medida que se juegan los partidos.</div>'}</div>` }
function participantes() { const c = D.liga, M = c.miembros, libres = c.equipos.length - M.length;
  return `${secc(IC.gente, `Participantes (${M.length}/${c.equipos.length})`, 'Jugadores de la liga y sus equipos.')}<div class="lcard lptc">
  <div class="lpt"><div class="h"><span>#</span><span>Usuario</span><span>Equipo</span><span>Estado</span></div>
  ${M.map((m, i) => `<div><span>${i + 1}</span><span class="u">${IC.persona}${esc(m.nombre)}</span><span class="c">${m.club ? badge(m.club, 22) + esc(corto(m.club)) : '—'}</span><span><em class="${m.usuario === c.creador ? 'adm' : m.listo ? 'ok' : ''}">${m.usuario === c.creador ? 'Administrador' : m.listo ? 'Listo' : 'Esperando'}</em></span></div>`).join('')}
  ${Array.from({ length: Math.min(3, Math.max(0, libres)) }, (_, i) => `<div class="vac"><span>${M.length + i + 1}</span><span class="u">${IC.persona}—</span><span class="c">—</span><span><em>Esperando</em></span></div>`).join('')}</div>
  ${libres > 3 ? `<p class="lnota">Quedan ${libres} lugares libres: esos clubes los maneja la IA.</p>` : ''}</div>` }

/* ---------- elegir club ---------- */
function elegirClub() { const c = D.liga; if (!c) return '<div class="lvac">Cargando…</div>'; const tom = new Map(c.miembros.filter(m => m.club).map(m => [m.club, m.nombre]));
  return `<div class="lcard"><div class="lclubs">${c.equipos.map(cl => `<button class="${tom.has(cl) ? 'tom' : ''}${V.clubElegido === cl ? ' on' : ''}" ${tom.has(cl) && tom.get(cl) !== (c.miembros.find(m => m.usuario === yo()) || {}).nombre ? 'disabled' : ''} onclick="MCLigas._v('clubElegido',${JSON.stringify(cl).replace(/"/g, '&quot;')},1)">${badge(cl, 30)}<span class="n">${esc(cl)}</span>${tom.has(cl) ? `<small>@${esc(tom.get(cl))}</small>` : ''}</button>`).join('')}</div>
  <button class="lbtn grande" onclick="MCLigas._elegir()">${IC.check}<span>Confirmar${V.clubElegido ? ' ' + esc(V.clubElegido) : ''}</span></button></div>` }

/* ---------- jugar mi partido (previa: formaciones y menú del v3) ---------- */
function previa() { const c = D.liga; if (!c) return '<div class="lvac">Cargando…</div>'; const mc = D.miClub, mio = proximos(c).find(p => p.h === mc || p.a === mc);
  if (!mio) return '<div class="lcard"><div class="lvac">No tenés partido en esta jornada.</div></div>'; if (!NU) { nucleo().then(() => render()); return '<div class="lvac">Cargando…</div>' }
  let v = {}; try { v = Object.assign({ modo: 'completo', min: 5, tipos: ['goles', 'penales', 'peligro', 'atajadas'] }, JSON.parse(LS.getItem('mc_ver_partido')) || {}) } catch (e) { }
  V.ver = V.ver || v; v = V.ver; const a = alinDe(c);
  const op = (k, t, s) => `<button class="lop${v.modo === k ? ' on' : ''}" onclick="MCLigas._modo('${k}')"><span><b>${t}</b><small>${s}</small></span><em class="rd">${v.modo === k ? IC.check : ''}</em></button>`;
  return `
  <div class="lmio grande">${badge(mio.h, 56)}<b>${esc(mio.h)}</b><span class="vs">VS</span><b>${esc(mio.a)}</b>${badge(mio.a, 56)}</div>
  <div class="lcard"><div class="lct">${IC.camiseta}<b>Tu equipo</b><small>${esc(a.tactica.formacion)} · ${esc(a.tactica.estilo)} (cambialo en Plantilla)</small></div><button class="lbtn2 ancho" onclick="MCLigas._tabDesdePrevia('plantilla')"><span>Editar alineación y táctica</span>${IC.der}</button></div>
  <div class="lcard"><div class="lct">${IC.play}<b>El partido</b><em class="lvivo">Motor v3</em></div>
   <p class="lnota">Se juega en la misma pantalla del partido del modo carrera: cancha 2D, cámaras TV / Seguimiento / Cenital / Táctica, velocidades y el menú <b>Partido completo / Mejores jugadas / Simular partido</b>. El resultado lo calcula el servidor con una semilla secreta y tu juego lo juega en vivo igual. Si tu rival es otro usuario, se juega cuando los dos mandaron la alineación (o se simula al vencer el plazo).</p></div>
  <button class="lbtn grande" onclick="MCLigas._jugar()">${IC.play}<span>JUGAR</span></button>` }

/* ---------- gestionar (administrador) ---------- */
function gestionar() { const c = D.liga; if (!c) return '<div class="lvac">Cargando…</div>'; if (!c.admin) return '<div class="lcard"><div class="lvac">Solo el administrador puede gestionar la liga.</div></div>';
  const it = (a, ic, t, s) => `<button class="lfila g" onclick="MCLigas._hoja('${a}')"><span class="ic">${ic}</span><span class="tx"><b>${t}</b><small>${s}</small></span>${IC.der}</button>`;
  return `
  ${it('datos', IC.copa, 'Datos generales', 'Nombre, temporada y privacidad')}${it('formato', IC.cancha, 'Formato', c.estado === 'abierta' ? 'Tipo de torneo y sistema' : 'Solo se puede cambiar antes de empezar')}
  ${it('reglas', IC.sliders, 'Reglas', 'Horarios, mercado, presupuesto y más')}${it('admin', IC.escudo, 'Ajustes administrativos', 'Permisos, moderación y opciones avanzadas.')}
  ${c.estado === 'abierta' ? `<button class="lbtn grande" onclick="MCLigas._iniciar()">${IC.play}<span>Empezar liga</span></button>` : c.estado === 'en_juego' ? `<button class="lbtn2 ancho" onclick="MCLigas._avanzar()">${IC.der}<span>Avanzar jornada ahora (se simula lo que falte)</span></button>` : ''}` }

/* ---------- hojas ---------- */
function hoja() { const k = V.hoja, c = D.liga, B = (t, body) => `<div class="lhj" onclick="if(event.target===this)MCLigas._hoja(null)"><div class="b" role="dialog" aria-label="${esc(t)}"><h3>${esc(t)}</h3>${body}<button class="s" onclick="MCLigas._hoja(null)">Cerrar</button></div></div>`;
  if (k === 'menu') return B('Opciones', `<button onclick="MCLigas._hoja(null);MCLigas._reintentar()"><b>Actualizar</b></button>${c && V.p !== 'principal' ? `<button onclick="MCLigas._hoja(null);MCLigas._compartir()"><b>Compartir invitación</b><small>Código ${esc(c.codigo)}</small></button>` : ''}<button onclick="MCLigas._hoja(null);MCLigas._ir('historial')"><b>Historial</b></button><button onclick="MCLigas.cerrar()"><b>Volver al inicio</b></button>`);
  if (k === 'logo') return B('Logo de la liga', `<div class="lgal">${Object.keys(GAL).map(g => `<button class="${V.f.logo === 'galeria:' + g ? 'on' : ''}" onclick="MCLigas._logo('galeria:${g}')">${logoSVG(g, 'lgH' + g)}</button>`).join('')}${lgLogo(V.f.liga) ? `<button class="${V.f.logo === 'liga:' + V.f.liga ? 'on' : ''}" onclick="MCLigas._logo('liga:${esc(V.f.liga)}')"><img src="${lgLogo(V.f.liga)}" alt=""></button>` : ''}</div><button onclick="MCLigas._subirLogo()"><b>Subir imagen</b><small>Desde el celular (se achica y se guarda en tu carpeta de Supabase Storage)</small></button>`);
  if (k === 'otras') { const r = V.f.reglas; return B('Otras reglas', `<span class="lsub">Faltas y tarjetas</span>${[['permisivas', 'Permisivas'], ['normal', 'Normales'], ['estrictas', 'Estrictas']].map(([v, l]) => `<button class="${r.faltas === v ? 'on' : ''}" onclick="MCLigas._r('faltas','${v}')"><b>${l}</b></button>`).join('')}
    <p class="lnota"><b>Inactividad:</b> si un jugador no juega a tiempo, su partido se simula con su última alineación (o la automática).<br><b>Requisitos:</b> para mandar tu once hacen falta 11 jugadores de tu plantel; si no, va el once automático.<br><b>Sanciones:</b> las tarjetas las decide el motor del partido según estas reglas de faltas.</p>`) }
  if (k === 'oferta') { const j = c.jugadores.find(x => x.id === V.ofJ) || {}, own = c.miembros.find(m => m.club === j.club), libre = j.club === '__libres__', r = c.reglas || {};
    return B('Ofertar por ' + j.nombre, `<p>${esc(libre ? 'Agente libre' : j.club + (own ? ' (de @' + own.nombre + ')' : ' (IA)'))} · ${j.pos} ${j.grl} · vale ${(+j.valor).toFixed(1)} M${j.clausula ? ' · cláusula ' + (+j.clausula).toFixed(1) + ' M' : ''}</p>
     <label class="lmonto"><span>Monto (M)</span><input id="lMonto" type="number" min="0" step="0.5" value="${libre ? (+j.valor * 0.2).toFixed(1) : (+j.valor).toFixed(1)}"></label>
     ${libre ? `<button class="ok" onclick="MCLigas._ofertar('libre')"><b>Fichar libre</b><small>Prima de fichaje (al menos el 20% de su valor)</small></button>` : `<button class="ok" onclick="MCLigas._ofertar('compra')"><b>Comprar</b><small>${own ? 'Le llega a @' + esc(own.nombre) + ' para aceptar, rechazar o contraofertar' : 'El club decide: acepta, rechaza o te pide más (importancia, contrato, edad, economía)'}</small></button>
     ${r.prestamos !== false ? `<button onclick="MCLigas._ofertar('prestamo')"><b>Pedir a préstamo</b><small>${own ? 'Lo decide @' + esc(own.nombre) : 'Se evalúa sobre el 25 % de su valor'}</small></button>` : ''}
     ${j.clausula && r.clausulas !== false ? `<button onclick="MCLigas._ofertar('clausula')"><b>Pagar la cláusula (${(+j.clausula).toFixed(1)} M)</b><small>Se cierra en el momento</small></button>` : ''}`}`) }
  if (k === 'jornada') { const f = V.jorRes, ps = c.partidos.filter(p => p.fecha === f), tb = tablaDe(c), mc = D.miClub, pos = tb ? tb.rows.findIndex(r => r.name === mc) : -1;
    return B('Jornada ' + (f + 1) + ' terminada', `<div class="lres">${ps.map(p => `<p class="${p.local === mc || p.visitante === mc ? 'yo' : ''}">${badge(p.local, 18)}<b>${esc(corto(p.local))}</b> <b class="sc">${p.gl} - ${p.gv}</b> <b>${esc(corto(p.visitante))}</b>${badge(p.visitante, 18)}</p>`).join('')}</div>
     ${tb ? `<span class="lsub">Tabla${pos >= 0 ? ' · vas ' + (pos + 1) + 'º' : ''}</span>${miniTabla(tb.rows.slice(0, 8), tb.zona)}` : ''}
     <button class="ok" onclick="MCLigas._tab('tabla')"><b>Ver tabla completa</b></button><button onclick="MCLigas._tab('calendario')"><b>Ver todos los resultados</b></button>`) }
  if (k === 'mundo') { const x = (MUNDO || []).find(y => y.clave === V.ofM) || {}, r = c.reglas || {};
    return B('Ofertar por ' + x.nombre, `<p>${badge(x.club, 16)} ${esc(x.club)} · ${esc(x.liga)} (${esc(x.pais)}) · ${x.pos} ${x.grl} · ${x.edad} años · vale ${mon(x.valor)}</p>
     <p class="lnota">El club decide según lo que ofrecés, su importancia en el plantel, el contrato, la edad y su economía: puede aceptar, rechazar o pedirte más.</p>
     <label class="lmonto"><span>Monto (M)</span><input id="lMonto" type="number" min="0" step="0.5" value="${(+x.valor || 0).toFixed(1)}"></label>
     <button class="ok" onclick="MCLigas._ofertarMundo('compra')"><b>Comprar</b><small>Traspaso: viene a tu plantel</small></button>
     ${r.prestamos !== false ? `<button onclick="MCLigas._ofertarMundo('prestamo')"><b>Pedir a préstamo</b><small>Se evalúa sobre el 25 % de su valor</small></button>` : ''}`) }
  if (k === 'contra') { const o = c.ofertas.find(x => x.id === V.ofO) || {};
    return B('Contraofertar', `<p>Ahora: <b>${mon(o.monto)}</b> · ronda ${o.ronda || 1} de 3. ${o.de_usuario === yo() ? 'Proponé cuánto querés pagar.' : 'Proponé cuánto querés cobrar.'}</p>
     <label class="lmonto"><span>Monto (M)</span><input id="lContra" type="number" min="0" step="0.5" value="${(+o.monto * (o.de_usuario === yo() ? 0.92 : 1.12)).toFixed(1)}"></label>
     <button class="ok" onclick="MCLigas._contra()"><b>Mandar contraoferta</b><small>${o.de_club || (!o.para_usuario && o.de_usuario === yo()) ? 'El club de la IA responde en el momento' : 'Le llega al otro participante para que responda'}</small></button>`) }
  if (k === 'vender') { const j = c.jugadores.find(x => x.id === V.venJ) || {}, ofs = V.venOfs || [];
    return B(j.nombre || 'Vender', `<p>${j.pos} ${j.grl} · ${j.edad} años · vale <b>${mon(j.valor)}</b>${j.en_venta != null ? ' · en venta por ' + mon(j.en_venta) : ''}${j.en_prestamo != null ? ' · a préstamo por ' + mon(j.en_prestamo) : ''}</p>
     <label class="lmonto"><span>Precio de venta (M)</span><input id="lVenta" type="number" min="0" step="0.5" value="${(+(j.en_venta != null ? j.en_venta : j.valor * 1.1)).toFixed(1)}"></label>
     <button class="ok" onclick="MCLigas._ponerVenta('venta')"><b>Poner en venta</b><small>Te pueden ofertar los participantes y los clubes de la IA</small></button>
     <label class="lmonto"><span>Precio del préstamo (M)</span><input id="lPrest" type="number" min="0" step="0.5" value="${(+(j.en_prestamo != null ? j.en_prestamo : j.valor * .25)).toFixed(1)}"></label>
     <button onclick="MCLigas._ponerVenta('prestamo')"><b>Ofrecer a préstamo</b><small>Lo cedés: sigue siendo tuyo</small></button>
     ${j.en_venta != null || j.en_prestamo != null ? `<button onclick="MCLigas._buscarCompradores()"><b>Buscar compradores</b><small>Clubes de la IA interesados te hacen una oferta</small></button><button class="rojo" onclick="MCLigas._ponerVenta('sacar')"><b>Sacar del mercado</b></button>` : ''}
     ${ofs.length ? `<span class="lsub">Clubes interesados</span>${ofs.map(o => `<div class="lof"><span>${badge(o.club, 22)}</span><span><b>${esc(o.club)}</b><small>${o.tipo === 'prestamo' ? 'Préstamo' : 'Compra'} · ${mon(o.monto)} · ronda ${o.ronda} de 3</small></span><button class="lbtn sm" onclick="MCLigas._responder(${o.id},true)">Vender</button><button class="lbtn2 sm" onclick="MCLigas._contraHoja(${o.id})"${o.ronda >= 3 ? ' disabled' : ''}>Contraofertar</button><button class="lbtn2 sm rojo" onclick="MCLigas._responder(${o.id},false)">Rechazar</button></div>`).join('')}` : ''}`) }
  if (k === 'datos') return B('Datos generales', `<label class="lfld"><span>Nombre</span><input id="gNom" maxlength="60" value="${esc(c.nombre)}"></label><label class="lfld"><span>Descripción</span><textarea id="gDesc" maxlength="200">${esc(c.descripcion || '')}</textarea></label>
   <label class="lfld"><span>Temporada</span><span class="lsel"><select id="gTemp">${[2025, 2026, 2027, 2028].map(t => `<option value="${t}"${t === c.temporada ? ' selected' : ''}>${t}/${t + 1}</option>`).join('')}</select>${IC.abajo}</span></label>
   <div class="lpriv sm">${[[false, 'Privada'], [true, 'Pública']].map(([v, l]) => `<button class="${!!c.publica === v ? 'on' : ''}" onclick="MCLigas._editar({publica:${v}})"><b>${l}</b></button>`).join('')}</div>
   <button class="ok" onclick="MCLigas._editar({nombre:document.getElementById('gNom').value,descripcion:document.getElementById('gDesc').value,temporada:+document.getElementById('gTemp').value},true)"><b>Guardar</b></button>`);
  if (k === 'formato') return c.estado !== 'abierta' ? B('Formato', '<p>La liga ya empezó: el formato no se puede cambiar.</p>') : B('Formato', `${[['liga2', 'Liga ida y vuelta', { tipo: 'liga', ruedas: 2 }], ['liga1', 'Liga solo ida', { tipo: 'liga', ruedas: 1 }], ['copa', 'Copa (eliminación directa)', { tipo: 'ko', ko: { partidos: 1, final: 1, alargue: true, penales: true, neutralFinal: true, sorteo: true } }]].map(([k2, l, d]) => `<button class="${JSON.stringify(c.formato).includes('"tipo":"' + d.tipo + '"') && (!d.ruedas || c.formato.ruedas === d.ruedas) ? 'on' : ''}" onclick='MCLigas._editar({formato:${JSON.stringify(Object.assign({ desempate: ['pts', 'dg', 'gf', 'dir', 'sorteo'] }, d))},tipo:"${d.tipo === 'liga' ? 'liga' : 'torneo'}"})'><b>${l}</b></button>`).join('')}`);
  if (k === 'reglas') { const r = c.reglas || {}; return B('Reglas', `${['fijo', 'anfitrion', 'votacion'].map(h => `<button class="${r.horario === h ? 'on' : ''}" onclick="MCLigas._editar({reglas:{horario:'${h}'}})"><b>${HOR_LBL[h]}</b></button>`).join('')}
    ${r.horario === 'fijo' ? `<label class="lfld"><span>Hora (UTC) · ${equivalencias(r.hora || 0)}</span><span class="lsel"><select onchange="MCLigas._editar({reglas:{hora:+this.value}})">${Array.from({ length: 24 }, (_, h) => `<option value="${h}"${h === r.hora ? ' selected' : ''}>${String(h).padStart(2, '0')}:00</option>`).join('')}</select>${IC.abajo}</span></label>
    <div class="l4s">${[12, 24, 48, 72].map(h => `<button class="${r.frecuencia === h ? 'on' : ''}" onclick="MCLigas._editar({reglas:{frecuencia:${h}}})">Cada ${h} h</button>`).join('')}</div>` : ''}
    <label class="lfld"><span>Ventana de fichajes</span><span class="lsel"><select onchange="MCLigas._editar({reglas:{ventana:this.value}})">${Object.entries(VENT_LBL).map(([v, l]) => `<option value="${v}"${r.ventana === v ? ' selected' : ''}>${l}</option>`).join('')}</select>${IC.abajo}</span></label>
    ${[['clausulas', 'Cláusulas'], ['compras', 'Compras entre participantes'], ['prestamos', 'Préstamos'], ['libres', 'Agentes libres']].map(([k2, l]) => `<div class="lrow">${IC.check}<span><b>${l}</b></span><button class="lsw${r[k2] !== false ? ' on' : ''}" role="switch" aria-checked="${r[k2] !== false}" aria-label="${l}" onclick="MCLigas._editar({reglas:{${k2}:${r[k2] === false}}})"><i></i></button></div>`).join('')}`) }
  if (k === 'admin') { const otros = c.miembros.filter(m => m.usuario !== yo());
    return B('Ajustes administrativos', `<span class="lsub">Expulsar participante</span>${otros.map(m => `<button class="rojo" onclick="MCLigas._expulsar('${m.usuario}')"><b>Expulsar a @${esc(m.nombre)}</b><small>${esc(m.club || 'sin club')} pasa a la IA</small></button>`).join('') || '<p class="lnota">No hay otros participantes.</p>'}
    <span class="lsub">Pasar la administración</span>${otros.map(m => `<button onclick="MCLigas._pasarAdmin('${m.usuario}')"><b>Darle la administración a @${esc(m.nombre)}</b></button>`).join('') || '<p class="lnota">—</p>'}
    <span class="lsub">Liga</span><button onclick="MCLigas._pausar(${!c.pausada})"><b>${c.pausada ? 'Reanudar la liga' : 'Pausar la liga'}</b><small>${c.pausada ? 'Vuelven a correr los plazos' : 'No se juegan partidos ni se cierran jornadas'}</small></button>
    <button class="rojo" onclick="MCLigas._hoja('borrar')"><b>Borrar la liga</b><small>Se borra todo y no se puede deshacer</small></button>`) }
  if (k === 'borrar') return B('¿Borrar la liga?', `<p>Se borran la liga, sus partidos, el mercado y la actividad. Escribí <b>BORRAR</b> para confirmar.</p><input id="lBor" autocomplete="off" placeholder="BORRAR"><button class="rojo" onclick="MCLigas._borrar()"><b>Borrar la liga</b></button>`);
  if (k === 'partido') { const p = V.partido; if (!p) return ''; const ev = (p.eventos || []).filter(e => e.t === 'gol' || e.t === 'roja');
    return B(`${p.local} ${p.gl} - ${p.gv} ${p.visitante}`, `<div class="lres">${ev.map(e => `<p>${e.t === 'gol' ? IC.pelota : '<i class="lroja"></i>'}<b>${esc(e.mt || e.m)}'</b> ${esc(e.j || '')} <small>(${esc(e.s === 'o' ? p.local : p.visitante)})</small></p>`).join('') || '<p class="lnota">Sin goles.</p>'}</div>
     <p class="lnota">${(p.stats || {}).motor === 'v3' ? 'Jugado con el motor v3' : 'Simulado con el motor v2'} · semilla publicada: cualquiera puede volver a simularlo y comprobarlo.</p>
     ${(p.equipos || {}).motor === 'v3' ? `<button class="ok" onclick="MCLigas._repetir()"><b>Ver el partido</b><small>En la pantalla del partido: completo, mejores jugadas o simulado</small></button>` : ''}`) }
  return '' }

/* ---------- acciones ---------- */
const recargar = async () => { if (V.id) await cargarLiga(V.id); render() };
const vozRPC = async (t, fn, args, ok) => { try { const r = await ocupado(t, () => N().rpc(fn, args)); if (ok) toast(ok); await recargar(); return r } catch (e) { fallo(e) } };
const avisoOferta = r => { if (!r) return; toast(r.estado === 'aceptada' ? '✅ Trato cerrado' + (r.monto ? ' por ' + mon(r.monto) : '') : r.estado === 'contraoferta' ? '↔ Te piden ' + mon(r.monto) + ': respondé en Mis ofertas' : r.estado === 'pendiente' ? 'Oferta enviada: la decide el otro participante' : '✕ Rechazada: ' + (r.motivo || '')) };
window.MCLigas = {
  abrir, cerrar, _verPartidoV3: p => mostrarV3(p, { modo: 'completo' }), _mundo: () => MUNDO, _estado: () => V, _datos: () => D, _rt: () => RT ? { unido: RT.unido, eventos: RT.eventos, cerrado: !!RT.cerrado, error: RT.error } : null, _descDe: () => descDe(V.f),
  _atras: atras, _ir: p => ir(p), _reintentar: () => { V.err = ''; cargar() }, _hoja(k) { V.hoja = k; render() },
  _v(k, v, r) { V[k] = v; if (r === 1) render(); else if (r === 2) { render(); const i = document.querySelector('#mcLig .lbus input'); if (i) { i.focus(); i.setSelectionRange(v.length, v.length) } } },
  _crear() { nuevoForm(); ir('crear') },
  async _buscar() { V.codigo = ((document.getElementById('lCod') || {}).value || V.codigo || '').toUpperCase(); try { await ocupado('Buscando…', () => buscarCodigo(V.codigo)) } catch (e) { fallo(e) } },
  async _publica(cod) { V.codigo = cod; V.clubUnirse = ''; try { await ocupado('Buscando…', () => buscarCodigo(cod)); const el = host(); if (el) el.scrollTop = 0 } catch (e) { fallo(e) } },
  async _unirse() { const v = D.ver; if (!v) return; try { const r = await ocupado('Uniéndote…', () => N().rpc('unirse_liga', { p_codigo: v.codigo || V.codigo, p_club: V.clubUnirse || null })); toast(r.ya ? 'Ya estabas en esta liga' : '✅ Te uniste a ' + v.nombre); V.pila = [{ p: 'principal' }]; V.p = 'liga'; V.id = r.id; V.tab = 'resumen'; D = {}; render(); cargar() } catch (e) { fallo(e) } },
  _abrirLiga(id) { ir('liga', { id, tab: 'resumen', pi: null, cj: null }) },
  _tab(t) { V.tab = t; V.solo = false; V.hoja = null; V.mantener = false; render(); const el = host(); if (el) el.scrollTop = 0; if (t === 'plantilla' && !NU) nucleo().then(render) },
  _irTab(t) { V.hoja = null; V.pila.push({ p: V.p, id: V.id, solo: V.solo }); V.p = 'liga'; V.tab = t; V.solo = t !== 'resumen'; V.mantener = false; render(); cargar() },
  _tabDesdePrevia(t) { V.p = 'liga'; V.tab = t; render() },
  _pi(d) { const n = proximos(D.liga).length || 1; V.pi = ((V.pi || 0) + d + n) % n; render() }, _gi(d) { const tb = tablaDe(D.liga); if (!tb) return; V.gi = ((V.gi || 0) + d + tb.grupos) % tb.grupos; render() },
  _cj(i) { V.cj = i; render() }, _mt(t) { V.mt = t; V.hoja = null; render() }, _et(t) { V.et = t; V.hoja = null; render() },
  /* asistente */
  _paso(k) { if (k > V.paso) for (let i = V.paso; i < k; i++) { const e = validarPaso(i); if (e) { V.errPaso = e; render(); return } } V.errPaso = ''; V.paso = Math.max(1, Math.min(5, k)); V.mantener = false; render(); const el = host(); if (el) el.scrollTop = 0 },
  _f(k, v, quiet) { V.f[k] = v; V.errPaso = ''; if (k === 'formato' && v === 'copa') V.f.ruedas = 1; if (!quiet || quiet === 1) render() },
  _r(k, v) { V.f.reglas[k] = v; if (k === 'horario' && !V.f.calendario && v !== 'anfitrion') { V.f.reglas.horario = 'anfitrion'; toast('Sin calendario automático el horario lo define el anfitrión') } render() },
  _ventana() { V.f.ventanaOn = !V.f.ventanaOn; V.f.reglas.ventana = V.f.ventanaOn ? 'calendario' : 'cerrada'; render() },
  _calendario() { V.f.calendario = !V.f.calendario; if (!V.f.calendario) V.f.reglas.horario = 'anfitrion'; else if (V.f.reglas.horario === 'anfitrion') V.f.reglas.horario = 'fijo'; render() },
  _liga(k) { const f = V.f; f.liga = k; f.q = ''; f.n = Math.max(2, Math.min(40, (CL()[k] || []).length || 2)); f.equipos = f.equipos.filter(c => (CL()[k] || []).includes(c)); if (!f.equipos.includes(f.club)) f.club = ''; if (!f.logo || f.logo.startsWith('liga:')) f.logo = lgLogo(k) ? 'liga:' + k : ''; render() },
  _n(n) { const f = V.f; f.n = n; if (f.equipos.length > n) f.equipos = f.equipos.slice(0, n); if (!f.equipos.includes(f.club)) f.club = ''; render() },
  _q(v) { V.f.q = v; render(); const i = document.querySelector('#mcLig .lbus input'); if (i) { i.focus(); i.setSelectionRange(v.length, v.length) } },
  _eq(c, si) { const f = V.f; if (si) { if (f.equipos.length >= f.n) { toast(`Ya elegiste ${f.n} equipos: subí la cantidad o sacá uno`); return } if (!f.equipos.includes(c)) f.equipos.push(c) } else { f.equipos = f.equipos.filter(x => x !== c); if (f.club === c) f.club = '' } V.errPaso = ''; render() },
  _todos(si) { const f = V.f; if (si) (CL()[f.liga] || []).forEach(c => { if (f.equipos.length < f.n && !f.equipos.includes(c)) f.equipos.push(c) }); else { f.equipos = []; f.club = '' } render() },
  _aleatorios() { const f = V.f, pool = (CL()[f.liga] || []).slice().sort(() => Math.random() - .5); f.equipos = pool.slice(0, f.n); if (!f.equipos.includes(f.club)) f.club = ''; render() },
  _auto() { const f = V.f; f.auto = !f.auto; f.elegir = !f.auto; if (f.auto) f.club = ''; render() },
  _logo(l) { V.f.logo = l; V.f.logoArchivo = null; V.hoja = null; render() },
  _subirLogo() { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.style.display = 'none'; inp.id = 'lLogoArch';
    inp.onchange = () => { const fl = inp.files && inp.files[0]; inp.remove(); if (!fl) return; const rd = new FileReader(); rd.onload = () => { const im = new Image(); im.onload = () => { const s = 192, cv = document.createElement('canvas'); cv.width = cv.height = s; const x = cv.getContext('2d'); const k = Math.max(s / im.width, s / im.height); x.drawImage(im, (s - im.width * k) / 2, (s - im.height * k) / 2, im.width * k, im.height * k);
      cv.toBlob(b => { if (!b) return toast('No se pudo leer la imagen'); V.f.logoArchivo = { blob: b, tipo: b.type || 'image/png', url: URL.createObjectURL(b) }; V.hoja = null; render() }, 'image/webp', .86) }; im.onerror = () => toast('No se pudo leer esa imagen'); im.src = rd.result }; rd.readAsDataURL(fl) };
    document.body.appendChild(inp); inp.click() },
  async _confirmar() { const f = V.f; for (let k = 1; k <= 3; k++) { const e = validarPaso(k); if (e) { V.errPaso = e; V.paso = k; render(); return } }
    try { const r = await ocupado('Creando la liga…', async () => {
      if (!(await N().miPerfil())) throw new Error('Primero elegí tu nombre de usuario (Mi cuenta → Perfil).');
      /* planteles del juego (base, sin tu carrera) y agentes libres de clubes que no juegan la liga */
      const base = {}; let cc = null; const hay = typeof career !== 'undefined';
      try { if (hay) { cc = career; career = null } window.__mcNoCareer = true; f.equipos.forEach(e => { base[e] = (window.rosterFor ? rosterFor(e) : []).map(x => x.slice()) }) } finally { window.__mcNoCareer = false; if (hay) career = cc }
      const pl = []; const fila = (club, x) => ({ club, nombre: String(x[0]).slice(0, 60), pos: x[1], grl: Math.max(30, Math.min(99, Math.round(+x[2] || 60))), edad: Math.max(14, Math.min(50, Math.round(+x[3] || 26))), valor: Math.max(0, Math.min(250, +(+x[5] || 0.5).toFixed(2))) });
      for (const club of f.equipos) { const rows = (base[club] || []).filter(x => ['POR', 'DEF', 'MED', 'DEL'].includes(x[1])).slice(0, 30); if (rows.length < 14) throw new Error(`${club} tiene pocos jugadores en el juego (${rows.length}); elegí otro club.`); rows.forEach(x => pl.push(fila(club, x))) }
      if (f.reglas.libres) { const otros = []; ORD().forEach(k => (CL()[k] || []).forEach(c => { if (!f.equipos.includes(c) && otros.length < 12) otros.push(c) }));
        try { if (hay) { cc = career; career = null } window.__mcNoCareer = true; otros.forEach(c => (window.rosterFor ? rosterFor(c) : []).filter(x => ['POR', 'DEF', 'MED', 'DEL'].includes(x[1])).slice(8, 11).forEach(x => pl.push(fila('__libres__', x)))) } finally { window.__mcNoCareer = false; if (hay) career = cc } }
      let logo = f.logo || (lgLogo(f.liga) ? 'liga:' + f.liga : 'galeria:copa');
      if (f.logoArchivo) { const s = N().sesion(), C = N().config, nom = 'logo-' + Date.now().toString(36) + '.webp', ruta = s.user.id + '/' + nom;
        const res = await fetch(C.url + '/storage/v1/object/logos/' + ruta, { method: 'POST', headers: { apikey: C.clave, Authorization: 'Bearer ' + s.access_token, 'Content-Type': f.logoArchivo.tipo, 'x-upsert': 'true' }, body: f.logoArchivo.blob });
        if (!res.ok) throw new Error('No se pudo subir el logo (' + res.status + ')'); logo = 'logos/' + ruta }
      const pres = f.reglas.presupuesto === 'igual' ? 50 : presupuestoDe(f);
      return N().rpc('crear_liga', { p: { nombre: f.nombre.trim(), descripcion: f.descripcion, temporada: f.temporada, logo, publica: f.publica, liga_base: f.liga, tipo: f.formato === 'liga' && f.sistema === 'todos' ? 'liga' : 'torneo',
        formato: descDe(f), equipos: f.equipos, club: f.elegir ? f.club : null, elegir_equipo: f.elegir, presupuesto: pres, version: version(), planteles: pl,
        reglas: Object.assign({}, f.reglas, { temporadas: f.temporadas, calendario: f.calendario }) } }) });
      V.pila = [{ p: 'principal' }]; V.p = 'creada'; V.id = r.id; D = {}; render(); cargar() } catch (e) { V.errPaso = e.message; render() } },
  _copiar() { const c = D.liga; if (!c) return; try { navigator.clipboard.writeText(c.codigo).then(() => toast('Código copiado: ' + c.codigo), () => toast('Código: ' + c.codigo)) } catch (e) { toast('Código: ' + c.codigo) } },
  async _compartir() { const c = D.liga; if (!c) return; const url = location.origin + location.pathname + '?unirse=' + c.codigo, txt = `¡Sumate a mi liga "${c.nombre}" en MODO CARRERA! Código: ${c.codigo}`;
    V.compartido = { url, txt }; if (navigator.share) { try { await navigator.share({ title: c.nombre, text: txt, url }); return } catch (e) { if (e && e.name === 'AbortError') return } }
    try { await navigator.clipboard.writeText(txt + ' ' + url); toast('Invitación copiada: pegala donde quieras') } catch (e) { toast(url) } },
  /* liga */
  async _iniciar() { try { const r = await ocupado('Empezando la liga…', () => N().fn('liga-online', { accion: 'iniciar', competencia: V.id })); if (r && r.error) throw new Error(r.error); toast('⚽ Empezó la liga'); V.p = 'liga'; V.tab = 'resumen'; await recargar() } catch (e) { fallo(e) } },
  async _avanzar() { try { const r = await ocupado('Cerrando la jornada…', () => N().fn('liga-online', { accion: 'avanzar', competencia: V.id, forzar: true })); if (r && r.error) throw new Error(r.error); toast(r.avanzo ? 'Se jugó la jornada' : (r.motivo || 'No se pudo avanzar')); V.p = 'liga'; V.tab = 'resumen'; await recargar() } catch (e) { fallo(e) } },
  async _votar() { try { const r = await ocupado('Votando…', () => N().rpc('votar_avance', { p_comp: V.id })); toast(`Votaste (${r.votos}/${r.total})`); if (r.votos * 2 > r.total) { const a = await N().fn('liga-online', { accion: 'avanzar', competencia: V.id, forzar: true }); if (a && a.avanzo) toast('Hubo mayoría: se jugó la jornada') } await recargar() } catch (e) { fallo(e) } },
  async _elegir() { if (!V.clubElegido) return toast('Elegí un club'); try { await ocupado('Guardando…', () => N().rpc('elegir_club', { p_comp: V.id, p_club: V.clubElegido })); toast('Tu club: ' + V.clubElegido); V.p = 'liga'; V.tab = 'resumen'; V.pila = V.pila.filter(x => x.p !== 'elegir'); await recargar() } catch (e) { fallo(e) } },
  _selJ(id) { const c = D.liga, a = alinDe(c); if (V.selJ == null) { V.selJ = id; render(); return } if (V.selJ === id) { V.selJ = null; render(); return }
    const i = a.once.indexOf(V.selJ), j = a.once.indexOf(id);
    if (i >= 0 && j >= 0) { [a.once[i], a.once[j]] = [a.once[j], a.once[i]] } else if (i >= 0 || j >= 0) { const tit = i >= 0 ? i : j, sup = i >= 0 ? id : V.selJ; a.banco = (a.banco || []).filter(x => x !== sup); a.banco.unshift(a.once[tit]); a.once[tit] = sup }
    V.selJ = null; LS.setItem(KAL(c.id), JSON.stringify(a)); render() },
  _alin(k, v) { const c = D.liga, a = alinDe(c); a.tactica[k === 'formacion' ? 'formacion' : 'estilo'] = v; LS.setItem(KAL(c.id), JSON.stringify(a)); render() },
  _modo(m) { V.ver.modo = m; render() }, _min(n) { V.ver.min = n; render() },
  async _jugar() { const c = D.liga, a = alinDe(c), v = V.ver || {}; try { LS.setItem('mc_ver_partido', JSON.stringify(v)) } catch (e) { }
    try { const r = await ocupado('Mandando tu alineación al servidor…', () => N().fn('liga-online', { accion: 'jugar', competencia: c.id, alineacion: { once: a.once, banco: a.banco, tactica: a.tactica } }));
      if (r && r.error) throw new Error(r.error);
      if (r.estado === 'esperando') { toast('Alineación enviada: se juega cuando tu rival mande la suya (o al vencer el plazo)'); V.p = 'liga'; V.tab = 'resumen'; await recargar(); return }
      if (r.estado !== 'jugado' || !r.partido) { toast(r.motivo || 'Sin partido'); V.p = 'liga'; await recargar(); return }
      V.p = 'liga'; V.tab = 'resumen'; await recargar();
      if (!(r.partido.equipos || {}).motor) { V.partido = r.partido; V.hoja = 'partido'; render(); return }
      await mostrarV3(r.partido, v) } catch (e) { fallo(e) } },
  _verPartido(f, h, a) { const p = D.liga.partidos.find(x => x.fecha === f && x.local === h && x.visitante === a); if (!p) return; V.partido = p; V.hoja = 'partido'; render() },
  async _repetir() { const p = V.partido; V.hoja = null; render(); await mostrarV3(p, { modo: 'mejores' }) },
  _ofertarHoja(id) { if (!D.liga.mercado_abierto) return toast('La ventana de fichajes está cerrada'); V.ofJ = id; V.hoja = 'oferta'; render() },
  async _ofertar(tipo) { const m = +((document.getElementById('lMonto') || {}).value || 0), j = D.liga.jugadores.find(x => x.id === V.ofJ) || {};
    const monto = tipo === 'clausula' ? +j.clausula : m; V.hoja = null;
    const r = await vozRPC('Ofertando…', 'ofertar', { p_comp: V.id, p_jugador: V.ofJ, p_monto: monto, p_tipo: tipo });
    avisoOferta(r) },
  _limpiar() { ['mq', 'mpos', 'mmax', 'mgrl', 'medad', 'mpais', 'mliga'].forEach(k => { V[k] = '' }); render() },
  _fuente(k) { V.mfu = k; render(); if (k === 'mundo' && !MUNDO) mundo().then(render) },
  _mundoHoja(cl) { if (!D.liga.mercado_abierto) return toast('La ventana de fichajes está cerrada'); V.ofM = cl; V.hoja = 'mundo'; render() },
  async _ofertarMundo(tipo) { const m = +((document.getElementById('lMonto') || {}).value || 0); V.hoja = null;
    const r = await vozRPC('Ofertando…', 'fichar_mundo', { p_comp: V.id, p_clave: V.ofM, p_monto: m, p_tipo: tipo }); avisoOferta(r) },
  _contraHoja(id) { V.ofO = id; V.hoja = 'contra'; render() },
  async _contra() { const m = +((document.getElementById('lContra') || {}).value || 0), vol = V.venJ && (V.venOfs || []).some(o => o.id === V.ofO); V.hoja = null;
    const r = await vozRPC('Mandando la contraoferta…', 'contraofertar', { p_oferta: V.ofO, p_monto: m }); avisoOferta(r); if (vol) { V.venOfs = (D.liga.ofertas || []).filter(o => o.jugador === V.venJ && o.de_club && o.estado === 'pendiente'); V.hoja = 'vender'; render() } },
  _venderHoja(id) { V.venJ = id; V.venOfs = (D.liga.ofertas || []).filter(o => o.jugador === id && o.de_club && o.estado === 'pendiente'); V.hoja = 'vender'; render() },
  async _ponerVenta(que) { const v = +((document.getElementById('lVenta') || {}).value || 0), pr = +((document.getElementById('lPrest') || {}).value || 0), j = D.liga.jugadores.find(x => x.id === V.venJ) || {};
    const args = que === 'sacar' ? { p_jugador: V.venJ, p_venta: null, p_prestamo: null } : que === 'venta' ? { p_jugador: V.venJ, p_venta: v, p_prestamo: j.en_prestamo != null ? +j.en_prestamo : null } : { p_jugador: V.venJ, p_venta: j.en_venta != null ? +j.en_venta : null, p_prestamo: pr };
    await vozRPC('Guardando…', 'poner_en_venta', args, que === 'sacar' ? 'Lo sacaste del mercado' : que === 'venta' ? 'En venta por ' + mon(v) : 'A préstamo por ' + mon(pr)); V.hoja = 'vender'; render() },
  async _buscarCompradores() { const r = await vozRPC('Buscando clubes interesados…', 'pedir_ofertas', { p_jugador: V.venJ }); if (r) { V.venOfs = r; V.hoja = 'vender'; render(); toast(r.length ? r.length + ' club' + (r.length > 1 ? 'es' : '') + ' ofertaron' : 'Nadie ofertó') } },
  async _responder(id, si) { const enVenta = V.hoja === 'vender'; const r = await vozRPC(si ? 'Aceptando…' : 'Rechazando…', 'responder_oferta', { p_oferta: id, p_acepta: si }, si ? '✅ Trato cerrado' : 'Rechazaste la oferta'); if (enVenta) { V.venOfs = (D.liga.ofertas || []).filter(o => o.jugador === V.venJ && o.de_club && o.estado === 'pendiente'); V.hoja = (D.liga.jugadores.find(x => x.id === V.venJ) || {}).club === D.miClub ? 'vender' : null; render() } return r },
  _cancelar: id => vozRPC('Cancelando…', 'cancelar_oferta', { p_oferta: id }, 'Oferta cancelada'),
  async _editar(p, cerrar) { if (cerrar) V.hoja = null; await vozRPC('Guardando…', 'editar_liga', { p_comp: V.id, p }, 'Guardado'); },
  async _expulsar(u) { if (!confirm('¿Expulsar a este participante? Su club pasa a la IA.')) return; V.hoja = null; await vozRPC('Expulsando…', 'expulsar', { p_comp: V.id, p_usuario: u }, 'Participante expulsado') },
  async _pasarAdmin(u) { if (!confirm('¿Pasar la administración? Dejás de ser el administrador.')) return; V.hoja = null; await vozRPC('Guardando…', 'pasar_admin', { p_comp: V.id, p_usuario: u }, 'Pasaste la administración'); V.p = 'liga'; render() },
  async _pausar(si) { V.hoja = null; await vozRPC('Guardando…', 'pausar_liga', { p_comp: V.id, p_pausa: si }, si ? 'Liga pausada' : 'Liga reanudada') },
  async _borrar() { if (((document.getElementById('lBor') || {}).value || '').trim().toUpperCase() !== 'BORRAR') return toast('Escribí BORRAR para confirmar'); V.hoja = null;
    try { await ocupado('Borrando…', () => N().rpc('borrar_liga', { p_comp: V.id })); toast('Liga borrada'); pararRT(); V.pila = []; V.p = 'principal'; V.id = null; D = {}; render(); cargar() } catch (e) { fallo(e) } }
};
/* 12.19 · el partido del usuario se juega en la MISMA pantalla del partido del modo carrera (js/partido2d/partido-aparte.js:
   cancha 2D, cámaras, velocidades y el menú Partido completo / Mejores jugadas / Simular). Se juega en vivo con los equipos,
   la semilla y la matemática determinista del servidor: es exactamente el partido que jugó el servidor. */
async function mostrarV3(p, v) {
  const ver = () => { V.partido = p; V.hoja = 'partido'; render() };
  if (!window.MCPartido || !p.equipos || !p.equipos.local || !p.semilla) { ver(); return }
  const mc = D.miClub, propio = mc === p.visitante ? 'visitante' : 'local', c = D.liga || {};
  const ok = MCPartido.jugar({ local: p.local, visitante: p.visitante, propio, plantel: { local: p.equipos.local.players, visitante: p.equipos.visitante.players },
    tactica: { local: p.equipos.local.tac, visitante: p.equipos.visitante.tac }, neutral: !!p.neutral,
    forzar: { semilla: p.semilla, equipos: { local: p.equipos.local, visitante: p.equipos.visitante }, neutral: !!p.neutral },
    titulo: c.nombre || 'Liga online', competicion: c.nombre || 'Liga online', volver: 'Volver a la liga',
    alTerminar: res => { V.verificado = !!(res && res.gl === p.gl && res.gv === p.gv); V.ultimoVivo = res ? { gl: res.gl, gv: res.gv, minuto: res.minuto } : null;
      if (res && !V.verificado) toast('El partido en tu juego no coincidió con el del servidor: vale el del servidor'); ver() } });
  if (!ok) { ver(); return }
  setTimeout(() => { try { if (v && v.modo && window.mcVerPartido) mcVerPartido() } catch (e) { } }, 150);
}
/* link de invitación: ?unirse=CODIGO abre "Unirse" con el código cargado (pide sesión si hace falta) */
const alCargar = f => document.readyState === 'complete' ? setTimeout(f, 0) : window.addEventListener('load', f);   // 12.19: este archivo se carga cuando se usa (puede llegar después del load)
alCargar(() => { try { const u = new URL(location.href), cod = u.searchParams.get('unirse'); if (!cod) return; u.searchParams.delete('unirse'); history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
  setTimeout(() => abrir('unirse', { codigo: cod.toUpperCase().slice(0, 7) }), 1200) } catch (e) { } });
})();
