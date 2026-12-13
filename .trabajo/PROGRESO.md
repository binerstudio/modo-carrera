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
2. [ ] 19 pantallas objetivo (encargos en `scratchpad/encargos/<área>-<tanda>.md`; se generan con `herramientas/encargos.mjs`)
   - [x] central (revisada por el orquestador; en vertical se sacó la franja «Para seguir de cerca»: GUIA §2)
   - [x] plantel (revisada por el orquestador: coincide en h y v)
   - [x] tacticas (área plantel) — hecha (opus) y revisada por el orquestador el 13-dic: coincide en h y v
   - [x] previa + alineaciones + menu (área partido) — hechas (opus) y revisadas por el orquestador el 13-dic: coinciden en h y v
   - [x] final (área partido) — hecha (opus) y revisada el 13-dic: coincide en h y v (sin «Lo que cambió»)
   - [x] inicio + jugar — hechas (opus) y revisadas el 13-dic: coinciden en h y v. Retoques pedidos al mismo agente (centrado de
     nombres de liga, 4-6 px del título de jugar-v, chips 23 px, legibilidad de «Cargar partida», fotos diferidas sin temporizador)
   - [x] fichajes — hecha (opus) y revisada el 13-dic: coincide en h y v · [ ] negociacion — lanzado 13-dic (opus)
   - [x] temporada — hecha (opus) y revisada el 13-dic: coincide en h y v · [ ] copas — lanzado 13-dic (opus; + retoque PTS en v)
   - [x] finanzas (oficina) — hecha (opus) y revisada el 13-dic: coincide en h y v
   - [x] noticias — hecha (opus) y revisada el 13-dic: coincide en h y v
   - [ ] nuevacarrera — lanzado 13-dic (opus)
   - [ ] torneos · [ ] cuenta · [ ] federacion — los tres lanzados el 13-dic (opus)
3. [ ] Resto de la app a los mismos componentes (inventario: `tests/noche/resto.mjs`, 22 pantallas; GUIA «pantallas sin objetivo propio» + tabla de cabeceras)
4. [ ] Movimiento fino con las skills (emil-design-eng, animate, choreograph, mobile-native) + `review-animations` → tabla al informe
5. [ ] Carga: `tests/carga-movil.mjs` ≤ 5350 KB SIN subir el límite (la guía lo pide). 13-dic con el inicio nuevo: **5519 KB** (+169).
   Suben: 4 fotos -m a la vista en 390x664 (123 KB), Barlow 800 (22,6), inicio.js. Plan afinado (medido el 13-dic):
   0. PODA de CSS heredado de contenedores que el rediseño deja SIEMPRE ocultos: css/mc12-diseno.css reparte así (KB): #m12Q 19,4 ·
      #m12L 18,3 · #m12N 15,7 · #m12K 13,0 · #m12M 12,8 · #m12H 12,2 · #m12Club 8,6 · #m12K2 7,4 · #m12NC 5,9 · #m12T 5,9 (≈119 de 200);
      etapa-b.css ≈11 más. Hacerlo al final (script con selector→contenedor oculto; comparar capturas antes/después + suite).
      OJO #m12M (menú/partido en vivo) no está siempre oculto. Ver por área qué oculta cada render (reglas display:none de css/en/*.css).
   (lo de abajo, si todavía falta)
   a. `js/fifa/<área>.js` de la carrera fuera del arranque: `FX.js(área)` (se piden al entrar a newcareer / con partida guardada / en reposo;
      stub que repinta al llegar; `.page.active` oculta mientras falta, para que no se vea el diseño viejo).
   b. borrar CSS muerto: bloque «HEREDADO 13.0» de css/fifa.css (~28 KB), css/inicio.css (8,5 KB) si el inicio nuevo no lo usa.
   c. si hace falta: css de capas (torneo-zona 38, cuenta 26, torneos 20 KB) a demanda + precarga en reposo.
   d. momentos y papelitos del movimiento (5 KB) perezosos.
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
