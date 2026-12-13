const juego = !!window.MCNoticias;
if (juego) { await crear(); await jugar(3); limpiar(); go('news'); await esperar(500) }
const P = juego ? 'en-' : '';
const L = [['date','.%date'],['h1','.%date h1'],['p','.%date p'],['btn','.%date .%btn'],['cats','.%cats'],['cat0','.%cats > :not(.en-ind)'],['ng','.%ng'],['nc0','.%nc'],['nc1','.%nc:nth-child(2)'],['nc2','.%nc:nth-child(3)'],['tag','.%nc .%tag'],['h4','.%nc h4'],['small','.%nc small'],['post','.%post'],['hd2','.%post .%hd2'],['av','.%post .%av2'],['pb','.%post .%hd2 b'],['time','.%post time'],['pp','.%post > p'],['pic','.%post .%pic'],['cs','.%post .%cs'],['ft','.%post .%ft']];
const o = {};
for (const [n, s] of L) { const e = document.querySelector(s.replace(/%/g, P)); if (!e) { o[n] = null; continue } const r = e.getBoundingClientRect(), c = getComputedStyle(e);
  o[n] = [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), c.fontSize, c.fontWeight, c.letterSpacing, c.textTransform, c.textAlign, c.color].join(' ') }
return o;
