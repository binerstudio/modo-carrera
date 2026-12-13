import { chromium } from 'playwright';
const b = await chromium.launch();
const medir = async (url, prep, sel) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
  await p.addInitScript(() => { window.MC_MOV_OFF = 1 });
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(1200); if (prep) { await p.evaluate(prep); await p.waitForTimeout(900) }
  const r = await p.evaluate(sel => { const n = document.querySelector(sel); if (!n) return null; const cs = getComputedStyle(n); const R = e => { const x = e.getBoundingClientRect(); return [Math.round(x.left * 10) / 10, Math.round(x.top * 10) / 10, Math.round(x.width * 10) / 10, Math.round(x.height * 10) / 10] };
    const hijos = [...n.children].slice(0, 5).map(a => { const ic = a.querySelector('svg,.i,i'); const cs2 = getComputedStyle(a); const txt = [...a.childNodes].filter(x => x.nodeType === 3 && x.textContent.trim()).length; const sp = a.querySelector('span,b,em');
      return { tag: a.tagName, cls: a.className, r: R(a), gap: cs2.gap, font: cs2.font, ls: cs2.letterSpacing, disp: cs2.display, jc: cs2.justifyContent, pad: cs2.padding, ic: ic ? { tag: ic.tagName, r: R(ic) } : null, sp: sp ? { tag: sp.tagName, r: R(sp), font: getComputedStyle(sp).font, lh: getComputedStyle(sp).lineHeight } : null, html: a.innerHTML.slice(0, 160) } });
    return { nav: R(n), bg: cs.backgroundColor, op: cs.opacity, bf: cs.backdropFilter, bt: cs.borderTop, pos: cs.position, hijos } }, sel);
  await ctx.close(); return r };
const J = x => console.log(JSON.stringify(x, null, 0).replace(/\},\{/g, '},\n {'));
console.log('MAQUETA'); J(await medir('http://localhost:8080/diseno/index.html?s=fichajes&estatico', null, '.bnav'));
console.log('JUEGO'); J(await medir('http://localhost:8080/index.html', () => { go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer(); try { MCSorteoVer.cerrar() } catch (e) { } go('market') }, 'nav.nav'));
await b.close();
