# MODO CARRERA 13.0 · «Estadio de noche» — rediseño visual y movimiento

- **Rama:** `claude/diseno-movimiento-13-dlzabt` · https://github.com/binerstudio/modo-carrera/tree/claude/diseno-movimiento-13-dlzabt
- **Vista previa:** https://claude-diseno-movimiento-13.carreramod0.pages.dev (la publica GitHub Actions → Cloudflare Pages con el push a la rama; Cloudflare recorta el nombre de la rama a 28 caracteres).
- **Comparaciones y capturas:** rama `capturas-ci`, carpeta `noche/` · https://github.com/binerstudio/modo-carrera/tree/capturas-ci/noche
- **`main` no se tocó.** No hay pull request abierto.
- Se trabajó sobre la 13.0 con el material de `diseno-ui` (`diseno/GUIA.md`, `diseno/MOVIMIENTO.md`, la maqueta y `diseno/objetivo/`). Donde el PDF y los `.md` difieren mandaron los `.md`.
- **Solo diseño y movimiento.** La lógica del juego no se tocó (ver «Lógica intacta»).

## 1. Resumen

| Pedido | Estado |
|---|---|
| Las 19 pantallas objetivo coinciden con `diseno/objetivo/` en 1280x720 y 390x844 | Hecho. 38 comparaciones lado a lado (objetivo \| app, con el movimiento apagado) en `capturas-ci/noche/comparar-<pantalla>-{h,v}.jpg` |
| Tamaños reales: 390x664, 375x550 y 844x390 | Hecho. Celular parado: nada se achica, la pantalla se desliza. Celular acostado: la composición horizontal escalada. Las 19 pantallas se capturan y se miden en los 5 tamaños |
| El resto de la app con los mismos componentes | Hecho. 85 pantallas más en el inventario de la prueba de diseño, por área (sección 5) |
| Datos de ejemplo que el juego no calcula | No se muestran ni se inventó lógica. Lista completa, con la búsqueda que se hizo, en la sección 6 |
| Movimiento de `MOVIMIENTO.md` con las skills | Hecho (sección 7). `css/movimiento.css` + `js/movimiento.js`, sin librerías |
| `review-animations` al final, con su tabla | Sección 8: tabla y veredicto (**Approve**) |
| Solo imágenes de `assets/ui/` | Sí. No se descargó ninguna foto. Además de `assets/ui/` solo aparecen las imágenes que el juego ya tenía (escudos, banderas, logo y fotos del pack del usuario) |
| Pruebas con el movimiento apagado; pruebas de diseño viejas actualizadas | Hecho (sección 10). Las de comportamiento no se tocaron |
| Peso al abrir en el celular | 5305 KB (el límite de `tests/carga-movil.mjs` sigue en 5350; no se subió) |

## 2. Sistema de diseño (cómo quedó armado)

| Pieza | Dónde | Qué es |
|---|---|---|
| Valores y componentes | `css/fifa.css` | Los valores de `diseno/maqueta.css` pasados a la app: fondo `#050807` con la foto del estadio, paneles oscuros de esquinas rectas (3 px), amarillo `#F2C230` como único acento, tipografías de la guía, pestañas, sub-pestañas, mosaicos con foto, tablas, listas, filas de opciones, cartas, botones, segmentados, interruptores, − / +, barra de ayuda y barra fija de abajo |
| Hojas por área | `css/en/<área>.css` (14) | central, plantel, partido, noticias, fichajes, oficina, temporada, sistema, nueva carrera, torneos, cuenta, federación, online y lo común de la carrera. Se piden al entrar al área y se adelantan con el juego quieto |
| Dibujo de cada pantalla | `js/fifa/fifa.js` (base) + `js/fifa/<área>.js` (8) | Arman cada pantalla con los datos reales del juego y llaman a las mismas funciones de siempre. Los de la carrera se bajan al salir del inicio |
| Cabeceras de sección | `FX.cab` / `FX.cabCapa` | Título, subtítulo y la foto de `assets/ui/` que la guía asigna a cada pantalla |
| Barras | `body>header`, `nav.nav`, `#enSub`, `#fxHelp`, `.en-bnav` | Horizontal: logo y estado arriba, pestañas arriba, barra de ayuda abajo sin letras de joystick. Vertical: barra fija de abajo con 5 secciones |
| Capas de pantalla completa | `.en-capa` | Torneos, cuenta, online, federación, gemas, pack, internacional: ocupan el lugar de la pantalla entre las barras, con el fondo de la app |
| Celular acostado | `FX.encajar()` + `html.en-acostado` | La composición horizontal completa, escalada al alto del teléfono |
| Motor de tema | `js/etapa-b/tema.js` | Sigue pintando lo heredado; las hojas nuevas van con `data-tema="fijo"`. El modo claro se conserva funcionando |
| Movimiento | `css/movimiento.css`, `js/movimiento.js` (`window.MCMov`) | Sección 7 |

Lo que la guía pide eliminar de la 13.0 ya no está: dibujos grandes de los mosaicos, verde de paneles y estadio en SVG (`assets/fifa/estadio.svg` borrado), camisetas lisas como imagen de jugador, letras de joystick, pestañas deslizables arriba en vertical y píldoras verdes de las sub-pestañas.

## 3. Las 19 pantallas objetivo

Cada una se comparó con su objetivo en 1280x720 (`-h`) y 390x844 (`-v`), con el movimiento apagado, y se corrigió hasta coincidir en estructura, colores, tamaños y fotos. Lo que queda distinto es dato real en lugar de dato de ejemplo.

| # | Pantalla | Comparación (`capturas-ci/noche/`) | Lo que difiere del objetivo, y por qué |
|---|---|---|---|
| 1 | Inicio | `comparar-inicio-{h,v}.jpg` | Próximo partido sin hora; «racha» = los 5 puntos de forma; Online sin «amigos conectados»; enlace chico «Cargar partida»; la barra conserva el botón del escudo |
| 2 | Central | `comparar-central-{h,v}.jpg` | Contador «N movimientos» en lugar de «negociaciones abiertas»; posición del jugador en 4 grupos (POR/DEF/MED/DEL) |
| 3 | Plantel | `comparar-plantel-{h,v}.jpg` | Sin «C» de capitán, sin Regate, sin «Últimos 5 partidos»; enlace «RESERVAS (n) ›» |
| 4 | Previa | `comparar-previa-{h,v}.jpg` | Sin hora; estadio «Estadio de <local>» en primera |
| 5 | Noticias | `comparar-noticias-{h,v}.jpg` | Contadores del posteo heredados de la 13.0; el juego no genera notas de sanción |
| 6 | Alineaciones | `comparar-alineaciones-{h,v}.jpg` | Comparación con los datos reales del motor |
| 7 | Tácticas | `comparar-tacticas-{h,v}.jpg` | Sin «Con balón / Sin balón» ni «C»; «Alinear mejor once» en lugar de «Restablecer»; mentalidad con los 5 niveles reales |
| 8 | Fichajes | `comparar-fichajes-{h,v}.jpg` | Conteo real de jugadores en lugar de «el mercado cierra en 6 días»; «MARGEN SALARIAL» |
| 9 | Negociación | `comparar-negociacion-{h,v}.jpg` | Sin «interés del jugador», «también lo quieren», informe en texto ni bono por objetivos |
| 10 | Finanzas | `comparar-finanzas-{h,v}.jpg` | «Balance de la temporada» (no por mes ni rubro); objetivos con los estados reales; sin sub-pestaña Infraestructura |
| 11 | Temporada | `comparar-temporada-{h,v}.jpg` | Sin hora; sin sub-pestaña «Resumen» |
| 12 | Copas | `comparar-copas-{h,v}.jpg` | Sin hora; sin tarjeta «Selecciones · Eliminatorias»; sin «Detalle completo» |
| 13 | Jugar | `comparar-jugar-{h,v}.jpg` | Cada liga con su nombre real y en el orden del juego |
| 14 | Nueva carrera | `comparar-nuevacarrera-{h,v}.jpg` | Sin «Objetivo» del club ni estrellas de dificultad por club; el buscador dice «Buscar equipo…» porque solo busca equipos (`js/mc12-diseno.js:1261`) |
| 15 | Torneos | `comparar-torneos-{h,v}.jpg` | Los formatos rápidos son los 4 tipos reales (Copa, Liga, Torneo Mixto, Supercopa); en el celular, la flecha «Atrás» que ya tenía la pantalla va al lado de «Crear torneo» |
| 16 | Cuenta | `comparar-cuenta-{h,v}.jpg` | Textos «JUEGA ONLINE» / «Iniciar Sesión · Crear Cuenta» como en la 13.0 (ver sección 12) |
| 17 | Federación | `comparar-federacion-{h,v}.jpg` | «Promoción» es − / + (0 a 3), no un interruptor; sub-pestañas reales del editor. En el celular, debajo de la lista van el aviso de cambio de tamaño y «Deshacer» / «Guardar cambios»: la maqueta oculta esa columna en vertical, pero sin esos botones no se podría guardar desde el teléfono |
| 18 | Menú del partido | `comparar-menu-{h,v}.jpg` | Los textos de las opciones y las 8 casillas de «Mejores jugadas» son los del juego (la maqueta dibuja 4): la ventana sale un poco más alta |
| 19 | Final del partido | `comparar-final-{h,v}.jpg` | Sin panel «Lo que cambió»; fila CÓRNERS en lugar de PASES; la figura con goles / asistencias / atajadas |

