# Etapa D · ambiente, animaciones, pack de imágenes y gemas (12.23.0)

Rama `mc-d`, creada desde `mc-c`. No se pasó nada a `main`. Las carreras guardadas siguen andando. Cada campo nuevo se crea
solo la primera vez que hace falta (`career.diario`, `career.prensa`, `career.celeb`). Las gemas que una carrera tenía en
`career.gemas` se pasan una sola vez a la billetera nueva (ver abajo). Las carreras de antes marcan como vistos los
títulos que ya tenían, para que no se celebren de golpe al actualizar.

Mismo criterio de diseño que la etapa B: paneles planos, una sola fila de pestañas, poco texto, sin brillos ni líneas
decorativas. Todo se probó en celular (390 px) y en compu (1280 px), en modo oscuro y claro.

## 1) Noticias · `js/etapa-d/noticias.js`

- **Diario de la Carrera** (pestaña Noticias): una portada con la nota principal, una grilla y una lista. Pestañas: Todo, Mi club,
  Competiciones, Mercado y Mundo. Al tocar una noticia se abre la nota completa.
- **Tipos de noticia:** resultados, goleadas (propias y de la liga), rachas, traspasos propios, resumen de cada ventana
  del mercado de la IA y sus traspasos más caros, rumores, lesiones, récords, campeones de liga y de copa, selecciones,
  ascensos y descensos, despidos de DT, convocatorias y conferencias de prensa.
- **Todo sale de los datos de la partida:**
  - `career.history` (resultados)
  - la tabla de la liga
  - `career.transferHistory`
  - `world.aiMoves` (mercado de la IA)
  - `career.marketDeals` (rumores, solo ofertas reales)
  - lesiones del plantel
  - estadísticas de la liga
  - historial de campeones
  - `world.dvLog` (divisiones)
  - `world.coachLog`
  - convocados

  Nada se inventa. Se guarda lo mínimo (tipo, temporada, fecha, importancia y datos), hasta 110 noticias (unos 9 KB), y
  el texto se arma al mostrarlas.
- **Gráfico propio por noticia (SVG):**
  - marcador con los dos escudos y los colores de cada club
  - cifra grande (rachas, récords)
  - trofeo con los colores del campeón
  - cara del jugador (si el pack la tiene)
  - ícono del tema

  Si el club tiene imágenes en el pack, se usa una de ellas, elegida al azar pero siempre la misma para cada noticia.
- **Inicio de la carrera:** las 3 noticias destacadas. Las importantes (títulos, ascensos, fichajes propios, rachas
  largas) avisan con una notificación corta. Si hay un partido en juego, esperan a que termine.

## 2) Pack de imágenes · `js/etapa-d/pack.js`

Es opcional y lo arma el usuario. **No está en el repositorio ni viene con el juego.**
`.gitignore` excluye `tests/out/` (donde la prueba arma su pack chico).

### Formato exacto del .zip

```
mi-pack.zip
├── manifest.json
├── clubes/
│   ├── river-plate/
│   │   ├── 1.jpg
│   │   └── 2.jpg
│   └── boca-juniors/
│       └── 1.jpg
└── jugadores/
    ├── franco-armani.png
    ├── enzo-perez.png
    └── miguel-borja.jpg
```

- `clubes/<id-club>/<archivo>` son las imágenes para las noticias de ese club. Puede haber varias y se usa una al azar.
- `jugadores/<id-jugador>.<ext>` es la cara del jugador.
- **Formatos:** `.jpg`, `.jpeg`, `.png` o `.webp`. El .zip puede venir con o sin compresión (deflate). Todo puede ir
  dentro de una carpeta raíz (`mi-pack/clubes/...`).
- **Ids:** son los de la lista que se exporta en *Configuración › Imágenes › Pack de imágenes › Exportar lista*
  (CSV con `tipo,id,nombre,club,posicion`). Ejemplos:
  - el club `River Plate` es `river-plate`
  - el jugador `Ezequiel Centurión` es `ezequiel-centurion`

  Son el nombre en minúsculas, sin tildes y con guiones.

