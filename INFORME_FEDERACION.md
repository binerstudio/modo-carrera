# Modo Federación (12.24.1)

Un modo de juego aparte del modo carrera: dirigís la federación de fútbol de un país.
Se trabajó en la rama `modo-federacion`. Nada pasó a `main`.

- **Vista previa:** https://modo-federacion.carreramod0.pages.dev
- **CI:** CI_LINK
- **Capturas** (40 pantallas × 390/430/1280/1440/1920 px × oscuro y claro = 400): rama `capturas-ci`, carpeta `federacion/`.

## Parte 1 · Presentación, asistente y pantalla principal

| Parte | Qué hace |
|---|---|
| Presentación | En el inicio, FEDERACIÓN muestra qué es el modo y "Comenzar". Si hay una federación guardada: "Continuar", "Nueva federación" y la lista de partidas, incluidas las de la nube si iniciaste sesión. |
| Asistente (4 pasos) | 1) Federación: los 187 países con liga, con buscador. 2) Duración, dificultad y desarrollo inicial. 3) Objetivos. 4) Resumen y "Comenzar proyecto". |
| Pantalla principal | Ranking mundial, reputación, desarrollo, presupuesto, la próxima fecha FIFA y las secciones. |

## Parte 2 · Editor de Ligas del País

Todo se juega de verdad con el motor de formatos del juego (`js/competiciones/formatos.js`). Ese motor se amplió
con opciones nuevas: las ligas y copas de la carrera siguen jugándose igual. Las partes nuevas están en
`js/federacion/ligas.js` (motor) y `js/federacion/editor.js` (pantallas).

| Parte | Qué se puede hacer |
|---|---|
| Pirámide | Niveles y zonas. Agregar y borrar divisiones, subirlas o bajarlas de nivel, fusionarlas y dividirlas en 2 a 4 zonas (parejas por nivel). Ligas de reserva y Sub-20 conectadas a cada división; las juveniles mejoran a los juveniles de la federación. |
| Formatos | Torneo largo; Apertura y Clausura, con o sin final (la Clausura invierte las localías); liga + playoffs; grupos + eliminación; fase regular y después fase campeonato/descenso (los puntos se arrastran todos, la mitad o ninguno). De 1 a 3 ruedas, desempates en el orden que elijas, y puntos 3-1-0, 2-1-0, con bonus o con penales tras empate. |
| Ascensos y descensos | Por tabla o por promedios (de 1 a 5 temporadas). Promoción (1 a 3 series), reducido, final entre zonas y liga cerrada. Se pueden combinar. Cada frontera entre niveles se edita aparte y el editor avisa si una combinación no cierra. |
| Cupos | A las copas internacionales: por puesto de una tabla, por campeón de copa, del Apertura o del Clausura, con repechaje opcional. Si un club ya clasificó, el cupo pasa al siguiente. |
| Copas nacionales | Crear, editar y borrar copas: eliminación directa, grupos o liga; con qué niveles se juega, incluso todas las divisiones; partido único o ida y vuelta; final con sede local, final neutral o todo en cancha neutral; premio. También la supercopa. |
| Clubes | Crear (nombre, ciudad, colores, escudo genérico en SVG, estadio, capacidad y plantel ficticio), editar, desafiliar, fusionar, refundar en la última división, mover de división y sancionar: quita de puntos (rige en la tabla de inmediato), partidos sin público o descenso administrativo. |
| Reglas por división | Extranjeros en el plantel y en cancha, cambios, tamaño del plantel, juveniles obligatorios, tope salarial o fair play financiero (si un club queda en rojo, arranca con 3 puntos menos), VAR (anula goles, con costo), mercado de invierno y amarillas para suspensión. El simulador las respeta: elige el once con el cupo de extranjeros y hace los cambios permitidos. |
| Calendario | Temporada europea o anual, fechas libres en las fechas FIFA, partidos entre semana y clásicos en una fecha fija. |
| Economía | Derechos de TV por división, reparto por mérito, igualitario o mixto, premio al campeón y al ascenso, castigo por descenso y patrocinador con nombre comercial. La plata cambia la fuerza de cada club, dentro de los topes. |
| Identidad e historia | Nombre, sigla, colores, forma del logo y nombre comercial de cada división y copa. Historia por temporada: campeón, subcampeón, campeones del Apertura y el Clausura, goleador, ascendidos y descendidos. |
| Plantillas | Exportar la estructura completa a un archivo, importarla en otra partida y volver al formato real del país (sale de los datos de divisiones del juego). |
| Votación | Los cambios grandes los votan los clubes, y cada uno vota según su interés y su relación con la federación. La 1ª vale doble. Un cambio rechazado se puede forzar: los que votaron en contra bajan 12 puntos de relación, todos bajan 2 y la junta baja 3. |
| Cambios pendientes | Todo lo estructural queda en esa pantalla y rige desde la temporada siguiente. Se aplica al cerrar la temporada, después de los ascensos y descensos, y cada división queda con la cantidad de equipos de su formato. |

## Parte 3 · El resto de las secciones

Selección nacional (convocatoria, alineación, partidos con el v3, juveniles y torneos), fútbol juvenil,
infraestructura, competiciones, relación con los clubes, objetivos, ranking mundial y reputación, presupuesto e
historial. Todo funciona con el modelo nuevo de ligas. El presupuesto separa "Derechos de TV de la selección",
"Derechos de TV de las ligas" y "Reparto de TV a los clubes", y suma los premios, el VAR y los patrocinios de
cada división.

**Guardado:** cada partida se guarda aparte en el dispositivo (`mc_fed_<id>`). Con sesión iniciada, también en la
nube (tabla `federaciones` con RLS). No toca las carreras guardadas. Las federaciones guardadas con la versión
anterior del modo se migran solas al abrirlas.
**Datos:** clubes, ligas, jugadores y selecciones son los del juego. Lo que se crea es ficticio: los clubes
amateurs que completan una división nueva usan nombres genéricos con ciudades reales del país y nunca el nombre de
un club real. Se usa "Ranking mundial", no "Ranking FIFA".

## Pruebas (`tests/federacion.mjs`)

RESULTADOS

## Arreglos que salieron de las pruebas

- Final entre zonas: con ascensos directos por zona, un mismo club podía subir dos veces (por la tabla y por la
  final). Ahora la final la juega el primero que no subió directo (`formatos.js` y su copia del servidor online,
  que siguen idénticas).
- Promedios: la temporada en curso se contaba dos veces al cerrar. Ya no.
- Economía: con el reparto de TV a los clubes, Paraguay en Leyenda terminaba despedido en la 4ª temporada.
  Se equilibró: la TV de la selección quedó en 22 % del presupuesto base y el reparto de TV a los clubes en el
  70 % de lo que entra por las ligas. Paraguay en Leyenda juega las 5 temporadas.
- "Dividir en zonas" abría una ventana del navegador para preguntar cuántas zonas. Ahora se elige con un
  selector en la pantalla.

## CI (todas las pruebas)

CI_RESUMEN
