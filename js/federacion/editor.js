/* ===== MODO CARRERA 12.24 · MODO FEDERACIÓN · EDITOR DE LIGAS DEL PAÍS =====
   Pantallas de Ligas del País sobre js/federacion/ligas.js (MCFedLigas): pirámide (agregar, quitar, reordenar, fusionar,
   dividir en zonas), formato de cada división, ascensos y descensos entre niveles, copas, cupos, calendario, reglas,
   economía, identidad e historia, clubes (crear, editar, borrar, fusionar, refundar, mover, sancionar), plantillas
   y la pantalla de cambios pendientes (con la votación de los clubes). Mismo diseño que el resto (etapa B). */
(function () {
'use strict';
if (!window.MCFedUI || !MCFedUI._ext) return;
const U = MCFedUI._ext, { V, VISTAS, T, LIGV, hd, tabs, seg, barra, escudo, fila, vacio, IC, esc, num, plata, temp, ref, aviso, res, pintar, ir, F, M, fold } = U;
const L = () => window.MCFedLigas;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const cl = o => JSON.parse(JSON.stringify(o));
Object.assign(T, { ligas: 'Ligas del País', fr: 'Ascensos y descensos', copa: 'Copa', nuevaCopa: 'Nueva copa', pend: 'Cambios pendientes', comp: 'Competiciones' });
LIGV.push('fr', 'copa', 'pend', 'nuevaCopa');
V.ed = V.ed || {}; V.fx = V.fx || {};
const IX = { flecha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5v14M4 15l4 4 4-4M16 19V5M12 9l4-4 4 4"/></svg>',
  arriba: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',
  abajo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  baja: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7l5.5 5.5 3.5-3.5L20 16"/><path d="M15 16h5v-5"/></svg>' };

/* ---------- piezas ---------- */
const lum = h => { const v = parseInt(String(h).slice(1), 16) || 0; return ((v >> 16) * .3 + ((v >> 8) & 255) * .59 + (v & 255) * .11) / 255 };
function logo(ide, size) { ide = ide || {}; size = size || 32; const c1 = ide.c1 || '#1f4e9a', c2 = ide.c2 || '#ffffff', s = esc(ide.sigla || ''), tx = lum(c1) > .6 ? '#10203a' : '#ffffff';
  const f = ide.forma === 'circulo' ? `<circle cx="32" cy="32" r="27" fill="${c1}" stroke="${c2}" stroke-width="4"/>` : ide.forma === 'hex' ? `<path d="M32 4l24 14v28L32 60 8 46V18z" fill="${c1}" stroke="${c2}" stroke-width="4"/>`
    : ide.forma === 'banda' ? `<rect x="6" y="10" width="52" height="44" rx="8" fill="${c1}" stroke="${c2}" stroke-width="4"/><path d="M6 40L58 22" stroke="${c2}" stroke-width="6"/>` : `<path d="M32 4 L57 12 V30 C57 45 46 55 32 60 C18 55 7 45 7 30 V12 Z" fill="${c1}" stroke="${c2}" stroke-width="4"/>`;
  return `<svg class="fdLg" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">${f}<text x="32" y="39" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${s.length > 2 ? 15 : 19}" fill="${tx}">${s}</text></svg>` }
const tempL = (X, s) => X.cal && X.cal.tipo === 'anual' ? String(s + 1) : temp(s);
const step = (k, c, v, min, max, p, txt) => `<span class="fdStep"><button type="button" aria-label="Menos" ${v - p < min ? 'disabled' : ''} onclick="MCFedUI.edSet('${k}','${c}',${Math.round((v - p) * 100) / 100})">−</button><b>${txt != null ? txt : v}</b><button type="button" aria-label="Más" ${v + p > max ? 'disabled' : ''} onclick="MCFedUI.edSet('${k}','${c}',${Math.round((v + p) * 100) / 100})">+</button></span>`;
const lab = (t, h, d) => `<div class="fdCampo"><span class="et"><b>${esc(t)}</b>${d ? `<small>${esc(d)}</small>` : ''}</span>${h}</div>`;
const sw = (t, k, c, v, d) => `<div class="fdRow fdSwR"><span class="tx"><b>${esc(t)}</b>${d ? `<small>${esc(d)}</small>` : ''}</span><span class="de"><button type="button" role="switch" aria-checked="${!!v}" aria-label="${esc(t)}" class="fdSwB${v ? ' on' : ''}" onclick="MCFedUI.edSet('${k}','${c}',${v ? 0 : 1})"><i></i></button></span></div>`;
const sg = (k, c, l, cur) => seg(l, cur, `MCFedUI.edSet('${k}','${c}',`);
const pendDe = (X, clave) => (X.pend || []).find(p => p.clave === clave && (p.est === 'pend' || p.est === 'conf' || p.est === 'forz'));
const chipPend = (X, clave) => { const p = pendDe(X, clave); return p ? `<p class="fdNota">${IC.info}<span>Hay un cambio pendiente: ${esc(p.txt)}. Rige desde ${tempL(X, X.season + 1)}.</span></p>` : '' };
/* borrador de lo que se está editando (se propone con un botón; no cambia nada hasta cerrar la temporada) */
function draft(k) { if (V.ed[k]) return V.ed[k]; const X = F(), [t, id] = k.split(':'), d = X.divs.find(x => x.id === id), p = pendDe(X, k === 'cal' ? 'cal|' : k === 'cupos' ? 'cupos|' : t + '|' + id);
  let v = null; if (t === 'fmt') v = Object.assign(cl(d.fmt), p ? p.d.fmt : {}), v.n = (pendDe(X, 'tam|' + id) || { d: { n: d.fmt.n } }).d.n;
  else if (t === 'reg') v = cl(p ? p.d.reg : d.reg); else if (t === 'eco') v = Object.assign(cl(d.eco), p ? p.d.eco : {}, { rep: (pendDe(X, 'reparto|' + id) || { d: { rep: d.eco.rep } }).d.rep });
  else if (t === 'fr') { v = cl(p ? p.d.fr : X.fr[id]); if (v.suben == null) v.suben = L().cuentaFr(X, +id, v).dir } else if (t === 'cal') v = cl(p ? p.d.cal : X.cal); else if (t === 'cupos') v = cl(p ? p.d.cupos : X.cupos);
  else if (t === 'copa') { const c = X.copas.find(x => x.id === id); v = cl(p && p.d.copa ? p.d.copa : c ? { n: c.n, tipo: c.tipo, niveles: c.niveles, eq: c.eq, fmt: c.fmt, premio: c.premio, ide: c.ide, activo: c.activo } : { n: '', tipo: 'copa', niveles: 'todas', fmt: { tipo: 'ko', partidos: 1, final: 1, sede: 'final' }, premio: 1, ide: { c1: '#0b5c73', c2: '#f0f0f0', forma: 'circulo', sigla: '' }, activo: 1 }) }
  return V.ed[k] = v }
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ---------- Ligas del País: pirámide, copas, cupos, calendario, plantillas ---------- */
/* resumen: "Suben: 2 directos + 1 reducido + 1 final = 4 | Bajan: 4" (la promoción se suma a los dos lados: es un cruce) */
function resumenFr(X, lv, f) { f = f || X.fr[lv]; if (!f) return ''; if (f.cerrada) return 'Liga cerrada: no hay ascensos ni descensos';
  const c = L().cuentaFr(X, lv, f), zs = L().zonas(X, lv).length, pr = c.promo ? ` + ${c.promo} ${c.promo > 1 ? 'promociones' : 'promoción'}` : '';
  const su = [`${c.dir} directo${c.dir === 1 ? '' : 's'}`, c.red ? `${c.red} reducido` : '', c.finZ ? `${c.finZ} final` : ''].filter(Boolean).join(' + ') + pr;
  return `Suben: ${su} = ${c.suben + c.promo} | Bajan: ${c.bajan}${zs > 1 ? ` (${f.bajan} por zona)` : ''}${f.por === 'promedios' ? ` por promedio de ${f.promN} temporadas` : ''}${pr}${pr ? ' = ' + (c.bajan + c.promo) : ''}` }
const frTxt = (X, lv) => resumenFr(X, lv);
function zonaCard(X, d) { const S = d.S, prog = S && S.est ? Math.min(100, Math.round(S.jugadas / S.est * 100)) : 0;
  return `<button type="button" class="fdZona" onclick="MCFedUI.div('${d.id}')">${logo(d.ide, 36)}<span class="tx"><b>${esc(d.n)}${d.ide && d.ide.spon ? ` <em>${esc(d.ide.spon)}</em>` : ''}</b><small>${d.eq.length} equipos · ${esc(L().TIPOS[d.fmt.tipo])}${d.fmt.tipo === 'cortos' && d.fmt.final ? ' con final' : ''}</small>
    <small>${S && S.campeon ? 'Campeón ' + esc(S.campeon) : d.ult ? 'Último campeón: ' + esc(d.ult.campeon) : 'Temporada ' + tempL(X, X.season)}</small>${barra(prog)}</span></button>` }
function vLigas() { const X = F(), lvs = L().niveles(X), t = V.tab.ligas || 'pir', np = (X.pend || []).filter(p => p.est !== 'rech').length, nr = (X.pend || []).filter(p => p.est === 'rech').length; let b = '';
  if (t === 'pir') { const w = L().revisar(X);
    b = `<div class="fdAcc fila"><button type="button" class="sec" onclick="MCFedUI.ir('nuevaDiv')">${IC.mas}<span>Nueva división</span></button><button type="button" class="sec" onclick="MCFedUI.ir('nuevoClub')">${IC.mas}<span>Nuevo club</span></button><button type="button" class="sec" onclick="MCFedUI.ir('libres')">${IC.grupo}<span>Sin división (${X.libres.length})</span></button></div>
    ${w.length ? `<div class="fdAlerta">${w.map(esc).join('<br>')}</div>` : ''}
    <div class="fdPir">${lvs.map((lv, i) => `<section class="fdNivel"><h3>Nivel ${lv}</h3><div class="fdZonas">${L().zonas(X, lv).map(d => zonaCard(X, d)).join('')}</div></section>
      ${i < lvs.length - 1 ? `<button type="button" class="fdFr" onclick="MCFedUI.fr(${lv})">${IX.flecha}<span><b>Entre nivel ${lv} y ${lvs[i + 1]}</b><small>${esc(frTxt(X, lv))}</small></span>${IC.der}</button>` : ''}`).join('')}</div>
    <p class="fdSub">Las ligas se juegan durante la temporada, entre las fechas FIFA. Los cambios de estructura se anotan en Cambios pendientes y rigen desde la temporada siguiente.</p>` }
  else if (t === 'copas') b = `<div class="fdList">${X.copas.map(c => fila(logo(c.ide, 30), `<b>${esc(c.n)}</b><small>${c.tipo === 'super' ? 'Supercopa: campeón de liga contra campeón de copa' : copaPart(X, c)} · ${c.activo ? 'activa' : 'pausada'}${c.hist[0] ? ' · campeón ' + esc(c.hist[0].c) : ''}</small>`, IC.der, `MCFedUI.copa('${c.id}')`)).join('') || vacio('No hay copas.')}</div>
    <div class="fdAcc fila"><button type="button" class="sec" onclick="MCFedUI.copa('nueva')">${IC.mas}<span>Nueva copa</span></button></div>`;
  else if (t === 'cupos') b = vCupos(X);
  else if (t === 'cal') b = vCal(X);
  else b = vPlant(X);
  return `${hd(T.ligas, "MCFedUI.ir('main')")}
    <button type="button" class="fdPendB${np || nr ? ' hay' : ''}" onclick="MCFedUI.ir('pend')">${IC.lapiz}<span><b>Cambios pendientes</b><small>${np ? np + ' para la temporada ' + tempL(X, X.season + 1) : 'No hay cambios anotados'}${nr ? ' · ' + nr + ' rechazado' + (nr > 1 ? 's' : '') : ''}</small></span>${IC.der}</button>
    ${tabs('ligas', [['pir', 'Pirámide'], ['copas', 'Copas'], ['cupos', 'Cupos'], ['cal', 'Calendario'], ['plant', 'Plantillas']])}<div class="fdBody">${b}</div>` }
function copaPart(X, c) { if (c.eq && c.eq.length) return c.eq.length + ' clubes elegidos'; if (c.niveles === 'todas' || !c.niveles || !c.niveles.length) return 'Todas las divisiones'; return 'Niveles ' + c.niveles.join(', ') }

/* cupos */
function vCupos(X) { const k = 'cupos', C = draft(k), ult = X.hist[0], fuentes = X.divs.map(d => [d.id, d.n]), copas = X.copas.filter(c => c.tipo === 'copa').map(c => [c.id, c.n]);
  return `${chipPend(X, 'cupos|')}<p class="fdSub">Quién juega cada copa: los puestos de una tabla, el campeón de una copa o de un torneo corto. Si un club ya clasificó a una copa de más arriba en la lista, el cupo pasa al siguiente. Con repechaje, esos puestos se juegan un cupo en una llave.</p>
  <div class="fdList">${C.map((c, i) => `<div class="fdCard fdCupo"><div class="fdForm"><label>Copa<input value="${esc(c.comp)}" maxlength="50" onchange="MCFedUI.cupo(${i},'comp',this.value)"></label>
    <label>Cómo se gana<select onchange="MCFedUI.cupo(${i},'via',this.value)">${[['liga', 'Puestos de una tabla'], ['copa', 'Campeón de una copa'], ['apertura', 'Campeón del Apertura'], ['clausura', 'Campeón del Clausura']].map(([v, n]) => `<option value="${v}" ${c.via === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label>${c.via === 'copa' ? 'Copa' : 'División'}<select onchange="MCFedUI.cupo(${i},'div',this.value)">${(c.via === 'copa' ? copas : fuentes).map(([v, n]) => `<option value="${v}" ${c.div === v ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
    ${c.via === 'liga' ? `<label>Desde el puesto<input type="number" min="1" max="40" value="${c.desde}" onchange="MCFedUI.cupo(${i},'desde',this.value)"></label><label>Hasta el puesto<input type="number" min="1" max="40" value="${c.hasta}" onchange="MCFedUI.cupo(${i},'hasta',this.value)"></label>` : ''}</div>
    <div class="fdBtns">${c.via === 'liga' ? `<button type="button" role="switch" aria-checked="${!!c.rep}" aria-label="Repechaje" class="fdSwB${c.rep ? ' on' : ''}" onclick="MCFedUI.cupo(${i},'rep',${c.rep ? 0 : 1})"><i></i></button><small>Repechaje (se juegan un cupo)</small>` : ''}<button type="button" class="sec chico peligro" onclick="MCFedUI.cupo(${i},'-')">${IC.basura}<span>Quitar</span></button></div></div>`).join('')}</div>
  <div class="fdAcc fila"><button type="button" class="sec" onclick="MCFedUI.cupo(-1,'+')">${IC.mas}<span>Agregar cupo</span></button><button type="button" class="pri" data-pri ${igual(C, X.cupos) ? 'disabled' : ''} onclick="MCFedUI.proponer('cupos')">${IC.check}<span>Guardar para ${tempL(X, X.season + 1)}</span></button></div>
  ${ult && ult.cupos ? `<h2>Clasificados ${tempL(X, ult.s)}</h2><div class="fdList">${ult.cupos.map(c => fila(IC.globo, `<b>${esc(c.comp)}</b><small>${c.clubes.map(esc).join(', ') || '—'}${c.rep ? ' · repechaje entre ' + c.rep.parts.map(esc).join(', ') : ''}</small>`, '')).join('')}</div>` : ''}` }
/* calendario */
function vCal(X) { const k = 'cal', c = draft(k), d1 = X.divs.find(d => d.lv === 1), cls = (() => { try { const eq = new Set(d1 ? d1.eq : []), out = []; eq.forEach(n => (MCClasicos.de(n) || []).forEach(x => { if (eq.has(x.a) && eq.has(x.b) && !out.includes(x.nombre)) out.push(x.nombre) })); return out } catch (e) { return [] } })();
  const F0 = d1 && d1.S && d1.S.fases.find(f => f.fechaClasico);
  return `${chipPend(X, 'cal|')}<div class="fdCard fdForm col">${lab('Temporada', sg(k, 'tipo', [['europeo', 'Europea (agosto a mayo)'], ['anual', 'Año calendario (febrero a diciembre)']], c.tipo), 'Cambia cuánto de la liga se juega en cada fecha FIFA.')}
    ${sw('Fechas libres en las fechas FIFA', k, 'libres', c.libres, 'Si la liga sigue, los clubes pierden a sus convocados esos fines de semana y se quejan.')}
    ${sw('Fechas entre semana', k, 'semana', c.semana, 'Permite terminar antes; los planteles cortos sufren el cansancio.')}
    ${lab('Fecha de los clásicos', step(k, 'clasico', +c.clasico, 0, 30, 1, c.clasico ? 'Fecha ' + c.clasico : 'Libre'), 'Los clásicos de cada división se juegan en esa fecha (y en la misma de la vuelta).')}</div>
    <div class="fdAcc"><button type="button" class="pri" data-pri ${igual(c, X.cal) ? 'disabled' : ''} onclick="MCFedUI.proponer('cal')">${IC.check}<span>Guardar para ${tempL(X, X.season + 1)}</span></button></div>
    <h2>Clásicos de ${esc(d1 ? d1.n : 'primera')}</h2>${cls.length ? `<p class="fdSub">${cls.map(esc).join(' · ')}</p>` : vacio('No hay clásicos registrados entre los clubes de la primera división.')}
    ${F0 ? `<p class="fdSub">Esta temporada: ${F0.clasicos.length ? F0.clasicos.map(esc).join(', ') + ' en la fecha ' + F0.fechaClasico : 'fecha ' + F0.fechaClasico}.</p>` : ''}` }
/* plantillas */
function vPlant(X) { return `<h2>Exportar</h2><p class="fdSub">La estructura (divisiones, formatos, reglas, economía, ascensos, copas, cupos y calendario) en un archivo para usar en otra partida. No incluye los clubes.</p>
  <div class="fdForm"><label>Nombre de la plantilla<input id="fdPlN" maxlength="60" value="${esc('Ligas de ' + X.pais + ' ' + tempL(X, X.season))}"></label><button type="button" class="sec" onclick="MCFedUI.exportar()">${IC.sube}<span>Descargar</span></button></div>
  <h2>Importar</h2><p class="fdSub">Pegá el contenido de una plantilla o elegí el archivo. Se reparte a los clubes actuales por nivel y queda pendiente (con votación).</p>
  <div class="fdForm col"><label>Archivo<input type="file" id="fdPlF" accept=".json,application/json" onchange="MCFedUI.leerPlantilla(this)"></label><label>Contenido<textarea id="fdPlT" rows="4" spellcheck="false" placeholder='{"tipo":"mc-federacion-plantilla", …}'></textarea></label><button type="button" class="sec" onclick="MCFedUI.importar()">${IC.mas}<span>Importar plantilla</span></button></div>
  <h2>Formato real</h2><p class="fdSub">Vuelve a la estructura real de ${esc(X.pais)} (divisiones, zonas y ascensos de los datos del juego). Queda pendiente y se vota.</p>
  <div class="fdAcc fila"><button type="button" class="sec" onclick="MCFedUI.real()">${IC.casa}<span>Volver al formato real</span></button></div>
  ${X.votos.length ? `<h2>Votaciones</h2><div class="fdList">${X.votos.slice(0, 12).map(v => fila(v.ok ? IC.check : IX.x, `<b>${esc(v.txt)}</b><small>${tempL(X, v.s)} · ${v.si} a favor, ${v.no} en contra</small>`, `<span class="fdTag ${v.ok ? 'ok' : 'mal'}">${v.ok ? 'Aprobado' : 'Rechazado'}</span>`)).join('')}</div>` : ''}` }

/* ---------- frontera entre dos niveles ---------- */
/* «Ascensos y descensos» (diseno/objetivo/federacion): marcado «Estadio de noche» (en-, css/en/federacion.css) con las clases que
   leen las pruebas (.fdCampo .et b, botones Más / Menos, .fdSeg, [data-resumen], [data-tamanos], [data-limite], [data-pri], .fdResFr) */
const oTx = (t, d) => `<span class="en-tx et"><b>${esc(t)}</b>${d ? `<small>${esc(d)}</small>` : ''}</span>`;
const oFila = (t, d, h, cls) => `<div class="en-opt ${cls || 'fdCampo'}">${oTx(t, d)}${h}</div>`;
const oBt = (k, c, l, s, v, off) => `<button type="button" aria-label="${l}" ${off ? 'disabled' : ''} onclick="MCFedUI.edSet('${k}','${c}',${Math.round(v * 100) / 100})">${s}</button>`;
const oStep = (k, c, v, min, max, txt) => `<span class="en-stp">${oBt(k, c, 'Menos', '−', v - 1, v - 1 < min)}<b>${txt != null ? txt : v}</b>${oBt(k, c, 'Más', '+', v + 1, v + 1 > max)}</span>`;
const oSw = (t, k, c, v, d) => oFila(t, d, `<button type="button" role="switch" aria-checked="${!!v}" aria-label="${esc(t)}" class="en-tg${v ? ' en-on' : ''}" onclick="MCFedUI.edSet('${k}','${c}',${v ? 0 : 1})"></button>`, 'en-sw');
const oSg = (k, c, l, cur) => `<div class="en-sg fdSeg" role="group">${l.map(([v, n]) => `<button type="button" class="${String(cur) === String(v) ? 'en-on' : ''}" aria-pressed="${String(cur) === String(v)}" onclick="MCFedUI.edSet('${k}','${c}','${v}')">${esc(n)}</button>`).join('')}</div>`;
/* nivel de la pirámide: nombre (el común de sus zonas), zonas y equipos */
function nivelFr(X, l) { const zs = L().zonas(X, l), n = zs.map(d => d.n.split(' · ')[0]).filter((x, i, a) => a.indexOf(x) === i), eq = zs.map(d => d.eq.length), tot = eq.reduce((a, b) => a + b, 0);
  return `<div><em>NIVEL ${l}</em><span>${esc(n.join(' · '))}<small>${zs.length > 1 ? zs.length + ' zonas' + (eq.every(x => x === eq[0]) ? ' de ' + eq[0] : '') : esc(L().TIPOS[zs[0].fmt.tipo] || '')}</small></span><b>${tot}</b></div>` }
function vFr() { const X = F(), lv = V.lv, k = 'fr:' + lv; if (!X.fr[lv]) { V.v = 'ligas'; return vLigas() }
  const ed = V.ed[k]; delete V.ed[k]; const base = draft(k); if (ed) V.ed[k] = ed;   /* lo guardado (o pendiente), para Deshacer */
  const f = draft(k), zs = L().zonas(X, lv), inf = L().zonas(X, lv + 1), nInf = inf.reduce((a, d) => a + d.eq.length, 0);
  const c = L().cuentaFr(X, lv, f), st = Object.assign({}, X.fr[lv], { suben: X.fr[lv].suben == null ? L().cuentaFr(X, lv).dir : X.fr[lv].suben });
  const pj = L().proyeccion(X, { [lv]: f }), cambia = pj.filter(o => o.despues !== o.antes), mal = pj.filter(o => o.mal).map(o => o.mal), sinRed = f.red > nInf - c.dir - c.finZ;
  const nv = o => `Nivel ${o.lv}${o.zonas > 1 ? ' (' + o.zonas + ' zonas)' : ''}`, s1 = tempL(X, X.season + 1), s2 = tempL(X, X.season + 2);
  const r = resumenFr(X, lv, f), [rs, rb] = r.split(' | '), tam = !f.cerrada && c.suben !== c.bajan, pend = chipPend(X, 'fr|' + lv);
  const nom = l => L().zonas(X, l).map(d => d.n.split(' · ')[0]).filter((x, i, a) => a.indexOf(x) === i).join(' · ');
  const extra = (tam ? Math.max(1, cambia.length) : 0) + mal.length + (sinRed && !f.cerrada ? 1 : 0) + (!f.cerrada && c.promo ? 1 : 0) + (pend ? 1 : 0);
  const lvs = L().niveles(X), i0 = Math.max(0, Math.min(lvs.indexOf(lv) - 1, lvs.length - 3)), ver = extra > 1 ? [lv, lv + 1] : lvs.slice(i0, i0 + 3);   /* con avisos largos, solo los dos niveles de la frontera */
  const flechas = l => { const q = l === lv ? f : X.fr[l], cc = L().cuentaFr(X, l, q); return `<p>${q && q.cerrada ? 'LIGA CERRADA' : `<span class="en-g">▲ ${cc.suben + cc.promo}</span><span class="en-rd">▼ ${cc.bajan + cc.promo}</span>`}</p>` };
  const sub = [['pir', 'Pirámide'], ['fr', 'Niveles ' + lv + ' y ' + (lv + 1)], ['copas', 'Copas'], ['cupos', 'Cupos'], ['cal', 'Calendario'], ['plant', 'Plantillas']];
  const kpis = window.FX ? FX.kpi('SUBEN', c.suben + c.promo, 'en-g') + FX.kpi('BAJAN', c.bajan + c.promo, 'en-rd') : '';
  return `<div class="en-r en-main en-s-federacion" data-tema="fijo">
  <div class="en-sub fdSubs">${sub.map(([t, n]) => t === 'fr' ? `<button type="button" class="en-on" aria-current="page">${esc(n)}</button>` : `<button type="button" onclick="MCFedUI.tab('ligas','${t}');MCFedUI.ir('ligas')">${esc(n)}</button>`).join('')}</div>
  ${window.FX ? FX.cab('federacion', T.fr, `Entre ${nom(lv)} y ${nom(lv + 1)} · rige desde ${s1}`, kpis, 'right 80%') : ''}
  <div class="en-g2c en-fe"><div class="en-p fdOps">${oSw('Liga cerrada', k, 'cerrada', f.cerrada, 'Sin ascensos ni descensos entre estos niveles.')}
  ${f.cerrada ? '' : `${oFila('Ascensos directos' + (inf.length > 1 ? ' (entre todas las zonas)' : ''), 'Los primeros de abajo suben sin jugar nada más. El reducido, la final y la promoción se suman.', oStep(k, 'suben', c.dir, 0, Math.min(12, Math.max(0, nInf - 1))))}
    ${oFila('Descensos' + (zs.length > 1 ? ' por zona' : ''), '', oStep(k, 'bajan', +f.bajan, 0, 6))}
    ${oFila('Cómo se decide quién baja', '', oSg(k, 'por', [['tabla', 'Por la tabla'], ['promedios', 'Por promedios']], f.por))}
    ${f.por === 'promedios' ? oFila('Temporadas del promedio', 'Puntos por partido de las últimas temporadas en la división (la actual incluida).', oStep(k, 'promN', +f.promN, 2, 5)) : ''}
    ${oFila('Reducido por un ascenso', 'Los que siguen a los ascensos directos juegan una llave; el ganador sube.', oSg(k, 'red', [['0', 'No'], ['2', '2'], ['4', '4'], ['6', '6'], ['8', '8']], f.red))}
    ${inf.length > 1 ? oSw('Final entre los ganadores de zona', k, 'finZ', f.finZ, 'El ganador sube, además de los ascensos directos.') : ''}
    ${oFila('Promoción', 'El que está justo arriba de los descensos juega contra el mejor de abajo que no subió.', oStep(k, 'promo', +f.promo, 0, 3, f.promo ? f.promo + (f.promo > 1 ? ' series' : ' serie') : 'No'))}`}</div>
  <div class="en-col fdResFr"><div class="en-p fdRes${tam || mal.length || pend || (sinRed && !f.cerrada) || (!f.cerrada && c.promo) ? '' : ' fdSinAviso'}"><div class="en-hd">Resumen</div>
    ${rb ? `<div class="en-br"><span>Suben</span><b>${esc(rs.replace(/^Suben: /, ''))}</b></div><div class="en-br"><span>Bajan</span><b>${esc(rb.replace(/^Bajan: /, ''))}</b></div>` : `<div class="en-br"><span>${esc(r)}</span></div>`}
    <p class="fdResumen" data-resumen hidden>${esc(r)}</p>
    ${tam ? `<div class="en-warn" data-tamanos>${cambia.length ? cambia.map(o => `${nv(o)} pasa de ${o.antes} a ${o.despues} equipos en ${s2}.`).join('<br>') : `Suben ${c.suben} y bajan ${c.bajan}: cambia la cantidad de equipos.`}</div>` : ''}
    ${mal.length ? `<p class="en-warn en-mal" data-limite>${mal.map(esc).join('<br>')}</p>` : ''}${sinRed && !f.cerrada ? '<p class="en-warn en-mal">No hay equipos suficientes abajo para ese reducido.</p>' : ''}
    ${!f.cerrada && c.promo ? '<p class="en-nota">La promoción es un cruce: si gana el de abajo, sube él y baja el de arriba.</p>' : ''}${pend ? `<p class="en-nota">Hay un cambio pendiente: ${esc((pendDe(X, 'fr|' + lv) || {}).txt || '')}. Rige desde ${s1}.</p>` : ''}</div>
   <div class="en-p en-fill fdPyr"><div class="en-hd">Pirámide</div><div class="en-pyr">${ver.map((l, i) => nivelFr(X, l) + (i < ver.length - 1 ? flechas(l) : '')).join('')}</div>
    <div class="en-acts2"><button type="button" class="en-btn" ${igual(f, base) ? 'disabled' : ''} onclick="MCFedUI.deshacer('${k}')">Deshacer</button><button type="button" class="en-btn en-y" data-pri title="Es un cambio grande: los clubes lo votan al confirmarlo. Rige desde ${s1}." ${igual(f, st) || mal.length || (sinRed && !f.cerrada) ? 'disabled' : ''} onclick="MCFedUI.proponer('${k}')">Guardar cambios</button></div></div></div>
  </div></div>` }

/* ---------- división ---------- */
function tablaHTML(X, filas, extra) { return `<div class="tw"><table class="ebT fdT"><thead><tr><th>#</th><th class="cl">Club</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>DG</th><th>Pts</th></tr></thead><tbody>${filas.map((r, i) => `<tr${extra && extra(r, i) ? ` class="${extra(r, i)}"` : ''}><td>${i + 1}</td><td class="cl"><button type="button" class="fdLinkC" onclick="MCFedUI.club(${ref(r.name)})">${escudo(r.name, 20)}<span>${esc(r.name)}</span></button></td><td>${r.pj}</td><td>${r.g}</td><td>${r.e}</td><td>${r.p}</td><td>${r.dg > 0 ? '+' : ''}${r.dg}</td><td><b>${r.pts}</b>${r.aj ? `<small class="fdNeg"> (${r.aj})</small>` : ''}</td></tr>`).join('')}</tbody></table></div>` }
function vDiv() { const X = F(), d = X.divs.find(x => x.id === V.div); if (!d) { V.v = 'ligas'; return vLigas() } const t = V.tab.div || 'tabla'; let b = '';
  const fr = X.fr[d.lv], frArriba = X.fr[d.lv - 1];
  if (t === 'tabla') { const tb = L().tablasDiv(X, d), S = d.S, rec = d.rec || {};
    b = `<p class="fdSub">Temporada ${tempL(X, X.season)} · ${esc(FM().describir(S ? S.desc : L().descDiv(X, d)))}${S ? ` · fecha ${S.jugadas} de unas ${S.est}` : ''}${S && S.campeon ? ' · <b>campeón ' + esc(S.campeon) + '</b>' : ''}</p>
    ${S && S.campeones ? `<p class="fdSub">Apertura: ${esc(S.campeones.apertura || '—')} · Clausura: ${esc(S.campeones.clausura || 'en juego')}</p>` : ''}
    ${tb.length ? tb.map(f => `${tb.length > 1 || f.grupos.length > 1 ? `<h3>${esc(f.nombre)}</h3>` : ''}${f.grupos.map(g => `${g.nombre ? `<h3>${esc(g.nombre)}</h3>` : ''}${tablaHTML(X, g.filas, (r, i) => fr && !fr.cerrada && i >= g.filas.length - fr.bajan && f === tb[0] && d.fmt.tipo === 'largo' ? 'fdZb' : frArriba && !frArriba.cerrada && i === 0 && f === tb[0] ? 'fdZa' : '')}`).join('')}`).join('') : vacio('La división no tiene equipos suficientes.')}
    ${S && S.desc.cortos ? `<h3>Tabla anual</h3>${tablaHTML(X, FM().tablaAnual(S))}` : ''}
    ${fr && fr.por === 'promedios' && !fr.cerrada ? `<h3>Promedios (${fr.promN} temporadas)</h3><div class="tw"><table class="ebT fdT"><thead><tr><th>#</th><th class="cl">Club</th><th>Pts</th><th>PJ</th><th>Prom.</th></tr></thead><tbody>${L().promediosDiv(X, d).map((r, i, a) => `<tr class="${i >= a.length - fr.bajan ? 'fdZb' : ''}"><td>${i + 1}</td><td class="cl">${esc(r.name)}</td><td>${r.pts}</td><td>${r.pj}</td><td><b>${num(r.prom)}</b></td></tr>`).join('')}</tbody></table></div>` : ''}
    <h3>Goleadores</h3><div class="fdList">${L().goleadores(d, 5).map((g, i) => fila(`<span class="fdNum">${i + 1}</span>`, `<b>${esc(g[0])}</b><small>${esc(g[1])}</small>`, `<b>${g[2]}</b>`)).join('') || vacio('Todavía no hubo goles.')}</div>
    <h3>Reglas en la cancha</h3><div class="fdStats tres">${[['grupo', 'Extranjeros en cancha (máx.)', `${rec.extMax || 0} de ${d.reg.extC}`], ['sim', 'Cambios por partido (máx.)', `${rec.cambiosMax || 0} de ${d.reg.cambios}`], ['info', 'Suspendidos por amarillas', rec.suspAm || 0], ['diana', d.reg.var ? 'Goles anulados por el VAR' : 'Goles mal dados (sin VAR)', d.reg.var ? rec.anul || 0 : rec.err || 0], ['estadio', 'Partidos sin público', rec.sinPub || 0], ['check', 'Partidos jugados', Math.round((rec.pj || 0) / 2)]].map(([i, k, v]) => `<div class="fdStat">${IC[i]}<span><small>${esc(k)}</small><b>${v}</b></span></div>`).join('')}</div>` }
  else if (t === 'fx') { const fx = L().fixture(X, d), cur = V.fx[d.id] != null ? V.fx[d.id] : Math.max(0, fx.findIndex(f => f.partidos.some(p => p.gh == null))), i = clamp(cur < 0 ? 0 : cur, 0, Math.max(0, fx.length - 1)), f = fx[i];
    b = fx.length ? `<div class="fdFxNav"><button type="button" class="ic" aria-label="Fecha anterior" ${i === 0 ? 'disabled' : ''} onclick="MCFedUI.fxIr('${d.id}',${i - 1})">${IC.atras}</button><span><b>${esc(f.fase)} · ${typeof f.fecha === 'number' ? 'Fecha ' + f.fecha : esc(f.fecha)}</b><small>${i + 1} de ${fx.length}${f.clasico ? ' · fecha de clásicos' : ''}</small></span><button type="button" class="ic" aria-label="Fecha siguiente" ${i >= fx.length - 1 ? 'disabled' : ''} onclick="MCFedUI.fxIr('${d.id}',${i + 1})">${IC.der}</button></div>
      <div class="fdFecha">${f.partidos.map(p => `<div class="fdFx"><span>${escudo(p.h, 18)}<i class="nm">${esc(p.h)}</i></span><b>${p.gh == null ? 'vs' : p.gh + ' - ' + p.ga}${p.pen ? ` <small>(${p.pen[0]}-${p.pen[1]} pen.)</small>` : ''}</b><span><i class="nm">${esc(p.a)}</i>${escudo(p.a, 18)}</span>${window.MCClasicos && MCClasicos.es(p.h, p.a) ? '<small>Clásico</small>' : ''}</div>`).join('') || vacio('Sin partidos.')}</div>
      <p class="fdSub">Las fases siguientes (Clausura, fase final, playoffs) aparecen cuando termina la anterior.</p>` : vacio('No hay fixture: la división necesita al menos 2 equipos.') }
  else if (t === 'eq') { const otras = X.divs.filter(x => x !== d), I0 = n => L().inscriptos(X, n, d.reg);
    b = `<div class="fdAcc fila"><button type="button" class="sec" onclick="MCFedUI.nuevoClubEn('${d.id}')">${IC.mas}<span>Nuevo club acá</span></button>${X.libres.length ? `<button type="button" class="sec" onclick="MCFedUI.ir('libres')">${IC.grupo}<span>Sumar un club sin división</span></button>` : ''}</div>
      <p class="fdSub">Mover, desafiliar y fusionar clubes rige desde ${tempL(X, X.season + 1)}. Las sanciones rigen ya (en la ficha del club).</p>
      <div class="fdList">${d.eq.map(n => { const ins = I0(n), s = (X.club[n] || { sanc: [] }).sanc.filter(x => x.s === X.season); return `<div class="fdRow"><span class="iz">${escudo(n, 26)}</span><span class="tx"><button type="button" class="fdLinkC" onclick="MCFedUI.club(${ref(n)})"><b>${esc(n)}</b></button><small>Nivel ${num(M().fuerza(X, n))} · ${ins.sq.length} inscriptos · ${ins.ext} extranjeros · ${ins.juv} juveniles${s.length ? ' · sancionado' : ''}</small></span><span class="de fdBtns"><select aria-label="Mover ${esc(n)}" onchange="MCFedUI.mover(${ref(n)},this.value)"><option value="">Mover a…</option>${otras.map(o => `<option value="${o.id}">${esc(o.n)}</option>`).join('')}<option value="-">Desafiliar</option></select></span></div>` }).join('') || vacio('La división no tiene equipos.')}</div>` }
  else if (t === 'fmt') { const k = 'fmt:' + d.id, f = draft(k), n = f.n, desc = (() => { try { return FM().describir(L().descDiv(X, Object.assign({}, d, { fmt: f, eq: d.eq.slice(0, Math.max(2, n)) }))) } catch (e) { return '' } })();
    b = `${chipPend(X, 'fmt|' + d.id)}${chipPend(X, 'tam|' + d.id)}<div class="fdCard fdForm col">${lab('Formato', sg(k, 'tipo', Object.entries(L().TIPOS), f.tipo))}
    ${lab(f.tipo === 'cortos' ? 'Ruedas de cada torneo' : 'Ruedas', sg(k, 'ruedas', [['1', 'Una'], ['2', 'Dos'], ['3', 'Tres']].slice(0, f.tipo === 'cortos' ? 2 : 3), f.ruedas))}
    ${f.tipo === 'cortos' ? sw('Final entre los campeones', k, 'final', f.final, 'Si ganan clubes distintos, se juega una final ida y vuelta. Sin final, hay dos campeones por temporada.') : ''}
    ${f.tipo === 'playoff' ? lab('Equipos en los playoffs', step(k, 'po', +f.po, 2, Math.min(16, n), 1)) : ''}
    ${f.tipo === 'grupos' ? lab('Grupos', step(k, 'grupos', +f.grupos, 1, Math.max(1, Math.floor(n / 2)), 1)) + lab('Clasifican por grupo', step(k, 'clas', +f.clas, 1, Math.max(1, Math.floor(n / Math.max(1, f.grupos))), 1)) : ''}
    ${f.tipo === 'fases' ? lab('Equipos en la fase campeonato', step(k, 'camp', +f.camp, 2, Math.max(2, n - 2), 1), 'El resto juega la fase descenso.') + lab('Puntos que se arrastran', sg(k, 'arrastre', [['todo', 'Todos'], ['mitad', 'La mitad'], ['nada', 'Ninguno']], f.arrastre)) : ''}
    ${lab('Puntos', sg(k, 'pts', Object.entries(L().PTS), f.pts), f.pts === 'bonus' ? 'Un punto extra al que gana por 3 goles o más.' : f.pts === 'penales' ? 'Los empates se definen por penales: el ganador suma un punto más.' : '')}
    ${lab('Cantidad de equipos', step(k, 'n', n, 2, 40, 1), 'Se completa con los mejores de la división de abajo (o baja a los que sobran).')}</div>
    <h3>Desempates (en orden)</h3><div class="fdList">${f.des.map((c, i) => `<div class="fdRow"><span class="iz fdNum">${i + 1}</span><span class="tx"><b>${esc(L().DESEMP[c])}</b></span><span class="de fdBtns"><button type="button" class="ic" aria-label="Subir" ${i === 0 ? 'disabled' : ''} onclick="MCFedUI.des('${d.id}',${i},-1)">${IX.arriba}</button><button type="button" class="ic" aria-label="Bajar" ${i === f.des.length - 1 ? 'disabled' : ''} onclick="MCFedUI.des('${d.id}',${i},1)">${IX.abajo}</button><button type="button" class="ic" aria-label="Quitar" ${f.des.length <= 1 ? 'disabled' : ''} onclick="MCFedUI.des('${d.id}',${i},0)">${IX.x}</button></span></div>`).join('')}</div>
    ${Object.keys(L().DESEMP).filter(c => !f.des.includes(c)).length ? `<div class="fdForm"><label>Agregar desempate<select id="fdDesN">${Object.keys(L().DESEMP).filter(c => !f.des.includes(c)).map(c => `<option value="${c}">${esc(L().DESEMP[c])}</option>`).join('')}</select></label><button type="button" class="sec" onclick="MCFedUI.des('${d.id}',-1,2)">${IC.mas}<span>Agregar</span></button></div>` : ''}
    <div class="fdCard"><b>Así queda</b><p class="fdSub">${esc(desc)} ${n} equipos.</p></div>
    <div class="fdAcc"><button type="button" class="pri" data-pri ${igual(Object.assign({}, f, { n: d.fmt.n }), d.fmt) && n === d.fmt.n ? 'disabled' : ''} onclick="MCFedUI.proponer('${k}')">${IC.check}<span>Guardar para ${tempL(X, X.season + 1)}</span></button></div>` }
  else if (t === 'reg') { const k = 'reg:' + d.id, r = draft(k);
    b = `${chipPend(X, 'reg|' + d.id)}<div class="fdCard fdForm col">${lab('Extranjeros en el plantel', step(k, 'extP', +r.extP, 0, 15, 1))}${lab('Extranjeros en cancha', step(k, 'extC', +r.extC, 0, 11, 1))}
    ${lab('Cambios por partido', step(k, 'cambios', +r.cambios, 3, 7, 1))}${lab('Plantel máximo', step(k, 'plantel', +r.plantel, 18, 40, 1))}${lab('Juveniles obligatorios (hasta 21 años)', step(k, 'juv', +r.juv, 0, 6, 1), 'Si un club no tiene, suben de su cantera.')}
    ${lab('Amarillas para la suspensión', step(k, 'amar', +r.amar, 2, 15, 1))}${lab('Economía de los clubes', sg(k, 'tope', Object.entries(L().TOPE), r.tope), r.tope === 'salarial' ? 'Achica las diferencias de plata entre los clubes.' : r.tope === 'fairplay' ? 'El club que termina en rojo pierde 3 puntos la temporada siguiente.' : '')}
    ${sw('VAR', k, 'var', r.var, 'Anula algunos goles mal dados; cuesta plata a la federación.')}${sw('Mercado de pases de invierno', k, 'inv', r.inv)}
    ${sw('Liga de reserva', k, 'reserva', r.reserva, 'Los planteles de reserva de los clubes de esta división juegan su torneo.')}${sw('Liga juvenil (Sub-20)', k, 'juvenil', r.juvenil, 'Desarrolla a los juveniles de los clubes y de la federación.')}</div>
    <div class="fdAcc"><button type="button" class="pri" data-pri ${igual(r, d.reg) ? 'disabled' : ''} onclick="MCFedUI.proponer('${k}')">${IC.check}<span>Guardar para ${tempL(X, X.season + 1)}</span></button></div>` }
  else if (t === 'eco') { const k = 'eco:' + d.id, e = draft(k), m = L().mercado(X, d), w = L().pesos(d.eq.length || 1, e.rep);
    b = `${chipPend(X, 'eco|' + d.id)}${chipPend(X, 'reparto|' + d.id)}<div class="fdCard fdForm col">${lab('Bolsa de TV para los clubes', step(k, 'tv', +e.tv, 0, Math.max(1, Math.round(m * 3)), .5, plata(e.tv)), `La TV paga unos ${plata(m)} por esta división; lo que repartas de más lo pone la federación.`)}
    ${lab('Reparto', sg(k, 'rep', Object.entries(L().REPARTO), e.rep), `El campeón cobra ${plata(e.tv * w[0])} y el último ${plata(e.tv * w[w.length - 1])}. Cambiar el reparto se vota.`)}
    ${lab('Premio al campeón', step(k, 'premio', +e.premio, 0, 50, .1, plata(e.premio)))}${lab('Premio por ascenso', step(k, 'asc', +e.asc, 0, 20, .1, plata(e.asc)))}${lab('Penalización por descenso', step(k, 'desc', +e.desc, 0, 20, .1, plata(e.desc)))}
    ${lab('Patrocinio por temporada', step(k, 'sponM', +e.sponM, 0, 30, .1, plata(e.sponM)), 'Lo cobra la federación si la división tiene nombre comercial (en Identidad).')}</div>
    <div class="fdAcc"><button type="button" class="pri" data-pri ${igual(e, d.eco) ? 'disabled' : ''} onclick="MCFedUI.proponer('${k}')">${IC.check}<span>Guardar para ${tempL(X, X.season + 1)}</span></button></div>
    ${d.ult ? `<h3>TV de ${tempL(X, d.ult.s)}</h3><div class="fdList">${d.ult.fin.slice(0, 3).concat(d.ult.fin.slice(-2)).map(n => fila(escudo(n, 20), `<b>${esc(n)}</b><small>Caja ${plata((X.club[n] || {}).fin || 0)}</small>`, plata((X.club[n] || {}).tv || 0))).join('')}</div>` : ''}` }
  else if (t === 'ide') { const I = d.ide || {};
    b = `<div class="fdCard fdForm col"><div class="fdIdePrev">${logo(I, 72)}<span><b>${esc(d.n)}${I.spon ? ' ' + esc(I.spon) : ''}</b><small>Nivel ${d.lv}</small></span></div>
      <label>Nombre<input id="fdIn" maxlength="50" value="${esc(d.n)}"></label><label>Nombre comercial (patrocinador)<input id="fdIs" maxlength="40" value="${esc(I.spon || '')}" placeholder="Sin patrocinador"></label><label>Sigla<input id="fdIg" maxlength="4" value="${esc(I.sigla || '')}"></label>
      <div class="fdColores"><label>Color principal<input id="fdI1" type="color" value="${esc(I.c1 || '#1f4e9a')}"></label><label>Color secundario<input id="fdI2" type="color" value="${esc(I.c2 || '#ffffff')}"></label></div>
      ${lab('Forma del logo', seg(Object.entries(L().FORMAS), I.forma || 'escudo', `MCFedUI.forma('div','${d.id}',`))}</div>
      <div class="fdAcc"><button type="button" class="pri" data-pri onclick="MCFedUI.ide('div','${d.id}')">${IC.check}<span>Guardar</span></button></div><p class="fdSub">El nombre y los colores cambian ya.</p>` }
  else { const h = d.hist || [];
    b = `${d.res ? `<p class="fdSub">${Object.entries(d.res).map(([k, r]) => (k === 'reserva' ? 'Reserva' : 'Sub-20') + ': ' + esc(r.campeon) + ' (' + tempL(X, r.s) + ')').join(' · ')}</p>` : ''}<div class="fdList">${h.map(x => `<div class="fdCard fdHist"><div class="h"><b>${tempL(X, x.s)}</b>${x.c ? `<span>${IC.copa}${esc(x.c)}</span>` : ''}</div>
      <small>${x.cc ? `Apertura ${esc(x.cc.apertura)} · Clausura ${esc(x.cc.clausura)} · ` : ''}${x.sb ? 'Subcampeón ' + esc(x.sb) : ''}${x.g ? ` · goleador ${esc(x.g[0])} (${esc(x.g[1])}, ${x.g[2]})` : ''}</small>
      ${x.su && x.su.length ? `<small>Subieron: ${x.su.map(esc).join(', ')}</small>` : ''}${x.ba && x.ba.length ? `<small>Bajaron: ${x.ba.map(esc).join(', ')}</small>` : ''}</div>`).join('') || vacio('La historia empieza al cerrar la primera temporada.')}</div>` }
  const lvs = L().niveles(X), zs = L().zonas(X, d.lv), mismo = X.divs.filter(x => x !== d);
  const acc = t === 'eq' || t === 'fmt' ? `<h3>Estructura</h3><div class="fdForm"><label>Dividir en<select id="fdZn">${[2, 3, 4].filter(z => d.eq.length >= z * 2).map(z => `<option value="${z}">${z} zonas</option>`).join('')}</select></label><button type="button" class="sec" ${d.eq.length >= 4 ? '' : 'disabled'} onclick="MCFedUI.estr('dividir','${d.id}')">${IC.grupo}<span>Dividir en zonas</span></button></div>
    <div class="fdAcc fila"><button type="button" class="sec" ${d.lv === lvs[0] ? 'disabled' : ''} onclick="MCFedUI.estr('subir','${d.id}')">${IX.arriba}<span>Subir de nivel</span></button><button type="button" class="sec" ${d.lv === lvs[lvs.length - 1] ? 'disabled' : ''} onclick="MCFedUI.estr('bajar','${d.id}')">${IX.abajo}<span>Bajar de nivel</span></button></div>
    <div class="fdForm"><label>Fusionar con<select id="fdFus">${mismo.map(o => `<option value="${o.id}">${esc(o.n)} (nivel ${o.lv})</option>`).join('')}</select></label><button type="button" class="sec" ${mismo.length ? '' : 'disabled'} onclick="MCFedUI.estr('fusion','${d.id}')">${IC.manos}<span>Fusionar</span></button></div>
    <button type="button" class="sec fdAncho peligro" onclick="MCFedUI.estr('borrar','${d.id}')">${IC.basura}<span>Eliminar división</span></button>` : '';
  return `${hd(d.n, "MCFedUI.ir('ligas')", `<span class="fdHdLg">${logo(d.ide, 30)}</span>`)}${tabs('div', [['tabla', 'Tabla'], ['fx', 'Fixture'], ['eq', 'Clubes'], ['fmt', 'Formato'], ['reg', 'Reglas'], ['eco', 'Economía'], ['ide', 'Identidad'], ['hist', 'Historia']])}<div class="fdBody">${b}${acc}</div>` }
const FM = () => window.MCFormatos;

/* ---------- club ---------- */
function vClub() { const X = F(), n = V.club, d = M().divDe(X, n), x = X.nuevos[n], R = window.MC_DIVR, info = R && R.club && R.club.get ? R.club.get(n) || {} : {}, c = X.club[n] || { fin: 0, sanc: [] };
  const reg = d ? d.reg : L().REG0(), ins = L().inscriptos(X, n, reg), nomIns = new Set(ins.sq.map(p => p.name)), pl = M().plantel(X, n), col = x ? x.col : (X.colores && X.colores[n]) || ['#1f4e9a', '#ffffff'];
  const otros = L().todos(X).filter(m => m !== n).sort((a, b) => a.localeCompare(b, 'es')), pend = (X.pend || []).filter(p => p.d && (p.d.n === n || p.d.a === n || p.d.b === n));
  return `${hd(n)}<div class="fdBody"><section class="fdClub">${escudo(n, 64)}<div><h2>${esc(n)}</h2><small>${d ? esc(d.n) : 'Sin división'}${x ? ' · fundado en ' + tempL(X, x.s) : ''}${x && x.refundado ? ' · refundado' : ''}</small></div></section>
  <div class="fdStats">${[['barras', 'Nivel', num(M().fuerza(X, n))], ['manos', 'Satisfacción', M().sat(X, n) + ' %'], ['monedas', 'Caja', `<span class="${c.fin < 0 ? 'fdNeg' : ''}">${plata(c.fin)}</span>`], ['estadio', 'Estadio', esc(x ? x.est : info.estadio || '—')]].map(([i, k, v]) => `<div class="fdStat">${IC[i]}<span><small>${k}</small><b>${v}</b></span></div>`).join('')}</div>
  ${pend.length ? `<p class="fdNota">${IC.info}<span>Pendiente: ${pend.map(p => esc(p.txt)).join(' · ')}</span></p>` : ''}
  <h2>Sanciones</h2><div class="fdList">${c.sanc.map((s, i) => fila(IC.info, `<b>${esc(L().SANC[s.t])}${s.t === 'puntos' ? ': ' + s.v + ' puntos' : s.t === 'publico' ? ': ' + s.v + ' partidos (' + (s.usados || 0) + ' jugados)' : ''}</b><small>${tempL(X, s.s)}${s.por ? ' · ' + esc(s.por) : ''}</small>`, `<button type="button" class="sec chico" onclick="MCFedUI.sinSancion(${ref(n)},${i})">Levantar</button>`)).join('') || vacio('Sin sanciones.')}</div>
  ${d ? `<div class="fdForm"><label>Sanción<select id="fdSt">${Object.entries(L().SANC).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></label><label>Puntos o partidos<input id="fdSv" type="number" min="1" max="30" value="3"></label><button type="button" class="sec" onclick="MCFedUI.sancionar(${ref(n)})">${IC.check}<span>Aplicar</span></button></div>` : ''}
  <h2>Plantel inscripto</h2><p class="fdSub">${ins.sq.length} de ${reg.plantel} · ${ins.ext} extranjeros (máx. ${reg.extP}) · ${ins.juv} juveniles (mín. ${reg.juv})</p>
  <div class="fdList">${ins.sq.slice(0, 40).map(p => fila(`<span class="fdPos ${p.pos}">${p.pos}</span>`, `<b>${esc(p.name)}</b><small>${p.age} años${p.ext ? ' · extranjero' : ''}${p.cant ? ' · de la cantera' : ''}</small>`, `<b class="fdGrl">${p.r}</b>`)).join('') || vacio('Sin plantel cargado.')}</div>
  ${pl.length > ins.sq.length ? `<p class="fdSub">Afuera por las reglas de la división: ${pl.filter(p => !nomIns.has(p.name)).slice(0, 8).map(p => esc(p.name)).join(', ')}${pl.length - ins.sq.length > 8 ? '…' : ''}</p>` : ''}
  <h2>Datos del club</h2><div class="fdCard fdForm col">${x ? `<label>Nombre<input id="fdCn" maxlength="40" value="${esc(n)}"></label><label>Ciudad<input id="fdCc" maxlength="40" value="${esc(x.ciudad || '')}"></label><label>Estadio<input id="fdCe" maxlength="50" value="${esc(x.est || '')}"></label><label>Capacidad<input id="fdCk" type="number" min="500" max="120000" step="500" value="${x.cap || 5000}"></label>` : '<small>Club real: la federación solo cambia los colores con los que lo muestra.</small>'}
    <div class="fdColores"><label>Color principal<input id="fdC1" type="color" value="${esc(col[0])}" oninput="MCFedUI.prevEsc()"></label><label>Color secundario<input id="fdC2" type="color" value="${esc(col[1])}" oninput="MCFedUI.prevEsc()"></label><span id="fdPrev" class="fdPrev"></span></div>
    <button type="button" class="sec" onclick="MCFedUI.editClub(${ref(n)})">${IC.check}<span>Guardar datos</span></button></div>
  <h2>Afiliación</h2><p class="fdSub">Rige desde ${tempL(X, X.season + 1)}.</p>
  <div class="fdForm"><label>Mover a<select id="fdMv">${X.divs.filter(o => o !== d).map(o => `<option value="${o.id}">${esc(o.n)}</option>`).join('')}</select></label><button type="button" class="sec" onclick="MCFedUI.mover(${ref(n)},document.getElementById('fdMv').value)">${IC.der}<span>Mover</span></button></div>
  <div class="fdForm"><label>Fusionar con (absorbe al otro)<select id="fdCf">${otros.map(m => `<option value="${ref(m)}">${esc(m)}</option>`).join('')}</select></label><button type="button" class="sec" onclick="MCFedUI.fusionClub(${ref(n)})">${IC.manos}<span>Fusionar</span></button></div>
  <div class="fdAcc fila"><button type="button" class="sec" onclick="MCFedUI.refundar(${ref(n)})">${IC.sube}<span>Refundar</span></button><button type="button" class="sec peligro" onclick="MCFedUI.mover(${ref(n)},'-')">${IC.basura}<span>Desafiliar</span></button></div>
  <p class="fdSub">Refundar: el club vuelve a empezar en la última división, con escudo y plantel nuevos.</p></div>` }
function vNuevoClub() { const X = F();
  return `${hd(T.nuevoClub)}<div class="fdBody"><div class="fdCard fdForm col"><label>Nombre<input id="fdCn" maxlength="40" placeholder="Nombre del club"></label><label>Ciudad<input id="fdCc" maxlength="40" placeholder="Ciudad"></label>
    <label>Estadio<input id="fdCe" maxlength="50" placeholder="Nombre del estadio"></label><label>Capacidad<input id="fdCk" type="number" min="500" max="120000" step="500" value="8000"></label>
    <div class="fdColores"><label>Color principal<input id="fdC1" type="color" value="#1f4e9a" oninput="MCFedUI.prevEsc()"></label><label>Color secundario<input id="fdC2" type="color" value="#ffffff" oninput="MCFedUI.prevEsc()"></label><span id="fdPrev" class="fdPrev"></span></div>
    <label>División<select id="fdCd">${X.divs.map(d => `<option value="${d.id}" ${d.id === V.div ? 'selected' : ''}>${esc(d.n)}</option>`).join('')}<option value="">Sin división</option></select></label>
    <small>El escudo es genérico con tus colores y el plantel se genera con jugadores ficticios del nivel de la división. Juega desde la temporada siguiente.</small></div>
    <div class="fdAcc"><button type="button" class="pri" data-pri onclick="MCFedUI.crearClub()">${IC.check}<span>Crear club</span></button></div></div>` }
function vNuevaDiv() { const X = F(), lv = L().niveles(X), max = Math.max(...lv);
  return `${hd(T.nuevaDiv)}<div class="fdBody"><div class="fdCard fdForm col"><label>Nombre<input id="fdDvn" maxlength="50" placeholder="Nombre de la división"></label>
    <label>Lugar en la pirámide<select id="fdDvl">${lv.map(l => `<option value="z${l}">Otra zona del nivel ${l} (junto a ${esc(L().zonas(X, l)[0].n)})</option>`).join('')}${lv.map(l => `<option value="n${l}">Nuevo nivel ${l} (las de abajo bajan uno)</option>`).join('')}<option value="n${max + 1}" selected>Nuevo nivel ${max + 1} (abajo de todo)</option></select></label>
    <label>Cantidad de equipos<input id="fdDvk" type="number" min="2" max="40" value="10"></label>
    <small>Se llena con los mejores de la división de abajo. Abajo de todo, con los clubes sin división y clubes amateurs nuevos. Queda pendiente y se vota.</small></div>
    <div class="fdAcc"><button type="button" class="pri" data-pri onclick="MCFedUI.crearDiv()">${IC.check}<span>Proponer división</span></button></div></div>` }
function vLibres() { const X = F();
  return `${hd(T.libres, "MCFedUI.ir('ligas')")}<div class="fdBody"><p class="fdSub">Clubes fundados o desafiliados. Elegí dónde juegan desde ${tempL(X, X.season + 1)}.</p><div class="fdList">${X.libres.map(n => `<div class="fdRow"><span class="iz">${escudo(n, 26)}</span><span class="tx"><button type="button" class="fdLinkC" onclick="MCFedUI.club(${ref(n)})"><b>${esc(n)}</b></button></span><span class="de"><select aria-label="División para ${esc(n)}" onchange="MCFedUI.mover(${ref(n)},this.value)"><option value="">Agregar a…</option>${X.divs.map(o => `<option value="${o.id}">${esc(o.n)}</option>`).join('')}</select></span></div>`).join('') || vacio('Todos los clubes juegan en alguna división.')}</div></div>` }

/* ---------- copas ---------- */
function vCopa() { const X = F(), id = V.copa, nueva = id === 'nueva', c = X.copas.find(x => x.id === id), k = 'copa:' + (nueva ? V.copaNueva : id), e = draft(k); if (!nueva && !c) { V.v = 'ligas'; return vLigas() }
  const lvs = L().niveles(X), todas = e.niveles === 'todas', S = c && c.S, prox = S && !S.campeon ? FM().proximaFecha(S) : null;
  return `${hd(nueva ? T.nuevaCopa : c.n, "MCFedUI.ir('ligas')", `<span class="fdHdLg">${logo(e.ide, 30)}</span>`)}<div class="fdBody">${nueva ? '' : chipPend(X, 'copa|' + id)}
  ${c ? `<p class="fdSub">${S ? (S.campeon ? 'Campeón ' + tempL(X, X.season) + ': <b>' + esc(S.campeon) + '</b>' : `En juego: ${esc(prox ? prox.fase : '')} · ${S.equipos.length} clubes`) : c.tipo === 'super' ? 'Se juega al cerrar la temporada.' : 'No se juega esta temporada.'}</p>` : ''}
  <div class="fdCard fdForm col"><label>Nombre<input id="fdKn" maxlength="50" value="${esc(e.n)}" onchange="MCFedUI.edSet('${k}','n',this.value)"></label>
    ${e.tipo === 'super' ? '<small>Supercopa: campeón de la primera división contra el campeón de la copa (o el subcampeón de liga).</small>' : `${lab('Quiénes juegan', sg(k, 'niveles', [['todas', 'Todas las divisiones'], ['elegir', 'Algunos niveles']], todas ? 'todas' : 'elegir'))}
    ${todas ? '' : `<div class="fdChks">${lvs.map(l => `<label class="fdChkL"><input type="checkbox" ${(e.niveles || []).includes(l) ? 'checked' : ''} onchange="MCFedUI.copaNivel('${k}',${l},this.checked)"><span>Nivel ${l}</span></label>`).join('')}</div>`}
    ${lab('Formato', sg(k, 'fmt.tipo', [['ko', 'Eliminación directa'], ['grupos', 'Grupos y eliminación'], ['liga', 'Liga']], e.fmt.tipo))}
    ${e.fmt.tipo !== 'liga' ? lab('Llaves', sg(k, 'fmt.partidos', [['1', 'A un partido'], ['2', 'Ida y vuelta']], e.fmt.partidos)) + lab('Final', sg(k, 'fmt.final', [['1', 'A un partido'], ['2', 'Ida y vuelta']], e.fmt.final)) : ''}`}
    ${lab('Sede', sg(k, 'fmt.sede', [['local', 'Local el mejor sembrado'], ['final', 'Final en cancha neutral'], ['neutral', 'Todo en cancha neutral']], e.fmt.sede))}
    ${lab('Premio al campeón', step(k, 'premio', +e.premio || 0, 0, 30, .1, plata(+e.premio || 0)), 'Lo paga la federación.')}
    ${sw('Se juega', k, 'activo', e.activo)}
    <div class="fdColores"><label>Color principal<input type="color" value="${esc(e.ide.c1)}" onchange="MCFedUI.edSet('${k}','ide.c1',this.value)"></label><label>Color secundario<input type="color" value="${esc(e.ide.c2)}" onchange="MCFedUI.edSet('${k}','ide.c2',this.value)"></label><label>Sigla<input maxlength="4" value="${esc(e.ide.sigla || '')}" onchange="MCFedUI.edSet('${k}','ide.sigla',this.value)"></label></div></div>
  <div class="fdAcc"><button type="button" class="pri" data-pri onclick="MCFedUI.proponerCopa('${nueva ? 'nueva' : id}')">${IC.check}<span>${nueva ? 'Crear' : 'Guardar'} para ${tempL(X, X.season + 1)}</span></button>${!nueva ? `<button type="button" class="sec peligro" onclick="MCFedUI.borrarCopa('${id}')">${IC.basura}<span>Eliminar copa</span></button>` : ''}</div>
  ${c && c.hist.length ? `<h2>Campeones</h2><div class="fdList">${c.hist.slice(0, 20).map(h => fila(IC.copa, `<b>${esc(h.c)}</b>${h.sb ? `<small>Final contra ${esc(h.sb)}${h.n ? ' · ' + h.n + ' clubes' : ''}</small>` : ''}`, tempL(X, h.s))).join('')}</div>` : ''}</div>` }
function vComp() { const X = F(), h = X.hist[0];
  return `${hd(T.comp)}<div class="fdBody"><h2>Copas nacionales</h2><div class="fdList">${X.copas.map(c => fila(logo(c.ide, 28), `<b>${esc(c.n)}</b><small>${c.tipo === 'super' ? 'Supercopa' : copaPart(X, c)}${c.hist[0] ? ' · último campeón ' + esc(c.hist[0].c) : ''}${c.activo ? '' : ' · pausada'}</small>`, IC.der, `MCFedUI.copa('${c.id}')`)).join('') || vacio('No hay copas.')}</div>
    <div class="fdAcc fila"><button type="button" class="sec" onclick="MCFedUI.copa('nueva')">${IC.mas}<span>Nueva copa</span></button></div>
    ${h && h.res && h.res.length ? `<h2>Reservas y juveniles ${tempL(X, h.s)}</h2><div class="fdList">${h.res.map(r => fila(IC.grupo, `<b>${esc(r[1])}</b><small>${esc(r[0])}</small>`, '')).join('')}</div>` : ''}
    <h2>Torneos de selecciones</h2>${fila(IC.globo, '<b>Eliminatorias, copas continentales y Mundial</b><small>Se juegan en las fechas FIFA.</small>', IC.der, "MCFedUI.tab('sel','tor');MCFedUI.ir('sel')")}</div>` }

/* ---------- cambios pendientes ---------- */
function vPend() { const X = F(), P = X.pend || [], E = { pend: ['Sin confirmar', ''], conf: ['Confirmado', 'ok'], rech: ['Rechazado', 'mal'], forz: ['Forzado', 'mal'] };
  return `${hd(T.pend, "MCFedUI.ir('ligas')")}<div class="fdBody"><p class="fdSub">Se aplican al cerrar la temporada ${tempL(X, X.season)}, después de los ascensos y descensos. Los cambios grandes los votan los clubes (los de primera valen doble). Si rechazan uno, podés retirarlo o forzarlo: los que votaron en contra quedan molestos.</p>
  <div class="fdList">${P.map(p => `<div class="fdCard fdPend"><div class="t"><b>${esc(p.txt)}</b><small>${p.gran ? 'Cambio grande · se vota' : 'Se confirma sin votación'}${p.voto ? ` · ${p.voto.si} a favor, ${p.voto.no} en contra` : ''}</small></div><span class="fdTag ${E[p.est][1]}">${E[p.est][0]}</span>
    <div class="fdBtns">${p.est === 'pend' ? `<button type="button" class="sec chico" onclick="MCFedUI.votar('${p.id}')">${IC.check}<span>${p.gran ? 'Votar' : 'Confirmar'}</span></button>` : ''}${p.est === 'rech' ? `<button type="button" class="sec chico peligro" onclick="MCFedUI.forzar('${p.id}')">Forzar</button>` : ''}<button type="button" class="sec chico" onclick="MCFedUI.retirar('${p.id}')">${IX.x}<span>Retirar</span></button></div></div>`).join('') || vacio('No hay cambios anotados. Editá la pirámide, los formatos, las reglas o las copas desde Ligas del País.')}</div>
  ${P.some(p => p.est === 'pend') ? `<div class="fdAcc"><button type="button" class="pri" data-pri onclick="MCFedUI.confirmarTodo()">${IC.check}<span>Confirmar y votar todo</span></button></div>` : ''}</div>` }

/* ---------- resumen de la temporada (reemplaza al de la parte 1, con ligas, copas, cupos y cambios) ---------- */
function vResumen() { const X = F(), h = X.hist[0]; if (!h) { V.v = 'main'; return VISTAS.main() } const sube = h.movs.filter(m => m[2] < m[1]).length;
  return `${hd('Temporada ' + tempL(X, h.s), "MCFedUI.ir('main')")}<div class="fdBody"><div class="fdStats">${[['barras', 'Ranking mundial', 'N.º ' + h.rk], ['copa', 'Reputación', h.rep + ' / 100'], ['diana', 'Junta', h.junta + ' %'], ['monedas', 'Saldo', plata(h.pres)]].map(([i, k, v]) => `<div class="fdStat">${IC[i]}<span><small>${k}</small><b>${v}</b></span></div>`).join('')}</div>
  <h2>Campeones</h2><div class="fdList">${h.camp.slice(0, 10).map(c => fila(IC.copa, `<b>${esc(c[1])}</b><small>${esc(c[0])}</small>`, '')).join('')}${(h.cortos || []).map(c => fila(IC.copa, `<b>${esc(c[1])} y ${esc(c[2])}</b><small>Apertura y Clausura · ${esc(c[0])}</small>`, '')).join('')}${h.copa ? fila(IC.copa, `<b>${esc(h.copa.campeon)}</b><small>${esc(h.copa.nombre || 'Copa nacional')}</small>`, '') : ''}${h.super ? fila(IC.copa, `<b>${esc(h.super.campeon)}</b><small>Supercopa</small>`, '') : ''}${(h.torneos || []).map(t => fila(IC.copa, `<b>${esc(t[1])}</b><small>${esc(t[0])}</small>`, '')).join('')}</div>
  <h2>Ascensos y descensos</h2><p class="fdSub">${sube} ascensos y ${h.movs.length - sube} descensos.</p><div class="fdList">${h.movs.slice(0, 16).map(m => fila(m[2] < m[1] ? IC.sube : IX.baja, `<b>${esc(m[0])}</b><small>${esc(m[3] || '')}</small>`, `Nivel ${m[1]} → ${m[2]}`)).join('')}</div>
  ${(h.llaves || []).length ? `<h3>Llaves</h3><div class="fdList">${h.llaves.map(l => fila(IC.manos, `<b>${esc(l.nombre)}: ${esc(l.ganador || (l.orden || [])[0] || '')}</b><small>${(l.parts || l.orden || []).map(esc).join(', ')}</small>`, '')).join('')}</div>` : ''}
  ${(h.cupos || []).length ? `<h2>Copas internacionales</h2><div class="fdList">${h.cupos.map(c => fila(IC.globo, `<b>${esc(c.comp)}</b><small>${c.clubes.map(esc).join(', ')}</small>`, '')).join('')}</div>` : ''}
  ${(h.cambios || []).length ? `<h2>Cambios aplicados</h2><div class="fdList">${h.cambios.map(t => fila(IC.check, `<b>${esc(t)}</b>`, '')).join('')}</div>` : ''}
  <h2>Objetivos</h2><div class="fdList">${(h.obj || []).map(o => fila(o[1] ? IC.check : IX.x, `<b>${esc(o[0])}</b>`, `<span class="fdTag ${o[1] ? 'ok' : 'mal'}">${o[1] ? 'Cumplido' : 'No cumplido'}</span>`)).join('') || vacio('No había objetivos para evaluar.')}</div>
  <div class="fdAcc"><button type="button" class="pri" data-pri onclick="MCFedUI.ir('main')">${IC.der}<span>Seguir a ${tempL(X, X.season)}</span></button></div></div>` }

Object.assign(VISTAS, { ligas: vLigas, fr: vFr, div: vDiv, club: vClub, nuevoClub: vNuevoClub, nuevaDiv: vNuevaDiv, libres: vLibres, copa: vCopa, comp: vComp, pend: vPend, resumen: vResumen });

/* ---------- acciones ---------- */
const g = id => (document.getElementById(id) || {}).value;
const nume = (o, c, v) => typeof o[c] === 'number' || /^-?\d+(\.\d+)?$/.test(String(v)) && c !== 'n' && c !== 'comp' && !/sigla|c1|c2/.test(c) ? +v : v;
function setPath(o, c, v) { const p = c.split('.'); let x = o; for (let i = 0; i < p.length - 1; i++) x = x[p[i]] = x[p[i]] || {}; const k = p[p.length - 1]; x[k] = nume(x, k, v) }
Object.assign(MCFedUI, {
  deshacer(k) { delete V.ed[k]; pintar() },
  div(id) { V.div = id; V.tab.div = V.tab.div || 'tabla'; ir('div') }, club(i) { V.club = U.deRef(i); ir('club') }, fr(lv) { V.lv = lv; ir('fr') },
  copa(id) { V.copa = id; if (id === 'nueva') { V.copaNueva = L().nuevoId(F(), 'c'); delete V.ed['copa:' + V.copaNueva] } ir('copa') }, fxIr(id, i) { V.fx[id] = i; pintar() },
  edSet(k, c, v) { const e = draft(k); if (k.startsWith('copa:') && c === 'niveles') e.niveles = v === 'todas' ? 'todas' : L().niveles(F()).slice(0, 2); else setPath(e, c, v);
    if (k.startsWith('fmt:') && c === 'tipo' && v === 'cortos') e.ruedas = 1; pintar() },
  copaNivel(k, lv, on) { const e = draft(k); let l = Array.isArray(e.niveles) ? e.niveles.slice() : []; l = on ? [...new Set(l.concat(lv))].sort((a, b) => a - b) : l.filter(x => x !== lv); e.niveles = l; pintar() },
  des(id, i, m) { const f = draft('fmt:' + id), l = f.des; if (m === 2) { const c = g('fdDesN'); if (c && !l.includes(c)) l.push(c) } else if (m === 0) l.splice(i, 1); else { const j = i + m; [l[i], l[j]] = [l[j], l[i]] } pintar() },
  cupo(i, c, v) { const C = draft('cupos'), X = F(); if (c === '+') C.push({ id: 'q' + Date.now().toString(36), comp: 'Copa internacional', via: 'liga', div: X.divs[0].id, desde: 1, hasta: 1, rep: 0 }); else if (c === '-') C.splice(i, 1);
    else { const q = C[i]; if (c === 'via') { q.via = v; q.div = v === 'copa' ? ((X.copas.find(x => x.tipo === 'copa') || {}).id || '') : X.divs[0].id } else if (c === 'desde' || c === 'hasta') { q[c] = clamp(Math.round(+v || 1), 1, 40); if (q.hasta < q.desde) q.hasta = q.desde } else if (c === 'rep') q.rep = +v; else q[c] = String(v).replace(/[<>"]/g, '').slice(0, 50) } pintar() },
  proponer(k) { const X = F(), [t, id] = k.split(':'), e = V.ed[k]; if (!e) return; const d = X.divs.find(x => x.id === id); let n = 0;
    if (t === 'fmt') { const f = Object.assign({}, e); delete f.n; if (!igual(Object.assign({}, d.fmt, f, { n: d.fmt.n }), d.fmt)) { L().proponer(X, 'fmt', { div: id, fmt: f }); n++ } if (e.n !== d.fmt.n) { L().proponer(X, 'tam', { div: id, n: e.n }); n++ } }
    else if (t === 'reg') { L().proponer(X, 'reg', { div: id, reg: e }); n++ }
    else if (t === 'eco') { const o = Object.assign({}, e); delete o.rep; if (!igual(Object.assign({}, d.eco, o, { rep: d.eco.rep }), d.eco)) { L().proponer(X, 'eco', { div: id, eco: o }); n++ } if (e.rep !== d.eco.rep) { L().proponer(X, 'reparto', { div: id, rep: e.rep }); n++ } }
    else if (t === 'fr') { L().proponer(X, 'fr', { lv: +id, fr: e }); n++ } else if (t === 'cal') { L().proponer(X, 'cal', { cal: e }); n++ } else if (t === 'cupos') { L().proponer(X, 'cupos', { cupos: e }); n++ }
    delete V.ed[k]; aviso(n ? 'Anotado en Cambios pendientes: rige desde ' + tempL(X, X.season + 1) : 'No hay cambios'); pintar() },
  proponerCopa(id) { const X = F(), k = 'copa:' + (id === 'nueva' ? V.copaNueva : id), e = V.ed[k] || draft(k); const n = String(e.n || '').trim(); if (n.length < 3 || n.length > 50 || /[<>"]/.test(n)) return aviso('Poné un nombre de 3 a 50 letras');
    if (e.tipo !== 'super' && Array.isArray(e.niveles) && !e.niveles.length && !(e.eq && e.eq.length)) return aviso('Elegí al menos un nivel');
    L().proponer(X, 'copa', { id: id === 'nueva' ? V.copaNueva : id, nueva: id === 'nueva' ? 1 : 0, copa: Object.assign({}, e, { n }) }); delete V.ed[k]; aviso('Anotado en Cambios pendientes'); V.tab.ligas = 'copas'; ir('ligas') },
  borrarCopa(id) { if (!confirm('¿Eliminar esta copa desde la temporada que viene?')) return; L().proponer(F(), 'copa', { id, borrar: 1 }); aviso('Anotado en Cambios pendientes'); V.tab.ligas = 'copas'; ir('ligas') },
  estr(q, id) { const X = F(); let e = null;
    if (q === 'dividir') { const z = +((document.getElementById('fdZn') || {}).value || 2); if (!(z >= 2 && z <= 4)) return; L().proponer(X, 'dividir', { div: id, zonas: z }) }
    else if (q === 'subir' || q === 'bajar') L().proponer(X, 'orden', { div: id, dir: q === 'subir' ? -1 : 1 });
    else if (q === 'fusion') { const b = g('fdFus'); if (!b) return; L().proponer(X, 'fusion', { a: id, b }) }
    else if (q === 'borrar') { if (!confirm('¿Eliminar esta división desde la temporada que viene? Sus clubes pasan a la zona hermana o a la división de al lado.')) return; e = M().borrarDivision(X, id) }
    if (e) return aviso(e); aviso('Anotado en Cambios pendientes'); pintar() },
  mover(i, d) { const n = U.deRef(i); if (!d) return; const e = d === '-' ? (confirm('¿Desafiliar a ' + n + ' desde la temporada que viene?') ? M().quitarEquipo(F(), n) : 'Cancelado') : M().agregarEquipo(F(), n, d); if (!e) aviso('Anotado en Cambios pendientes'); res(e === 'Cancelado' ? null : e) },
  nuevoClubEn(id) { V.div = id; ir('nuevoClub') },
  crearClub() { const r = M().crearClub(F(), { n: g('fdCn'), ciudad: g('fdCc'), est: g('fdCe'), cap: g('fdCk'), c1: g('fdC1'), c2: g('fdC2'), div: g('fdCd') }); if (r.error) return aviso(r.error); aviso('Club creado: ' + r.n); V.club = r.n; V.previo = ['ligas']; V.v = 'club'; pintar() },
  crearDiv() { const p = String(g('fdDvl') || ''), r = M().crearDivision(F(), { n: g('fdDvn'), lv: +p.slice(1), zona: p[0] === 'z', equipos: g('fdDvk') }); if (r.error) return aviso(r.error); aviso('División propuesta: queda en Cambios pendientes'); V.previo = ['ligas']; V.v = 'pend'; pintar() },
  editClub(i) { const n = U.deRef(i), e = L().editarClub(F(), n, { nuevo: g('fdCn'), ciudad: g('fdCc'), est: g('fdCe'), cap: g('fdCk'), c1: g('fdC1'), c2: g('fdC2') }); if (!e) aviso(F().nuevos[n] && g('fdCn') && g('fdCn') !== n ? 'Guardado. El nombre nuevo rige desde la temporada que viene.' : 'Guardado'); res(e) },
  fusionClub(i) { const n = U.deRef(i), m = U.deRef(+g('fdCf')); if (!m || !confirm(`¿Fusionar ${m} dentro de ${n}? ${m} deja de existir desde la temporada que viene.`)) return; L().proponer(F(), 'clubFus', { a: n, b: m }); aviso('Anotado en Cambios pendientes'); pintar() },
  refundar(i) { const n = U.deRef(i); if (!confirm(`¿Refundar ${n}? Empieza de nuevo en la última división.`)) return; L().proponer(F(), 'refundar', { n }); aviso('Anotado en Cambios pendientes'); pintar() },
  sancionar(i) { res(L().sancionar(F(), U.deRef(i), g('fdSt'), g('fdSv'))) }, sinSancion(i, k) { res(L().quitarSancion(F(), U.deRef(i), k)) },
  forma(tipo, id, f) { res(L().identidad(F(), tipo, id, { forma: f })) },
  ide(tipo, id) { const e = L().identidad(F(), tipo, id, { n: g('fdIn'), spon: g('fdIs'), sigla: g('fdIg'), c1: g('fdI1'), c2: g('fdI2') }); if (!e) aviso('Guardado'); res(e) },
  votar(id) { res(L().votar(F(), id)) }, forzar(id) { if (!confirm('¿Forzar el cambio? Los clubes que votaron en contra se van a enojar.')) return; res(L().forzar(F(), id)) }, retirar(id) { res(L().retirar(F(), id)) },
  confirmarTodo() { L().confirmarTodo(F()); const r = (F().pend || []).filter(p => p.est === 'rech').length; aviso(r ? r + ' cambio' + (r > 1 ? 's' : '') + ' rechazado' + (r > 1 ? 's' : '') + ' por los clubes' : 'Todo confirmado'); pintar() },
  exportar() { const X = F(), txt = L().exportar(X, g('fdPlN')); try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = 'plantilla-ligas-' + fold(X.pais).replace(/[^a-z0-9]+/g, '-') + '.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 500) } catch (e) { }
    const t = document.getElementById('fdPlT'); if (t) t.value = txt; aviso('Plantilla descargada') },
  leerPlantilla(inp) { const f = inp.files && inp.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { const t = document.getElementById('fdPlT'); if (t) t.value = String(r.result || '') }; r.readAsText(f) },
  importar() { const r = L().importar(F(), g('fdPlT') || ''); if (r.error) return aviso(r.error); aviso('Plantilla anotada en Cambios pendientes'); V.v = 'pend'; pintar() },
  real() { if (!confirm('¿Volver al formato real del país desde la temporada que viene?')) return; L().proponer(F(), 'real', {}); aviso('Anotado en Cambios pendientes'); V.v = 'pend'; pintar() }
});
})();
