await crear(); await jugar(3); limpiar(); go('home'); await esperar(300);
const k = o => { try { return Object.keys(o).join(' ') } catch (e) { return 'ERR ' + e.message } };
const out = {};
out.MC12 = k(MC12);
out.career = Object.keys(career).join(' ');
out.car = { club: career.club, country: career.country, season: career.season, round: career.round, week: career.week, date: career.date, day: career.day };
try { out.seasonTxt = MC12.seasonTxt(career) } catch (e) { out.seasonTxt = 'ERR ' + e.message }
try { out.current = MC12.current() } catch (e) { out.current = 'ERR ' + e.message }
try { const li = MC12.leagueInfo(); out.leagueInfo = { keys: Object.keys(li).join(' '), pos: li.pos, n: (li.t || []).length, t0: (li.t || [])[0] } } catch (e) { out.leagueInfo = 'ERR ' + e.message }
try { out.userFixtures = MC12.userFixtures().slice(0, 5) } catch (e) { out.userFixtures = 'ERR ' + e.message }
try { out.calEvents = MC12.calEvents().slice(0, 6) } catch (e) { out.calEvents = 'ERR ' + e.message }
out.MCTorneos = window.MCTorneos ? k(MCTorneos) : null;
out.MCNube = window.MCNube ? k(MCNube) : null;
out.MCLigas = window.MCLigas ? k(MCLigas) : null;
out.MCOnline = window.MCOnline ? k(MCOnline) : null;
out.MCTitulos = window.MCTitulos ? k(MCTitulos) : null;
out.MCFed = window.MCFed ? k(MCFed) : null;
out.MCFedUI = window.MCFedUI ? k(MCFedUI) : null;
out.MCCuenta = window.MCCuenta ? k(MCCuenta) : null;
out.FX = k(FX);
out.MCMov = window.MCMov ? k(MCMov) : null;
out.ls = Object.keys(localStorage).map(x => x + ':' + localStorage.getItem(x).length);
out.MC10 = window.MC10 ? k(MC10) : null;
out.regArg = [MC10.regOf('Argentina'), (LEAGUES.Argentina || {}).reg, MC10.regOf('España'), MC10.regOf('México'), MC10.regOf('Japón'), MC10.regOf('Estados Unidos')];
out.nLeagues = Object.keys(LEAGUES).length; out.nClubsKeys = Object.keys(CLUBS).length;
out.leaguesSample = Object.keys(LEAGUES).slice(0, 40);
out.LEAGUE_Arg = LEAGUES.Argentina;
return out;
