/* MODO CARRERA · «Estadio de noche» · MOVIMIENTO (window.MCMov; diseno/MOVIMIENTO.md)
   Se carga antes de js/fifa/fifa.js. Sin librerías: transiciones CSS (css/movimiento.css) y Web Animations API.
   BANDERA: window.MC_MOV_OFF (explícita manda; sin definir y con navigator.webdriver vale 1). Prendido → html.mc-mov.
   Apagado (pruebas, interruptor de animaciones) cada función deja el estado final en el acto, sin temporizadores ni clones.
   El movimiento nunca frena: nada bloquea clics ni espera a que termine una animación para seguir.
   Nada que se dispare con el teclado se anima: mientras dura ese gesto (html[data-en-tecla]) todo llega a su estado final.

   firma | ejemplo | qué hace
   MCMov.on() | if (MCMov.on()) … | ¿hay movimiento?
   MCMov.reducido() | MCMov.reducido() | prefers-reduced-motion: solo fundidos
   MCMov.marcador(cont) | MCMov.marcador(document.querySelector('nav.nav')) | crea o desliza .en-ind (primer hijo)
        hasta el hijo activo (.en-on, .fx-on, .on, [aria-selected=true] o .active)
   MCMov.cambio(cont, pintar, {dir}) | MCMov.cambio(caja, () => { caja.innerHTML = html }, { dir: 1 }) | fundido cruzado en el lugar
   MCMov.entrar(raiz, {escalonado}) | MCMov.entrar(panel, { escalonado: true }) | los bloques suben 12 px, 0/45/80/105/125/140 ms
   MCMov.anim(el, keyframes, opc) | MCMov.anim(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 })
   MCMov.sube(el, espera, dura) | MCMov.sube(boton, 80)
   MCMov.hoja(el, {cerrar}) | MCMov.hoja(ficha, { cerrar: () => cerrarFicha() }) | hoja del celular que se arrastra
   MCMov.barras(raiz) | MCMov.barras(panel) | [data-en-barra], .en-mt>u, .en-bar>i, .en-stt i u crecen al verse
   MCMov.contar(el, desde, hasta, f) | MCMov.contar(caja, 1200000, 900000, n => '$' + Math.round(n)) | rueda en 400 ms
   MCMov.paso(el, sube) | MCMov.paso(numero, true) | el número de un − / + entra desde abajo
   MCMov.rebote(el) | MCMov.rebote(estrella)
   MCMov.momento(nombre, raiz, datos) | MCMov.momento('final', raiz, { derrota: true })
        'previa' · 'final' · 'gol' {num, color} · 'fichaje' · 'sorteo' {paso, bolillas} · 'campeon' {colores, trofeo} · 'logro'
        'final' con { rapido: true } (el partido se simuló): un fundido corto, sin coreografía (regla 11)
   MCMov.ventana(caja, velo) | MCMov.ventana(el.querySelector('.b'), el) | ventana propia de un área, al abrirla:
        centrada en compu (desde scale(.96), 240 ms) y hoja que sube en celular (480 ms); el velo se oscurece en 200 ms
   MCMov.cierra(velo, donde) | MCMov.cierra(hojaVieja, capa) | la misma ventana, al cerrarla (el área ya la sacó del DOM):
        queda encima sin eventos y sale en 160 ms; en el celular baja en 300 ms desde donde esté. Las que son hijas de body
        (#ndVer, #mcOnRel) salen solas
   MCMov.precargar(lista) | MCMov.precargar(['assets/ui/gol-m.webp']) | fotos, en reposo
   Solo: touchstart vacío (iPhone), marcador de nav.nav / #miH .fx-tabs / #enSub, fundido cruzado al cambiar de pantalla
   (envuelve window.go; una pantalla que trae su entrada llama a entrar / momento dentro de su render, o lleva
   data-en-mov="propio"), hoja arrastrable en #sheet, avisos que se cierran deslizándolos (y, cuando los saca el juego, se van con un fundido corto), caja y gemas de la barra de
   arriba que ruedan al cambiar, capas de pantalla completa (body>.en-capa, #mcCta, #mcTor, #mcOn, #mcFed): entran como una
   sección y, al cerrarse, quedan encima y se desvanecen mientras vuelve lo de abajo; y los interruptores ([role=switch])
   que su área vuelve a pintar enteros: la perilla se desliza y el color cambia desde el estado anterior. */
