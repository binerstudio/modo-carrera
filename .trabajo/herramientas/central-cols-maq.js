const R = e => { const r = e.getBoundingClientRect(); return [r.left, r.width].map(v => Math.round(v * 100) / 100) };
const t = document.querySelector('.tb'), p = t.closest('.p');
return { panel: R(p), tabla: R(t), th: [...t.querySelectorAll('tr:first-child th')].map(R), td: [...t.querySelectorAll('tr:nth-child(2) td')].map(R), tdYo: [...t.querySelectorAll('tr.yo td')].map(R),
  layout: getComputedStyle(t).tableLayout, nombres: [...t.querySelectorAll('td:nth-child(2)')].map(x => x.textContent.trim()).join('|') };
