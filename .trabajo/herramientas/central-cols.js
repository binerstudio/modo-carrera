await crear(); await jugar(3); go('dashboard'); await esperar(1500); limpiar();
const R = e => { const r = e.getBoundingClientRect(); return [r.left, r.width].map(v => Math.round(v * 100) / 100) };
const t = document.querySelector('#fxHub .en-tb'), p = t.closest('.en-p');
return { panel: R(p), tabla: R(t), th: [...t.querySelectorAll('tr:first-child th')].map(R), td: [...t.querySelectorAll('tr:nth-child(2) td')].map(R), tdYo: [...t.querySelectorAll('tr.en-yo td')].map(R),
  layout: getComputedStyle(t).tableLayout, nombres: [...t.querySelectorAll('td:nth-child(2)')].filter(x => x.getClientRects().length).map(x => x.textContent.trim()).join('|') };
