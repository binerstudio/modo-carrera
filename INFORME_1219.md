# MODO CARRERA 12.19.1 · Arreglos del online y de la vista en computadora

## 12.19.1 · URGENTE: el partido del torneo y del online es el del modo carrera

**Qué pasaba (el video):** el torneo personalizado abría un visor propio de la cinta del v3: una cancha con puntitos numerados, y el reloj quedaba en 1'. No era el partido del modo carrera.

**Qué cambié:**
- **Borré la vista de puntitos** del torneo y del online: el código del visor (`abrirVisor`, `MCVisorV3`) y sus estilos.
- **Un mismo componente para cualquier partido:** `js/partido2d/partido-aparte.js` (`MCPartido.jugar`). Monta la MISMA pantalla del partido de la carrera (`#match`, con las mismas funciones `createMatch`, el v3 en vivo y `js/partido2d/vista2d.js`), con todo lo de la carrera:
  - figuras, camisetas de cada club, árbitro, pelota con sombra y estadio;
  - gráfica de TV, carteles, festejos, repeticiones y escena final;
  - pantalla completa, las 4 cámaras y las velocidades;
  - cambios, tácticas y el menú Partido completo / Mejores jugadas / Simular partido.
- **Cómo funciona:** mientras dura el partido se arma una carrera *en memoria* con los dos clubes, sus planteles (once y banco en el orden del equipo), las tácticas completas y los roles (capitán, penales, tiros libres, córners). Esa carrera no se guarda nunca. Al salir vuelve todo como estaba: la carrera real, la pantalla y lo guardado.
- **Torneo personalizado:** ▶ → previa → JUGAR abre la pantalla del partido. Se juega en vivo, con cambios y tácticas, y el resultado queda guardado en el torneo. El botón de arriba dice "‹ Volver al torneo".
- **Liga online:** el partido lo decide el servidor. Se juega en vivo con sus mismos equipos, su semilla y la matemática determinista, así que el resultado en vivo es el del servidor. Los cambios y la táctica se eligen antes, en Plantilla: durante el partido no se pueden tocar, porque darían otro partido. "Ver el partido" lo vuelve a abrir en la misma pantalla.
- **El reloj:** lo mueve el mismo motor de la carrera, así que corre y termina igual que en la carrera.
- **La cabecera** del partido muestra el nombre del torneo o de la liga.

**Prueba nueva:** `tests/partido-igual.mjs`, en el CI. Juega en vivo, en un navegador real, tres partidos hasta el final: uno del modo carrera, uno de torneo personalizado (creado con el asistente, ▶ → JUGAR) y uno de liga online (armado con el núcleo del servidor y abierto como lo abre la liga). Controla:
- que los tres tengan la misma pantalla: cancha 2D, las 4 cámaras, pantalla completa, velocidades, pestañas y el mismo tamaño de cancha;
- que aparezca el menú de la carrera;
- que no exista la vista de puntitos;
- que el reloj avance y llegue al 90;
- que el resultado del torneo quede guardado y que el del online sea igual al del servidor;
- que no quede ninguna carrera abierta ni nada guardado de más.

Capturas en `capturas-ci`: `partido-<carrera|torneo|online>-<tv|seg|cen|tac>.png` y la comparación lado a lado `comparar-partido-<cámara>.png`.

**Resultados (en esta máquina):**

| Prueba | Resultado |
|---|---|
| `tests/partido-igual.mjs` | OK. La carrera terminó en 90+7 (2-2). El torneo terminó en 90+4 (2-0) y quedó guardado en el torneo (motor v3, jugado en vivo). El online dio 2-1 en vivo, igual que el servidor (2-1). La misma pantalla en los tres y sin puntitos. |
| `tests/ligas-real.mjs` (Supabase real, 3 usuarios temporales, ya borrados) | OK. Un partido real de la liga se jugó en vivo en la pantalla de la carrera (Partido completo y después x4) hasta 90+8. Dio 1-3, igual que el servidor. Las jornadas 2 y 3 se jugaron desde la pantalla del partido. |
| `tests/ligas.mjs` | OK. El partido de A se jugó en la pantalla de la carrera con los datos del servidor, llegó a 90+8 y quedó verificado. |
| `tests/zona-torneo.mjs` | OK. 32 equipos hasta el campeón con ▶ en la pantalla del partido. El equipo editado (once, 4-4-2, Contraataque y pateador) se respeta en el partido en vivo. Ningún botón muerto (279 de 303; el resto, deshabilitados o ya elegidos). |
| v3 en el juego, marcador y reloj, rediseño, online sin cuenta, núcleo online, escritorio | OK. |


