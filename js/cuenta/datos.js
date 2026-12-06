/* ===== MODO CARRERA 12.17 · ESTADÍSTICAS Y LOGROS (datos reales, sin internet) =====
   Todo sale de lo que el juego guarda en este dispositivo:
   - carreras (mc_index_v7 + mc_career_v7_<id>): partidos (career.history: resultado y goles de cada partido),
     temporadas terminadas con sus campeones (career.world.hist: liga, copas nacionales, copas internacionales),
     fichajes (career.transferHistory) y plantel;
   - torneos personalizados (mc_torneos_v1): campeón y "tu equipo", partidos jugados con ▶ (motor v3);
   - online (si hay cuenta): lo que devuelve el servidor (mis_estadisticas_online) y el uso de la nube y amigos.
   No se inventa nada: si no hay datos, todo da 0.
   Logros: cada uno tiene una condición sobre esos datos. Se revisan al guardar, al terminar partidos y al abrir la
   cuenta; los nuevos se guardan con su fecha (mc_logros_v1), avisan con un cartelito y, con sesión, se suben a la
   cuenta (tabla logros, RLS: cada uno ve solo los suyos). */
(function () {
'use strict';
const LS = window.localStorage, KL = 'mc_logros_v1', KO = 'mc_cuenta_online_v1', KX = 'mc_logros_extra_v1';
const J = (k, d) => { try { const v = JSON.parse(LS.getItem(k)); return v == null ? d : v } catch (e) { return d } };
const W = (k, v) => { try { LS.setItem(k, JSON.stringify(v)); return true } catch (e) { return false } };

/* ---------- carreras guardadas ---------- */
function carreras() {
  const idx = J('mc_index_v7', []), out = [];
  (Array.isArray(idx) ? idx : []).forEach(m => {
    let c = null;
    try { if (typeof career !== 'undefined' && career && career.id === m.id) c = career; else c = JSON.parse(LS.getItem('mc_career_v7_' + m.id)) } catch (e) { c = null }
    if (c && c.club) out.push(c);
  });
  /* la carrera abierta aunque todavía no esté en el índice */
  try { if (typeof career !== 'undefined' && career && career.club && !out.includes(career) && !out.some(x => x.id && x.id === career.id)) out.push(career) } catch (e) { }
  return out;
}
const creadaEn = c => { const s = String(c.id || ''); if (!/^c[0-9a-z]+$/.test(s) || s.length < 6) return null; const t = parseInt(s.slice(1, -4), 36); return t > 1.5e12 && t < 4e12 ? t : null };
const nombres = s => String(s || '').split(' · ').map(x => x.replace(/^[^:]*:\s*/, '').trim());
/* resumen de una carrera */
function deCarrera(c) {
  const H = (c.history || []).filter(h => h && (h.result === 'W' || h.result === 'D' || h.result === 'L'));
  const r = { club: c.club, pj: H.length, w: 0, d: 0, l: 0, gf: 0, gc: 0, ligas: 0, copas: 0, intl: 0, temporadas: 0, podios: 0, ascensos: 0, mayor: null, racha: 0, invicto: 0, mejor: null, porTemp: [], fichajes: 0, estrella: null };
  let ra = 0, inv = 0; const temp = new Map();
  H.forEach(h => {
    const gf = +h.h || 0, gc = +h.a || 0; r.gf += gf; r.gc += gc;
    if (h.result === 'W') { r.w++; ra++; inv++; if (!r.mayor || gf - gc > r.mayor.d || (gf - gc === r.mayor.d && gf > r.mayor.gf)) r.mayor = { d: gf - gc, gf, gc, rival: h.opp || '', temporada: h.season } }
    else if (h.result === 'D') { r.d++; ra = 0; inv++ } else { r.l++; ra = 0; inv = 0 }
    r.racha = Math.max(r.racha, ra); r.invicto = Math.max(r.invicto, inv);
    const k = h.season == null ? 0 : h.season; const t = temp.get(k) || { temporada: k, pj: 0, pts: 0 }; t.pj++; t.pts += h.result === 'W' ? 3 : h.result === 'D' ? 1 : 0; temp.set(k, t);
  });
  r.porTemp = [...temp.values()].sort((a, b) => a.temporada - b.temporada).map(t => Object.assign(t, { ef: t.pj ? Math.round(100 * t.pts / (3 * t.pj)) : 0 }));
  r.porTemp.forEach(t => { if (!r.mejor || t.pts > r.mejor.pts) r.mejor = { pts: t.pts, temporada: t.temporada } });
  const hist = ((c.world && c.world.hist) || []).slice().sort((a, b) => a.season - b.season);
  r.temporadas = hist.length;
  hist.forEach((e, i) => {
    const club = e.club || c.club;
    if (nombres(e.league).includes(club)) r.ligas++;
    Object.values(e.cups || {}).forEach(x => { if (x === club) r.copas++ });
    Object.values(e.cont || {}).forEach(x => { if (x === club) r.intl++ });
    if (e.pos && e.pos <= 3) r.podios++;
    /* ascenso: la temporada siguiente el mismo club juega en una división de nivel más alto */
    const sig = hist[i + 1]; try { if (sig && sig.club === club && sig.country !== e.country && window.MC_DIVR && MC_DIVR.nivel(sig.country) < MC_DIVR.nivel(e.country)) r.ascensos++ } catch (x) { }
  });
  const ent = (c.transferHistory || []).filter(x => /^ENTRADA/.test(x.detail || '')); r.fichajes = ent.length;
  const n = new Set(ent.map(x => x.name)); const st = (c.players || []).filter(p => n.has(p.name) && (+p.rating || 0) >= 85).sort((a, b) => b.rating - a.rating)[0];
  if (st) r.estrella = { nombre: st.name, grl: st.rating };
  return r;
}
/* ---------- torneos personalizados ---------- */
function torneos() {
  const L = (J('mc_torneos_v1', { lista: [] }).lista || []);
  return { creados: L.length, ganados: L.filter(t => t.club && t.estado && t.estado.campeon === t.club).length, terminados: L.filter(t => t.estado && t.estado.campeon).length,
    v3: L.reduce((s, t) => s + Object.values(t.det || {}).filter(d => d && d.m === 'v3').length + Object.values(t.pre || {}).filter(d => d && d.m === 'v3').length, 0) };
}
/* ---------- online (lo último que dijo el servidor; sin cuenta, todo 0) ---------- */
const online = () => Object.assign({ partidas: 0, victorias: 0, empates: 0, derrotas: 0, goles: 0, titulos: 0, amigos: 0, competencias: 0 }, J(KO, {}));
function guardarOnline(o) { if (o && typeof o === 'object') W(KO, Object.assign({}, o, { _fecha: Date.now() })) }
/* marcas de uso (cuenta creada, subió a la nube): las pone js/cuenta/cuenta.js */
const extra = () => J(KX, {});
function marcar(k) { const x = extra(); if (!x[k]) { x[k] = Date.now(); W(KX, x); revisar() } }

/* ---------- totales ---------- */
function estadisticas() {
  const C = carreras(), R = C.map(deCarrera), T = torneos(), O = online();
  const s = (k) => R.reduce((a, r) => a + (r[k] || 0), 0);
  const car = { carreras: C.length, pj: s('pj'), w: s('w'), d: s('d'), l: s('l'), gf: s('gf'), gc: s('gc'), temporadas: s('temporadas'), ligas: s('ligas'), copas: s('copas'), intl: s('intl'), ascensos: s('ascensos'), podios: s('podios'), fichajes: s('fichajes'),
    racha: Math.max(0, ...R.map(r => r.racha)), invicto: Math.max(0, ...R.map(r => r.invicto)),
    mayor: R.map(r => r.mayor).filter(Boolean).sort((a, b) => b.d - a.d || b.gf - a.gf)[0] || null,
    mejor: R.map(r => r.mejor && Object.assign({ club: r.club }, r.mejor)).filter(Boolean).sort((a, b) => b.pts - a.pts)[0] || null,
    estrella: R.map(r => r.estrella).filter(Boolean).sort((a, b) => b.grl - a.grl)[0] || null,
    evolucion: R.flatMap(r => r.porTemp.filter(t => t.pj).map(t => ({ club: r.club, temporada: t.temporada, ef: t.ef, pts: t.pts, pj: t.pj }))),
    desde: Math.min(...C.map(creadaEn).filter(Boolean), Infinity) };
  car.ef = car.pj ? Math.round(100 * (3 * car.w + car.d) / (3 * car.pj)) : 0;
  const gen = { pj: car.pj + O.partidas, w: car.w + O.victorias, d: car.d + O.empates, l: car.l + O.derrotas };
  gen.ef = gen.pj ? Math.round(100 * (3 * gen.w + gen.d) / (3 * gen.pj)) : 0;
  return { carrera: car, torneos: T, online: O, general: gen, titulos: { ligas: car.ligas, copas: car.copas, intl: car.intl, otros: T.ganados + (O.titulos || 0) } };
}

/* ---------- logros ---------- */
/* categorías: carrera (Modo Carrera), online, especiales, trayectoria */
const LOGROS = [
  ['primer_partido', 'carrera', 'Debut', 'Jugá tu primer partido en Modo Carrera.', 'pelota', E => E.carrera.pj >= 1],
  ['primera_victoria', 'carrera', 'Primera victoria', 'Ganá un partido en Modo Carrera.', 'copa', E => E.carrera.w >= 1],
  ['goleada', 'carrera', 'Goleada', 'Ganá un partido por 5 goles o más.', 'pelota', E => !!(E.carrera.mayor && E.carrera.mayor.d >= 5)],
  ['racha_5', 'carrera', 'En racha', 'Conseguí 5 victorias seguidas.', 'racha', E => E.carrera.racha >= 5],
  ['racha_10', 'carrera', 'Racha Ganadora', 'Conseguí 10 victorias consecutivas.', 'racha', E => E.carrera.racha >= 10],
  ['invicto_15', 'carrera', 'Imbatible', 'Jugá 15 partidos seguidos sin perder.', 'escudo', E => E.carrera.invicto >= 15],
  ['podio', 'carrera', 'Podio', 'Terminá una temporada entre los 3 primeros.', 'medalla', E => E.carrera.podios >= 1],
  ['campeon_liga', 'carrera', 'Campeón de Liga', 'Ganá una liga en Modo Carrera.', 'copa', E => E.carrera.ligas >= 1],
  ['bicampeon', 'carrera', 'Bicampeón', 'Ganá 2 ligas.', 'copa', E => E.carrera.ligas >= 2],
  ['copa_nacional', 'carrera', 'Copa en casa', 'Ganá una copa nacional.', 'copa', E => E.carrera.copas >= 1],
  ['copa_internacional', 'carrera', 'Gloria continental', 'Ganá una copa internacional.', 'globo', E => E.carrera.intl >= 1],
  ['ascenso', 'carrera', 'Ascenso', 'Subí de división con tu club.', 'flecha', E => E.carrera.ascensos >= 1],
  ['fichaje_estrella', 'carrera', 'Fichaje Estrella', 'Fichá un jugador con GRL +85.', 'mano', E => !!E.carrera.estrella],
  ['mercado_10', 'carrera', 'Mercado activo', 'Hacé 10 fichajes.', 'mano', E => E.carrera.fichajes >= 10],
  ['cuenta', 'online', 'Conectado', 'Creá tu cuenta o iniciá sesión.', 'persona', (E, X) => !!X.cuenta],
  ['nube', 'online', 'A salvo', 'Subí una partida a la nube.', 'nube', (E, X) => !!X.nube],
  ['amigo', 'online', 'Buena junta', 'Tené tu primer amigo.', 'gente', E => E.online.amigos >= 1],
  ['online_liga', 'online', 'A la cancha', 'Uníte o creá una liga o torneo online.', 'globo', E => E.online.competencias >= 1],
  ['online_victoria', 'online', 'Primera victoria online', 'Ganá un partido online.', 'copa', E => E.online.victorias >= 1],
  ['online_10', 'online', 'Rival temido', 'Ganá 10 partidos online.', 'racha', E => E.online.victorias >= 10],
  ['online_campeon', 'online', 'Campeón online', 'Ganá una liga o torneo online.', 'copa', E => E.online.titulos >= 1],
  ['torneo_creado', 'especiales', 'Organizador', 'Creá un torneo personalizado.', 'cuadro', E => E.torneos.creados >= 1],
  ['torneo_campeon', 'especiales', 'Campeón del torneo', 'Ganá un torneo personalizado con tu equipo.', 'copa', E => E.torneos.ganados >= 1],
  ['partido_v3', 'especiales', 'En la cancha', 'Jugá un partido con ▶ (motor v3) en un torneo.', 'pelota', E => E.torneos.v3 >= 1],
  ['dos_carreras', 'especiales', 'Trotamundos', 'Tené 2 carreras guardadas.', 'globo', E => E.carrera.carreras >= 2],
  ['temporada_1', 'trayectoria', 'Primera temporada', 'Terminá una temporada.', 'calendario', E => E.carrera.temporadas >= 1],
  ['temporadas_5', 'trayectoria', 'Veterano', 'Terminá 5 temporadas.', 'calendario', E => E.carrera.temporadas >= 5],
  ['temporadas_10', 'trayectoria', 'Leyenda del banco', 'Terminá 10 temporadas.', 'calendario', E => E.carrera.temporadas >= 10],
  ['partidos_100', 'trayectoria', 'Centenario', 'Jugá 100 partidos.', 'pelota', E => E.carrera.pj >= 100],
  ['victorias_100', 'trayectoria', '100 victorias', 'Ganá 100 partidos.', 'copa', E => E.carrera.w >= 100]
];
const LEYENDA = ['leyenda', 'especiales', 'Manager de Leyenda', 'Completá todos los logros del juego.', 'corona'];
const CAT = { carrera: 'Modo Carrera', online: 'Online', especiales: 'Especiales', trayectoria: 'Trayectoria' };
const obtenidos = () => J(KL, {});
let revisando = false; const oyentes = [];   /* Etapa D: varios oyentes (cuenta, gemas, animación de logro) */
/* revisa todos; guarda y avisa los nuevos (silencioso la primera vez que se usa, para no llenar de cartelitos) */
function revisar(o) {
  if (revisando) return []; revisando = true;
  try {
    const E = estadisticas(), X = extra(), G = obtenidos(), nuevos = [], primera = !LS.getItem(KL);
    LOGROS.forEach(([id, , , , , ok]) => { let si = false; try { si = !!ok(E, X) } catch (e) { } if (si && !G[id]) { G[id] = Date.now(); nuevos.push(id) } });
    if (!G.leyenda && LOGROS.every(l => G[l[0]])) { G.leyenda = Date.now(); nuevos.push('leyenda') }
    if (nuevos.length || primera) W(KL, G);
    if (nuevos.length && !(o && o.silencio)) {
      const ns = nuevos.map(id => (info(id) || {}).nombre).filter(Boolean);
      const t = primera && ns.length > 2 ? `🏆 ${ns.length} logros desbloqueados con lo que ya jugaste` : ns.length > 2 ? `🏆 ${ns.length} logros nuevos: ${ns.slice(0, 2).join(', ')}…` : ns.map(n => '🏆 Logro desbloqueado: ' + n).join(' · ');
      let anim = false; try { anim = !!(window.MC_LOGRO_ANIM && !primera && MC_LOGRO_ANIM(nuevos, ns)) } catch (e) { }   /* Etapa D: animación corta del logro */
      if (!anim) cartel(t); oyentes.forEach(f => { try { f(nuevos) } catch (e) { } })
    }
    return nuevos;
  } finally { revisando = false }
}
function info(id) { const l = id === 'leyenda' ? LEYENDA : LOGROS.find(x => x[0] === id); return l ? { id: l[0], cat: l[1], nombre: l[2], desc: l[3], ic: l[4] } : null }
function lista() { const G = obtenidos(); return LOGROS.concat([LEYENDA]).map(l => Object.assign(info(l[0]), { fecha: G[l[0]] || null })) }
/* une los logros que vienen de la cuenta (otro dispositivo) con los de acá */
function unir(remotos) { const G = obtenidos(); let n = 0; (remotos || []).forEach(r => { const t = Date.parse(r.fecha) || Date.now(); if (info(r.logro) && !G[r.logro]) { G[r.logro] = t; n++ } }); if (n) W(KL, G); return n }
function cartel(t) {
  try { const d = document.createElement('div'); d.className = 'mcLogroToast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.classList.add('fuera'), 3800); setTimeout(() => d.remove(), 4400) } catch (e) { }
}
const st = document.createElement('style');
st.textContent = '.mcLogroToast{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top));transform:translateX(-50%);z-index:2147483500;max-width:92vw;background:linear-gradient(180deg,#1a2a48,#0f1b31);color:#fff;border:1.5px solid #f3c84b;border-radius:14px;padding:10px 16px;font:700 15px "Barlow Semi Condensed",Arial;box-shadow:0 10px 26px rgba(0,0,0,.6),0 0 18px rgba(243,200,75,.3);transition:opacity .5s,transform .5s}.mcLogroToast.fuera{opacity:0;transform:translate(-50%,-16px)}';
document.head.appendChild(st);

/* se revisan al guardar (un poco después, sin frenar el juego), al guardar torneos y al abrir */
let tRev = null; const programar = () => { clearTimeout(tRev); tRev = setTimeout(() => { try { revisar() } catch (e) { } }, 1200) };
const oSave = window.save; if (typeof oSave === 'function') window.save = function () { const r = oSave.apply(this, arguments); programar(); return r };
if (window.MCTorneos && MCTorneos.actualizar) { const oA = MCTorneos.actualizar; MCTorneos.actualizar = function () { const r = oA.apply(this, arguments); programar(); return r } }
window.addEventListener('load', () => setTimeout(() => { try { revisar() } catch (e) { } }, 4000));

window.MCDatos = { carreras, deCarrera, torneos, online, guardarOnline, estadisticas, LOGROS, CAT, LEYENDA, lista, info, obtenidos, revisar, unir, marcar, extra, alNuevo: f => { if (typeof f === 'function') oyentes.push(f) }, _cartel: cartel };
})();
