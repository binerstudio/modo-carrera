/* ===== MODO CARRERA 12.21 · ETAPA B · TEMA (oscuro sobrio y claro con paleta propia) =====
   El juego tiene muchas hojas de estilo hechas en distintas versiones, casi todas con dorado y fondos
   azul marino con degradés. En vez de copiar esas hojas, este módulo ajusta cada color EN SU LUGAR (CSSOM):
   cada regla conserva su selector, su orden y su prioridad, así que la cascada sigue igual que antes.
   - Oscuro (siempre): el dorado queda solo en las acciones principales (lista PRI); el resto de los estados
     elegidos pasan a un neutro claro, los bordes y líneas doradas a líneas suaves, los brillos dorados se van,
     los degradés de tarjetas se vuelven planos y el azul marino pasa a un gris pizarra.
   - Claro (html.mc-claro): fondos claros y tarjetas blancas, texto oscuro y los mismos acentos (dorado de la
     acción principal, verde, rojo y azul), sombras suaves. No invierte colores: se calcula cada uno.
   También ajusta los estilos en línea que arma el juego en JS y las hojas que se cargan después (online).
   La cancha del partido 2D se dibuja en un canvas con sus colores propios: se ve igual en los dos modos.
   Las hojas propias de la Etapa B (data-tema="fijo") no se tocan. Los valores originales se guardan para
   volver a calcular al cambiar de modo. */
(function () {
'use strict';
const H = document.documentElement;
/* acciones principales: estas reglas conservan el dorado */
const PRI = /(#miH \.bts \.b2|\.eb-pri|\.btn-pri|#m12N \.send|#m12N \.ofr|\.ng\b|#m12X \.go|\.prep|#eaMatchBar \.sim|\.m12-cta|\.btn\.gold|\.fichar|button\.fi\b|\.cv-login \.cbtn|#mcCta \.cbtn|#mcTor \.crear|#mcTor \.cont|\.ebCta)/;
const TXT = new Set(['color', '-webkit-text-fill-color', 'caret-color', 'text-decoration-color', 'fill', 'stroke', 'column-rule-color']);
const BRD = /^(border-(top|right|bottom|left|block|inline)(-start|-end)?-color|outline-color|border-color)$/;
const SHD = new Set(['box-shadow', 'text-shadow', 'filter', '-webkit-filter']);
const BG = new Set(['background-color', 'background-image', 'background']);
const NOMBRES = { white: [255, 255, 255, 1], black: [0, 0, 0, 1], transparent: [0, 0, 0, 0], gold: [255, 215, 0, 1], silver: [192, 192, 192, 1], gray: [128, 128, 128, 1], grey: [128, 128, 128, 1], orange: [255, 165, 0, 1], yellow: [255, 255, 0, 1] };
const RE = /#[0-9a-fA-F]{3,8}\b|rgba?\([^()]*\)|hsla?\([^()]*\)|(?<![-\w])(white|black|gold|silver|gray|grey|orange|yellow)(?![-\w])/g;

/* ---------- color ---------- */
function parse(t) {
  t = t.trim().toLowerCase();
  if (NOMBRES[t]) return NOMBRES[t].slice();
  if (t[0] === '#') { let h = t.slice(1); if (h.length === 3 || h.length === 4) h = h.split('').map(x => x + x).join('');
    if (h.length !== 6 && h.length !== 8) return null; const n = i => parseInt(h.slice(i, i + 2), 16); return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1] }
  const m = t.match(/^(rgba?|hsla?)\(([^)]*)\)$/); if (!m) return null;
  const p = m[2].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean);
  const num = (x, k) => x.endsWith('%') ? parseFloat(x) * k / 100 : parseFloat(x);
  if (m[1][0] === 'r') { if (p.length < 3 || p.some(x => isNaN(parseFloat(x)))) return null; return [num(p[0], 255), num(p[1], 255), num(p[2], 255), p[3] != null ? num(p[3], 1) : 1] }
  if (p.length < 3) return null; const [r, g, b] = hsl2rgb(parseFloat(p[0]), parseFloat(p[1]) / 100, parseFloat(p[2]) / 100); return [r, g, b, p[3] != null ? num(p[3], 1) : 1];
}
function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60 } return [h, s, l, mx - mn] }
function hsl2rgb(h, s, l) { h = ((h % 360) + 360) % 360 / 360; if (!s) return [l * 255, l * 255, l * 255];
  const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, f = t => { t < 0 && (t += 1); t > 1 && (t -= 1); return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255] }