(() => {
'use strict';
const W = window, D = document, H = D.documentElement;
W.MC_MOV_OFF = (W.MC_MOV_OFF != null) ? +W.MC_MOV_OFF : (navigator.webdriver ? 1 : 0);
const OFF = !!W.MC_MOV_OFF;
if (!OFF) H.classList.add('mc-mov');
D.addEventListener('touchstart', () => { }, { passive: true });  // iPhone: sin esto :active no se dispara

const RM = W.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const EO = 'cubic-bezier(.23,1,.32,1)', EIO = 'cubic-bezier(.77,0,.175,1)', ED = 'cubic-bezier(.32,.72,0,1)', POP = 'cubic-bezier(.34,1.56,.64,1)';
const FADE = [{ opacity: 0 }, { opacity: 1 }], DEL = [0, 45, 80, 105, 125, 140];  // escalonado: los saltos se achican
/* html.md-sinanim lo pone la app por el interruptor del usuario o por «reducir movimiento»: solo el primero apaga */
const ajusteOff = () => { try { const u = JSON.parse(localStorage.getItem('mc_settings_ui')) || {}; return u.anim === 0 || u.anim === false } catch (e) { return false } };
const on = () => !OFF && !(H.classList.contains('md-sinanim') && (!RM.matches || ajusteOff()));
const reducido = () => !!RM.matches;
/* «Nada que se dispare con el teclado» se anima (MOVIMIENTO.md): Enter o Espacio sobre un control llegan como un clic sin puntero
   (detail 0). Mientras dura ese gesto, y 250 ms más por lo que se pinta enseguida, todo queda en su estado final; lo que mueve la
   hoja de estilos lo apaga html[data-en-tecla] (css/movimiento.css). El próximo toque o clic devuelve el movimiento */
let ult = 0, kb = -1e9, tkT = 0;
const tecla = () => { if (!ult) return false; if (performance.now() - kb < 250) return true; const e = W.event; return !!e && (/^key/.test(e.type) || e.type === 'click' && !e.detail) };
const vivo = () => on() && !tecla();
function teclado() {
  const fin = () => { tkT = 0; H.removeAttribute('data-en-tecla') };
  const tec = e => { if (!e.isTrusted) return; ult = 1; kb = performance.now(); if (tkT) clearTimeout(tkT); else H.setAttribute('data-en-tecla', ''); tkT = setTimeout(fin, 250) };
  const pun = e => { if (!e.isTrusted) return; ult = 0; kb = -1e9; if (tkT) { clearTimeout(tkT); fin() } };
  D.addEventListener('keydown', tec, true); D.addEventListener('keyup', tec, true);
  D.addEventListener('pointerdown', pun, true); D.addEventListener('touchstart', pun, { capture: true, passive: true });
}
const vis = el => !!el && el.getClientRects().length > 0;
const q = (r, s) => [...r.querySelectorAll(s)];
let marca = 0;  // sube cada vez que alguien arma una entrada: así el cambio de pantalla no suma la suya encima

/* --- Web Animations --- */
function anim(el, kf, o) {
  if (!el || !el.animate || !vivo()) return null;
  o = Object.assign({ duration: 260, easing: EO, fill: 'backwards' }, o);
  if (RM.matches) {  // quedan los fundidos, se van los desplazamientos
    if (!kf.some(k => 'opacity' in k)) return null;
    kf = kf.map(k => ({ opacity: k.opacity == null ? 1 : k.opacity })); o.delay = 0; o.duration = Math.min(o.duration, 200); o.easing = 'ease';
  }
  try { return el.animate(kf, o) } catch (e) { return null }
}
const sube = (el, espera, dura) => anim(el, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { delay: espera || 0, duration: dura || 300 });
const lado = (el, dir, fundido) => { const a = { transform: 'translateX(' + dir * 18 + 'px)' }, b = { transform: 'none' }; if (fundido) { a.opacity = 0; b.opacity = 1 } return dir || fundido ? anim(el, [a, b], { duration: 240 }) : null };
const sale = dir => [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: dir && !RM.matches ? 'translateX(' + -dir * 18 + 'px)' : 'none' }];

/* --- marcador que se desliza --- */
const CAPA = '.en-capa,#mcCta,#mcTor,#mcOn,#mcFed';  // capas de pantalla completa (hijas de body)
const CONT = 'nav.nav,#miH .fx-tabs,#enSub', ORD = ['.en-on', '.fx-on', '.on', '[aria-selected="true"]', '.active'];
const MK = new WeakMap(); let gen = 0, pend = 0;
const hijos = c => [...c.children].filter(x => !x.classList.contains('en-ind') && !x.classList.contains('en-fantasma') && vis(x));
function activo(c, k) { k = k || hijos(c); for (const s of ORD) { const a = k.find(x => x.matches(s)); if (a) return a } return null }
const ind = c => { if (!vis(c)) return -1; const k = hijos(c); return k.indexOf(activo(c, k)) };
/* ¿las mismas pestañas que la vez anterior? los mismos nodos o, si se volvieron a pintar, los mismos rótulos */
const clave = c => { const k = hijos(c); return { f: k[0], n: k.length, t: k.map(x => x.textContent.replace(/[\d\s]+/g, '')).join('|') } };
const mismas = (a, b) => !!a && !!b && a.n === b.n && (a.f === b.f || a.t === b.t);
const liso = c => c === 'transparent' || /^rgba\(.*,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);
function vestir(a, i) {  // el marcador se viste como la pestaña activa (medida sin marcador y sin transición)
  const S = i.style, v = a.style.getPropertyValue('transition'), p = a.style.getPropertyPriority('transition');
  a.style.setProperty('transition', 'none', 'important');
  const s = getComputedStyle(a); let ok = true;
  S.borderRadius = s.borderRadius;
  if (!liso(s.backgroundColor) || s.backgroundImage !== 'none') { S.backgroundColor = s.backgroundColor; S.backgroundImage = s.backgroundImage; S.boxShadow = s.boxShadow }
  else if (parseFloat(s.borderBottomWidth) && !liso(s.borderBottomColor)) { S.background = 'none'; S.boxShadow = 'inset 0 -' + s.borderBottomWidth + ' 0 ' + s.borderBottomColor }
  else if (/inset/.test(s.boxShadow)) { S.background = 'none'; S.boxShadow = s.boxShadow }
  else ok = false;
  v ? a.style.setProperty('transition', v, p) : a.style.removeProperty('transition');
  return ok;
}
function marcador(c) {
  if (!c || !on()) return null;
  const a = activo(c); let i = c.firstElementChild; if (i && !i.classList.contains('en-ind')) i = null;
  if (!a) { if (i) i.remove(); return null }
  const habia = !!i, nuevo = !i || i.__g !== gen, k = clave(c);
  if (nuevo) {
    if (i) i.remove(); else { i = D.createElement('i'); i.className = 'en-ind'; i.setAttribute('aria-hidden', 'true') }
    c.classList.remove('en-ind-rel');
    if (!vestir(a, i)) { c.classList.remove('en-has-ind'); MK.delete(c); return null }
    i.__g = gen; c.classList.add('en-has-ind');
    if (getComputedStyle(c).position === 'static') c.classList.add('en-ind-rel');
    c.insertBefore(i, c.firstChild);
  }
  const d = { x: a.offsetLeft, y: a.offsetTop, w: a.offsetWidth, h: a.offsetHeight, k }, S = i.style;
  let p = MK.get(c);
  if (p && !mismas(p.k, k) || habia && nuevo) p = null;  // otras pestañas, otro tamaño de pantalla: sin deslizar
  else if (habia && p) { const m = new DOMMatrix(getComputedStyle(i).transform); p = { x: m.e, y: m.f, w: i.offsetWidth * m.a } }  // donde esté, aunque vaya en viaje
  MK.set(c, d);
  const T = 'translate(' + d.x + 'px,' + d.y + 'px) scaleX(1)', igual = p && Math.abs(p.x - d.x) < .5 && Math.abs(p.y - d.y) < .5 && Math.abs(p.w - d.w) < .5;
  if (igual && S.transform === T && S.width === d.w + 'px' && S.height === d.h + 'px') return i;
  S.width = d.w + 'px'; S.height = d.h + 'px';
  if (p && !igual && !RM.matches && !tecla()) { S.transition = 'none'; S.transform = 'translate(' + p.x + 'px,' + p.y + 'px) scaleX(' + p.w / d.w + ')'; i.offsetWidth; S.transition = ''; S.transform = T }
  else { S.transition = 'none'; S.transform = T; i.offsetWidth; S.transition = '' }
  return i;
}
function revisar() { pend = 0; if (on()) D.querySelectorAll(CONT).forEach(c => { try { marcador(c) } catch (e) { } }) }
const pedir = () => { if (!pend) pend = requestAnimationFrame(revisar) };

/* --- entradas --- */
function bloques(r) {
  const v = x => x.nodeName !== 'SCRIPT' && x.nodeName !== 'STYLE' && !x.classList.contains('en-ind') && !x.classList.contains('en-fantasma') && vis(x);
  let it = [...r.children].filter(v);
  for (let i = 0; i < 3 && it.length === 1 && it[0].children.length; i++) it = [...it[0].children].filter(v);
  if (it.length < 3) it = it.flatMap(x => x.children.length > 1 && !x.matches('.en-p,table,ul,ol') ? [...x.children].filter(v) : [x]);
  return it;
}
function entrar(r, o) {
  marca++;
  if (!r || !vivo()) return;
  const cp = r.closest && r.closest(CAPA); if (cp) cp.__ent = 1;  // la capa ya trae su entrada
  const esc = !o || o.escalonado !== false, alto = innerHeight; let i = 0;
  bloques(r).forEach(el => {
    const b = el.getBoundingClientRect(); if (b.top > alto || b.bottom < 0) return;  // lo que no se ve no se anima
    if (/fixed|sticky/.test(getComputedStyle(el).position)) anim(el, FADE, { duration: 220, easing: 'ease' });  // las barras solo aparecen
    else sube(el, esc ? DEL[Math.min(i++, 5)] : 0);
  });
}

/* --- cambio de contenido en el lugar: lo viejo queda encima y se desvanece --- */
const CAJA = ['display', 'flexDirection', 'flexWrap', 'alignItems', 'alignContent', 'justifyContent', 'justifyItems', 'gap', 'gridTemplateColumns', 'gridTemplateRows', 'gridAutoFlow', 'gridAutoRows', 'gridAutoColumns', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'];
function fantasma(c) {  // copia sin ids ni name, que no recibe eventos; va dentro del contenedor para heredar sus estilos
  q(c, ':scope>.en-fantasma').forEach(x => x.remove());
  const g = D.createElement('div'), s = getComputedStyle(c);
  g.className = 'en-fantasma'; g.inert = true; g.setAttribute('aria-hidden', 'true');
  c.childNodes.forEach(n => { if (!(n.nodeType === 1 && n.classList.contains('en-ind'))) g.appendChild(n.cloneNode(true)) });
  q(g, '[id],[name],.page').forEach(x => { x.removeAttribute('id'); x.removeAttribute('name'); if (x.classList.contains('page')) x.classList.remove('page', 'active') });
  CAJA.forEach(k => { g.style[k] = s[k] });
  g.style.height = c.clientHeight + 'px'; g.__s = [c.scrollLeft, c.scrollTop];
  return g;
}
function cambio(c, pintar, o) {
  marca++;
  const dir = o && o.dir || 0; let g = null;
  const v = vivo();
  if (c && v && vis(c) && (c.currentCSSZoom || 1) === 1) try { g = fantasma(c) } catch (e) { g = null }
  if (pintar) pintar();
  if (!c || !v) return;
  if (g) {
    const rel = getComputedStyle(c).position === 'static'; if (rel) c.classList.add('en-ind-rel');
    g.style.top = c.scrollTop + 'px'; c.appendChild(g); g.scrollLeft = g.__s[0]; g.scrollTop = g.__s[1];
    const an = g.animate(sale(dir), { duration: 170, easing: 'ease', fill: 'forwards' });  // la salida es más corta que la entrada
    an.onfinish = an.oncancel = () => { g.remove(); if (rel && !c.classList.contains('en-has-ind')) c.classList.remove('en-ind-rel') };
  }
  const alto = innerHeight;
  hijos(c).forEach(x => { const b = x.getBoundingClientRect(); if (b.top < alto && b.bottom > 0) lado(x, RM.matches ? 0 : dir, !!g) });
}

/* --- cambio de pantalla: envuelve go(); la vista vieja (el mismo nodo, ya sin .active) queda encima y se va --- */
const BARRAS = ['body>header', 'nav.nav', '#fxHelp', '#enSub'], FIJO = '.en-dock,.en-fbt,.en-selb,.en-bnav,[data-en-fijo]';
let prof = 0, vieja = null, pila = [];
function foto() {
  const p = D.querySelector('.page.active'), s = D.getElementById('enSub');
  const o = { p, n: ind(D.querySelector('nav.nav')), s: ind(s), k: s ? clave(s) : null, b: BARRAS.map(x => vis(D.querySelector(x))) };
  if (p) { o.r = p.getBoundingClientRect(); o.d = getComputedStyle(p).display; o.h = [...p.children].find(vis); if (o.h) o.hr = o.h.getBoundingClientRect() }
  return o;
}
function soltar() {
  const s = vieja; if (!s) return; vieja = null;
  const S = s.el.style; s.el.classList.remove('en-sale'); s.el.inert = false; s.el.removeAttribute('aria-hidden');
  ['display', 'left', 'top', 'width'].forEach(k => S.removeProperty(k));
  try { s.an.cancel() } catch (e) { }
}
function sacar(a, dir) {
  soltar();
  const el = a.p; if (!el || !el.isConnected || !a.r || !a.r.width || a.d === 'none') return false;
  if (el.currentCSSZoom == null && H.classList.contains('en-acostado')) return false;  // escalado sin poder medirlo: sin capa vieja
  const S = el.style; el.classList.add('en-sale'); el.inert = true; el.setAttribute('aria-hidden', 'true');
  S.setProperty('display', a.d, 'important');
  const z = el.currentCSSZoom || 1;  // se lee con la capa ya a la vista: oculta siempre da 1 (celular acostado: zoom en main)
  S.left = a.r.left / z + 'px'; S.top = a.r.top / z + 'px'; S.width = a.r.width / z + 'px';
  if (a.h && a.h.isConnected) {  // que el contenido quede exactamente donde estaba (márgenes que ya no se funden)
    const b = a.h.getBoundingClientRect(), dx = b.left - a.hr.left, dy = b.top - a.hr.top;
    if (dx || dy) { S.left = (a.r.left - dx) / z + 'px'; S.top = (a.r.top - dy) / z + 'px' }
  }
  const an = el.animate(sale(dir), { duration: 170, easing: 'ease', fill: 'forwards' });
  vieja = { el, an }; an.onfinish = an.oncancel = () => { if (vieja && vieja.an === an) soltar() };
  return true;
}
function cruce(a, m0) {
  const p = D.querySelector('.page.active');
  if (vieja && vieja.el === p) soltar();
  revisar();
  if (!p || p === a.p) return;
  const s = D.getElementById('enSub'), bn = ind(D.querySelector('nav.nav')), bs = ind(s), car = a.n >= 0 && bn >= 0;
  let dir = 0;  // de qué lado entra: el de la pestaña elegida
  if (car) dir = a.n !== bn ? Math.sign(bn - a.n) : a.s >= 0 && bs >= 0 && a.s !== bs && mismas(a.k, clave(s)) ? Math.sign(bs - a.s) : 0;
  const i = pila.lastIndexOf(p.id), vuelve = p.id === 'home' || i >= 0 && i === pila.length - 2;
  if (p.id === 'home') pila = ['home']; else if (vuelve) pila.length = i + 1; else { pila.push(p.id); if (pila.length > 40) pila.shift() }
  const capa = sacar(a, dir && a.p && !a.p.querySelector(FIJO) ? dir : 0);
  BARRAS.forEach((x, j) => { if (!a.b[j]) { const e = D.querySelector(x); if (vis(e)) anim(e, FADE, { duration: 220, easing: 'ease' }) } });  // barras que aparecen
  if (marca !== m0 || p.getAttribute('data-en-mov') === 'propio') return;  // la pantalla ya trajo su entrada
  marca++;
  if (car) lado(p, RM.matches || p.querySelector(FIJO) ? 0 : dir, capa);
  else if (capa) entrar(p, { escalonado: !vuelve });
}
function envolver() {
  if (OFF || typeof W.go !== 'function' || W.go.__mov) return;
  const o = W.go, f = function () {
    if (prof || !vivo()) { if (!prof) soltar(); return o.apply(this, arguments) }
    let a = null; const m0 = marca; try { a = foto() } catch (e) { }
    prof++; let r; try { r = o.apply(this, arguments) } finally { prof-- }
    try { if (a) cruce(a, m0) } catch (e) { soltar() }
    return r;
  };
  f.__mov = 1; W.go = f;
}

/* --- hoja del celular: sigue al dedo 1:1; se cierra por distancia o por un gesto rápido; hacia arriba, frena --- */
function hoja(el, o) {
  if (OFF || !el || el.__hoja) return; el.__hoja = 1;
  const cerrar = o && o.cerrar || (() => { }), S = el.style;
  let est = 0, x0, y0, t0, base, d = 0, sc, pid = null, tid = null;
  const fin = () => { if (est !== 2) S.transition = '' };
  function ini(x, y, t, tg) {
    if (est === 2 || !on() || innerWidth > 600 || !tg.closest || tg.closest('input,textarea,select,[contenteditable],[data-en-nohoja]')) return false;
    est = 1; x0 = x; y0 = y; t0 = t; sc = null;
    for (let n = tg; n && n.nodeType === 1 && n !== el.parentNode; n = n.parentNode) if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) { sc = n; break }
    return true;
  }
  function mov(x, y, e) {
    if (!est) return;
    if (est === 1) {
      const dx = x - x0, dy = y - y0;
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dx) > Math.abs(dy) || sc && (dy < 0 || sc.scrollTop > 0)) { est = 0; return }  // eso es deslizar el contenido
      est = 2; base = new DOMMatrix(getComputedStyle(el).transform).f; y0 = y; S.transition = 'none';  // se agarra donde esté, aunque venga en viaje
    }
    if (e.cancelable) e.preventDefault();
    d = base + y - y0; if (d < 0) d = -Math.sqrt(-d) * 2;
    S.transform = 'translateY(' + d + 'px)';
  }
  function soltarla(t, ok) {
    const e = est; est = 0; if (e !== 2) return;
    S.transition = 'transform 300ms ' + ED;
    if (ok && (d > 110 || d > 12 && d / Math.max(1, t - t0) > .11)) try { cerrar() } catch (_) { }
    if (el.isConnected) S.transform = ''; d = 0;  // si el área la sacó del DOM, baja desde donde quedó (cierra)
    el.addEventListener('transitionend', fin, { once: true }); setTimeout(fin, 400);
  }
  el.addEventListener('touchstart', e => { const t = e.changedTouches[0]; if (e.touches.length === 1 && ini(t.clientX, t.clientY, e.timeStamp, e.target)) tid = t.identifier }, { passive: true });
  el.addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === tid) mov(t.clientX, t.clientY, e) }, { passive: false });
  const tf = e => { for (const t of e.changedTouches) if (t.identifier === tid) { tid = null; soltarla(e.timeStamp, e.type === 'touchend') } };
  el.addEventListener('touchend', tf); el.addEventListener('touchcancel', tf);
  el.addEventListener('pointerdown', e => { const b = e.target.closest('a,button,label,[onclick],[role=button]'); if (e.pointerType !== 'touch' && !e.button && !(b && b !== el && el.contains(b)) && ini(e.clientX, e.clientY, e.timeStamp, e.target)) pid = e.pointerId });
  el.addEventListener('pointermove', e => { if (e.pointerId !== pid) return; const a = est; mov(e.clientX, e.clientY, e); if (a === 1 && est === 2) try { el.setPointerCapture(pid) } catch (_) { } });
  const pf = e => { if (e.pointerId === pid) { pid = null; soltarla(e.timeStamp, e.type === 'pointerup') } };
  el.addEventListener('pointerup', pf); el.addEventListener('pointercancel', pf);
}

