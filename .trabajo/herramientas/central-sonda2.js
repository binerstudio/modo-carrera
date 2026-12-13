await crear(); await jugar(3); go('dashboard'); await esperar(300);
const c = career;
let t0 = performance.now(); const d = mcDB(); const t1 = performance.now(); const d2 = mcDB(); const t2 = performance.now();
const li = MC12.leagueInfo(); const teams = li.L.teams.filter(t => t !== c.club);
let best = null; teams.forEach(t => rosterFor(t).forEach(r => { if (r && r[2] && (+r[3] || 30) <= 27 && (!best || r[2] > best.p.rating)) best = { p: { name: r[0], pos: r[1], rating: r[2], age: r[3] }, club: t } }));
const o = d.list.find(x => x.name === best.p.name && x.club === best.club), o2 = d.list.find(x => x.name === best.p.name);
let L = null; try { L = LEAGUES[c.country].nombre } catch (e) { L = 'ERR ' + e.message }
return { ms1: t1 - t0, ms2: t2 - t1, n: d.list.length, best, o: o && { name: o.name, club: o.club, pot: o.potential, value: o.value, pos: o.pos, age: o.age, rating: o.rating, keys: Object.keys(o) }, o2: o2 && o2.club, L, show: mcShowName(best.p.name), money: [mcMoney(6.5), mcMoney(154), mcMoney(0.4)],
  players0: Object.keys(c.players[0]), p0: [c.players[0].name, c.players[0].pos, c.players[0].age, c.players[0].potential],
  deals: c.marketDeals, th: c.transferHistory, lt: typeof MC12.leagueTab, adv: !!document.getElementById('advanced'), clubNews: !!document.querySelector('#clubNews'), cnParent: (document.querySelector('#clubNews') || {}).parentNode && document.querySelector('#clubNews').parentNode.id,
  style: c.style, formation: c.formation };
