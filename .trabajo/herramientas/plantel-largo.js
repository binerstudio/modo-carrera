await crear(); limpiar(); go('squad'); MC12.sqView('xi'); await esperar(300);
/* el apellido más largo que da MC12.sur entre los jugadores de la carrera y del mundo (los nombres son los de la base) */
let peor = '', cuantos = 0;
const ver = n => { const s = MC12.sur(n); cuantos++; if (s.length > peor.length) peor = s; return s };
career.players.forEach(p => ver(p.name));
try { Object.values(typeof WORLD !== 'undefined' ? WORLD : {}).forEach(L => (L.clubs || L || []).forEach && (L.clubs || L).forEach(c => (c.players || []).forEach(p => ver(p.name)))) } catch (e) { }
try { (career.world || career.clubs || []).forEach(c => (c.players || c.squad || []).forEach(p => ver(p.name))) } catch (e) { }
const propio = career.players.map(p => MC12.sur(p.name)).sort((a, b) => b.length - a.length).slice(0, 3);
/* prueba local: al elegido se le pone un nombre largo de verdad (Alexander-Arnold tiene 16 letras) */
const i = innerWidth <= 600 ? 6 : 9; career.players[i].name = 'Trent Alexander-Arnold'; career.players[i].nat = 'República Dominicana';
MC12.q2Sel(i === 9 ? 8 : 7); await esperar(150); MC12.q2Sel(i); await esperar(400); limpiar();
document.querySelectorAll('.ctoast,.mcLogroToast,.x-toast,#ndAviso').forEach(x => x.remove());
const q = s => document.querySelector('#enPl ' + s), r = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round) };
const h2 = q('.en-hero h2'), dia = q('.en-dia'), hero = q('.en-hero'), meta = q('.en-meta'), st3 = q('.en-st3'), nm = q('.en-card.en-on .en-nm');
return { peor, cuantos, propio, sur: h2.textContent, h2: r(h2), h2Lineas: Math.round(h2.getBoundingClientRect().height / parseFloat(getComputedStyle(h2).lineHeight)), rombo: r(dia), hero: r(hero), meta: r(meta), metaAncho: meta.scrollWidth + ' de ' + meta.clientWidth, st3: r(st3), carta: nm.textContent + ' ' + nm.scrollWidth + '/' + nm.clientWidth }