/* --- avisos: se cierran deslizándolos (hacia abajo, por donde entraron, o hacia un costado) --- */
function avisos(e) {
  const t = e.target.closest && e.target.closest('.x-toast,.ctoast,.fdAviso'); if (!t || t.__sale || !on()) return;
  const x0 = e.clientX, y0 = e.clientY, t0 = e.timeStamp, S = t.style; let dx = 0, dy = 0, eje = 0;
  try { t.setPointerCapture(e.pointerId) } catch (_) { }
  const mv = ev => {
    dx = ev.clientX - x0; dy = ev.clientY - y0;
    if (!eje) { if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return; eje = Math.abs(dx) > Math.abs(dy) ? 1 : 2; S.transition = 'none' }
    const v = eje === 1 ? dx : dy > 0 ? dy : -Math.sqrt(-dy) * 2;
    S.translate = eje === 1 ? v + 'px 0' : '0 ' + v + 'px'; S.opacity = 1 - Math.min(1, Math.abs(v) / 160) * .6;
  };
  const up = ev => {
    t.removeEventListener('pointermove', mv); t.removeEventListener('pointerup', up); t.removeEventListener('pointercancel', up);
    if (!eje) return;
    const v = eje === 1 ? dx : dy, fuera = ev.type === 'pointerup' && (eje === 1 || v > 0) && (Math.abs(v) > 60 || Math.abs(v) > 10 && Math.abs(v) / Math.max(1, ev.timeStamp - t0) > .11);
    S.transition = fuera ? 'translate 200ms ' + EO + ',opacity 200ms ' + EO : '';
    S.translate = fuera ? (eje === 1 ? Math.sign(v) * (t.offsetWidth + 40) + 'px 0' : '0 ' + (t.offsetHeight + 60) + 'px') : ''; S.opacity = fuera ? 0 : '';
    if (fuera) { t.__fuera = 1; setTimeout(() => t.remove(), 220) }
  };
  t.addEventListener('pointermove', mv); t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
}

