# Rediseño «Estadio de noche» · tablero del orquestador

Rama `claude/diseno-movimiento-13-dlzabt` · commits WIP con `[skip ci]` · nada en `main` · sin PR.
Ultracode quedó APAGADO (aviso del sistema, 9-dic ~15:00 UTC): no usar la herramienta Workflow; se sigue con agentes
individuales (Agent, general-purpose, en segundo plano, de a 2) y la revisión visual la hace el orquestador.
Límite de uso de 5 horas: ~700-900 k tokens de subagentes por ventana. Hay un aviso programado (send_later) para retomar solo.
**9-dic 15:50 UTC: se agotó el límite SEMANAL del modelo Fable** (volvió el 13-dic 02:00 UTC; el trabajo estuvo parado 3,5 días).
Desde el 13-dic los agentes de pantalla corren con `model: 'opus'` (otro cupo, mucho más barato); el orquestador (Fable) hace
pocas llamadas: al terminar cada agente → commit WIP + lanzar el siguiente; la revisión visual se hace por tandas.

## Fases
1. [x] Base: color, armazón, arnés `tests/noche.mjs`, módulo de movimiento (commit 0982e6a).
2. [x] 19 pantallas objetivo — TODAS hechas y revisadas por el orquestador (13-dic). Arnés completo
   `node tests/noche.mjs URL --sin-resto` → «19 pantallas · h, v, 664, 550, acostado · 38 comparaciones · NOCHE · OK» (commit b3c4e88
   y otra vez después de la carga diferida del JS de la carrera).
   central · plantel · tacticas · previa · alineaciones · menu · final · inicio · jugar · fichajes · negociacion · temporada · copas ·
   finanzas · noticias · nuevacarrera · torneos · cuenta · federacion.
3. [ ] Resto de la app a los mismos componentes (inventario: `tests/noche/resto.mjs`, 22 pantallas; GUIA «pantallas sin objetivo propio» + tabla de cabeceras)
4. [ ] Movimiento fino con las skills (emil-design-eng, animate, choreograph, mobile-native) + `review-animations` → tabla al informe
5. [ ] Carga: `tests/carga-movil.mjs` ≤ 5350 KB SIN subir el límite. Medido con herramientas/peso.mjs:
   13-dic antes: 5552,8 KB · **con el JS de la carrera diferido (hecho, 5a): 5450,9 KB** (+101 sobre el límite).
   a. [x] `js/fifa/{central,plantel,partido,fichajes,oficina,temporada,nuevacarrera}.js` fuera del arranque: `FX.js()` los pide al primer
      `go(id≠home)` y, si no, en reposo detrás de las hojas de área (cssReposo). Mientras faltan: `html.en-js-falta` oculta `.page.active`
      (tope 4 s). Al llegar: `despues(activa())` + `revisar()`. `FX.proximo` pasó a la base (lo usan inicio y noticias en el arranque).
   b. [ ] CSS de capas a demanda («oculto hasta que llega la hoja» + precarga en reposo): css/torneo-zona.css (38,3), css/cuenta.css (21,8),
      css/torneos.css (16,5) ≈ −76 KB.
   c. [ ] PODA de CSS heredado de contenedores que el rediseño deja SIEMPRE ocultos (hacerlo DESPUÉS de la fase 3): css/mc12-diseno.css
      reparte así (KB): #m12Q 19,4 · #m12L 18,3 · #m12N 15,7 · #m12K 13,0 · #m12M 12,8 (NO siempre oculto) · #m12H 12,2 · #m12Club 8,6 ·
      #m12K2 7,4 · #m12NC 5,9 · #m12T 5,9; bloque «HEREDADO 13.0» de css/fifa.css (~28); css/fifa.css:554-555 y css/etapa-b.css:308-309 (.cbg);
      css/etapa-b.css:238; css/etapa-d.css 35-50 y 55 (.ndPortal…). Script selector→contenedor oculto; capturas antes/después + suite.
   d. [ ] si todavía falta: momentos y papelitos del movimiento (5 KB) perezosos.
   NO: diferir assets/jugadores/fotos.js (81,6 KB): hace Object.assign(window.MC_FOTOS, …) y pisaría las fotos del pack si llega tarde.
6. [ ] Pruebas de diseño viejas a actualizar: tests/rediseno.mjs parte D (inicio 390/430), tests/etapa-b.mjs «mosaicos… dibujo»,
   tests/logo.mjs :162 (fondo rgb(5,8,7)) y «nombre calcado» en celular, tests/escritorio.mjs:87 (inicio a 1920). Las de comportamiento NO.
7. [ ] Verificación final adversaria (funciones perdidas, datos inventados, lógica intacta: `git diff b56a6de --stat` solo dibujo), suite completa local.
8. [ ] INFORME (bloques afuera con su búsqueda, decisiones, tabla review-animations), borrar `.trabajo/`, sw.js CORE al día,
   push SIN `[skip ci]`, CI en verde, capturas en `capturas-ci`, link.

