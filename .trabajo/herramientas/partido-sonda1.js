await crear(); await jugar(3); limpiar(); openMatch(); await esperar(400);
const m = match, c = career;
const corta = o => { const r = {}; for (const k in o) { const v = o[k]; r[k] = v && typeof v === 'object' ? (Array.isArray(v) ? 'Array(' + v.length + ')' : '{' + Object.keys(v).slice(0, 12).join(',') + '}') : v } return r };
let fz = null; try { fz = { o: MCMotor.fuerzas(m, 'o'), r: MCMotor.fuerzas(m, 'r') } } catch (e) { fz = String(e) }
let px = null; try { const P = FX.proximo(); px = P.nx && { d: String(P.nx.d), comp: P.nx.comp, sub: P.nx.sub, opp: P.nx.opp, home: P.nx.home } } catch (e) { px = String(e) }
return { match: corta(m), own0: corta(m.own[0]), own0p: corta(m.own[0].p), riv0: corta(m.riv[0]), ownRoles: m.own.map(e => [e.g, e.role, e.p.name, e.p.rating, typeof effRating === 'function' ? effRating(e.p, e.g) : null, e.p.number]), rivRoles: m.riv.map(e => [e.g, e.role, e.name, e.r, e.rating, e.pos]),
  tacR: m.tacR, v2: { clima: m.v2 && m.v2.clima, cesped: m.v2 && m.v2.cesped, arbitro: m.v2 && m.v2.arbitro, quimica: m.v2 && m.v2.quimica, importancia: m.v2 && m.v2.importancia }, ev: (m.events || []).map(e => [e.title, e.msg]),
  fz, px, liga: LEAGUES[c.country] && LEAGUES[c.country].nombre, form: c.formation, style: c.style, avg: avgRating(), col: [MCEscudo.colores(m.home), MCEscudo.colores(m.away)], div: [MC_DIVR.club.get(m.home), MC_DIVR.club.get(m.away)],
  kit: (() => { try { const k = MCCamisetas.partido(m.home, m.away); return { usa: k.usa, L: [k.local.c1, k.local.c2], V: [k.visita.c1, k.visita.c2] } } catch (e) { return String(e) } })(), stadium: c.stadium, venue: m.venue, badge: clubBadge(m.home, 128).slice(0, 400) };
