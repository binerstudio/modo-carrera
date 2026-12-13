/* Poda de una hoja vieja. Quita los selectores MUERTOS y, si a una regla no le queda ninguno, la regla entera.
   Un selector está muerto si:
     --cont=#m12Q,#m12N   todo lo que toca vive dentro de uno de esos contenedores (que el diseño nuevo deja siempre ocultos):
                          el contenedor aparece en el selector (no dentro de :not()) y después solo hay « » o «>»;
     --clases=.a,.b       lleva (obligatoria) una de esas clases / ids que ya nadie dibuja;
     --estatico           alguna clase o id obligatorio no aparece en ningún .js / .html de la app;
     --lineas=12,40-52    la regla empieza en una de esas líneas (lo que anotaron las áreas): entera.
   FRENO: si el recorrido (poda/uso.json) vio a ese selector tocar algo DIBUJADO, no se quita y se avisa («VISTO»),
          salvo --forzar-visto (para lo «pisado» que se confirma a ojo).
   Sin --escribir solo informa. Uso: node poda-aplicar.mjs css/mc12-diseno.css --cont=#m12Q [--escribir] [--lista] */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { reglas, partir, fichas } from './css-reglas.mjs';
const RAIZ = '/home/user/modo-carrera', S = '/tmp/claude-0/s/798034065334/scratchpad';
const args = process.argv.slice(2), arch = args.find(a => !a.startsWith('--'));
const flag = n => { const f = args.find(x => x === '--' + n || x.startsWith('--' + n + '=')); return f ? (f.includes('=') ? f.split('=').slice(1).join('=') : true) : null };
const CONT = flag('cont') && flag('cont') !== true ? String(flag('cont')).split(',').map(s => s.trim()).filter(Boolean) : [];
const CLASES = flag('clases') && flag('clases') !== true ? String(flag('clases')).split(',').map(s => s.trim()).filter(Boolean) : [];
const LINEAS = new Set(); if (flag('lineas') && flag('lineas') !== true) String(flag('lineas')).split(',').forEach(x => { const [a, b] = x.split('-').map(Number); for (let i = a; i <= (b || a); i++) LINEAS.add(i) });
const ESTATICO = !!flag('estatico'), ESCRIBIR = !!flag('escribir'), LISTA = !!flag('lista'), FORZAR = !!flag('forzar-visto');
const MOVER = flag('mover') && flag('mover') !== true ? String(flag('mover')) : '';   /* en vez de borrar: lo quitado va a esa hoja, en el mismo orden y con sus @media */
const CAB = flag('cabecera') && flag('cabecera') !== true ? readFileSync(String(flag('cabecera')), 'utf8') : '';
const t = readFileSync(join(RAIZ, arch), 'utf8');

/* --- recorrido: ¿ese selector tocó algo dibujado? --- */
const usoF = flag('uso') && flag('uso') !== true ? String(flag('uso')) : S + '/poda/uso.json';
let VIS = null, HIT = null, IDX = null;
if (existsSync(usoF) && existsSync(S + '/poda/selectores.json')) {
  const U = JSON.parse(readFileSync(usoF, 'utf8')), SEL = JSON.parse(readFileSync(S + '/poda/selectores.json', 'utf8'));
  VIS = new Set(U.vis); HIT = new Set(U.hit); IDX = new Map(); SEL.forEach((x, i) => { if (x.h === arch) IDX.set(x.ini + ':' + x.k, { i, sel: x.sel }) });
}
/* --- estático --- */
let vivo = () => true;
if (ESTATICO) {
  const fuentes = []; const andar = d => { for (const f of readdirSync(d)) { const p = join(d, f); if (/^(tests|diseno|node_modules|\.git|\.trabajo|\.claude|capturas-ci|assets)$/.test(f)) continue; const s = statSync(p); if (s.isDirectory()) andar(p); else if (/\.(js|html)$/.test(f)) fuentes.push(readFileSync(p, 'utf8')) } };
  andar(RAIZ); const SRC = fuentes.join('\n'), memo = new Map(), e = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  vivo = tok => { if (memo.has(tok)) return memo.get(tok);
    let r = new RegExp('(^|[^A-Za-z0-9_-])' + e(tok) + '([^A-Za-z0-9_-]|$)').test(SRC);
    for (let i = 1; i < tok.length && !r; i++) { const p = tok.slice(0, i); if (!/[-_]$/.test(p) && !/^\d+$/.test(tok.slice(i))) continue; if (new RegExp('(^|[^A-Za-z0-9_-])' + e(p) + "(['\"`]|\\$\\{)").test(SRC)) r = true }
    for (let i = 1; i < tok.length && !r; i++) { const p = tok.slice(i); if (!/^[-_]/.test(p)) continue; if (new RegExp("(['\"`}])" + e(p) + '([^A-Za-z0-9_-]|$)').test(SRC)) r = true }
    memo.set(tok, r); return r };
}
/* --- por contenedor: compuestos y combinadores de primer nivel --- */
function partes(sel) {   // → [{ txt (compuesto, con sus paréntesis), plano (sin el contenido de paréntesis ni corchetes), comb (el que lo precede) }]
  const out = []; let par = 0, cor = 0, cur = '', plano = '', comb = '';
  const cerrar = () => { if (cur) { out.push({ txt: cur, plano, comb }); cur = ''; plano = ''; comb = '' } };
  for (let i = 0; i < sel.length; i++) {
    const c = sel[i];
    if (c === '"' || c === "'") { const q = c; let j = i + 1; while (j < sel.length && sel[j] !== q) { if (sel[j] === '\\') j++; j++ } cur += sel.slice(i, j + 1); i = j; continue }
    if (c === '(') { par++; cur += c; continue } if (c === ')') { par--; cur += c; continue }
    if (c === '[') { cor++; cur += c; continue } if (c === ']') { cor--; cur += c; continue }
    if (par || cor) { cur += c; continue }
    if (/\s/.test(c) || c === '>' || c === '+' || c === '~') { cerrar(); if (c !== ' ' && !/\s/.test(c)) comb = c; else if (!comb) comb = ' '; continue }
    cur += c; plano += c;
  }
  cerrar(); return out;
}
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function deCont(sel) {
  if (!CONT.length) return null;
  const P = partes(sel); let j = -1, cual = null;
  P.forEach((p, i) => { for (const C of CONT) if (new RegExp(esc(C) + '(?![\\w-])').test(p.plano)) { j = i; cual = C }
    /* :is(#a,#b) / :where(#a,#b) con todos sus miembros en la lista */
    const m = /:(?:is|where)\(([^()]*)\)/.exec(p.txt); if (m && m[1].split(',').map(x => x.trim()).every(x => CONT.includes(x))) { j = i; cual = m[1] } });
  if (j < 0) return null;
  for (let i = j + 1; i < P.length; i++) if (P[i].comb !== ' ' && P[i].comb !== '>') return null;
  return cual;
}
function porClase(sel) { if (!CLASES.length) return null; const f = fichas(sel), todos = [...f.ids.map(x => '#' + x), ...f.clases.map(x => '.' + x)]; return CLASES.find(c => todos.includes(c)) || null }
function porEstatico(sel) { if (!ESTATICO) return null; const f = fichas(sel); const falta = [...f.ids.map(x => '#' + x), ...f.clases.map(x => '.' + x)].find(x => !vivo(x.slice(1))); return falta ? 'sin ' + falta : null }

