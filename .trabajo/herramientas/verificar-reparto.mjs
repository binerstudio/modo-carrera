/* Verifica que el reparto de ref/maqueta-portada.css no perdió ni desordenó ninguna regla.
   1) TEXTO: cada «átomo» (bloque @media + selector + declaraciones) de la maqueta portada tiene que estar en
      css/fifa.css, css/en/*.css o ref/armazon-maqueta.css, con las mismas declaraciones (las variables --en-* se
      reemplazan por su valor oscuro de css/fifa.css y los colores se llevan a una forma única antes de comparar),
      y dentro de cada archivo en el mismo orden que en la maqueta.
      Excepciones declaradas: `:root` (las variables están en css/fifa.css) y las dos reglas de `.en-main`
      (en la app quedó adaptada; las originales están en ref/armazon-maqueta.css).
   2) CASCADA (con --cascada): abre las 19 pantallas de la maqueta a 1280x720 y 390x844, les pone el prefijo en- al DOM y
      compara el estilo calculado de TODOS los elementos (y sus ::before / ::after) con (a) la maqueta portada entera y
      (b) los archivos de la app cargados en el orden real (css/fifa.css, armazón de la maqueta, css/en/carrera.css,
      áreas). Si no hay diferencias, el reparto no cambió qué regla gana en ningún elemento. Los tramos marcados
      «AJUSTES:INICIO … AJUSTES:FIN» (cambios a propósito: auditoría «etapa B», modo claro) no se cargan en esta comparación.
      Con --minimo, (b) carga solo lo que la app tiene cargado en esa pantalla: css/fifa.css más carrera + las 7 áreas de la
      carrera (pantallas de la carrera), o más el área propia (nueva carrera, torneos, cuenta, federación), o nada más (inicio).
   Uso: node verificar-reparto.mjs [--cascada [--minimo]] [--pantalla=central] */
import postcss from 'postcss';
import { readFileSync, readdirSync } from 'node:fs';
const S = '/tmp/claude-0/s/798034065334/scratchpad', REPO = '/home/user/modo-carrera';
const arg = n => { const f = process.argv.find(x => x === '--' + n || x.startsWith('--' + n + '=')); return f ? (f.includes('=') ? f.split('=')[1] : true) : null };
const ORDEN = ['carrera', 'central', 'plantel', 'partido', 'noticias', 'fichajes', 'oficina', 'temporada', 'nuevacarrera', 'torneos', 'cuenta', 'federacion'];
const AREA = { inicio: 'inicio', jugar: 'inicio', central: 'central', plantel: 'plantel', tacticas: 'plantel', previa: 'partido', alineaciones: 'partido', menu: 'partido', final: 'partido', noticias: 'noticias', fichajes: 'fichajes', negociacion: 'fichajes', finanzas: 'oficina', temporada: 'temporada', copas: 'temporada', nuevacarrera: 'nuevacarrera', torneos: 'torneos', cuenta: 'cuenta', federacion: 'federacion' };
const CARRERA = ['central', 'plantel', 'partido', 'noticias', 'fichajes', 'oficina', 'temporada'];
let fallas = 0; const falla = m => { fallas++; console.log('✗ ' + m) };

