await MCTorneos.listo(); const ar = CLUBS.Argentina, pedir = (l, n) => l.filter(c => ar.includes(c)).concat(ar).filter((c, i, x) => x.indexOf(c) === i).slice(0, n);
let T = MCTorneos.crear({ nombre: 'Liga de Amigos', tipo: 'liga', ruedas: 2, equipos: pedir(['Vélez Sarsfield', 'Talleres', 'Lanús', 'Huracán'], 10), club: 'Vélez Sarsfield', premios: ['Copa'] }); for (let i = 0; i < 6; i++) MCTorneos.jugarFecha(T.id);
T = MCTorneos.crear({ nombre: 'Copa de Verano', tipo: 'ko', koPartidos: 1, finalPartidos: 1, equipos: pedir(['River Plate', 'Boca Juniors', 'Racing Club', 'Independiente'], 8), club: 'River Plate', premios: ['Copa'] }); MCTorneos.jugarFecha(T.id);
go('home'); MCTorneos.abrir(); await esperar(600);
const P = s => s.replace(/(^|[\s,(>])\.([a-z])/g, '$1.en-$2');
const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };
const q = s => document.querySelector('#mcTor ' + P(s)), qa = s => [...document.querySelectorAll('#mcTor ' + P(s))];
const F = e => { if (!e) return null; const c = getComputedStyle(e); return c.fontWeight + ' ' + c.fontSize + '/' + c.lineHeight + ' ls' + c.letterSpacing + ' ' + c.color }
return { main: R(q('.main')), sh: R(q('.sh')), tt: R(q('.sh .tt')), ttf: F(q('.sh .tt')), ts: R(q('.sh .ts')), tsf: F(q('.sh .ts')), rt: R(q('.sh .rt')), btn: R(q('.sh .rt .btn')), btnf: F(q('.sh .rt .btn')), lbl: qa('.lbl').map(R), lblf: F(q('.lbl')), tcs: R(q('.tcs')), tc: qa('.tc').map(R),
 h4: R(q('.tc h4')), h4f: F(q('.tc h4')), sm: R(q('.tc>small')), smf: F(q('.tc>small')), tag: R(q('.tc .tag')), tagf: F(q('.tc .tag')), crs: R(q('.tc .crs')), img: R(q('.tc .crs img')), mt: R(q('.tc .mt')), sm2: R(document.querySelector('#mcTor .en-tcl small')), cbtn: qa('.tc .btn').map(R), cbtnf: F(q('.tc .btn')),
 nb: R(q('.tc.new b')), ns: R(q('.tc.new span')), fq: R(q('.fq')), fqp: qa('.fq .p').map(R), fqi: R(q('.fq .i')), fqf: F(q('.fq .p')), fqs: F(q('.fq small')) };
