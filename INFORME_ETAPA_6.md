# MODO CARRERA 12.12.0 · Etapa 6: contenido (formatos, clásicos, torneos personalizados, ligas por archivo)

- Rama: `etapa-6`, creada desde `main` (12.9.0, Etapa 5). No se pasó nada a `main`.
- Vista previa: **https://etapa-6.carreramod0.pages.dev**. La publica sola GitHub Actions → Cloudflare Pages en cada push a la rama.
- El CI pesado no se tocó. Todas las pruebas se corrieron a mano: el detalle está abajo.
- Versión **12.12.0**. Se saltean la 12.10 y la 12.11 porque ya las usan las ramas de las etapas de datos (`datos-ligas` y `datos-mundo`). Así no se pisan los números de versión ni las copias automáticas "Antes de actualizar a la versión…".

## Explicación corta

**1. Formatos reutilizables.** Hay un módulo nuevo, `js/competiciones/formatos.js`, donde cada competición se describe con un objeto de datos (descriptor). Hay cuatro tipos:

- liga, a una rueda, ida y vuelta o más;
- liga con playoffs;
- grupos + eliminación directa, con la variante de fase liga tipo Champions;
- eliminación directa, a uno o dos partidos, con final a uno o dos, alargue y penales.

El módulo también trae las reglas de **ascenso y descenso** (directos, por grupos y por playoff, incluida la promoción contra uno de arriba) y de **clasificación a copas internacionales**. Es un motor puro (no toca la carrera): arma el fixture, las tablas con desempates y las llaves con byes, y lo usan los torneos personalizados y las pruebas.

**2. Ligas y copas que ya existían, pasadas a esos formatos sin cambiar cómo se juegan.**

- El formato de cada una de las **189 ligas** ahora sale del catálogo de formatos. La función anterior quedó solo para una prueba que compara las 189 una por una: dan exactamente lo mismo. En el juego hay:

  | Formato | Ligas |
  |---|---|
  | Liga | 148 |
  | Liga con segunda fase dividida | 19 |
  | Liga con playoffs | 10 |
  | Liga con playoffs y Apertura/Clausura | 9 |
  | Liga con Apertura/Clausura | 3 |

- Las **copas**, continentales y nacionales, tienen su descriptor por código:

  | Código | Formato |
  |---|---|
  | `swiss` | fase liga de 36 + repechaje + octavos |
  | `swiss8` | fase liga + cuartos de final |
  | `g32`, `g16`, `g8` | grupos + eliminación directa |
  | `ko2` | eliminación directa a ida y vuelta |
  | `cup` | copa nacional a partido único con sorteo |
  | `final` | supercopas a partido único |

  Las fechas de cada copa salen de ahí. Con 376 casos probados dan igual que antes.
- Los **cupos de clasificación** a las copas internacionales también pasaron a datos (`MCFormatos.CLASIFICACION`): Champions por ranking, Libertadores y Sudamericana por país, AFC, CONCACAF y OFC. Las 14 copas de una carrera arman la misma lista de clubes que antes.
- Las copas en juego siguen sin alargue (penales directos), como hasta ahora. El alargue está disponible para los torneos personalizados y para las ligas nuevas que lo pidan.

**3. Clásicos.** Hay **282 clásicos reales** entre clubes que ya están en el juego, en `data/clasicos.js`, con la fuente de cada uno. Un clásico se juega distinto:

- **más intensidad y presión**: importancia del partido 1,35 como mínimo; el motor la usa para las faltas, las tarjetas y la tensión;
- **árbitro más estricto**: severidad +12%, con tope;
- **más tarjetas**: en la prueba, 4,2 amarillas por partido contra 3,2 con los mismos planteles cuando no es clásico;
- **estadio lleno** y **+1 M de taquilla** cuando sos local. Son valores genéricos, marcados como tales en la previa y en el aviso;
- **presión de la directiva**: +3 de confianza si lo ganás y −4 si lo perdés, además de lo de siempre.

Se marca con **"CLÁSICO"** en el calendario, en el rótulo del partido y en la previa. Los clásicos entre clubes de la IA también se simulan con más importancia.

**4. Torneos personalizados.** Se abren desde Inicio → "Torneos personalizados" y andan aunque no haya ninguna carrera. Elegís:

- nombre y formato (liga, liga con playoffs, grupos + eliminación o eliminación directa);
- cantidad de equipos, de 2 a 64;
- ida y vuelta, cuántos juegan el playoff, cuántos grupos y cuántos clasifican;
- cruces y final a uno o dos partidos, con alargue o penales directo, y llave sorteada o por orden;
- los clubes: cualquier club de cualquier liga, con buscador, o una liga entera de un clic, o "completar al azar";
- tu equipo, que queda resaltado;
- los premios para el campeón, el subcampeón y el tercero.

Se juega fecha por fecha o hasta el final, con tablas, resultados y llave. **No afecta la carrera**:

