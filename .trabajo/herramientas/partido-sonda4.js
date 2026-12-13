await crear();
const r = {};
r.river = clubBadge('River Plate', 128);
r.racing = clubBadge('Racing Club', 34);
let raro = ''; try { const L = MC12.leagueInfo().L.teams; raro = L.find(t => !/img/.test(clubBadge(t, 30))) || '' } catch (e) { raro = 'err ' + e.message }
r.sinEscudo = raro; r.gen = raro ? clubBadge(raro, 30).slice(0, 400) : '';
r.inventado = clubBadge('Club Inventado FC', 40).slice(0, 600);
r.lg = MC12.lgName(career.country);
return r;