Capturas sueltas de cada pantalla en los 5 tamaños: `capturas-ci/noche/<pantalla>-{h,v,664,550,acostado}.jpg`.

## 4. Tamaños reales

| Tamaño | Qué se comprobó |
|---|---|
| 1280x720 (compu) | Composición horizontal; pestañas arriba; barra de ayuda abajo |
| 390x844 (celular parado) | Composición vertical; barra fija de abajo con 5 secciones |
| 390x664 y 375x550 (celular parado, navegador con barras / teléfono chico) | Nada se achica: mismas medidas de letra, botones y cartas que en 390x844; la pantalla se desliza y las barras quedan fijas |
| 844x390 (celular acostado) | La composición horizontal completa, escalada (`--en-z` = alto / 680); nada cortado |

La prueba de diseño lo mide en cada pantalla: en 390x664 y 375x550 los bloques miden lo mismo que con 844 de alto («nada se achica»), nada queda fuera del ancho, la barra de abajo sigue fija con sus 5 secciones y, en acostado, está puesta la composición horizontal escalada (`html.en-acostado`), sin la barra de ayuda, como pide la guía.

Cómo se trabajó en la última parte (con las reglas de costo que pediste): cada área se cerró comparando en 1280x720 y 390x664; los otros tres tamaños y las pruebas largas de comportamiento se corrieron juntos una sola vez al final, sobre una copia congelada del árbol.

## 5. El resto de la app

Todo con los mismos componentes (cabecera de sección con su foto según la tabla de la guía, paneles, sub-pestañas, tablas, listas, filas de opciones, cartas y botones), sin estilos nuevos por pantalla. Inventario de la prueba (`tests/noche/resto.mjs`), 85 pantallas:

| Área | Pantallas |
|---|---|
| Inicio y sistema (11) | inicio sin partida, personalizar, ajustes, ajustes de la carrera, cargar partida, copia de seguridad, editor de jugadores, pack de imágenes, tienda de gemas, gemas y Mis títulos desde el inicio |
| Plantel (8) | lista del plantel, ficha del jugador, ficha · atributos, ficha de un jugador de otro club, entrenamiento, entrenamiento · recuperar, academia, academia · ceder |
| Temporada (10) | estadísticas, resultados, calendario, calendario del rival, mundo, mundo · clubes, selecciones, selecciones · competición, otras ligas, otras ligas · copa |
| Fichajes (7) | renovaciones, cedidos, seguimiento, lista de deseos, ventas, ofertas, historial |
| Oficina (7) | menú del club, directiva, finanzas del club, Mis títulos, temporadas pasadas, hoja de la noticia, compromisos |
| Partido y momentos (7) | partido en vivo, tácticas en el partido, cambios, conferencia de prensa, sorteo, campeón, cierre de temporada |
| Torneos (5) | asistente, asistente online, torneo en curso, tabla, ajustes del torneo |
| Cuenta (7) | mi cuenta, perfil, nube, estadísticas, logros, acerca de, hoja de opción |
| Online (8) | ligas online, asistente, resumen, plantilla, mercado, participantes de una liga; sala online y amigos |
| Federación (15) | presentación, asistente, principal, pirámide, ligas y copas, formato / tabla / economía de una división, copa, nuevo club, selección, alineación, ranking, presupuesto, historial |

Capturas: `capturas-ci/noche/resto-<pantalla>-{h,v}.jpg`. En la pasada final local también se corrieron las 85 en 390x664, 375x550 y 844x390.

## 6. Bloques de la maqueta que no se muestran

Los datos de las maquetas son de ejemplo. Cuando un bloque pide un dato que el juego no calcula, no se muestra y no se inventó lógica. En cada caso se buscó en el código antes de dejarlo afuera.

| Pantalla | Bloque de la maqueta | Por qué no está (búsqueda) | Qué va en su lugar |
|---|---|---|---|
| Inicio, previa, temporada, copas | La **hora** del partido («21:00») | El calendario solo guarda la fecha (`roundDate`, `js/mc12-diseno.js:879`). Se buscó `21:00`, `hora`, `kickoff`, `horario` en `js/`: nada del partido de la carrera | La fecha sola |
| Previa | Nombre del estadio | Solo existe en las divisiones de ascenso (`MC_DIVR.club…estadio`, `js/divisiones/registro.js:37`) | «Estadio de <local>» (la forma que ya usa `js/competiciones/torneo-zona.js:375`); «Cancha neutral» si corresponde |
| Inicio | Racha «▲ 3» | No se cuenta una racha numérica | Los 5 puntos de forma (`MC12.userFixtures`, `js/mc12-diseno.js:77`) |
| Inicio | «Amigos conectados» | No hay presencia en línea | «N amigos · N competencias» (`MCDatos.online()`, `js/cuenta/datos.js:69`), solo con sesión |
| Jugar | Subtítulo «Primera división» | Texto fijo de la maqueta | El nombre real de cada liga |
| Central | «1 negociación abierta» | No se lleva esa cuenta (`js/mercado/negociacion.js:195-229` son ofertas recibidas) | El contador de la 13.0: «N movimientos» |
| Central | AVANZAR: el evento de cada día | El juego no tiene agenda por día (`calEvents` solo trae partidos). Solo el partido es un dato real («vs» + rival, competencia y fecha) | Los otros días muestran el plan fijo que ya dibujaba la 13.0 (entrenamiento, mercado, entrenamiento, descanso), con su ícono. No es lógica nueva; si preferís esos días sin nombre, es un cambio chico |
| Barra de arriba | «+» amarillo al lado de la caja | No tiene ninguna acción en el juego | — |
| Central | Posición detallada («Extremo izquierdo», «MC», «DFC») | El jugador solo tiene POR / DEF / MED / DEL (campos de la base, `js/core/08-mc7-market.js:8-14`) | La posición real |
| Plantel, tácticas | «C» de capitán | La carrera no tiene capitán (`capit[aá]n` / `captain` solo en torneos) | — |
| Plantel | Atributo «Regate» | Los atributos son 6: ritmo, tiro, pase, defensa, resistencia y físico (`ATT`, `js/mc12-diseno.js:1220`) | Los 6 que hay |
| Plantel | «Últimos 5 partidos» de la ficha | La nota por partido se calcula pero no se guarda (`js/core/07-mc7-match.js:283`) | — |
| Tácticas | «Con balón / Sin balón» | La táctica es una sola: formación, estilo, mentalidad, amplitud, profundidad, presión y ritmo | — |
| Tácticas | «Restablecer» | No hay función que vuelva la táctica a sus valores | «Alinear mejor once», que ya existía |
| Fichajes | «El mercado cierra en 6 días» | No hay ventana de pases (`transferWindow`, `mercado cierra`, `windowOpen`, `mktOpen`: sin resultados) | El conteo real de jugadores |
| Fichajes | Fechas en Ofertas e Historial | No se guardan (`js/mercado/negociacion.js:73`, `js/mc12-diseno.js:384-386`) | Sin columna de fecha |
| Negociación | «Interés del jugador en venir» | No existe; la única medida es la probabilidad (`MCE5.chance`) | La probabilidad, que ya está a la derecha |
| Negociación | «También lo quieren» | No hay ofertas de otros clubes por un jugador ajeno | — |
| Negociación | Informe del ojeador en texto | No hay (`js/core/01-base-v4.js:228`) | El informe con los datos reales del club vendedor |
| Negociación | Bono por objetivos (fila − / +) | El formulario de esa pantalla solo tiene monto, sueldo, años y tipo (`NG`, `js/mc12-diseno.js:686`); los bonos se arman en el paso siguiente, en la ventana de la oferta (`js/mercado/negociacion.js:150-155`) | — (siguen donde estaban) |
| Negociación | «Vélez pide $6,5M» sin contraoferta | El pedido del club es oculto hasta que contraoferta (`negociacion.js:175`) | El valor de mercado; «X pide» después de la contraoferta |
| Finanzas | Balance **del mes** por rubro | Solo se anotan ingresos y gastos por temporada (`career.ebFin`, `js/etapa-b/etapa-b.js:81-87`) | «Balance de la temporada»: ingresos, gastos, resultado |
| Finanzas | Objetivos «Cumplido», «Promover 2 juveniles», «Llegar a cuartos» | `MCClub.objetivos` (`js/etapa-b/etapa-b.js:109-116`) da 2 o 3 objetivos (liga, sueldos, caja) con En camino / Ajustado / En riesgo / Sin empezar | Los objetivos y estados reales |
| Finanzas | Sub-pestaña «Infraestructura» | No es una página del juego | Las mejoras están en la misma pantalla |
| Temporada | Sub-pestaña «Resumen» | No existe | — |
| Copas | Tarjeta «Selecciones · Eliminatorias» | Las selecciones no son una competición de la carrera | Las copas reales del club |
| Copas | «Detalle completo» | El mismo detalle está en Mundo | — |
| Nueva carrera | «Objetivo: pelear el título» | El objetivo necesita la carrera ya creada (`js/etapa-b/etapa-b.js:109-116`) | Dificultad / Entrenador / Partida (lo del formulario) |
| Nueva carrera | Estrellas de dificultad por club | Solo existe la dificultad de la partida (`js/core/01-base-v4.js:137`) | La dificultad real, como segmentado |
| Torneos | «Apertura y Clausura», «Grupos + llaves» | No son tipos del asistente | Copa, Liga, Torneo Mixto, Supercopa |
| Final | Panel «Lo que cambió» (tabla, moral, confianza, caja) | El juego no guarda el antes y el después (`finishMatch`, `js/core/07-mc7-match.js:275-310`) | — (en horizontal quedan 2 paneles centrados) |
| Final | Fila «Pases» | El partido no guarda pases (`js/motor/conexion-v3.js:141-145`: remates, al arco, córners, faltas, offsides, xG, atajadas y posesión) | «Córners» |
| Final | Figura «4 tiros · 31 pases» | No hay tiros ni pases por jugador | Goles / asistencias / atajadas |
| Noticias | Nota de sanción | El juego no genera ese tipo de nota | — |
| Ajustes | Ayuda debajo de cada opción | No hay texto por opción (`js/core/04-mc6-ui-js.js:68-73`) | Solo el rótulo |
| Federación | «Promoción» como interruptor | El dato es un número de 0 a 3 | − / + |

