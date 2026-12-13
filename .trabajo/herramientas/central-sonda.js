await crear(); await jugar(3); go('dashboard'); await esperar(400);
const c = career; const li = MC12.leagueInfo();
const P = FX.proximo();
return {
  keys: Object.keys(c).slice(0, 120),
  inbox: (c.inbox || []).slice(0, 4), inboxN: (c.inbox || []).length,
  sinLeer: FX.sinLeer && FX.sinLeer(),
  th: (c.transferHistory || []).slice(-3), negos: c.negos, offers: c.offers,
  news: (MC12.news ? MC12.news() : []).slice(0, 4),
  liKeys: li && Object.keys(li), pos: li && li.pos, row: li && li.t && li.t[0], L: li && li.L && Object.keys(li.L), Lname: li && li.L && li.L.name,
  nx: P && P.nx, cur: P && P.cur, evN: P && P.ev.length, ev3: P && P.ev.slice(0, 6).map(e => ({ d: e.d.toISOString().slice(0, 10), comp: e.comp, sub: e.sub, opp: e.opp, played: e.played })),
  ros: rosterFor('Racing Club').slice(0, 2), sq: (c.squad || []).slice(0, 1),
  tact: { formation: c.formation, tactic: c.tactic, style: c.style, mentality: c.mentality },
  board: c.board, budget: c.budget, money: window.mcMoney && mcMoney(c.budget),
  round: c.round, season: c.season,
  fns: ['mcFichaJugador', 'mcMoney', 'clubBadge', 'MCClub', 'MCNoticias', 'MCCal', 'MCCantera', 'mcAbbr', 'abbr', 'shortName', 'clubShort', 'MCMov'].map(n => n + ':' + typeof window[n]),
  dash: [...document.getElementById('dashboard').children].map(e => e.tagName + '#' + e.id + '.' + e.className + ' ' + getComputedStyle(e).display),
};
