await crear(); await esperar(1800); limpiar(); document.querySelectorAll('.mcLogroToast,.ctoast,.x-toast').forEach(x => x.remove());
const r = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(v => Math.round(v * 10) / 10).join(',') };
const leer = () => { const d = document.querySelector('#fxHub .en-days'), ind = d && d.querySelector('.en-ind'), on = d && d.querySelector('.en-on');
  return { mov: !!window.MCMov, hayInd: !!ind, primerHijo: !!ind && d.firstElementChild === ind, ind: ind ? r(ind) : null, on: on ? r(on) : null,
    fondoInd: ind ? getComputedStyle(ind).backgroundColor : null, fondoOn: on ? getComputedStyle(on).backgroundColor : null, dias: d.querySelectorAll('.en-day').length,
    opacidades: [...document.querySelectorAll('#fxHub>*, #fxHub .en-c1>*, #fxHub .en-c2>*, #fxHub .en-c3>*')].map(e => getComputedStyle(e).opacity).filter(o => o !== '1').length,
    transformados: [...document.querySelectorAll('#fxHub>*, #fxHub .en-c1>*, #fxHub .en-c2>*, #fxHub .en-c3>*')].filter(e => getComputedStyle(e).transform !== 'none').length } };
const out = {}; out.alEntrar = leer();
go('squad'); await esperar(900); go('dashboard'); await esperar(60); out.a60ms = (() => { const x = leer(); return { opacidades: x.opacidades, transformados: x.transformados } })();
await esperar(1400); out.alVolver = leer();
window.dispatchEvent(new Event('resize')); await esperar(400); out.trasResize = leer();
out.doc = [document.documentElement.scrollHeight, innerHeight];
return out;