## 7. Movimiento

Un archivo de valores y reglas (`css/movimiento.css`) y un módulo chico (`js/movimiento.js`, `window.MCMov`). Sin librerías: transiciones CSS y Web Animations API. Todo cuelga de `html.mc-mov`; bajo pruebas (`navigator.webdriver` o `MC_MOV_OFF`) no se instala nada y la app queda quieta. El interruptor «animaciones» de Ajustes lo apaga igual.

Valores: `--ease-out: cubic-bezier(.23,1,.32,1)`, `--ease-in-out: cubic-bezier(.77,0,.175,1)`, `--ease-drawer: cubic-bezier(.32,.72,0,1)`, `--t-press: 160ms`, `--t-fast: 180ms`, `--t-base: 240ms`, `--t-sheet: 480ms` (`css/movimiento.css:6-11`).

| Fila de `MOVIMIENTO.md` | Cómo quedó | Dónde |
|---|---|---|
| **Siempre** · todo lo que se aprieta | `scale: .97` (mosaicos y cartas `.98`, filas `.99`), 160 ms, `--ease-out`, en `:active` | `css/movimiento.css:31-45` |
| Mosaicos con foto, con mouse | Foto a `scale: 1.03` y más clara, 240 ms; solo con mouse | `css/movimiento.css:49-51` |
| **Navegación** · pestañas, barra inferior, sub-pestañas | El marcador amarillo se desliza 240 ms `--ease-in-out`; el contenido entra 18 px desde el lado de la pestaña elegida (240 ms) y el viejo sale hacia el otro (170 ms) | `marcador` `js/movimiento.js:106`, `css/movimiento.css:59-64`; `cruce` / `sacar` `js/movimiento.js:198-229` |
| Previa ↔ Alineaciones | Igual | `MCMov.cambio` (`js/movimiento.js:166`) desde `js/fifa/partido.js` |
| Cualquier cambio de pantalla | Fundido cruzado: la vista vieja queda encima, sin eventos, y se desvanece (170 ms). Nunca se ve la pantalla vacía | `sacar` `js/movimiento.js:198`; capas: `capas` / `capaSale` `:318-349` |
| Entrar a otra sección | Los bloques suben 12 px con fundido, 300 ms, en 0 / 45 / 80 / 105 / 125 / 140 ms | `entrar` `js/movimiento.js:142` (`DEL`, `:47`) |
| Volver | Lo mismo, sin escalonado | `js/movimiento.js:348` |
| **Controles** · interruptor | La perilla se desliza 180 ms; el color cambia a la vez | `css/movimiento.css:66-70`; interruptores que su área repinta: `interruptores` `js/movimiento.js:459` |
| Segmentados y categorías | El fondo amarillo se desliza, 240 ms | `MCMov.marcador` en cada segmentado |
| − / + | El número entra desde abajo si sube y desde arriba si baja, 140 ms | `paso` `js/movimiento.js:405` |
| Favorito | La estrella se llena y rebota, 300 ms | `rebote` `js/movimiento.js:406` |
| AVANZAR | El día marcado se desliza al siguiente, 240 ms | `MCMov.marcador` en `js/fifa/central.js` |
| Barras y medidores | Crecen desde la izquierda la primera vez que se ven, 500 ms | `barras` `js/movimiento.js:375` |
| Caja y gemas | El número rueda al valor nuevo en 400 ms y termina con el texto exacto del juego | `contar` / `saldo` `js/movimiento.js:386-404` |
| **Ventanas y hojas** · ventana en compu | Velo 200 ms; entra desde `scale(.96)` en 240 ms; sale en 160 ms | `css/movimiento.css:90-101` |
| La misma en celular | Hoja: sube en 480 ms con `--ease-drawer`, baja en 300. Sigue al dedo 1:1; se cierra por distancia (110 px) o por gesto rápido (> 0,11 px/ms); hacia arriba frena | `css/movimiento.css:102-109`; `hoja` `js/movimiento.js:244` |
| Ficha del jugador en celular | La misma hoja | `css/en/plantel.css:156-163` |
| Avisos | Entran 16 px desde abajo con fundido, 400 ms; se cierran deslizándolos; al vencer salen en 200 ms | `css/movimiento.css:110-119`; `avisos` / `avisoSale` `js/movimiento.js:285-314` |
| Menús desplegables | Desde el botón que los abre, `scale(.97)`, 160 ms | Menú del club `css/en/oficina.css:162-164`; menú ⋮ del torneo `css/en/torneos.css:252` |
| **Momentos fuertes** · previa | Figuras desde los costados (28 px, 450 ms), escudos desde `scale(.92)`, botones escalonados; aro de ¡A JUGAR! cada 6 s desde los 2,5 s | `M.previa` `js/movimiento.js:419`; aro `css/movimiento.css:72-78` |
| Final del partido | Título que se descubre (520 ms), escudos desde los costados, resultado con rebote, goles de a uno, barras, nota de la figura al final. En derrota, sin rebote y con fundido más lento | `M.final` `js/movimiento.js:426` |
| Gol | El número rebota y el marcador toma un instante el color del que marcó | `M.gol` `:439` |
| Fichaje cerrado | El tilde se dibuja y la tarjeta sube | `M.fichaje` `:447` |
| Sorteo | Bolillas de a una, 120 ms | `M.sorteo` `:448` |
| Campeón, ascenso | Papelitos 2–3 s y trofeo con rebote, una sola vez | `M.campeon` `:449` |
| Logro y nivel | Un brillo cruza el aviso | `M.logro` `:453`; `css/movimiento.css:129-132` |

