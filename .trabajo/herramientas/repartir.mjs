/* Reparte ref/maqueta-portada.css entre css/fifa.css (común + inicio), css/en/carrera.css, css/en/<área>.css y
   ref/armazon-maqueta.css (armazón de la maqueta, de referencia).
   - Cada regla se parte por selector («átomo»); cada átomo va al archivo de su dueño:
       1) armazón de la maqueta (.en-app, .en-bg, .en-vig, .en-top, .en-tabs, .en-bnav, .en-help, .en-dock, body.en-s-*, .en-acostado, .en-nonav, .en-main)
       2) destino forzado por la primera clase del selector (tabla FORZADO: componentes comunes → fifa; carta, cancha, ficha → carrera)
       3) por uso en la maqueta (ref/uso-maqueta.json): un área sola → esa área (inicio → fifa); varias de la carrera → carrera; si no → fifa
       4) sin uso: por la primera clase con uso; si ninguna, tabla HUERFANAS
   - Dentro de cada archivo se conserva el orden de la maqueta, sus bloques @media y sus comentarios de sección.
   - Colores: los literales pasan a variables --en-* (tabla abajo) para que html.mc-claro pueda darlos vuelta; en oscuro valen lo mismo.
   - En css/en/*.css las fotos van con ../../assets/ (un nivel más adentro que css/fifa.css).
   - Escribe entre las marcas «PORTADO:INICIO» / «PORTADO:FIN» de cada archivo (lo de afuera de las marcas no se toca).
   Uso: node repartir.mjs [--informe]   (con --informe no escribe: solo lista a dónde va cada componente) */
import postcss from 'postcss';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
const S = '/tmp/claude-0/s/798034065334/scratchpad', REPO = '/home/user/modo-carrera';
const INFORME = process.argv.includes('--informe');
const uso = JSON.parse(readFileSync(S + '/ref/uso-maqueta.json', 'utf8'));
const AREA = { inicio: 'inicio', jugar: 'inicio', central: 'central', plantel: 'plantel', tacticas: 'plantel', previa: 'partido', alineaciones: 'partido', menu: 'partido', final: 'partido', noticias: 'noticias', fichajes: 'fichajes', negociacion: 'fichajes', finanzas: 'oficina', temporada: 'temporada', copas: 'temporada', nuevacarrera: 'nuevacarrera', torneos: 'torneos', cuenta: 'cuenta', federacion: 'federacion' };
const CARRERA = new Set(['central', 'plantel', 'partido', 'noticias', 'fichajes', 'oficina', 'temporada']);
const AREAS = ['central', 'plantel', 'partido', 'noticias', 'fichajes', 'oficina', 'temporada', 'nuevacarrera', 'torneos', 'cuenta', 'federacion'];
const ARMAZON = /\.en-(app|bg|vig|top|tabs|bnav|help|dock)(?![\w-])|^body\.en-|\.en-acostado|\.en-nonav/;
/* destino forzado por la primera clase del selector */
const FORZADO = {};
'r i chip dot sub p ph tile tt ts kick dots btn row stat on-dot vs hd tb sh kpi lbl frow fld sg tg stp sl opt mt pad col fill g2c g3c chips lh lr ovb g o rd tag kv stars crs honly vonly hx vx vo ho flag'.split(' ').forEach(c => FORZADO['en-' + c] = 'fifa');
'card cards pitch grass fi dia st3 at l5'.split(' ').forEach(c => FORZADO['en-' + c] = 'carrera');
/* clases que la maqueta ya no usa en ninguna pantalla (cuadro viejo de copas, etc.) */
const HUERFANAS = { 'en-bk': 'temporada', 'en-bc': 'temporada', 'en-bm': 'temporada', 'en-bfin': 'temporada', 'en-ctr': 'temporada', 'en-rnd': 'temporada' };

