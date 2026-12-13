await MCTorneos.listo(); const ar = CLUBS.Argentina, pedir = (l, n) => l.filter(c => ar.includes(c)).concat(ar).filter((c, i, x) => x.indexOf(c) === i).slice(0, n);
let T = MCTorneos.crear({ nombre: 'Liga de Amigos', tipo: 'liga', ruedas: 2, equipos: pedir(['Vélez Sarsfield', 'Talleres', 'Lanús', 'Huracán'], 10), club: 'Vélez Sarsfield', premios: ['Copa'] }); for (let i = 0; i < 6; i++) MCTorneos.jugarFecha(T.id);
T = MCTorneos.crear({ nombre: 'Copa de Verano', tipo: 'ko', koPartidos: 1, finalPartidos: 1, equipos: pedir(['River Plate', 'Boca Juniors', 'Racing Club', 'Independiente'], 8), club: 'River Plate', premios: ['Copa'] }); MCTorneos.jugarFecha(T.id);

const L=MCTorneos.leer().lista;MCTorneos.duplicar(L[0].id);MCTorneos.duplicar(L[1].id);const X=MCTorneos.leer().lista;X[0].archivado=true;MCTorneos.actualizar(X[0]);go('home');MCTorneos.abrir();await esperar(500);