**Lo que no se anima** (y se comprobó): el contenido de una pestaña entra todo junto; las filas de tablas y listas no se escalonan; nada que se dispare con el teclado (`tecla()` / `vivo()` `js/movimiento.js:56-58` y `html[data-en-tecla]` `css/movimiento.css:154-157`); el texto mientras se escribe; el partido en 2D (la respuesta al toque excluye `.m2d-wrap`, `css/movimiento.css:35-37`, y el módulo no anima nada dentro de la cancha).

**Regla 11:** simular un partido o avanzar rápido no espera nada: el final simulado es un fundido de 200 ms y los botones están tocables desde el primer cuadro.

**Movimiento reducido** (`prefers-reduced-motion`): quedan los fundidos y se van los desplazamientos (`css/movimiento.css:138-152`; `anim()` descarta todo lo que no sea opacidad, `js/movimiento.js:70`).

**Coreografía** (skill `choreograph`): una sola entrada por contenedor; escalonado con saltos que se achican (0, 45, 80, 105, 125, 140 ms), menos de 300 ms en total; lo que no se ve no se anima; las salidas van todas juntas y más cortas.

**Base de celular** (`css/movimiento.css:13-29`, `index.html:2`): sin resaltado al tocar, `overscroll-behavior: none`, `touch-action: manipulation` en lo que se toca, `user-select: none` solo en controles, `100dvh`, `viewport-fit=cover` con `env(safe-area-inset-*)` en las barras, campos de 16 px en el celular, un `touchstart` vacío para que `:active` funcione en iPhone (`js/movimiento.js:43`), sin `backdrop-filter` ni desenfoque en vivo, y las fotos de las próximas entradas precargadas en reposo (`MCMov.precargar`).

## 8. Revisión con `review-animations`

Se pasó la skill sobre todo el movimiento de la app (hojas nuevas y heredadas, y todo el JS). Los hallazgos de la tabla ya están corregidos en esta entrega.

### Parte 1 — Hallazgos

| Before | After | Why |
| --- | --- | --- |
| 21 reglas `:hover` sin compuerta (3 en `css/fifa.css`, 18 en hojas 12.x) | Todas dentro de `@media (hover:hover) and (pointer:fine)` (`css/fifa.css:380,388,392`; `css/mc12-diseno.css:58…695`; `css/mc12-carrera.css:34,38,51,155`; `css/etapa-b.css:99`). Hoy: 30 adentro, 0 afuera | En el celular el toque deja el `:hover` pegado |
| Lo que se disparaba con Enter o Espacio se animaba igual que con el dedo (cambio de pestaña, ventana, interruptor) | Nada se anima mientras dura el gesto de teclado: `tecla()` / `vivo()` (`js/movimiento.js:56-58`) y `html.mc-mov[data-en-tecla] *{transition:none!important;animation-duration:0s!important}` (`css/movimiento.css:156-157`) | Las acciones de teclado se repiten cientos de veces: animarlas las hace sentir lentas |
| El aro de ¡A JUGAR! seguía latiendo con el puntero encima o el botón apretado | `animation:none` en `:hover`, `:active` y `:focus-visible` (`css/movimiento.css:77-78`) | Una llamada de atención se calla cuando el usuario ya está ahí |
| Las ventanas propias de un área (opciones de la cuenta, hojas de ligas online, menús de torneos, hoja de la noticia) desaparecían de golpe | `MCMov.cierra` (`js/movimiento.js:353`): 160 ms de fundido + `scale(.97)` con `--ease-out`; en el celular bajan 300 ms con `--ease-drawer` desde donde estén | Lo que entra animado no puede irse de golpe; la salida es más corta que la entrada |
| `#eaPanel` (tácticas y cambios durante el partido) se cerraba de golpe y, después de un repintado, la hoja ya no se podía arrastrar | Salida por CSS: 160 ms en compu, 300 ms `--ease-drawer` en celular (`css/en/partido.css:489-497`); la hoja se vuelve a enganchar tras cada repintado (`js/fifa/partido.js:181`) | Mismo motivo; y un gesto que funciona a veces es peor que no tenerlo |
| El velo de la ficha del jugador aparecía y desaparecía de golpe mientras la hoja se deslizaba | `opacity` 200 ms al entrar, 260 ms al salir (`css/en/plantel.css:158-163`) | La hoja y su velo son un solo objeto: misma familia de tiempos |
| Los avisos que vencían se borraban de golpe; `.mcLogroToast.fuera` salía en 400 ms | Salida de 200 ms con `--ease-out`, 10 px hacia abajo (`avisoSale`, `js/movimiento.js:308`); `.mcLogroToast.fuera` 200 ms (`css/fifa.css:718`) | Salen por donde entraron y más rápido de lo que entraron |
| `.ndAviso` y `.mdFlash`: `transition: .25s ease` / `.35s ease-out`, igual de ida y de vuelta, con las curvas del navegador | Entran en 400 ms y salen en 200–240 ms con `cubic-bezier(.23,1,.32,1)` (`css/movimiento.css:117-119`) | Las curvas del navegador son débiles; entrada y salida no llevan el mismo tiempo |
| Las ventanas y el menú ⋮ de torneos aparecían sin entrada | Ventana con `MCMov.ventana`; menú desde su botón: `transform-origin: top right`, `scale(.97)` + fundido, 160 ms (`js/competiciones/torneos.js:160-162`, `css/en/torneos.css:252`) | Un desplegable sale del botón que lo abre, no del centro ni de la nada |
| El menú del club aparecía de golpe | Sale desde la ficha del club: `transform-origin: calc(100% - 40px) 0`, `scale(.97)`, 160 ms, con `@starting-style` (`css/en/oficina.css:162-164`) | Ídem |
| La respuesta al toque se sumaba: la 12.x ya achicaba (`transform: scale(.975)`, .14 s) y encima iba `scale: .97` → 0,946 | Una sola: `scale` .97 / .98 / .99, 160 ms `--ease-out`; el `transform` heredado se anula en `:active` (`css/movimiento.css:35-37`) | El valor de la guía, exacto; dos escalas apiladas se sienten como un golpe |
| Foto del mosaico con mouse: el filtro tardaba 240 ms; faltaban las respuestas de color de la maqueta | `filter 200ms ease` (`css/movimiento.css:50`); botones, filas, cartas y pestañas responden con el color (`:52-56`) | Color al pasar el mouse: `ease`, corto |
| El trofeo de campeón entraba desde `scale(.6)` | Desde `scale(.8)` con rebote, 520 ms (`js/movimiento.js:450`) | Misma familia que el resultado del final; desde .6 parecía salir de la nada |
| 9 transiciones heredadas sobre `all` (explícito o implícito: `transition:.2s`) y sobre `width` / `left` / `top` | Borradas: `index.html:104,121,180`, `css/etapa-a.css:67`, `css/ligas.css:105`, `css/mc12-carrera.css:279`, `css/mc12-diseno.css:392,885,894`. Ninguna se llegaba a ver (sus nodos se vuelven a dibujar enteros o ya no se generan) | Regla 1: nunca `transition: all`, nunca ancho, alto ni posición |
| Los interruptores que su área vuelve a pintar entero al tocarlos (por ejemplo en Federación y en ligas online) saltaban de una punta a la otra | La perilla nueva arranca desde donde estaba la vieja y se desliza 180 ms con `transform`; el color cambia a la vez (`interruptores`, `js/movimiento.js:459-476`) | La fila «Interruptor» de la guía vale para todos, no solo para los que conservan su nodo |
| Con «reducir movimiento» el documento seguía deslizándose suave (`scroll-behavior: smooth`, `css/mc12-diseno.css:19`) | `scroll-behavior: auto` (`css/movimiento.css:144`) | El desplazamiento animado también es movimiento |
| Al llegar la hoja de un área pedida al entrar, los botones ya dibujados fundían 200 ms desde el color sin hoja (gris → amarillo) | Mientras viaja una hoja pedida al entrar no hay transiciones: `html[data-en-css]` (`js/movimiento.js:490-498`, `css/movimiento.css:161`). Las que se adelantan en reposo no cuentan | Un cambio de color que nadie pidió, justo en la primera impresión de la pantalla |
| Federación entraba con el fundido heredado de `.ebPan` (`mdFade .2s ease-out`) y se cerraba de golpe | Es una capa como las demás: 170 ms de fundido al entrar y al salir, y la pantalla de abajo vuelve sin escalonado (`js/movimiento.js:84`, `css/movimiento.css:82`, `css/en/federacion.css:25-26`) | Cualquier cambio de pantalla es un fundido cruzado; la misma regla para todas las secciones |
| El aviso de Federación (`.fdAviso`) no era un aviso como los otros | Entra, sale y se desliza con los demás (`css/movimiento.css:110-113`, `js/movimiento.js:286,307`) | Cohesión: un solo comportamiento para todos los avisos |