/* ---------- valores oscuros de las variables (css/fifa.css) ---------- */
const fifa = readFileSync(REPO + '/css/fifa.css', 'utf8');
const VARS = {};
{ const r = postcss.parse(fifa); r.walkRules(ru => { if (!/^:root\b/.test(ru.selector.trim())) return; ru.walkDecls(d => { if (d.prop.startsWith('--en-') && !(d.prop in VARS)) VARS[d.prop] = d.value.trim() }) }) }
const sust = v => { for (let i = 0; i < 6 && /var\(--en-/.test(v); i++) v = v.replace(/var\((--en-[\w-]+)\)/g, (m, n) => n in VARS ? VARS[n] : m); return v };
const col = (r, g, b, a) => `rgba(${+r},${+g},${+b},${+(+a).toFixed(3)})`;
const canon = v => sust(v)
  .replace(/rgba?\(([^()]*)\)/g, (m, x) => { const p = x.split(/[\s,\/]+/).filter(Boolean); return p.length >= 3 && p.every(t => /^[\d.]+%?$/.test(t)) ? col(p[0], p[1], p[2], p[3] == null ? 1 : p[3]) : m })
  .replace(/#([0-9a-fA-F]{3,8})\b/g, (m, h) => { if (h.length === 3) h = h.split('').map(c => c + c).join(''); if (h.length !== 6) return m.toLowerCase(); return col(parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1) })
  .replace(/url\(\.\.\/\.\.\/assets\//g, 'url(../assets/').replace(/\s+/g, ' ').trim();
function atomos(css, nombre) {
  const out = []; let n = 0;
  const regla = (ru, media) => { const decl = ru.nodes.filter(d => d.type === 'decl').map(d => `${d.prop}:${canon(d.value)}${d.important ? '!important' : ''}`).join(';'); ru.selectors.forEach(s => out.push({ n: n++, media, sel: s.trim().replace(/\s+/g, ' '), decl, arch: nombre })) };
  const rec = (nodes, media) => nodes.forEach(nd => { if (nd.type === 'rule') regla(nd, media); else if (nd.type === 'atrule' && nd.name === 'media') rec(nd.nodes, nd.params.replace(/\s+/g, '')); });
  rec(postcss.parse(css).nodes, ''); return out;
}
const fuente = atomos(readFileSync(S + '/ref/maqueta-portada.css', 'utf8'), 'maqueta');
const destinos = { 'css/fifa.css': atomos(fifa, 'css/fifa.css'), 'ref/armazon-maqueta.css': atomos(readFileSync(S + '/ref/armazon-maqueta.css', 'utf8'), 'ref/armazon-maqueta.css') };
for (const f of readdirSync(REPO + '/css/en')) if (f.endsWith('.css')) destinos['css/en/' + f] = atomos(readFileSync(`${REPO}/css/en/${f}`, 'utf8'), 'css/en/' + f);
const clave = a => `${a.media}|${a.sel}|${a.decl}`;
const indice = new Map(); Object.values(destinos).forEach(l => l.forEach(a => { const k = clave(a); (indice.get(k) || indice.set(k, []).get(k)).push(a) }));
const cuenta = {}; let exc = 0;
for (const a of fuente) {
  if (a.sel === ':root') { exc++; postcss.parse(`:root{${a.decl}}`).walkDecls(d => { if (!(d.prop in VARS)) falla(`variable ${d.prop} de la maqueta sin definir en css/fifa.css`); else if (canon(VARS[d.prop]) !== canon(d.value)) falla(`variable ${d.prop}: maqueta ${d.value} ≠ css/fifa.css ${VARS[d.prop]}`) }); continue }
  const h = indice.get(clave(a));
  if (!h) { falla(`falta: ${a.media ? '@media' + a.media + ' ' : ''}${a.sel}{${a.decl.slice(0, 90)}}`); continue }
  if (new Set(h.map(x => x.arch)).size > 1) falla(`repetida en ${[...new Set(h.map(x => x.arch))].join(' y ')}: ${a.sel}`);
  a.dest = h[0]; cuenta[h[0].arch] = (cuenta[h[0].arch] || 0) + 1;
  if (a.sel === '.en-main') { exc++; if (h[0].arch !== 'ref/armazon-maqueta.css') falla('.en-main original fuera del armazón de referencia') }
}
if (!destinos['css/fifa.css'].some(a => a.sel === '.en-main' && /display:flex;flex-direction:column;gap:/.test(a.decl) && /min-height:calc\(/.test(a.decl))) falla('falta .en-main adaptada en css/fifa.css');
/* orden dentro de cada archivo */
for (const arch of Object.keys(destinos)) { let ult = -1, mal = 0; const mios = fuente.filter(a => a.dest && a.dest.arch === arch).sort((x, y) => x.dest.n - y.dest.n); for (const a of mios) { if (a.n < ult) mal++; ult = Math.max(ult, a.n) } if (mal) falla(`${arch}: ${mal} reglas fuera del orden de la maqueta`) }
console.log(`1) TEXTO: ${fuente.length} átomos en la maqueta portada (${exc} con excepción declarada: :root y .en-main)`);
Object.entries(cuenta).sort().forEach(([k, v]) => console.log(`   ${k.padEnd(28)} ${v}`));
console.log(fallas ? `   ${fallas} problemas` : '   ✓ no falta ninguna regla, ninguna está repetida y el orden de cada archivo es el de la maqueta');

/* ---------- 2) cascada ---------- */
if (arg('cascada')) {
  const { chromium } = await import('playwright');
  const PANT = arg('pantalla') ? [arg('pantalla')] : ['inicio', 'central', 'plantel', 'previa', 'noticias', 'alineaciones', 'tacticas', 'fichajes', 'negociacion', 'finanzas', 'temporada', 'copas', 'jugar', 'nuevacarrera', 'torneos', 'cuenta', 'federacion', 'menu', 'final'];
  const portada = readFileSync(S + '/ref/maqueta-portada.css', 'utf8'), armazon = readFileSync(S + '/ref/armazon-maqueta.css', 'utf8');
  const BASE = `html,body{height:100%}body{font-family:'Barlow Semi Condensed','Arial Narrow',sans-serif;color:var(--en-w);background:#050807;overflow:hidden;-webkit-font-smoothing:antialiased}`;
  const b = await chromium.launch(); let dif = 0, elementos = 0; const vistos = new Map();
  for (const [tag, w, h] of [['h', 1280, 720], ['v', 390, 844]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })).newPage();
    for (const s of PANT) {
      await p.goto(`http://localhost:8080/diseno/index.html?s=${s}&estatico`, { waitUntil: 'load' }); await p.waitForTimeout(300);
      /* los tramos «AJUSTES» (auditoría, modo claro) cambian el dibujo a propósito: se sirven los archivos de la app sin ellos */
      await p.route(/\/css\/(fifa|en\/[\w-]+)\.css/, r => { const u = new globalThis.URL(r.request().url()); let t = readFileSync(REPO + u.pathname, 'utf8'); t = t.replace(/\/\* >>> AJUSTES:INICIO[\s\S]*?<<< AJUSTES:FIN \*\//g, ''); r.fulfill({ status: 200, contentType: 'text/css; charset=utf-8', body: t }) });
      const r = await p.evaluate(async ({ portada, armazon, BASE, ORDEN, solo }) => {
        document.querySelectorAll('link[rel=stylesheet]').forEach(l => l.remove());
        document.querySelectorAll('*').forEach(e => { if (e.closest('svg') && e.tagName !== 'svg') return; const c = [...e.classList]; if (c.length) e.setAttribute('class', c.map(x => 'en-' + x).join(' ')) });
        document.querySelectorAll('main').forEach(m => m.classList.add('en-main', 'en-r')); document.body.classList.add('en-r');   // en la app la raíz de cada pantalla es .en-r.en-main; en la maqueta el `*` alcanza a todo
        const css = t => { const e = document.createElement('style'); e.textContent = t; document.head.appendChild(e); return e };
        const hoja = href => new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = () => ok(l); l.onerror = () => ok(l); document.head.appendChild(l) });
        await hoja('/css/fuentes.css'); css(BASE);
        const els = [...document.querySelectorAll('body, body *')].filter(e => !(e.closest('svg') && e.tagName !== 'svg') && e.tagName !== 'SCRIPT' && e.tagName !== 'STYLE');
        const foto = () => els.map(e => [null, '::before', '::after'].map(ps => { const c = getComputedStyle(e, ps); if (ps && c.content === 'none') return null; const o = {}; for (let i = 0; i < c.length; i++) if (!c[i].startsWith('--')) o[c[i]] = c.getPropertyValue(c[i]); return o }));
        const dosCuadros = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        /* las letras se piden recién cuando un estilo las usa: se espera a que estén todas antes de medir (si no, los anchos bailan) */
        const quieto = async () => { for (let i = 0; i < 4; i++) { await dosCuadros(); await document.fonts.ready } await dosCuadros() };
        const A = css(portada); await quieto(); const fa = foto(); A.remove();
        const B = [await hoja('/css/fifa.css'), css(armazon)]; for (const a of ORDEN) if (!solo || solo.includes(a)) B.push(await hoja(`/css/en/${a}.css`));
        await quieto(); const fb = foto();
        const difs = [];
        els.forEach((e, i) => [0, 1, 2].forEach(k => { const x = fa[i][k], y = fb[i][k]; if (!x && !y) return; if (!x || !y) { difs.push([e.className + (k ? ['', '::before', '::after'][k] : ''), 'pseudo', String(!!x), String(!!y)]); return } for (const pr in x) if (x[pr] !== y[pr]) difs.push([(typeof e.className === 'string' ? e.className : e.tagName) + ['', '::before', '::after'][k], pr, x[pr].slice(0, 80), y[pr].slice(0, 80)]) }));
        return { n: els.length, difs };
      }, { portada, armazon, BASE, ORDEN, solo: arg('minimo') ? (CARRERA.includes(AREA[s]) ? ['carrera', ...CARRERA] : AREA[s] === 'inicio' ? [] : [AREA[s]]) : null });
      elementos += r.n; dif += r.difs.length;
      r.difs.forEach(d => { const k = d.slice(0, 2).join(' · '); if (!vistos.has(k)) vistos.set(k, { en: [], a: d[2], b: d[3] }); vistos.get(k).en.push(s + '@' + tag) });
    }
  }
  await b.close();
  console.log(`2) CASCADA${arg('minimo') ? ' (solo los archivos que la app carga en cada pantalla)' : ''}: ${elementos} elementos comparados en ${PANT.length} pantallas × 2 tamaños · ${dif} diferencias de estilo calculado`);
  [...vistos.entries()].slice(0, 80).forEach(([k, v]) => console.log(`   ✗ ${k}: maqueta «${v.a}» · reparto «${v.b}»  (${[...new Set(v.en)].slice(0, 6).join(' ')})`));
  if (dif) fallas++;
  else console.log('   ✓ el reparto no cambia el estilo de ningún elemento de la maqueta');
}
process.exit(fallas ? 1 : 0);
