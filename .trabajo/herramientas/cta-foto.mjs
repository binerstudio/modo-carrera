import { chromium } from 'playwright';
const b = await chromium.launch();
for (const espera of [600, 3000]) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }); const p = await ctx.newPage(); const ped = [];
  p.on('requestfinished', r => { if (/assets\/ui\//.test(r.url())) ped.push(r.url().split('/').pop()) });
  await p.addInitScript(() => { window.MC_MOV_OFF = 1 });
  await p.goto('http://localhost:8080/index.html', { waitUntil: 'load' }); await p.waitForTimeout(1500);
  await p.evaluate(() => MCCuenta.abrir()); await p.waitForTimeout(espera);
  const r = await p.evaluate(() => { const R = e => { const x = e.getBoundingClientRect(); return [Math.round(x.left), Math.round(x.top), Math.round(x.width), Math.round(x.height)] };
    return [...document.querySelectorAll('#mcCta .en-ph, #mcCta [style*="assets/ui"]')].map(e => { const cs = getComputedStyle(e); return { cls: e.className, r: R(e), bg: cs.backgroundImage.slice(-50), op: cs.opacity, vis: cs.visibility, disp: cs.display, mask: (cs.maskImage || cs.webkitMaskImage || '').slice(0, 60), z: cs.zIndex, padre: e.parentElement.className } }) });
  console.log(espera, JSON.stringify(r), ped.join(','));
  await p.screenshot({ path: `/tmp/claude-0/s/798034065334/scratchpad/rev-cuenta-h-${espera}.png` }); await ctx.close() }
await b.close();