Rama: `online-ligas`. Nada pasó a `main`.

## A) Computadora

**Causa del inicio roto (el video):** en pantallas de 760 px o más, el CSS del inicio ponía `--u:1.45` **sin unidad**. Todas las medidas `calc(N * var(--u))` quedaban inválidas: los íconos SVG ocupaban todo su contenedor (corona, escudo, copa, globo) y los textos y botones caían al tamaño por defecto. Ahora `--u` tiene unidad.

Diseño de escritorio (1024 px o más):
- Inicio centrado con un ancho máximo de 1100 px.
- Portada con el texto y los botones a la izquierda y el ícono a la derecha.
- Título de 40 px y botones de 56 px.
- Los 4 modos en una fila de tarjetas medianas.
- Ligas en grilla.
- Todos los SVG del inicio con tamaño fijo.

Otras pantallas:
- **Online:** a tamaño de escritorio (~1100 px, texto ~17 px, botones ~50 px).
- **Cuenta:** algo más grande.
- **Partido:** antes, en una compu de 800 px de alto la cancha quedaba cortada abajo y había que bajar con el scroll. Ahora el ancho del partido se ajusta al alto de la ventana.

Prueba nueva `tests/escritorio.mjs` (en el CI): cubre 27 pantallas a **390, 430, 1280, 1440 y 1920 px** (inicio con los 4 modos, cuenta, torneos, partido y todo el online). En cada una controla:
- que ningún SVG pase de 420 px;
- que ningún texto quede por debajo de 9,5 px;
- que nada se salga de la pantalla ni haya scroll horizontal;
- en la compu, el inicio con ancho máximo, los modos en fila, el ícono a la derecha, el título de 28 px o más y los botones de 48 px o más;
- que la cancha del partido entre entera.

**Resultado: OK.** Capturas en `capturas-ci`: `pantalla-<ancho>-<pantalla>.png`.

## B) Modo Carrera Online

1. **Vender.** En Mercado → Vender y en la Plantilla (botón 💰 en cada jugador) se puede poner un jugador en venta o a préstamo con el precio que pedís.
   - **Buscar compradores:** clubes de la IA de tu liga y de todo el mundo hacen ofertas.
   - Las ofertas, de participantes o de la IA, se pueden **aceptar ("Vender"), rechazar o contraofertar**.
   - Las contraofertas van **por turnos**, hasta 3 rondas. Cuando del otro lado está la IA, responde en el momento.
2. **Comprar en todas las ligas.** Fichajes tiene dos fuentes: "En la liga" y "Todo el mundo" (326 ligas, 100 800 jugadores), con filtros por liga, país, posición, edad, GRL y precio.
   - El servidor valida cada compra contra un **catálogo del mundo** (tabla `mundo_jugadores`, cargada desde `data/online/catalogo-NN.json`). Nadie puede inventar un jugador ni cambiarle el GRL.
3. **Negociación con probabilidades** (`js/mercado/probabilidad.js` y `privado.decidir_ia` en SQL: la misma fórmula).
   - El club calcula un precio de referencia: valor × importancia (figura / titular / suplente) × años de contrato × edad × economía × rival directo.
   - P(aceptar) = 1/(1+e^(−(oferta/referencia − 1)/0,07)). Si no acepta, contraoferta o rechaza.
   - **También en el modo carrera.**
   - En 100 ofertas al valor de mercado: carrera 43 aceptadas / 40 contraofertas / 17 rechazadas; servidor real 32 / 37 / 31.
4. **Jornadas.** No es un problema de permisos: contra el servidor real, los 3 participantes jugaron su partido en las jornadas 1, 2 y 3, también desde las pantallas. En tu liga "Majon ran", los otros dos participantes **nunca llegaron a mandar el pedido** de la jornada 2 (los registros del servidor no lo muestran). El bloqueo estuvo en el juego. Lo reforcé así:
   - al volver a la app se recarga la liga y se reconecta el tiempo real (el celular lo corta en segundo plano);
   - el tiempo de espera de la función del servidor pasa de 15 a 60 s (estaba mal pasado: siempre era 15 s);
   - se puede jugar también desde el Calendario;
   - el voto de "avanzar" va aparte de "mandé la alineación" (antes usaban el mismo dato y votar ocultaba el botón de jugar).
