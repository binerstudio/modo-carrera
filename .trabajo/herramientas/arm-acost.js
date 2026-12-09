await crear(); limpiar(); await esperar(300);
const R = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x|0, r.y|0, r.width|0, r.height|0, getComputedStyle(e).display]; };
return { html: document.documentElement.className, z: getComputedStyle(document.documentElement).getPropertyValue('--en-z'), header: R('body>header'), nav: R('nav.nav'), main: R('main'), help: R('#fxHelp'), page: R('.page.active'), docH: document.documentElement.scrollHeight, docW: document.documentElement.scrollWidth, iw: innerWidth };
