/* MODO CARRERA · «Estadio de noche» · ayudas comunes de las fichas de tests/noche.mjs
   Cada ficha (tests/noche/<pantalla>.mjs) exporta por defecto:
     { nombre,
       necesita: 'nada' | 'carrera',
       pasos:  async (page, ctx) => {…}   deja la pantalla a la vista
       salir:  async (page, ctx) => {…}   deja la app lista para la siguiente
       bloques: [selectores]              su alto no puede achicarse en 390x664 ni en 375x550
       revisar: async (page, ctx) => [fallas]   aserciones propias de la pantalla (textos cortos)
       — opcionales —
       sinBarras: true                    pantalla sin pestañas ni barra de ayuda (previa, alineaciones, menú, final, nueva carrera)
       fondo: 'general' | 'previa' | 'victoria' | 'derrota' | (ctx) => uno de esos
       sinReglas: { nombreDeRegla: 'motivo' }   regla general que no corresponde a esta pantalla (queda anotado en noche.json) }
   ctx = { tam: 'h' | 'v' | '664' | '550' | 'acostado', ancho, alto, vertical, acostado, horizontal,
           esperar(ms), quieto(), limpiar(), avisar(texto) (algo para contar que NO es una falla de diseño),
           memo: {} (compartido entre fichas del mismo tamaño) }                     */

export const AMARILLO = 'rgb(242, 194, 48)';

/* ¿el selector existe y se ve? */
export const seVe = (page, sel) => page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) }, sel);

/* cuántos elementos del selector se ven */
export const cuantos = (page, sel) => page.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) }).length, sel);

/* la pantalla (.page) activa */
export const paginaActiva = page => page.evaluate(() => (document.querySelector('.page.active') || {}).id || '');

/* cierra todo lo que puede haber quedado encima (capas, hojas, ventana); no falla si algo no existe */
export const cerrarCapas = page => page.evaluate(() => {
  const t = f => { try { f() } catch (e) { } };
  t(() => closeModal());
  t(() => window.MCTorneos && document.getElementById('mcTor') && MCTorneos.cerrar());
  t(() => window.MCCuenta && document.getElementById('mcCta') && MCCuenta.cerrar());
  t(() => window.MCLigas && (document.getElementById('mcLig') || document.getElementById('mcOn')) && MCLigas.cerrar());
  t(() => window.MCOnline && document.getElementById('mcOn') && MCOnline.cerrar());
  t(() => window.MCFedUI && document.getElementById('mcFed') && MCFedUI.cerrar());
  t(() => window.MCGemas && document.getElementById('mdGemas') && MCGemas.cerrar());
  /* paneles de la carrera (cantera, internacional, otras ligas, calendario, club, títulos, temporadas, noticia, pack): solo si hay uno abierto */
  if (document.querySelector('.ebPan,.ecHoja,.ndHoja,.mdPan,#ebClubMenu')) {
    t(() => window.MCCantera && MCCantera.cerrar()); t(() => window.MCInter && MCInter.cerrar()); t(() => window.MCOtras && MCOtras.cerrar()); t(() => window.MCCal && MCCal.cerrar());
    t(() => window.MCClub && MCClub.cerrar()); t(() => window.MCClub && MCClub.cerrarMenu()); t(() => window.MCTitulos && MCTitulos.cerrar()); t(() => window.MCTemporadas && MCTemporadas.cerrar());
    t(() => window.MCNoticias && MCNoticias.cerrarVer()); t(() => window.MCPack && MCPack.cerrar());
  }
  t(() => window.MCPrensa && document.getElementById('mdPrensa') && MCPrensa.saltear());
  t(() => window.MCCeleb && document.getElementById('mdCel') && MCCeleb.cerrar());
  t(() => window.MCSorteoVer && document.querySelector('#eaSorteo.on,#mcSorteo,.sorteoVer') && MCSorteoVer.cerrar());
  document.body.classList.remove('fx-hoja');
});

/* ---- datos de ejemplo (los de la maqueta, en lo posible) ---- */

/* dos torneos personalizados: «Copa de Verano» (8 equipos, eliminación directa, en semifinales) y «Liga de Amigos»
   (10 equipos, todos contra todos, 6 fechas jugadas). Si ya están, no hace nada. */
export const torneosDeEjemplo = page => page.evaluate(async () => {
  if (!window.MCTorneos || !MCTorneos.crear) return { error: 'no existe MCTorneos' };
  try { await MCTorneos.listo() } catch (e) { }
  const hay = n => MCTorneos.leer().lista.some(t => t.nombre === n);
  const ar = (typeof CLUBS !== 'undefined' && CLUBS.Argentina) || [], pedir = (lista, n) => lista.filter(c => ar.includes(c)).concat(ar).filter((c, i, x) => x.indexOf(c) === i).slice(0, n);
  const r = {};
  try {
    if (!hay('Liga de Amigos')) { const T = MCTorneos.crear({ nombre: 'Liga de Amigos', tipo: 'liga', ruedas: 2, equipos: pedir(['Vélez Sarsfield', 'Talleres', 'Lanús', 'Huracán', 'Estudiantes de La Plata', 'Newell\'s Old Boys', 'Rosario Central', 'Banfield', 'Argentinos Juniors', 'Tigre'], 10), club: 'Vélez Sarsfield', premios: ['Copa'] }); for (let i = 0; i < 6; i++) MCTorneos.jugarFecha(T.id); r.liga = T.id }
    if (!hay('Copa de Verano')) { const T = MCTorneos.crear({ nombre: 'Copa de Verano', tipo: 'ko', koPartidos: 1, finalPartidos: 1, equipos: pedir(['River Plate', 'Boca Juniors', 'Racing Club', 'Independiente', 'San Lorenzo', 'Huracán', 'Vélez Sarsfield', 'Estudiantes de La Plata'], 8), club: 'River Plate', premios: ['Copa'] }); MCTorneos.jugarFecha(T.id); r.copa = T.id }
  } catch (e) { r.error = String(e && e.message || e) }
  r.total = MCTorneos.leer().lista.length;
  return r;
});

/* una federación de Argentina guardada (la pantalla objetivo 17 es su editor de ascensos y descensos). Si ya hay una, la usa. */
export const federacionDeEjemplo = page => page.evaluate(async () => {
  if (!window.MCFedCargar) return { error: 'no existe MCFedCargar' };
  await MCFedCargar();
  let X = null; try { X = MCFed.actual() } catch (e) { }
  if (!X) { X = await MCFed.crear({ pais: 'Argentina', dif: 'normal', des: 'medio', obj: ['ranking'] }); MCFed.guardar(X) }
  return { pais: X.pais, temporada: X.season };
});

/* deja la PREVIA del próximo partido a la vista (si la previa ya se pasó —se tocó ¡A JUGAR!— arma el partido de nuevo) */
export const abrirPrevia = page => page.evaluate(async () => {
  try { closeModal() } catch (e) { }
  const enPrevia = typeof match !== 'undefined' && match && !match.done && !match.finished && match.phase === 'pre';
  if (!enPrevia || !document.getElementById('fxPrev')) { if (typeof match !== 'undefined' && match) match.finished = true; openMatch() } else go('match');
  await new Promise(r => setTimeout(r, 250));
  try { FXP.vista('previa') } catch (e) { }
  return { previa: !!document.getElementById('fxPrev'), fase: match ? match.phase : '', local: match && match.home, rival: match && match.away };
});
