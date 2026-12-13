window.VARIANTE='vacio';
await crear(); await jugar(3);
const c = career;
/* movimientos y ofertas de prueba (solo en esta página; no se guarda nada en el repo) */
c.transferHistory.push({ name: 'Jugador Vendido', detail: 'SALIDA a Boca Juniors · +€4,2 M' }, { name: c.players[7].name, detail: 'PRÉSTAMO · €1 M' }, { name: c.players[5].name, detail: 'ENTRADA · $6M' });
c.marketDeals.push({ player: c.players[3].name, kind: 'Oferta recibida', status: 'PENDIENTE', detail: 'Lanús ofrece €3 M' }, { player: c.players[4].name, kind: 'Oferta recibida', status: 'PENDIENTE', detail: 'Racing Club ofrece €2 M' });
if (window.VARIANTE === 'foto') { window.MCPack = window.MCPack || {}; MCPack.cara = () => 'assets/ui/jugador-busto-m.webp' }
if (window.VARIANTE === 'vacio') { MC12.calEvents = () => []; window.rosterFor = () => []; c.inbox = []; MC12.news = () => [] }
if (window.VARIANTE === 'largo') { c.inbox.unshift('Mensaje larguísimo de la directiva que no entra en una sola línea de la barra del correo porque sigue y sigue y sigue y sigue y sigue y sigue y sigue y sigue y sigue y sigue y sigue y sigue y sigue y sigue y sigue y sigue'); const o = MC12.news; MC12.news = () => o().map(n => Object.assign({}, n, { title: n.title + ' y después una frase muy larga para ver cómo se corta el titular en la tarjeta de noticias de la central' })) }
go('dashboard'); await esperar(1800); limpiar(); document.querySelectorAll('.mcLogroToast,.ctoast,.x-toast').forEach(x => x.remove());
if (window.CLARO) { document.documentElement.classList.add('mc-claro') }
const H = document.getElementById('fxHub');
return { mv: H.querySelector('.en-mv') ? H.querySelector('.en-mv').innerText : null, badges: H.querySelector('.en-badges').innerText, doc: [document.documentElement.scrollWidth, innerWidth, document.documentElement.scrollHeight, innerHeight] };
