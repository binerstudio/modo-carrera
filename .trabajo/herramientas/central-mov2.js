await crear(); await esperar(1800); limpiar(); document.querySelectorAll('.mcLogroToast,.ctoast,.x-toast').forEach(x => x.remove());
const an = () => { const els = [...document.querySelectorAll('#fxHub>*, #fxHub .en-c1>*, #fxHub .en-c2>*, #fxHub .en-c3>*')];
  return els.map(e => ({ c: e.className.replace(/en-p |fx-panel /g, '').slice(0, 14), n: e.getAnimations().length, op: (+getComputedStyle(e).opacity).toFixed(2), tr: getComputedStyle(e).transform === 'none' ? '' : getComputedStyle(e).transform.split(',').pop() })).filter(x => x.n || x.op !== '1.00').map(x => x.c + ':' + x.n + ':' + x.op + ':' + x.tr).join(' | ') };
const out = {};
go('squad'); await esperar(1000);
go('dashboard'); out.t0 = an();
for (const t of [16, 50, 100, 200, 350, 600, 1000]) { await esperar(t - (out._l || 0)); out._l = t; out['t' + t] = an() }
delete out._l;
out.paginaAnim = document.getElementById('dashboard').getAnimations().length + '/' + document.getElementById('fxHub').getAnimations().length;
return out;
