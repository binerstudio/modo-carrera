await crear(); await jugar(3); limpiar(); openMatch(); await esperar(400);
const m = match; const a = [m.home, m.away, m.venue, m.compLabel, career.round];
const P = FX.proximo(); const b = [m.home, m.away, m.venue, match === m, match.away, match.venue];
const fx = MC12.userFixtures().map(f => [f.r, f.opp, f.home, f.played]).slice(0, 6);
const d = Object.getOwnPropertyDescriptor(m, 'venue');
return { a, b, fx, d: d && Object.keys(d), nx: P.nx && [P.nx.opp, P.nx.home, P.nx.sub], opp: typeof opponent === 'function' ? opponent() : null, ven: typeof mcVenue === 'function' ? mcVenue() : null };