/* el aviso que el juego saca cuando se le acaba el tiempo no desaparece de golpe: se va con un fundido corto, hacia donde entró */
const AVISO = '.x-toast,.ctoast,.mcLogroToast,.fdAviso';
function avisoSale(n) {
  n.__sale = 1; n.inert = true; n.setAttribute('aria-hidden', 'true'); n.setAttribute('data-en-sale', '');
  D.body.appendChild(n);
  let a = null; try { a = n.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: RM.matches ? '0 0' : '0 10px' }], { duration: 200, easing: EO, fill: 'forwards' }) } catch (e) { }
  if (a) a.onfinish = a.oncancel = () => n.remove(); else n.remove();
}

/* --- capas de pantalla completa: entran como una sección; la que se cierra queda encima y se desvanece --- */
const viva = n => n.nodeType === 1 && n.matches(CAPA) && !n.__sale;
const debajo = (el, ms) => anim(el, [{ opacity: 1, visibility: 'visible' }, { opacity: 0, visibility: 'visible' }], { duration: ms || 170, easing: 'ease', fill: 'none' });
function capaSale(n) {  // el mismo nodo, ya sin eventos; si el área lo vuelve a pintar (lo reabrió), revive
  n.__sale = 1; n.inert = true; n.setAttribute('aria-hidden', 'true'); n.setAttribute('data-en-sale', '');
  D.body.appendChild(n); if (n.__st) n.scrollTop = n.__st;
  let an = null; try { an = n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, easing: 'ease', fill: 'forwards' }) } catch (e) { }
  if (!an) return n.remove();
  const mo = new MutationObserver(() => { mo.disconnect(); n.__sale = 0; n.inert = false; n.removeAttribute('aria-hidden'); n.removeAttribute('data-en-sale'); an.cancel() });
  mo.observe(n, { childList: true, subtree: true });
  an.onfinish = () => { mo.disconnect(); if (n.__sale) n.remove() };
}
function capas(ms) {
  if (!vivo()) return;
  let sal = [], ent = [];
  for (const m of ms) {
    m.removedNodes.forEach(n => {
      if (viva(n)) sal.push(n);
      else if (n.nodeType === 1 && !n.isConnected && !n.__sale && !(n.id && D.getElementById(n.id))) { if (n.matches(VENT)) cierra(n); else if (n.matches(AVISO) && !n.__fuera && !n.classList.contains('fuera')) avisoSale(n) }
    });
    m.addedNodes.forEach(n => { if (viva(n)) ent.push(n) });
  }
  sal = sal.filter(n => !n.isConnected); ent = ent.filter(n => n.parentNode === D.body);
  const re = sal.map(n => n.id).filter(i => i && ent.some(e => e.id === i));  // la misma capa vuelta a crear: es un repintado
  sal = sal.filter(n => !re.includes(n.id)); ent = ent.filter(n => !re.includes(n.id));
  if (!sal.length && !ent.length) return;
  const m0 = marca, vivas = q(D.body, ':scope>:is(' + CAPA + ')').filter(n => !n.__sale), ab = vivas.filter(n => !ent.includes(n)).pop();
  ent.forEach(n => {
    if (!n.matches('.en-capa')) anim(n, FADE, { duration: 170, easing: 'ease' });  // capa con fondo propio: aparece sobre lo de abajo
    else if (n === ent[0]) debajo(ab && ab.matches('.en-capa') ? ab : D.querySelector('main'));  // lo de abajo se va mientras entra
    if (!n.__ent) entrar(n, { escalonado: true });
  });
  sal.forEach(capaSale);
  if (sal.length && !ent.length) requestAnimationFrame(() => { if (marca === m0) entrar(vivas.pop() || D.querySelector('.page.active'), { escalonado: false }) });  // volver: sin escalonado
}
/* ventana propia de un área que se cierra (el área ya la sacó del DOM): queda encima, sin eventos, y sale. Se desvanece en
   160 ms; en el celular baja en 300 ms desde donde esté (si se la venía arrastrando). La salida es más corta que la entrada */
