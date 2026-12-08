/* MODO CARRERA · maqueta · navegación y movimiento (referencia para la app)
   Reglas: .claude/skills (Emil Kowalski) y diseno/MOVIMIENTO.md
   - Todo lo que se aprieta responde al dedo.
   - Cambiar de pantalla es un fundido cruzado: la vista vieja no desaparece hasta que entra la nueva.
   - Entre pestañas, el contenido entra desde el lado de la pestaña elegida y el marcador amarillo se desliza.
   - Entrar a una sección: una sola entrada por contenedor, escalonada y corta.
   - Los momentos raros y emotivos (previa, final del partido) se llevan el movimiento más rico.
   - ?estatico apaga todo, para las capturas de referencia. */
(() => {
const Q = new URLSearchParams(location.search);
const STATIC = Q.has('estatico');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EO = 'cubic-bezier(.23,1,.32,1)', EIO = 'cubic-bezier(.77,0,.175,1)', ED = 'cubic-bezier(.32,.72,0,1)', POP = 'cubic-bezier(.34,1.56,.64,1)';
const IMG = "../assets/ui/";
const app = document.getElementById('app'), html = document.documentElement;
if (STATIC) html.classList.add('estatico');
// iPhone: sin un listener de touchstart, :active no se dispara y nada responde al dedo
document.addEventListener('touchstart', () => {}, { passive: true });
let cur = null;
const GROUP = { inicio: 'ini', jugar: 'ini', cuenta: 'ini', torneos: 'ini', federacion: 'fed', nuevacarrera: 'new', central: 'car', plantel: 'car', tacticas: 'car', fichajes: 'car', negociacion: 'car', finanzas: 'car', noticias: 'car', temporada: 'car', copas: 'car', previa: 'pre', alineaciones: 'pre', menu: 'pre', final: 'fin' };
const NONAV = ['previa', 'alineaciones', 'menu', 'final', 'nuevacarrera'];
const LBL = {
  'inicio': 'inicio', 'jugar': 'jugar', 'online': 'cuenta', 'federación': 'federacion',
  'central': 'central', 'plantel': 'plantel', 'fichajes': 'fichajes', 'oficina': 'finanzas', 'temporada': 'temporada',
  'equipo titular': 'plantel', 'tácticas': 'tacticas', 'mercado': 'fichajes', 'negociaciones': 'negociacion', 'finanzas': 'finanzas', 'noticias': 'noticias', 'tabla': 'temporada', 'copas': 'copas', 'previa': 'previa', 'alineaciones': 'alineaciones',
  'nueva partida': 'nuevacarrera', 'empezar carrera': 'central', 'empezar': 'central', 'ver previa': 'previa', '¡a jugar!': 'menu', 'fichar': 'negociacion', 'enviar oferta': 'fichajes',
  'plan de juego': 'tacticas', 'modo carrera': 'central', 'próximo partido': 'previa', 'partido rápido': 'previa', 'torneo': 'torneos', 'calendario': 'temporada', 'river plate': 'central'
};
const txt = el => ((el.querySelector('.tt') || el).textContent || '').trim().toLowerCase();
function destino(el) {
  const t = txt(el);
  if (el.closest('.mod')) return t == 'jugar' ? 'final' : t == 'cancelar' ? 'cerrar' : null;
  if (t == 'volver') return 'atras';
  if (t == 'continuar') return el.closest('.tc') ? null : 'central';
  if (t == 'cancelar') return cur == 'negociacion' ? 'fichajes' : null;
  if (el.closest('.bnav,.tabs') && cur == 'federacion') return t == 'inicio' ? 'inicio' : null;
  return LBL[t] || null;
}

/* ---------- celular acostado: la composición horizontal entra escalada ---------- */
function encajar() {
  const ac = innerWidth > 600 && innerHeight < 620;
  html.classList.toggle('acostado', ac);
  if (ac) { const z = innerHeight / 680; Object.assign(app.style, { width: innerWidth / z + 'px', height: '680px', transform: `scale(${z})`, transformOrigin: '0 0' }); }
  else app.style.cssText = '';
}
addEventListener('resize', () => { if ((innerWidth <= 600) !== V) location.replace('?s=' + (cur || 'inicio')); else encajar(); });

/* ---------- marcador que se desliza ---------- */
const NAVS = '.tabs,.bnav,.ptabs';
const visible = el => el && el.offsetParent !== null;
const rectOf = c => { const on = [...c.children].find(x => x.classList.contains('on')); return on ? { x: on.offsetLeft, y: on.offsetTop, w: on.offsetWidth, h: on.offsetHeight } : null; };
const keyOf = c => c.className.split(' ')[0] + ':' + [...c.children].filter(x => !x.classList.contains('ind')).map(a => a.textContent.trim()).join('|');
const idxOf = c => [...c.children].filter(x => !x.classList.contains('ind')).findIndex(x => x.classList.contains('on'));
function prep(c) { // primero se crea el marcador (el contenedor pasa a ser la referencia) y recién después se mide
  let ind = c.querySelector(':scope>.ind');
  if (!ind) { ind = document.createElement('i'); ind.className = 'ind'; ind.style.transition = 'none'; c.prepend(ind); c.classList.add('has-ind'); }
  return ind;
}
function setInd(c, r, anim) {
  if (!r) return;
  const ind = prep(c);
  ind.style.height = r.h + 'px';
  if (!anim || RM) ind.style.transition = 'none';
  ind.style.transform = `translate(${r.x}px,${r.y}px) scaleX(${r.w / 100})`;
  if (!anim || RM) { ind.offsetWidth; ind.style.transition = ''; }
}
function marcar(prev) {
  if (STATIC) return;
  app.querySelectorAll(NAVS + ',.days').forEach(c => {
    if (!visible(c) || c.closest('.ghost')) return;
    prep(c); const r = rectOf(c), p = prev && prev.get(keyOf(c));
    if (p && p.r) { setInd(c, p.r, false); requestAnimationFrame(() => setInd(c, r, true)); } else setInd(c, r, false);
  });
}
function elegir(el) { // grupos que cambian en el lugar: segmentados, categorías, etiquetas
  const c = el.parentElement;
  if (c.matches('.sg,.cats') && !STATIC) { prep(c); setInd(c, rectOf(c), false); }
  [...c.children].forEach(x => x.classList.remove('on')); el.classList.add('on');
  if (c.matches('.sg,.cats') && !STATIC) requestAnimationFrame(() => setInd(c, rectOf(c), true));
}

/* ---------- entradas ---------- */
const A = (el, kf, o) => el && !STATIC && el.animate(RM ? [{ opacity: 0 }, { opacity: 1 }] : kf, Object.assign({ duration: 260, easing: EO, fill: 'backwards' }, o, RM ? { delay: 0, duration: 200, easing: 'ease' } : {}));
const sube = (el, delay = 0, d = 300) => A(el, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { delay, duration: d });
const D = [0, 45, 80, 105, 125, 140]; // escalonado no uniforme: los saltos se achican
function entrarSeccion() {
  const main = app.querySelector('main'); if (!main) return;
  let items = [...main.children].filter(visible);
  if (items.length < 3) items = items.flatMap(x => x.children.length > 1 && !x.matches('.p') ? [...x.children].filter(visible) : [x]);
  items.forEach((el, i) => sube(el, D[Math.min(i, 5)]));
  [...app.children].filter(x => x !== main && visible(x) && !x.matches('.bnav,.dock,.help,.ghost')).forEach(x => A(x, [{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease' }));
}
function entrarPrevia() {
  app.querySelectorAll('.fig').forEach(f => A(f, [{ opacity: 0, transform: `translateX(${f.classList.contains('r') ? 28 : -28}px)` }, { opacity: 1, transform: 'none' }], { duration: 450 }));
  app.querySelectorAll('.mid .cr img').forEach(i => A(i, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 80 }));
  app.querySelectorAll('.mid h3,.mid p,.mid .cr span').forEach(x => A(x, [{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 160, easing: 'ease' }));
  app.querySelectorAll('.lu,.cmp,.inf4').forEach((x, i) => sube(x, 60 + D[Math.min(i, 5)]));
  [...app.querySelectorAll('.rb a')].filter(visible).forEach((x, i) => sube(x, 200 + [0, 25, 45, 60, 70][i]));
}
function entrarFinal() {
  const h1 = app.querySelector('.fin h1');
  A(h1, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 520, easing: EIO });
  const cr = app.querySelectorAll('.sco img');
  A(cr[0], [{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: 200 });
  A(cr[1], [{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: 200 });
  A(app.querySelector('.sco b'), [{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 320, easing: POP });
  app.querySelectorAll('.gls span').forEach((x, i) => sube(x, 520 + i * 60));
  [...app.querySelectorAll('.ftab,.f3>*')].filter(visible).forEach((x, i) => sube(x, 600 + [0, 60, 110, 150][i], 320));
  app.querySelectorAll('.f3 .stt i u').forEach((u, i) => { u.style.transformOrigin = '0 50%'; A(u, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 600, delay: 760 + i * 50 }); });
  A(app.querySelector('.mvp .dia'), [{ opacity: 0, transform: 'rotate(45deg) scale(.7)' }, { opacity: 1, transform: 'rotate(45deg) scale(1)' }], { duration: 420, delay: 820, easing: POP });
  A(app.querySelector('.fbt'), [{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 700, easing: 'ease' });
}

/* ---------- la vista vieja se queda encima mientras entra la nueva ---------- */
function fantasma(soloMain) {
  if (STATIC || RM) return null;
  const src = soloMain ? app.querySelector('main') : null;
  const g = document.createElement('div');
  g.className = 'ghost ' + document.body.className + (src ? '' : ' app');
  Object.assign(g.style, { position: 'absolute', zIndex: 6, pointerEvents: 'none', margin: 0 });
  if (src) {
    Object.assign(g.style, { left: src.offsetLeft + 'px', top: src.offsetTop + 'px', width: src.offsetWidth + 'px', height: src.offsetHeight + 'px', overflow: 'hidden', display: 'flex', flexDirection: 'column' });
    g.append(src.cloneNode(true)); g._scroll = src.scrollTop;
  } else {
    Object.assign(g.style, { inset: 0, height: 'auto' });
    [...app.children].forEach(x => g.append(x.cloneNode(true)));
  }
  return g;
}
function soltar(g, dir) {
  if (!g) return;
  app.append(g);
  if (g._scroll) g.firstChild.scrollTop = g._scroll;
  g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: dir ? `translateX(${-dir * 18}px)` : 'none' }], { duration: 170, easing: 'ease', fill: 'forwards' }).finished.then(() => g.remove()); // la salida es más corta que la entrada
}

/* ---------- navegación ---------- */
function pintar(t) {
  document.body.className = 's-' + t + (NONAV.includes(t) ? ' nonav' : '');
  app.innerHTML = S[t]();
  cur = t;
  const on = app.querySelector('.sub .on'); if (on) on.parentElement.scrollLeft = Math.max(0, on.offsetLeft - 70); // la sub-pestaña activa queda a la vista
}
function ir(t, opt = {}) {
  if (!S[t] || t == cur) return;
  if (t == 'menu' && (cur == 'previa' || cur == 'alineaciones') && !STATIC) return abrirMenu();
  const from = cur, navs = [...app.querySelectorAll(NAVS + ',.sub')].filter(visible);
  const prev = new Map(navs.map(c => [keyOf(c), { r: rectOf(c), i: idxOf(c) }]));
  const mismo = !!from && GROUP[from] == GROUP[t] && t != 'final';
  const g = from ? fantasma(mismo) : null;
  pintar(t);
  if (!opt.pop) history[from ? 'pushState' : 'replaceState']({ s: t }, '', '?s=' + t + (STATIC ? '&estatico' : ''));
  marcar(prev);
  if (STATIC) return;
  let dir = 0; // de qué lado entra: el de la pestaña elegida
  if (mismo) for (const c of [...app.querySelectorAll(NAVS + ',.sub')].filter(visible)) {
    const p = prev.get(keyOf(c)); if (p && p.i != idxOf(c)) { dir = Math.sign(idxOf(c) - p.i); break; }
  }
  soltar(g, dir);
  if (t == 'final') return entrarFinal();
  if (GROUP[t] == 'pre' && GROUP[from] != 'pre') return entrarPrevia();
  if (mismo) A(app.querySelector('main'), [{ opacity: 0, transform: `translateX(${dir * 18}px)` }, { opacity: 1, transform: 'none' }], { duration: 240 });
  else entrarSeccion();
}
addEventListener('popstate', e => { cerrarMenu(true); ir((e.state && e.state.s) || 'inicio', { pop: true }); });

/* ---------- ventana del partido: centrada en compu, hoja que sube en celular ---------- */
function abrirMenu() {
  const w = document.createElement('div'); w.id = 'ov'; w.innerHTML = menuOv(); app.append(w);
  const dim = w.querySelector('.dim'), mod = w.querySelector('.mod');
  dim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease' });
  if (V) { mod.animate(RM ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: RM ? 200 : 480, easing: ED }); arrastrar(mod); }
  else mod.animate(RM ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.96)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: 240, easing: EO });
  dim.addEventListener('click', () => cerrarMenu());
}
function cerrarMenu(ya) {
  const w = document.getElementById('ov'); if (!w) return;
  if (ya) return w.remove();
  const dim = w.querySelector('.dim'), mod = w.querySelector('.mod'), y = mod._y || 0;
  dim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease', fill: 'forwards' });
  const a = V ? mod.animate([{ transform: `translateY(${y}px)` }, { transform: 'translateY(100%)' }], { duration: 300, easing: ED, fill: 'forwards' })
    : mod.animate([{ opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }, { opacity: 0, transform: 'translate(-50%,-50%) scale(.97)' }], { duration: 160, easing: EO, fill: 'forwards' });
  a.finished.then(() => w.remove());
}
function arrastrar(mod) { // sigue al dedo 1:1; se cierra por distancia o por velocidad; hacia arriba, con freno
  let y0 = 0, t0 = 0, on = false;
  mod.addEventListener('pointerdown', e => { if (e.target.closest('a,.mo')) return; on = true; y0 = e.clientY; t0 = e.timeStamp; mod.setPointerCapture(e.pointerId); });
  mod.addEventListener('pointermove', e => { if (!on) return; let d = e.clientY - y0; if (d < 0) d = -Math.sqrt(-d) * 2; mod._y = d; mod.style.transform = `translateY(${d}px)`; });
  const fin = e => { if (!on) return; on = false; const d = mod._y || 0, v = d / Math.max(1, e.timeStamp - t0);
    if (d > 110 || v > 0.11 && d > 12) return cerrarMenu();
    mod.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 300, easing: ED }); mod.style.transform = ''; mod._y = 0; };
  mod.addEventListener('pointerup', fin); mod.addEventListener('pointercancel', fin);
}

