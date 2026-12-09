await crear(); limpiar(); await esperar(600);
document.querySelector('nav.nav [data-go="squad"]').click(); await esperar(900); limpiar();
const s = document.querySelector('#enSub'), a = {}; a.oscuro = [s.querySelector('.en-ind').style.boxShadow, document.querySelector('nav.nav .en-ind').style.backgroundColor];
document.documentElement.classList.add('mc-claro'); await esperar(700);
a.claro = [s.querySelector('.en-ind').style.boxShadow, document.querySelector('nav.nav .en-ind').style.backgroundColor, getComputedStyle(document.querySelector('nav.nav .fx-on')).color];
return a;