5. **Tabla y resumen de la jornada.** Cuando termina una jornada, a cada participante se le actualizan la tabla, los resultados y las estadísticas por tiempo real. Al entrar ve el **resumen de la jornada** con los resultados y la tabla.

## C) Simulador: qué revisé y qué encontré

Prueba nueva `tests/v3-revision.mjs` (en el CI). Recorre la grabación de 6 partidos completos, 178 680 cuadros a 5 por segundo:

| Qué se mide | Resultado |
|---|---|
| Jugadores que se teletransportan (más de 13 m/s) | **0** |
| Pelota que salta (más de 40 m/s) | **0** |
| Jugadores encimados más de 1 s | **0** |
| Pelota lejos del pie del que la conduce | **0** |
| Arquero a más de 35 m de su arco con la pelota en su mitad | **0** |
| Festejos: alguien fuera de la cancha | **0** |
| Entretiempo | cambio de lado con corte y fundido en el 2D (no se ve el salto) |

Viendo el partido (capturas de la cancha, mejores jugadas, festejos, córners y atajadas en `capturas-ci`), el error claro que encontré y arreglé es **la cancha cortada en la compu** (sección A). Lo que vi y no es un error, pero podés querer cambiar:
- La tarjeta que presenta una jugada de gol muestra el resultado de antes del gol ("13' · GOL · MAN 0-0 ARS").
- En un partido, el saque del medio después de un gol tardó 39 s (en los demás, 10 a 18 s).
- En los festejos, los jugadores llegan hasta los carteles de publicidad (dentro de los 6 m de la línea).

No toqué la calibración de resultados. La prueba del motor v3 (300 partidos) sigue OK.

## Pruebas

| Prueba | Resultado |
|---|---|
| `tests/ligas.mjs` (CI, 3 usuarios, servidor simulado con el núcleo y la fórmula reales) | OK: jornadas 2 y 3 jugadas por cada participante con la tabla actualizada para todos y el resumen de jornada; venta entre usuarios con contraoferta; venta a la IA por pantalla; compras en España y Brasil; jugador inventado rechazado; 100 ofertas (34/43/23); préstamo con contraoferta. |
| `tests/ligas-real.mjs` (Supabase real, 3 usuarios temporales, ya borrados) | OK: jornadas 2 y 3 (tabla con 12 y 18 partidos jugados para los 3); contraoferta por turnos (sin turno: rechazado); venta a la IA (3 clubes interesados); compras en Betis (España) y Botafogo (Brasil); partidos v3 re-simulados iguales en el navegador; repetición verificada. Además, el tick real simuló una jornada vencida. |
| `supabase/tests/negociacion.sql` | 100 ofertas: 32 aceptadas / 37 contraofertas / 31 rechazadas (24 ligas). |
| `tests/mercado.mjs` (carrera) | OK, con 100 ofertas al valor de mercado: 43 / 40 / 17. |
| `tests/escritorio.mjs` | OK en 390, 430, 1280, 1440 y 1920 px. |
| `tests/v3-revision.mjs` | OK (ver tabla de arriba). |
| Rediseño, online sin cuenta, núcleo online, motor v3 | OK. |

## Supabase

Ya aplicado:
- Migración `20261203120000_online_mercado.sql`: catálogo, columnas nuevas, funciones del mercado, voto aparte y RLS. La tabla del catálogo es de solo lectura para usuarios con sesión.
- Catálogo cargado: 100 800 jugadores.
- Función `liga-online` versión 6.

Para cargar o actualizar el catálogo, si cambian las ligas del juego:
1. `node tools/catalogo-online.mjs`
2. Subir los cambios.
3. En SQL: `select net.http_get('https://cdn.jsdelivr.net/gh/binerstudio/modo-carrera@<commit>/data/online/catalogo-NN.json')` por cada parte, y después `select privado.cargar_catalogo(NN, <id>)`.

Pendiente de tu lado: activar **Leaked password protection** en Authentication.
