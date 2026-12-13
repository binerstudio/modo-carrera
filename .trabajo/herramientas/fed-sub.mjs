import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
await p.addInitScript(() => { window.MC_MOV_OFF = 1 });
await p.goto('http://localhost:8080/diseno/index.html?s=federacion&estatico', { waitUntil: 'load' }); await p.waitForTimeout(1200);
console.log('maqueta', JSON.stringify(await p.evaluate(() => { const n = document.querySelector('.sub'), on = n.querySelector('.on'); return { sl: n.scrollLeft, on: Math.round(on.getBoundingClientRect().left * 10) / 10, ol: on.offsetLeft, max: n.scrollWidth - n.clientWidth } })));
await ctx.close(); await b.close();
