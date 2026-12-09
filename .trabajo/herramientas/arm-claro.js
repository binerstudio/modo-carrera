await crear(); limpiar(); document.documentElement.classList.add('mc-claro'); go('squad'); await esperar(500); limpiar();
const c = s => { const e = document.querySelector(s); return e ? [getComputedStyle(e).color, getComputedStyle(e).backgroundColor] : null; };
return { nav: c('nav.nav .fx-on'), sub: c('#enSub .en-on'), help: c('#fxHelp'), chip: c('#homeCoins') };