### `manifest.json` (ejemplo)

```json
{
  "version": 1,
  "nombre": "Mi pack de Argentina",
  "clubes": {
    "river-plate": ["1.jpg", "2.jpg"],
    "boca-juniors": ["1.jpg"]
  },
  "jugadores": ["franco-armani.png", "enzo-perez.png", "miguel-borja.jpg"]
}
```

Si hay `manifest.json`, se importan solo los archivos que figuran en él. Si no hay, se importa todo lo que esté en `clubes/`
y `jugadores/`. Al terminar, el juego avisa cuántas imágenes entraron y cuántos ids no coinciden con clubes o
jugadores del juego.

### Qué hace el juego

- **Al importar,** cada imagen se recorta y se achica en el dispositivo:
  - caras: cuadradas de 256 × 256, con el recorte algo hacia arriba para que entre la cara
  - imágenes de noticias: 800 px de ancho (alto máximo de 600)
  - todo en webp

  Se guardan en IndexedDB (`mc_pack`). Un pack nuevo reemplaza al anterior, pero las fotos propias se mantienen.
- **Configuración › Imágenes › Pack de imágenes:**
  - importar el .zip
  - ver qué clubes y qué jugadores tienen imágenes (con miniaturas)
  - borrar el pack
  - exportar la lista
  - *Sincronizar con mi cuenta*: solo si el usuario lo activa y tiene sesión. Sube las imágenes a una carpeta privada
    suya en Supabase Storage (bucket `pack`: privado, 300 KB por archivo, cada usuario solo ve y toca su carpeta) y las
    baja en otro dispositivo.
- **Dónde se ven las caras:**
  - ficha del jugador
  - plantel (lista y once)
  - mercado y negociaciones (que usan el retrato del juego)
  - tarjetas clásicas de mercado y plantel
  - estadísticas (goleadores, asistencias, vallas)
  - jugadores destacados
  - resumen del partido: un bloque nuevo con la figura (la nota más alta del partido) y los goleadores, cada uno con su
    cara o el avatar genérico

  La cara del pack manda sobre la foto incluida en el juego para ese jugador. Al borrar el pack vuelve la foto anterior.
- **"Cambiar foto"** en la ficha de cada jugador carga una imagen del celular o la compu, con la misma lógica: se recorta
  a 256 px webp, se guarda en IndexedDB y se sincroniza si está activado. También se puede quitar.

## 3) Conferencias de prensa · `js/etapa-d/prensa.js`

- **Cuándo aparecen:**
  - **Antes** de los partidos importantes: clásicos reales (`MCClasicos`), finales y semifinales, y partidos
    decisivos (en las últimas 3 fechas, cuando el club pelea el título o el descenso).
  - **Después** de goleadas (a favor o en contra), clásicos, finales y semifinales, derrotas en partidos decisivos y,
    de vez en cuando, algún partido cualquiera.
- **Formato:** 2 o 3 preguntas, cada una con 3 respuestas (confiado, prudente, desafiante).
- **Las respuestas cambian de verdad:**
  - la moral de cada jugador del plantel (`p.morale`, que el motor del partido usa)
  - la confianza de la directiva (`career.board`)
  - la afición (nuevo: `career.prensa.afi`, de 0 a 100)

  Algunas respuestas generan noticias.
- **Las promesas se cobran:** si antes del partido se promete ganar y se pierde, la afición y la directiva lo notan, y
  sale la noticia "Promesa incumplida".
- **Se pueden saltear:** el asistente responde de forma neutra, sin cambios.
- **No interrumpen las simulaciones:** solo aparecen si la previa o el final del partido quedan en pantalla más de un
  segundo.

## 4) Celebraciones y animaciones · `js/etapa-d/celebraciones.js`