const R = reglas(t), ops = [], vistos = [], det = []; let nSel = 0, nReg = 0;
const movidas = [];
for (const r of R) {
  if (r.tipo !== 'regla') continue;
  const linea = t.slice(0, r.ini).split('\n').length, sels = partir(r.sel);
  const porLinea = LINEAS.has(linea);
  const est = sels.map((s, k) => { const m = porLinea ? 'línea ' + linea : deCont(s) || porClase(s) || porEstatico(s); if (!m) return null;
    if (VIS && !FORZAR) { const u = IDX.get(r.ini + ':' + k); if (u && VIS.has(u.i)) { vistos.push(`${linea}: ${s.slice(0, 120)}   (${m})`); return null } }
    return m });
  const muertos = est.filter(Boolean).length; if (!muertos) continue;
  nSel += muertos;
  const abre = r.ini + r.sel.length + t.slice(r.ini + r.sel.length, r.fin).indexOf('{');
  if (muertos === sels.length) { ops.push({ ini: r.ini, fin: r.fin, por: '' }); nReg++; det.push(`${linea}: − ${r.sel.slice(0, 130)}`); movidas.push({ medios: r.medios, txt: t.slice(r.ini, r.fin) }) }
  else { ops.push({ ini: r.ini, fin: abre, por: sels.filter((s, k) => !est[k]).join(',') }); det.push(`${linea}: ~ ${sels.filter((s, k) => est[k]).join(' , ').slice(0, 130)}`); movidas.push({ medios: r.medios, txt: sels.filter((s, k) => est[k]).join(',') + t.slice(abre, r.fin) }) }
}
let out = t;
for (const o of ops.sort((a, b) => b.ini - a.ini)) out = out.slice(0, o.ini) + o.por + out.slice(o.fin);
/* grupos que quedaron vacíos y renglones en blanco que dejó la poda */
for (let k = 0; k < 4; k++) out = out.replace(/@(media|supports|container|layer)[^{};]*\{\s*\}/g, '');
out = out.split('\n').filter((l, i, a) => l.trim() !== '' || (t.split('\n').includes(l) && (i === 0 || a[i - 1].trim() !== ''))).join('\n');
console.log(`${arch}: ${t.length} → ${out.length} B (−${t.length - out.length}) · ${nReg} reglas enteras, ${nSel} selectores${vistos.length ? ' · VISTOS (no se tocan): ' + vistos.length : ''}${VIS ? '' : ' · SIN recorrido'}`);
if (vistos.length) console.log(vistos.slice(0, LISTA ? 400 : 12).map(x => '  VISTO ' + x).join('\n'));
if (LISTA) console.log(det.join('\n'));
let mov = '';
if (MOVER) {
  let abiertos = [];
  for (const m of movidas) {
    let c = 0; while (c < abiertos.length && c < m.medios.length && abiertos[c] === m.medios[c]) c++;
    if (c < abiertos.length || c < m.medios.length) { if (abiertos.length > c) mov += '}'.repeat(abiertos.length - c) + '\n'; for (let i = c; i < m.medios.length; i++) mov += m.medios[i] + '{\n'; abiertos = m.medios.slice() }
    mov += (abiertos.length ? ' ' : '') + m.txt + '\n';
  }
  if (abiertos.length) mov += '}'.repeat(abiertos.length) + '\n';
  const previo = existsSync(join(RAIZ, MOVER)) && !CAB ? readFileSync(join(RAIZ, MOVER), 'utf8') : '';
  mov = (CAB || previo) + mov;
  console.log(`  → ${MOVER}: ${mov.length} B (${movidas.length} reglas)`);
}
if (ESCRIBIR) { writeFileSync(join(RAIZ, arch), out); if (MOVER) writeFileSync(join(RAIZ, MOVER), mov); console.log('  escrito') }
