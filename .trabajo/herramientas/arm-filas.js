await crear(); limpiar();
const vis = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 4 && r.height > 4 && c.display !== 'none' && c.visibility !== 'hidden' };
const SEL = '[role=tablist],.tabs1,.tbs,.tabs,.tt,.tb1,.tb2,.m12-tabs,.st,.bt,.ecTabs,.ftabs';
const filas = () => [...document.querySelectorAll('.page.active ' + SEL.split(',').join(',.page.active '))].filter(vis).map(e => { const r = e.getBoundingClientRect(); return (e.id ? '#' + e.id : '') + '.' + String(e.className).replace(/\s+/g, '.') + ' @' + Math.round(r.top) + ' <' + (e.closest('[id]') || {}).id + '> : ' + [...e.querySelectorAll('button,a')].filter(vis).map(b => b.textContent.trim().slice(0, 16) + (/(^|\s)(on|active)(\s|$)/.test(b.className) ? '*' : '')).join(' | ') });
const out = {};
const P = { squadXi: () => MC12.sqView('xi'), squadList: () => MC12.sqView('list'), tactics: () => go('tactics'), training: () => go('training'), scorers: () => MC12.lg('scorers'),
  market: () => go('market'), wish: () => MC12.k2Tab('wish'), sell: () => MC12.k2Tab('sell'), deals: () => MC12.k2Tab('deals'), hist: () => MC12.k2Tab('hist'), negos: () => go('negos'),
  board: () => go('board'), news: () => go('news'), more: () => go('more'), table: () => MC12.lg('table'), results: () => MC12.lg('results'), calendar: () => MC12.lg('calendar'), cup: () => MC12.lg('cup'), world: () => go('world'), advanced: () => go('advanced'), player: () => { go('squad'); try { openPlayer(0) } catch (e) { } } };
for (const k in P) { try { P[k]() } catch (e) { out[k] = 'ERROR ' + e.message; continue } await esperar(150);
  let mt = '', lv = ''; try { mt = marketTab } catch (e) { } try { lv = leagueView } catch (e) { }
  out[k] = { page: (document.querySelector('.page.active') || {}).id, mt, lv, sq: MC12.sqMode && MC12.sqMode(), navOn: [...document.querySelectorAll('nav.nav>*')].filter(vis).filter(b => /(^|\s)(active|fx-on)(\s|$)/.test(b.className)).map(b => b.dataset.go + ':' + b.className), filas: filas() } }
return out;
