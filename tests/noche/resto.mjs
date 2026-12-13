/* El resto de la app: pantallas sin objetivo propio. Solo se capturan (h y v) y pasan las reglas generales.
   Cada una: { nombre, necesita: 'nada' | 'carrera', pasos, salir? }. Se arman con los mismos componentes de la guía
   (cabecera de sección con su foto, paneles, sub-pestañas, tablas, listas, filas de opciones, cartas y botones). */
import { federacionDeEjemplo } from './_ayudas.mjs';
const ev = (fn, espera = 350) => async (page, ctx) => { await page.evaluate(fn); await ctx.esperar(espera) };
const fed = fn => async (page, ctx) => { await federacionDeEjemplo(page); await page.evaluate(() => { go('home'); MCFedUI.abrir(); MCFedUI._V.ed = {} }); await page.evaluate(fn); await page.evaluate(() => { const el = document.getElementById('mcFed'); if (el) el.scrollTop = 0 }); await ctx.esperar(350) };
const salirFed = page => page.evaluate(() => { try { MCFedUI.cerrar() } catch (e) { } });
/* la zona de un torneo: se crea uno de prueba (grupos + eliminatoria, 16 equipos), se abre en una pestaña y al salir se borra, así la lista de torneos queda como estaba */
const zona = (pest, jugar) => async (page, ctx) => { await page.evaluate(async ([pest, jugar]) => { go('home'); await MCTorneos.listo(); const ar = CLUBS.Argentina, T = MCTorneos.crear({ nombre: 'Copa Mixta', tipo: 'grupos-ko', grupos: 4, clasifican: 2, equipos: ar.slice(0, 16), club: ar[0] }); if (jugar) MCTorneos.jugarFecha(T.id); MCTorneos.abrir(); MCTorneos._ver(T.id, pest) }, [pest, jugar]); await ctx.esperar(600) };
const salirZona = page => page.evaluate(() => { try { MCTorneos.cerrar() } catch (e) { } MCTorneos.leer().lista.filter(t => t.nombre === 'Copa Mixta').forEach(t => MCTorneos.borrar(t.id)) });
/* con sesión: usuario de prueba contra el Supabase simulado del arnés (ctx.online); al salir se cierra todo y la sesión */
const conSesion = (fn, espera = 500) => async (page, ctx) => {
  if (!ctx.online) throw new Error('no está el Supabase simulado (ctx.online)');
  ctx.online.activo = true;
  await page.evaluate(async ([correo, clave]) => { go('home'); if (!MCNube.sesion()) await MCNube.entrar(correo, clave, false) }, [ctx.online.email, ctx.online.clave]);
  await page.evaluate(fn); await ctx.esperar(espera);
};
const salirSesion = async (page, ctx) => {
  await page.evaluate(async () => { const t = f => { try { f() } catch (e) { } }; document.querySelectorAll('#mcOnRel').forEach(x => x.remove()); t(() => MCLigas.cerrar()); t(() => window.MCOnline && MCOnline.cerrar()); t(() => document.getElementById('mcCta') && MCCuenta.cerrar()); try { await MCNube.salir() } catch (e) { } document.querySelectorAll('#mcLig,#mcOn').forEach(x => x.remove()) });
  if (ctx.online) ctx.online.activo = false;
};
/* una liga online de prueba (8 equipos de una liga, creada por el usuario de prueba en el servidor simulado), abierta en una pestaña */
const ligaOnline = pest => async (page, ctx) => {
  await conSesion(() => { }, 100)(page, ctx);
  const S = ctx.online.S;
  if (!S.comps.length) {
    await page.evaluate(async () => { MCLigas.abrir('crear'); for (let i = 0; i < 40 && !(MCLigas._estado && MCLigas._estado().f); i++) await new Promise(r => setTimeout(r, 100)); const V = MCLigas._estado(); V.f.nombre = 'Premier Online'; V.f.descripcion = 'Liga entre amigos de Modo Carrera.'; MCLigas._n(8); MCLigas._todos(1); V.f.club = V.f.equipos[0]; V.f.publica = true; MCLigas._paso(5); MCLigas._confirmar() });
    for (let i = 0; i < 40 && !S.comps.length; i++) await ctx.esperar(150);
  }
  if (!S.comps.length) throw new Error('no se pudo crear la liga online de prueba');
  await page.evaluate(id => MCLigas.abrir('liga', { id }), S.comps[0].id); await ctx.esperar(900);
  if (pest) { await page.evaluate(p => MCLigas._tab(p), pest); await ctx.esperar(500) }
};
/* partido en vivo: se juegan unos minutos del próximo partido y se pone en pausa; al salir se simula hasta el final */
const enVivo = (extra, espera = 450) => async (page, ctx) => {
  await page.evaluate(() => { try { closeModal() } catch (e) { } go('dashboard'); if (typeof match !== 'undefined' && match) match.finished = true; openMatch(); go('match') });
  await ctx.esperar(700);
  await page.evaluate(() => mcJugarPartido({ modo: 'completo', min: 3 })); await ctx.esperar(4500);
  await page.evaluate(() => { try { if (!matchPaused) toggleMatchPause() } catch (e) { } });
  if (extra) await page.evaluate(extra);
  await ctx.esperar(espera);
};
const salirVivo = async (page, ctx) => {
  await page.evaluate(() => { const t = f => { try { f() } catch (e) { } }; t(() => MCPartidoPanel.cerrar()); t(() => closeModal()); t(() => { if (typeof match !== 'undefined' && match && !match.done) mcSimEnd() }) });
  await ctx.esperar(1200);
  await page.evaluate(() => { const t = f => { try { f() } catch (e) { } }; t(() => MCPrensa.saltear()); t(() => closeModal()); t(() => { if (typeof match !== 'undefined' && match) { match.finished = true; finishMatch() } }); t(() => closeModal()); go('dashboard') });
};
export default [
  /* ---- sin carrera ---- */
  { nombre: 'inicio-sin-partida', necesita: 'nada', pasos: ev(() => { go('home'); MCInicio.tab('inicio') }) },
  { nombre: 'personalizar', necesita: 'nada', pasos: ev(() => { go('home'); MCInicio.tab('personalizar') }), salir: page => page.evaluate(() => MCInicio.tab('inicio')) },
  { nombre: 'ajustes', necesita: 'nada', pasos: ev(() => { go('home'); MCCuenta.abrir('ajustes') }), salir: page => page.evaluate(() => MCCuenta.cerrar()) },
  { nombre: 'gemas-desde-inicio', necesita: 'nada', pasos: ev(() => { go('home'); MCGemas.abrir('gratis') }, 450), salir: page => page.evaluate(() => MCGemas.cerrar()) },
  { nombre: 'titulos-desde-inicio', necesita: 'nada', pasos: ev(() => { go('home'); MCTitulos.abrir() }, 450), salir: page => page.evaluate(() => MCTitulos.cerrar()) },
  /* ligas online por dentro: hace falta una sesión → se entra con un usuario de prueba contra el Supabase simulado del arnés (ctx.online) y al salir se cierra la sesión */
  { nombre: 'ligas-online', necesita: 'nada', online: true,
    async pasos(page, ctx) {
      if (!ctx.online) throw new Error('no está el Supabase simulado (ctx.online)');
      ctx.online.activo = true;
      await page.evaluate(async ([correo, clave]) => { go('home'); await MCNube.entrar(correo, clave, false); MCLigas.abrir('principal') }, [ctx.online.email, ctx.online.clave]);
      await page.waitForFunction(() => document.getElementById('mcLig') && MCLigas._datos && MCLigas._datos().mias, null, { timeout: 5000 }).catch(() => { });
      await ctx.esperar(400);
    },
    async salir(page, ctx) {
      await page.evaluate(async () => { try { MCLigas.cerrar() } catch (e) { } try { window.MCOnline && MCOnline.cerrar() } catch (e) { } try { document.getElementById('mcCta') && MCCuenta.cerrar() } catch (e) { } try { await MCNube.salir() } catch (e) { } document.querySelectorAll('#mcLig,#mcOn').forEach(x => x.remove()) });
      if (ctx.online) ctx.online.activo = false;
    } },
  { nombre: 'ligas-online-asistente', necesita: 'nada', online: true, pasos: conSesion(() => MCLigas.abrir('crear'), 900), salir: salirSesion },
  { nombre: 'liga-online-resumen', necesita: 'nada', online: true, pasos: ligaOnline(), salir: salirSesion },
  { nombre: 'liga-online-plantilla', necesita: 'nada', online: true, pasos: ligaOnline('plantilla'), salir: salirSesion },
  { nombre: 'liga-online-mercado', necesita: 'nada', online: true, pasos: ligaOnline('mercado'), salir: salirSesion },
  { nombre: 'liga-online-participantes', necesita: 'nada', online: true, pasos: ligaOnline('participantes'), salir: salirSesion },
  { nombre: 'online-sala', necesita: 'nada', online: true, pasos: conSesion(() => MCOnline.abrir('online'), 900), salir: salirSesion },
  { nombre: 'online-amigos', necesita: 'nada', online: true, pasos: conSesion(() => { MCOnline.abrir('online'); MCOnline._tab('amigos') }, 900), salir: salirSesion },
  /* cuenta con sesión */
  { nombre: 'cuenta-mi-cuenta', necesita: 'nada', online: true, pasos: conSesion(() => MCCuenta.abrir('cuenta')), salir: salirSesion },
  { nombre: 'cuenta-perfil', necesita: 'nada', online: true, pasos: conSesion(() => MCCuenta.abrir('perfil')), salir: salirSesion },
  { nombre: 'cuenta-nube', necesita: 'nada', online: true, pasos: conSesion(() => MCCuenta.abrir('nube')), salir: salirSesion },
  { nombre: 'cuenta-estadisticas', necesita: 'nada', online: true, pasos: conSesion(() => MCCuenta.abrir('stats')), salir: salirSesion },
  { nombre: 'cuenta-logros', necesita: 'nada', online: true, pasos: conSesion(() => MCCuenta.abrir('logros')), salir: salirSesion },
  { nombre: 'cuenta-acerca', necesita: 'nada', pasos: ev(() => { go('home'); MCCuenta.abrir('acerca') }), salir: page => page.evaluate(() => MCCuenta.cerrar()) },
  { nombre: 'cuenta-hoja-opcion', necesita: 'nada', sinBarras: true, sinReglas: { subPestanas: 'es una ventana sobre Ajustes' }, pasos: ev(() => { go('home'); MCCuenta.abrir('ajustes'); MCCuenta._opc('dificultad') }), salir: page => page.evaluate(() => MCCuenta.cerrar()) },
  { nombre: 'torneo-asistente', necesita: 'nada', pasos: ev(() => { go('home'); MCTorneos.abrir(); MCTorneos._nuevo() }, 500), salir: page => page.evaluate(() => MCTorneos.cerrar()) },
  { nombre: 'torneo-asistente-online', necesita: 'nada', pasos: ev(() => { go('home'); MCTorneos.abrir(); MCTorneos._online(true); MCTorneos._nuevo() }, 500), salir: page => page.evaluate(() => { MCTorneos._online(false); MCTorneos.cerrar() }) },
  { nombre: 'torneo-zona', necesita: 'nada', pasos: zona('partidos', true), salir: salirZona },
  { nombre: 'torneo-zona-tabla', necesita: 'nada', pasos: zona('tabla', true), salir: salirZona },
  { nombre: 'torneo-zona-ajustes', necesita: 'nada', pasos: zona('ajustes', false), salir: salirZona },
  { nombre: 'federacion-principal', necesita: 'nada', pasos: fed(() => MCFedUI.ir('main')), salir: salirFed },
  { nombre: 'federacion-piramide', necesita: 'nada', pasos: fed(() => { MCFedUI.tab('ligas', 'pir'); MCFedUI.ir('ligas') }), salir: salirFed },
  { nombre: 'federacion-division-formato', necesita: 'nada', pasos: fed(() => { MCFedUI.div(MCFed.actual().divs[0].id); MCFedUI.tab('div', 'fmt') }), salir: salirFed },
  { nombre: 'federacion-seleccion', necesita: 'nada', pasos: fed(() => { MCFedUI.tab('sel', 'conv'); MCFedUI.ir('sel') }), salir: salirFed },
  { nombre: 'federacion-presentacion', necesita: 'nada', sinBarras: true, pasos: fed(() => MCFedUI.abrir()), salir: salirFed },
  { nombre: 'federacion-asistente', necesita: 'nada', sinBarras: true, pasos: fed(() => { MCFedUI.abrir('asis'); MCFedUI.buscar('ar'); MCFedUI._V.f.pais = 'Argentina'; MCFedUI.paso(2) }), salir: salirFed },
  { nombre: 'federacion-alineacion', necesita: 'nada', pasos: fed(() => { MCFedUI.tab('sel', 'once'); MCFedUI.ir('sel') }), salir: salirFed },
  { nombre: 'federacion-ligas-copas', necesita: 'nada', pasos: fed(() => { MCFedUI.tab('ligas', 'copas'); MCFedUI.ir('ligas') }), salir: salirFed },
  { nombre: 'federacion-division-tabla', necesita: 'nada', pasos: fed(() => { MCFedUI.div(MCFed.actual().divs[0].id); MCFedUI.tab('div', 'tabla') }), salir: salirFed },
  { nombre: 'federacion-division-economia', necesita: 'nada', pasos: fed(() => { MCFedUI.div(MCFed.actual().divs[0].id); MCFedUI.tab('div', 'eco') }), salir: salirFed },
  { nombre: 'federacion-copa', necesita: 'nada', pasos: fed(() => { MCFedUI._V.copa = MCFed.actual().copas[0].id; MCFedUI.ir('copa') }), salir: salirFed },
  { nombre: 'federacion-nuevo-club', necesita: 'nada', sinBarras: true, pasos: fed(() => MCFedUI.ir('nuevoClub')), salir: salirFed },
  { nombre: 'federacion-ranking', necesita: 'nada', sinReglas: { pestanasArriba: 'vista que se abre desde el inicio de la federación: no es una de las 5 secciones (igual que en la 13.0)', barraDeAbajo: 'ídem' }, pasos: fed(() => MCFedUI.ir('rank')), salir: salirFed },
  { nombre: 'federacion-presupuesto', necesita: 'nada', sinReglas: { pestanasArriba: 'vista que se abre desde el inicio de la federación: no es una de las 5 secciones (igual que en la 13.0)', barraDeAbajo: 'ídem' }, pasos: fed(() => MCFedUI.ir('presu')), salir: salirFed },
  { nombre: 'federacion-historial', necesita: 'nada', pasos: fed(() => MCFedUI.ir('hist')), salir: salirFed },
  /* ---- con la carrera de ejemplo ---- */
  { nombre: 'plantel-lista', necesita: 'carrera', pasos: ev(() => { go('squad'); MC12.sqView('list') }), salir: page => page.evaluate(() => MC12.sqView('xi')) },
  { nombre: 'ficha-jugador', necesita: 'carrera', pasos: ev(() => { go('squad'); MC12.openPlayer12(3) }, 450), salir: page => page.evaluate(() => { try { closeModal() } catch (e) { } go('squad') }) },
  { nombre: 'entrenamiento', necesita: 'carrera', pasos: ev(() => go('training')) },
  { nombre: 'entrenamiento-recuperar', necesita: 'carrera', pasos: ev(() => { go('training'); MCEntreno._tab('rec') }), salir: page => page.evaluate(() => MCEntreno._tab('ent')) },
  { nombre: 'ficha-atributos', necesita: 'carrera', pasos: ev(() => { go('squad'); MC12.openPlayer12(3); MC12.fiTab('atr') }, 450), salir: page => page.evaluate(() => { MC12.fiTab('res'); go('squad') }) },
  { nombre: 'ficha-otro-club', necesita: 'carrera', sinBarras: true, sinReglas: { subPestanas: 'es una ventana con velo: tapa las barras y las sub-pestañas' }, pasos: ev(() => { go('market'); mcFichaJugador(mcDB().list.find(o => o.club !== career.club && o.rating > 80 && o.pos !== 'POR')) }, 450), salir: page => page.evaluate(() => { try { closeModal() } catch (e) { } }) },
  { nombre: 'academia-ceder', necesita: 'carrera', pasos: ev(() => { go('dashboard'); MCCantera.abrir(); MCCantera.elegir(career.players[20].id, 'p') }, 450), salir: page => page.evaluate(() => { MCCantera.noCeder(); MCCantera.cerrar() }) },
  { nombre: 'academia', necesita: 'carrera', pasos: ev(() => { go('dashboard'); MCCantera.abrir(); MCCantera.tab('juv') }, 450), salir: page => page.evaluate(() => MCCantera.cerrar()) },
  { nombre: 'estadisticas', necesita: 'carrera', pasos: ev(() => { go('league'); MC12.lg('scorers') }) },
  { nombre: 'resultados', necesita: 'carrera', pasos: ev(() => { go('league'); MC12.lg('results') }) },
  { nombre: 'calendario', necesita: 'carrera', pasos: ev(() => { go('league'); MC12.lg('calendar') }), salir: page => page.evaluate(() => MC12.lg('table')) },
  /* la pestaña de Mundo queda donde la dejó lo anterior (tocar un club en la Tabla lleva a «Clubes»): se entra por la primera */
  { nombre: 'mundo', necesita: 'carrera', pasos: ev(() => mc10World('comps'), 500) },
  { nombre: 'selecciones', necesita: 'carrera', pasos: ev(() => { go('league'); MCInter.abrir('comp') }, 500), salir: page => page.evaluate(() => MCInter.cerrar()) },
  { nombre: 'selecciones-competicion', necesita: 'carrera', pasos: ev(() => { go('league'); MCInter.abrir('comp'); MCInter.ver(MCInter.estado().comps[0].id) }, 500), salir: page => page.evaluate(() => { MCInter.ver(null); MCInter.cerrar() }) },
  { nombre: 'otras-ligas', necesita: 'carrera', pasos: ev(() => { go('league'); MCOtras.abrir() }, 500), salir: page => page.evaluate(() => MCOtras.cerrar()) },
  { nombre: 'otras-ligas-copa', necesita: 'carrera', pasos: ev(() => { go('league'); MCOtras.ver('C:' + mcWorld().comps.list.find(c => c.kind === 'cont').id) }, 500), salir: page => page.evaluate(() => MCOtras.cerrar()) },
  { nombre: 'mundo-clubes', necesita: 'carrera', pasos: ev(() => mc10World('clubs'), 500), salir: page => page.evaluate(() => mc10World('comps')) },
  { nombre: 'calendario-rival', necesita: 'carrera', sinBarras: true, sinReglas: { subPestanas: 'es una ventana con velo: tapa las barras y las sub-pestañas' }, pasos: ev(() => { go('league'); MC12.lg('calendar'); const E = MC12.calEvents(); MCCal.rival(E.findIndex(e => !e.played) + 2) }, 450), salir: page => page.evaluate(() => { MCCal.cerrar(); MC12.lg('table') }) },
  /* (la pantalla de negociaciones con un fichaje abierto es la objetivo «negociacion»: acá va otra de sus pestañas) */
  { nombre: 'negociaciones-renovaciones', necesita: 'carrera', pasos: ev(() => { go('negos'); MC12.negoTab('renov') }), salir: page => page.evaluate(() => { try { MC12.negoTab('fichajes') } catch (e) { } }) },
  { nombre: 'negociaciones-cedidos', necesita: 'carrera', pasos: ev(() => { go('negos'); MC12.negoTab('cedidos') }), salir: page => page.evaluate(() => { try { MC12.negoTab('fichajes') } catch (e) { } }) },
  { nombre: 'negociaciones-seguimiento', necesita: 'carrera', pasos: ev(() => { go('negos'); MC12.negoTab('seg') }), salir: page => page.evaluate(() => { try { MC12.negoTab('fichajes') } catch (e) { } }) },
  { nombre: 'fichajes-deseos', necesita: 'carrera', pasos: ev(() => { go('market'); MC12.k2Tab('wish') }), salir: page => page.evaluate(() => MC12.k2Tab('buy')) },
  { nombre: 'fichajes-ventas', necesita: 'carrera', pasos: ev(() => { go('market'); MC12.k2Tab('sell') }), salir: page => page.evaluate(() => MC12.k2Tab('buy')) },
  { nombre: 'fichajes-ofertas', necesita: 'carrera', pasos: ev(() => { go('market'); MC12.k2Tab('deals') }), salir: page => page.evaluate(() => MC12.k2Tab('buy')) },
  { nombre: 'fichajes-historial', necesita: 'carrera', pasos: ev(() => { go('market'); MC12.k2Tab('hist') }), salir: page => page.evaluate(() => MC12.k2Tab('buy')) },
  /* oficina: el menú del club y sus capas, la hoja de una noticia y los compromisos */
  { nombre: 'club-menu', necesita: 'carrera', pasos: ev(() => { go('dashboard'); MCClub.menu() }), salir: page => page.evaluate(() => MCClub.cerrarMenu()) },
  { nombre: 'club-directiva', necesita: 'carrera', pasos: ev(() => { go('dashboard'); MCClub.directiva() }), salir: page => page.evaluate(() => MCClub.cerrar()) },
  { nombre: 'club-finanzas', necesita: 'carrera', pasos: ev(() => { go('dashboard'); MCClub.finanzas() }), salir: page => page.evaluate(() => MCClub.cerrar()) },
  { nombre: 'mis-titulos', necesita: 'carrera', pasos: ev(() => { go('dashboard'); MCTitulos.abrir() }), salir: page => page.evaluate(() => MCTitulos.cerrar()) },
  { nombre: 'temporadas', necesita: 'carrera', pasos: ev(() => { go('dashboard'); MCTemporadas.abrir() }), salir: page => page.evaluate(() => MCTemporadas.cerrar()) },
  { nombre: 'noticia-hoja', necesita: 'carrera', sinBarras: true, sinReglas: { subPestanas: 'es una ventana con velo: tapa las barras y las sub-pestañas' }, pasos: ev(() => { go('news'); const v = MCNoticias.todas()[0]; if (v) MCNoticias.ver(v.id) }), salir: page => page.evaluate(() => MCNoticias.cerrarVer()) },
  { nombre: 'compromisos', necesita: 'carrera', sinBarras: true, sinReglas: { subPestanas: 'es una ventana con velo: tapa las barras y las sub-pestañas' }, pasos: ev(() => { go('board'); FX.compromisos() }), salir: page => page.evaluate(() => { try { closeModal() } catch (e) { } }) },
  /* sistema */
  { nombre: 'ajustes-carrera', necesita: 'carrera', pasos: ev(() => go('more')) },
  { nombre: 'cargar-partida', necesita: 'carrera', sinBarras: true, pasos: ev(() => go('saves')), salir: page => page.evaluate(() => go('dashboard')) },
  { nombre: 'copia-seguridad', necesita: 'carrera', pasos: ev(() => go('backup'), 500), salir: page => page.evaluate(() => go('dashboard')) },
  { nombre: 'editor-jugadores', necesita: 'carrera', pasos: ev(() => go('players'), 600), salir: page => page.evaluate(() => go('dashboard')) },
  { nombre: 'pack-imagenes', necesita: 'carrera', pasos: ev(() => { go('dashboard'); MCPack.abrir() }, 450), salir: page => page.evaluate(() => MCPack.cerrar()) },
  { nombre: 'tienda-gemas', necesita: 'carrera', pasos: ev(() => { go('dashboard'); MCGemas.abrir('tienda') }, 450), salir: page => page.evaluate(() => MCGemas.cerrar()) },
  /* ---- momentos (no hacen falta partidos) ---- */
  { nombre: 'sorteo', necesita: 'carrera', sinBarras: true, sinReglas: { subPestanas: 'es una ventana' }, pasos: ev(() => { go('dashboard'); MCSorteoVer.mostrar() }, 700), salir: page => page.evaluate(() => { try { MCSorteoVer.cerrar() } catch (e) { } }) },
  { nombre: 'campeon', necesita: 'carrera', sinBarras: true, sinReglas: { subPestanas: 'es una pantalla de festejo' }, fondo: 'victoria', pasos: ev(() => { go('dashboard'); MCCeleb.celebrar({ comp: 'Liga Profesional Argentina', s: career.season, club: career.club, r: { pj: 27, w: 19, d: 5, l: 3, gf: 52, gc: 21, gol: ['Miguel Borja', 14], fig: ['Claudio Echeverri', 17] } }) }, 700), salir: page => page.evaluate(() => { try { MCCeleb.cerrar() } catch (e) { } }) },
  { nombre: 'cierre-temporada', necesita: 'carrera', sinBarras: true, sinReglas: { subPestanas: 'es una ventana' }, pasos: ev(() => { go('dashboard'); mcSeasonEndModal() }, 600), salir: page => page.evaluate(() => { try { closeModal() } catch (e) { } }) },
  /* ---- partido en vivo (van al final: juegan un partido de la carrera) ---- */
  { nombre: 'partido-vivo', necesita: 'carrera', sinBarras: true, sinReglas: { subPestanas: 'el partido tiene sus propias pestañas' }, pasos: enVivo(), salir: salirVivo },
  { nombre: 'partido-tacticas', necesita: 'carrera', sinBarras: true, sinReglas: { subPestanas: 'es una ventana' }, pasos: enVivo(() => MCPartidoPanel.abrir()), salir: salirVivo },
  { nombre: 'partido-cambios', necesita: 'carrera', sinBarras: true, sinReglas: { subPestanas: 'es una ventana' }, pasos: enVivo(() => openMatchSubs()), salir: salirVivo },
  { nombre: 'conferencia', necesita: 'carrera', sinBarras: true, sinReglas: { subPestanas: 'es una pantalla aparte' },
    async pasos(page, ctx) { await enVivo()(page, ctx); await page.evaluate(() => { try { if (!match.done) mcSimEnd() } catch (e) { } }); await ctx.esperar(1500); await page.evaluate(() => { window.MC_PRENSA_OFF = 0; MCPrensa.abrir('post', match) }); await ctx.esperar(500) },
    async salir(page, ctx) { await page.evaluate(() => { try { MCPrensa.saltear() } catch (e) { } window.MC_PRENSA_OFF = 1 }); await salirVivo(page, ctx) } }
];
