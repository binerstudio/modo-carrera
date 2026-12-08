# Modo Federación (12.24.1)

Un modo de juego aparte del modo carrera: dirigís la federación de fútbol de un país.
Se trabajó en la rama `modo-federacion`. Nada pasó a `main`.

- **Vista previa:** https://modo-federacion.carreramod0.pages.dev
- **CI:** https://github.com/binerstudio/modo-carrera/actions/runs/47937657460 · **verde** (commit `bc66cff`)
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

Resultados de la corrida del CI (commit `bc66cff`, 655 s). Cada corrida crea partidas nuevas, así que los
campeones y los clubes cambian de una corrida a otra; lo que se verifica es siempre lo mismo.

| # | Prueba | Resultado |
|---|---|---|
| 1 | 5 temporadas simuladas sin errores: Argentina normal/medio, Uruguay principiante/bajo, España experto/alto y Paraguay leyenda/medio. Cada temporada se verifica: nadie repetido ni perdido, cada división con los equipos de su formato y los descensos de cada frontera cumplidos | OK · 0 problemas · ascensos+descensos por temporada: Argentina 32, España 34, Uruguay 6, Paraguay 4 · 79-334 KB por partida |
| 1 | Consecuencias: Bolivia en leyenda/bajo sin hacer nada | OK · despedida tras 4 temporadas (junta 45→34→22→10→0); después no deja seguir |
| 1 | La dificultad y el desarrollo cambian presupuesto, nivel y exigencia | OK · Argentina 112/107/73,7 M€, nivel 68,2/71,2/73,7, junta 75/65/45 % |
| 2 | Crear un club (Argentina): colores, estadio y plantel ficticio de 25 con los 4 puestos; queda pendiente y entra en la 1ª recién la temporada siguiente. No deja usar el nombre de un club real | OK |
| 2 | Crear una división (nivel 5, 8 clubes: los sin división y amateurs nuevos) | OK · jugó con 8 y tuvo 8 ascensos y descensos con el nivel de arriba |
| 2 | Dividir la 1ª en zonas | OK · Zona A 15 y Zona B 15, 14 PJ cada una, campeón por zona |
| 2 | Desafiliar un club | OK · sale al cerrar la temporada y queda en el registro |
| 2 | Votación que rechaza un cambio: liga cerrada en la 1ª | OK · rechazada 60 a 123 (la 1ª vota a favor y vale doble; abajo en contra); no se aplicó y sigue como rechazada |
| 2 | Forzar el cambio rechazado | OK · relación media 60→48,4, junta 65→62 |
| 2 | Fixture y tablas de la temporada siguiente (Argentina y Uruguay) | OK · cada división tiene temporada y fixture con todos sus clubes; cada fecha del Apertura tiene a los 16 una sola vez (15 fechas) |
| 2 | Apertura y Clausura con final (Uruguay) | OK · Apertura Nacional, Clausura Peñarol → final → campeón Peñarol |
| 2 | Descenso por promedios (3 temporadas) | OK · bajaron justo los 2 peores promedios (Cerrito, La Luz) y subieron 2 |
| 2 | Promoción | OK · se jugó (ganó Huracán de Montevideo) |
| 2 | Liga cerrada entre la 2ª y la 3ª | OK · 0 ascensos y descensos entre esos niveles; entre 1ª y 2ª siguieron |
| 2 | Playoffs en la 2ª | OK · Liga → Playoffs, campeón Progreso |
| 2 | Cupos de la temporada siguiente | OK · Libertadores Peñarol, Montevideo Wanderers y Nacional; Sudamericana (copa) Cerro; Sudamericana Defensor Sporting y Boston River (no repite clubes ya clasificados) |
| 2 | Copa con todas las divisiones en cancha neutral | OK · 40 clubes de los 3 niveles, sede neutral, campeón Cerro |
| 2 | Cupo de extranjeros y cambios (1ª: 3 extranjeros y 3 cambios) | OK · máximo 3 extranjeros y 3 cambios en la 1ª; la 2ª, con 5, usó 5; 0 violaciones |
| 2 | Quita de 6 puntos | OK · la tabla pasa de 0 a −6 al momento |
| 2 | Reparto de TV que cambia las finanzas (Chile, misma partida duplicada) | OK · por mérito: 1º 1,15 M€ y último 0,07 M€; igualitario: 0,61 cada uno; caja del último 2,5 vs 3 M€ |
| 2 | Exportar e importar una plantilla | OK · 2,9 KB; un archivo inválido se rechaza; importada en otra partida, pasa por votación y rige la temporada siguiente: la 1ª se llama Liga Austral, con fase regular → segunda fase y 3 descensos |
| 3 | Desde el inicio: asistente → Uruguay → partido de la selección con el v3 (MCPartido, el mismo del modo carrera) | OK · Uruguay 4-0 Jamaica (Copa América 2028), Elo 1668→1674, vuelve a la federación |
| 4 | Brasil: Eliminatorias y Mundial 2030 | OK · 12 partidos de Eliminatorias; Mundial de 48 selecciones, Brasil jugó 8 partidos |
| 5 | Proyectos (con y sin, misma partida) | OK · nivel de la 1ª 72,4 vs 69,9; juveniles top 5 62 vs 59,5; cuestan plata |
| 6 | Guardar y cargar (se recarga la página) | OK · la federación vuelve igual; presentación con Continuar y Nueva |
| 6 | Nube (servidor simulado con las reglas de la tabla) | OK · 25 KB comprimida, vuelve igual |
| 6 | Partida guardada con la versión anterior del modo (archivo real en `tests/referencias/federacion-v1.json`) | OK · se migra con los mismos clubes y juega 2 temporadas más |
| 6 | La carrera guardada (River Plate) no cambia | OK |
| 7 | Ningún panel del modo carrera (conferencias, celebraciones, avisos, sorteos) | OK |
| 7 | Ningún botón muerto: cada botón de 34 pantallas y pestañas, incluidas todas las del editor | OK · 570 botones, 0 muertos |
| 8 | 40 pantallas × 5 anchos × oscuro y claro: nada se sale, una fila de pestañas, dorado solo en la acción principal, sin texto diminuto, 0 errores de JavaScript | OK · 400 capturas en `capturas-ci/federacion/` |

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

Corrida https://github.com/binerstudio/modo-carrera/actions/runs/47937657460: **36 pasos en verde**, entre ellos los del
modo carrera (motor v3, divisiones, etapas 4-7 y A-D), los del motor de formatos (etapa 6, integración, núcleo
online), la carga en el celular, la actualización automática, el Modo Federación y las carreras guardadas con la
**12.2.2** y la 12.6.0. Los 8 pasos que figuran como saltados son los que solo se corren a mano (Supabase real, 2D
largo, etc.).

En el primer intento falló "Motor v3 en el juego": el partido en vivo llegó al minuto 2 en 6 segundos y la prueba
pide 3. Es un tema de velocidad de la máquina del CI. Acá la misma prueba llega al minuto 15, y ese partido no usa
nada del modo Federación. Se relanzó el trabajo sin cambiar nada y pasó todo.
