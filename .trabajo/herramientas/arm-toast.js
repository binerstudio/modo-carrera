await crear(); limpiar(); await esperar(200);
FX.guardar(); await esperar(350);
const nav = document.querySelector('nav.nav').getBoundingClientRect(), help = document.querySelector('#fxHelp').getBoundingClientRect();
const ts = [...document.querySelectorAll('body>*')].filter(e => /toast|aviso/i.test(e.id + ' ' + e.className) && e.getBoundingClientRect().height > 0).map(e => { const r = e.getBoundingClientRect(); return [e.id + '.' + e.className, Math.round(r.top), Math.round(r.bottom), (e.innerText || '').slice(0, 30)]; });
return { ts, navTop: Math.round(nav.top), helpTop: Math.round(help.top), alto: innerHeight };
