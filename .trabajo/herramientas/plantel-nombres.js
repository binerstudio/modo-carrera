await crear(); limpiar(); go('squad'); MC12.sqView('xi'); await esperar(300);
const nm = document.querySelector('#enPl .en-cards .en-card .en-nm'), cs = getComputedStyle(nm), disp = nm.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
const s = document.createElement('span'); s.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;text-transform:uppercase;font-family:' + cs.fontFamily + ';font-weight:700'; document.body.appendChild(s);
const med = (t, fs, ls) => { s.style.fontSize = fs + 'px'; s.style.letterSpacing = ls; s.textContent = t; return +s.getBoundingClientRect().width.toFixed(1) };
const N = ['Arambarri', 'Centurión', 'Bellingham', 'Tchouaméni', 'Mastantuono', 'Szoboszlai', 'Mac Allister', 'Alexander-Arnold', 'Lewandowski', 'Calhanoglu', 'Kvaratskhelia', 'Wirtz'];
const base = parseFloat(cs.fontSize);
/* cuántos jugadores de la base tienen apellido corto de 10 letras o más (los que hoy se cortan) */
let tot = 0, l10 = 0, l12 = 0, l14 = 0; const visto = new Set();
const cuenta = n => { if (visto.has(n)) return; visto.add(n); const k = MC12.short(n).length; tot++; if (k >= 10) l10++; if (k >= 12) l12++; if (k >= 14) l14++ };
try { career.players.forEach(p => cuenta(p.name)) } catch (e) { }
let fuente = 'solo el plantel';
try { const D = window.MC_DB || window.DB || window.PLAYERS; if (D) { fuente = 'base'; (Array.isArray(D) ? D : Object.values(D)).flat(3).forEach(p => p && p.name && cuenta(p.name)) } } catch (e) { }
try { if (typeof clubsData !== 'undefined') { fuente = 'clubsData'; Object.values(clubsData).flat(3).forEach(p => p && p.name && cuenta(p.name)) } } catch (e) { }
return { disponible: disp, fuenteBase: base, ls: cs.letterSpacing, anchos: N.map(n => `${n} (${n.length}): hoy ${med(n, base, cs.letterSpacing)} · ${base - 1}px sin interletra ${med(n, base - 1, '0')} · ${base - 1.5}px ${med(n, base - 1.5, '0')}`), jugadores: { fuente, tot, l10, l12, l14 } }