- **Título ganado** (liga, Apertura/Clausura, copa nacional, copa internacional): pantalla con el escudo, el trofeo y
  confeti, en los colores del club. Muestra el resumen con números de la temporada: partidos, G-E-P, goles, goleador y
  figura (la mayor suma de goles y asistencias). Se guarda en **Mis títulos › Celebraciones** para volver a verla.
- **Animación corta** (cartel que entra y se va) al ascender (`world.dvLog`), al clasificar a una copa internacional
  (al empezar la temporada en la que el club la juega) y al conseguir un logro. Para los logros se usa el cartel de
  siempre, con la misma animación y el estilo sobrio.
- **Sorteo de cruces:** usa la animación del sorteo de la etapa A (bolilleros y rivales que van saliendo).
- **Transiciones** suaves entre pantallas, paneles y avisos.
- **Configuración › Imágenes › "Animaciones y transiciones"** las apaga todas (para celulares lentos). Sin animaciones,
  el sorteo se muestra completo de una vez. También se respeta "reducir movimiento" del sistema.

## 5) Gemas · `js/etapa-d/gemas.js` + `supabase/migrations/20261206120000_etapa_d_gemas.sql`

- **Saldo visible arriba,** al lado del presupuesto. Al tocarlo se abre el apartado **Gemas**:
  - **Tienda:** 100 gemas a 0,99 USD, 550 a 4,99, 1.200 a 9,99, 2.500 a 19,99 y "Quitar anuncios" a 2,99 (pago
    único). **No hay cobro real: el botón dice "Próximamente".**
  - **Gemas gratis:**
    - 5 por video con premio (simulado, hasta 5 por día)
    - 10 por cada logro (una vez cada uno)
    - las victorias de la etapa A (hasta 30 por día)
  - **Usos:** entrenamiento especial (50) y recuperación especial (30) de la etapa A.
  - **Historial de movimientos.**
- **Con cuenta:** el saldo está en Supabase, en las tablas `gemas` y `gemas_mov`, con RLS de solo lectura. Toda
  suma o resta pasa por funciones del servidor que validan el motivo, los límites diarios y el saldo suficiente. Las
  funciones son:
  - `gemas_estado`
  - `gemas_video`
  - `gemas_logro`
  - `gemas_victoria`
  - `gemas_gastar`
  - `gemas_importar` (una sola vez, con tope de 300)

  El navegador no puede escribir las tablas. Prueba SQL en la base real (`supabase/tests/gemas.sql`):
  **GEMAS_OK 22/22**.
- **Sin cuenta:** el saldo queda en el dispositivo, en una billetera firmada con copia de respaldo. Editar
  `localStorage` o `career.gemas` no cambia el saldo: se detecta y se vuelve al último saldo válido.
  **Aclaración honesta:** sin servidor no existe protección total. Alguien que reescriba el código del juego en su
  propio navegador podría falsear su saldo local, pero ese saldo nunca llega a la cuenta. Con cuenta, el saldo que vale
  es el del servidor.
- **Migración:** las gemas que una carrera tenía en `career.gemas` se suman una sola vez a la billetera del
  dispositivo. Una carrera nueva empieza con 50.
- **Cambio de requisito en la etapa A:** antes la prueba ponía `career.gemas = 100000` para probar especiales sin
  límite. Ahora eso ya no da gemas (es justamente lo que esta etapa prohíbe). La prueba de la etapa A sigue pasando
  igual: los especiales con gemas se cortan cuando no alcanza el saldo y los con video siguen. Resultado local:
  `OK · etapa A`.

## Pruebas

`tests/etapa-d.mjs` (en CI, paso "Etapa D"; capturas en la rama `capturas-ci`, carpeta `etapa-d/`).