const out = (r, g, b, a) => { const R = x => Math.max(0, Math.min(255, Math.round(x))); a = Math.max(0, Math.min(1, Math.round(a * 1000) / 1000)); return a >= 1 ? `rgb(${R(r)}, ${R(g)}, ${R(b)})` : `rgba(${R(r)}, ${R(g)}, ${R(b)}, ${a})` };
const fromHsl = (h, s, l, a) => { const [r, g, b] = hsl2rgb(h, s, Math.max(0, Math.min(1, l))); return out(r, g, b, a) };
const esOro = (h, k, l) => h >= 30 && h <= 56 && k > .3 && l > .32 && l < .9;   // k: croma (máx − mín), mejor que la saturación HSL para los casi blancos
const acento = (k, l) => k > .26 && l > .22 && l < .82;

/* ---------- oscuro sobrio ---------- */
const NEUTRO_SEL = [231, 235, 241];   // estado elegido sin dorado (marca: el claro lo reconoce)
function oscuro(c, rol, ctx) {
  const [r, g, b, a] = c; if (a === 0) return null; const [h, s, l, k] = rgb2hsl(r, g, b);
  if (esOro(h, k, l) && !ctx.pri) {
    if (rol === 'shd') return out(0, 0, 0, 0);
    if (rol === 'txt') return out(226, 231, 238, a);
    if (rol === 'brd') return out(255, 255, 255, Math.min(.16, a * .2 + .06));
    /* fondo dorado: una raya decorativa desaparece; un tinte queda como tinte neutro; un estado elegido, neutro claro */
    if (ctx.raya) return out(0, 0, 0, 0);
    if (a < .4) return out(255, 255, 255, Math.min(.1, a * .6));
    /* 13.0 (estadio): el estado elegido va en el amarillo de acento, como la pestaña activa */
    return out(242, 194, 48, a);
  }
  /* velos azules semitransparentes (paneles teñidos) → velo neutro */
  if (h >= 195 && h <= 245 && k > .2 && a < .5 && !ctx.pri) { if (rol === 'bg') return out(255, 255, 255, Math.min(.05, a * .18)); if (rol === 'brd') return out(255, 255, 255, Math.min(.1, a * .25 + .03)) }
  /* 13.0 (estadio): bordes azules (selectores, recuadros) → línea clara neutra: el único acento es el amarillo */
  if (rol === 'brd' && h >= 195 && h <= 245 && k > .2 && !ctx.pri) return out(245, 245, 240, Math.min(.24, a * .3 + .08));
  /* «Estadio de noche»: azul marino, pizarra y grises oscuros → gris carbón de la guía (panel rgb(14,19,17), panel
     interior rgb(28,36,33): matiz 156, saturación 15 %); los bordes oscuros → la línea de la guía; los paneles opacos
     quedan al 80 % (dejan ver el estadio de fondo, como los paneles de css/fifa.css) */
  if (l < .34 && (rol === 'bg' || rol === 'brd' || rol === 'var')) {
    if (rol === 'brd') return out(245, 245, 240, a >= .5 ? .1 : .07);
    return fromHsl(156, .15, Math.min(.3, .065 + l * .62), a > .9 && rol === 'bg' && !ctx.fijo ? .8 : a);
  }
  return null;
}
/* ---------- claro ---------- */
function claro(c, rol, ctx) {
  const [r, g, b, a] = c; if (a === 0) return null; const [h, s, l, k] = rgb2hsl(r, g, b);
  const marca = Math.abs(r - NEUTRO_SEL[0]) < 2 && Math.abs(g - NEUTRO_SEL[1]) < 2 && Math.abs(b - NEUTRO_SEL[2]) < 2;
  if (rol === 'var') rol = marca ? 'bg' : l < .3 ? 'bg' : (l > .62 && k < .25) ? 'txt' : 'acc';
  if (rol === 'shd') { if (l > .6 && k < .25) return out(0, 0, 0, 0); if (acento(k, l)) return out(r, g, b, a * .35); return ctx.prop === 'text-shadow' ? out(0, 0, 0, 0) : out(15, 23, 42, Math.min(.12, a * .2)) }
  if (rol === 'txt') {
    if (l > .6 && k < .25) return fromHsl(h, Math.min(s, .2), .1 + (1 - l) * .95, a);
    if (l <= .3) return null;                                 // texto oscuro (sobre acentos o fondos claros): igual
    if (acento(k, l)) return fromHsl(h, Math.min(1, s * 1.05), Math.min(l, esOro(h, k, l) ? .36 : .44), a);
    return fromHsl(h, Math.min(s, .2), Math.max(.3, .66 - l * .45), a);
  }
  if (rol === 'brd') {
    if (marca) return out(196, 205, 217, a);
    if (h >= 195 && h <= 245 && k > .2 && a < .5 && l >= .3) return out(15, 23, 42, Math.min(.12, a * .3 + .04));
    if (l < .38) return fromHsl(h, Math.min(s, .22), .86 + l * .1, a < 1 ? Math.min(1, a + .3) : 1);
    if (l > .6 && k < .25) return a < .6 ? out(15, 23, 42, Math.min(.16, a * 1.3 + .02)) : out(205, 212, 222, a);
    return null;
  }
  if (h >= 195 && h <= 245 && k > .2 && a < .5 && !ctx.pri && l >= .3) return out(15, 23, 42, Math.min(.05, a * .15 + .01));
  /* fondos */
  if (marca) return out(223, 229, 237, a);
  if (l < .3) {
    if (a < .6) return ctx.fijo ? out(15, 23, 34, Math.max(.35, a * .7)) : out(15, 23, 42, Math.min(.06, a * .12 + .02));
    if (ctx.fijo && a < .9) return out(15, 23, 34, .45);
    return fromHsl(h, Math.min(s, .3) * .5, .955 + (l / .3) * .045, a);
  }
  if (acento(k, l)) return null;                               // acentos: los mismos
  if (l < .62) return fromHsl(h, Math.min(s, .2), .84 + (l - .3) * .25, a);
  if (a < .5) return out(15, 23, 42, Math.min(.08, a * .7 + .015));   // velos blancos → velo gris
  return null;
}

