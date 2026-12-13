await crear(); await jugar(4); limpiar();
const k = new Set(); career.players.forEach(p => Object.keys(p).forEach(x => k.add(x)));
return { camposJugador: [...k].sort().join(' '), camposCarrera: Object.keys(career).sort().join(' '), historia: JSON.stringify(career.history.slice(-1)[0]) }
