/* El resto de la app: pantallas sin objetivo propio. Solo se capturan (h y v) y pasan las reglas generales.
   Cada una: { nombre, necesita: 'nada' | 'carrera', pasos, salir? }. Se arman con los mismos componentes de la guía
   (cabecera de sección con su foto, paneles, sub-pestañas, tablas, listas, filas de opciones, cartas y botones). */
import { federacionDeEjemplo } from './_ayudas.mjs';
const ev = (fn, espera = 350) => async (page, ctx) => { await page.evaluate(fn); await ctx.esperar(espera) };
const fed = fn => async (page, ctx) => { await federacionDeEjemplo(page); await page.evaluate(() => { go('home'); MCFedUI.abrir(); MCFedUI._V.ed = {} }); await page.evaluate(fn); await page.evaluate(() => { const el = document.getElementById('mcFed'); if (el) el.scrollTop = 0 }); await ctx.esperar(350) };
const salirFed = page => page.evaluate(() => { try { MCFedUI.cerrar() } catch (e) { } });
export default [
  /* ---- sin carrera ---- */
  { nombre: 'inicio-sin-partida', necesita: 'nada', pasos: ev(() => { go('home'); MCInicio.tab('inicio') }) },
  { nombre: 'personalizar', necesita: 'nada', pasos: ev(() => { go('home'); MCInicio.tab('personalizar') }), salir: page => page.evaluate(() => MCInicio.tab('inicio')) },
  { nombre: 'ajustes', necesita: 'nada', pasos: ev(() => { go('home'); MCCuenta.abrir('ajustes') }), salir: page => page.evaluate(() => MCCuenta.cerrar()) },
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
  { nombre: 'torneo-asistente', necesita: 'nada', pasos: ev(() => { go('home'); MCTorneos.abrir(); MCTorneos._nuevo() }, 500), salir: page => page.evaluate(() => MCTorneos.cerrar()) },
  { nombre: 'federacion-principal', necesita: 'nada', pasos: fed(() => MCFedUI.ir('main')), salir: salirFed },
  { nombre: 'federacion-piramide', necesita: 'nada', pasos: fed(() => { MCFedUI.tab('ligas', 'pir'); MCFedUI.ir('ligas') }), salir: salirFed },
  { nombre: 'federacion-division-formato', necesita: 'nada', pasos: fed(() => { MCFedUI.div(MCFed.actual().divs[0].id); MCFedUI.tab('div', 'fmt') }), salir: salirFed },
  { nombre: 'federacion-seleccion', necesita: 'nada', pasos: fed(() => { MCFedUI.tab('sel', 'conv'); MCFedUI.ir('sel') }), salir: salirFed },
  /* ---- con la carrera de ejemplo ---- */
  { nombre: 'plantel-lista', necesita: 'carrera', pasos: ev(() => { go('squad'); MC12.sqView('list') }), salir: page => page.evaluate(() => MC12.sqView('xi')) },
  { nombre: 'ficha-jugador', necesita: 'carrera', pasos: ev(() => { go('squad'); MC12.openPlayer12(3) }, 450), salir: page => page.evaluate(() => { try { closeModal() } catch (e) { } go('squad') }) },
  { nombre: 'entrenamiento', necesita: 'carrera', pasos: ev(() => go('training')) },
  { nombre: 'academia', necesita: 'carrera', pasos: ev(() => { go('dashboard'); MCCantera.abrir(); MCCantera.tab('juv') }, 450), salir: page => page.evaluate(() => MCCantera.cerrar()) },
  { nombre: 'estadisticas', necesita: 'carrera', pasos: ev(() => { go('league'); MC12.lg('scorers') }) },
  { nombre: 'resultados', necesita: 'carrera', pasos: ev(() => { go('league'); MC12.lg('results') }) },
  { nombre: 'calendario', necesita: 'carrera', pasos: ev(() => { go('league'); MC12.lg('calendar') }), salir: page => page.evaluate(() => MC12.lg('table')) },
  { nombre: 'mundo', necesita: 'carrera', pasos: ev(() => go('world'), 500) },
  { nombre: 'selecciones', necesita: 'carrera', pasos: ev(() => { go('league'); MCInter.abrir('comp') }, 500), salir: page => page.evaluate(() => MCInter.cerrar()) },
  /* (la pantalla de negociaciones con un fichaje abierto es la objetivo «negociacion»: acá va otra de sus pestañas) */
  { nombre: 'negociaciones-renovaciones', necesita: 'carrera', pasos: ev(() => { go('negos'); MC12.negoTab('renov') }), salir: page => page.evaluate(() => { try { MC12.negoTab('fichajes') } catch (e) { } }) },
  { nombre: 'ajustes-carrera', necesita: 'carrera', pasos: ev(() => go('more')) },
  { nombre: 'cargar-partida', necesita: 'carrera', pasos: ev(() => go('saves')), salir: page => page.evaluate(() => go('dashboard')) },
  { nombre: 'tienda-gemas', necesita: 'carrera', pasos: ev(() => { go('dashboard'); MCGemas.abrir('tienda') }, 450), salir: page => page.evaluate(() => MCGemas.cerrar()) }
];