/* ---------- valores ---------- */
const CACHE = new Map();
function rolDe(prop) { if (prop.startsWith('--')) { const n = prop.toLowerCase(); return /bg|fondo|panel|card|surface|back/.test(n) ? 'bg' : /line|bord|sep/.test(n) ? 'brd' : /(^|-)(tx|txt|text|ink|fg|muted|texto)/.test(n) ? 'txt' : 'var' }
  if (TXT.has(prop)) return 'txt'; if (BRD.test(prop) || /^(border(-top|-right|-bottom|-left)?|outline)$/.test(prop)) return 'brd'; if (SHD.has(prop)) return 'shd'; if (BG.has(prop)) return 'bg'; return null }
function mapear(v, prop, modo, ctx) {
  /* fotos de estadio de fondo (encabezados y tarjetas): diseño plano, sin foto */
  if ((prop === 'background-image' || prop === 'background') && /assets\/estadio\//.test(v || '')) return prop === 'background' ? 'none' : 'none';
  let rol = rolDe(prop); if (ctx.clip && rol === 'bg') rol = 'txt'; if (!rol || !v || !/#|rgb|hsl|white|black|gold|silver|gr[ae]y|orange|yellow/i.test(v)) return v;
  const k = modo + '|' + prop + '|' + (ctx.clip ? 'c' : '') + (ctx.pri ? 1 : 0) + (ctx.raya ? 1 : 0) + (ctx.fijo ? 1 : 0) + '|' + v; if (CACHE.has(k)) return CACHE.get(k);
  let r = v.replace(RE, t => { const c = parse(t); if (!c) return t; const x2 = { rol, prop };
    Object.assign(x2, ctx); let o = oscuro(c, rol, x2); let c2 = o ? parse(o) : c; if (modo === 'c') { const w = claro(c2, rol, x2); if (w) o = w }
    return o || t });
  /* en el oscuro y el claro las tarjetas son planas: un degradé lineal de dos tonos casi iguales queda en un color */
  if (prop === 'background-image' && !ctx.clip && /^linear-gradient\(/.test(r) && !/url\(/.test(r) && (r.match(/linear-gradient/g) || []).length === 1) {
    const cs = (r.match(RE) || []).map(parse).filter(Boolean);
    if (cs.length >= 2 && cs.every(c => c[3] > .9)) { const L = cs.map(c => rgb2hsl(c[0], c[1], c[2])[2]); if (Math.max(...L) - Math.min(...L) < .12) r = 'none' }
  }
  if (prop === 'background-image' && /radial-gradient/.test(r) && /rgba\([^)]*,\s*0(\.\d+)?\)|transparent/.test(r) && !ctx.pri && !/url\(/.test(r)) r = 'none';   // brillos y reflectores
  CACHE.set(k, r); return r;
}
/* color plano que reemplaza a un degradé aplanado */
function planoDe(v, prop, modo, ctx) { const m = mapear(v, prop, modo, ctx); if (m !== 'none') return null; const cs = (v.match(RE) || []).map(parse).filter(Boolean); if (!cs.length) return null;
  const c = cs[0]; return mapear(out(c[0], c[1], c[2], c[3]), 'background-color', modo, ctx) }

/* ---------- tipografía sobria (una sola vez por regla): sin cursivas, sin pesos 800/900, sin tracking exagerado ---------- */
function tipografia(st) {
  const fs = st.getPropertyValue('font-style'); if (fs === 'italic' || fs === 'oblique') st.setProperty('font-style', 'normal', st.getPropertyPriority('font-style'));
  const fw = parseInt(st.getPropertyValue('font-weight'), 10); if (fw >= 800) st.setProperty('font-weight', '700', st.getPropertyPriority('font-weight'));
  const ls = st.getPropertyValue('letter-spacing'); if (/em$/.test(ls) && parseFloat(ls) > .08) st.setProperty('letter-spacing', '.06em', st.getPropertyPriority('letter-spacing'));
  /* "font: italic 900 … var(--f)": con var() el navegador no separa las partes, se corrige el texto del atajo */
  const f = st.getPropertyValue('font'); if (f && /var\(/.test(f) && /\b(italic|oblique|800|900)\b/.test(f)) st.setProperty('font', f.replace(/\b(italic|oblique)\s+/g, '').replace(/\b(800|900)\b/, '700'), st.getPropertyPriority('font'));
}
/* 13.0 (estadio): esquinas casi rectas en toda la app (2-4 px). Los círculos (50%) y lo muy chico quedan igual. */
/* Los componentes «Estadio de noche» (clases .en-) traen sus radios de la maqueta (interruptor, globo, hoja): no se tocan. */
const RAD = ['border-radius', 'border-top-left-radius', 'border-top-right-radius', 'border-bottom-left-radius', 'border-bottom-right-radius'];
const HECHO_R = new WeakSet();
function esquinas(st) {
  if (HECHO_R.has(st)) return; HECHO_R.add(st);
  /* un cuadrado con radio de la mitad o más es un círculo (avatar, punto, botón redondo): queda igual */
  const w = parseFloat(st.getPropertyValue('width')), h = parseFloat(st.getPropertyValue('height')), r0 = parseFloat(st.getPropertyValue('border-radius'));
  if (w && h && Math.abs(w - h) < 1 && r0 >= w / 2 - 1) return;
  RAD.forEach(n => { const v = st.getPropertyValue(n); if (!v || /%/.test(v)) return;
    const r = v.replace(/(\d*\.?\d+)(px|em|rem)/g, (m, x, u) => { const px = parseFloat(x) * (u === 'px' ? 1 : 16); return px > 4 ? '3px' : m });
    if (r !== v) st.setProperty(n, r, st.getPropertyPriority(n)) });
}
function esquinasHoja(list) { for (const r of list) { try { if (r.style && r.selectorText != null && !/fx-|\.en-|#fxHub|#fxPrev|#fxAli|#fxNews|\.m2d|canvas/.test(r.selectorText)) esquinas(r.style); if (r.cssRules && r.cssRules.length) esquinasHoja(r.cssRules) } catch (e) { } } }
/* atajos con var() (background, border…): sus partes quedan vacías, así que se mapea el atajo entero */
const ATAJOS = { background: 'background-image', border: 'border-top-color', 'border-top': 'border-top-color', 'border-right': 'border-right-color', 'border-bottom': 'border-bottom-color', 'border-left': 'border-left-color', 'border-color': 'border-top-color', outline: 'outline-color' };
/* ---------- reglas (en su lugar) ---------- */
const ORIG = new WeakMap(), HECHO = new WeakSet();
let MODO = 'o';
const pequeño = v => { const n = parseFloat(v); return /px$/.test(v) && n > 0 && n <= 4 };
function ctxDe(sel, st) { return { clip: /text/.test(st.getPropertyValue('-webkit-background-clip') + st.getPropertyValue('background-clip')), pri: PRI.test(sel || ''), raya: pequeño(st.getPropertyValue('height')) || pequeño(st.getPropertyValue('width')) || pequeño(st.getPropertyValue('max-height')),
  fijo: st.getPropertyValue('position') === 'fixed' && /^0|^0px/.test(st.getPropertyValue('inset') || st.getPropertyValue('top') || '') } }
function estilo(st, sel) {
  let o = ORIG.get(st);
  if (!o) { o = new Map(); for (let i = 0; i < st.length; i++) { const n = st[i]; if (rolDe(n)) o.set(n, [st.getPropertyValue(n), st.getPropertyPriority(n)]) }
    for (const k in ATAJOS) { const v = st.getPropertyValue(k); if (v && /var\(/.test(v) && RE.test(v)) { RE.lastIndex = 0; o.set(k, [v, st.getPropertyPriority(k)]) } RE.lastIndex = 0 }
    ORIG.set(st, o); tipografia(st) }
  if (!o.size) return;
  const ctx = ctxDe(sel, st);
  const fondoPlano = {};
  o.forEach(([v, p], n) => {
    let nv = mapear(v, n, MODO, ctx);
    if (n === 'background-image' && nv === 'none' && v !== 'none') { const pl = planoDe(v, n, MODO, ctx); if (pl && (!o.has('background-color') || /^(initial|transparent|rgba\(0, 0, 0, 0\)|)$/.test(o.get('background-color')[0]))) fondoPlano.c = pl }
    if (st.getPropertyValue(n) !== nv) st.setProperty(n, nv, p) });
  if (fondoPlano.c) st.setProperty('background-color', fondoPlano.c, (o.get('background-image') || [])[1] || '');
  else if (!o.has('background-color') && st.getPropertyValue('background-color') && st.getPropertyValue('background-image') !== 'none') st.removeProperty('background-color');
}
function reglas(list) { for (const r of list) { try {
  if (r.style && r.selectorText != null) estilo(r.style, r.selectorText);
  else if (r.style && r.keyText != null) estilo(r.style, '');
  if (r.cssRules && r.cssRules.length) reglas(r.cssRules) } catch (e) { } } }
const propia = sh => { const n = sh.ownerNode; return n && n.dataset && n.dataset.tema === 'fijo' };
function hojas() { for (const sh of document.styleSheets) { try { esquinasHoja(sh.cssRules) } catch (e) { } if (propia(sh)) continue; try { reglas(sh.cssRules); HECHO.add(sh) } catch (e) { } } }

/* ---------- estilos en línea ---------- */
const ULT = new WeakMap(); let ocupado = false;
const tieneColor = s => /#|rgb|hsl|white|black|gold|gradient/i.test(s);
function enLinea(el) {
  const st = el.style; if (!st || !st.length) return; const a = el.getAttribute('style') || ''; if (!tieneColor(a)) return;
  if (el.closest && el.closest('[data-tema="fijo"],svg,.club-badge,canvas')) return;
  const ult = ULT.get(el); let o = ult && ult.o;
  if (!o || ult.txt !== a) {     // el juego cambió el estilo: lo nuevo pasa a ser el original
    const nuevo = new Map(); for (let i = 0; i < st.length; i++) { const n = st[i]; if (rolDe(n)) { const v = st.getPropertyValue(n); const prev = o && o.get(n); nuevo.set(n, prev && ult.map && ult.map.get(n) === v ? prev : [v, st.getPropertyPriority(n)]) } } o = nuevo }
  const ctx = ctxDe('', st), map = new Map();
  o.forEach(([v, p], n) => { let nv = mapear(v, n, MODO, ctx); if (n === 'background-image' && nv === 'none' && v !== 'none') { const pl = planoDe(v, n, MODO, ctx); if (pl && st.getPropertyValue('background-color') !== pl) st.setProperty('background-color', pl, p) } map.set(n, nv); if (st.getPropertyValue(n) !== nv) st.setProperty(n, nv, p) });
  ULT.set(el, { o, map, txt: el.getAttribute('style') || '' });
}
function todosEnLinea(raiz) { if (raiz.nodeType !== 1) return; if (raiz.hasAttribute('style')) enLinea(raiz); raiz.querySelectorAll('[style]').forEach(enLinea) }

/* ---------- aplicar ---------- */
function aplicar() {
  const m = H.classList.contains('mc-claro') ? 'c' : 'o'; const cambio = m !== MODO; MODO = m;
  ocupado = true; try { hojas(); todosEnLinea(document.body || H) } finally { try { OBS.takeRecords() } catch (e) { } ocupado = false }
  try { const mt = document.querySelector('meta[name="theme-color"]'); if (mt) mt.setAttribute('content', m === 'c' ? '#e8f0eb' : '#050807') } catch (e) { }
  H.style.colorScheme = m === 'c' ? 'light' : 'dark';
  return cambio;
}
const OBS = new MutationObserver(ms => {
  if (ocupado) return; let hoja = false; const els = new Set();
  for (const m of ms) {
    if (m.type === 'attributes') { if (m.attributeName === 'style') els.add(m.target); continue }
    m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.tagName === 'STYLE' || (n.tagName === 'LINK' && n.rel === 'stylesheet')) { hoja = true; if (n.tagName === 'LINK') n.addEventListener('load', () => { ocupado = true; try { hojas() } finally { ocupado = false } }, { once: true }) } else els.add(n) });
  }
  ocupado = true; try { if (hoja) hojas(); els.forEach(e => { if (e.isConnected) { if (e.hasAttribute('style')) enLinea(e); if (e.children && e.children.length) e.querySelectorAll('[style]').forEach(enLinea) } }) } finally { OBS.takeRecords(); ocupado = false }   // los cambios propios no se vuelven a procesar (sin ciclos)
});
OBS.observe(H, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] });
new MutationObserver(() => { if (!ocupado) aplicar() }).observe(H, { attributes: true, attributeFilter: ['class'] });

window.MCTema = { aplicar, modo: () => MODO, mapear, parse, _rgb2hsl: rgb2hsl };
aplicar();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aplicar);
})();