/* ---------- colores → variables (en oscuro valen exactamente lo mismo) ---------- */
const TXT = { '#fff': 'b', '#f5f5f0': 'w', '#e3e7e3': 't1', '#dde2de': 't2', '#d9ddd9': 't3', '#d5dad6': 't4', '#c9cfcb': 't5', '#c3cac6': 'tx2', '#bfc6c2': 't6', '#b8c0bb': 't7', '#aeb7b2': 't8', '#a4ada8': 't9', '#9ba5a0': 'mut', '#f0a03c': 'nar', 'var(--en-y)': 'yx', 'var(--en-ok)': 'okx', 'var(--en-red)': 'redx', '#4da3ff': 'infox' };
const SIN_VELO = /\.en-grass|\.en-av(?![\w-])/;   // líneas de la cancha y borde del botón AVANZAR: blancas en los dos modos
function color(prop, val, sel, bloque) {
  let v = val;
  if (prop === 'color') {
    const k = v.trim().toLowerCase();
    const fondo = (bloque.find(d => d.prop === 'background' || d.prop === 'background-color') || {}).value || '';
    const sobreColor = /^(var\(--en-(y|red|ok)\)|#[0-9a-f]{3,8})\b/i.test(fondo.trim());   // texto sobre un fondo propio de color: no se da vuelta
    if (TXT[k] && !sobreColor && !(k === 'var(--en-y)' && /en-go/.test(sel) && 0)) v = `var(--en-${TXT[k]})`;
    return v;
  }
  v = v.replace(/0 8px 22px rgba\(0,0,0,\.38\)/g, 'var(--en-sombra)');
  if (!SIN_VELO.test(sel)) v = v.replace(/rgba\(255,255,255,(\.\d+)\)/g, 'rgb(var(--en-v) / $1)');
  v = v.replace(/rgba\(10,14,12,(\.\d+)\)/g, 'rgb(var(--en-k) / $1)');
  v = v.replace(/rgba\(14,19,17,\.80?\)/g, 'var(--en-pan)').replace(/rgba\(14,19,17,(\.\d+)\)/g, 'rgb(var(--en-pc) / $1)');
  v = v.replace(/rgba\(8,12,10,(\.\d+)\)/g, 'rgb(var(--en-kb) / $1)');
  v = v.replace(/rgba\(16,22,20,(\.\d+)\)/g, 'rgb(var(--en-kv) / $1)').replace(/#101614/gi, 'rgb(var(--en-kv))');
  return v;
}

/* ---------- lectura de la maqueta portada ---------- */
const src = postcss.parse(readFileSync(S + '/ref/maqueta-portada.css', 'utf8'));
const atomos = [];   // { n, media, sel, decl, com, tanda }
let n = 0, tanda = '';
function regla(rule, media, com) {
  const bloque = rule.nodes.filter(d => d.type === 'decl');
  for (const sel0 of rule.selectors) { const sel = sel0.trim();
    const decl = bloque.map(d => `${d.prop}:${color(d.prop, d.value, sel, bloque)}${d.important ? '!important' : ''}`).join(';');
    const crudo = bloque.map(d => `${d.prop}:${d.value}${d.important ? '!important' : ''}`).join(';');
    atomos.push({ n: n++, regla: rule, media, sel, decl, crudo, com, tanda }) }
}
function recorrer(nodes, media) {
  let com = '';
  for (const nd of nodes) {
    if (nd.type === 'comment') { if (!media && /TANDA|VERTICAL|TAMAÑOS REALES/.test(nd.text)) { tanda = nd.text; com = '' } else com = nd.text; continue }
    if (nd.type === 'rule') { regla(nd, media, com); continue }
    if (nd.type === 'atrule' && nd.name === 'media') { recorrer(nd.nodes, nd.params.replace(/\s+/g, '')); com = ''; continue }
    throw new Error('nodo inesperado: ' + nd.type + ' ' + (nd.name || ''));
  }
}
recorrer(src.nodes, '');

/* ---------- destino de cada átomo ---------- */
const clasesDe = sel => (sel.match(/\.en-[\w-]+/g) || []).map(c => c.slice(1));
const areasDe = (lista, media) => { const s = new Set(); (lista || []).forEach(x => { const [p, t] = x.split('@'); if (media === '(max-width:600px)' && t !== 'v') return; if (media === '(min-width:601px)' && t !== 'h') return; s.add(AREA[p]) }); return s };
const porAreas = s => { if (!s.size) return null; if (s.size === 1) { const a = [...s][0]; return a === 'inicio' ? 'fifa' : a } return [...s].every(a => CARRERA.has(a)) ? 'carrera' : 'fifa' };
function destino(a) {
  const sel = a.sel;
  if (sel === ':root') return 'variables';
  if (/^\.en-main$/.test(sel)) return 'armazon+adaptada';
  if (ARMAZON.test(sel)) return 'armazon';
  const cl = clasesDe(sel);
  const m = sel.match(/^\.(en-s-[\w-]+)\s/); if (m) { const p = m[1].slice(5); return AREA[p] === 'inicio' ? 'fifa' : AREA[p] }   // .en-s-<pantalla> …: a su área
  if (cl.length && FORZADO[cl[0]]) return FORZADO[cl[0]];
  let d = porAreas(areasDe(uso.selectores[sel], a.media)); if (d) return d;
  d = porAreas(areasDe(uso.selectores[sel], '')); if (d) return d;                       // usado, pero en la otra orientación
  for (const c of cl) { if (FORZADO[c] && c === cl[0]) return FORZADO[c]; d = porAreas(areasDe(uso.clases[c], '')); if (d) return d; if (HUERFANAS[c]) return HUERFANAS[c] }
  return '???';
}
atomos.forEach(a => a.dest = destino(a));

if (INFORME) {
  const porComp = {};
  atomos.forEach(a => { const c = clasesDe(a.sel)[0] || a.sel; (porComp[c] = porComp[c] || new Set()).add(a.dest) });
  const porDest = {};
  Object.entries(porComp).forEach(([c, d]) => { const k = [...d].sort().join('+'); (porDest[k] = porDest[k] || []).push(c.replace(/^en-/, '')) });
  Object.keys(porDest).sort().forEach(k => console.log(k.padEnd(28), porDest[k].join(' ')));
  console.log('\nátomos:', atomos.length, '· sin destino:', atomos.filter(a => a.dest === '???').map(a => a.sel).join(' | ') || 'ninguno');
  process.exit(0);
}

/* ---------- escritura ---------- */
const MARCA_I = '/* >>> PORTADO:INICIO (generado por herramientas/repartir.mjs a partir de diseno/maqueta.css; no editar a mano: los ajustes van DESPUÉS de PORTADO:FIN) */';
const MARCA_F = '/* <<< PORTADO:FIN */';
function cuerpo(dest, opt = {}) {
  const mios = atomos.filter(a => a.dest === dest || (opt.tambien && opt.tambien.includes(a.dest)));
  let out = [], media = null, tandaAct = null, comAct = null, abierta = false;
  const cerrar = () => { if (abierta) { out.push('}'); abierta = false } };
  /* se reagrupan los átomos consecutivos de una misma regla original */
  for (let i = 0; i < mios.length;) {
    const a = mios[i]; let j = i; const sels = [];
    while (j < mios.length && mios[j].regla === a.regla && mios[j].decl === a.decl) { sels.push(opt.sel ? opt.sel(mios[j].sel) : mios[j].sel); j++ }
    if (a.tanda !== tandaAct) { cerrar(); media = null; tandaAct = a.tanda; if (a.tanda) out.push(`\n/* ${a.tanda.trim()} */`) }
    if (a.media !== media) { cerrar(); media = a.media; if (media) { out.push(`@media${media}{`); abierta = true } comAct = null }
    if (a.com && a.com !== comAct) { comAct = a.com; out.push((abierta ? ' ' : '') + `/* ${a.com.trim()} */`) }
    out.push((abierta ? ' ' : '') + `${sels.join(',')}{${opt.crudo ? a.crudo : opt.url ? a.decl.replace(/url\(\.\.\/assets\//g, 'url(../../assets/') : a.decl}}`);
    i = j;
  }
  cerrar();
  return out.join('\n').replace(/^\n/, '');
}
function escribir(ruta, texto, cabecera) {
  let previo = existsSync(ruta) ? readFileSync(ruta, 'utf8') : null;
  const bloque = `${MARCA_I}\n${texto}\n${MARCA_F}`;
  if (previo == null) previo = `${cabecera}\n${MARCA_I}\n${MARCA_F}\n`;
  const i = previo.indexOf(MARCA_I), f = previo.indexOf(MARCA_F);
  if (i < 0 || f < 0) throw new Error('faltan las marcas PORTADO en ' + ruta);
  writeFileSync(ruta, previo.slice(0, i) + bloque + previo.slice(f + MARCA_F.length));
  console.log('ok', ruta.replace(REPO + '/', ''), texto.length, 'bytes portados');
}
const dual = sel => sel.replace(/^(\.en-s-[\w-]+) (\.en-main)\b/, (m, a, b) => `${a}${b},${a} ${b}`);
mkdirSync(REPO + '/css/en', { recursive: true });
escribir(REPO + '/css/fifa.css', cuerpo('fifa', { sel: dual }), '');
escribir(REPO + '/css/en/carrera.css', cuerpo('carrera', { sel: dual, url: 1 }), `/* MODO CARRERA · «Estadio de noche» · lo común a varias pantallas de la carrera (data-tema="fijo"; lo carga FX.css('carrera') al entrar a la carrera). */`);
for (const ar of AREAS) escribir(`${REPO}/css/en/${ar}.css`, cuerpo(ar, { sel: dual, url: 1 }), `/* MODO CARRERA · «Estadio de noche» · ${ar} (data-tema="fijo"; lo carga FX.css('${ar}')). */`);
/* armazón de la maqueta: tal cual (sin pasar los colores a variables) */
const cabA = `/* ARMAZÓN DE LA MAQUETA (referencia para el agente del armazón; NO se carga en la app).
   Reglas de diseno/maqueta.css, ya con prefijo en-, que arman la estructura de la maqueta: .en-app, .en-bg, .en-vig, .en-top,
   .en-tabs, .en-bnav, .en-help, .en-dock, body.en-s-* / .en-acostado / .en-nonav y las dos reglas de .en-main (en la app
   .en-main quedó adaptada en css/fifa.css: el documento es el que desliza). Están tal cual, en el orden de la maqueta.
   Además, de la maqueta: html,body{height:100%}  body{font-family:'BSC','Arial Narrow',sans-serif;color:var(--w);background:#050807;overflow:hidden;-webkit-font-smoothing:antialiased}
   La ventana / hoja (.en-dim, .en-mod) la usa solo el menú del partido en la maqueta: quedó en css/en/partido.css. */`;
escribir(S + '/ref/armazon-maqueta.css', cuerpo('armazon', { tambien: ['armazon+adaptada'], crudo: true }), cabA);
const perd = atomos.filter(a => a.dest === '???'); if (perd.length) { console.log('SIN DESTINO:', perd.map(a => a.sel).join(' | ')); process.exit(1) }
