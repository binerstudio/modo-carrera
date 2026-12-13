import { chromium } from 'playwright';
const [,, url, out, w, h, js] = process.argv;
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: +w, height: +h }, reducedMotion: 'reduce' });
const p = await ctx.newPage();
p.on('pageerror', e => console.log('ERR', e.message));
await ctx.route(u => !u.href.startsWith('http://localhost'), r => r.abort());
await p.addInitScript(() => { window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; });
await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(1500);
if (js) { await p.evaluate(js); await p.waitForTimeout(800); }
await p.screenshot({ path: out });
await b.close();