const VENT = '#ndVer,#mcOnRel';  // las que son hijas de body salen solas (capas)
function cierra(n, donde) {
  if (!n || n.__sale || !vivo()) return;
  const caja = n.firstElementChild, cel = innerWidth <= 600 && !RM.matches; let a = null, b = null;
  n.__sale = 1; n.inert = true; n.setAttribute('aria-hidden', 'true'); n.setAttribute('data-en-sale', '');
  (donde || D.body).appendChild(n);
  try {
    a = n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: cel ? 260 : 160, easing: 'ease', fill: 'forwards' });
    if (caja && !RM.matches) b = caja.animate([{ transform: cel ? 'translateY(100%)' : 'scale(.97)' }], { duration: cel ? 300 : 160, easing: cel ? ED : EO, fill: 'forwards' });
  } catch (e) { }
  const fin = () => n.remove(), u = b || a;
  if (u) u.onfinish = u.oncancel = fin; else fin();
}
/* ventana propia de un área (no pasa por #modal), al abrirla: centrada en compu, hoja que sube en celular */
function ventana(caja, velo) {
  if (velo) anim(velo, FADE, { duration: 200, easing: 'ease' });
  if (innerWidth <= 600) anim(caja, [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 480, easing: ED });
  else anim(caja, [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 240 });
}