### Parte 2 — Veredicto

**2. Simplificaciones posibles (no bloquean)**
- El cambio de pestaña es lo que más se ve y se anima: marcador 240 ms + contenido que entra 18 px (`js/movimiento.js:214-229`). Son los valores de `MOVIMIENTO.md` y de la maqueta, el contenido no se escalona y con teclado no se anima nada. Si en el teléfono, al uso número 50 del día, se siente de más, lo primero a sacar es la entrada lateral del contenido (queda el marcador).
- La conferencia de prensa entra con fundido y bloques escalonados y se cierra de golpe (`js/etapa-d/prensa.js:122-124`): deja ver el final, que ya está dibujado debajo. Cumple «la salida es más corta», pero es la única capa sin fundido de salida.

**3. Rendimiento**
- Todo lo animado es `transform` / `scale` / `translate`, `opacity` y `clip-path`. No queda ninguna transición ni animación de ancho, alto, márgenes o posición en la app (inventario de `index.html`, `css/*.css` y `css/en/*.css`), ni `transition: all`.
- Excepciones medidas: el número de caja y gemas rueda escribiendo texto por cuadro durante 400 ms (`contar`, `js/movimiento.js:386`), solo cuando cambia; la foto del mosaico usa `filter: brightness` al pasar el mouse (solo compu); el marcador lee medidas una vez por repintado, agrupado por cuadro (`pedir`, `:132`).
- No se mueve ninguna variable CSS de un padre para animar hijos: la hoja y los avisos escriben `transform` / `translate` en el propio elemento.

**4. Interrupción y tiempos**
- Lo que se dispara seguido usa transiciones que cambian de rumbo: marcador, interruptor, ventana, hoja, avisos, respuesta al toque. La hoja se agarra donde esté aunque venga en viaje (`js/movimiento.js:261`).
- Los `@keyframes` quedan para el aro, el brillo del logro y el respaldo de navegadores sin `transition-behavior: allow-discrete` (`css/movimiento.css:120-128`).
- Entradas de pantalla y momentos fuertes van con Web Animations, finitas y sin relleno: 700 ms después no queda nada corriendo (lo controla la prueba).
- Salidas más cortas que las entradas en todos los pares: 240 / 160 (ventana), 480 / 300 (hoja), 400 / 200 (avisos), 240 / 170 (pantalla).
- Dentro de lo permitido solo para momentos fuertes: rebote `cubic-bezier(.34,1.56,.64,1)` en resultado, gol, favorito y trofeo; bolillas del sorteo a paso parejo de 120 ms.

**5. Origen, físico y cohesión**
- Nada entra desde `scale(0)`: ventanas desde .96, desplegables desde .97, trofeo y resultado desde .8 con rebote. No hay `ease-in`. Las barras de datos sí crecen desde `scaleX(0)` (`crece`, `js/movimiento.js:374`): es el relleno de un medidor cuya pista ya está dibujada, no la entrada de un elemento.
- Fundidos puros, por la guía: el cruce entre pantallas, los velos y el final de un partido simulado (regla 11). Las entradas de sección sí llevan desplazamiento (12 px).
- Las ventanas quedan centradas (son ventanas, no desplegables); los dos desplegables salen de su botón.
- El interruptor heredado de ligas online (`.lsw`) desliza la perilla, pero su fondo cambia de color en el acto: la regla heredada lleva `!important` (`css/ligas.css:104`). No se tocó.

**6. Accesibilidad**
- `prefers-reduced-motion`: quedan los fundidos, se van desplazamientos, escalas, el aro, el brillo y los papelitos.
- `:hover` con compuerta en toda la app; lo que se toca responde en `:active`.
- El interruptor «animaciones» del juego apaga `html.mc-mov` en el acto (`sinc`, `js/movimiento.js:501`).

**Un defecto más, encontrado después de la revisión y ya corregido.** Al correr la prueba de movimiento con el mismo navegador del CI apareció que el marcador amarillo de las pestañas del inicio se medía una sola vez: si la letra llegaba después (primera visita o red lenta; las fuentes van con `font-display: swap`) las pestañas cambiaban de ancho y el marcador quedaba 13 px corrido hasta el siguiente toque. Ahora se vuelve a medir cuando termina de llegar la letra, sin deslizar, porque es una corrección de medida y no un movimiento (`js/movimiento.js:515`). La prueba de movimiento suma ese caso: demora las fuentes hasta que el marcador ya está puesto y exige que quede sobre su pestaña (sin el arreglo marca 12,94 px; con el arreglo, 0,06).

**Para sentir en un teléfono de verdad** (no se puede juzgar desde el código ni desde el emulador): el arrastre de la hoja y el umbral del gesto rápido; que `:active` responda en iPhone; el `:hover` pegado en Android; las zonas seguras con muesca; el teclado sobre los campos; si el cruce de 170 ms entre pantallas se lee como un solo gesto; y el rebote del resultado en el final.

**Decisión: Approve.** No quedan regresiones de sensación, no hay movimiento en acciones de teclado, no hay `scale(0)`, `ease-in` ni `transition: all`, no se anima ninguna propiedad de layout, las duraciones y curvas están dentro de la guía, lo que se interrumpe usa transiciones y el movimiento reducido está respetado.

## 9. Lógica intacta

Se revisó el diff completo contra la base (`b56a6de`). Fuera de los archivos nuevos de presentación (`js/fifa/*`, `js/movimiento.js`, `css/en/*`, `css/movimiento.css`), los cambios en JS son plantillas, clases, pedido de hojas y enganches de movimiento: `index.html`, `js/inicio/inicio.js`, `js/competiciones/{torneos,torneo-zona}.js`, `js/cuenta/cuenta.js`, `js/online/{online,ligas}.js`, `js/federacion/{federacion,editor}.js`, `js/etapa-b/{etapa-b,tema}.js`, `js/etapa-c/{cantera,competiciones,internacional}.js`, `js/etapa-d/{celebraciones,gemas,noticias,pack,prensa}.js` y `sw.js` (lista de archivos). Los archivos de la lógica (`js/core`, `js/carrera`, `js/motor`, `js/mercado`, `js/ia`, `js/divisiones`, `js/plantel`, `js/partido2d`, `js/mc12-diseno.js`, `js/federacion/nucleo.js`, `data/`) no se tocaron.

La única acción nueva es **«Deshacer»** en el editor de Federación (`js/federacion/editor.js`): descarta el borrador sin guardar de la pantalla. La guía lo pide con ese nombre («Deshacer y Guardar cambios») y no cambia ninguna regla del juego.

## 10. Pruebas

| Prueba | Qué pasó |
|---|---|
| **Nueva** · `tests/noche.mjs` + `tests/noche/*.mjs` | Prueba de diseño. 19 fichas (una por pantalla objetivo) + `resto.mjs` (85 pantallas). Captura cada pantalla con el movimiento apagado y el mouse fuera, arma las 38 comparaciones con `diseno/objetivo/` y controla las reglas de la guía: fondo con foto, sin desenfoque en vivo, paneles rectos y sin verde, pestañas arriba y barra de ayuda sin letras de joystick en horizontal, barra fija de 5 secciones en vertical, nada se achica entre los tamaños de celular parado, celular acostado escalado, nada fuera del ancho, 0 errores de JS; y que la lógica sea la misma (pestañas, AVANZAR, ¡A JUGAR!). Antes de medir espera a que lleguen el dibujo y la hoja del área, que se piden al entrar. Reemplaza a `tests/fifa.mjs` |
| **Nueva** · `tests/movimiento.mjs` | La única que corre con el movimiento prendido (27 pasos, entre 50 y 55 s). Reglas de `css/movimiento.css` (sin `transition: all`, sin `ease-in`, `:hover` con compuerta, todo colgado de `html.mc-mov`, los valores de la guía); apagado bajo pruebas; marcador que se desliza; vista vieja encima en el cambio de pestaña; ventana y hoja que se arrastra; capas que entran y salen sin dejar nada; caja que rueda y termina con el texto exacto; final simulado sin esperar; teclado sin animación; hoja de área que llega sin transiciones; interruptor repintado; celular y celular acostado; letra que llega tarde (el marcador vuelve a medir su pestaña) |
| Actualizada · `tests/rediseno.mjs` (parte D) | Las capturas del inicio en 390 y 430 se comparan con el inicio nuevo. Entre el final del inicio y la barra de abajo exige los 4 px de la guía (`maqueta.css:182-183`: el contenido reserva 66 px y la barra mide 62); exigía 6, la medida del diseño anterior |
| Actualizada · `tests/etapa-b.mjs` | El inicio es la grilla de 2×3 con 6 mosaicos, cada uno con su foto de `assets/ui/`, sin dibujos SVG |
| Actualizada · `tests/escritorio.mjs` | En la compu la composición ocupa toda la ventana (la 13.0 la topeaba en 1480 px) |
| Actualizada · `tests/logo.mjs` | En oscuro el logo de la barra va a un color; en el celular solo el símbolo; torneos y ligas online muestran la barra del inicio; el fondo base es `#050807` |
| `.github/workflows/pruebas.yml` | El paso de la 13.0 pasó a «Estadio de noche · prueba de diseño» y se sumó el de movimiento. El tope de tiempo del trabajo pasó de 115 a 140 min (ver «Tiempo del CI» más abajo) |
| De comportamiento | **No se tocó ninguna.** `tests/carga-movil.mjs` sigue con su límite de 5350 KB |