| # | Prueba | Resultado (local, misma prueba que corre en CI) |
|---|---|---|
| 1 | Noticias coherentes con 2 temporadas simuladas (River Plate). Se revisan al cerrar cada temporada contra `career.history`, el historial de campeones, `transferHistory`, `world.aiMoves`, `dvLog`, `coachLog` y las estadísticas | **OK**. 220 noticias distintas (79 resultados, 49 lesiones, 30 campeones de copa, 21 traspasos de la IA, 13 goleadas, 7 récords, 4 rachas, 4 resúmenes de mercado, 4 de selecciones, 4 despidos, 2 ligas, 2 de ascensos/descensos, 1 conferencia). **0 incoherentes.** 9,2 KB guardados. 3 destacadas en el inicio |
| 2 | Importar un pack de prueba chico (2 clubes y 3 jugadores, con `manifest.json`) desde Configuración y que se vean las imágenes y las caras | **OK**. Entraron 6 imágenes. Caras a 256×256 webp; noticias a 800 px de ancho webp. Caras en el plantel (6), en la ficha y en el resumen del partido (figura y goleadores); imagen del pack en las noticias del club. Siguen ahí al recargar (IndexedDB). Al borrar el pack queda solo la foto propia |
| 3 | Exportar la lista de jugadores | **OK**. `modo-carrera-lista-pack.csv` con `tipo,id,nombre,club,posicion`: 4.292 clubes y 54.969 jugadores (ej.: `jugador,ezequiel-centurion,Ezequiel Centurión,River Plate,POR`) |
| 4 | "Cambiar foto" | **OK**. Se toca el botón en la ficha y se elige la imagen en el selector de archivos; la foto aparece en la ficha y queda guardada |
| 5 | Una conferencia que cambie la moral | **OK**. Antes del Superderby (River-Boca, octavos de la Copa Argentina) aparece sola en la previa. Con confiado, desafiante y confiado: moral 81 → 90, afición 60 → 69, directiva sin cambios, y sale la noticia "Vamos a ganar…". Saltear no cambia nada. Si el plantel llega con la moral al tope (99), las respuestas no la pueden subir: en ese caso la prueba la lleva a 80 antes de responder, y lo anota en su salida |
| 6 | Celebración al ganar un título | **OK**. Cada título real de las 2 temporadas se compara con el historial y tiene su celebración. En una corrida: Liga 2026 y Copa Argentina 2027; en otra: Copa Argentina 2026. Después se juega la Copa Argentina de la 3.ª temporada: si River la gana jugando, se celebra esa; si queda afuera, se lo pone como campeón para capturar la pantalla, y la salida dice "puesto como campeón". Queda en Mis títulos › Celebraciones |
| 7 | Comprar un entrenamiento especial con gemas y que el saldo baje | **OK**. Con el botón de Entrenamiento: 50 → 0 gemas y el jugador sube 1 de GRL. Un segundo especial sin saldo se rechaza |
| 8 | Que no se pueda alterar el saldo desde el navegador | **OK**. Editar `localStorage` o `career.gemas` deja el saldo igual (0). En el servidor, insertar o actualizar `gemas` y llamar a `gemas_video` sin sesión devuelven 401, con 0 filas cambiadas. La prueba SQL en la base real da `GEMAS_OK 22/22` (saldo inicial, video con límite diario, logro una sola vez, gasto sin saldo rechazado, importación única con tope, otro usuario no ve tus filas, el cliente no puede escribir las tablas) |
| 9 | Todo bien en celular y compu, oscuro y claro | **OK**. 13 pantallas × 4 (390/1280 × oscuro/claro), 52 revisiones: nada se sale del ancho, una sola fila de pestañas, dorado solo en la acción principal, sin rayas amarillas, **0 errores de JS**. Más 7 capturas del recorrido. El interruptor de animaciones las apaga y las vuelve a prender |
| 10 | Nada de la etapa D en los otros modos (torneo personalizado y liga online) | **OK**. Con una carrera real abierta se juega un River-Boca (clásico: en la carrera tendría conferencia) con `MCPartido.jugar`, el mismo componente de los torneos y del online. No sale conferencia (ni en la previa ni al final), ni celebración, ni aviso; "Volver al torneo" se puede tocar y el resultado vuelve. La carrera real queda igual (conferencias, celebraciones). Con el código anterior esta prueba falla ("salió la conferencia de prensa en un partido de torneo") |
| — | Etapa A (con la regla nueva de gemas) | **OK** (`tests/etapa-a.mjs`, 0 fallas) |

