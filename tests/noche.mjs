/* MODO CARRERA · «Estadio de noche» · prueba de diseño (reemplaza a tests/fifa.mjs de la 13.0)
   Qué hace:
   1) Recorre las 19 pantallas objetivo de diseno/GUIA.md (una ficha por pantalla en tests/noche/<pantalla>.mjs) y el
      resto de la app (tests/noche/resto.mjs) con una carrera de ejemplo: Argentina, River Plate, 3 fechas jugadas.
   2) Tamaños: h = 1280x720 · v = 390x844 (al doble, como las objetivo) · 664 = 390x664 · 550 = 375x550 ·
      acostado = 844x390. El resto de la app solo en h y v. Movimiento apagado (MC_MOV_OFF = 1), sin red externa.
   3) En cada pantalla y tamaño revisa las REGLAS generales de la guía (cada una es una función con nombre, más abajo):
      0 errores de JS, nada fuera del ancho, foto de fondo, sin estadio.svg, sin desenfoque en vivo, paneles de esquinas
      rectas y sin verde, sin letras de joystick, mosaicos con foto; en horizontal pestañas arriba y barra de ayuda; en
      vertical sin pestañas arriba, barra fija de 5 secciones abajo y sub-pestañas en una fila; en 664 y 550 «nada se
      achica» (los bloques de la ficha miden lo mismo que con 844 de alto); acostado con html.en-acostado, sin ayuda.
      Además corre las aserciones propias de cada ficha (revisar), que incluyen la lógica que no cambia: las pestañas
      navegan, AVANZAR lleva al partido y ¡A JUGAR! abre el mismo menú.
   4) Salidas en tests/out/noche/ (JPEG 85): <pantalla>-<tam>.jpg, resto-<nombre>-h|v.jpg y las comparaciones
      comparar-<pantalla>-h|v.jpg (objetivo de diseno/objetivo/ a la izquierda, juego a la derecha); y
      tests/out/noche.json con las medidas y las fallas. El CI las sube a la rama capturas-ci.
   Uso: node tests/noche.mjs [url] [--solo=central,plantel] [--tam=h,v,664,550,acostado] [--sin-resto]
        [--final=victoria|derrota|empate] [--paralelo=N] [--semilla=N] [--antes="<js>"]
     --solo   solo esas pantallas (crea la carrera si la necesitan); «resto» o «resto-<nombre>» para las del resto.
     --tam    solo esos tamaños.          --sin-resto  sin las pantallas del resto.
     --resto-todos  el resto de la app también en 664, 550 y acostado (sin esto, solo en h y v).
     --final  resultado que se busca para la pantalla del final (por defecto victoria, como la objetivo).
     --semilla  semilla del azar (por defecto 20261208; 0 = azar de verdad).
     --antes  JS que corre dentro de la página justo antes de medir cada pantalla (para probar que una regla detecta algo).
     --paralelo  cuántos tamaños corren a la vez (por defecto 3).                                                      */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { cerrarCapas } from './noche/_ayudas.mjs';
import inicio from './noche/inicio.mjs';
import central from './noche/central.mjs';
import plantel from './noche/plantel.mjs';
import previa from './noche/previa.mjs';
import noticias from './noche/noticias.mjs';
import alineaciones from './noche/alineaciones.mjs';
import tacticas from './noche/tacticas.mjs';
import fichajes from './noche/fichajes.mjs';
import negociacion from './noche/negociacion.mjs';
import finanzas from './noche/finanzas.mjs';
import temporada from './noche/temporada.mjs';
import copas from './noche/copas.mjs';
import jugar from './noche/jugar.mjs';
import nuevacarrera from './noche/nuevacarrera.mjs';
import torneos from './noche/torneos.mjs';
import cuenta from './noche/cuenta.mjs';
import federacion from './noche/federacion.mjs';
import menu from './noche/menu.mjs';
import final from './noche/final.mjs';
import RESTO from './noche/resto.mjs';

/* ---------- argumentos ---------- */
const args = process.argv.slice(2), flags = args.filter(a => a.startsWith('--'));
const flag = n => { const f = flags.find(x => x === '--' + n || x.startsWith('--' + n + '=')); return f ? (f.includes('=') ? f.split('=').slice(1).join('=') : true) : null };
const URL0 = args.find(a => !a.startsWith('--')) || 'http://localhost:8080/index.html';
const ORIGEN = new URL(URL0).origin;
const AQUI = dirname(fileURLToPath(import.meta.url)), REPO = join(AQUI, '..');
const DIR = join(AQUI, 'out', 'noche'), OBJ = join(REPO, 'diseno', 'objetivo');
mkdirSync(DIR, { recursive: true });

const TAMANOS = {
  h: { ancho: 1280, alto: 720, dpr: 1, resto: true, comparar: true, rotulo: 'horizontal 1280×720' },
  v: { ancho: 390, alto: 844, dpr: 2, resto: true, comparar: true, rotulo: 'vertical 390×844' },
  664: { ancho: 390, alto: 664, dpr: 1, rotulo: 'celular 390×664' },
  550: { ancho: 375, alto: 550, dpr: 1, rotulo: 'celular 375×550' },
  acostado: { ancho: 844, alto: 390, dpr: 1, rotulo: 'acostado 844×390' }
};
/* el orden no obliga a rehacer estado: primero las que no necesitan carrera; previa → alineaciones → menú → final, al final */
const FICHAS = [nuevacarrera, cuenta, torneos, federacion, inicio, jugar, central, plantel, tacticas, fichajes, negociacion, finanzas, noticias, temporada, copas, previa, alineaciones, menu, final];
const PARTIDO = ['previa', 'alineaciones', 'menu', 'final'];
const SOLO = flag('solo') ? String(flag('solo')).split(',').map(s => s.trim()).filter(Boolean) : null;
const ORDEN = ['h', 'v', '664', '550', 'acostado'];   /* (las claves numéricas de un objeto salen primero: el orden va aparte) */
const TAMS = flag('tam') ? String(flag('tam')).split(',').map(s => s.trim()).filter(Boolean).sort((a, b) => ORDEN.indexOf(a) - ORDEN.indexOf(b)) : ORDEN;
const SIN_RESTO = !!flag('sin-resto'), RESTO_TODOS = !!flag('resto-todos');
const FINAL = flag('final') && flag('final') !== true ? String(flag('final')) : 'victoria';
const PARALELO = Math.max(1, +flag('paralelo') || 3);
const SEMILLA = flag('semilla') == null || flag('semilla') === true ? 20261208 : (+flag('semilla') || 0);
const ANTES = flag('antes') && flag('antes') !== true ? String(flag('antes')) : '';
{
  const nombres = FICHAS.map(f => f.nombre).concat('resto', RESTO.map(r => 'resto-' + r.nombre));
  const malas = (SOLO || []).filter(n => !nombres.includes(n)).map(n => '--solo=' + n).concat(TAMS.filter(t => !TAMANOS[t]).map(t => '--tam=' + t), ['victoria', 'derrota', 'empate'].includes(FINAL) ? [] : ['--final=' + FINAL]);
  if (malas.length) { console.log(`NOCHE · no conozco ${malas.join(', ')}\npantallas: ${nombres.join(', ')}\ntamaños: ${ORDEN.join(', ')}`); process.exit(2) }
}
const quiere = n => !SOLO || SOLO.includes(n);
function plan(tam) {
  const fichas = FICHAS.filter(f => quiere(f.nombre));
  const resto = SIN_RESTO || !(TAMANOS[tam].resto || RESTO_TODOS) ? [] : RESTO.filter(r => SOLO ? SOLO.includes('resto') || SOLO.includes('resto-' + r.nombre) : true);
  const con = x => x.necesita === 'carrera';
  return [...fichas.filter(f => !con(f)), ...resto.filter(r => !con(r)), ...fichas.filter(f => con(f) && !PARTIDO.includes(f.nombre)), ...resto.filter(con), ...fichas.filter(f => PARTIDO.includes(f.nombre))];
}