**Pasada final**, una sola vez y en dos entornos:

- **Con el navegador de esta máquina** (Chromium actual): las 26 pruebas de comportamiento y de diseño anteriores (v3juego, ficha, temporadas, rotación, mercado, eventos, v3marcador, integración, online-sin-cuenta, etapa6, rediseño, cuenta, zona-torneo, ligas, divisiones, escritorio, partido-igual, etapas A/B/C/D, ascensos, actualización-sw, online-núcleo, logo, federación), `noche` con las 19 + 85 pantallas en los 5 tamaños, `movimiento`, `carga-movil` y la actualización desde la 12.2.2. Después de los últimos retoques se repitieron todas las que abren pantallas.
- **Con el mismo entorno del CI** (Node 20 y el Chromium 130 de Playwright 1.48.2, que son más viejos que los de esta máquina; se armó aparte, fuera del repositorio): `noche` completa (19 + 85 pantallas, 5 tamaños, 38 comparaciones), `movimiento` (3 veces seguidas), `logo`, `carga-movil`, la actualización desde la 12.2.2 **y desde la 12.6.0**, actualización-sw, v3marcador, partido-igual, etapas A/B/C/D, etapa 6, escritorio, zona-torneo, rediseño, ligas, cuenta, ascensos, temporadas, rotación, mercado, eventos, ficha, integración, online-sin-cuenta, online-núcleo, v3-revision, v3juego y divisiones. `noche`, `movimiento` y `logo` se repitieron además con las fuentes de sistema del CI (ahí la letra de reserva es DejaVu Sans). Quedaron sin correr ahí solo `motor-v3` y `tactica-resultados`, que son cálculo puro del motor, no abren la app y no leen ningún archivo tocado.

Resultado: todo en verde, con las salvedades de abajo. Esa segunda pasada fue la que encontró el defecto del marcador (sección 8), que el navegador local no mostraba. Lo que no encontró —porque daba verde y ahí no se miraron las imágenes— está en «Revisión de las capturas del CI», al final de esta sección.

**A saber · Federación:** `tests/federacion.mjs` tiene azar propio, que ya estaba en la 13.0. Cada federación nueva arma su id con la hora y un número al azar (`js/federacion/nucleo.js:156`) y de ese id salen las semillas de la simulación. En dificultad «leyenda» la junta a veces despide al director antes de la 5.ª temporada, y la prueba exige que Paraguay «leyenda» llegue a las 5. Con la misma gestión mínima de la prueba pasó en 3 de 16 simulaciones con esta rama y en 2 de 16 con la 13.0 sin tocar (en el historial del CI ese paso dio bien las 10 veces que corrió con el código terminado, así que ahí parece menos frecuente). En las pasadas locales le tocó dos veces, una en cada entorno: fue la única falla de esa prueba (las 40 pantallas × 5 anchos × 2 modos, los botones y el resto dieron bien). No es del rediseño: ni `nucleo.js` ni la prueba se tocaron. Si ese paso sale rojo en el CI por esto, hay que volver a correrlo. **Pasó en la segunda corrida completa** (49295881804, commit `9b5b5e9`): ese fue el único paso en rojo, con otro mensaje del mismo azar («división nueva con 7 en vez de 8»: al reorganizar una federación simulada, una división quedó con un equipo de menos). Medido aparte con la misma prueba: 2 de 14 corridas con esta rama y 2 de 24 con la 13.0 sin tocar. Tampoco es del rediseño. **Volvió a pasar en el primer intento de la tercera corrida** (49336631082, commit `189a2ed`); el segundo intento, sin cambiar nada, dio verde. Ahí se midió la causa con 80 simulaciones más del mismo escenario (40 con la 13.0 sin tocar y 40 con la rama): la prueba manda a desafiliar al último club de la lista de primera y, cuando ese club además desciende esa temporada, primera queda con 31 equipos y la división nueva con 7. Las 4 fallas fueron así y ninguna de las 76 corridas buenas. Sumando todo: 3 de 64 con la 13.0 y 5 de 54 con la rama. Ese escenario se maneja entero por el núcleo (`js/federacion/nucleo.js` y `ligas.js`, que no se tocaron), sin abrir pantallas. Arreglarlo es cambiar la lógica o esa prueba, así que queda a tu decisión.

**A saber · v3 en el juego:** `tests/v3juego.mjs` también tiene azar propio. Mira el minuto del partido en vivo a los 6 segundos y exige que sea 3 o más; como el reloj salta a la primera jugada y espera a la cancha 2D, si esa jugada cae en el minuto 1 o 2 la prueba falla («el partido en vivo no avanzó (minuto 1)»). Ya le había pasado al CI antes de este trabajo (corrida 47957778292, rama `modo-federacion`) y pasó una vez acá en la última pasada; repetida sola dio bien 3 de 3 y, con el mismo Node y Chromium del CI, 5 de 5 (igual que la 13.0 sin tocar).

**A saber · cuenta:** `tests/cuenta.mjs` falló una vez cuando corría junto con otras dos pruebas («Texto privacidad: Atrás (no se pudo tocar)»). Sola da bien y con los mismos conteos que el CI de la 13.0 (66 botones, 0 muertos). La flecha «Atrás» de esas pantallas se comprobó aparte en 4 tamaños: se ve, queda arriba y vuelve. En el CI las pruebas corren de a una.

**A saber · actualización desde la 12.6.0:** con el entorno del CI pasa completa. Con el navegador más nuevo de esta máquina falla por tiempos (la app se recarga sola al tomar el control el service worker nuevo, justo mientras la prueba mide), igual que la 13.0 sin tocar; pasa en cuanto la prueba espera a que termine esa recarga. No se modificó la prueba ni el registro del service worker (son comportamiento).

### Revisión de las capturas del CI (después de la primera corrida en verde)

La primera corrida completa del CI dio verde (corrida 49262532498, commit `38c005b`). Al mirar las comparaciones que esa corrida subió a `capturas-ci`, el bloque **AVANZAR** de Central no coincidía con la objetivo: el mes salía pegado al título («AVANZARAGO 2026») y los cinco días no llenaban el ancho. Ninguna regla de la prueba lo medía, y en la pasada local con el entorno del CI se había mirado el resultado, no las imágenes.

