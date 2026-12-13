const r = {};
r.webdriver = navigator.webdriver; r.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; r.MC_MOV_OFF = window.MC_MOV_OFF;
r.htmlClass = document.documentElement.className; r.bodyClass = document.body.className;
r.inicio = { st: [...document.querySelectorAll('#miH .st > *')].map(e => e.tagName + '.' + e.className), botones: [...document.querySelectorAll('#miH button, #miH a')].map(b => b.className || b.tagName),
  txt: !!document.querySelector('#miH .txt'), w: !!document.querySelector('#miH .w'), mcNom: !!document.querySelector('#miH .mc-nom svg.mc-tit'), fondoBody: getComputedStyle(document.body).backgroundColor, antes: getComputedStyle(document.body, '::before').backgroundImage,
  helpEnInicio: (() => { const h = document.getElementById('fxHelp'); return h ? { html: h.innerHTML.replace(/<svg[\s\S]*?<\/svg>/g, '<svg/>').slice(0, 600), display: getComputedStyle(h).display, top: Math.round(h.getBoundingClientRect().top) } : null })(),
  b1: Math.round(document.querySelector('#miH .bts .b1').getBoundingClientRect().height), h1: getComputedStyle(document.querySelector('#miH h1')).fontSize };
await crear(); await jugar(3); go('dashboard'); limpiar(); await esperar(400);
const nav = document.querySelector('.nav'), cs = getComputedStyle(nav), nr = nav.getBoundingClientRect();
r.carrera = { navSel: nav.tagName + '.' + nav.className, display: cs.display, position: cs.position, top: Math.round(nr.top), bottom: Math.round(nr.bottom), alto: Math.round(nr.height), overflowX: cs.overflowX, scrollW: nav.scrollWidth, clientW: nav.clientWidth,
  botones: [...nav.querySelectorAll('[data-go]')].map(b => b.dataset.go + ':' + (b.dataset.fx || '') + ':' + Math.round(b.getBoundingClientRect().width)),
  header: (() => { const h = document.querySelector('body>header'); return h ? { display: getComputedStyle(h).display, sim: !!h.querySelector('svg.mc-sim'), nom: !!h.querySelector('.mc-nom svg.mc-tit'), xclub: !!h.querySelector('.x-club'), alto: Math.round(h.getBoundingClientRect().height) } : null })(),
  help: [...document.querySelectorAll('#fxHelp button,#fxHelp a')].map(b => b.textContent.trim().replace(/\s+/g, ' ')), helpKeys: [...document.querySelectorAll('#fxHelp .k, #fxHelp kbd, #fxHelp i, #fxHelp b')].map(k => k.textContent.trim()),
  hubPan: [...document.querySelectorAll('#fxHub > *, #fxHub .fx-panel')].slice(0, 14).map(e => e.className), legacyVisible: (() => { const d = document.getElementById('dashboard'); return [...d.children].map(c => (c.id || c.className).toString().slice(0, 30) + ':' + getComputedStyle(c).display) })() };
openMatch(); await esperar(500);
r.previa = { fxPrev: !!document.getElementById('fxPrev'), navDisplay: getComputedStyle(document.querySelector('.nav')).display, page: document.body.dataset.page, matchChildren: [...document.getElementById('match').children].map(c => (c.id || c.className).toString().slice(0, 30) + ':' + getComputedStyle(c).display).slice(0, 12) };
return r;
