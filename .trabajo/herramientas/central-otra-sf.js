const PAIS = 'España · Segunda Federación · Grupo 5', CLUB = '*';
const avisos = []; const w0 = console.warn; console.warn = function () { avisos.push([...arguments].map(String).join(' ').slice(0, 200)); return w0.apply(console, arguments) };
go('newcareer'); await esperar(300);
{ const c = document.getElementById('country'); c.value = PAIS; fillClubs(); const cl = document.getElementById('clubChoice'); const ops = [...cl.options].map(o => o.value); window.__club = CLUB === '*' ? ops.slice().sort((a, b) => b.length - a.length)[0] : CLUB; }
await crear(PAIS, window.__club); await jugar(2); go('dashboard'); await esperar(1800); limpiar(); document.querySelectorAll('.mcLogroToast,.ctoast,.x-toast').forEach(x => x.remove());
const h = document.getElementById('fxHub'), R = e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), Math.round(r.width), Math.round(r.height)] };
const tb = h.querySelector('.en-ctb'), t = h.querySelector('.en-tb');
return { club: career.club, pais: career.country, avisos: avisos.filter(a => /FX|hub/i.test(a)), liga: (t.querySelector('th:nth-child(2)') || {}).textContent, filas: t.querySelectorAll('tr').length - 1, yo: t.querySelectorAll('tr.en-yo').length,
  panelTabla: R(tb), tabla: R(t), desbordaTabla: t.scrollWidth > tb.clientWidth + 1 || R(t)[1] > R(tb)[1] + 1,
  dias: [...h.querySelectorAll('.en-day .en-ev span')].map(x => x.textContent).join(' | '), seguir: (h.querySelector('.en-seg .en-nm') || {}).textContent + ' · ' + (h.querySelector('.en-seg .en-cl') || {}).textContent,
  tiles: [...h.querySelectorAll('.en-c3 .en-ts')].map(x => x.textContent).join(' | '), doc: [document.documentElement.scrollWidth, innerWidth, document.documentElement.scrollHeight, innerHeight],
  cols: [...t.querySelectorAll('tr:first-child th')].map(x => Math.round(x.getBoundingClientRect().width * 10) / 10).join('/'), tope: getComputedStyle(t.querySelector('td:nth-child(2)>span:last-child')).maxWidth,
  cortados: [...t.querySelectorAll('td:nth-child(2)>span:last-child')].filter(x => x.getClientRects().length && x.scrollWidth > x.clientWidth + 1).map(x => x.textContent).join(' | '),
  segCl: (e => e ? R(e).concat(Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)) + ' líneas') : null)([...h.querySelectorAll('.en-seg .en-cl')].find(x => x.getClientRects().length)),
  segNums: (e => e ? [Math.round(e.getBoundingClientRect().bottom), Math.round(e.closest('.en-seg').getBoundingClientRect().bottom)] : null)([...h.querySelectorAll('.en-seg .en-nums')].find(x => x.getClientRects().length)),
  fuera: [...h.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1) }).length };
