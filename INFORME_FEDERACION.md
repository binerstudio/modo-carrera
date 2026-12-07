# Modo Federación (12.24.0)

Nuevo modo de juego, aparte del modo carrera: dirigís la federación de fútbol de un país.
Rama `modo-federacion` (sale de `mc-d`, con el arreglo de las conferencias y su CI en verde). Nada pasó a `main`.

- **Vista previa:** https://modo-federacion.carreramod0.pages.dev
- **CI:** https://github.com/binerstudio/modo-carrera/actions/runs/47875415870 (en curso al escribir esto)
- **Capturas** (28 pantallas × 390/430/1280/1440/1920 px × oscuro y claro): rama `capturas-ci`, carpeta `federacion/`.

## Qué hay

| Parte | Qué hace |
|---|---|
| Presentación | En el inicio, FEDERACIÓN ya no dice "Próximamente". Muestra qué es el modo, sus 8 funciones y "Comenzar modo Federación". Si hay una federación guardada: "Continuar" y "Nueva federación", y la lista de partidas (y las de la nube, con sesión). |
| Asistente (4 pasos) | 1) Federación: los 187 países con liga en el juego, con buscador y bandera. 2) Duración 5/10/15/∞, dificultad Principiante/Normal/Experto/Leyenda y desarrollo inicial Bajo/Medio/Alto. 3) Objetivos: ranking mundial, clasificar al Mundial, divisiones locales, fútbol juvenil e infraestructura. 4) Resumen y "Comenzar proyecto". |
| Pantalla principal | Bandera, nombre y temporada. Ranking mundial, reputación, desarrollo y presupuesto. Tarjeta con la próxima fecha FIFA (avanzar, jugar o simular el partido, simular la temporada, cerrar la temporada). Las 8 secciones y la barra de abajo: Inicio, Selección, Ligas, Proyectos, Historial. |
| Selección Nacional | Convocatoria de todas las ligas (filtros por puesto, liga local, exterior y Sub-23), alineación, formación y estilo. Partidos con el MISMO partido del modo carrera (v3, MCPartido), calendario de fechas FIFA, Sub-23/Sub-20/Sub-17 con los juveniles de la federación, y los torneos de la etapa C (Eliminatorias, copas continentales, Nations League, Mundial). |
| Ligas del País ("modo dios") | Todas las divisiones del país, con tablas. Agregar, sacar y mover equipos; crear clubes (nombre, ciudad, colores, escudo genérico en SVG, estadio, capacidad y plantel generado con jugadores ficticios); crear, renombrar y borrar divisiones; cambiar el formato (liga o liga + playoff, ruedas, cantidad de equipos, descensos, playoff por el último ascenso), que rige desde la temporada siguiente. Ascensos y descensos en toda la pirámide. |
| Fútbol Juvenil | Academias (5 niveles), plan de talentos (bajo/medio/alto) y juveniles nuevos cada temporada según la inversión. Crecen, juegan en clubes del país y egresan a los 23. |
| Infraestructura | 8 proyectos con costo (en cuotas), duración y efecto real: nivel de los clubes por división, calidad y cantidad de juveniles, reputación e ingresos. Como mucho 3 a la vez. |
| Competiciones | Copa nacional (eliminación directa con 1ª y 2ª) y supercopa, que se pueden apagar; torneos propios de la federación (eliminación, liga o grupos), editables y pausables. |
| Relación con Clubes | Satisfacción por club y por nivel. El calendario, el reparto de TV, las cesiones a las juveniles, los proyectos compartidos y los cambios en las ligas la suben o la bajan. Cuenta para las cuotas y para la junta. |
| Proyectos y Objetivos | Objetivos a corto, mediano y largo plazo con su avance. La junta los evalúa al cerrar cada temporada; si su confianza cae a 8 % o menos, o se cierran temporadas en rojo de más, te despiden. |
| Ranking y Reputación | Ranking mundial calculado con los resultados de las selecciones del juego (Elo de la etapa C), puesto en la confederación, gráfico de evolución (SVG) y reputación. |
| Presupuesto | Ingresos (patrocinios por reputación, TV por nivel de la liga, cuotas de los clubes, premios de las selecciones) y gastos (sueldos, academias, plan juvenil, proyectos). En rojo: baja la junta y la reputación y los proyectos se frenan una temporada. |
| Historial | Temporadas pasadas con campeones de cada liga, copas, títulos y torneos de las selecciones, juveniles, ascensos y descensos, objetivos y saldo; gráfico del ranking. |

La dificultad y el desarrollo inicial cambian el presupuesto, el nivel de los clubes y lo que exige la junta
(Argentina: principiante/bajo 112 M€, nivel 68,2, junta 75 %; normal/medio 107 M€, 71,2, 65 %; leyenda/alto 73,7 M€, 73,7, 45 %).

