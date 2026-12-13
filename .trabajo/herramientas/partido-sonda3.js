await crear(); await jugar(3); limpiar(); try { match.finished = true } catch (e) { }
/* sin la previa de por medio: createMatch directo */
createMatch(); const m = match;
const antes = { own: m.own.map(e => !!e._at), riv: m.riv.map(e => !!e._at), v3: !!m.v3 };
return { antes: [antes.own.filter(Boolean).length, antes.riv.filter(Boolean).length, antes.v3], grl: [m.grlO, m.grlR] };