Capturas: `tests/out/etapa-d/` (en CI se suben a la rama `capturas-ci`, carpeta `etapa-d/`). Ahí también quedan el
`pack-prueba.zip`, su `manifest.json` y el comienzo de la lista exportada.

### Cambios en pruebas existentes (a la vista)

- **`carga-movil.mjs`:** el tope de KB al abrir en el celular pasó de 5.200 a 5.350. Los 6 archivos nuevos de la etapa
  suman unos 120 KB sin comprimir: `mc-c` medía 5.158 KB y `mc-d` mide 5.278 KB. El tiempo hasta verse sigue en 4,1 s,
  con un límite de 9 s. El juego no tiene paso de minificado; si se agrega uno, este tope puede volver a bajar.
- **`etapa-a.mjs`:** no se tocó. Pasa igual con la regla nueva (ya no se pueden sumar gemas con `career.gemas`).

### Convivencia con el resto del juego

Las pruebas de etapas anteriores (6 y B) encontraron que la celebración, la conferencia y los avisos podían quedar
encima de otras pantallas. Quedó así:

- **Celebración:** espera si hay otro panel abierto (torneos, sorteo, configuración…). Se cierra si se abre otro panel
  encima o si se cambia de pantalla; sigue guardada en Mis títulos.
- **Conferencia posterior:** se da por salteada (respuesta neutra) al irse del partido. La previa se cierra y vuelve a
  aparecer si se regresa a la previa.
- **Avisos de noticias, animaciones cortas y cartel de logros:** van debajo de la barra de arriba, no toman los toques y muestran como
  máximo 2 por tanda. La nota completa está en el diario.

- **Solo en el modo carrera.** Un CI de `mc-d` falló en `tests/zona-torneo.mjs`: la conferencia posterior salía en un
  partido de torneo personalizado y tapaba los botones. Los torneos y la liga online juegan con la pantalla del partido de
  la carrera sobre una carrera de mentira en memoria (`js/partido2d/partido-aparte.js`), y la conferencia la tomaba
  por un partido de la carrera. Ahora:
  - **Conferencias:** nunca en un partido de torneo personalizado ni de la liga online (`MCPartido.activo()`,
    `career.__aparte` o `match.__aparte`).
  - **Celebraciones y animaciones cortas:** no se generan desde esos partidos y solo se muestran en las pantallas del modo
    carrera. Si estás en el inicio o en torneos, online o cuenta, esperan a que vuelvas a la carrera.
  - **Noticias:** esos partidos no generan noticias, y los avisos solo salen en las pantallas de la carrera.
  - **Gemas:** la carrera de mentira no marca la importación de las gemas viejas.
  - **Sorteo:** es el de la etapa A (solo carrera). La etapa D solo lo acorta si se apagan las animaciones; no agrega ningún panel.

Resultados locales con estos cambios: etapa 6, etapa A, etapa B, etapa C, etapa D, zona del torneo, ligas online,
partido igual, cuenta, rediseño y online sin cuenta: OK.

### Arreglo de paso

En modo claro, la opción activa del menú lateral de la compu se leía casi blanca sobre fondo claro. Esto venía de
antes; ahora se lee en el color del texto.

## CI y vista previa

- **CI en verde** (commit `228f72c`, todos los pasos, incluidos etapa A, B, C y D):
  https://github.com/binerstudio/modo-carrera/actions/runs/47681799570
- **Vista previa:** https://mc-d.carreramod0.pages.dev
- **Capturas:** rama `capturas-ci`, carpeta `etapa-d/` (13 pantallas × celular/compu × oscuro/claro, más pack, prensa,
  celebración y gemas) y el resultado en `etapa-d.json`.
