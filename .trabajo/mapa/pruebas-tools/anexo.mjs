// Arma el anexo «selectores por pantalla» a partir de tests/*.mjs (solo las pruebas que corre el CI en cada push)
import { readFileSync, writeFileSync } from 'node:fs';
const dir = '/home/user/modo-carrera/tests/';
const CI = ['v3juego', 'v3marcador', 'temporadas', 'ficha', 'rotacion', 'mercado', 'divisiones', 'carga-movil', 'eventos', 'etapa6', 'integracion', 'online-sin-cuenta', 'rediseno', 'zona-torneo', 'actualizacion-sw', 'cuenta', 'ligas', 'escritorio', 'partido-igual', 'etapa-a', 'etapa-b', 'etapa-c', 'etapa-d', 'federacion', 'ascensos', 'fifa', 'logo', 'actualizacion'];
// tramos de DISEÑO (el resto es comportamiento)
const DIS = { fifa: [[1, 999]], escritorio: [[1, 999]], logo: [[1, 999]], rediseno: [[222, 284]], 'etapa-b': [[39, 65], [96, 118], [122, 136], [233, 236]], 'etapa-c': [[172, 221]], 'etapa-d': [[274, 328]], federacion: [[345, 427]] };
const esDis = (f, ln) => (DIS[f] || []).some(([a, b]) => ln >= a && ln <= b);
const GR = [
  ['Inicio (#miH, MCInicio)', /#miH|^\.md\b|\.fx-tabs|\.lc\b|\.hero/],
  ['Barra de la carrera, cabecera y ayuda (nav.nav, header, #fxHelp)', /nav\.nav|^\.nav|header|#fxHelp|\.x-club|#ebClubMenu/],
  ['Central (#dashboard, #fxHub, #clubNews, #m12Club)', /#fxHub|#dashboard|#clubNews|#m12Club|^\.(av|mail|ojo|red|not|tab)\b/],
  ['Plantel y ficha (#squad, #m12Q, #playerProfile, #player, .ebFi, #sheet)', /#m12Q|#squad|#playerProfile|#player\b|\.ebFi|#sheet|\.mc4-|\.fld|\.pnq|\.fx-(ext|stars|pitch|kit|x)|\.str\b|\.pcd/],
  ['Previa, alineaciones, menú del partido y partido (#fxPrev, #match, #m12M, #m2dHost, #vp*, #mcPartBarra, #ea*)', /#fxPrev|#match|#m12M|#m2dHost|canvas|#vp|\.vp|#mcPartBarra|#eaMatchBar|#eaPanel|\.mdRes|\.bts \.cb|\.alis|\.fig\b|\.vs \.|\.bar \.|#v3Cancha|\.zvisor/],
  ['Noticias (#news, .nd*)', /#news|\.nd[A-Z]|#ndAviso/],
  ['Fichajes y negociación (#market, #negos, #m12N, #e5*)', /#market|#negos|#m12N\b|#m12nRes|#e5|\.of2|\.send/],
  ['Oficina / finanzas / directiva (#board, #ebFin, #ebDir, #e5Fin)', /#board|#ebFin|#ebDir|\.bars/],
  ['Temporada, tabla, calendario y copas (#league, #m12L, .ea-copa, .ec*)', /#league|#m12L|\.ea-copa|\.cp2|#ebTemp|#ebTsel|\.ebT\b|\.ec[A-Z]|#ec[A-Z]|\.camp|\.otra|\.tabs1|\.gl\b|\.mc-clasico/],
  ['Tácticas y entrenamiento (#tactics, #m12T, #training, #ea*)', /#m12T|#tactics|#training|#eaCnt|\.ea-tabs/],
  ['Nueva carrera y cargar partida (#newcareer, #m12NC, #country, #clubChoice, #saves)', /#country|#clubChoice|#manager|#difficulty|#m12NC|#m12nc|#mc10Q|#saves|#page-saves|#newcareer/],
  ['Mis títulos, mundo, selección, cantera (#ebTit, #world, .ebPan, .ecHoja)', /#ebTit|#world|\.ebPan|\.ecHoja|\.fila\b/],
  ['Torneos y zona del torneo (#mcTor)', /#mcTor|#tNom|#tRen|\.z[a-z]+\b|\.tcard/],
  ['Cuenta y ajustes (#mcCta)', /#mcCta|#c[A-Z][a-z]+\b|\.c[a-z]+2?\b.*#mcCta|\.cfila|\.chj|\.ctem|\.csw/],
  ['Ligas online (#mcLig, #mcOn)', /#mcLig|#mcOn|#on[A-Z]|\.l[a-z]+\b/],
  ['Federación (#mcFed, .fd*)', /#mcFed|\.fd[A-Z]|#fd[A-Z]|\[data-(pri|limite|resumen|tamanos)\]/],
  ['Sorteo, prensa, celebraciones, gemas, pack (#eaSorteo, #mdPrensa, #mdCel, #mdGemas, #mdPack)', /#eaSorteo|\.es-|\.slot|#mdPrensa|#mdCel|#mdGemas|#mdPack|\.md[A-Z]|#xsPanel|#mcSorteo|\.sorteoVer/],
  ['Avisos y globales (.x-toast, .ctoast, .page.active, logo)', /toast|Aviso|\.page\.active|\.mc-sim|\.mc-nom|#mcNueva|link\[rel|meta\[/]
];
const filas = {}; const otros = {};
for (const f of CI) {
  const lines = readFileSync(dir + f + '.mjs', 'utf8').split('\n');
  lines.forEach((l, i) => {
    let m; const reP = /\.(click|fill|selectOption|waitForSelector|hover|tap|check|press|setInputFiles|\$eval|\$\$eval|\$|\$\$|textContent)\(\s*(`(?:[^`\\]|\\.)*`|'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g;
    while ((m = reP.exec(l))) reg(m[2].slice(1, -1), f, i + 1, ['click', 'fill', 'selectOption', 'waitForSelector', 'hover', 'tap', 'check', 'press'].includes(m[1]) ? 'V' : 'D');
    const reE = /(querySelectorAll|querySelector|getElementById|closest|matches)\(\s*(`(?:[^`\\]|\\.)*`|'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g;
    while ((m = reE.exec(l))) reg((m[1] === 'getElementById' ? '#' : '') + m[2].slice(1, -1), f, i + 1, 'D');
  });
}
function reg(sel, f, ln, tipo) {
  if (sel.length < 2 || sel === '*' || /^(button|path|img|svg|canvas|select option|p|h1|a|b)$/.test(sel)) return;
  const g = GR.find(([, re]) => re.test(sel)); const T = g ? (filas[g[0]] = filas[g[0]] || {}) : otros;
  const k = sel; const e = T[k] = T[k] || { V: false, C: new Set(), D: new Set() };
  if (tipo === 'V') e.V = true; (esDis(f, ln) ? e.D : e.C).add(f + ':' + ln);
}
const corta = s => { const a = [...s]; return a.slice(0, 5).join(', ') + (a.length > 5 ? ` … (+${a.length - 5})` : '') };
let md = '';
for (const [g] of GR) { const T = filas[g]; if (!T) continue;
  const comp = Object.entries(T).filter(([, e]) => e.C.size), dis = Object.entries(T).filter(([, e]) => !e.C.size);
  md += `\n### ${g}\n\n**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).\n\n| Selector | V/D | Dónde (prueba:línea) |\n|---|---|---|\n`;
  comp.sort((a, b) => (b[1].V - a[1].V) || a[0].localeCompare(b[0])).forEach(([s, e]) => { md += `| \`${s.replace(/\|/g, '\\|')}\` | ${e.V ? 'V' : 'D'} | ${corta(e.C)}${e.D.size ? ' · diseño: ' + corta(e.D) : ''} |\n` });
  if (dis.length) { md += `\n**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**\n\n| Selector | Dónde |\n|---|---|\n`; dis.forEach(([s, e]) => { md += `| \`${s.replace(/\|/g, '\\|')}\` | ${corta(e.D)} |\n` }) }
}
md += `\n### Otros selectores sin grupo\n\n| Selector | V/D | Dónde |\n|---|---|---|\n`;
Object.entries(otros).forEach(([s, e]) => { md += `| \`${s.replace(/\|/g, '\\|')}\` | ${e.V ? 'V' : 'D'} | ${corta(new Set([...e.C, ...e.D]))} |\n` });
writeFileSync('/tmp/claude-0/s/798034065334/scratchpad/mapa/pruebas-tools/anexo.md', md);
console.log('grupos', Object.keys(filas).length, 'bytes', md.length, 'otros', Object.keys(otros).length);
for (const [g, T] of Object.entries(filas)) console.log(String(Object.keys(T).length).padStart(4), g);