- se guarda aparte, en `mc_torneos_v1`; la carrera sigue en `modo_carrera_41` y la prueba verifica que no cambia ni un byte;
- los partidos se simulan con el mismo simulador de resultados del juego, según la fuerza de cada club;
- no se modifica ningún jugador.

**5. Ligas nuevas con un archivo de datos por liga.** Ver "Cómo agregar una liga" más abajo. Se probó con una liga de prueba cargada desde un archivo: temporada completa con su playoff y una carrera con uno de sus clubes.

## Qué tuve en cuenta (reglas de la etapa)

- **No se modificó ningún jugador.** Las ligas por archivo solo agregan clubes y jugadores nuevos. Los torneos personalizados no tocan planteles ni estadísticas.
- **Carreras guardadas**: no se agrega nada a la partida. Los clásicos se calculan al jugar y los torneos van en otra clave. La actualización desde la 12.2.2 y desde la 12.6.0 da 0 campos distintos.
- **Datos reales**:
  - Cada clásico viene de las listas de rivalidades de Wikipedia o del artículo propio del clásico. Solo se cargaron pares con los dos clubes en el juego, identificados sin ambigüedad: se descartaron los homónimos, como el Botafogo de Bahía en el clásico de Salvador.
  - Asistencia y recaudación por partido no existen en el juego: el "estadio lleno" y la taquilla de +1 M son valores genéricos y están marcados así.
- **Clásicos que no entraron**, aunque se buscaron:
  - No se pudieron verificar en Wikipedia con su artículo propio: Bayern–Dortmund (Der Klassiker), Porto–Sporting, Colo-Colo–U. de Chile, Huracán–San Lorenzo, Belgrano–Talleres, Botafogo–Flamengo, Nacional–Millonarios, CSKA–Spartak, Anderlecht–Brujas, AEK–Panathinaikos, Estrella Roja–Partizan y Deportivo–Celta. El artículo no existe con ese nombre o no se pudo bajar.
  - Falta uno de los dos clubes en el juego: Genoa–Sampdoria, Aston Villa–Birmingham, Hamburgo–St. Pauli, Lyon–Saint-Étienne, Beşiktaş con Galatasaray y Fenerbahçe, Club Africain–Espérance.

## Sobre las ligas de las etapas de datos

> **Actualización (12.13.0, rama `integracion`):** las ramas ya se juntaron y las divisiones de las etapas de datos usan estos formatos. Ver `INFORME_INTEGRACION.md`.

La rama sale de `main`, como pediste, y las etapas de datos (`datos-ligas` y `datos-mundo`, con las segundas divisiones y las primeras nuevas) todavía no están en `main`. Por eso **en esta rama no están esas ligas**.

Lo que sí quedó preparado:

- Las reglas de ascenso y descenso de esas etapas (`{sup, inf, bajan, suben, po}`) son exactamente las que entiende `MCFormatos.ascensos`.
- Sus divisiones son ligas a una o varias ruedas, que entran en `MCFormatos.deLiga`.

Cuando se junten las ramas, sus ligas se pueden describir con estos mismos formatos sin cambiar cómo se juegan. Eso queda como trabajo de la unión: no se probó acá porque esas ligas no están en esta rama.

## Cómo agregar una liga nueva

1. Copiar `data/ligas/_plantilla.js` como `data/ligas/<país>.js`.
2. Completar con datos reales y su fuente. Si un dato no está, dejarlo vacío: el juego pone un valor genérico y lo marca.

   ```js
   MC_LIGA_ADD({
     pais:'País', iso:'XX', confederacion:'UEFA', region:'Europa',
     fuente:'enlace de donde salen los datos',              // obligatorio
     liga:{ nombre:'Nombre real de la liga',
            formato:{ tipo:'liga-playoff', ruedas:2, descenso:2, playoff:{ equipos:4, partidos:1, final:1 } },
            copas:['Copa nacional'] },
     clubes:[ { nombre:'Club', jugadores:[ ['Jugador', 'DEL', 72, 27, 'Nacionalidad', 1.5] ] } ]
   });
   ```

   - **Formatos de liga**:
     - `{tipo:'liga', ruedas:N}`
     - `{tipo:'liga-playoff', playoff:{equipos, partidos, final}}`
     - segunda fase dividida: `segundaFase:[{desde,hasta,ruedas,mitadPuntos}]`
     - Apertura y Clausura: `torneosCortos:true`
   - **Jugadores**: `[nombre, POR|DEF|MED|DEL, GRL, edad, nacionalidad, valor en M€, marcas]`. Las marcas son `1` edad estimada, `2` valor estimado, `4` nacionalidad estimada, `8` posición estimada, `16` GRL estimado y `32` jugador generado.
3. Agregar el nombre del archivo en la lista de `data/ligas/indice.js`.

Cómo funciona por dentro:

- `MC_LIGA_ADD` mete la liga en la base mundial antes de que el juego la procese. Así entra por el mismo camino que las otras 189: tabla, fixture, copa nacional, mercado, ficha de jugadores y carrera con sus clubes.
- Si el país ya tiene liga, el archivo se ignora y no pisa nada, salvo que traiga `reemplazar:true`.
- Las copas continentales toman la liga nueva sola si el país está en el ranking de su confederación (`js/mc10-mundo.js`).