/* ---------- controles ---------- */
function paso(a) { // − / +
  const b = a.parentElement.querySelector('b'), up = a.textContent.trim() == '+';
  const m = b.textContent.match(/\d+(?:,\d+)?/); if (!m) return;
  const dec = m[0].includes(','), n = parseFloat(m[0].replace(',', '.')) + (up ? 1 : -1) * (dec ? 0.5 : 1);
  if (n < 0) return;
  b.textContent = b.textContent.replace(m[0], dec ? n.toFixed(1).replace('.', ',') : String(n));
  A(b, [{ opacity: .3, transform: `translateY(${up ? 5 : -5}px)` }, { opacity: 1, transform: 'none' }], { duration: 140, fill: 'none' });
}
function avanzar() { // el día marcado pasa al siguiente
  const days = app.querySelector('.days'); if (!days) return;
  const cells = [...days.children].filter(x => x.classList.contains('day')), i = cells.findIndex(x => x.classList.contains('on'));
  if (!STATIC) { prep(days); setInd(days, rectOf(days), false); }
  cells[i].classList.remove('on'); cells[(i + 1) % cells.length].classList.add('on');
  if (!STATIC) requestAnimationFrame(() => setInd(days, rectOf(days), true));
}
app.addEventListener('click', e => {
  const el = e.target.closest('a,svg.st,.tg,.mo,.card,.ck,.chips span,.cks2 span,.av,.tile,.sq,.hero1,.prox,.ct,.jh');
  if (!el || el.closest('.ghost')) return;
  if (el.matches('svg.st')) { el.classList.toggle('on'); A(el, [{ transform: 'scale(.8)' }, { transform: 'scale(1)' }], { duration: 300, easing: POP, fill: 'none' }); return; }
  if (el.matches('.tg')) return el.classList.toggle('on');
  if (el.matches('.stp a')) return paso(el);
  if (el.matches('.cks2 span')) { const i = el.querySelector('i'); i.classList.toggle('on'); i.textContent = i.classList.contains('on') ? '✓' : ''; return; }
  if (el.matches('.mo')) return elegir(el);
  if (el.matches('.card')) { app.querySelectorAll('.card.on').forEach(c => c.classList.remove('on')); return el.classList.add('on'); }
  if (el.matches('.ck')) { [...el.parentElement.children].forEach(x => x.classList.remove('on')); return el.classList.add('on'); }
  if (el.closest('.cats,.sg,.chips')) return elegir(el);
  const d = destino(el);
  if (d == 'cerrar') return cerrarMenu();
  if (d == 'atras') return history.length > 1 ? history.back() : ir('inicio');
  if (d == 'final') { cerrarMenu(true); return ir('final'); }
  if (d) return ir(d);
  if (el.matches('.av') || txt(el) == 'avanzar') return avanzar();
});

/* ---------- arranque ---------- */
function precargar() { // las fotos quedan listas antes de que se necesiten: no aparecen de golpe en medio de una entrada
  const f = ['modo-carrera', 'proximo-partido', 'partido-rapido', 'torneo', 'online', 'federacion', 'tacticas', 'calendario', 'finanzas', 'academia', 'fichajes', 'prensa', 'lesion', 'sancion', 'estadio-exterior', 'gol', 'titulos', 'selecciones', 'cuenta', 'victoria', 'jugador-busto', 'jugador-silueta-v', 'jugador-brazos-v', 'cesped-v'];
  const v = ['proximo-partido-v', 'partido-rapido-v', 'torneo-v', 'online-v', 'federacion-v'];
  const s = [V ? 'fondo-vertical-previa' : 'fondo-horizontal-previa', 'victoria-fondo'];
  [...f, ...(V ? v : [])].map(n => n + (V ? '-m' : '')).concat(s).forEach(n => { const i = new Image(); i.src = IMG + n + '.webp'; if (i.decode) i.decode().catch(() => {}); });
}
(document.fonts && document.fonts.ready || Promise.resolve()).then(() => { encajar(); ir(Q.get('s') || 'inicio'); if (!STATIC) setTimeout(precargar, 400); });
})();
