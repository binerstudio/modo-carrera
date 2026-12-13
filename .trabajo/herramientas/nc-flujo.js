const r = {};
// 1) camino de las pruebas
go('newcareer'); const c = document.getElementById('country'); c.value = 'España'; fillClubs(); document.getElementById('clubChoice').value = 'Real Madrid'; createCareer();
r.prueba = [career && career.club, career && career.country, document.querySelector('.page.active').id];
localStorage.clear(); career = null; go('home'); await esperar(200);
// 2) con el dibujo nuevo: elegir Boca, Difícil, nombre, Empezar
go('newcareer'); MC12.ncR('Sudamérica'); MC12.ncC('Argentina'); await esperar(100);
const b = [...document.querySelectorAll('#enNC .en-ck')].find(x => x.querySelector('b').textContent === 'Boca Juniors'); b.click(); await esperar(50);
[...document.querySelectorAll('#enNC .en-dif a')].find(a => a.textContent === 'Difícil').click(); await esperar(50);
const m = document.querySelector('#enNC .en-in input'); m.value = 'Prueba DT'; m.dispatchEvent(new Event('input', { bubbles: true }));
r.antes = [document.getElementById('difficulty').value, document.getElementById('manager').value, document.querySelector('#enNC .en-clb h2').textContent];
// buscador
const q = document.getElementById('enNCq'); q.value = 'boca'; q.dispatchEvent(new Event('input', { bubbles: true })); await esperar(400);
r.busca = [...document.querySelectorAll('#enNC .en-ck b')].map(x => x.textContent).slice(0, 5); r.qval = q.value;
q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); await esperar(400);
r.trasBorrar = document.querySelectorAll('#enNC .en-ck').length;
document.querySelector('#enNC .en-clb .en-btn').click(); await esperar(300);
r.empezo = [career && career.club, career && career.difficulty, career && career.manager, document.querySelector('.page.active').id];
return r;