## Decisiones y cosas para el informe (se van sumando)
- Central · AVANZAR: solo el partido es dato real; los otros días muestran el plan fijo que ya dibujaba la 13.0 (ícono + nombre).
- Central · vertical: sin «Para seguir de cerca» ni red de fichajes (GUIA §2).
- Central · afuera: contador «negociaciones abiertas»; posición detallada (solo POR/DEF/MED/DEL).
- Chip de caja «$21M» (armazón, como la 13.0) vs mcMoney «€21 M» en el resto: formato del juego, no se tocó.
- Plantel · afuera: «C» de capitán, atributo Regate, «Últimos 5 partidos» (la nota por partido no se guarda).
- Plantel · enlace «RESERVAS (n) ›» en la cabecera de suplentes (función que existía).
- Fotos de jugadores: la guía pide foto del pack o las fotos de la guía; las 752 fotos de assets/jugadores (MC_FOTOS) que la 12.x
  muestra en la lista NO se usan en cartas / ficha nuevas. Es una línea en FX.cara si el dueño las quiere. → preguntar en el informe.
- «+» amarillo del chip de caja: no va (sin acción).
- Modo claro: se conserva funcionando (sin objetivo).

## Pedidos a la base pendientes (de las notas de las áreas)
- plantel: `MCMov.hoja` deja `transition` en línea al soltar (resuelto en su hoja con !important) → revisar en la fase de movimiento.
- arnés: `resto-plantel-lista [h]` falla panelesRectos (#m12Q div.kv 6.7px) → fase 3.
- movimiento: `tests/movimiento.mjs` «celular · nueva carrera … animaciones finitas: color@en-day» (central) → fase de movimiento.
- central: FX.diaLargo ya no lo usa nadie (limpiar cabecera de fifa.js).

## Cómo se lanza cada pantalla (para retomar después de una compactación del contexto)
Agent · subagent_type general-purpose · model opus · en segundo plano. Prompt (plantilla):
«Sos parte de un rediseño visual grande de un juego web (MODO CARRERA…). Tu encargo completo está en
/tmp/claude-0/s/798034065334/scratchpad/encargos/<área>-<tanda>.md; leelo entero y seguilo al pie de la letra. [Te manda a leer BRIEF.md
(secciones 2, 6 y 7), GUIA.md y MOVIMIENTO.md.] Referencias terminadas: central y plantel (js/fifa, css/en, tests/noche). Datos prácticos:
repo, servidor :8080 y cómo levantarlo, nada de git que cambie el árbol, notas en scratchpad/notas/<área>.md al día, la coincidencia se
juzga mirando comparaciones h y v. Informe final en texto: RESUMEN · ARCHIVOS · VERIFICADO · DIFERENCIAS QUE QUEDAN · BLOQUES QUE QUEDARON
AFUERA (con búsqueda archivo:línea) · PENDIENTES · PEDIDOS.» + lo particular del área (si la otra tanda del área ya está hecha: no romperla).
Cola (de a 3 en paralelo; dentro de un área, en orden): partido:final (después de partido:previa…) · fichajes:fichajes → fichajes:negociacion ·
temporada:temporada → temporada:copas · oficina:finanzas · noticias · nuevacarrera · torneos · cuenta · federacion.
Al terminar cada agente: commit WIP `[skip ci]` + push, lanzar el siguiente de la cola, y anotar acá. La revisión visual (Read de
tests/out/noche/comparar-<pantalla>-h|v.jpg tras `node tests/noche.mjs URL --solo=<p> --tam=h,v --sin-resto`) se hace por tandas;
los arreglos se piden al mismo agente con SendMessage (conserva su contexto).

- Previa · afuera: la hora del partido («· 21:00»): el juego no tiene hora. Nombre del estadio: solo existe en divisiones de ascenso
  (`MC_DIVR`); en primera va «Estadio de <local>» (forma que ya usa torneo-zona.js:377).
- Alineaciones v · Comparación: MEDIA de `match.grlO/grlR`; ataque / mediocampo / defensa de `MCMotor.fuerzas` (función existente,
  sobre copias); clima / césped / árbitro / química de `match.v2` (motor-v2.js:42-52). Todo dato real.
- Menú: se re-estiliza el DOM de js/partido2d/ver-partido.js (lo tocan 5 pruebas); textos y 8 casillas reales → la ventana sale más alta.
- Previa: mientras se ve, `#m12M` queda oculto; ¡A JUGAR! abre el menú encima; Cancelar vuelve a la previa.
- Pedido a la base (partido): en acostado la base no escala `#sheet`; el partido lo resolvió para su menú y sus hojas
  (`.sheet.en-hoja:has(>.vp,>.en-hj)`). Ver en la fase 3 si se generaliza.
- OJO: `node tests/v3juego.mjs` reescribe tests/out/v3-juego-partido.png y tests/out/v3juego.json (están en git): restaurarlos antes de cada commit.

- Tácticas · afuera: «Con balón / Sin balón» (la táctica es solo formation, style, mentality, width, depth, pressing, rhythm),
  «C» de capitán, botón «Restablecer» (no hay función; en su lugar «Alinear mejor once», que ya estaba). Mentalidad con los 5 niveles
  reales (la maqueta trae 3). «Guardar táctica» = xApply(). «Instrucciones por jugador» de la 12.x no va (se llega por la ficha del plantel).
- Pedido a la base (tácticas): FX.revisar() solo llama a FXP.plantel (plantel.js pinta las dos; dejarlo así o llamar también a FXP.tacticas).

- Inicio/Jugar · para el informe: enlace chico «Cargar partida» (único camino a go('saves') con carrera); sin hora del partido;
  «Racha» = 5 puntos de forma (no se cuenta la racha «▲ 3»); Online sin «amigos conectados» (no hay presencia: va «N amigos · N competencias»
  solo con sesión); subtítulo de cada liga = su nombre real; ligas en el orden del juego; en vertical 9 ligas (rediseno A exige ≥7 .lc);
  la barra de arriba conserva el botón del escudo (lo exigen las pruebas) además de los de la maqueta.
- Barra de abajo en vertical: rgba .94 igual que la maqueta (maqueta.css:183); lo que pasa por detrás se trasluce 6 %: es el diseño.
- Carga en reposo: la base ya adelanta las hojas de área 5 s después de verse (cssReposo, fifa.js:251). Las fotos del inicio debajo del
  pliegue: al primer gesto / IntersectionObserver (sin temporizador). Contarlo tal cual en el informe.
- A los agentes nuevos: pedirles que anoten qué contenedores heredados quedan SIEMPRE ocultos (para la poda de CSS de la fase 5).

- Final · afuera: panel «LO QUE CAMBIÓ» (tabla antes/después, moral, confianza, caja): finishMatch (js/core/07-mc7-match.js:275-310) cambia
  board / budget / moral / tabla sin guardar los valores previos. Fila PASES: el partido no guarda pases (conexion-v3.js:141-145) → va CÓRNERS.
  Figura «4 tiros · 31 pases»: no hay tiros ni pases por jugador (m.pst: goles, asistencias, atajadas, tarjetas, minutos) → goles/asistencias/atajadas.
  En h quedan 2 paneles centrados; en v la pestaña Resumen queda con la figura sola (espacio vacío debajo).
- Final · decisiones: «Ver resumen» abre la página de partido 13.0 completa con una barra para volver (no se pierde ningún control);
  el botón dice siempre «Continuar» (= mcMainAction(); la 13.0 decía «JUGAR SIGUIENTE FECHA» / «VER FINAL DE TEMPORADA» / «Volver»);
  el final espera a que la vista 2D termine; en partidos sueltos (torneo, online) también aparece, debajo de #mcPartBarra.
- Final · pendiente de mirar: el toast «Logro desbloqueado» y la conferencia de prensa (js/etapa-d/prensa.js) pueden tapar el final un momento (fase 3/4).
- Inicio · modo elegido en vertical: pedido al agente que el mosaico elegido siga CUADRADO con los 2 botones apilados (sin hueco en la 2x2);
  y le delegué actualizar las pruebas viejas del inicio (rediseno D, etapa-b mosaicos, escritorio:87) con criterios escritos. REVISAR su diff.

- Fichajes · afuera: «El mercado cierra en 6 días» (no hay ventana de pases: grep transferWindow / «mercado cierra» / windowOpen / mktOpen sin resultados) → va el conteo real.
  «SALARIOS LIBRES» → «MARGEN SALARIAL» (c.wageBudget || max(5, caja×0,18), js/mercado/negociacion.js:46). La lista trae 30 filas y «Mostrar más».
  En v no va la estrella (la objetivo no la tiene; se sigue desde la negociación). Buscador en v con letra de 16 px (para que iOS no haga zoom).
  Ofertas / Ventas / Historial siguen en #m12K2 (resto de la app, fase 3). Fotos: solo FX.figura.
- Finanzas · afuera: balance del MES por rubro (el juego solo anota ingresos y gastos por temporada: career.ebFin.t[season], js/etapa-b/etapa-b.js:81-87)
  → va «Balance de la temporada» (Ingresos, Gastos, Resultado). Objetivos «Cumplido» / juveniles / rondas de copa: MCClub.objetivos (etapa-b.js:113-121)
  solo da liga, sueldos y caja con En camino / Ajustado / En riesgo / Sin empezar. Sub-pestaña «Infraestructura»: no existe en el juego.
  Decisiones: botón «Entreno» dentro del mosaico Academia (upgrade('training') solo existe ahí); «Compromisos ›» y «Contratos ›» como enlaces de cabecera.
- Temporada · afuera: hora del próximo partido; sub-pestaña «RESUMEN» (no existe). Decisiones: enlaces TEMPORADAS / OTRAS LIGAS / INTERNACIONAL
  en la fila de la leyenda (estaban en la cabecera de #m12L; las dos primeras no tienen otro camino); la tabla (20-30 clubes) se desliza dentro del
  panel en h con la cabecera fija y arranca con el equipo a la vista; colores de zona: copa principal verde, segunda azul, tercera azul 50 %,
  ascenso verde (50 % si además hay copas), descenso rojo; textos de leyenda del juego.
- Moneda: el chip de caja de arriba dice «$20M» (texto del encabezado heredado, igual que la 13.0) y el resto usa mcMoney «€20 M». No se tocó (formato del juego);
  avisar en el informe.
- Barra de abajo del celular: se corrigió la separación ícono-rótulo (el texto del botón era un ítem flex más: +5 px). Translúcida .94 como la maqueta:
  3 agentes marcaron que el contenido se trasluce; es el valor de maqueta.css:183. Ofrecer opaca en el informe.
- Repintado por área: fichajes (#market) y temporada (#league) usan MutationObserver propio; oficina envuelve renderBoard. FX.revisar() sigue llamando solo a FXP.plantel.
- movimiento.mjs: falla «después de simular … en-p en-fst / club-badge» (final del partido) → fase 4.
- css/en/plantel.css:7 `.en-sel` acotado a :is(.en-s-plantel,.en-s-tacticas) (se colaba en fichajes).

- Noticias · para el informe: los contadores (comentarios, compartidos, me gusta) y «hace N h» son los que ya mostraba la 13.0, derivados del id
  (num() y hace(), js/etapa-d/noticias.js:~181): no son datos reales ni lógica nueva. El juego no genera noticias de sanción (la foto `sancion`
  no aparece). Chevron «Siguiente» en la cabecera del posteo (sin él no se llega a las notas 5+ en h). La hoja de la noticia (.ndHoja) queda 13.0 → fase 3.
  Poda posible en css/etapa-d.css (arranque): .ndPortal, .ndMast, .ndLead, .ndGrid, .ndCard, .ndVacio (líneas 35-50 y 55) ya no se usan.
- Inicio · modo elegido en vertical: cuadrado en su lugar, recuadro amarillo, botones «Nueva» / «Cargar» lado a lado (apilados, rediseno:52 —comportamiento—
  tocaba «Nueva partida» al tocar el centro del mosaico). Pruebas viejas del inicio ya actualizadas (rediseno D, etapa-b 1, escritorio:57 y :87) y revisadas.
- Fotos: en el celular todas las pantallas hechas piden solo variantes -m (auditoría herramientas/fotos-cel.mjs). Corregido: césped del plantel
  (cesped-v-m, 83 KB en vez de 410) y los dos mosaicos chicos de Finanzas (-m). En compu: cabeceras y cancha a tamaño completo, mosaicos -m.
- FASE 3 lista para lanzar: encargo común en encargos/resto.md. Áreas: plantel (plantel-lista, ficha-jugador, entrenamiento, academia) ·
  temporada (estadisticas, resultados, calendario, mundo, selecciones) · fichajes (negociaciones-renovaciones, deseos/ventas/ofertas/historial) ·
  oficina (ajustes-carrera, respaldo; hoja de la noticia) · inicio (inicio-sin-partida, personalizar, cargar-partida) · cuenta (ajustes, tienda-gemas, login) ·
  online (ligas-online) · torneos (asistente, torneo en curso) · federacion (4) · partido (en vivo, entretiempo, sorteo, prensa, celebraciones, logros).
- tests/logo.mjs «nombre calcado» en celular: actualizar cuando terminen torneos / cuenta / federación (param conNombre en pantalla()).

## Sesión del 13-dic (tarde) · lo que cambió en la base (para agentes nuevos y para el informe)
- **Barra de arriba del inicio en las pantallas sin barras** (`#enTopI`, js/fifa/fifa.js `topInicio()`; usa `MCInicio.barra({esc:false, volver:true})`,
  clase `body.en-topi`): nueva carrera, cargar partida, personalizar, ajustes sin carrera, etc. En el celular trae la flecha de volver
  (32 px) y no trae el engranaje; `#enVolver` y los botones del pie que no son «Volver» se ocultan. La maqueta la llama `topInicio`.
- **Logo de la barra de arriba** (inicio, `#enTopI`, encabezado de la carrera): candado horizontal blanco de la maqueta (símbolo 20 px, raya,
  título 9,9 px y subtítulo 3,3 px; en vertical solo el símbolo de 30 px). Antes la C era amarilla → tests/logo.mjs exige AMARILLO: actualizar (fase 6).
- **Sub-pestañas**: la activa queda a 70 px del borde cuando la fila desborda (regla de diseno/movimiento.js:143), solo al cambiar de pestaña.
  Lo mismo en js/federacion/federacion.js:220.
- **Sin desliz suave con el movimiento apagado**: `html:not(.mc-mov){scroll-behavior:auto!important}` (css/movimiento.css); el heredado
  css/mc12-diseno.css:19 lo ponía siempre.
- **Arnés**: `quieto()` espera a que las fotos de fondo de assets/ui estén decodificadas; `medir()` desliza con `behavior:'instant'`.
- Nueva carrera · afuera: «Objetivo» del club (objetivos(c) necesita la carrera creada, js/etapa-b/etapa-b.js:112-118), estrellas de dificultad
  por club (solo existe la dificultad de la partida, #difficulty, js/core/01-base-v4.js:137); el buscador filtra clubes (js/mc12-diseno.js:1261).
  El panel muestra Dificultad / Entrenador / Partida (datos reales del formulario).
- Negociación · afuera: «Interés del jugador en venir», «También lo quieren», informe del ojeador en texto, «Bono por objetivos» (los bonos van
  en la ventana siguiente, js/mercado/negociacion.js:150-155), fechas del historial; «X pide» solo después de la contraoferta (negociacion.js:175).
- Copas · afuera: hora del partido (roundDate js/mc12-diseno.js:879 solo da fecha), tarjeta «Selecciones · Eliminatorias», «Detalle completo».
- Torneos · afuera: «Apertura y Clausura» / «Grupos + llaves» de ejemplo → tipos reales (Copa, Liga, Torneo Mixto, Supercopa). Extras que se
  conservan: menú ⋮ y enlaces chicos Tabla / Calendario / Equipos / Ajustes (funciones que existían).
- Federación: Promoción como −/+ (0–3) (la maqueta trae un conmutador; el dato real es un número); sub-pestañas reales del editor.
- Cuenta: textos «JUEGA ONLINE» / «Iniciar Sesión · Crear Cuenta» siguen como en la 13.0 porque los fijan tests/rediseno.mjs:64 y tests/cuenta.mjs:93
  (comportamiento) → la objetivo dice «JUGÁ ONLINE» / «Iniciar sesión · Crear cuenta». Se conservan el botón de volver y el ojo de la contraseña.
- tests/logo.mjs: 6 fallas esperadas a actualizar en la fase 6 (2 «nombre calcado» del inicio en el celular; 4 de torneos: `pantalla(pg,'torneos',…,'#mcTor')`
  busca el logo dentro de #mcTor y ahora está en la barra común → raíz 'body' / '#miH .top'; + color de la C).
- Pedidos a la base que quedan: FX.volver() no cierra #mcTor / #mcFed (los agentes escuchan en captura `#fxHelp .vo`); `#sheet` no escala en acostado
  (solo el menú y las hojas del partido); `resto-plantel-lista [h]` panelesRectos (#m12Q div.kv); FX.diaLargo sin uso; regla muerta
  `body.fx #miH .lr{margin…}`; federación oculta main / nav.nav con `body.fx:has(#mcFed.conNav)`.
- Copia congelada para correr la suite sin que la contaminen los agentes: `scratchpad/snap` servida en :8090 con `herramientas/suite.sh`
  (resultados en `scratchpad/suite1/`). NO se copia a .trabajo/.

## FASE 3 en marcha (13-dic ~14:00 UTC)
Encargos: `encargos/resto.md` (común) + `encargos/resto-<área>.md`. Agentes opus en segundo plano (≤6 a la vez):
- lanzados: plantel · temporada · fichajes · oficina · sistema · torneos
- en cola (lanzar cuando termine alguno): cuenta · online · federacion · partido
Base nueva para la fase 3: patrón de capas `.en-capa` + `FX.cabCapa()` + fila `.en-subs` (css/fifa.css, js/fifa/fifa.js), áreas `sistema` y `online`
registradas (AREAS / JS_CARRERA / sw.js). `.ebPan` sin velo translúcido (fondo de la app). FX.volver() cierra cualquier `.ebPan` con su `.bk`.
Los agentes NO editan hojas compartidas (mc12-diseno.css, etapa-*.css): anotan «PODA» en sus notas → fase 5c la hace el orquestador.
Línea de base del arnés del resto (antes de la fase 3): 14 fallas en 7 pantallas (pestanasArriba / barraDeAbajo en ligas-online, torneo-asistente,
academia, cargar-partida, tienda-gemas, selecciones; panelesRectos plantel-lista; subPestanas selecciones v; barraDeAyuda cargar-partida).
`resto-cargar-partida` va `sinBarras` (pendiente de poner en el inventario cuando termine sistema).
Suite sobre copia congelada (con el JS diferido, antes del patrón de capas): rediseno, escritorio, etapa-b, integracion, v3juego, mercado, ficha,
rotacion, v3marcador, etapa-a, etapa-c → rc=0 (resto corriendo; ver suite1/resumen.txt).
Mientras tanto el orquestador: fase 4 (movimiento fino con las skills) sobre css/movimiento.css + js/movimiento.js (archivos de la base).

## Sesión del 13-dic (noche) · fase 4 en la base + cierre de áreas de la fase 3
**Fase 3 — estado de los agentes**
- TERMINADOS y revisados a ojo (hojas de contacto h y v): fichajes (1.ª vuelta), oficina, sistema.
- CORRIENDO: plantel (acd467ce65544e832) · temporada (a324b9d24c84ce818) · torneos (a322446c128819838) · fichajes 2.ª vuelta (ad5952bf56f69caae:
  saca la fila .en-subs de #enNo, lista de objetivos/sugeridos en la negociación, informe + historial debajo de la oferta en el celular, momento
  «fichaje cerrado» sobre la hoja FICHAJE CONFIRMADO de js/mercado/negociacion.js:185).
- EN COLA: cuenta · online · federacion · partido (encargos/resto-<área>.md). Sumar al lanzarlos: partido → gol/sorteo/campeón, aviso de logro,
  conferencia (hoy tapa el final con estilo 12.x) y celebraciones; cuenta → marcador del segmentado + MCMov.ventana; federacion → MCMov.paso en −/+;
  online/torneos → MCMov.ventana(caja, velo) solo al abrir. A todos: fantasmas [data-en-sale], regla de capas apiladas, .en-subs:not(.en-p).
**Base (js/movimiento.js, css/movimiento.css, css/fifa.css, js/fifa/fifa.js, js/fifa/partido.js)**
- Final simulado = un fundido de 200 ms (MOVIMIENTO regla 11): `momento('final', el, {rapido})`; partido.js marca los partidos simulados (envoltura
  de presentación de mcSimEnd) y los que ya se vieron. Final visto = coreografía completa de la maqueta.
- «Mejores jugadas»: el final asomaba un cuadro (mostraba el resultado antes de los goles) → previa() lo retiene un cuadro. Arreglado y probado.
- Capas: al abrir, la pantalla de abajo se funde 170 ms y los bloques suben escalonados; al cerrar, el mismo nodo queda arriba 170 ms como fantasma
  inerte `[data-en-sale]` (revive si el área lo repinta). `:not([data-en-sale])` en FX.volver, el cierre por pestañas y la regla que oculta main.
- `MCMov.ventana(caja, velo)` para ventanas propias de un área; caja y gemas ruedan (400 ms, misma carrera); `MCMov.precargar(fotosAntes())` al quedar
  visible la app (no bajo prueba, ni con saveData / 2G).
- CHOQUE DE NOMBRES `.en-subs` (fila propia de sub-pestañas vs. tira de suplentes `.en-p.en-subs`): rompía el objetivo plantel y el arnés daba OK.
  Base → `:is(#enSub,.en-subs:not(.en-p))` (8 reglas). Pedido a plantel: acotar su hoja a `.en-p.en-subs` y sumar control geométrico a su ficha.
  ⇒ EL ARNÉS ES FLOJO: siempre mirar las comparar-*.jpg.
- FICHAJES · funciones que se habían perdido: con una negociación abierta no se podía abrir Renovaciones ni Cedidos (negoFichajes() elige solo al
  primer objetivo, así que #enNo casi nunca se veía). Ahora #enSub = Mercado · Negociaciones · Lista de deseos · Ventas · Historial · Ofertas ·
  Renovaciones · Cedidos (las 5 de la maqueta en su orden + lo que el juego tiene de más). subActiva lee `#m12N .st button.on`.
  Para el informe: la fila tiene 3 destinos más que la maqueta.
- Capas abiertas desde el inicio sin carrera: se ven las barras del inicio (`:is(#miH,#enTopI) :is(.top,.fx-tabs){visibility:visible}`); tocarlas cierra.
- Inventario (tests/noche/resto.mjs): +21 entradas (fichajes 6, oficina 7, sistema 4 + cargar-partida sinBarras, 2 desde el inicio).
  `noticia-hoja` y `compromisos` son ventanas con velo: `sinBarras` + `sinReglas.subPestanas`.
**Para el informe (nuevo)**
- El menú del club (#ebClubMenu) SÍ es un menú desplegable anclado: sale de la ficha del club con scale(.97) (oficina.css) → fila «Menús desplegables».
- Fichajes · afuera: fechas en Ofertas / Historial (no se guardan: negociacion.js:73, mc12-diseno.js:384-386); «Mercado vivo».
- Ajustes: la «ayuda» bajo cada opción no va (el juego no tiene texto por opción, js/core/04-mc6-ui-js.js:68-73).
- No verificable sin un celular real: hover pegado, :active en iPhone, gesto de la hoja, zonas seguras, teclado.
- tests/movimiento.mjs: 25 pasos, 58 s con la máquina cargada (límite 60) → mirar en CI.
**PODA anotada por los agentes** (fase 5c): notas/fichajes.md, notas/oficina.md («FASE 3 · PODA»), notas/sistema.md; resumen en sus informes
(css/etapa-b.css, css/etapa-d.css, css/mc12-diseno.css).
**Pruebas viejas de diseño a actualizar (fase 6)**: tests/logo.mjs (8), tests/escritorio.mjs, tests/etapa-b.mjs regla de rayas/dorado (10-ficha-atributos
`I.a`, 15-calendario `SPAN.cbx`), tests/etapa-c.mjs 01-calendario-marcado — esperar a que terminen plantel y temporada (puede que lo arreglen ellos).

## Sesión del 13-dic (noche, 2.ª parte) · cierre de Plantel, Torneos y Temporada

**Agentes de la fase 3**
- TERMINADOS y revisados a ojo (hojas h y v): fichajes (2 vueltas), oficina, sistema, plantel, torneos, temporada.
- CORRIENDO: partido (`aa339a6a0a68e8add`), cuenta (`a3c411ce0ad275da9`), federación (`ac6ae644a460802cf`), online (`a51b6c083b8e708ad`).

**Arreglos míos sobre lo entregado (los tres eran de celular y el arnés no los veía)**
- Plantel · «Ceder a…» y Cedidos: las zonas de la grilla del celular solo valen para las filas de jugador (`css/en/plantel.css`, `:not(.en-cd):not(button)`).
- Torneos · zona: el dato «Formato» se cortaba («Eliminación …») → se queda con el ancho que sobra (`css/en/torneos.css`).
- Temporada · Resultados: con un nombre largo el escudo del local se aplastaba → el nombre se corta solo (`css/en/temporada.css`).
- Base: flecha de las capas en el celular a la altura del título y datos a todo el ancho; `.en-kpi small` en mayúsculas; BRIEF §9.

**Inventario (`tests/noche/resto.mjs`)**: sumadas plantel (4), torneos (4, con `zona()` que crea y borra el torneo de prueba), temporada (5). «mundo» entra por `mc10World('comps')` (la pestaña quedaba en Clubes por lo anterior).

**Pedidos a la base contestados**
- temporada 1 (título de capa 25 px en el celular): ya estaba en la base (css/fifa.css, bloque de 600 px). Su regla propia sobra (inofensiva).
- temporada 2 (css/mc12-diseno.css oculta todo `header` en league|market): mirar en la poda.
- torneos (FX.volver no cierra #mcTor; cabecera con datos): resuelto en su área; queda así.

**Peso de arranque**: 5404 KB (límite 5350). Torneos ya bajó 56 KB (sus dos hojas de arranque son un comentario). Falta ≥ 54 KB: cuenta/federación/online están achicando lo suyo; el resto sale de podar css/mc12-diseno.css (200 KB) y css/etapa-*.css con una herramienta (regla muerta = ninguna clase/id suya aparece en js/html, o su contenedor está siempre oculto según las notas «PODA»).

**Pruebas viejas de diseño a actualizar (fase 6)**: se suman `tests/logo.mjs:156` (logo en `#mcTor .zbar`, ya no está), `:103`, `:139`; `tests/zona-torneo.mjs:164/:186` nombran `a.zlg` (pasa igual).

**Para el informe**: Resultados en vertical no muestra la columna derecha (igual que la Tabla objetivo); la hora del próximo partido no existe (js/mc12-diseno.js:879); formato del torneo mixto dice «Eliminación directa» (así lo da la 13.0: `fmtLbl`).

## Sesión del 13-dic (noche, 3.ª parte) · peso de arranque resuelto y reanudación

**Peso de arranque: RESUELTO** — `tests/carga-movil.mjs` da ✓ con `kbAlAbrir: 5288` (límite 5350).
- En vez de borrar, MOVÍ: las reglas de `css/mc12-diseno.css` que viven dentro de contenedores que el diseño nuevo deja siempre ocultos
  (`#m12Q, #m12N, #m12K, #m12K2, #m12T, #m12Club, #m12H, #m12KOther, #m12K2Other`) pasaron, en su mismo orden y con sus @media, a
  `css/mc12-carrera.css` (84 KB, 718 reglas). `FX.cssCarrera()` y `cssReposo()` la piden (`cssViejo()` en js/fifa/fifa.js) y la ponen
  justo detrás de `css/mc12-diseno.css`; `sw.js` la tiene en CORE. Queda de respaldo si un dibujo nuevo no llega.
- Comprobado: `css-igual.mjs` (CSSOM original = suma de las partes, 2170 reglas, faltan 0, sobran 0); rastreo completo antes (0 selectores
  movidos tocaban algo dibujado); arnés 9 objetivo + 13 resto OK; segundo rastreo completo a `poda/cap2` para comparar a píxel con `poda/cap`.
- Herramientas nuevas en `herramientas/`: css-reglas.mjs, poda-mapa.mjs, rastreo-gen.mjs, poda-aplicar.mjs, css-igual.mjs, dif.py.

**Agentes**: los cuatro (partido, cuenta, federación, online) cayeron por el límite de 5 horas y se reanudaron a las 22:33 UTC con SendMessage.
Su trabajo intermedio está sin revisar: al terminar, mirar hojas h/v y diffs.

**Pruebas viejas**: `tests/logo.mjs` da 14 fallas hoy (torneos y ligas-online sin símbolo ×8, torneo celular oscuro, inicio «nombre calcado»,
compu oscuro inicio/carrera) → fase 6. Repetir `tests/zona-torneo.mjs` y `tests/rediseno.mjs` (los pisó un error pasajero de cuenta.js a medio editar).

## REGLAS NUEVAS DEL DUEÑO (13-dic, ~23:20 UTC) — bajar costo y tiempo. MANDAN sobre lo anterior
1. No más revisor independiente por área: cada área la hace UN solo agente, que se revisa a sí mismo con el arnés. (Yo no repaso hojas de contacto por área.)
2. En cada pantalla se compara solo en 2 tamaños: 1280x720 y 390x664 (`--tam=h,664`). Los otros 3 (390x844, 375x550, 844x390) se prueban todos juntos UNA sola vez al final.
3. Las pruebas de comportamiento largas se corren UNA sola vez al final, no por área.
4. No rehacer lo terminado y revisado (plantel, torneos, temporada y lo anterior).
Estado al recibirlas: federación TERMINADA por su agente (informe recibido; 11 entradas nuevas sumadas a tests/noche/resto.mjs, sin correr aún).
Partido, cuenta y online: sus agentes fueron detenidos (no terminaron). El rastreo de comparación de la partición terminó pero no sirve para
comparar a píxel (corrió con la máquina cargada: tiempos vencidos y datos distintos); la partición queda verificada por css-igual + arnés.

## Sesión del 13-dic (noche, 4.ª parte) · cierre de la fase 3 con las reglas nuevas
- Los tres agentes detenidos (partido, cuenta, online) NO se pueden reanudar («was stopped and won't be resumed»). Ya habían terminado de dibujar:
  estaban en la verificación. Sus pruebas largas, antes de parar: etapa-a OK (318 s), etapa-d fin 0, movimiento OK (57,7 s), v3juego OK, v3marcador OK,
  cuenta.mjs OK, escritorio OK, online-sin-cuenta OK, ligas.mjs OK. Cortadas a medias: partido-igual, rediseno → se corren en la pasada final.
- Cierre mío con el arnés en h y 664 (`--resto-todos`, bandera nueva de tests/noche.mjs: el resto también en 664 / 550 / acostado):
  38 pantallas (federación 15, online 8, cuenta 8, partido y momentos 7) → NOCHE · OK.
  Inventario: +11 federación (3 sinBarras: presentación, asistente, nuevo club; ranking y presupuesto sin sección activa, como en la 13.0),
  +7 cuenta (con sesión: conSesion / salirSesion), +7 online (ligaOnline crea «Premier Online» en el servidor simulado), +7 partido/momentos
  (enVivo / salirVivo; van al final porque juegan un partido).
- Arreglos: ONLINE queda marcada en las pestañas del inicio con #mcLig / #mcOn abiertos (FX.pestInicio en js/fifa/fifa.js + llamadas en online.js y
  ligas.js + CSS de respaldo en css/en/online.css); la hoja de Cambios del celular termina donde empieza la barra del partido (css/en/partido.css).
- tests/logo.mjs actualizada (logo de un color en oscuro, solo símbolo en celular, torneos/ligas con la barra del inicio a la vista).
- FALTA: review-animations (tabla), pasada final única (5 tamaños con --resto-todos + todas las pruebas largas una vez), pruebas viejas que fallen ahí,
  verificación de lógica intacta (diffs), INFORME, borrar .trabajo/, push final sin [skip ci], CI verde, capturas-ci, link.

## 5.ª parte (13-dic, 23:20 UTC) · pasada final y revisión de movimiento

**Pasada final** (`herramientas/final.sh`, copia congelada `snap/final1` = commit d680b1a, puerto 8090; salida en `suite2/`):
- Parte en paralelo: TERMINÓ, las 26 en rc=0 (v3juego, ficha, temporadas, rotacion, mercado, eventos, v3marcador, integracion,
  online-sin-cuenta, etapa6, rediseno, cuenta, zona-torneo, ligas, divisiones, escritorio, partido-igual, etapa-a/b/c/d, ascensos,
  actualizacion-sw, online-nucleo, logo, federacion).
- Parte en fila (corriendo): noche --resto-todos (5 tamaños), movimiento, carga-movil, actualizacion ×2. Mirar `suite2/resumen.txt`
  (termina en FIN2) y `suite2/noche.log`.

**Revisión de movimiento (review-animations) — arreglos hechos DESPUÉS de d680b1a (hay que volver a correr movimiento, carga-movil
y un arnés corto sobre el árbol de trabajo antes de entregar):**
1. `:hover` fuera de `@media (hover:hover) and (pointer:fine)`: 3 en css/fifa.css y 18 en hojas 12.x (mc12-diseno, mc12-carrera,
   etapa-b) → todos adentro (herramientas/hover-lista.mjs da «fuera: 0»; hover-encerrar.mjs hizo el cambio).
2. Teclado («Nada que se dispare con el teclado»): js/movimiento.js `tecla()` / `vivo()` / `teclado()` + `html[data-en-tecla]`
   (css/movimiento.css, al final). Paso nuevo en tests/movimiento.mjs.
3. Aro de ¡A JUGAR!: se detiene con :hover / :active / :focus-visible.
4. Salidas: `MCMov.cierra(velo, donde)` (ventanas propias: #ndVer y #mcOnRel solas por el observador; cuenta `.chj`, ligas `.lhj`
   y torneos `.tmenu` la llaman desde su render); `#eaPanel` sale por CSS (css/en/partido.css) y su hoja se vuelve a poder
   arrastrar después de cada repintado; velo de la ficha del plantel con transición (css/en/plantel.css); avisos que vencen
   (`avisoSale`); `.mcLogroToast.fuera` 200 ms; `.ndAviso` / `.mdFlash` 400 ms entrar, 200–240 salir; `.fdAviso` sumado a los avisos.
5. Torneos: sus ventanas (`.tmenu`) entran con MCMov.ventana y el menú ⋮ de la zona sale desde el botón (160 ms).
Guiones de comprobación: `tmp-rev/salidas.mjs` y `tmp-rev/salidas2.mjs` (movimiento prendido).

**Falta:** tabla y veredicto de review-animations en el informe; mirar noche de 5 tamaños; verificación «lógica intacta»;
INFORME; borrar `.trabajo/`; entrega sin [skip ci]; CI en verde; capturas-ci; link.