| | |
|---|---|
| Causa | El Chromium 130 del CI trae en su hoja propia `align-items: flex-start` para los `<button>`. Los navegadores de hoy ya no (medido: Chromium 158 y WebKit 26.6). Con ese valor, lo que va dentro de un botón armado en columna queda del ancho de su texto en lugar de estirarse |
| Alcance | Medido con una sonda sobre las 104 pantallas en los 5 tamaños: 17 botones en 21 pantallas (AVANZAR y los mosaicos de Central; los mosaicos, las ligas y «Próximo partido» del inicio y de Jugar; las tarjetas de Noticias; los mosaicos de Federación; botones de Cuenta). El que se veía mal era AVANZAR |
| Arreglo | Una regla en `css/fifa.css`: `:where(button){align-items:normal}`. Deja a todos los navegadores con el valor actual y no le gana a ninguna regla de la app. Con ella la sonda da 0 botones afectados en Chromium 130 |
| Para que no vuelva | `tests/noche/central.mjs` ahora mide AVANZAR por dentro: el título y el mes en los dos extremos y los 5 días llenando el ancho. Sin el arreglo falla en los 5 tamaños con Chromium 130; con el arreglo pasa |
| Qué más difiere entre navegadores | Se volcaron los valores propios de 122 etiquetas en Chromium 130 y en 158: la única diferencia que alcanza a la app es esa. Y se compararon las medidas de todos los elementos de las 104 pantallas entre los dos (265 combinaciones de pantalla y tamaño, 45.466 elementos): quedan diferencias de 3 o 4 px en el ancho de algunos textos y las que vienen de los datos de cada partida. Además se comparó cómo lee cada motor (Chromium 130, Chromium 158 y WebKit 26.6) las hojas de estilo de la app: 8184 reglas en 37 hojas y las 187 declaraciones de estilo fijas escritas dentro del JS. Ninguno descarta una regla o una declaración que otro entienda; la única excepción es `text-size-adjust`, que ese WebKit de escritorio no lee (en el iPhone vale la variante con prefijo, que también está puesta) |
| Motor de Safari | Se sumó una pasada con WebKit 26.6 (el que trae Playwright). Encontró una diferencia real: en el celular los días de AVANZAR salían 22 px más altos que en la objetivo, por un `height:84px` portado de la maqueta que Chromium ignora y WebKit aplica. Corregido en `css/en/central.css`. Con eso la prueba de diseño pasa completa en ese motor para las 19 pantallas objetivo en los 5 tamaños, y las medidas coinciden con las de Chromium salvo por los datos. Lo que ahí no se pudo mirar está en la sección 13 |

Con los dos arreglos y la comprobación nueva se repitió, sobre una copia congelada del árbol y con el entorno del CI (Node 20, Chromium 130 y las fuentes del runner): `noche` completa (19 + 85 pantallas, 5 tamaños, 38 comparaciones), `movimiento` (27 pasos), `logo`, `carga-movil` (5303 KB; 4,5 s), `cuenta`, rediseño, escritorio, ligas, zona-torneo, partido-igual, v3marcador, online-sin-cuenta y las etapas A, B, C y D. Todas en verde. Esta vez se miraron también las imágenes: las 38 comparaciones que generó esa pasada coinciden con su objetivo, salvo por lo anotado en la sección 3. Las pruebas largas que no dependen del dibujo (motor, temporadas, divisiones, federación) no se repitieron acá: corren en el CI.

**Tiempo del CI.** Esa primera corrida tardó 113,8 min con el tope en 115. La última de `main` había tardado 100,7 min en una máquina igual de lenta (el motor v3, que no abre la app y no cambió, tardó 635 s en esta y 632 s en aquella; en la corrida de la 13.0, 487 s). La diferencia son los dos pasos nuevos (7,7 min la prueba de diseño, 1 min la de movimiento) y unos 4 min repartidos entre los demás. Para que una máquina lenta no corte la corrida, el tope pasó de 115 a 140 min.

### Tercera revisión: el fondo, los márgenes y las medidas, una por una contra la maqueta

La segunda corrida completa terminó con un solo paso en rojo, el de Federación, por el azar de esa prueba (ver «A saber · Federación»); la prueba de diseño y las capturas habían salido bien. Antes de volver a correr se repasaron otra vez las 38 comparaciones. A simple vista ya no aparecían diferencias, así que se midió:

1. **Imagen contra imagen.** Se compararon las franjas de fuera de los paneles (el fondo, la barra de ayuda y los márgenes) y los bordes de cada captura con los de su objetivo.
2. **Componente por componente.** Se abrió cada pantalla de `diseno/index.html` y la misma pantalla del juego, en 1280×720 y en 390×844, y se compararon las cajas de todos sus componentes, clase por clase: posición, ancho, alto y letra. Antes se comprobó que la maqueta dibujada acá da la misma imagen que los archivos de `diseno/objetivo/`: comparar contra la maqueta es comparar contra la objetivo.
3. Cada diferencia se midió con decimales en la maqueta y en el juego, se corrigió y se volvió a medir.

| Pantalla | Qué difería | Cómo quedó |
|---|---|---|
| Todas, en horizontal | La barra de ayuda llevaba un velo propio y su franja salía unos 9 niveles más clara que en la objetivo | No lleva fondo propio: repite la foto y la viñeta de la pantalla, recortadas a su franja. En claro, donde el fondo es liso, conserva el velo |
| Todas, en el celular | Las sombras y los brillos de los paneles caían sobre los márgenes de 10 px | La columna recorta a lo ancho lo que sobresale, como `main` en la maqueta. Con el foco del teclado a la vista no recorta, para no cortarle los costados al aro. El asistente de torneos (lleva su barra de pasos de borde a borde) y la zona de torneos quedan como estaban |
| Federación | La capa pintaba su propia copia de la foto, corrida respecto del fondo. En el celular los datos de la cabecera iban en una fila, la fila de sub-pestañas medía 27 px y la activa quedaba a 80 px del borde. Además, si la capa se dibujaba antes de que llegaran sus hojas de estilo (la primera vez que se abre), la activa quedaba otros 12 px corrida | Sin fondo propio. Datos como en la guía (rótulo de 10 px arriba y el valor abajo), sub-pestañas de 26,5 px y la activa a 70 px del borde de la pantalla; se vuelve a ubicar cuando llegan las hojas |
| Cuenta, en el celular | La barra de arriba llevaba el velo siempre y su franja salía más clara que el fondo | Transparente en reposo; toma el velo cuando la capa se desliza |
| Central, en el celular | El brillo de AVANZAR subía sobre la barra de arriba | Corta en el borde de arriba del bloque |
| Noticias, en horizontal | En los mosaicos de las notas, la etiqueta y el titular quedaban 7 px más abajo y el renglón de abajo 2,6 px | Las mismas posiciones que la maqueta, también con el motor de Safari |
| Inicio, en el celular | Los cuatro mosaicos de abajo medían 181 px de alto (van 182), un margen repetido dejaba 8 px entre el último mosaico y la barra de abajo (van 4) y la página 2 px más alta que la pantalla (se deslizaba 2 px), y el rótulo de Modo carrera quedaba 2 px arriba | 181×182 como la objetivo, 4 px hasta la barra, la página entra justa en 390×844 y el rótulo va pegado al título. El alto del mosaico sale solo de su ancho: en una pantalla más baja no se achica |
| Jugar | En horizontal el club de Modo carrera quedaba 2 px abajo. En el celular las ligas medían 128 px de alto (van 129) y su nombre ocupaba un renglón más alto | Igual que la maqueta |
| Nueva carrera | Las filas de escudos medían 135 px (van 134,67 en horizontal y 134,5 en el celular) y el panel del club elegido 421 (va 420) | Igual que la maqueta |
| Torneos | El renglón del avance medía 20,3 px y corría medio píxel el botón de cada tarjeta | 20 px |
| Temporada, en horizontal | La leyenda de la tabla medía 28 px (va 27) | 27 px |
| Final, en el celular | El rótulo de arriba ocupaba 11,4 px (va 11) | 11 px |

Medido sobre las 38 capturas, en las franjas de los bordes de la imagen: antes había 114 tramos a más de 4 niveles de su objetivo (hasta 20); ahora quedan 4, los cuatro en el menú del partido en el celular, donde la hoja es más alta porque trae las 8 categorías reales (sección 3). En las otras 37 la diferencia máxima es de 1,7 niveles.

Lo demás que separa a esas comparaciones de su objetivo son datos del juego o decisiones ya anotadas (secciones 3 y 12): ligas y clubes de verdad en lugar de los 6 o 18 de ejemplo, descripciones que ocupan dos renglones, listas más largas que hacen deslizar la página, los enlaces que el juego tiene y la maqueta no dibuja.

La prueba de diseño suma dos reglas generales —la barra de ayuda repite el fondo de la pantalla; en el celular ninguna sombra de panel llega a los márgenes— y comprobaciones propias en las fichas de Central, Federación, Cuenta, Noticias, Inicio, Jugar, Nueva carrera, Torneos y Temporada. Cada una se probó al revés: con el valor de antes, falla.

Con todo eso se repitió la pasada, una sola vez, sobre una copia congelada del árbol y con el entorno del CI (Node 20, Chromium 130 y las fuentes del runner): `noche` completa (19 + 85 pantallas, 5 tamaños, 38 comparaciones), `movimiento` (27 pasos), `logo`, `carga-movil` (5305 KB; 4,3 a 4,6 s), federación, cuenta, rediseño, escritorio, ligas, zona-torneo, partido-igual, v3marcador, online-sin-cuenta y las etapas A, B, C y D. Todas en verde. Con WebKit 26.6, las 19 pantallas objetivo en 1280×720 y 390×844, también.

Esa pasada encontró dos cosas más, que ya están corregidas y figuran en la tabla:

