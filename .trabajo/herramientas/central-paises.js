go('newcareer'); await esperar(400);
const c = document.getElementById('country'), out = { paises: [...c.options].map(o => o.value).slice(0, 40) };
for (const p of ['España', 'Inglaterra', 'Alemania', 'Brasil']) { if ([...c.options].some(o => o.value === p)) { c.value = p; fillClubs(); out[p] = [...document.getElementById('clubChoice').options].map(o => o.value).sort((a, b) => b.length - a.length).slice(0, 4) } }
return out;
