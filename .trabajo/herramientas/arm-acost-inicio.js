limpiar(); await esperar(300);
const R = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x|0, r.y|0, r.width|0, r.height|0, getComputedStyle(e).display, getComputedStyle(e).position]; };
return { html: document.documentElement.className, top: R('#miH .top'), tabs: R('#miH .fx-tabs'), miH: R('#miH'), main: R('main'), help: R('#fxHelp'), docH: document.documentElement.scrollHeight, docW: document.documentElement.scrollWidth, body: document.body.className };