- `tests/rediseno.mjs` seguía exigiendo 6 px entre el final del inicio y la barra de abajo, la medida del diseño anterior. La guía deja 4 (el contenido reserva 66 px y la barra mide 62) y con la grilla de la objetivo no hay lugar para más: la prueba ahora exige los 4 px de la guía. Sigue comprobando lo mismo, que la barra no tape el final del inicio.
- La ficha de Federación marcó, en 375×550, la sub-pestaña activa a 58 px del borde en lugar de 70. No era del tamaño: la posición se calculaba al dibujar la capa y, si sus hojas de estilo todavía no habían llegado, salía con otras medidas. Pasaba o no según cuánto tardara la hoja, y por eso antes no había aparecido. Ahora la posición se vuelve a calcular cuando llegan las hojas (`js/federacion/federacion.js`, solo la ubicación de esa fila). Repetida 3 veces abriendo Federación directo, sin la hoja en caché: 70 px las 3; antes del arreglo, 58 las 4.

Una salvedad de la pasada con WebKit: cuando el partido de ejemplo es un clásico, el renglón del torneo de la previa ocupa dos líneas y la página se desliza 16 px en 390×844 (nada se achica). Ese WebKit de escritorio dibuja entonces su barra de desplazamiento de 9 px, que angosta la hoja del menú del partido y hace fallar esa ficha; con la barra oculta, como en un teléfono, pasa.

**Corrida del CI de esta entrega:** 49336631082, commit `189a2ed`. El primer intento se cortó en el paso de Federación por el azar de esa prueba (ver «A saber · Federación»), antes de llegar a la prueba de diseño. El segundo intento, sin cambiar nada, dio verde en todos los pasos: `noche` (19 + 85 pantallas, 5 tamaños, 38 comparaciones, 335,8 s), `movimiento` (27 pasos, 53,2 s), `logo`, rediseño, federación y `carga-movil` (5305 KB; 3,4 s hasta verse). Las capturas de esa corrida están en `capturas-ci` (303 imágenes en `noche/`, entre ellas las 38 comparaciones); se volvieron a mirar las de las pantallas tocadas en esta revisión.

## 11. Peso y carga

- Al abrir en el celular: **5305 KB** (límite 5350, sin cambios; la 13.0 mide 5343 KB en el CI) y, con la CPU 4 veces más lenta, 3,5 s hasta verse con el navegador de esta máquina y 4,2 a 4,6 s con el del CI armado acá (límite 9 s). En las máquinas del CI: 5,7 s en la primera corrida de esta rama (con 5302 KB, antes de la regla de los botones) y 5 s la 13.0.
- Cómo entra con todas las fotos nuevas: el inicio abre con `css/fifa.css` y `css/movimiento.css`; las hojas y los dibujos de cada área se piden al entrar y se adelantan con el juego quieto. Lo que queda del dibujo de la 12.x de pantallas ya rediseñadas pasó, sin cambiar una regla, a `css/mc12-carrera.css`, que se pide al salir del inicio (comprobado: la suma de las dos hojas es igual a la original, 2170 reglas, 0 de menos, 0 de más).
- En el celular todas las pantallas piden las fotos `-m`. Las hojas de las áreas se adelantan 5 s después de verse la app; las fotos del inicio que quedan debajo del pliegue se piden al primer gesto.
- `sw.js`: la lista de archivos está al día. La versión (`mc-13.0.0`) no se cambió: queda a tu criterio al publicar.

## 12. Decisiones tomadas y cosas para que definas

1. **Fotos de jugadores.** Las cartas y la ficha nuevas usan la foto del pack del usuario o las fotos de la guía. Las 751 fotos de `assets/jugadores` que la 12.x mostraba en la lista del plantel no se usan en las cartas ni en la ficha nuevas, porque la guía dice «foto del pack o `jugador-busto`». Si las querés ahí, es una línea (`FX.cara`, `js/fifa/fifa.js:120`). **¿Las sumo?**
2. **Textos de Cuenta.** El objetivo dice «JUGÁ ONLINE» e «Iniciar sesión · Crear cuenta»; la app dice «JUEGA ONLINE» e «Iniciar Sesión · Crear Cuenta» porque dos pruebas de comportamiento fijan esos textos (`tests/rediseno.mjs:64`, `tests/cuenta.mjs:93`). Cambiarlos es cambiar esas pruebas: lo dejo a tu decisión.
3. **Barra de abajo del celular.** Es translúcida al 94 % como en la maqueta (`maqueta.css:183`): lo que pasa por detrás se adivina apenas. Si la preferís opaca es un valor.
4. **Moneda.** El chip de caja de arriba dice «$21M» (texto del encabezado, igual que en la 13.0) y el resto de la app «€21 M» (formato del juego). No se tocó.
5. **Versión.** No se cambió el número de versión ni la del service worker.
6. **Modo claro.** No tiene objetivo; se conserva funcionando con los componentes nuevos.
7. **Se conserva lo que la maqueta no dibuja pero el juego tiene:** enlace «Cargar partida» en el inicio; botón del escudo en la barra; flecha de volver y ojo de la contraseña en Cuenta; menú ⋮ y enlaces Tabla / Calendario / Equipos / Ajustes en Torneos; en Fichajes la fila de sub-pestañas trae 3 destinos más que la maqueta (Ofertas, Renovaciones, Cedidos); enlaces Temporadas / Otras ligas / Internacional en Temporada; «Ver resumen» en el final abre la página completa del partido.
8. **Final del partido.** El botón dice siempre «Continuar» (hace lo mismo que el botón principal de la 13.0, que cambiaba de texto). El final aparece cuando termina la vista 2D, también en los partidos sueltos de torneos y ligas online.
9. **Noticias.** Los contadores del posteo (comentarios, compartidos, me gusta, «hace N h») son los que ya mostraba la 13.0, derivados del id de la nota. No son datos reales ni lógica nueva.
10. **Colores al pasar el mouse** (botones, filas, pestañas): valen siempre, también con el movimiento apagado, porque no son movimiento. La prueba de diseño captura con el mouse fuera de la pantalla, como las objetivo.
11. **Pantallas sin barras** (nueva carrera, cargar partida, personalizar, ajustes sin carrera): llevan la barra de arriba del inicio, como la maqueta; en el celular, con la flecha de volver.
12. **Detalles chicos por pantalla.** Fichajes en vertical no lleva la estrella en la lista (la objetivo no la tiene; se sigue desde la negociación) y la lista trae 30 filas con «Mostrar más». En Finanzas, el botón «Entreno» va dentro del mosaico Academia y «Compromisos ›» / «Contratos ›» son enlaces de cabecera. En Noticias hay una flecha «Siguiente» en la cabecera del posteo (sin ella no se llega a las notas 5 en adelante en horizontal) y el renglón del último correo no va (se llega por Bandeja). En Tácticas no va «Instrucciones por jugador» (está en la ficha del plantel). Resultados en vertical no muestra la columna derecha, igual que la Tabla objetivo.

## 13. Límites

- No se probó en un teléfono de verdad. Lo de celular se verificó en los 5 tamaños con el emulador de Chromium (el actual y el 130 del CI) y, las 19 pantallas objetivo, también con WebKit 26.6 de Playwright. Ese es el motor de Safari, pero no es un iPhone: no tiene sus barras ni su teclado, y trae una barra de desplazamiento clásica de 9 px que los teléfonos no tienen (para esa pasada se ocultó). La lista de lo que hay que sentir en el aparato está en la sección 8.
- En ese WebKit quedaron dos cosas sin poder mirarse. La perspectiva de la cancha de Plantel y de Tácticas: ese navegador de prueba dibuja plano cualquier `perspective` al sacar la captura (también en una página mínima de control), aunque las medidas que calcula son las mismas que en Chromium. Y las 13 pantallas que necesitan sesión (cuenta y online): el inicio de sesión simulado de la prueba no funciona ahí. Las otras 72 del resto de la app sí se abrieron y pasaron en horizontal y vertical.
- No se probó en Firefox.
- Las comparaciones juzgan estructura, colores, tamaños y fotos. Los textos y números difieren porque son los del juego.
- Si la red tarda, la primera entrada a un área puede aparecer sin su movimiento de entrada (la pantalla espera a su hoja y entra quieta). No frena al usuario.
- Los tres últimos agentes de área (partido, cuenta, online) se detuvieron antes de terminar su verificación; esas áreas se cerraron después con la prueba de diseño en 1280x720 y 390x664 y con la pasada final.
