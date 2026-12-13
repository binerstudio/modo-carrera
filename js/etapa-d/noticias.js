/* ===== MODO CARRERA 12.23 · ETAPA D · NOTICIAS =====
   Portal de noticias con diseño de diario deportivo minimalista. Todas las noticias salen de lo que pasó en la partida
   (resultados, tablas, traspasos, lesiones, estadísticas, títulos, ascensos, despidos, convocatorias y conferencias):
   no se inventa nada. Se guardan compactas en la carrera (career.diario: tipo y datos, unas 100) y el texto se arma al
   mostrarlas, así la partida casi no pesa más.
   Cada noticia tiene un gráfico propio (colores y escudo del club, marcador, cifra, trofeo o cara del jugador). Si el
   pack de imágenes tiene fotos de ese club, se usa una al azar (siempre la misma para esa noticia).
   Las importantes aparecen destacadas en el inicio de la carrera y avisan con una notificación corta. */
(function () {
'use strict';
const CAR = () => { try { return typeof career !== 'undefined' ? career : null } catch (e) { return null } };
const WLD = () => { const c = CAR(); return c && c.world };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const L = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { x: L('<path d="M6 6l12 12M18 6L6 18"/>'), der: L('<path d="M9 6l6 6-6 6"/>'),
  copa: '<path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8.5 20h7M10 17h4"/>',
  cruz: '<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/>', flecha: '<path d="M12 19V5M6 11l6-6 6 6"/>', abajo: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  silbato: '<circle cx="9" cy="14" r="5"/><path d="M13 11l8-4v4l-6 2"/>', micro: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
  mundo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>', canje: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>' };
const money = v => { const n = +v || 0; return n >= 1 ? '$' + (Math.round(n * 10) / 10).toLocaleString('es-AR') + 'M' : '$' + Math.round(n * 1000) + 'K' };
const temp = s => `${s}/${String(+s + 1).slice(-2)}`;
const badge = (n, z) => { try { return window.clubBadge ? clubBadge(n, z) : '' } catch (e) { return '' } };
const lgName = k => { try { return (LEAGUES[k] && LEAGUES[k].nombre) || k } catch (e) { return k } };
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0 };
const k36 = s => hash(s).toString(36);

/* ---------- almacenamiento compacto ----------
   item: [tipo, temporada, fecha, importancia(0-2), ...datos]   claves vistas: career.diario.k (tope 500) */
const MAXI = 110, MAXK = 500;
function D() { const c = CAR(); if (!c) return null; let d = c.diario; if (!d || d.v !== 1) d = c.diario = { v: 1, l: [], k: [], p: {} }; return d }
function visto(d, key) { return d.k.includes(key) }
function poner(t, imp, datos, key, ronda) {
  const c = CAR(), d = D(); if (!d) return null; key = key ? k36(key) : null;
  if (key) { if (visto(d, key)) return null; d.k.push(key); if (d.k.length > MAXK) d.k.splice(0, d.k.length - MAXK) }
  const it = [t, c.season, ronda != null ? ronda : (c.round || 0), imp].concat(datos); d.l.unshift(it); if (d.l.length > MAXI) d.l.length = MAXI;
  if (imp >= 2 && !silencio) cola.push(it); return it }
let silencio = false;

/* ---------- textos (se arman al mostrar, con los datos guardados) ---------- */
const CAT = { res: 'Mi club', liga: 'Competiciones', mer: 'Mercado', mun: 'Mundo' };
function vista(it) {
  const [t, s, r, imp] = it, x = it.slice(4), c = CAR() || {}, yo = c.club;
  const base = { t, s, r, imp, id: k36(JSON.stringify(it)) };
  switch (t) {
    case 'R': { const [opp, ven, gh, ga, comp] = x, gf = ven === 'h' ? gh : ga, gc = ven === 'h' ? ga : gh, loc = ven === 'h' ? yo : opp, vis = ven === 'h' ? opp : yo, d = gf - gc;
      const tit = d >= 3 ? `Goleada de ${yo}: ${gf}-${gc} a ${opp}` : d > 0 ? `${yo} le ganó ${gf}-${gc} a ${opp}` : d === 0 ? `${yo} empató ${gf}-${gc} con ${opp}` : d <= -3 ? `Dura caída de ${yo} ante ${opp}` : `${yo} perdió ${gc}-${gf} con ${opp}`;
      return Object.assign(base, { cat: 'res', kick: d >= 3 ? 'Goleada' : 'Resultado', tit, txt: `${loc} ${gh}-${ga} ${vis}${comp ? ' por ' + comp : ''}, ${ven === 'h' ? 'de local' : 'de visitante'}.`, club: yo, g: { k: 'marcador', a: loc, b: vis, x: gh, y: ga }, go: "MC12.leagueTab('calendar')" }) }
    case 'G': { const [h, a, gh, ga, liga] = x, w = gh > ga ? h : a;
      return Object.assign(base, { cat: 'liga', kick: 'Goleada', tit: `${w} goleó ${Math.max(gh, ga)}-${Math.min(gh, ga)} a ${w === h ? a : h}`, txt: `${h} ${gh}-${ga} ${a}, fecha ${r} de ${liga}.`, club: w, g: { k: 'marcador', a: h, b: a, x: gh, y: ga }, go: "MC12.leagueTab('calendar')" }) }
    case 'S': { const [tipo, n] = x, T = { W: [`${yo} suma ${n} victorias seguidas`, 'victorias seguidas'], U: [`${yo} lleva ${n} partidos sin perder`, 'sin perder'], L: [`${yo} perdió ${n} partidos seguidos`, 'derrotas seguidas'] }[tipo] || ['', ''];
      return Object.assign(base, { cat: 'res', kick: 'Racha', tit: T[0], txt: tipo === 'L' ? 'La directiva y la afición esperan una reacción.' : 'El equipo atraviesa su mejor momento de la temporada.', club: yo, g: { k: 'cifra', club: yo, n, l: T[1] }, go: "go('dashboard')" }) }
    case 'T': { const [tipo, name, otro, fee, pos, grl] = x, entra = tipo === 'E', prest = tipo === 'P';
      return Object.assign(base, { cat: 'mer', kick: 'Oficial', tit: entra ? `${name} es nuevo jugador de ${yo}` : prest ? `${name} llega a préstamo a ${yo}` : `${name} deja ${yo}`, txt: `${pos ? pos + ' · GRL ' + grl + '. ' : ''}${entra || prest ? 'Llega desde ' + (otro || 'otro club') : 'Se va a ' + (otro || 'otro club')}${fee ? ' por ' + money(fee) : ''}.`, club: yo, pl: name, g: { k: 'jugador', club: yo, name, l: entra || prest ? 'Alta' : 'Baja' }, go: "setMarketTab('hist');go('market')" }) }
    case 'M': { const [nTr, nTot, mej, nDeb, inv, top] = x;
      return Object.assign(base, { cat: 'mer', kick: inv ? 'Mercado de invierno' : 'Mercado de pases', tit: `${nTr} traspasos entre clubes en el mercado${inv ? ' de invierno' : ''}`, txt: `${nTot} movimientos en total. ${nDeb ? `${mej} de ${nDeb} clubes reforzaron su puesto más débil.` : ''}${top ? ` La operación más cara: ${top[0]}, de ${top[1]} a ${top[2]} por ${money(top[3])}.` : ''}`, club: top && top[2], g: { k: 'cifra', club: top && top[2], n: nTr, l: 'traspasos' }, go: "mc10World('moves')" }) }
    case 'X': { const [name, de, a, fee, mia] = x;
      return Object.assign(base, { cat: 'mer', kick: mia ? 'Tu liga' : 'Mercado mundial', tit: `${name} pasa de ${de} a ${a}`, txt: `Traspaso por ${money(fee)}.`, club: a, pl: name, g: { k: 'jugador', club: a, name, l: money(fee) }, go: "mc10World('moves')" }) }
    case 'U': { const [name, comprador, monto] = x;
      return Object.assign(base, { cat: 'mer', kick: 'Rumor', tit: `${comprador} pregunta por ${name}`, txt: `Hay una oferta sobre la mesa${monto ? ' de ' + money(monto) : ''}. ${yo} todavía no respondió.`, club: comprador, pl: name, g: { k: 'jugador', club: yo, name, l: 'Rumor' }, go: "setMarketTab('deals');go('market')" }) }
    case 'I': { const [name, que, sem, pos] = x;
      return Object.assign(base, { cat: 'res', kick: 'Lesión', tit: `${name} se lesionó`, txt: `${que}. Se perderá ${sem} ${sem === 1 ? 'partido' : 'partidos'}${pos ? ' (' + pos + ')' : ''}.`, club: yo, pl: name, g: { k: 'icono', club: yo, i: 'cruz', l: `${sem} ${sem === 1 ? 'partido' : 'partidos'}` }, go: "go('squad')" }) }
    case 'K': { const [tipo, name, club, n, liga] = x;
      return tipo === 'gol' ? Object.assign(base, { cat: 'liga', kick: 'Récord', tit: `${name} ya suma ${n} goles en ${liga}`, txt: `Es el goleador del torneo con la camiseta de ${club}.`, club, pl: name, g: { k: 'cifra', club, n, l: 'goles' }, go: "MC12.leagueTab('scorers')" })
        : Object.assign(base, { cat: 'res', kick: 'Récord', tit: `La goleada más amplia de ${yo} en la temporada`, txt: `${name}. Diferencia de ${n} goles.`, club: yo, g: { k: 'cifra', club: yo, n: '+' + n, l: 'de diferencia' }, go: "MC12.leagueTab('calendar')" }) }
    case 'C': { const [comp, champ, runner, mio] = x;
      return Object.assign(base, { cat: mio ? 'res' : 'liga', kick: 'Campeón', tit: mio ? `¡${champ} es campeón de ${comp}!` : `${champ} ganó ${comp}`, txt: runner ? `Subcampeón: ${runner}.` : 'El torneo ya tiene dueño.', club: champ, g: { k: 'trofeo', club: champ, l: comp }, go: "MC12.leagueTab('cup')" }) }
    case 'N': { const [comp, champ, fin] = x;
      return Object.assign(base, { cat: 'mun', kick: 'Selecciones', tit: `${champ} ganó ${comp}`, txt: fin ? `Final: ${fin[0]} ${fin[2]}-${fin[3]} ${fin[1]}.` : '', g: { k: 'trofeo', nat: champ, l: comp }, go: "MCInter.abrir('comp')" }) }
    case 'A': { const [sube, liga, como] = x;
      return Object.assign(base, { cat: 'res', kick: sube ? 'Ascenso' : 'Descenso', tit: sube ? `¡${yo} asciende a ${liga}!` : `${yo} desciende a ${liga}`, txt: `${como ? como + '. ' : ''}La próxima temporada juega en ${liga}.`, club: yo, g: { k: 'icono', club: yo, i: sube ? 'flecha' : 'abajo', l: sube ? 'Ascenso' : 'Descenso' }, go: "go('dashboard')" }) }
    case 'O': { const [pais, lista] = x;
      return Object.assign(base, { cat: 'liga', kick: 'Ascensos y descensos', tit: `Así quedaron los ascensos y descensos en ${pais}`, txt: lista.map(m => `${m[0]} ${m[1] ? 'sube a' : 'baja a'} ${m[2]}`).join(' · ') + '.', club: lista[0] && lista[0][0], g: { k: 'icono', club: lista[0] && lista[0][0], i: 'flecha', l: lista.length + ' clubes' }, go: "MC12.leagueTab('table')" }) }
    case 'F': { const [club, sale, entra, por, mia] = x;
      return Object.assign(base, { cat: mia ? 'liga' : 'mun', kick: 'Entrenadores', tit: `${club} despidió a ${sale}`, txt: `${entra} es el nuevo entrenador.${por ? ' Motivo: ' + por + '.' : ''}`, club, g: { k: 'icono', club, i: 'silbato', l: 'Cambio de DT' }, go: "mc10World('coach')" }) }
    case 'V': { const [nom, nats] = x;
      return Object.assign(base, { cat: 'res', kick: 'Convocatorias', tit: nom.length === 1 ? `${nom[0]} fue convocado por su selección` : `${nom.length} jugadores de ${yo} fueron convocados`, txt: `${nom.map((n, i) => n + (nats[i] ? ' (' + nats[i] + ')' : '')).join(', ')}. Se pierden los partidos de la fecha internacional.`, club: yo, pl: nom[0], g: { k: 'icono', club: yo, i: 'mundo', l: nom.length + (nom.length === 1 ? ' convocado' : ' convocados') }, go: "MCInter.abrir('comp')" }) }
    case 'P': { const [tit, txt, tono] = x;
      return Object.assign(base, { cat: 'res', kick: 'Conferencia de prensa', tit, txt, club: yo, g: { k: 'icono', club: yo, i: 'micro', l: tono || 'Conferencia' }, go: "go('dashboard')" }) }
    case 'L': { const [liga, champ, runner, mio] = x;
      return Object.assign(base, { cat: mio ? 'res' : 'liga', kick: 'Campeón', tit: mio ? `¡${champ} es campeón de ${liga}!` : `${champ} es el campeón de ${liga}`, txt: runner ? `Subcampeón: ${runner}.` : '', club: champ, g: { k: 'trofeo', club: champ, l: liga }, go: "MC12.leagueTab('table')" }) }
  }
  return null }

/* ---------- generadores (datos reales) ---------- */
function compDe(h) { return '' }
function revisar(o) {
  const c = CAR(); if (!c || c.__aparte || (window.MCPartido && MCPartido.activo && MCPartido.activo())) return;   /* el partido de un torneo u online no es noticia de la carrera */
  const d = D(), w = WLD(); if (!d || !w) return; silencio = !!(o && o.silencio);
  try { const s = c.season, yo = c.club;
    /* 1) resultados propios: career.history desde el último revisado */
    const H = c.history || [], ini = d.p.h != null && d.p.h <= H.length ? d.p.h : Math.max(0, H.length - 3);
    for (let i = ini; i < H.length; i++) { const h = H[i]; if (!h || h.season == null) continue; const ven = h.venue === 'h' ? 'h' : 'a', gf = ven === 'h' ? h.h : h.a, gc = ven === 'h' ? h.a : h.h;
      poner('R', gf - gc >= 3 ? 2 : 1, [h.opp, ven, h.h, h.a, h.comp || ''], 'R' + h.season + ':' + i, h.round != null ? h.round : null) }
    d.p.h = H.length;
    /* 2) rachas (esta temporada, todos los partidos) */
    const T = H.filter(h => h.season === s).map(h => h.result); let n = 0, u = 0, l = 0;
    for (let i = T.length - 1; i >= 0 && T[i] === 'W'; i--) n++; for (let i = T.length - 1; i >= 0 && T[i] !== 'L'; i--) u++; for (let i = T.length - 1; i >= 0 && T[i] === 'L'; i--) l++;
    if ([3, 5, 7, 10, 15].includes(n)) poner('S', n >= 5 ? 2 : 1, ['W', n], 'S' + s + 'W' + n + ':' + T.length);
    else if ([8, 12, 16, 20, 25].includes(u)) poner('S', 1, ['U', u], 'S' + s + 'U' + u + ':' + T.length);
    if ([3, 5].includes(l)) poner('S', 1, ['L', l], 'S' + s + 'L' + l + ':' + T.length);
    /* 3) récord: la goleada más amplia de la temporada (desde 4 de diferencia) */
    const yoH = H.map((h, i) => [h, i]).filter(([h]) => h.season === s);
    if (yoH.length) { const [h, i] = yoH[yoH.length - 1], dif = (h.venue === 'h' ? h.h - h.a : h.a - h.h), prev = Math.max(0, ...yoH.slice(0, -1).map(([x]) => x.venue === 'h' ? x.h - x.a : x.a - x.h));
      if (dif >= 4 && dif > prev && i >= (d.p.hr || 0)) { poner('K', 2, ['big', `${h.venue === 'h' ? yo : h.opp} ${h.h}-${h.a} ${h.venue === 'h' ? h.opp : yo}`, yo, dif, ''], 'Kb' + s + ':' + i); d.p.hr = i + 1 } }
    /* 4) goleadas de la fecha en tu liga (4 o más de diferencia, sin tu partido) */
    const Lg = c.league; if (Lg && Lg.rounds) { let lr = -1; Lg.rounds.forEach((dd, rr) => { if (dd.some(f => f[2] != null)) lr = rr });
      if (lr >= 0) { const ui = Lg.teams.indexOf(yo); Lg.rounds[lr].filter(f => f[2] != null && f[0] !== ui && f[1] !== ui && Math.abs(f[2] - f[3]) >= 4).slice(0, 2).forEach(f => poner('G', 0, [Lg.teams[f[0]], Lg.teams[f[1]], f[2], f[3], lgName(c.country)], 'G' + s + ':' + lr + ':' + f[0])) } }
    /* 5) goleador del torneo: hitos de 10, 15, 20, 25 y 30 goles */
    try { const B = ((w.stats || {})[s] || {}).liga; if (B && B.g) { const top = Object.entries(B.g).sort((a, b) => b[1][1] - a[1][1])[0];
      if (top) { const g = top[1][1], m = [30, 25, 20, 15, 10].find(x => g >= x); if (m) { const nm = window.mcShowName ? mcShowName(top[0]) : top[0]; poner('K', top[1][0] === yo ? 2 : 1, ['gol', String(nm), top[1][0], m, lgName(c.country)], 'Kg' + s + ':' + top[0] + ':' + m) } } } } catch (e) { }
    /* 6) tus altas y bajas */
    const TH = c.transferHistory || [], tini = d.p.t != null && d.p.t <= TH.length ? d.p.t : TH.length;
    for (let i = tini; i < TH.length; i++) { const x = TH[i], det = String(x.detail || ''), ent = /^ENTRADA/.test(det), pre = /^PR.STAMO/.test(det), fee = +(det.match(/\$([\d.,]+)\s*M/) || [])[1]?.replace(',', '.') || 0;
      const otro = (det.match(/(?:desde|de|a)\s+([^·(|]+?)(?:\s+por|\s*·|\s*\(|$)/i) || [])[1]; const p = (c.players || []).find(q => q.name === x.name);
      poner('T', 2, [ent ? 'E' : pre ? 'P' : 'S', x.name, otro ? otro.trim() : '', fee, p ? p.pos : '', p ? p.rating : ''], 'T' + i + ':' + x.name) }
    d.p.t = TH.length;
    /* 7) mercado de la IA: resumen de la ventana y los traspasos más caros (primero los de tu liga) */
    const A = (w.aiMoves || [])[0]; if (A) { const kw = 'M' + A.season + (A.ventana || 'v'); if (!visto(d, k36(kw))) {
      const tr = (A.moves || []).filter(m => m[4] === 'traspaso').sort((a, b) => b[3] - a[3]), mia = new Set((Lg && Lg.teams) || []);
      poner('M', 1, [(A.tipos || {}).traspaso || tr.length, A.total || 0, (A.debiles || {}).mejoran || 0, (A.debiles || {}).n || 0, A.ventana === 'invierno' ? 1 : 0, tr[0] ? tr[0].slice(0, 4) : null], kw);
      const sel = tr.filter(m => mia.has(m[1]) || mia.has(m[2])).slice(0, 3).concat(tr.filter(m => !(mia.has(m[1]) || mia.has(m[2]))).slice(0, 3));
      sel.forEach(m => poner('X', 0, [m[0], m[1], m[2], m[3], mia.has(m[1]) || mia.has(m[2]) ? 1 : 0], 'X' + kw + m[0])) } }
    /* 8) rumores: ofertas reales por tus jugadores */
    (c.marketDeals || []).filter(x => x.status === 'PENDIENTE' && x.club && x.club !== yo).slice(-3).forEach(x => poner('U', 1, [x.player, x.club, +x.fee || +x.amount || 0], 'U' + (x.id || x.player + x.club)));
    /* 9) lesiones nuevas en tu plantel (2 partidos o más) */
    const best = (c.players || []).map(p => p.rating).sort((a, b) => b - a)[10] || 0;
    (c.players || []).forEach(p => { if (p.injury && (+p.injWeeks || 0) >= 2) poner('I', p.rating >= best ? 2 : 1, [p.name, String(p.injury).split('·')[0].trim(), +p.injWeeks, p.pos], 'I' + s + ':' + p.name + ':' + p.injury) });
    /* 10) títulos: copas e internacionales que terminaron */
    try { (window.MC12 && MC12.allComps ? MC12.allComps() : ((w.comps || {}).list || [])).forEach(k => { if (!k.champ) return; const mio = k.champ === yo;
      const fin = k.stages && k.stages[k.stages.length - 1], tie = fin && fin.ties && fin.ties[0], run = tie ? (tie.a === k.champ ? tie.b : tie.a) : '';
      if (mio || (k.teams || []).includes(yo) || (k.kind !== 'cup')) poner('C', mio ? 2 : (k.teams || []).includes(yo) ? 1 : 0, [k.name, k.champ, typeof run === 'string' ? run : '', mio ? 1 : 0], 'C' + s + ':' + k.name) }) } catch (e) { }
    /* 11) campeón de tu liga (cierre de temporada) */
    (w.hist || []).slice(0, 2).forEach(x => { if (!x || !x.league) return; const champ = String(x.league).split(' · ')[0].replace(/^.*?:\s*/, ''); poner('L', champ === yo ? 2 : 1, [lgName(x.country), champ, x.runner || '', champ === yo ? 1 : 0], 'L' + x.season + ':' + x.country) });
    /* 12) selecciones */
    (w.ntHist || []).slice(-4).forEach(t => { if (t && t.champ) poner('N', /Mundial|Copa del Mundo/i.test(t.name) ? 2 : 0, [t.name, t.champ, t.final || null], 'N' + t.name) });
    /* 13) ascensos y descensos */
    const dv = (w.dvLog || [])[0]; if (dv && dv.mine && dv.sube != null) poner('A', 2, [dv.sube, dv.nom || lgName(c.country), dv.mine[2] && !/^[A-Z0-9_]+$/.test(dv.mine[2]) ? dv.mine[2] : ''], 'A' + dv.s);
    if (dv && dv.ot && dv.ot.length) poner('O', 1, [dv.pais || '', dv.ot.slice(0, 10)], 'O' + dv.s);
    /* 14) despidos de entrenadores */
    const mia = new Set((Lg && Lg.teams) || []);
    (w.coachLog || []).slice(0, 6).forEach(x => { if (!x || x.why === 'Llega el usuario' || x.why === 'El usuario se fue' || x.club === yo) return; poner('F', mia.has(x.club) ? 2 : 0, [x.club, x.out, x.in, x.why || '', mia.has(x.club) ? 1 : 0], 'F' + x.season + ':' + x.club + ':' + x.out) });
    /* 15) convocatorias de tus jugadores */
    const cv = (c.players || []).filter(p => p.conv); if (cv.length) { const st = (w.int || {}).conv; poner('V', 1, [cv.map(p => p.name), cv.map(p => p.nat || '')], 'V' + s + ':' + (st && st.k || c.round)) }
  } catch (e) { console.warn('MC noticias', e) } finally { silencio = false }
  avisar() }

/* ---------- gráficos propios ---------- */
function colores(club) { try { if (club && window.MCEscudo) return MCEscudo.colores(club) } catch (e) { } const h = hash(club || 'x'); const P = ['#1f3b73', '#7a1e33', '#0b6623', '#5c2d91', '#1b2a4a', '#8a5a00']; return [P[h % P.length], '#ffffff'] }
function bandera(n) { try { return window.flag ? flag(n) : '' } catch (e) { return '' } }
function grafico(v, grande) {
  const g = v.g || {}, club = g.club || g.a || v.club, [c1, c2] = colores(club), h = hash(v.id);
  const foto = window.MCPack && club ? MCPack.imagenClub(club, h) : null;
  const ang = 18 + h % 22, band = 40 + h % 30;
  let fondo = `<svg class="ndF" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="90" fill="${c1}"/><polygon points="${band},0 ${band + 46},0 ${band + 46 - ang},90 ${band - ang},90" fill="${c2}" opacity=".18"/><polygon points="${band + 58},0 ${band + 64},0 ${band + 64 - ang},90 ${band + 58 - ang},90" fill="${c2}" opacity=".12"/></svg>`;
  if (g.k === 'marcador') { const [a1] = colores(g.a), [b1] = colores(g.b); fondo = `<svg class="ndF" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="90" fill="${a1}"/><polygon points="${88 + h % 10},0 160,0 160,90 ${72 - h % 10},90" fill="${b1}"/></svg>` }
  let cont = '';
  if (g.k === 'marcador') cont = `<div class="ndMarc"><span>${badge(g.a, grande ? 64 : 38)}</span><b>${g.x}<i>-</i>${g.y}</b><span>${badge(g.b, grande ? 64 : 38)}</span></div>`;
  else if (g.k === 'cifra') cont = `<div class="ndCifra">${club ? `<span class="e">${badge(club, grande ? 44 : 28)}</span>` : ''}<b>${esc(g.n)}</b><small>${esc(g.l || '')}</small></div>`;
  else if (g.k === 'trofeo') cont = `<div class="ndCifra">${g.nat ? `<span class="e ndBand">${bandera(g.nat)}</span>` : `<span class="e">${badge(club, grande ? 44 : 28)}</span>`}<span class="ndIco">${L(IC.copa)}</span><small>${esc(g.l || '')}</small></div>`;
  else if (g.k === 'jugador') { const cara = window.MCPack ? MCPack.cara(g.name) : null;
    cont = `<div class="ndJug">${cara ? `<img class="ndCara" src="${cara}" alt="">` : `<span class="ndCara ndGen">${L('<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-3.9 3.6-6 7-6s6.2 2.1 7 6"/>')}</span>`}<div><span class="e">${badge(club, grande ? 36 : 24)}</span><small>${esc(g.l || '')}</small></div></div>` }
  else cont = `<div class="ndCifra"><span class="e">${badge(club, grande ? 44 : 28)}</span><span class="ndIco">${L(IC[g.i] || IC.copa)}</span><small>${esc(g.l || '')}</small></div>`;
  if (foto) return `<div class="ndG ndFoto${grande ? ' gr' : ''}"><img src="${foto}" alt="" loading="lazy"><div class="ndSobre">${g.k === 'marcador' ? cont : ''}</div></div>`;
  return `<div class="ndG ndG-${g.k || 'x'}${grande ? ' gr' : ''}" style="--c2:${c2}">${fondo}<div class="ndC">${cont}</div></div>` }

/* ---------- lista para mostrar ---------- */
function todas() { const d = D(); if (!d) return []; revisarSiHaceFalta(); return d.l.map(vista).filter(Boolean) }
let ultimaRev = '';
function revisarSiHaceFalta() { const c = CAR(); if (!c) return; const k = c.season + ':' + c.round + ':' + (c.history || []).length + ':' + (c.transferHistory || []).length; if (k !== ultimaRev) { ultimaRev = k; revisar() } }
function destacadas(n) { return todas().filter(v => v.imp >= 1).slice(0, n || 3) }

/* ---------- portal (reemplaza al noticiero anterior en la misma sección) ---------- */
const P = { tab: 'todo' };
const TABS = [['todo', 'Portada'], ['res', 'Mi club'], ['mer', 'Mercado'], ['liga', 'Competiciones'], ['mun', 'Mundo']];
const cuando = v => `${temp(v.s)}${v.r ? ' · fecha ' + v.r : ''}`;
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function hoy() { try { const P = window.FX && FX.proximo ? FX.proximo() : null; const c = CAR(); const d = P && P.nx ? new Date(P.nx.d) : new Date(c.season, 7, 1); d.setDate(d.getDate() - 3); return d } catch (e) { return new Date() } }
function hace(v) { const c = CAR() || {}; const dr = Math.max(0, (c.round || 0) - (v.r || 0)); if (v.s !== c.season) return 'temp. ' + temp(v.s); if (dr >= 1) return dr === 1 ? 'hace 1 sem' : `hace ${dr} sem`; return (1 + hash(v.id) % 11) + ' h' }
function clubesDe(v) { const g = v.g || {}; return [...new Set([g.a, g.b, g.club, v.club].filter(Boolean))].slice(0, 3) }
const num = n => n >= 1000 ? (Math.round(n / 100) / 10).toLocaleString('es-AR') + ' mil' : String(n);
/* «Estadio de noche» (S.noticias de la maqueta; css/en/noticias.css): fecha, Avanzar, categorías, notas con la foto de su
   tipo (o la del club en el pack) y el posteo destacado. Mismos datos y acciones que la 13.0. */
const FT = { T: 'fichajes', M: 'fichajes', X: 'fichajes', U: 'fichajes', I: 'lesion', C: 'victoria', L: 'victoria', N: 'selecciones', V: 'selecciones', O: 'calendario', F: 'derrota', P: 'prensa' };
const TG = { I: 'r', F: 'r', P: 'b', N: 'b', V: 'b', T: '', M: '', X: '', U: '', C: '', L: '' };
const malo = v => (v.t === 'A' && v.kick === 'Descenso') || (v.t === 'S' && v.kick === 'Racha' && /perdió/.test(v.tit));
function foto(v, m) { const g = v.g || {}, club = g.club || g.a || v.club, pk = window.MCPack && club ? MCPack.imagenClub(club, hash(v.id)) : null;
  if (pk) return `<img class="en-ph en-pk" src="${pk}" alt="" loading="lazy">`;
  const f = malo(v) ? 'derrota' : v.t === 'A' ? 'victoria' : FT[v.t] || 'gol';
  return `<span class="en-ph" style="background-image:url(${FX.fotoUrl(f, { m })})"></span>` }
function render() {
  const sec = document.getElementById('news'); if (!sec) return; const c = CAR(); if (!c) return;
  const V = todas(), sel = P.tab === 'todo' ? V : V.filter(v => v.cat === P.tab);
  const lead = (P.sel && sel.find(v => v.id === P.sel)) || (P.tab === 'todo' ? (sel.find(v => v.imp >= 2) || sel[0]) : sel[0]);
  const resto = sel.filter(v => v !== lead), d = hoy(), i = lead ? sel.indexOf(lead) : -1, sig = sel.length > 1 ? sel[(i + 1) % sel.length] : null;
  const nota = v => `<button type="button" class="en-p en-nc en-noche" onclick="MCNoticias.elegir('${v.id}')">${foto(v, true)}<span class="en-tx"><span class="en-tag ${malo(v) ? 'en-r' : TG[v.t] == null ? 'en-n' : TG[v.t] ? 'en-' + TG[v.t] : ''}">${esc(v.kick)}</span><h4>${esc(v.tit)}</h4><small><span>${esc(v.txt)}</span> · ${esc(hace(v))}</small></span></button>`;
  const g = lead && lead.g || {}, cs = lead ? (g.k === 'marcador' ? `${badge(g.a, 30)}<b>${g.x} - ${g.y}</b>${badge(g.b, 30)}` : clubesDe(lead).map(x => badge(x, 30)).join('')) : '';
  const h = lead ? hash(lead.id) : 0, imp = lead ? (lead.imp || 0) + 1 : 0, I = FX.I;
  sec.innerHTML = `<div class="en-r en-main en-s-noticias" data-tema="fijo"><div class="en-nt"><div class="en-ntL">
   <div class="en-date"><div><h1>${esc(DIAS[d.getDay()])} ${d.getDate()} de ${esc(MESES[d.getMonth()])}</h1><p>Temporada ${temp(c.season)} · Fecha ${c.round || 0} · ${esc(c.club)}</p></div><button type="button" class="en-btn en-y" onclick="FX.avanzar()">Avanzar</button></div>
   <div class="en-cats" role="tablist">${TABS.map(t => `<button type="button" role="tab" aria-selected="${P.tab === t[0]}" class="${P.tab === t[0] ? 'en-on' : ''}" onclick="MCNoticias.tab('${t[0]}')">${t[1]}</button>`).join('')}</div>
   <div class="en-ng">${resto.map(nota).join('')}</div></div>
   ${lead ? `<div class="en-p en-post en-noche" role="button" tabindex="0" onclick="MCNoticias.ver('${lead.id}')" onkeydown="if(event.key==='Enter')this.click()">
    <div class="en-hd2"><span class="en-av2">${window.MCMarca ? MCMarca.simbolo({ px: 24 }) : ''}</span><div><b>Diario de la Carrera <i aria-label="cuenta verificada">✓</i></b><small>@DiarioCarrera · ${esc(lead.kick)}</small></div><time>${esc(hace(lead))}</time>${sig ? `<button type="button" class="en-sig" aria-label="Siguiente noticia" onclick="event.stopPropagation();MCNoticias.elegir('${sig.id}')">${I('der')}</button>` : ''}</div>
    <p><b>${esc(lead.tit)}</b>. ${esc(lead.txt)}</p>
    <div class="en-pic">${foto(lead)}${cs ? `<div class="en-cs">${cs}</div>` : ''}</div>
    <div class="en-ft"><span>${I('msg')}${num(12 * imp + h % 90)}</span><span>${I('rep')}${num(8 * imp + h % 40)}</span><span>${I('heart')}${num(60 * imp * imp + h % 900)}</span><em>Red social</em></div></div>`
    : '<div class="en-p en-post en-vacio"><p>Todavía no hay noticias en esta sección. Se llena sola a medida que avanza la temporada.</p></div>'}</div></div>`;
  try { const k = sec.querySelector('.en-cats'); window.MCMov && MCMov.marcador(k) } catch (e) { } }
function ver(id) {
  const v = todas().find(x => x.id === id); if (!v) return; cerrarVer();
  const el = document.createElement('div'); el.id = 'ndVer'; el.className = 'ndHoja'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Noticia');
  el.innerHTML = `<div class="ndCaja"><button class="ndX" onclick="MCNoticias.cerrarVer()" aria-label="Cerrar">${IC.x}</button>${grafico(v, true)}<div class="ndTx"><span class="ndK">${esc(v.kick)}</span><h2>${esc(v.tit)}</h2><p>${esc(v.txt)}</p><small>${cuando(v)}</small>
   ${v.go ? `<button class="sec" onclick="MCNoticias.cerrarVer();${esc(v.go)}">Ver más ${IC.der}</button>` : ''}</div></div>`;
  el.addEventListener('click', e => { if (e.target === el) cerrarVer() }); document.body.appendChild(el) }
function cerrarVer() { const e = document.getElementById('ndVer'); if (e) e.remove() }

/* ---------- destacadas en el inicio de la carrera ---------- */
function inicio() {
  const cn = document.getElementById('clubNews'); if (!cn || !CAR()) return; const V = destacadas(3); if (!V.length) return;
  cn.innerHTML = `<div class="ndDest">${V.map(v => `<div class="ndFila" onclick="MCNoticias.ver('${v.id}')" role="button" tabindex="0">${grafico(v)}<div class="ndTx"><span class="ndK">${esc(v.kick)}</span><b>${esc(v.tit)}</b></div></div>`).join('')}</div><button class="sec ndAbrir" onclick="go('news')">Abrir el diario</button>` }

/* ---------- notificaciones de las importantes ---------- */
const cola = [];
function enPartido() { try { return document.body.dataset.page === 'match' || (typeof match !== 'undefined' && match && !match.finished && match.phase && match.phase !== 'pre') } catch (e) { return false } }
/* ¿hay otro panel a pantalla completa abierto (torneos, configuración, fichas, sorteo...)? Lo usan también prensa.js y celebraciones.js */
function otroPanel(menos) { for (const n of document.body.children) { if (n.id === 'ndAviso' || n.classList.contains('mdFlash') || (menos && n.matches(menos))) continue;
    try { const c = getComputedStyle(n); if (c.position === 'fixed' && c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > .05 && n.offsetWidth >= innerWidth * .9 && n.offsetHeight >= innerHeight * .6) return true } catch (e) { } } return false }
window.mdOtroPanel = otroPanel;
/* ¿estamos en el modo carrera de verdad? Conferencias, celebraciones y avisos son solo del modo carrera: nunca en un partido
   de torneo personalizado o de la liga online (que usan una carrera de mentira, ver partido-aparte.js), ni sobre las
   pantallas de torneos, online o cuenta, ni en el inicio. Lo usan también prensa.js y celebraciones.js */
function enCarrera() { try {
    if (window.MCPartido && MCPartido.activo && MCPartido.activo()) return false;
    const c = typeof career !== 'undefined' ? career : null, m = typeof match !== 'undefined' ? match : null;
    if (!c || !c.club || c.__aparte || c.__fed || (m && m.__aparte)) return false;
    if (['home', 'newcareer', 'saves'].includes(document.body.dataset.page || 'home')) return false;
    for (const id of ['mcTor', 'mcLig', 'mcCta', 'mcOn', 'mcFed', 'mcPartBarra']) { const el = document.getElementById(id); if (el && el.getClientRects().length && getComputedStyle(el).display !== 'none') return false }
    return true } catch (e) { return false } }
window.mdEnCarrera = enCarrera;
function avisar() {
  if (!cola.length || enPartido() || document.getElementById('ndAviso')) return;
  if (otroPanel() || !enCarrera()) { setTimeout(avisar, 2000); return }
  if (cola.length > 2) cola.splice(0, cola.length - 2);   /* de una tanda se muestran las 2 últimas */ const it = cola.shift(), v = vista(it); if (!v) return;
  const d = document.createElement('div'); d.id = 'ndAviso'; d.className = 'ndAviso'; d.setAttribute('role', 'status');
  d.innerHTML = `<span class="ndK">${esc(v.kick)}</span><b>${esc(v.tit)}</b>`;   /* solo informa: no toma los toques (la nota completa está en el diario) */
  document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('in'));
  setTimeout(() => { d.classList.remove('in'); setTimeout(() => { d.remove(); if (cola.length) avisar() }, 260) }, 3800) }

/* el aviso se va al cambiar de pantalla o si se abre otro panel encima (la noticia queda en el diario) */
const quitarAviso = () => { const d = document.getElementById('ndAviso'); if (d) d.remove() };
try { new MutationObserver(ms => { if (!document.getElementById('ndAviso')) return; for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.id !== 'ndAviso' && !n.classList.contains('mdFlash') && (n.id === 'mcTor' || n.matches('.ebPan,.mdPan,.modal,[role=dialog]'))) { quitarAviso(); return } }).observe(document.body, { childList: true }) } catch (e) { }
/* ---------- ganchos ---------- */
const oAfter = window.mcAfterRound; window.mcAfterRound = function (c, Lg) { const r = typeof oAfter === 'function' ? oAfter.apply(this, arguments) : undefined; try { revisar() } catch (e) { } return r };
const oEnd = window.mcSeasonEnd; window.mcSeasonEnd = function () { const r = typeof oEnd === 'function' ? oEnd.apply(this, arguments) : undefined; try { revisar() } catch (e) { } return r };
const oNew = window.mcNewSeason; if (typeof oNew === 'function') window.mcNewSeason = function () { const r = oNew.apply(this, arguments); const fin = () => { try { revisar() } catch (e) { } }; if (r && typeof r.then === 'function') return r.then(x => { fin(); return x }); fin(); return r };
const oGo = window.go; window.go = function (id) { const r = oGo.apply(this, arguments); try { if (id === 'news') render(); if (id === 'dashboard') { revisarSiHaceFalta(); inicio() } if (id !== 'match') setTimeout(avisar, 400); cerrarVer() } catch (e) { console.warn('MC noticias', e) } return r };
const oCreate = window.createCareer; if (typeof oCreate === 'function') window.createCareer = function () { const r = oCreate.apply(this, arguments); try { const d = D(); if (d) { d.p.h = (CAR().history || []).length; d.p.t = (CAR().transferHistory || []).length } } catch (e) { } return r };
if (window.MC12) { MC12.renderNews = render }
window.MCNoticias = { revisar, todas, destacadas, vista, grafico, render, ver, cerrarVer, inicio, agregar: (t, imp, datos, key) => { const it = poner(t, imp, datos, key); avisar(); return it }, tab(t) { P.tab = t; P.sel = null; render() }, elegir(id) { P.sel = id; render() }, _cola: cola };
})();