## Archivos

| Archivo | Qué es |
|---|---|
| `js/competiciones/formatos.js` | Formatos, motor de competencias, desempates, llaves, ascensos y descensos, clasificación, catálogo de ligas y copas |
| `js/competiciones/clasicos.js` + `data/clasicos.js` | Clásicos: datos, efecto en el partido, calendario |
| `js/competiciones/torneos.js` | Torneos personalizados (pantalla y guardado aparte) |
| `js/competiciones/ligas-archivo.js` + `data/ligas/` | Ligas por archivo (`MC_LIGA_ADD`, índice y plantilla) |
| `js/mc10-liga.js`, `js/mc10-mundo.js` | Leen el formato y los cupos del catálogo; las versiones anteriores quedan solo para las pruebas de equivalencia |
| `tests/etapa6.mjs` | Prueba nueva de la etapa |

## Pruebas (corridas a mano)

Prueba nueva: `node tests/etapa6.mjs <url>`.

| Prueba | Resultado |
|---|---|
| A) Las 189 ligas y las copas (376 casos de fechas y las 14 copas de una carrera) dan el mismo formato que antes | **OK** · 0 diferencias |
| B) Una competencia completa de cada formato con el motor de formatos: liga ida y vuelta (20 equipos), liga a una rueda con cantidad impar (9), liga + playoff de 4 ida y vuelta, liga + playoff de 6 con byes a un partido, 4 grupos de 4 + cuartos, 3 grupos + llave de 6 con byes, fase liga suiza + 8, eliminación a un partido con alargue y penales (16), eliminación ida y vuelta con byes (12) | **OK** · nadie juega dos veces en una fecha, todos juegan los partidos que corresponden, puntos y goles cierran, tablas bien ordenadas, cada cruce lo gana quien corresponde (global, alargue o penales), en la primera ronda no se cruzan equipos del mismo grupo, el playoff lo juegan los primeros de la tabla |
| B) Desempates | **OK** · empate en puntos, diferencia y goles: define el enfrentamiento directo |
| C) Ascensos y descensos | **OK** · directos, por grupos (2 grupos abajo), playoff entre los segundos de cada grupo y promoción contra el 5º de arriba: sin clubes repetidos ni perdidos y con los tamaños de las divisiones intactos. Una regla despareja (suben 1 y bajan 2) se detecta y no se aplica |
| C) Clasificación a copas | **OK** · si un club ya clasificó a una copa mayor, el cupo pasa al siguiente |
| D) Temporada completa en el juego, una por cada formato de liga que existe | **OK** · Inglaterra (liga, 380/380 partidos), Estados Unidos (liga + playoff a un partido), México (Apertura/Clausura + playoffs), Islandia (segunda fase dividida) y Paraguay (Apertura/Clausura) |
| E) Clásicos | **OK** · 282, todos con fuente y con los dos clubes en el juego. Mismo partido con los mismos planteles: 4,2 amarillas como clásico contra 3,2 como partido normal. Carrera con Boca: el partido contra River se marca "CLÁSICO" (importancia 1,35, previa y aviso de la directiva) y el calendario muestra las marcas |
| F) Torneos personalizados, uno de cada formato de principio a fin (liga ida y vuelta, liga a una rueda, liga con playoffs, grupos + eliminación, eliminación directa sorteada con byes) | **OK** · la carrera guardada no cambia ni un byte y un torneo imposible se rechaza. Por pantalla: se crea, se juega una fecha, se simula hasta el final y muestra al campeón |
| G) Liga nueva desde un archivo de datos (liga de prueba con playoff) | **OK** · aparece en el juego con sus 8 clubes y sus planteles, se crea una carrera y se juega la temporada completa con fase regular y playoff |

Pruebas que ya existían (las del CI liviano, corridas a mano):

| Prueba | Resultado |
|---|---|
| Motor v3 (300 + determinismo) | **OK** · 450 partidos sin errores |
| v3 en el juego, marcador, localía y reloj | **OK** |
| **Temporadas sin intervención** (River, 3 temporadas) | **OK** · partida 482 / 713 / 926 KB |
| Ficha del jugador, rotación, mercado del usuario, auditoría de eventos | **OK** |
| **Actualización desde la 12.2.2** y desde la 12.6.0 | **OK** · 0 campos distintos, copia "Antes de actualizar a la versión 12.12.0" |
| Carga en el celular (main / rama, dos veces) | sin carrera: main 3,4 y 3,0 s · rama 3,0 y 2,8 s (+81 KB al abrir). Con carrera: main 8,3 y 9,3 s · rama 8,5 y 8,1 s. Sin errores |

La prueba de carga en el celular (`tests/carga-movil.mjs`) es la misma que se escribió en la etapa de datos. Se copió a esta rama sin cambios para poder medir.
