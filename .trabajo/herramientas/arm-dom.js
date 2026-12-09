await crear(); limpiar(); go('dashboard'); await esperar(300);
const h = document.querySelector('body>header');
const R = e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };
return { header: h.outerHTML.replace(/<svg[\s\S]*?<\/svg>/g, '<svg…/>').slice(0, 3000),
  nav: [...document.querySelectorAll('nav.nav>*')].map(b => b.tagName + '.' + b.className + '[' + (b.dataset.go || '') + '] ' + getComputedStyle(b).display + ' ' + R(b)),
  navPadre: document.querySelector('nav.nav').parentNode.tagName, main: R(document.querySelector('main')), help: R(document.getElementById('fxHelp')),
  mainHijos: [...document.querySelector('main').children].map(c => c.tagName + '#' + c.id + '.' + c.className).slice(0, 30) };
