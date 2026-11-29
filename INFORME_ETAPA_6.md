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

PRUEBAS_E6
