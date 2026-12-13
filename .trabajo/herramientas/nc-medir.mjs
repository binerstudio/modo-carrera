import { chromium } from 'playwright';
const b = await chromium.launch();
const medir = async (vp, url, prep, sels) => { const ctx = await b.newContext({ viewport: { width: vp[0], height: vp[1] } }); const p = await ctx.newPage();
  await p.addInitScript(() => { window.MC_MOV_OFF = 1; window.MC_SORTEO_MS = 0 });
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(1200); if (prep) { await p.evaluate(prep); await p.waitForTimeout(1200) }
  const r = await p.evaluate(sels => { const R = e => { const x = e.getBoundingClientRect(); return [Math.round(x.left * 10) / 10, Math.round(x.top * 10) / 10, Math.round(x.width * 10) / 10, Math.round(x.height * 10) / 10] };
    const o = {}; for (const [k, s] of Object.entries(sels)) { const e = document.querySelector(s); if (!e) { o[k] = null; continue } const cs = getComputedStyle(e); o[k] = { r: R(e), pad: cs.padding, pos: cs.position, bgp: cs.backgroundPosition, bgs: cs.backgroundSize, bgi: (cs.backgroundImage || '').slice(-60), al: cs.alignItems, h: cs.height, bt: cs.borderTopWidth, mask: (cs.maskImage || cs.webkitMaskImage || '').slice(0, 80), op: cs.opacity, w: cs.width, inset: cs.inset } } return o }, sels);
  await ctx.close(); return r };
const J = (t, x) => { console.log(t); for (const [k, v] of Object.entries(x)) console.log('  ' + k + ' ' + JSON.stringify(v)) };
for (const vp of [[1280, 720], [390, 844]]) {
  console.log('=== ' + vp.join('x'));
  J('MAQUETA', await medir(vp, 'http://localhost:8080/diseno/index.html?s=nuevacarrera&estatico', null, { cab: '.sh', foto: '.sh .ph', selb: '.selb', selbImg: '.selb img', selbBtn: '.selb .btn', selbB: '.selb b', top: 'header.top', sim: 'header.top .sim', logo: 'header.top .logo', gem: 'header.top .chip.gem' }));
  J('JUEGO', await medir(vp, 'http://localhost:8080/index.html', `go('newcareer')`, { cab: '#enNC .en-sh', foto: '#enNC .en-sh .en-ph', selb: '#enNC .en-selb', selbImg: '#enNC .en-selb img', selbBtn: '#enNC .en-selb .en-btn', selbB: '#enNC .en-selb b', top: '#enTopI .top', sim: '#enTopI .top .logo .mc-sim', logo: '#enTopI .top .logo', gem: '#enTopI .st .gm', vo: '#enTopI .top .vo' })) }
await b.close();
