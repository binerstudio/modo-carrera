/* MODO CARRERA · LIGAS ONLINE · Supabase SIMULADO para el CI (sin cuentas reales ni internet).
   Repite en memoria lo que hacen las funciones SQL (supabase/migrations/20261202120000_online_ligas.sql) y la función
   liga-online (index.ts) con el MISMO núcleo y los MISMOS motores (supabase/functions/liga-online/servidor.js).
   Cada pedido ve solo lo de las ligas en las que está el usuario del token (como el RLS). El tiempo real (Realtime) se
   simula con el protocolo Phoenix sobre el WebSocket de la página. Las reglas de acceso reales se prueban contra el
   Supabase de verdad en supabase/tests/rls.sql y tests/ligas-real.mjs.                                             */
import { createHash, randomUUID } from 'node:crypto';
import * as N from '../supabase/functions/liga-online/servidor.js';
import '../js/mercado/probabilidad.js';   // la misma fórmula de negociación (privado.decidir_ia en SQL)
const NEG = globalThis.MCNegocio;
export const SUPA = 'https://jeccovucmdjnyokhhpzb.supabase.co';
export function crearServidor() {
  const S = { mundo: {}, users: [], perfiles: [], comps: [], miembros: [], jugadores: [], partidos: [], ofertas: [], actividad: [], alineaciones: [], secretos: {}, archivos: {}, pedidos: [], sockets: [], seq: { j: 1, o: 1 } };
  const tok = u => 'tok-' + u.id;
  const ses = u => ({ access_token: tok(u), refresh_token: 'r-' + u.id, expires_in: 360000, expires_at: Math.floor(Date.now() / 1000) + 360000, user: { id: u.id, email: u.email, created_at: '2026-11-01T00:00:00Z', user_metadata: { usuario: u.usuario } } });
  S.usuario = (usuario, email, pass) => { const u = { id: randomUUID(), usuario, email: email || usuario.toLowerCase() + '@prueba.test', pass: pass || 'clave123' }; S.users.push(u); S.perfiles.push({ id: u.id, usuario, pais: 'AR', avatar: null, creado: new Date().toISOString() }); return u };
  S.sesion = u => { const s = ses(u); return { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at, user: { id: u.id, email: u.email, usuario: u.usuario, creado: null } } };
  const nombre = id => (S.perfiles.find(p => p.id === id) || {}).usuario || 'alguien';
  const comp = id => S.comps.find(c => c.id === id);
  const miembrosDe = id => S.miembros.filter(m => m.competencia === id);
  const esMiembro = (id, u) => S.miembros.some(m => m.competencia === id && m.usuario === u);
  class E extends Error { constructor(m, s) { super(m); this.status = s || 400 } }
  /* tiempo real: avisa a las páginas suscriptas a esa liga */
  const avisar = (tabla, id) => { for (const w of S.sockets) if (w.topics.has('realtime:liga-' + id)) try { w.ws.send(JSON.stringify({ topic: 'realtime:liga-' + id, event: 'postgres_changes', payload: { data: { table: tabla, type: 'UPDATE' } }, ref: null })) } catch (e) { } };
  const act = (c, tipo, texto, usuario) => { S.actividad.push({ competencia: c, tipo, texto: String(texto).slice(0, 200), usuario: usuario || null, creado: new Date().toISOString() }); avisar('comp_actividad', c) };
  /* "disparadores" de competencias */
  function actualizar(c, cambios) { const old = Object.assign({}, c); Object.assign(c, cambios, { actualizado: new Date().toISOString() });
    if (c.estado === 'en_juego' && old.estado === 'abierta') act(c.id, 'inicio', 'Empezó la liga: se generó el calendario de la temporada');
    if (c.fecha > old.fecha && c.estado === 'en_juego') act(c.id, 'jornada', 'Se jugó la jornada ' + (old.fecha + 1));
    if (c.estado === 'terminada' && old.estado !== 'terminada') act(c.id, 'fin', 'Terminó la liga · campeón: ' + ((c.estado_juego || {}).campeon || '—'));
    if (c.pausada !== old.pausada) act(c.id, 'pausa', c.pausada ? 'El administrador pausó la liga' : 'La liga sigue: el administrador la reanudó');
    if (c.creador !== old.creador) act(c.id, 'admin', nombre(c.creador) + ' es el nuevo administrador', c.creador);
    if (c.mercado_abierto !== old.mercado_abierto) act(c.id, 'mercado', c.mercado_abierto ? 'Se abrió la ventana de fichajes' : 'Se cerró la ventana de fichajes');
    avisar('competencias', c.id) }
  const sanas = r => { r = r || {}; const lim = +r.limite; return { horario: ['fijo', 'anfitrion', 'votacion'].includes(r.horario) ? r.horario : 'fijo', hora: Math.min(23, Math.max(0, r.hora == null ? 20 : +r.hora)),
    frecuencia: [12, 24, 48, 72].includes(+r.frecuencia) ? +r.frecuencia : 24, ventana: ['siempre', 'calendario', 'cerrada'].includes(r.ventana) ? r.ventana : 'calendario',
    presupuesto: ['estandar', 'bajo', 'alto', 'igual'].includes(r.presupuesto) ? r.presupuesto : 'estandar', clausulas: r.clausulas !== false, compras: r.compras !== false, prestamos: r.prestamos !== false, libres: r.libres !== false,
    limite: lim >= 18 && lim <= 40 ? lim : null, temporadas: Math.min(5, Math.max(1, +r.temporadas || 1)), faltas: ['normal', 'estrictas', 'permisivas'].includes(r.faltas) ? r.faltas : 'normal', calendario: r.calendario !== false, inactividad: 'simular' } };
  const codigo = () => { let v; do { v = Array.from({ length: 7 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('') } while (S.comps.some(c => c.codigo === v)); return v };
  function addMiembro(c, u, club) { S.miembros.push({ competencia: c.id, usuario: u, club: club || null, presupuesto: c.presupuesto, listo: false, unido: new Date().toISOString() });
    const n = miembrosDe(c.id).length; act(c.id, 'union', nombre(u) + ' se unió (' + n + '/' + c.equipos.length + ')', u); if (club) act(c.id, 'club', nombre(u) + ' juega con ' + club, u); avisar('comp_miembros', c.id) }
  function transferir(o) { const j0 = S.jugadores.find(x => x.id === o.jugador);
    if (o.de_club) { const c = comp(o.competencia), m = S.miembros.find(x => x.competencia === o.competencia && x.usuario === o.para_usuario && x.club === j0.club); if (!m) throw new E('el jugador ya no es de ese participante');
      if (S.jugadores.filter(x => x.competencia === c.id && x.club === j0.club).length <= 16) throw new E('tu plantel se quedaría con menos de 16 jugadores');
      m.presupuesto = +(+m.presupuesto + +o.monto).toFixed(2); j0.prestado_de = o.tipo === 'prestamo' ? j0.club : null; j0.club = o.de_club; j0.en_venta = null; j0.en_prestamo = null; o.estado = 'aceptada';
      S.ofertas.filter(x => x.jugador === j0.id && x.estado === 'pendiente' && x.id !== o.id).forEach(x => x.estado = 'cancelada');
      act(c.id, 'fichaje', o.de_club + (o.tipo === 'prestamo' ? ' recibe a préstamo a ' : ' compró a ') + j0.nombre + ' (' + o.monto + ' M)', o.para_usuario); avisar('comp_ofertas', c.id); return }
    const j = j0, c = comp(o.competencia), m = S.miembros.find(x => x.competencia === o.competencia && x.usuario === o.de_usuario);
    if (!m.club) throw new E('todavía no tenés club en esta liga'); if (j.club === m.club) throw new E('el jugador ya es tuyo'); if (+m.presupuesto < +o.monto) throw new E('no te alcanza el presupuesto');
    const lim = (c.reglas || {}).limite || 32, nv = S.jugadores.filter(x => x.competencia === c.id && x.club === j.club).length, nc = S.jugadores.filter(x => x.competencia === c.id && x.club === m.club).length;
    if (j.club !== '__libres__' && nv <= 16) throw new E('el club vendedor se quedaría con menos de 16 jugadores'); if (nc >= lim) throw new E('tu plantel ya tiene ' + lim + ' jugadores (límite de la liga)');
    m.presupuesto = +(+m.presupuesto - +o.monto).toFixed(2); const v = S.miembros.find(x => x.competencia === c.id && x.club === j.club); if (v && j.club !== '__libres__') v.presupuesto = +(+v.presupuesto + +o.monto).toFixed(2);
    j.prestado_de = o.tipo === 'prestamo' ? j.club : null; j.club = m.club; j.en_venta = null; j.en_prestamo = null; o.estado = 'aceptada'; S.ofertas.filter(x => x.jugador === j.id && x.estado === 'pendiente' && x.id !== o.id).forEach(x => x.estado = 'cancelada');
    act(c.id, 'fichaje', m.club + ({ prestamo: ' recibe a préstamo a ', clausula: ' pagó la cláusula de ', libre: ' fichó libre a ' }[o.tipo] || ' fichó a ') + j.nombre + ' (' + o.monto + ' M)', o.de_usuario); avisar('comp_ofertas', c.id) }
  /* ---------- negociación (misma fórmula que privado.decidir_ia) ---------- */
  const decidir = (valor, oferta, imp, an, edad, ec, riv, ronda) => { const ref = NEG.referencia({ valor, imp, anos: an, edad, eco: ec, rival: riv }), r = oferta / ref, p = NEG.pAceptar(r);
    if (Math.random() < p) return { t: 'acepta', p }; if (ronda < 3 && r >= .75 && Math.random() < .7) return { t: 'contra', pide: +Math.max(oferta * 1.02, ref * (1.02 + .08 * Math.random())).toFixed(2), p };
    return { t: 'rechaza', p, motivo: r < .75 ? 'la oferta está lejos de lo que vale para el club' : 'el club prefiere no venderlo por ahora' } };
  const importancia = j => { const n = S.jugadores.filter(o => o.competencia === j.competencia && o.club === j.club && o.grl > j.grl).length; return n < 3 ? 'figura' : n < 11 ? 'titular' : 'suplente' };
  const impMundo = m => { const n = Object.values(S.mundo).filter(o => o.club === m.club && o.grl > m.grl).length; return n < 3 ? 'figura' : n < 11 ? 'titular' : 'suplente' };
  const anos = k => 1 + (NEG.hash(k) % 5);
  const eco = (cid, club) => { const L = S.jugadores.filter(x => x.competencia === cid && x.club === club), v = L.length ? L.reduce((a, x) => a + +x.valor, 0) / L.length : 5; return v < .8 ? -1 : v > 15 ? 100 : 20 };
  const rival = (cid, a, b) => { const g = k => { const L = S.jugadores.filter(x => x.competencia === cid && x.club === k).map(x => x.grl).sort((x, y) => y - x).slice(0, 14); return L.reduce((s, x) => s + x, 0) / (L.length || 1) }; return Math.abs(g(a) - g(b)) <= 1.5 };
  function ficharMundo(cid, u, clave, monto, tipo) { const m = S.mundo[clave], mi = S.miembros.find(x => x.competencia === cid && x.usuario === u), c = comp(cid);
    if (+mi.presupuesto < +monto) throw new E('no te alcanza el presupuesto'); if (S.jugadores.filter(x => x.competencia === cid && x.club === mi.club).length >= ((c.reglas || {}).limite || 32)) throw new E('tu plantel ya tiene el límite de jugadores');
    mi.presupuesto = +(+mi.presupuesto - +monto).toFixed(2); S.jugadores.push({ id: S.seq.j++, competencia: cid, club: mi.club, nombre: m.nombre, pos: m.pos, grl: m.grl, edad: m.edad, valor: m.valor, clausula: +(m.valor * 2.5).toFixed(2), prestado_de: tipo === 'prestamo' ? m.club : null, origen: clave, en_venta: null, en_prestamo: null });
    act(cid, 'fichaje', mi.club + (tipo === 'prestamo' ? ' recibe a préstamo a ' : ' fichó a ') + m.nombre + ' de ' + m.club + ' (' + m.liga + ', ' + monto + ' M)', u); avisar('comp_jugadores', cid) }
  function aplicar(o, d) { if (d.t === 'acepta') { if (o.mundo_clave) { ficharMundo(o.competencia, o.de_usuario, o.mundo_clave, o.monto, o.tipo); o.estado = 'aceptada' } else transferir(o); return { id: o.id, estado: 'aceptada', monto: o.monto, p: d.p } }
    if (d.t === 'contra') { o.monto = d.pide; o.turno = o.de_club ? 'vendedor' : 'comprador'; o.ronda++; avisar('comp_ofertas', o.competencia); return { id: o.id, estado: 'contraoferta', monto: d.pide, p: d.p } }
    o.estado = 'rechazada'; avisar('comp_ofertas', o.competencia); return { id: o.id, estado: 'rechazada', motivo: d.motivo, p: d.p } }
  /* ---------- funciones SQL ---------- */
  const RPC = {
    crear_liga(yo, { p }) { const eq = p.equipos; if (!Array.isArray(eq) || eq.length < 2 || eq.length > 40) throw new E('entre 2 y 40 equipos'); if (new Set(eq).size !== eq.length) throw new E('hay equipos repetidos');
      if ((p.descripcion || '').length > 200) throw new E('la descripción tiene más de 200 caracteres'); let club = p.club || null; if (club && !eq.includes(club)) throw new E('tu club tiene que estar entre los equipos');
      for (const e of eq) { const n = p.planteles.filter(j => j.club === e).length; if (n < 14 || n > 40) throw new E('cada club necesita entre 14 y 40 jugadores') }
      if (p.planteles.some(j => !eq.includes(j.club) && j.club !== '__libres__')) throw new E('jugadores de un club que no está en la liga');
      const reglas = sanas(p.reglas), elegir = p.elegir_equipo !== false; if (!club && !elegir) club = eq[Math.floor(Math.random() * eq.length)];
      const c = { id: randomUUID(), creador: yo, nombre: String(p.nombre || 'Liga online').slice(0, 60), tipo: p.tipo === 'torneo' ? 'torneo' : 'liga', codigo: codigo(), formato: p.formato, equipos: eq, plazo_horas: reglas.frecuencia,
        presupuesto: Math.min(1000, Math.max(0, +p.presupuesto || 50)), estado: 'abierta', estado_juego: null, fecha: 0, fecha_limite: null, semilla: null, publica: !!p.publica, logo: p.logo || null, descripcion: (p.descripcion || '').trim() || null,
        temporada: +p.temporada || null, liga_base: p.liga_base || null, reglas, elegir_equipo: elegir, pausada: false, mercado_abierto: reglas.ventana !== 'cerrada', temporada_n: 1, creado: new Date().toISOString(), actualizado: new Date().toISOString() };
      S.comps.push(c);
      p.planteles.filter(j => eq.includes(j.club) || (reglas.libres && j.club === '__libres__')).forEach(j => S.jugadores.push({ id: S.seq.j++, competencia: c.id, club: j.club, nombre: j.nombre, pos: j.pos, grl: Math.round(j.grl), edad: Math.round(j.edad), valor: +(+j.valor).toFixed(2), clausula: reglas.clausulas ? +((j.clausula == null ? j.valor * 2.5 : j.clausula)).toFixed(2) : null, prestado_de: null }));
      act(c.id, 'creada', 'Liga creada por ' + nombre(yo), yo); addMiembro(c, yo, club); return { id: c.id, codigo: c.codigo, club } },
    ver_competencia(yo, { p_codigo }) { const c = S.comps.find(x => x.codigo === String(p_codigo).toUpperCase()); if (!c) return null;
      return { id: c.id, nombre: c.nombre, tipo: c.tipo, estado: c.estado, equipos: c.equipos, formato: c.formato, creador: nombre(c.creador), publica: c.publica, logo: c.logo, descripcion: c.descripcion, temporada: c.temporada, liga_base: c.liga_base, reglas: c.reglas, elegir_equipo: c.elegir_equipo, codigo: c.codigo,
        tomados: miembrosDe(c.id).map(m => ({ club: m.club, usuario: nombre(m.usuario) })) } },
    listar_publicas(yo) { return S.comps.filter(c => c.publica && c.estado === 'abierta' && miembrosDe(c.id).length < c.equipos.length && !esMiembro(c.id, yo))
      .map(c => ({ id: c.id, codigo: c.codigo, nombre: c.nombre, logo: c.logo, temporada: c.temporada, liga_base: c.liga_base, descripcion: c.descripcion, equipos: c.equipos.length, jugadores: miembrosDe(c.id).length, creador: nombre(c.creador), creado: c.creado, elegir_equipo: c.elegir_equipo })) },
    unirse_liga(yo, { p_codigo, p_club }) { const c = S.comps.find(x => x.codigo === String(p_codigo).toUpperCase()); if (!c) throw new E('no hay ninguna liga con ese código');
      if (esMiembro(c.id, yo)) return { id: c.id, ya: true }; if (c.estado !== 'abierta') throw new E('la liga ya empezó'); if (miembrosDe(c.id).length >= c.equipos.length) throw new E('la liga está completa');
      let club = p_club || null; const tom = new Set(miembrosDe(c.id).map(m => m.club));
      if (!c.elegir_equipo) { const lib = c.equipos.filter(x => !tom.has(x)); club = lib[Math.floor(Math.random() * lib.length)] }
      else if (club) { if (!c.equipos.includes(club)) throw new E('ese club no juega esta liga'); if (tom.has(club)) throw new E('ese club ya lo eligió otro') }
      addMiembro(c, yo, club); return { id: c.id, club } },
    elegir_club(yo, { p_comp, p_club }) { const c = comp(p_comp), m = S.miembros.find(x => x.competencia === p_comp && x.usuario === yo); if (!c || !m) throw new E('no jugás esta liga');
      if (!c.elegir_equipo && m.club) throw new E('en esta liga los clubes se asignan al azar'); if (m.club && c.estado !== 'abierta') throw new E('la liga ya empezó: no se puede cambiar de club');
      if (!c.equipos.includes(p_club)) throw new E('ese club no juega esta liga'); if (S.miembros.some(x => x.competencia === p_comp && x.club === p_club && x.usuario !== yo)) throw new E('ese club ya lo eligió otro');
      m.club = p_club; act(p_comp, 'club', nombre(yo) + ' eligió ' + p_club, yo); avisar('comp_miembros', p_comp); return p_club },
    editar_liga(yo, { p_comp, p }) { const c = comp(p_comp); if (!c || c.creador !== yo) throw new E('solo el administrador puede editar la liga'); if ('formato' in p && c.estado !== 'abierta') throw new E('el formato solo se puede cambiar antes de empezar');
      if ((p.descripcion || '').length > 200) throw new E('la descripción tiene más de 200 caracteres'); const reglas = 'reglas' in p ? sanas(Object.assign({}, c.reglas, p.reglas)) : c.reglas;
      const ch = { reglas, plazo_horas: reglas.frecuencia }; ['nombre', 'descripcion', 'logo', 'publica', 'temporada', 'formato'].forEach(k => { if (k in p) ch[k] = p[k] }); if ('tipo' in p && c.estado === 'abierta') ch.tipo = p.tipo;
      if (reglas.ventana === 'cerrada') ch.mercado_abierto = false; else if (reglas.ventana === 'siempre') ch.mercado_abierto = true;
      actualizar(c, ch); act(p_comp, 'edicion', 'El administrador cambió la configuración de la liga', yo); return { ok: true } },
    expulsar(yo, { p_comp, p_usuario }) { const c = comp(p_comp); if (!c || c.creador !== yo) throw new E('solo el administrador puede expulsar'); if (p_usuario === yo) throw new E('no te podés expulsar: pasá la administración primero');
      const m = S.miembros.find(x => x.competencia === p_comp && x.usuario === p_usuario); if (!m) throw new E('ese usuario no está en la liga'); S.miembros = S.miembros.filter(x => x !== m);
      S.ofertas.filter(o => o.competencia === p_comp && o.estado === 'pendiente' && [o.de_usuario, o.para_usuario].includes(p_usuario)).forEach(o => o.estado = 'cancelada');
      act(p_comp, 'salida', nombre(p_usuario) + ' dejó la liga' + (m.club ? ' (' + m.club + ' pasa a la IA)' : ''), p_usuario); avisar('comp_miembros', p_comp); return 'expulsado' },
    pasar_admin(yo, { p_comp, p_usuario }) { const c = comp(p_comp); if (!c || c.creador !== yo) throw new E('solo el administrador puede pasar la administración'); if (!esMiembro(p_comp, p_usuario)) throw new E('ese usuario no está en la liga'); actualizar(c, { creador: p_usuario }); return 'listo' },
    pausar_liga(yo, { p_comp, p_pausa }) { const c = comp(p_comp); if (!c || c.creador !== yo) throw new E('solo el administrador puede pausar la liga'); actualizar(c, Object.assign({ pausada: !!p_pausa }, p_pausa ? { fecha_limite: null } : {})); return p_pausa ? 'pausada' : 'reanudada' },
    borrar_liga(yo, { p_comp }) { const c = comp(p_comp); if (!c || c.creador !== yo) throw new E('solo el administrador puede borrar la liga');
      S.comps = S.comps.filter(x => x !== c); ['miembros', 'jugadores', 'partidos', 'ofertas', 'actividad', 'alineaciones'].forEach(t => S[t] = S[t].filter(r => r.competencia !== p_comp)); return 'borrada' },
    votar_avance(yo, { p_comp }) { const m = S.miembros.find(x => x.competencia === p_comp && x.usuario === yo); if (!m) throw new E('no jugás esta liga'); m.voto = true;
      const L = miembrosDe(p_comp).filter(x => x.club), v = L.filter(x => x.voto).length; act(p_comp, 'voto', nombre(yo) + ' votó para avanzar (' + v + '/' + L.length + ')', yo); return { votos: v, total: L.length } },
    ofertar(yo, { p_comp, p_jugador, p_monto, p_tipo }) { const c = comp(p_comp); let t = p_tipo || 'compra'; if (!c || !esMiembro(p_comp, yo)) throw new E('no jugás esta liga');
      if (c.estado === 'terminada') throw new E('la liga terminó'); if (c.pausada) throw new E('la liga está pausada'); if (!c.mercado_abierto) throw new E('la ventana de fichajes está cerrada');
      const mi = S.miembros.find(x => x.competencia === p_comp && x.usuario === yo).club; if (!mi) throw new E('primero elegí tu club');
      const j = S.jugadores.find(x => x.id === +p_jugador && x.competencia === p_comp); if (!j) throw new E('ese jugador no está en la liga'); if (j.club === mi) throw new E('el jugador ya es tuyo');
      const dueno = (S.miembros.find(x => x.competencia === p_comp && x.club === j.club) || {}).usuario || null, r = c.reglas || {};
      if (j.club === '__libres__') { if (r.libres === false) throw new E('esta liga no tiene mercado de agentes libres'); t = 'libre' } else if (t === 'libre') throw new E('ese jugador no es agente libre');
      if (dueno && ['compra', 'prestamo'].includes(t) && r.compras === false) throw new E('en esta liga no se permiten compras entre participantes'); if (t === 'prestamo' && r.prestamos === false) throw new E('esta liga no permite préstamos');
      if (t === 'clausula' && (r.clausulas === false || j.clausula == null)) throw new E('ese jugador no tiene cláusula'); if (t === 'clausula' && +p_monto < j.clausula) throw new E('la cláusula es de ' + j.clausula + ' M');
      if (t !== 'libre' && !(+p_monto > 0)) throw new E('monto inválido');
      const o = { id: S.seq.o++, competencia: p_comp, de_usuario: yo, para_usuario: ['clausula', 'libre'].includes(t) ? null : dueno, jugador: j.id, monto: +(+p_monto).toFixed(2), tipo: t, estado: 'pendiente', turno: 'vendedor', ronda: 1, creado: new Date().toISOString() }; S.ofertas.push(o); avisar('comp_ofertas', p_comp);
      if (t === 'clausula' || (t === 'libre' && +p_monto >= +(j.valor * 0.2).toFixed(2))) { transferir(o); return { id: o.id, estado: 'aceptada' } }
      if (t === 'libre') { o.estado = 'rechazada'; return { id: o.id, estado: 'rechazada', motivo: 'pide al menos ' + (j.valor * 0.2).toFixed(2) + ' M de prima' } }
      if (!dueno) { const base = t === 'prestamo' ? j.valor * 0.25 : j.valor; return aplicar(o, decidir(base, +p_monto, importancia(j), anos(String(j.id)), j.edad, eco(c.id, j.club), rival(c.id, j.club, mi), 1)) }
      return { id: o.id, estado: 'pendiente' } },
    responder_oferta(yo, { p_oferta, p_acepta }) { const o = S.ofertas.find(x => x.id === +p_oferta); if (!o || o.estado !== 'pendiente') throw new E('la oferta ya no está pendiente');
      const j = S.jugadores.find(x => x.id === o.jugador), dueno = j ? (S.miembros.find(x => x.competencia === o.competencia && x.club === j.club) || {}).usuario : null;
      const quien = o.turno === 'comprador' ? o.de_usuario : dueno; if (quien !== yo) throw new E('solo el dueño del club puede responder');
      if (p_acepta) { if (o.mundo_clave) { ficharMundo(o.competencia, o.de_usuario, o.mundo_clave, o.monto, o.tipo); o.estado = 'aceptada' } else transferir(o); avisar('comp_ofertas', o.competencia); return 'aceptada' }
      o.estado = 'rechazada'; avisar('comp_ofertas', o.competencia); return 'rechazada' },
    contraofertar(yo, { p_oferta, p_monto }) { const o = S.ofertas.find(x => x.id === +p_oferta); if (!o || o.estado !== 'pendiente') throw new E('la oferta ya no está pendiente'); if (!(+p_monto > 0)) throw new E('monto inválido');
      const j = S.jugadores.find(x => x.id === o.jugador), dueno = j ? (S.miembros.find(x => x.competencia === o.competencia && x.club === j.club) || {}).usuario || null : null;
      const quien = o.turno === 'comprador' ? o.de_usuario : dueno; if (quien !== yo) throw new E('no te toca responder esta oferta'); if (o.ronda >= 3) throw new E('ya van 3 rondas: aceptá o rechazá');
      const previo = o.monto; o.monto = +(+p_monto).toFixed(2); o.ronda++; o.turno = o.turno === 'vendedor' ? 'comprador' : 'vendedor'; avisar('comp_ofertas', o.competencia);
      if (o.de_club) { const base = o.tipo === 'prestamo' ? j.valor * .25 : j.valor; const d = decidir(+p_monto, base * (1 + .2 * Math.random()), 'suplente', 3, 26, 20, false, o.ronda); if (d.t === 'contra') d.pide = +(previo + (+p_monto - previo) * .4).toFixed(2); return aplicar(o, d) }
      if (o.mundo_clave) { const m = S.mundo[o.mundo_clave]; const base = o.tipo === 'prestamo' ? m.valor * .25 : m.valor; return aplicar(o, decidir(base, +p_monto, impMundo(m), anos(o.mundo_clave), m.edad, 20, false, o.ronda)) }
      if (j && !dueno) { const base = o.tipo === 'prestamo' ? j.valor * .25 : j.valor; return aplicar(o, decidir(base, +p_monto, importancia(j), anos(String(j.id)), j.edad, eco(o.competencia, j.club), false, o.ronda)) }
      act(o.competencia, 'mercado', 'Contraoferta por ' + (j ? j.nombre : 'un jugador') + ': ' + o.monto + ' M', yo); return { id: o.id, estado: 'pendiente', monto: o.monto, turno: o.turno } },
    poner_en_venta(yo, { p_jugador, p_venta, p_prestamo }) { const j = S.jugadores.find(x => x.id === +p_jugador); if (!j || !S.miembros.some(m => m.competencia === j.competencia && m.usuario === yo && m.club === j.club)) throw new E('ese jugador no es tuyo');
      j.en_venta = p_venta == null ? null : +(+p_venta).toFixed(2); j.en_prestamo = p_prestamo == null ? null : +(+p_prestamo).toFixed(2);
      if (p_venta != null || p_prestamo != null) act(j.competencia, 'mercado', j.club + ' puso a ' + j.nombre + (p_venta != null ? ' en venta (' + j.en_venta + ' M)' : '') + (p_prestamo != null ? ' a préstamo (' + j.en_prestamo + ' M)' : ''), yo); avisar('comp_jugadores', j.competencia); return { ok: true } },
    pedir_ofertas(yo, { p_jugador }) { const j = S.jugadores.find(x => x.id === +p_jugador); if (!j || !S.miembros.some(m => m.competencia === j.competencia && m.usuario === yo && m.club === j.club)) throw new E('ese jugador no es tuyo');
      const c = comp(j.competencia); if (!c.mercado_abierto) throw new E('la ventana de fichajes está cerrada'); if (j.en_venta == null && j.en_prestamo == null) throw new E('primero ponelo en venta o a préstamo');
      if (!S.ofertas.some(o => o.jugador === j.id && o.de_club && o.estado === 'pendiente')) { const t = j.en_venta != null ? 'compra' : 'prestamo', pedido = j.en_venta != null ? j.en_venta : j.en_prestamo, base = t === 'prestamo' ? j.valor * .25 : j.valor;
        const ia = c.equipos.filter(e => !miembrosDe(c.id).some(m => m.club === e)), mundo = [...new Set(Object.values(S.mundo).map(x => x.club))].filter(k => !c.equipos.includes(k)).slice(0, 20);
        ia.concat(mundo).sort(() => Math.random() - .5).slice(0, 3).forEach(k => S.ofertas.push({ id: S.seq.o++, competencia: c.id, de_usuario: null, para_usuario: yo, jugador: j.id, de_club: k, monto: +Math.min(Math.max(base * (.8 + .3 * Math.random()), pedido * (.78 + .25 * Math.random())), base * 1.35).toFixed(2), tipo: t, estado: 'pendiente', turno: 'vendedor', ronda: 1, creado: new Date().toISOString() })); avisar('comp_ofertas', c.id) }
      return S.ofertas.filter(o => o.jugador === j.id && o.de_club && o.estado === 'pendiente').sort((a, b) => b.monto - a.monto).map(o => ({ id: o.id, club: o.de_club, monto: o.monto, tipo: o.tipo, ronda: o.ronda, turno: o.turno })) },
    fichar_mundo(yo, { p_comp, p_clave, p_monto, p_tipo }) { const c = comp(p_comp), t = p_tipo || 'compra'; if (!c || !esMiembro(p_comp, yo)) throw new E('no jugás esta liga'); if (!c.mercado_abierto) throw new E('la ventana de fichajes está cerrada');
      const m = S.mundo[p_clave]; if (!m) throw new E('ese jugador no existe en el juego'); if (c.equipos.includes(m.club)) throw new E('ese club juega la liga: ofertá desde la lista de la liga');
      if (S.jugadores.some(x => x.competencia === p_comp && x.origen === p_clave)) throw new E('ese jugador ya está en la liga'); if (!(+p_monto > 0)) throw new E('monto inválido');
      if (+S.miembros.find(x => x.competencia === p_comp && x.usuario === yo).presupuesto < +p_monto) throw new E('no te alcanza el presupuesto');
      const o = { id: S.seq.o++, competencia: p_comp, de_usuario: yo, para_usuario: null, jugador: null, mundo_clave: p_clave, monto: +(+p_monto).toFixed(2), tipo: t, estado: 'pendiente', turno: 'vendedor', ronda: 1, creado: new Date().toISOString() }; S.ofertas.push(o);
      const base = t === 'prestamo' ? m.valor * .25 : m.valor; return Object.assign(aplicar(o, decidir(base, +p_monto, impMundo(m), anos(p_clave), m.edad, 20, false, 1)), { jugador: m.nombre, club: m.club }) },
    cancelar_oferta(yo, { p_oferta }) { const o = S.ofertas.find(x => x.id === +p_oferta && x.de_usuario === yo && x.estado === 'pendiente'); if (!o) return 'no_existe'; o.estado = 'cancelada'; avisar('comp_ofertas', o.competencia); return 'cancelada' },
    mis_estadisticas_online() { return { competencias: 0, partidas: 0, victorias: 0, empates: 0, derrotas: 0, goles: 0, titulos: 0, amigos: 0 } }
  };
  /* ---------- función liga-online (index.ts) ---------- */
  const semillaPartido = (sec, f, h, a, x) => createHash('sha256').update(`${sec}|${f}|${h}|${a}${x || ''}`).digest('hex');
  const cargar = id => { const c = comp(id); if (!c) throw new E('no existe la competencia', 404); return { c, miembros: miembrosDe(id).filter(m => m.club), jugadores: S.jugadores.filter(j => j.competencia === id).map(j => Object.assign({}, j, { id: Number(j.id) })) } };
  const deLaFecha = (id, fecha, miembros) => { const clubDe = new Map(miembros.map(m => [m.usuario, m.club])); const alineaciones = {}; S.alineaciones.filter(a => a.competencia === id && a.fecha === fecha).forEach(a => { const c = clubDe.get(a.usuario); if (c) alineaciones[c] = a.datos });
    const jugados = {}; S.partidos.filter(p => p.competencia === id && p.fecha === fecha).forEach(p => { jugados[N.clave(p.local, p.visitante)] = { gl: p.gl, gv: p.gv } }); return { jugados, alineaciones } };
  const plazo = c => { const r = c.reglas || {}; const t = N.plazoSiguiente(r, Date.now()); return t ? new Date(t).toISOString() : null };
  const guardarPartido = (id, fecha, p) => { if (S.partidos.some(x => x.competencia === id && x.fecha === fecha && x.local === p.local && x.visitante === p.visitante)) return;
    const fila = { competencia: id, fecha, local: p.local, visitante: p.visitante, gl: p.gl, gv: p.gv, eventos: p.eventos, stats: p.stats, semilla: p.semilla, equipos: p.equipos, neutral: !!p.neutral, jugado: new Date().toISOString() }; S.partidos.push(fila);
    if (miembrosDe(id).some(m => m.club === p.local || m.club === p.visitante)) act(id, 'resultado', `${p.local} ${p.gl} - ${p.gv} ${p.visitante}`); avisar('comp_partidos', id) };
  function iniciar(yo, id) { const c0 = comp(id); const tom = new Set(miembrosDe(id).map(m => m.club)); const lib = c0.equipos.filter(x => !tom.has(x)).sort(() => Math.random() - .5);
    miembrosDe(id).filter(m => !m.club).forEach(m => { m.club = lib.shift(); act(id, 'club', nombre(m.usuario) + ' eligió ' + m.club, m.usuario) });
    const { c, jugadores } = cargar(id); if (c.creador !== yo) throw new E('solo el creador puede empezar', 403); if (c.estado !== 'abierta') throw new E('la competencia ya empezó');
    const err = N.validarFormato(c.formato, c.equipos.length); if (err.length) throw new E('formato inválido: ' + err.join(' '));
    for (const e of c.equipos) if (jugadores.filter(j => j.club === e).length < 11) throw new E(e + ' no tiene 11 jugadores');
    const semilla = randomUUID(); S.secretos[id] = randomUUID() + randomUUID(); const St = N.iniciar({ formato: c.formato, equipos: c.equipos, semilla });
    actualizar(c, { estado: 'en_juego', semilla, estado_juego: St, fecha: 0, fecha_limite: plazo(c), mercado_abierto: N.mercadoAbierto(c.reglas, 0, N.totalFechas(St)) }); return { estado: 'en_juego', fecha: 0, fecha_limite: c.fecha_limite } }
  function avanzarFecha(id, forzado, yo) { const { c, miembros, jugadores } = cargar(id); if (c.estado !== 'en_juego') return { avanzo: false, motivo: 'la competencia no está en juego' }; if (c.pausada) return { avanzo: false, motivo: 'la liga está pausada' };
    if (forzado) { const v = miembros.filter(m => m.voto).length; if (!(yo && c.creador === yo) && !((c.reglas || {}).horario === 'votacion' && v * 2 > miembros.length)) forzado = false }
    const St = c.estado_juego, fecha = c.fecha, { jugados, alineaciones } = deLaFecha(id, fecha, miembros), hum = new Set(miembros.map(m => m.club));
    const pend = N.partidosDeFecha(St).filter(p => (hum.has(p.h) || hum.has(p.a)) && !jugados[N.clave(p.h, p.a)]); const vencido = c.fecha_limite && Date.now() >= Date.parse(c.fecha_limite);
    if (pend.length && !vencido && !forzado) return { avanzo: false, motivo: 'faltan partidos de usuarios', faltan: pend };
    const sec = S.secretos[id]; const { nuevos } = N.avanzar(St, { jugadores, alineaciones, jugados, semillaDe: (h, a, x) => semillaPartido(sec, fecha, h, a, x) });
    nuevos.forEach(p => guardarPartido(id, fecha, p)); let fin = !!St.campeon; const upd = { estado_juego: St, fecha: fecha + 1, estado: fin ? 'terminada' : 'en_juego' };
    if (fin && c.temporada_n < ((c.reglas || {}).temporadas || 1)) { const s2 = randomUUID(); S.secretos[id] = randomUUID() + randomUUID(); S.partidos.filter(p => p.competencia === id).forEach(p => { p.fecha += 1000 * c.temporada_n });
      Object.assign(upd, { estado: 'en_juego', estado_juego: N.iniciar({ formato: c.formato, equipos: c.equipos, semilla: s2 }), semilla: s2, fecha: 0, temporada_n: c.temporada_n + 1, temporada: c.temporada ? c.temporada + 1 : null }); fin = false; act(id, 'temporada', 'Empezó la temporada ' + upd.temporada_n) }
    upd.fecha_limite = fin ? null : plazo(c); if (!fin) upd.mercado_abierto = N.mercadoAbierto(c.reglas, upd.fecha, N.totalFechas(upd.estado_juego));
    actualizar(c, upd); miembrosDe(id).forEach(m => { m.listo = false; m.voto = false }); avisar('comp_miembros', id);
    return { avanzo: true, fecha: upd.fecha, campeon: St.campeon || null, porPlazo: !!(pend.length && vencido), forzado } }
  function jugar(yo, id, alineacion) { const { c, miembros, jugadores } = cargar(id); if (c.estado !== 'en_juego') throw new E('la competencia no está en juego'); if (c.pausada) throw new E('la liga está pausada');
    const yoM = miembros.find(m => m.usuario === yo); if (!yoM) throw new E('no jugás esta competencia', 403); const St = c.estado_juego, fecha = c.fecha;
    const p = N.partidosDeFecha(St).find(x => x.h === yoM.club || x.a === yoM.club); if (!p) return { estado: 'sin_partido', motivo: 'tu club no juega esta fecha' };
    const ya = S.partidos.find(x => x.competencia === id && x.fecha === fecha && x.local === p.h && x.visitante === p.a); if (ya) return { estado: 'jugado', partido: ya };
    const datos = N.validarAlineacion(alineacion, jugadores.filter(j => j.club === yoM.club)); S.alineaciones = S.alineaciones.filter(a => !(a.competencia === id && a.fecha === fecha && a.usuario === yo)); S.alineaciones.push({ competencia: id, fecha, usuario: yo, datos });
    S.miembros.find(m => m.competencia === id && m.usuario === yo).listo = true; avisar('comp_miembros', id);
    const rival = p.h === yoM.club ? p.a : p.h, rivalM = miembros.find(m => m.club === rival), { alineaciones } = deLaFecha(id, fecha, miembros);
    if (rivalM && !alineaciones[rival]) return { estado: 'esperando', rival, motivo: 'tu rival todavía no mandó su alineación' };
    const semilla = semillaPartido(S.secretos[id], fecha, p.h, p.a); const r = N.simularPartidoV3({ semilla, local: p.h, visitante: p.a, neutral: N.neutral(St), jugadores, alineaciones });
    guardarPartido(id, fecha, Object.assign({ local: p.h, visitante: p.a, semilla }, r)); const g = S.partidos.find(x => x.competencia === id && x.fecha === fecha && x.local === p.h && x.visitante === p.a);
    const av = avanzarFecha(id, false); return { estado: 'jugado', partido: g, avance: av } }
  S.tick = () => { const L = S.comps.filter(c => c.estado === 'en_juego' && !c.pausada && c.fecha_limite && Date.parse(c.fecha_limite) < Date.now()); return { revisadas: L.length, resultados: L.map(c => Object.assign({ id: c.id }, avanzarFecha(c.id, false))) } };
  /* ---------- HTTP ---------- */
  const json = (route, code, d) => route.fulfill({ status: code, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: d === undefined ? '' : JSON.stringify(d) });
  const filtrar = (q, rows) => { for (const [k, v] of q) { if (['select', 'order', 'limit', 'on_conflict'].includes(k)) continue; let m;
      if ((m = /^eq\.(.*)$/.exec(v))) rows = rows.filter(r => String(r[k]) === m[1]); else if ((m = /^in\.\((.*)\)$/.exec(v))) { const L = m[1].split(','); rows = rows.filter(r => L.includes(String(r[k]))) } }
    const o = q.find(x => x[0] === 'order'); if (o) { const [k, d] = o[1].split('.'); rows = rows.slice().sort((a, b) => (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0) * (d === 'desc' ? -1 : 1)) }
    const l = q.find(x => x[0] === 'limit'); if (l) rows = rows.slice(0, +l[1]); return rows };
  const TAB = { competencias: 'comps', comp_miembros: 'miembros', comp_jugadores: 'jugadores', comp_partidos: 'partidos', comp_ofertas: 'ofertas', comp_actividad: 'actividad' };
  S.manejar = async route => {
    const req = route.request(), u = new URL(req.url()), p = u.pathname, q = [...u.searchParams.entries()], h = req.headers(), m = req.method();
    if (m === 'OPTIONS') return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    let body = null; try { body = req.postDataJSON() } catch (e) { body = null }
    S.pedidos.push(m + ' ' + p); const yo = S.users.find(x => tok(x) === (h.authorization || '').replace('Bearer ', '')) || null;
    try {
      if (p === '/auth/v1/settings') return json(route, 200, { external: { email: true } });
      if (p === '/auth/v1/token') { const x = u.searchParams.get('grant_type') === 'password' ? S.users.find(v => v.email === body.email && v.pass === body.password) : S.users.find(v => 'r-' + v.id === body.refresh_token);
        return x ? json(route, 200, ses(x)) : json(route, 400, { error_description: 'Invalid login credentials' }) }
      if (p === '/auth/v1/user') return yo ? json(route, 200, ses(yo).user) : json(route, 401, { msg: 'JWT expired' });
      if (p === '/auth/v1/logout') return json(route, 204);
      if (p === '/rest/v1/rpc/usuario_libre') return json(route, 200, !S.perfiles.some(x => x.usuario === body.p_usuario));
      { const pub = /^\/storage\/v1\/object\/public\/logos\/(.+)$/.exec(p); if (pub) { const f = S.archivos[decodeURIComponent(pub[1])]; return route.fulfill({ status: f ? 200 : 404, contentType: f ? f.tipo : 'text/plain', body: f ? f.buf : '' }) } }   // Storage público (las imágenes van sin sesión)
      if (p === '/functions/v1/liga-online' && body && body.accion === 'tick') return json(route, 200, S.tick());   // el tick no necesita sesión (lo llama pg_cron)
      if (!yo) return json(route, 401, { message: 'JWT' });
      const st = /^\/storage\/v1\/object\/(public\/)?logos\/(.+)$/.exec(p);
      if (st) { const ruta = decodeURIComponent(st[2]); if (st[1]) return route.fulfill({ status: S.archivos[ruta] ? 200 : 404, contentType: 'image/webp', body: S.archivos[ruta] ? S.archivos[ruta].buf : '' });
        if (ruta.split('/')[0] !== yo.id) return json(route, 403, { message: 'new row violates row-level security policy' }); S.archivos[ruta] = { buf: req.postDataBuffer(), tipo: h['content-type'] }; return json(route, 200, { Key: 'logos/' + ruta }) }
      if (p.startsWith('/rest/v1/rpc/')) { const f = RPC[p.slice(13)]; if (!f) return json(route, 404, { message: 'función no simulada ' + p }); return json(route, 200, f(yo.id, body || {})) }
      if (p === '/functions/v1/liga-online') { const a = body.accion; if (a === 'tick') return json(route, 200, S.tick()); if (a === 'huella') return json(route, 200, { version: N.VERSION, huella: N.huellaMotores() });
        if (!esMiembro(body.competencia, yo.id)) throw new E('no jugás esta competencia', 403);
        if (a === 'iniciar') return json(route, 200, iniciar(yo.id, body.competencia)); if (a === 'jugar') return json(route, 200, jugar(yo.id, body.competencia, body.alineacion));
        if (a === 'avanzar') return json(route, 200, avanzarFecha(body.competencia, !!body.forzar, yo.id)); throw new E('acción desconocida') }
      const t = p.replace('/rest/v1/', '');
      if (t === 'perfiles') { if (m === 'GET') return json(route, 200, filtrar(q, S.perfiles)); return json(route, 200, []) }
      if (TAB[t]) { if (m !== 'GET') return json(route, 403, { message: 'permission denied for table ' + t });   // escrituras directas: el RLS no deja (todo pasa por funciones)
        let rows = S[TAB[t]].filter(r => esMiembro(t === 'competencias' ? r.id : r.competencia, yo.id)); if (t === 'comp_ofertas') rows = rows.filter(o => o.de_usuario === yo.id || o.para_usuario === yo.id);   // como la política comp_ofertas_leer
        return json(route, 200, JSON.parse(JSON.stringify(filtrar(q, rows)))) }
      if (['guardados', 'logros', 'cuenta_ajustes', 'amistades'].includes(t)) return json(route, m === 'GET' ? 200 : 201, []);
      return json(route, 404, { message: 'no simulado: ' + m + ' ' + p });
    } catch (e) { return json(route, e.status || 400, { message: e.message, error: e.message }) }
  };
  /* Realtime: protocolo Phoenix (phx_join → phx_reply ok; heartbeat; avisos postgres_changes) */
  S.websocket = ws => { const w = { ws, topics: new Set() }; S.sockets.push(w);
    ws.onMessage(msg => { let d; try { d = JSON.parse(String(msg)) } catch (e) { return } S.pedidos.push('WS ' + d.event);
      if (d.event === 'phx_join') { const tk = ((d.payload || {}).access_token) || ''; const u = S.users.find(x => tok(x) === tk); const id = d.topic.replace('realtime:liga-', '');
        if (!u || !esMiembro(id, u.id)) { ws.send(JSON.stringify({ topic: d.topic, event: 'phx_reply', ref: d.ref, payload: { status: 'error', response: { reason: 'sin permiso' } } })); return }
        w.topics.add(d.topic); ws.send(JSON.stringify({ topic: d.topic, event: 'phx_reply', ref: d.ref, payload: { status: 'ok', response: { postgres_changes: [] } } })) }
      else if (d.event === 'heartbeat') ws.send(JSON.stringify({ topic: 'phoenix', event: 'phx_reply', ref: d.ref, payload: { status: 'ok', response: {} } })) });
    ws.onClose(() => { S.sockets = S.sockets.filter(x => x !== w) }) };
  return S;
}