/* --- controles --- */
const BAR = '[data-en-barra],.en-mt>u,.en-bar>i,.en-stt i u'; let io = null;
const crece = (u, i) => { u.style.transformOrigin = '0 50%'; anim(u, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 500, delay: Math.min(i || 0, 8) * 40 }) };
function barras(r) {  // crecen desde la izquierda la primera vez que se ven
  if (!r || !on() || RM.matches) return;
  if (tecla()) { q(r, BAR).forEach(u => { u.__b = 1 }); return }
  const alto = innerHeight; let i = 0;
  q(r, BAR).forEach(u => {
    if (u.__b) return; u.__b = 1;
    const b = u.getBoundingClientRect();
    if (b.width && b.top < alto && b.bottom > 0) crece(u, i++);
    else if (W.IntersectionObserver) { io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); crece(e.target) } }), { rootMargin: '0px 0px 40px 0px' }); io.observe(u) }
  });
}
function contar(el, a, b, f) {  // el número rueda hasta el valor nuevo
  if (!el) return;
  f = f || (n => String(Math.round(n))); const id = el.__cn = (el.__cn || 0) + 1;
  if (!vivo() || RM.matches || a === b || !isFinite(a) || !isFinite(b)) { el.textContent = f(b); return }
  const t0 = performance.now(), paso = t => { if (el.__cn !== id) return; const k = Math.min(1, (t - t0) / 400); el.textContent = f(k < 1 ? a + (b - a) * (1 - Math.pow(1 - k, 4)) : b); if (k < 1) requestAnimationFrame(paso) };
  el.textContent = f(a); requestAnimationFrame(paso);
}
/* caja y gemas de la barra de arriba: cuando cambian (misma carrera, a la vista) ruedan hasta el valor nuevo */
const NUM = /-?\d[\d.,]*/, carrera = () => { try { return typeof career !== 'undefined' && career || 0 } catch (e) { return 0 } };
function saldo(id, miles) {  // miles: el punto separa miles (gemas); si no, decimales (caja, en millones)
  const c = D.getElementById(id), el = c && (c.querySelector('b') || c); if (!el) return;
  const t = el.textContent; if (t === c.__t) return;  // lo escribió el propio conteo
  const m = NUM.exec(t), v = m ? (miles ? +m[0].replace(/[.,]/g, '') : parseFloat(m[0].replace(',', '.'))) : NaN, a = c.__v, k = miles ? 1 : carrera(), mismo = c.__k === k;
  c.__v = v; c.__k = k; c.__t = t;
  if (!isFinite(a) || !isFinite(v) || a === v || !mismo || !vis(c) || !vivo() || RM.matches) return;
  const dec = miles ? 0 : Math.min(2, Math.max((m[0].split('.')[1] || '').length, (String(a).split('.')[1] || '').length));
  contar(el, a, v, n => c.__t = n === v ? t : t.replace(NUM, miles ? Math.round(n).toLocaleString('es-AR') : n.toFixed(dec)));
}
const saldos = () => { try { saldo('homeCoins'); saldo('mdGem', 1) } catch (e) { } };
const paso = (el, arriba) => anim(el, [{ opacity: .3, transform: 'translateY(' + (arriba ? 5 : -5) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 140, fill: 'none' });
const rebote = el => anim(el, [{ transform: 'scale(.8)' }, { transform: 'scale(1)' }], { duration: 300, easing: POP, fill: 'none' });

/* --- momentos fuertes (acá, y solo acá, va el rebote y el escalonado largo) --- */
const descubre = (el, o) => anim(el, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], Object.assign({ duration: 520, easing: EIO }, o));
function papeles(col) {  // papelitos: pocos nodos, solo transform, 2-3 segundos
  col = (col || []).concat(['#F2C230', '#F5F5F0', '#F2C230']);
  const c = D.createElement('div'), alto = innerHeight + 40; c.className = 'en-papeles'; c.setAttribute('aria-hidden', 'true'); c.setAttribute('data-tema', 'fijo');
  for (let i = 0; i < 36; i++) { const e = D.createElement('i'); e.style.left = Math.random() * 100 + '%'; e.style.background = col[i % col.length]; c.appendChild(e) }
  D.body.appendChild(c);
  [...c.children].forEach(e => e.animate([{ transform: 'translate3d(0,0,0) rotate(0deg)', opacity: 1 }, { opacity: 1, offset: .8 }, { transform: 'translate3d(' + (Math.random() - .5) * 180 + 'px,' + alto + 'px,0) rotate(' + (Math.random() < .5 ? -1 : 1) * (360 + Math.random() * 540) + 'deg)', opacity: 0 }], { duration: 2000 + Math.random() * 900, delay: Math.random() * 500, easing: 'cubic-bezier(.25,.46,.45,.94)', fill: 'both' }));
  setTimeout(() => c.remove(), 3500);
}
const M = {
  previa(r) {
    q(r, '.en-fig').forEach(f => { const b = f.getBoundingClientRect(); anim(f, [{ opacity: 0, transform: 'translateX(' + (b.left + b.width / 2 > innerWidth / 2 ? 28 : -28) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 450 }) });
    q(r, '.en-mid .en-cr :is(img,svg)').forEach(x => anim(x, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 80 }));
    q(r, '.en-mid h3,.en-mid p,.en-mid .en-cr span').forEach(x => anim(x, FADE, { duration: 240, delay: 160, easing: 'ease' }));
    q(r, '.en-lu,.en-cmp,.en-inf4').forEach((x, i) => sube(x, 60 + DEL[Math.min(i, 5)]));
    q(r, '.en-rb>*').filter(vis).forEach((x, i) => sube(x, 200 + [0, 25, 45, 60, 70][Math.min(i, 4)]));
  },
  final(r, d) {
    if (d && d.rapido) { q(r, '.en-f3 .en-stt i u').forEach(u => { u.__b = 1 }); anim(r, FADE, { duration: 200, easing: 'ease' }); return }  // se simuló: nada que esperar
    const h1 = r.querySelector('.en-fin h1'), cr = q(r, '.en-sco :is(img,svg)'), b = r.querySelector('.en-sco b'), gl = q(r, '.en-gls span'), bl = q(r, '.en-ftab,.en-f3>*').filter(vis), bt = r.querySelector('.en-fbt');
    if (d && (d.derrota || d.resultado === 'derrota')) { [h1, ...cr, b, ...gl, ...bl, bt].forEach((x, i) => anim(x, FADE, { duration: 600, delay: Math.min(i, 6) * 70, easing: 'ease' })); return }  // sin rebote: un fundido más lento
    descubre(h1);
    cr.forEach((x, i) => anim(x, [{ opacity: 0, transform: 'translateX(' + (i ? 24 : -24) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: 200 }));
    anim(b, [{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 320, easing: POP });
    gl.forEach((x, i) => sube(x, 520 + Math.min(i, 8) * 60));
    bl.forEach((x, i) => sube(x, 600 + [0, 60, 110, 150][Math.min(i, 3)], 320));
    q(r, '.en-f3 .en-stt i u').forEach((u, i) => { u.__b = 1; u.style.transformOrigin = '0 50%'; anim(u, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 600, delay: 760 + Math.min(i, 8) * 50 }) });
    anim(r.querySelector('.en-mvp .en-dia'), [{ opacity: 0, transform: 'rotate(45deg) scale(.7)' }, { opacity: 1, transform: 'rotate(45deg) scale(1)' }], { duration: 420, delay: 820, easing: POP });
    anim(bt, FADE, { duration: 240, delay: 700, easing: 'ease' });
  },
  gol(r, d) {  // el número rebota y el marcador toma un instante el color del que marcó
    d = d || {}; anim(d.num || r, [{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 420, easing: POP, fill: 'none' });
    if (!d.color) return;
    const v = D.createElement('i'); v.setAttribute('data-tema', 'fijo'); v.setAttribute('aria-hidden', 'true'); v.style.cssText = 'position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:' + d.color;
    if (getComputedStyle(r).position === 'static') r.style.position = 'relative';
    r.appendChild(v); const an = anim(v, [{ opacity: .6 }, { opacity: 0 }], { duration: 700, easing: 'ease', fill: 'forwards' });
    if (an) an.onfinish = an.oncancel = () => v.remove(); else v.remove();
  },
  fichaje(r) { descubre(r.querySelector('.en-tilde,[data-en-tilde]'), { duration: 420 }); q(r, '.en-card,[data-en-tarjeta]').forEach((x, i) => sube(x, 220 + Math.min(i, 4) * 60, 360)) },
  sorteo(r, d) { const p = d && d.paso || 120; (d && d.bolillas || q(r, '.en-bol,[data-en-bolilla]')).forEach((x, i) => anim(x, [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * p })) },
  campeon(r, d) {
    anim(d && d.trofeo || r.querySelector('.en-trofeo,[data-en-trofeo]'), [{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 520, easing: POP });   // la misma familia que el resultado del final (.8 + rebote)
    if (!RM.matches && !D.querySelector('.en-papeles')) papeles(d && d.colores);
  },
  logro(r) { if (RM.matches) return; if (getComputedStyle(r).position === 'static') r.style.position = 'relative'; r.classList.remove('en-brilla'); r.offsetWidth; r.classList.add('en-brilla') }
};
function momento(n, r, d) { marca++; if (r && M[n] && vivo()) try { M[n](r, d) } catch (e) { } }

/* --- interruptor que su área vuelve a pintar entero (nodo nuevo): la perilla se desliza y el color cambia desde el estado
   anterior, 180 ms. El que conserva su nodo se mueve con su transición (css/movimiento.css, 4) --- */
function interruptores() {
  const ROL = '[role=switch]', id = s => s.getAttribute('aria-label') || s.textContent.trim(), x0 = (p, s) => p.getBoundingClientRect().left - s.getBoundingClientRect().left;
  D.addEventListener('click', e => {
    const s = e.target.closest && e.target.closest(ROL); if (!s || s.disabled || RM.matches || !vivo()) return;
    const k = id(s), est = s.getAttribute('aria-checked'), r = s.getBoundingClientRect(), p = s.firstElementChild, cp = getComputedStyle(p || s, p ? null : '::after'),
      c0 = getComputedStyle(s).backgroundColor, v = { x: p ? x0(p, s) : 0, t: cp.transform, c: cp.backgroundColor };
    requestAnimationFrame(() => {
      if (s.isConnected) return;  // el mismo nodo: lo mueve su transición
      const n = q(D, ROL).find(x => { const b = x.getBoundingClientRect(); return id(x) === k && Math.abs(b.top - r.top) < 3 && Math.abs(b.left - r.left) < 3 });
      if (!n || n.getAttribute('aria-checked') === est) return;
      const np = n.firstElementChild, cn = getComputedStyle(np || n, np ? null : '::after'), fin = cn.transform === 'none' ? '' : ' ' + cn.transform, o = { duration: 180, fill: 'none' };
      anim(n, [{ backgroundColor: c0 }, { backgroundColor: getComputedStyle(n).backgroundColor }], { duration: 180, easing: 'ease', fill: 'none' });
      if (np) anim(np, [{ transform: 'translateX(' + (v.x - x0(np, n)) + 'px)' + fin, backgroundColor: v.c }, { transform: cn.transform, backgroundColor: cn.backgroundColor }], o);
      else anim(n, [{ transform: v.t, backgroundColor: v.c }, { transform: cn.transform, backgroundColor: cn.backgroundColor }], Object.assign({ pseudoElement: '::after' }, o));
    });
  }, true);
}

/* --- fotos listas antes de que hagan falta (no aparecen de golpe en medio de una entrada) --- */
function precargar(l) {
  const n = navigator.connection; if (OFF || !l || !l.length || n && (n.saveData || /2g/.test(n.effectiveType || ''))) return;
  const f = () => l.forEach(u => { const i = new Image(); i.src = u; if (i.decode) i.decode().catch(() => { }) });
  W.requestIdleCallback ? requestIdleCallback(f, { timeout: 3000 }) : setTimeout(f, 600);
}

/* --- la hoja de un área que llega ---
   Las hojas de cada área se piden al entrar (FX.css, js/inicio/inicio.js, index.html). Si lo ya dibujado hiciera transición al
   llegar la hoja, los botones fundirían 200 ms desde el color que tenían sin ella. Mientras viaja una hoja pedida al entrar,
   html[data-en-css] apaga las transiciones (css/movimiento.css) y todo toma sus colores de una vez. Las que se adelantan en
   reposo ([data-en-reposo], js/fifa/fifa.js) no cuentan: su área no está a la vista */
let viajan = 0;
function hojas(ms) {
  for (const m of ms) m.addedNodes.forEach(l => {
    if (l.nodeName !== 'LINK' || l.rel !== 'stylesheet' || l.sheet || l.hasAttribute('data-en-reposo')) return;
    let hecho = 0;
    const fin = () => { if (hecho) return; hecho = 1; requestAnimationFrame(() => requestAnimationFrame(() => { if (--viajan <= 0) { viajan = 0; H.removeAttribute('data-en-css') } })) };
    viajan++; H.setAttribute('data-en-css', ''); l.addEventListener('load', fin, { once: true }); l.addEventListener('error', fin, { once: true }); setTimeout(fin, 4000);
  });
}

/* --- arranque (solo con el movimiento prendido) --- */
let listo = 0, clase = !OFF;
function sinc() {  // el interruptor de animaciones del usuario prende y apaga html.mc-mov
  const v = on(); if (v === clase) return; clase = v; H.classList.toggle('mc-mov', v);
  if (v) pedir(); else { soltar(); q(D, '.en-ind,.en-fantasma,.en-papeles,[data-en-sale]').forEach(x => x.remove()) }
}
function instalar() {
  if (OFF) return;
  envolver();
  if (listo || !D.body) return; listo = 1;
  teclado(); interruptores();
  hoja(D.getElementById('sheet'), { cerrar: () => W.closeModal() });
  new MutationObserver(ms => { for (const m of ms) { const t = m.target, c = m.type === 'attributes' ? t.parentElement && t.parentElement.matches(CONT) : t.closest && t.closest('#home,nav.nav,#enSub'); if (c) return pedir() } })
    .observe(D.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'aria-selected'] });
  new MutationObserver(() => { gen++; sinc(); pedir() }).observe(H, { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', () => { gen++; pedir() });
  if (D.fonts && D.fonts.addEventListener) D.fonts.addEventListener('loadingdone', () => { gen++; pedir() });   // la letra llega después (font-display:swap) y las pestañas cambian de ancho: el marcador se vuelve a medir, sin deslizar
  D.addEventListener('change', () => setTimeout(sinc, 0), true);
  D.addEventListener('pointerdown', avisos);
  new MutationObserver(capas).observe(D.body, { childList: true });
  { const mo = new MutationObserver(hojas); mo.observe(D.body, { childList: true }); if (D.head) mo.observe(D.head, { childList: true }) }   // las hojas de área van en body (detrás de css/fifa.css); las heredadas, en head
  D.addEventListener('scroll', e => { const t = e.target; if (t.nodeType === 1 && t.matches(CAPA)) t.__st = t.scrollTop }, { capture: true, passive: true });
  const hd = D.querySelector('body>header'); if (hd) { new MutationObserver(saldos).observe(hd, { subtree: true, childList: true, characterData: true }); saldos() }
  sinc(); revisar();
}
if (!OFF) { D.readyState === 'loading' ? D.addEventListener('DOMContentLoaded', instalar) : instalar(); addEventListener('load', instalar) }

W.MCMov = { on, reducido, marcador, cambio, entrar, anim, sube, hoja, ventana, cierra, barras, contar, paso, rebote, momento, precargar };
})();