/* ---------- navegador ---------- */
const browser = await chromium.launch();
const T0 = Date.now();
const out = { url: URL0, tamanos: {}, pantallas: {}, resto: {}, comparaciones: [], fallas: [], avisos: [] };
const AVISOS = '.ctoast,.mcLogroToast,.x-toast,#ndAviso,#ecAviso,.ndAviso,.mdFlash,.toast,#fdAviso,.ztoast';
const limpiarAvisos = page => page.evaluate(sel => document.querySelectorAll(sel).forEach(x => x.remove()), AVISOS);
/* espera a que no haya pedidos en curso (fotos y CSS que se cargan al entrar a un área), a las fuentes y a dos cuadros */
async function quieto(page, st, max = 8000) {
  const t0 = Date.now(); let calma = 0;
  while (Date.now() - t0 < max) { if (st.pend <= 0) { if (++calma >= 3) break } else calma = 0; await page.waitForTimeout(40) }
  /* los dibujos (js/fifa/<área>.js) y las hojas (css/en/<área>.css) se piden al entrar a un área: mientras llegan la pantalla está
     oculta (html.en-js-falta) o sin vestir. Con la máquina cargada tardan más que la espera general: se los espera aparte, hasta 15 s */
  await page.waitForFunction(() => {
    if (document.documentElement.classList.contains('en-js-falta')) return false;
    const hechos = new Set(performance.getEntriesByType('resource').map(e => e.name));
    return [...document.querySelectorAll('script[id^="mc-fifa-"]')].every(x => !x.src || hechos.has(x.src)) && [...document.querySelectorAll('link[rel=stylesheet][id^="en-css-"]')].every(l => l.sheet);
  }, null, { timeout: 15000 }).catch(() => { });
  await page.evaluate(() => Promise.race([Promise.all([document.fonts.ready, ...[...document.images].filter(i => !i.complete && i.getBoundingClientRect().width).map(i => new Promise(r => { i.addEventListener('load', r); i.addEventListener('error', r) }))]), new Promise(r => setTimeout(r, 1500))]).then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))));
  /* las fotos de fondo (assets/ui) terminan de bajar antes de estar decodificadas: con la máquina cargada la captura salía con el
     panel todavía vacío. Se espera a que cada una que esté a la vista se pueda pintar */
  await page.evaluate(async () => {
    const us = new Set(), toma = bi => { if (bi && bi !== 'none') for (const m of bi.matchAll(/url\("?([^")]+)"?\)/g)) if (/assets\/ui\//.test(m[1])) us.add(m[1]) };
    for (const e of document.querySelectorAll('body, body *')) { const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; toma(getComputedStyle(e).backgroundImage) }
    for (const ps of ['::before', '::after']) { toma(getComputedStyle(document.body, ps).backgroundImage); toma(getComputedStyle(document.documentElement, ps).backgroundImage) }
    await Promise.race([Promise.all([...us].map(u => { const i = new Image(); i.src = u; return i.decode().catch(() => { }) })), new Promise(r => setTimeout(r, 2500))]);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}
/* la carrera de ejemplo: la de la maqueta (Argentina, River Plate) con 3 fechas de liga jugadas → «Fecha 4» */
const crearCarrera = page => page.evaluate(async () => {
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  go('newcareer'); const c = document.getElementById('country'); c.value = 'Argentina'; fillClubs(); document.getElementById('clubChoice').value = 'River Plate'; createCareer();
  for (let i = 0; i < 10; i++) { try { MCSorteoVer.cerrar() } catch (e) { } await esperar(100) }
  let n = 0; while (career.round < 3 && n++ < 10) { openMatch(); if (!match) break; mcSimEnd(); match.finished = true; try { finishMatch() } catch (e) { } }
  try { closeModal() } catch (e) { } go('dashboard');
  return { club: career.club, fecha: career.round + 1, partidos: n };
});

/* ====================================================================================================================
   MEDICIÓN: una sola pasada dentro de la página; devuelve todo lo que miran las reglas generales
   ==================================================================================================================== */
const medir = (page, opc) => page.evaluate(async opc => {
  const D = document, DE = D.documentElement, B = D.body, W = DE.clientWidth, H = innerHeight;
  const cs = (e, p) => getComputedStyle(e, p || null), R = e => e.getBoundingClientRect();
  const nom = e => e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : '');
  const ruta = e => { const p = e.parentElement && e.parentElement.closest('[id]'); return (p ? '#' + p.id + ' ' : '') + nom(e) };
  const seVe = e => { const r = R(e); return r.width >= 1 && r.height >= 1 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) };
  const enVista = r => r.bottom > 0 && r.top < H && r.right > 0 && r.left < W;
  const areaV = r => Math.max(0, Math.min(r.right, W) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, H) - Math.max(r.top, 0));
  /* tapado = en ninguno de 9 puntos el elemento (o algo suyo) es lo que está arriba: lo cubre otra capa. Si el elemento
     queda fuera de la vista (más abajo en la página) decide el primer contenedor suyo que sí asoma: lo que está debajo
     de una capa a pantalla completa (cuenta, torneos, federación) no cuenta aunque no se pueda tocar ningún punto */
  const memoT = new Map();
  const tapado = e => { if (memoT.has(e)) return memoT.get(e); const r = R(e); let libres = 0, puntos = 0;
    const x0 = Math.max(r.left, 0), x1 = Math.min(r.right, W), y0 = Math.max(r.top, 0), y1 = Math.min(r.bottom, H);   /* la parte que asoma */
    if (x1 - x0 >= 1 && y1 - y0 >= 1) for (const fx of [.5, .15, .85]) for (const fy of [.5, .15, .85]) { puntos++; const t = D.elementFromPoint(x0 + (x1 - x0) * fx, y0 + (y1 - y0) * fy); if (!t || t === e || e.contains(t) || t.contains(e)) libres++ }
    const v = puntos > 0 ? libres === 0 : (e.parentElement && e.parentElement !== B && e.parentElement !== DE ? tapado(e.parentElement) : false);
    memoT.set(e, v); return v };
  const rgba = s => { const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/.exec(s || ''); if (!m) return null; return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : (m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4])] };
  const colores = s => [...String(s || '').matchAll(/rgba?\([^)]+\)/g)].map(x => rgba(x[0])).filter(Boolean);
  const urls = s => [...String(s || '').matchAll(/url\(["']?([^"')]+)["']?\)/g)].map(m => m[1]);
  const corto = u => String(u).startsWith('data:') ? 'data:' + String(u).slice(5, 30) : String(u).replace(location.origin, '').replace(/^\//, '').replace(/[?#].*$/, '');
  const esAmarillo = c => !!c && c[3] >= .8 && Math.abs(c[0] - 242) <= 14 && Math.abs(c[1] - 194) <= 16 && Math.abs(c[2] - 48) <= 30;
  const esOscuro = c => !!c && (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255 < .25;
  /* verde de panel: tono entre 95° y 175°, con color (saturación ≥ .3) y oscuro o medio; el gris carbón de la guía no entra */
  const esVerde = c => { if (!c || c[3] < .35) return false; const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; if (mx === mn || mx !== g) return false; const s = l > .5 ? (mx - mn) / (2 - mx - mn) : (mx - mn) / (mx + mn), h = 60 * (2 + (b - r) / (mx - mn)); return h >= 95 && h <= 175 && s >= .3 && l >= .05 && l <= .45 };
  const cuadros = n => new Promise(r => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : r()); f() });

  const todos = [...B.querySelectorAll('*')];
  const fuera = [], fueraLejos = [], fondos = [], estadio = [], borrosos = [], redondos = [], verdes = [], fijosAbajo = [], deslizables = [];
  const NO_PANEL = 'button,a,input,select,textarea,img,svg,canvas,video,label,[role="tab"],[role="switch"]';
  const CANCHA = '.fx-pitch,.en-cancha,.pitch,.lpitch,.cn,canvas,[class*="cancha"],[class*="pitch"],[class*="cesped"]';
  const HOJA = '#sheet,.sheet,.en-hoja,.en-mod';
  const desenfoca = c => { const bf = c.backdropFilter || c.webkitBackdropFilter || 'none', fl = c.filter || 'none'; return bf !== 'none' ? 'backdrop-filter: ' + bf : (/blur\((?!0(px)?\))/.test(fl) ? 'filter: ' + fl : '') };
  /* fondo, desenfoque y estadio.svg de un elemento o de uno de sus pseudo-elementos */
  const capa = (e, c, quien, w, h, area, visible) => {
    const bi = c.backgroundImage;
    if (bi && bi !== 'none') { const us = urls(bi); if (us.some(u => /estadio\.svg/.test(u))) estadio.push(quien); if (us.length && area >= .6 * W * H && visible()) fondos.push({ quien, fotos: us.map(corto) }) }
    const d = desenfoca(c); if (d && w > 120 && h > 120 && visible() && !tapado(e)) borrosos.push({ quien, que: d, ancho: Math.round(w), alto: Math.round(h) });
  };
  for (const e of [DE, B, ...todos]) {
    const r = R(e), c = cs(e); if (c.display === 'none') continue;
    const rend = r.width >= 1 && r.height >= 1; let vis = null; const visible = () => vis === null ? (vis = seVe(e)) : vis;
    if (rend) capa(e, c, ruta(e), r.width, r.height, areaV(r), () => visible() && enVista(r));
    for (const ps of ['::before', '::after']) { const p = cs(e, ps); if (p.content === 'none' || p.content === 'normal' || p.display === 'none') continue; if (p.backgroundImage === 'none' && !desenfoca(p)) continue;
      let w = parseFloat(p.width), h = parseFloat(p.height); if (!(w > 0)) w = r.width; if (!(h > 0)) h = r.height;
      /* una capa recortada (la barra de ayuda repite el fondo de la pantalla, recortado a su franja) no es el fondo de la pantalla */
      const fija = p.position === 'fixed', ar = p.clipPath && p.clipPath !== 'none' ? 0 : fija ? Math.min(w, W) * Math.min(h, H) : Math.min(w * h, areaV(r) || w * h);
      capa(e, p, ruta(e) + ps, w, h, ar, () => e === DE || e === B || fija ? e.checkVisibility() : visible() && enVista(r)) }
    if (e === DE || e === B || !rend) continue;
    if (e.tagName === 'IMG' && areaV(r) >= .6 * W * H && visible()) fondos.push({ quien: ruta(e), fotos: [corto(e.currentSrc || e.src)] });
    /* fuera del ancho (misma idea que revisar() de tests/fifa.mjs) */
    if ((r.right > W + 2 || (r.left < -2 && r.right > 0)) && !e.closest('svg,[aria-hidden="true"]') && visible()) {
      let sc = e.parentElement; while (sc && sc !== B && !/(auto|scroll|hidden|clip)/.test(cs(sc).overflowX)) sc = sc.parentElement;
      /* lo que asoma va a la lista; lo que queda entero fuera de la vista (más abajo, o del todo a la derecha) solo se
         nombra si de verdad agranda el ancho de la página (scrollX) */
      const donde = r.bottom > 0 && r.top < H && r.left < W ? fuera : fueraLejos;
      if ((!sc || sc === B) && donde.length < (donde === fuera ? 8 : 4)) donde.push(ruta(e) + ' (' + Math.round(r.left) + '…' + Math.round(r.right) + ')') }
    /* paneles: todo bloque pintado de 160x60 o más que no sea un control, una imagen ni la cancha */
    if (r.width >= 160 && r.height >= 60 && enVista(r) && !e.matches(NO_PANEL) && !e.closest(CANCHA)) {
      const bg = rgba(c.backgroundColor), grad = /gradient\(/.test(c.backgroundImage) ? colores(c.backgroundImage) : [];
      const borde = parseFloat(c.borderTopWidth) > 0 && (rgba(c.borderTopColor) || [0, 0, 0, 0])[3] > .05;
      if ((bg && bg[3] >= .35) || grad.some(g => g[3] >= .35) || borde) {
        const rad = v => { const p = String(v).split(' ')[0]; return p.endsWith('%') ? parseFloat(p) / 100 * Math.min(r.width, r.height) : parseFloat(p) || 0 };
        const rs = [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomLeftRadius, c.borderBottomRightRadius].map(rad), mx = Math.max(...rs);
        const pildora = mx >= Math.min(r.width, r.height) / 2 - 1, hoja = rs[2] === 0 && rs[3] === 0 && mx <= 14 && (e.matches(HOJA) || r.bottom >= H - 2);
        if (mx > 4.01 && !pildora && !hoja && redondos.length < 6 && visible() && !tapado(e)) redondos.push({ quien: ruta(e), radio: Math.round(mx * 10) / 10 });
        const v = esVerde(bg) ? c.backgroundColor : (grad.find(esVerde) ? 'degradado con rgb(' + grad.find(esVerde).slice(0, 3).join(', ') + ')' : '');
        if (v && verdes.length < 6 && visible() && !tapado(e)) verdes.push({ quien: ruta(e), color: v });
      }
    }
    if ((c.position === 'fixed' || c.position === 'sticky') && r.width >= .9 * W && r.height <= 130 && r.bottom >= H - 3 && r.top > H * .5 && visible()) fijosAbajo.push(e);
    if (/(auto|scroll)/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 8 && areaV(r) >= .5 * W * H && visible()) deslizables.push(e);
  }
  let cargado = []; try { cargado = performance.getEntriesByType('resource').map(x => x.name).filter(n => /estadio\.svg/.test(n)).map(corto) } catch (e) { }

  /* ---- pestañas principales, barra de abajo, sub-pestañas, ayuda ---- */
  const ITEMS = 'button,a,[role="tab"]', SUB = '#enSub,#fxSub,#fxHelp';
  const activo = b => /(^|\s)(on|fx-on|en-on|active|activa)(\s|$)/.test(typeof b.className === 'string' ? b.className : '') || b.getAttribute('aria-selected') === 'true' || !['', 'false'].includes(b.getAttribute('aria-current') || '');
  /* el nombre que se LEE: si el botón lo dibuja con un pseudo-elemento (la 13.0 pinta data-fx con ::after y deja el texto viejo sin tamaño), ese; si no, su texto */
  const texto = b => { for (const ps of ['::after', '::before']) { const p = cs(b, ps), q = p.content; if (q && q !== 'none' && q !== 'normal' && p.display !== 'none' && /[a-záéíóúñ]{3}/i.test(q)) return q.replace(/^["']|["']$/g, '').trim() }
    const t = (b.innerText || '').replace(/\s+/g, ' ').trim(); return (t || b.getAttribute('data-fx') || b.getAttribute('aria-label') || '').trim() };
  const icono = b => [...b.querySelectorAll('svg')].some(s => { const q = R(s); return q.width >= 10 && q.height >= 10 && seVe(s) }) || [b, ...b.querySelectorAll('i,span')].some(x => ['', '::before', '::after'].some(ps => { const q = cs(x, ps); return /svg/.test(q.maskImage || q.webkitMaskImage || '') || /svg/.test(q.backgroundImage || '') }));
  const item = (cont, b) => { const r = R(b), c = cs(b), bg = rgba(c.backgroundColor), col = rgba(c.color);
    let am = esAmarillo(bg) || colores(c.backgroundImage).some(esAmarillo) || ['::before', '::after'].some(ps => { const q = cs(b, ps); return q.content !== 'none' && esAmarillo(rgba(q.backgroundColor)) });
    /* el marcador que se desliza (.en-ind) pinta el amarillo detrás de la pestaña activa */
    if (!am) am = [...cont.querySelectorAll('.en-ind,[class*="marcador"],[class*="-ind"]')].some(i => { const q = R(i), cx = r.left + r.width / 2, cy = r.top + r.height / 2; return q.width > 4 && q.height > 4 && cx >= q.left && cx <= q.right && cy >= q.top && cy <= q.bottom && esAmarillo(rgba(cs(i).backgroundColor)) });
    return { t: texto(b).toUpperCase(), activa: activo(b), fondoAmarillo: am, textoAmarillo: esAmarillo(col), textoOscuro: esOscuro(col), icono: icono(b), x: Math.round(r.left), y: Math.round(r.top), ancho: Math.round(r.width), alto: Math.round(r.height), mayus: c.textTransform === 'uppercase' || (texto(b) === texto(b).toUpperCase()) } };
  const fila = cont => { const its = [...cont.querySelectorAll(ITEMS)].filter(b => seVe(b) && R(b).width > 8); const r = R(cont); return { quien: ruta(cont), arriba: Math.round(r.top), abajo: Math.round(r.bottom), alto: Math.round(r.height), ancho: Math.round(r.width), posicion: cs(cont).position, items: its.map(b => item(cont, b)) } };
  const conts = [...new Set([...D.querySelectorAll('nav,[role="navigation"],[role="tablist"],.fx-tabs,.en-tabs,.en-bnav,.en-nav'), ...fijosAbajo])].filter(c => !c.matches(SUB) && !c.closest(SUB) && seVe(c) && enVista(R(c)) && !tapado(c));
  const filas = conts.map(c => ({ el: c, f: fila(c) })).filter(x => x.f.items.length >= 3);
  const principal = x => x.el.matches('nav.nav,#miH .fx-tabs') ? 0 : 1;
  const arr = filas.filter(x => x.f.arriba < 150 && x.f.abajo < H * .5).sort((a, b) => principal(a) - principal(b) || a.f.arriba - b.f.arriba || b.f.ancho - a.f.ancho)[0];
  const abj = filas.filter(x => x.f.abajo >= H - 3 && x.f.arriba > H * .5 && x.f.ancho >= .9 * W).sort((a, b) => principal(a) - principal(b) || b.f.items.length - a.f.items.length)[0];
  const subEl = [...D.querySelectorAll('#enSub,#fxSub')].find(seVe);
  let sub = null; if (subEl) { const its = [...subEl.querySelectorAll(ITEMS)].filter(seVe), act = its.find(activo), ra = act && R(act); sub = { quien: ruta(subEl), items: its.length, filas: new Set(its.map(b => Math.round(R(b).top / 6))).size, activa: act ? texto(act) : '', activaALaVista: !!ra && ra.left >= -1 && ra.right <= W + 1 && !tapado(act), desliza: subEl.scrollWidth > subEl.clientWidth + 1 } }
  const ay = D.getElementById('fxHelp'); let ayuda = { existe: !!ay, seVe: false };
  if (ay && seVe(ay) && enVista(R(ay))) { const r = R(ay); ayuda = { existe: true, seVe: true, arriba: Math.round(r.top), abajo: Math.round(r.bottom), textos: [...ay.querySelectorAll('button,a,[onclick]')].filter(seVe).map(b => (b.innerText || '').replace(/\s+/g, ' ').trim()), todo: (ay.innerText || '').replace(/\s+/g, ' ').trim() } }
  /* el fondo de la barra de ayuda: sin fondo propio, repite las dos capas del fondo de la pantalla (foto y viñeta) recortadas a su franja */
  if (ayuda.seVe) { const c0 = cs(ay), col = rgba(c0.backgroundColor), capaAy = ps => { const q = cs(ay, ps); return { fija: q.position === 'fixed' && q.display !== 'none' && q.content !== 'none', fotos: urls(q.backgroundImage).map(corto), degrade: /gradient/.test(q.backgroundImage), recorte: q.clipPath } };
    ayuda.fondo = { propio: c0.backgroundImage !== 'none' || !!(col && col[3] > .02), antes: capaAy('::before'), despues: capaAy('::after'), pantalla: urls(cs(B, '::before').backgroundImage).map(corto),
      liso: DE.classList.contains('mc-claro') && !B.hasAttribute('data-en-fondo') } }
  /* vertical: sombras y brillos de los paneles de la columna de contenido que llegan a los márgenes de 10 px sin que nada los recorte */
  const alMargen = [];
  if (W <= 600) { const PX = 10, alcance = t => { let mx = 0; for (const x of t.split(/,(?![^(]*\))/)) { if (/inset/.test(x)) continue; const n = (x.replace(/rgba?\([^)]*\)/, '').match(/-?[\d.]+px/g) || []).map(parseFloat); mx = Math.max(mx, (n[2] || 0) + (n[3] || 0) + Math.abs(n[0] || 0)) } return mx };
    for (const e of todos) { const c = cs(e); if (c.boxShadow === 'none' || c.display === 'none') continue; const al = alcance(c.boxShadow); if (al < 4) continue;
      const r = R(e); if (r.width < 40 || r.height < 20 || !enVista(r) || !seVe(e)) continue;
      if (!(r.left - al < PX - .5 || r.right + al > W - PX + .5) || r.left < PX - .6 || r.right > W - PX + .6) continue;   /* no llega al margen, o el elemento mismo lo ocupa (banda, barra, hoja) */
      let rec = false; for (let n = e.parentElement; n && n !== B; n = n.parentElement) { const nc = cs(n), nr = R(n); if (nc.overflowX !== 'visible' && nr.left >= PX - .6 && nr.right <= W - PX + .6) { rec = true; break } if (nc.position === 'fixed') break }
      if (!rec && !tapado(e)) alMargen.push(ruta(e)) } }
  /* letras de joystick: .fx-key a la vista, o una B / X / Y / A suelta dibujada como tecla (chica, con borde o fondo) */
  const teclas = [];
  D.querySelectorAll('.fx-key,.en-key').forEach(k => { if (seVe(k) && enVista(R(k)) && !tapado(k)) teclas.push(ruta(k) + ' «' + (k.textContent || '').trim() + '»') });
  todos.forEach(e => { if (teclas.length > 8 || e.children.length || e.matches('.fx-key,.en-key')) return; const t = (e.textContent || '').trim(); if (!/^[BXYA]$/.test(t)) return; const r = R(e); if (r.width > 34 || r.height > 34 || !seVe(e) || !enVista(r)) return; const c = cs(e), bg = rgba(c.backgroundColor); if (((bg && bg[3] > .1) || parseFloat(c.borderTopWidth) > 0 || e.closest('#fxHelp,.ay')) && !tapado(e)) teclas.push(ruta(e) + ' «' + t + '»') });

  /* ---- mosaicos con foto ---- */
  const DIBUJO_NO = '.badge-wrap,.club-badge,.esc,.flag,.mc-sim,.mc-nom,.logo,.lc';
  const mosaicos = [...D.querySelectorAll('#miH .fx-tile,.en-tile,.en-mos')].filter(t => seVe(t) && !tapado(t)).map(t => { const r = R(t), fotos = [];
    [t, ...t.querySelectorAll('*')].forEach(x => { for (const ps of ['', '::before', '::after']) { const bi = cs(x, ps).backgroundImage; if (bi && bi !== 'none') urls(bi).forEach(u => fotos.push(corto(u))) } if (x.tagName === 'IMG' && !x.closest(DIBUJO_NO)) fotos.push(corto(x.currentSrc || x.src)) });
    return { titulo: ((t.querySelector('h1,h2,h3,.en-tt,.tt') || {}).textContent || '').replace(/\s+/g, ' ').trim().slice(0, 28), ancho: Math.round(r.width), alto: Math.round(r.height),
      dibujo: [...t.querySelectorAll('svg')].filter(s => !s.closest(DIBUJO_NO) && seVe(s)).map(s => R(s)).filter(q => q.width > 80 || q.height > 80).length,
      deUI: fotos.some(u => /assets\/ui\/[^/]+\.webp$/.test(u)), otras: fotos.filter(u => /\.(webp|jpe?g|png|avif)$/i.test(u) && !/assets\/(ui|escudos|escudos_sf|ligas|marca|icons|jugadores)\//.test(u)) } });

  /* ---- vertical: la barra de abajo sigue pegada después de deslizar hasta el final ---- */
  let pegada = null;
  if (opc.vertical && abj) {
    const sc = [D.scrollingElement || DE, ...deslizables], antes = sc.map(s => s.scrollTop);
    /* instantáneo: con un deslizamiento «suave» la captura que sigue salía a mitad de camino */
    const ir = (s, y) => { try { s.scrollTo({ top: y, behavior: 'instant' }) } catch (e) { s.scrollTop = y } };
    sc.forEach(s => ir(s, s.scrollHeight)); await cuadros(3);
    const r = R(abj.el), t = D.elementFromPoint(r.left + r.width / 2, Math.min(H - 2, r.top + r.height / 2));
    pegada = { desliza: sc.some((s, i) => s.scrollTop > antes[i] + 1), abajo: Math.round(r.bottom), arriba: Math.round(r.top), aLaVista: seVe(abj.el) && !!t && (abj.el === t || abj.el.contains(t)) };
    sc.forEach((s, i) => ir(s, antes[i])); await cuadros(2);
  }
  return { ancho: W, alto: H, altoPagina: DE.scrollHeight, pagina: (D.querySelector('.page.active') || {}).id || '', clasesHtml: DE.className, clasesBody: B.className,
    fuera, fueraLejos, scrollX: DE.scrollWidth > W + 1, anchoPagina: DE.scrollWidth, fondos, estadio: [...new Set(estadio)], estadioCargado: cargado, borrosos: borrosos.slice(0, 6), redondos, verdes,
    arriba: arr ? arr.f : null, abajo: abj ? abj.f : null, pegada, sub, ayuda, alMargen: [...new Set(alMargen)], recorta: CSS.supports('overflow-x', 'clip') && CSS.supports('selector(:has(a))'), teclas, mosaicos, acostado: DE.classList.contains('en-acostado') };
}, opc);

/* ====================================================================================================================
   REGLAS GENERALES (las de diseno/GUIA.md). Cada una recibe la medición (m), el contexto (c) y la ficha (f) y
   devuelve nada si se cumple, o el texto (o los textos) de la falla. c.horizontal = 1280x720; c.vertical = ancho ≤ 600;
   c.acostado = 844x390. f.sinBarras = pantalla sin pestañas ni barra de ayuda.
   ==================================================================================================================== */
const lista = (a, n = 4) => a.slice(0, n).join(', ') + (a.length > n ? ` (+${a.length - n})` : '');
const fondoDe = (f, c) => { const t = typeof f.fondo === 'function' ? f.fondo(c) : (f.fondo || 'general'), lado = c.ancho > 600 ? 'horizontal' : 'vertical'; return t === 'previa' ? `fondo-${lado}-previa` : t === 'victoria' ? 'victoria-fondo' : t === 'derrota' ? 'derrota-fondo' : `fondo-${lado}-suave` };
const REGLAS = {
  /* nada se sale del ancho ni hace deslizar la página hacia el costado */
  ancho(m) { if (m.fuera.length || m.scrollX) return `algo se sale del ancho${m.scrollX ? ` (la página desliza hacia el costado: mide ${m.anchoPagina} de ${m.ancho})` : ''}: ${lista(m.fuera.length ? m.fuera : m.fueraLejos.map(x => x + ' fuera de la vista')) || 'no encontré qué elemento'}` },
  /* la foto de fondo: fondo-horizontal-suave con ancho > 600, fondo-vertical-suave hasta 600; -previa en previa, alineaciones y menú; victoria-fondo / derrota-fondo en el final */
  fondo(m, c, f) { const q = fondoDe(f, c), hay = m.fondos.flatMap(x => x.fotos); if (!hay.some(u => u.includes(`assets/ui/${q}.webp`))) return `la foto de fondo no es assets/ui/${q}.webp (hay: ${lista([...new Set(hay)], 3) || 'ninguna foto'})` },
  /* assets/fifa/estadio.svg no aparece en ningún lado */
  sinEstadioSvg(m) { if (m.estadio.length || m.estadioCargado.length) return `sigue assets/fifa/estadio.svg (${lista(m.estadio.length ? m.estadio : ['se descarga al abrir'])})` },
  /* ningún elemento visible de más de 120x120 px con backdrop-filter ni filter: blur() */
  sinDesenfoque(m) { if (m.borrosos.length) return `desenfoque en vivo en ${lista(m.borrosos.map(b => `${b.quien} ${b.ancho}x${b.alto} (${b.que})`), 3)}` },
  /* paneles con esquinas de 4 px o menos */
  panelesRectos(m) { if (m.redondos.length) return `paneles con esquinas de más de 4 px: ${lista(m.redondos.map(p => `${p.quien} ${p.radio}px`))}` },
  /* el verde no es fondo de panel */
  panelesSinVerde(m) { if (m.verdes.length) return `paneles con fondo verde: ${lista(m.verdes.map(p => `${p.quien} ${p.color}`), 3)}` },
  /* sin letras de joystick (B / X / Y / A) en ninguna pantalla */
  sinLetrasDeJoystick(m) { if (m.teclas.length) return `letras de joystick a la vista: ${lista(m.teclas)}` },
  /* mosaicos con foto de assets/ui/ y sin dibujos SVG grandes */
  mosaicosConFoto(m) { const d = m.mosaicos.filter(x => x.dibujo), s = m.mosaicos.filter(x => !x.deUI), o = m.mosaicos.filter(x => x.otras.length), r = [];
    if (d.length) r.push(`mosaicos con un dibujo SVG grande: ${lista(d.map(x => x.titulo || '(sin título)'), 6)}`);
    if (s.length) r.push(`mosaicos sin foto de assets/ui/: ${lista(s.map(x => x.titulo || '(sin título)'), 6)}`);
    if (o.length) r.push(`mosaicos con fotos que no son de assets/ui/: ${lista(o.flatMap(x => x.otras), 3)}`);
    return r },
  /* horizontal: pestañas arriba, la activa en amarillo #F2C230 con texto oscuro */
  pestanasArriba(m, c, f) { if (!c.horizontal || f.sinBarras) return; const p = m.arriba; if (!p) return 'no hay pestañas arriba';
    const a = p.items.filter(i => i.activa); if (a.length !== 1) return `las pestañas de arriba (${p.quien}) tienen ${a.length} activas`;
    if (!a[0].fondoAmarillo || !a[0].textoOscuro) return `la pestaña activa (${a[0].t}) no está en amarillo #F2C230 con texto oscuro` },
  /* horizontal: barra de ayuda abajo con Volver / Guardar / Bandeja de entrada, que se pueden tocar */
  barraDeAyuda(m, c, f) { if (!c.horizontal || f.sinBarras) return; const a = m.ayuda; if (!a.seVe) return 'no se ve la barra de ayuda (#fxHelp)';
    const falta = ['Volver', 'Guardar', 'Bandeja de entrada'].filter(t => !a.textos.some(x => new RegExp(t, 'i').test(x))); const r = [];
    if (falta.length) r.push(`a la barra de ayuda le falta ${falta.join(', ')} (tiene: ${a.textos.join(' / ') || a.todo})`);
    if (a.abajo < m.alto - 2 || a.abajo > m.alto + 2) r.push(`la barra de ayuda no está pegada abajo (termina en ${a.abajo} de ${m.alto})`);
    return r },
  /* vertical: sin pestañas arriba (las 5 secciones van en la barra de abajo) */
  sinPestanasArriba(m, c) { if (!c.vertical || !m.arriba) return; const p = m.arriba, iguales = m.abajo && p.items.map(i => i.t).join() === m.abajo.items.map(i => i.t).join();
    if (/nav\.nav|#miH .*fx-tabs/.test(p.quien) || iguales) return `hay pestañas arriba (${p.quien}: ${lista(p.items.map(i => i.t), 5)})` },
  /* la barra de ayuda no lleva fondo propio (en la guía la fila de ayuda no tiene fondo): repite la foto y la viñeta de la pantalla, recortadas a su franja.
     Con un velo propio la franja salía unos 10 niveles más clara que la objetivo. En claro, donde el fondo es liso, sí lleva el velo */
  ayudaConElFondo(m) { const a = m.ayuda, f = a.fondo; if (!a.seVe || !f || f.liso) return; const r = [];
    if (f.propio) r.push('la barra de ayuda lleva fondo propio: su franja sale de otro tono que el fondo de la pantalla');
    if (!f.antes.fija || !f.pantalla.length || f.antes.fotos.join() !== f.pantalla.join() || !/^inset\(/.test(f.antes.recorte)) r.push(`la barra de ayuda no repite la foto de la pantalla recortada a su franja (la suya: ${f.antes.fotos.join() || 'ninguna'}; la de la pantalla: ${f.pantalla.join() || 'ninguna'}; recorte: ${f.antes.recorte})`);
    if (!f.despues.fija || !f.despues.degrade || !/^inset\(/.test(f.despues.recorte)) r.push(`la barra de ayuda no repite la viñeta de la pantalla recortada a su franja (recorte: ${f.despues.recorte})`);
    return r },
  /* vertical, en las 19 pantallas de la guía: las sombras y los brillos de los paneles no caen sobre los márgenes de 10 px (en la maqueta, en vertical,
     main recorta lo que sobresale de la columna). Los navegadores sin overflow:clip o sin :has() quedan como antes: ahí no se exige */
  margenSinSombras(m, c, f) { if (!c.vertical || RESTO.includes(f) || !m.recorta) return; if (m.alMargen.length) return `sombras o brillos de paneles sobre los márgenes de 10 px: ${lista(m.alMargen, 3)}` },
  /* vertical: la barra de ayuda (Volver / Guardar / Bandeja) va solo en horizontal */
  sinAyudaEnVertical(m, c) { if (c.vertical && m.ayuda.seVe) return 'se ve la barra de ayuda (#fxHelp), que va solo en horizontal' },
  /* vertical: barra fija abajo con 5 secciones, cada una con ícono y nombre, la activa en amarillo */
  barraDeAbajo(m, c, f) { if (!c.vertical || f.sinBarras) return; const b = m.abajo; if (!b) return 'no hay barra fija abajo con las secciones';
    const r = [], sinIc = b.items.filter(i => !i.icono), sinNom = b.items.filter(i => !i.t), a = b.items.filter(i => i.activa);
    if (b.items.length !== 5) r.push(`la barra de abajo tiene ${b.items.length} secciones y van 5 (${lista(b.items.map(i => i.t), 7)})`);
    if (sinIc.length) r.push(`secciones de la barra de abajo sin ícono: ${lista(sinIc.map(i => i.t || '(sin nombre)'), 5)}`);
    if (sinNom.length) r.push(`${sinNom.length} secciones de la barra de abajo sin nombre`);
    if (a.length !== 1) r.push(`la barra de abajo tiene ${a.length} secciones activas`); else if (!a[0].fondoAmarillo && !a[0].textoAmarillo) r.push(`la sección activa de la barra de abajo (${a[0].t}) no está en amarillo`);
    if (new Set(b.items.map(i => i.y)).size > 1) r.push('las secciones de la barra de abajo no están en una sola fila');
    return r },
  /* vertical: la barra queda pegada al borde de abajo, también después de deslizar la página hasta el final */
  barraPegada(m, c, f) { if (!c.vertical || f.sinBarras || !m.abajo) return; const r = [];
    if (!/fixed|sticky/.test(m.abajo.posicion) || Math.abs(m.abajo.abajo - m.alto) > 1) r.push(`la barra de abajo no está pegada al borde (termina en ${m.abajo.abajo} de ${m.alto}, position: ${m.abajo.posicion})`);
    if (m.pegada && (Math.abs(m.pegada.abajo - m.alto) > 1 || !m.pegada.aLaVista)) r.push(`después de deslizar hasta el final la barra de abajo no queda pegada (termina en ${m.pegada.abajo} de ${m.alto}${m.pegada.aLaVista ? '' : ', tapada'})`);
    return r },
  /* vertical: las sub-pestañas, si hay, en una sola fila que no agranda la página y con la activa a la vista */
  subPestanas(m, c) { if (!c.vertical || !m.sub) return; const s = m.sub, r = [];
    if (s.filas > 1) r.push(`las sub-pestañas (${s.quien}) ocupan ${s.filas} filas`);
    if (m.scrollX) r.push('las sub-pestañas agrandan el ancho de la página');
    if (s.items && !s.activa) r.push('ninguna sub-pestaña está activa'); else if (s.items && !s.activaALaVista) r.push(`la sub-pestaña activa (${s.activa}) no queda a la vista`);
    return r },
  /* acostado: html lleva la clase en-acostado */
  acostadoClase(m, c) { if (c.acostado && !m.acostado) return 'html no lleva la clase en-acostado' },
  /* acostado: la barra de ayuda no se ve */
  acostadoSinAyuda(m, c) { if (c.acostado && m.ayuda.seVe) return 'se ve la barra de ayuda' },
  /* acostado: composición horizontal → se ven las pestañas de arriba */
  acostadoPestanas(m, c, f) { if (!c.acostado || f.sinBarras) return; if (!m.arriba) return 'no se ven las pestañas de arriba (composición horizontal)'; if (m.abajo && m.abajo.items.length >= 5) return 'se ve la barra de abajo del celular parado' }
};
function aplicarReglas(m, ctx, f, reg) {
  for (const [nombre, regla] of Object.entries(REGLAS)) {
    if (f.sinReglas && f.sinReglas[nombre]) { (reg.salteadas = reg.salteadas || {})[nombre] = f.sinReglas[nombre]; continue }
    let r; try { r = regla(m, ctx, f) } catch (e) { r = 'la regla falló: ' + e.message }
    [].concat(r || []).forEach(x => reg.fallas.push(`${nombre}: ${x}`));
  }
}
/* 664 y 550: «nada se achica». Cada bloque de la ficha mide de alto lo mismo (±1 px) con el alto real y con 844, al mismo ancho */
async function nadaSeAchica(page, ctx, f, st) {
  const medirB = () => page.evaluate(sels => sels.map(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width && r.height && e.checkVisibility() ? Math.round(r.height * 10) / 10 : null }), f.bloques);
  const aca = await medirB();
  await page.setViewportSize({ width: ctx.ancho, height: 844 }); await quieto(page, st, 800); const alto = await medirB();
  await page.setViewportSize({ width: ctx.ancho, height: ctx.alto }); await quieto(page, st, 800);
  const fallas = [], medidas = {};
  f.bloques.forEach((s, i) => { medidas[s] = [aca[i], alto[i]];
    if (aca[i] == null && alto[i] == null) fallas.push(`nadaSeAchica: el bloque ${s} no existe o no se ve`);
    else if (aca[i] == null) fallas.push(`nadaSeAchica: el bloque ${s} no se ve en ${ctx.ancho}x${ctx.alto} (con 844 de alto mide ${alto[i]} px)`);
    else if (alto[i] == null || Math.abs(aca[i] - alto[i]) > 1) fallas.push(`nadaSeAchica: ${s} mide ${aca[i]} px de alto y con 844 de alto mide ${alto[i]} px`) });
  return { fallas, medidas };
}

/* ====================================================================================================================
   RECORRIDO de un tamaño: un solo contexto; primero lo que no necesita carrera, después la carrera, una vez
   ==================================================================================================================== */
async function correr(tam) {
  const T = TAMANOS[tam], pl = plan(tam), t0 = Date.now(); if (!pl.length) return;
  const context = await browser.newContext({ viewport: { width: T.ancho, height: T.alto }, deviceScaleFactor: T.dpr, reducedMotion: 'reduce', hasTouch: T.ancho <= 600 || T.alto <= 500, isMobile: false });
  const page = await context.newPage(), st = { pend: 0, errores: [], actual: '(arranque)' };
  page.on('pageerror', e => st.errores.push({ en: st.actual, msg: String(e.message).split('\n')[0].slice(0, 200) })); page.on('dialog', d => d.accept().catch(() => { }));
  const fin = () => { st.pend = Math.max(0, st.pend - 1) }; page.on('request', () => st.pend++); page.on('requestfinished', fin); page.on('requestfailed', fin);
  /* red externa bloqueada. Solo para «ligas online por dentro» (resto) hay un Supabase simulado, el de tests/ligas-simulado.mjs,
     que contesta únicamente mientras esa pantalla está abierta (online.activo): el resto del recorrido va sin sesión y sin red */
  let online = null;
  if (pl.some(f => f.online)) { const sim = await import('./ligas-simulado.mjs'), S = sim.crearServidor(), u = S.usuario('Capitan10', 'capitan@prueba.test', 'clave123');
    online = { email: u.email, clave: u.pass, activo: false, S, SUPA: sim.SUPA }; await context.routeWebSocket(/realtime\/v1\/websocket/, ws => { if (online.activo) S.websocket(ws); else ws.close() }) }
  await context.route(u => !u.href.startsWith(ORIGEN), r => online && online.activo && r.request().url().startsWith(online.SUPA) ? online.S.manejar(r) : r.abort());
  /* movimiento, sorteo, video y conferencia apagados; azar con semilla fija (los datos de ejemplo salen parecidos en cada corrida) */
  await page.addInitScript(semilla => {
    window.MC_MOV_OFF = 1; window.MC_SORTEO_MS = 0; window.MC_VIDEO_MS = 0; window.MC_PRENSA_OFF = 1;
    if (semilla) { let s = semilla >>> 0; Math.random = function () { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
    try { performance.setResourceTimingBufferSize(3000) } catch (e) { }
    try { if (!sessionStorage.getItem('noche_ini')) { sessionStorage.setItem('noche_ini', '1'); localStorage.clear() } } catch (e) { }
  }, SEMILLA);
  await page.goto(URL0, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof go === 'function' && !document.documentElement.classList.contains('mc-cargando'), null, { timeout: 20000 }).catch(() => { });
  /* los avisos sueltos (logros, guardado, novedades) aparecen cuando quieren: se sacan antes de medir y de capturar, y además quedan ocultos */
  await page.addStyleTag({ content: `${AVISOS}{display:none!important}` }).then(h => h.evaluate(e => e.setAttribute('data-tema', 'fijo'))).catch(() => { });
  await page.waitForTimeout(600); await quieto(page, st);
  const ctx = { tam, ancho: T.ancho, alto: T.alto, vertical: T.ancho <= 600, acostado: T.ancho > 600 && T.alto < 620, horizontal: T.ancho > 600 && T.alto >= 620, url: URL0, final: FINAL, memo: {}, online,
    esperar: ms => page.waitForTimeout(ms), quieto: () => quieto(page, st), limpiar: () => limpiarAvisos(page),
    /* algo para contar que no es una falla de diseño (por ejemplo: los datos de ejemplo no salieron como los de la maqueta) */
    avisar: t => out.avisos.push({ pantalla: st.actual, tam, aviso: String(t) }) };
  const info = out.tamanos[tam] = { ancho: T.ancho, alto: T.alto, pantallas: 0 };
  let hayCarrera = false; const vistas = new Map();
  for (const f of pl) {
    const esResto = RESTO.includes(f), clave = (esResto ? 'resto-' : '') + f.nombre, reg = { fallas: [] }, t1 = Date.now(), foto = join(DIR, `${clave}-${tam}.jpg`);
    st.actual = clave;
    try {
      if (f.necesita === 'carrera' && !hayCarrera) { info.carrera = await crearCarrera(page); hayCarrera = true; await limpiarAvisos(page) }
      await f.pasos(page, ctx);
      if (ANTES) await page.evaluate(ANTES);
      await page.mouse.move(-10, -10);   // sin el mouse encima, como las capturas de diseno/objetivo: la respuesta al mouse (:hover) no entra en la comparación
      await quieto(page, st); await limpiarAvisos(page);
      const m = await medir(page, { vertical: ctx.vertical });
      aplicarReglas(m, ctx, f, reg);
      reg.medidas = { pagina: m.pagina, altoPagina: m.altoPagina, fondos: [...new Set(m.fondos.flatMap(x => x.fotos))], arriba: m.arriba && { quien: m.arriba.quien, items: m.arriba.items.map(i => i.t + (i.activa ? '*' : '')) }, abajo: m.abajo && { quien: m.abajo.quien, items: m.abajo.items.map(i => i.t + (i.activa ? '*' : '')), alto: m.abajo.alto }, sub: m.sub, ayuda: m.ayuda.seVe ? m.ayuda.textos : null, mosaicos: m.mosaicos.length, clasesHtml: m.clasesHtml };
      await limpiarAvisos(page); const bytes = await page.screenshot({ path: foto, type: 'jpeg', quality: 85 });
      /* dos pantallas distintas no pueden dar la misma imagen: si pasa, quedó una capa encima o no se llegó a la pantalla */
      const huella = createHash('sha1').update(bytes).digest('hex'), igual = vistas.get(huella); if (igual) reg.fallas.push(`capturaRepetida: la captura es idéntica a la de «${igual}» (¿quedó una capa encima o no se llegó a la pantalla?)`); else vistas.set(huella, clave);
      if ((tam === '664' || tam === '550') && f.bloques && f.bloques.length) { const b = await nadaSeAchica(page, ctx, f, st); reg.fallas.push(...b.fallas); reg.medidas.bloques = b.medidas }
      if (f.revisar) (await f.revisar(page, ctx) || []).forEach(x => reg.fallas.push(String(x)));
    } catch (e) {
      reg.fallas.push('no se pudo abrir o revisar: ' + String(e && e.message || e).split('\n')[0].slice(0, 220));
      if (!existsSync(foto)) try { await page.screenshot({ path: foto, type: 'jpeg', quality: 85 }) } catch (e2) { }
      try { await cerrarCapas(page) } catch (e2) { }
    }
    try { if (f.salir) await f.salir(page, ctx) } catch (e) { reg.fallas.push('salir: ' + String(e && e.message || e).split('\n')[0].slice(0, 160)) }
    /* por las dudas: nada de esta pantalla queda encima de la siguiente (capas a pantalla completa, hojas, ventana) */
    if (!PARTIDO.includes(f.nombre) || f.nombre === 'final') try { await cerrarCapas(page) } catch (e) { }
    const ej = st.errores.filter(x => x.en === clave); if (ej.length) reg.fallas.push(`erroresJS: ${ej.length} errores de JS (${lista([...new Set(ej.map(x => x.msg))], 2)})`);
    reg.ms = Date.now() - t1; info.pantallas++;
    ((esResto ? out.resto : out.pantallas)[f.nombre] = (esResto ? out.resto : out.pantallas)[f.nombre] || {})[tam] = reg;
    reg.fallas.forEach(x => out.fallas.push({ pantalla: clave, tam, falla: x }));
  }
  const sueltos = st.errores.filter(x => x.en === '(arranque)'); if (sueltos.length) out.fallas.push({ pantalla: '(arranque)', tam, falla: `erroresJS: ${lista([...new Set(sueltos.map(x => x.msg))], 3)}` });
  info.ms = Date.now() - t0; info.memo = ctx.memo;
  await context.close();
}

/* ====================================================================================================================
   COMPARACIONES: objetivo a la izquierda y juego a la derecha, mismo tamaño, con su rótulo (una página de Playwright)
   ==================================================================================================================== */
async function comparar() {
  const tams = TAMS.filter(t => TAMANOS[t].comparar), fichas = FICHAS.filter(f => quiere(f.nombre)); if (!tams.length || !fichas.length) return;
  for (const tam of tams) {
    const T = TAMANOS[tam], M = 12, CAB = 46;
    const context = await browser.newContext({ viewport: { width: T.ancho * 2 + M * 3, height: T.alto + CAB + M }, deviceScaleFactor: T.dpr });
    const page = await context.newPage();
    for (const f of fichas) {
      const obj = join(OBJ, `${f.nombre}-${tam}.jpg`), cap = join(DIR, `${f.nombre}-${tam}.jpg`);
      if (!existsSync(obj)) { out.fallas.push({ pantalla: f.nombre, tam, falla: `comparar: falta diseno/objetivo/${f.nombre}-${tam}.jpg` }); continue }
      if (!existsSync(cap)) { out.fallas.push({ pantalla: f.nombre, tam, falla: 'comparar: no hay captura del juego' }); continue }
      const img = p => 'data:image/jpeg;base64,' + readFileSync(p).toString('base64');
      const col = (rot, src, color) => `<div><div class="c"><b style="background:${color}">${rot}</b><span>${f.nombre} · ${T.rotulo}</span></div><img src="${img(src)}"></div>`;
      await page.setContent(`<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;background:#0b0e0d;color:#f5f5f0;font:700 14px/1 Arial,Helvetica,sans-serif}
        .f{display:flex;gap:${M}px;padding:0 ${M}px ${M}px}.c{height:${CAB}px;display:flex;align-items:center;gap:10px;white-space:nowrap;overflow:hidden}.c b{color:#141414;padding:6px 10px;letter-spacing:.08em}.c span{color:#9ba5a0;font-weight:400}
        img{display:block;width:${T.ancho}px;height:${T.alto}px;object-fit:contain;object-position:top left;background:#000}</style>
        <div class="f">${col('OBJETIVO', obj, '#f5f5f0')}${col('JUEGO', cap, '#f2c230')}</div>`, { waitUntil: 'load' });
      await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => { }))));
      const sal = `comparar-${f.nombre}-${tam}.jpg`; await page.screenshot({ path: join(DIR, sal), type: 'jpeg', quality: 85 }); out.comparaciones.push(sal);
    }
    await context.close();
  }
}

/* ---------- corrida ---------- */
{ const cola = TAMS.slice(), hilo = async () => { while (cola.length) { const t = cola.shift(); try { await correr(t) } catch (e) { out.fallas.push({ pantalla: '(recorrido)', tam: t, falla: 'se cortó el recorrido: ' + String(e && e.message || e).split('\n')[0].slice(0, 240) }) } } };
  await Promise.all(Array.from({ length: Math.min(PARALELO, cola.length) }, hilo)) }
await comparar();
await browser.close();
out.segundos = Math.round((Date.now() - T0) / 100) / 10;
writeFileSync(join(AQUI, 'out', 'noche.json'), JSON.stringify(out, null, 1));

/* ---------- informe corto: fallas agrupadas por pantalla; la misma falla en varios tamaños va en un renglón, y la que se
   repite en 5 pantallas o más (armazón) va una sola vez, arriba ---------- */
const porFalla = new Map(), porPantalla = new Map();
for (const x of out.fallas) { const q = porFalla.get(x.falla) || { pantallas: new Set(), tams: new Set() }; porFalla.set(x.falla, q); q.pantallas.add(x.pantalla); q.tams.add(x.tam) }
const comunes = [...porFalla].filter(([, q]) => q.pantallas.size >= 5);
for (const x of out.fallas) { if (porFalla.get(x.falla).pantallas.size >= 5) continue; const p = porPantalla.get(x.pantalla) || new Map(); porPantalla.set(x.pantalla, p); p.set(x.falla, (p.get(x.falla) || []).concat(x.tam)) }
const nP = Object.keys(out.pantallas).length, nR = Object.keys(out.resto).length, enOrden = t => [...t].sort((a, b) => ORDEN.indexOf(a) - ORDEN.indexOf(b)).join(' ');
console.log(`NOCHE · ${nP} pantallas${nR ? ' + ' + nR + ' del resto' : ''} · tamaños ${TAMS.join(', ')} · ${out.comparaciones.length} comparaciones · ${out.segundos} s`);
if (!out.fallas.length) console.log('NOCHE · OK');
else {
  console.log(`NOCHE · ${out.fallas.length} FALLAS (${porFalla.size} distintas) en ${new Set(out.fallas.map(x => x.pantalla)).size} pantallas:`);
  if (comunes.length) { console.log('EN VARIAS PANTALLAS'); for (const [falla, q] of comunes) console.log(`  [${enOrden(q.tams)}] ${falla}\n      en ${q.pantallas.size}: ${[...q.pantallas].join(', ')}`) }
  for (const [p, fs] of porPantalla) { console.log(p); for (const [falla, tams] of fs) console.log(`  [${enOrden(tams)}] ${falla}`) }
}
if (out.avisos.length) { console.log('AVISOS (no cuentan como falla)'); const av = new Map(); for (const x of out.avisos) av.set(x.pantalla + ': ' + x.aviso, (av.get(x.pantalla + ': ' + x.aviso) || []).concat(x.tam)); for (const [t, tams] of av) console.log(`  [${enOrden(tams)}] ${t}`) }
console.log(`capturas y comparaciones en tests/out/noche/ · detalle en tests/out/noche.json`);
process.exit(out.fallas.length ? 1 : 0);
