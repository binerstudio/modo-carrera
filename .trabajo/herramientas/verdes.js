/* pasos para cap.mjs: lista fondos verdes (matiz 110-185, saturación > .22) de más de 60x30 px y desenfoques en vivo, en lo visible */
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60 } return [h, s, l] };
const out = { verdes: [], blur: [] };
const sel = e => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.className && e.className.baseVal == null ? '.' + String(e.className).trim().split(/\s+/).slice(0, 3).join('.') : '')) ;
const ruta = e => { const p = []; for (let x = e, i = 0; x && x !== document.body && i < 3; x = x.parentElement, i++) p.unshift(sel(x)); return p.join('>') };
for (const e of document.querySelectorAll('body *')) {
  const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
  for (const ps of [null, '::before', '::after']) {
    const cs = getComputedStyle(e, ps); if (ps && (cs.content === 'none' || cs.content === 'normal')) continue; if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const bf = cs.backdropFilter || cs.webkitBackdropFilter; if ((bf && bf !== 'none') || /blur/.test(cs.filter)) out.blur.push(ruta(e) + (ps || '') + ' ' + (bf !== 'none' ? 'backdrop ' + bf : cs.filter));
    if (r.width < 60 || r.height < 30) continue;
    const txt = cs.backgroundColor + ' ' + cs.backgroundImage;
    for (const m of txt.matchAll(/rgba?\(([^)]+)\)/g)) { const v = m[1].split(/[ ,\/]+/).map(Number), a = v[3] == null ? 1 : v[3]; if (a < .25) continue; const [h, s, l] = hsl(v[0], v[1], v[2]); if (h >= 110 && h <= 185 && s > .22 && l > .04 && l < .6) { out.verdes.push(ruta(e) + (ps || '') + ' ' + m[0] + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); break } }
  }
}
out.verdes = [...new Set(out.verdes)].slice(0, 40); out.blur = [...new Set(out.blur)].slice(0, 20);
return out;