**Guardado:** partida propia (`mc_fed_<id>` en el dispositivo; con sesión, también en la nube, tabla `federaciones`
con RLS: cada usuario solo ve y escribe lo suyo, hasta 10 partidas). No usa ni toca las carreras guardadas.
**Datos:** clubes, ligas, jugadores y selecciones son los del juego. Lo que se crea (clubes, juveniles, planteles
de clubes nuevos) es ficticio: los nombres combinan nombres y apellidos comunes del país sin repetir nombres reales completos.
**Textos:** "Ranking mundial" en lugar de "Ranking FIFA".
**Arranque:** los archivos del modo se cargan al tocar FEDERACIÓN (el service worker los guarda igual para usarlos sin internet), así la app no pesa más al abrir.

## Pruebas (`tests/federacion.mjs`)

| # | Prueba | Resultado |
|---|---|---|
| 1 | 4 federaciones de distinto nivel y dificultad (Argentina normal/medio, Uruguay principiante/bajo, España experto/alto, Paraguay leyenda/medio), 5 temporadas cada una, con una gestión mínima. Cada temporada: cada división con la cantidad de su formato, nadie repetido ni perdido, los descensos del formato cumplidos | OK · 0 problemas · ~3,5-4,3 s por federación · 36-55 KB por partida |
| 1 | Consecuencias: Bolivia en leyenda/bajo sin hacer nada | OK · despedida tras 4 temporadas (junta 45→34→22→10→0); después no deja seguir |
| 1 | La dificultad y el desarrollo cambian presupuesto, nivel y exigencia | OK |
| 2 | Modo dios: sacar y agregar equipos; crear un club (colores, estadio, plantel de 25 con los 4 puestos); no deja usar el nombre de un club real; crear una división nueva abajo de todo | OK |
| 2 | Formato de la 1ª: 31→20 equipos, ida y vuelta→una rueda, bajan 4. La temporada en curso se juega con el formato viejo (31 equipos, 30 PJ; bajan 11 y no sube nadie). La siguiente con el nuevo: 20 equipos, 19 PJ, bajan exactamente los 4 últimos de la tabla y suben 4 | OK |
| 3 | Desde el inicio: FEDERACIÓN → NUEVA → asistente → Comenzar proyecto (Uruguay); partido de la selección con el v3 (Copa América 2028) jugado con MCPartido; el resultado vuelve, cambia el Elo y sigue el próximo partido | OK |
| 4 | Brasil (no es sede): Eliminatorias CONMEBOL y Mundial 2030 (48 selecciones) jugados en las fechas FIFA | OK · 12 partidos de Eliminatorias; Mundial jugado (Brasil 8 partidos) |
| 5 | Proyectos (centros regionales, formación de entrenadores y alto rendimiento juvenil): la misma federación con y sin proyectos | OK · un club 72→74,5 (sin proyectos 72); nivel de la 1ª 73,5 vs 71; juveniles top 5 62,7 vs 60,1; cuestan plata |
| 6 | Guardar y cargar: se recarga la página, presentación con Continuar y Nueva, la federación vuelve igual | OK |
| 6 | Nube: subir, borrar del dispositivo y bajar (servidor simulado con las mismas reglas de la tabla) | OK · 12 KB comprimida (32 KB sin comprimir), vuelve igual |
| 6 | La carrera guardada antes (River Plate) queda igual después de todo lo anterior | OK (se ignoran solo `world.mv` y `updated`, que la app cambia sola al abrir o guardar cualquier carrera, con o sin federación) |
| 7 | Ninguna conferencia, celebración, aviso ni sorteo del modo carrera aparece en la federación ni en su partido; `mdEnCarrera()` es falso | OK |
| 7 | Ningún botón muerto: se toca cada botón de las 22 pantallas/pestañas (sobre una copia que se restaura) | OK · 319 botones, 0 muertos |
| 8 | 28 pantallas × 5 anchos × oscuro y claro: nada se sale del ancho, una sola fila de pestañas, dorado solo en la acción principal, sin rayas doradas, sin texto diminuto, 0 errores de JavaScript | OK · 280 capturas |

Se corrigieron en el camino (encontrado por las pruebas): botones de formato con un `onclick` mal armado; la última
división no ajustaba su tamaño cuando se achicaban las de arriba (ahora absorbe y su formato pasa a la cantidad
real); la junta podía caer más de 12 puntos en una temporada (ahora tiene tope, para que siempre haya margen); clase
`.pos` de los importes que chocaba con una del juego (texto diminuto).

Otras pruebas que cambiaron: `tests/rediseno.mjs` esperaba "próximamente" en FEDERACIÓN; ahora espera la presentación
(CARGAR) y el asistente (NUEVA). `tests/carga-movil.mjs` no se tocó: falló una vez con 5417 KB por cargar el modo al
abrir la app; se pasó a carga al abrir el modo (5286 KB, límite 5350).

## CI (todas las pruebas)

Pendiente: se completa cuando termine la corrida del CI de arriba.
