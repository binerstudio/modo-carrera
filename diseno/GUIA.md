# MODO CARRERA · Guía de diseño «Estadio de noche»

Esta guía reemplaza el aspecto de la 13.0. La estructura de la 13.0 se mantiene (pestañas, mosaicos, central, plantel, previa, noticias); lo que cambia es el acabado: fotos en lugar de dibujos, paneles gris carbón en lugar de verde plano, fondo de estadio real y datos reales en cada mosaico.

**Solo cambia el diseño. La lógica, los datos y los botones siguen igual.**

## Qué hay en esta rama

| Carpeta | Qué es |
|---|---|
| `assets/ui/` | Las imágenes de la interfaz, en WebP. `nombre.webp` (1672 px de ancho) y `nombre-m.webp` (836 px). Las que terminan en `-v` son verticales. |
| `diseno/objetivo/` | 38 capturas: las 19 pantallas objetivo en horizontal (1280×720) y en vertical (390×844, guardadas al doble). |
| `diseno/maqueta.html` + `maqueta.css` + `pantallas2.js` | La maqueta con la que se hicieron las pantallas objetivo. Se abre con `?s=` y el nombre de la pantalla: `inicio`, `central`, `plantel`, `previa`, `noticias`, `alineaciones`, `tacticas`, `fichajes`, `negociacion`, `finanzas`, `temporada`, `copas`, `jugar`, `nuevacarrera`, `torneos`, `cuenta`, `federacion`, `menu`, `final`. **Los valores exactos (colores, tamaños, degradados, máscaras) están en `maqueta.css`: copialos de ahí.** |
| `diseno/index.html` | La misma maqueta, lista para abrir y **navegar**: las pestañas, los botones y los mosaicos llevan de una pantalla a otra, con el movimiento puesto. |
| `diseno/movimiento.css` + `movimiento.js` | El movimiento de la maqueta. Con `?estatico` en la dirección se apaga, para sacar capturas quietas. |
| `diseno/MOVIMIENTO.md` | Qué se mueve en la app, cómo y cuánto. **Se construye junto con el rediseño.** |
| `.claude/skills/` | Las skills de Emil Kowalski (licencia MIT) para animación e interfaz. Usalas mientras trabajás. |
| `diseno/GUIA.md` | Este archivo. |

`diseno/` es material de trabajo: no se enlaza desde la app ni se precarga.

Las imágenes las generó el dueño del proyecto para este juego. No tienen caras, texto, marcas ni escudos reales. No las reemplaces por otras ni descargues fotos de la web.

## Sistema de diseño

### Colores

| Uso | Valor |
|---|---|
| Fondo base | `#050807` |
| Panel | `rgba(14,19,17,.80)` |
| Panel interior (chips de dato) | `rgba(28,36,33,.78)` |
| Línea | `rgba(245,245,240,.10)` |
| Texto | `#F5F5F0` |
| Texto secundario | `#C3CAC6` · etiquetas `#9BA5A0` |
| Acento (único) | `#F2C230`, con texto `#141414` encima |
| Verde de la marca | `#0E3B2E`: solo en el logo y en detalles chicos. **No se usa como fondo de paneles.** |
| Bien / alerta / info | `#3ECF6E` · `#E5484D` · `#4DA3FF` |

### Fondo

- Foto fija detrás de toda la app: `fondo-horizontal-suave.webp` cuando el ancho supera 600 px, `fondo-vertical-suave.webp` en celular parado, con una viñeta radial oscura encima.
- **El desenfoque y el oscurecido ya vienen en la imagen.** No se usa `filter: blur()` ni `backdrop-filter` en vivo: en el celular traban.
- En la previa, las alineaciones y el menú del partido el estadio se ve más: `fondo-horizontal-previa.webp` y `fondo-vertical-previa.webp`.
- En el final del partido: `victoria-fondo.webp` o `derrota-fondo.webp`.
- Se elimina `assets/fifa/estadio.svg`.

### Tamaños reales

Las pantallas objetivo están en 1280×720 y 390×844, pero la app tiene que andar bien en los tamaños que se usan de verdad:

- **Celular parado.** Con las barras del navegador, la pantalla visible mide cerca de 390×660, y 375×550 en los más chicos. **Nada se achica para entrar:** los bloques conservan su alto y la pantalla se desliza. Las barras de abajo quedan fijas. Probá cada pantalla en 390×664 y en 375×550.
- **Celular acostado** (ancho mayor a 600 y alto menor a 620). La composición horizontal completa se escala para entrar, sin la barra de ayuda, como hace `encajar()` en `diseno/movimiento.js`.
- **Compu.** La composición horizontal ocupa toda la ventana.

### Tipografía

Barlow Semi Condensed, la que ya está en `assets/fuentes`.

| Pieza | Estilo |
|---|---|
| Título de mosaico | 800, mayúsculas, 30 px (20–34 px según tamaño) |
| Título de panel | 800, mayúsculas, 19 px |
| Pestañas | 700, mayúsculas, 17 px |
| Texto | 500–600, 13–15 px |
| Etiquetas | 700, mayúsculas, 10–11 px, `letter-spacing: .1em` |
| Números de tablas | `font-variant-numeric: tabular-nums` |

### Componentes

- **Panel**: esquinas de 3 px, borde superior de 1 px `rgba(255,255,255,.09)`, sombra `0 8px 22px rgba(0,0,0,.38)`, 8 px de separación.
- **Mosaico con foto**: la foto ocupa desde el 34 % del ancho hasta el borde derecho, con `background-size: cover`, alineada a la derecha y fundida con una máscara `linear-gradient(90deg, transparent 0, #000 46%)`. Título arriba a la izquierda, una línea de descripción y **un dato real abajo a la izquierda**. Nunca un dibujo ni un ícono grande.
- **Mosaico cuadrado** (vertical): la foto va de fondo completa, fundida de abajo hacia arriba, con el título abajo.
- **Cabecera de sección** (pantallas secundarias): un mosaico con foto a todo el ancho, de 120–150 px de alto en horizontal y 110 px en vertical, con el título de la sección.
- **Pestañas principales**: mayúsculas; la activa en amarillo con texto oscuro y resplandor suave.
- **Sub-pestañas**: texto gris de 13 px; la activa en blanco con subrayado amarillo de 2 px. Sin píldoras.
- **Botones**: primario amarillo con texto oscuro; secundario translúcido con borde. 36–42 px de alto, esquinas de 3 px.
- **Tabla**: filas con línea fina; la del equipo del usuario con fondo amarillo al 16 % y una barra amarilla a la izquierda.
- **Carta de jugador**: foto del pack o `jugador-busto` arriba, media arriba a la izquierda, posición en amarillo arriba a la derecha, nombre abajo, barra de forma de 3 px y un degradado inferior con el color del club.
- **Íconos**: una sola familia de línea (trazo 1,8, sin relleno). Los de la maqueta sirven de referencia.

### Navegación

- **Horizontal**: pestañas arriba. Barra inferior con acciones reales que se pueden tocar: Volver, Guardar, Bandeja de entrada. **Sin letras de joystick (B / X / Y).**
- **Vertical**: sin pestañas arriba. Barra fija abajo con las 5 secciones, cada una con ícono y nombre; la activa en amarillo. Las sub-pestañas quedan arriba, en una fila que se desliza hacia los costados; la activa siempre queda a la vista.

## Imágenes

Usá `-m` en celular y en mosaicos chicos. Cargá las de la carrera recién al entrar a la carrera, con carga diferida, para no pasar el límite de `tests/carga-movil.mjs`.

| Archivo | Dónde va |
|---|---|
| `fondo-horizontal-suave`, `fondo-vertical-suave` | Fondo fijo de toda la app, ya desenfocado y oscurecido |
| `fondo-horizontal-previa`, `fondo-vertical-previa` | Fondo de la previa, las alineaciones y el menú del partido |
| `victoria-fondo`, `derrota-fondo` | Fondo del final del partido |
| `fondo-horizontal`, `fondo-vertical` | Los originales, sin desenfocar. No se usan como fondo |
| `modo-carrera` | Mosaico Modo carrera; nueva carrera; cargar partida |
| `proximo-partido` (+ `-v`) | Mosaico Próximo partido |
| `partido-rapido` (+ `-v`) | Mosaico Partido rápido; `-v` es la pantalla de carga en celular |
| `torneo` (+ `-v`) | Mosaico Torneo; cabecera de Torneos; copas |
| `online` (+ `-v`) | Mosaico Online; cabecera de Ligas online |
| `federacion` (+ `-v`) | Mosaico Federación; cabecera del Modo Federación; sorteos |
| `jugador-busto` | Carta, lista y ficha de un jugador sin foto del pack |
| `jugador-silueta-v` | «Para seguir de cerca» y destacados de un jugador sin foto del pack |
| `jugador-brazos-v` | La figura de cada equipo en la previa |
| `cesped-v` | Césped de la cancha en Plantel y Tácticas (bandas horizontales). `cesped` es el mismo con bandas verticales |
| `tacticas` | Acceso y cabecera de Tácticas |
| `calendario` | Acceso y cabecera de Calendario y Temporada |
| `finanzas` | Acceso y cabecera de Finanzas y Oficina |
| `academia` | Acceso Academia; Entrenamiento; juveniles |
| `fichajes` | Red de fichajes; cabecera de Fichajes y Negociaciones; noticias de mercado |
| `prensa` | Conferencias de prensa; noticias de declaraciones |
| `lesion` | Noticias y avisos de lesión |
| `sancion` | Noticias de sanción y suspensión |
| `estadio-exterior` | Infraestructura; elegir estadio |
| `gol` | Posteo destacado de resultado; Estadísticas y goleadores |
| `vestuario` | Entretiempo; charla; Personalizar (camisetas) |
| `selecciones` | Selecciones; competencias internacionales; Ligas del mundo |
| `cuenta` | Cuenta, inicio de sesión y perfil |
| `gemas` | Tienda de gemas |
| `victoria` | Final de partido ganado; campeón; ascenso |
| `derrota` | Final de partido perdido; descenso; despido |
| `titulos` | Mis títulos, logros e historial |

**Jugadores:** si el usuario cargó el pack, la foto del pack reemplaza a `jugador-busto`, `jugador-silueta-v` y `jugador-brazos-v`. No descargues fotos de jugadores.

## Pantallas objetivo

Cada una tiene su imagen en `diseno/objetivo/`, con el nombre de la pantalla y `-h` o `-v`.

**Los datos de las maquetas son de ejemplo.** En el juego van los datos reales de la partida. Si un bloque de la maqueta muestra un dato que el juego hoy no calcula (por ejemplo la probabilidad de que acepten una oferta, el interés del jugador, los objetivos de la directiva o «lo que cambió» después del partido), **ese bloque no se muestra**: no se inventa lógica nueva en este trabajo. Anotá en el informe qué bloques quedaron afuera por eso.

### 1. Inicio — `inicio-h.jpg`, `inicio-v.jpg`

- **Horizontal**: grilla de 2×3. Orden: Modo carrera, Próximo partido, Partido rápido, Torneo, Online, Federación.
- Dato real de cada mosaico:
  - Modo carrera: escudo, club, temporada y fecha, con los botones Continuar (amarillo) y Nueva partida.
  - Próximo partido: escudo VS escudo, competición, fecha y hora.
  - Partido rápido: racha y posición.
  - Torneo: el último torneo y su instancia.
  - Online: amigos conectados y ligas.
  - Federación: liga y temporada.
- Sin partida guardada: Modo carrera muestra solo Nueva partida, y Próximo partido invita a crear una.
- **Vertical**: Modo carrera arriba, de 236 px de alto, con la foto de fondo completa. Debajo Próximo partido, de 104 px. Después una grilla de 2×2 con mosaicos cuadrados que usan las imágenes `-v`.

### 2. Central — `central-h.jpg`, `central-v.jpg`

- **Horizontal**, de arriba hacia abajo:
  1. Barra del último correo con LEER.
  2. AVANZAR en amarillo, con el mes y 5 días; el día actual en oscuro. Cada día lleva el ícono y el nombre de su evento. A la derecha, «Para seguir de cerca» con la foto del jugador.
  3. Red mundial de fichajes con `fichajes` y los movimientos reales; Noticias; Tablas con 6 filas alrededor del equipo.
  4. Cuatro accesos con foto: Tácticas, Calendario, Finanzas, Academia.
- El mapa de puntos de la 13.0 se elimina.
- **Vertical**: AVANZAR arriba de todo. Debajo el correo, 2 noticias, la tabla con 4 filas y los 4 accesos en 2×2.

### 3. Plantel — `plantel-h.jpg`, `plantel-v.jpg`

- **Horizontal**: a la izquierda, la barra de formación, la cancha y los suplentes. A la derecha, la ficha.
- Cancha: césped `cesped-v` con las líneas blancas, inclinada con `perspective` y `rotateX(34deg)`. Las cartas quedan derechas, encima.
- Ficha: foto grande fundida, nombre, posiciones, media en un rombo amarillo, tres chips (forma, moral, estado físico), atributos con barra y diferencia, datos, últimos 5 partidos y los botones Cambiar y Detalles.
- **Vertical**: cancha a todo el ancho con `rotateX(24deg)` y suplentes en una fila deslizable. La ficha sube como hoja desde abajo al tocar un jugador, como ya funciona.

### 4. Previa — `previa-h.jpg`, `previa-v.jpg`

- Sin barra superior ni pestañas: solo la banda «LOCAL ╳ VISITANTE» y las pestañas chicas PREVIA / ALINEACIONES.
- Una figura por equipo con `jugador-brazos-v` (la del visitante espejada), fundida con una máscara radial y teñida con el color del club: una capa del color con `mix-blend-mode: color` y opacidad .62. Si hay foto del pack, va la foto sin teñir.
- En el centro, los escudos de 128 px, la competición, el estadio, la hora y el clima.
- Abajo, 5 botones redondos. ¡A JUGAR! es el del medio, de 92 px, amarillo y con resplandor; los otros miden 56 px.
- **Vertical**: escudos arriba y las dos figuras lado a lado. Abajo, una barra fija con Camiseta, Estadio, Plan de juego y Ajustes, y ¡A JUGAR! en el centro, más grande y levantado sobre la barra.
- Alineaciones mantiene sus dos columnas, con este mismo fondo y estas figuras.

### 5. Noticias — `noticias-h.jpg`, `noticias-v.jpg`

- **Horizontal**: a la izquierda, la fecha grande, Avanzar, las categorías y una grilla de 2×2 de notas. Cada nota lleva la foto de su tipo, una etiqueta de color y el titular. A la derecha, el posteo destacado: cuenta, hace cuánto, texto, foto con el resultado y los escudos, y los contadores.
- Foto según el tipo de nota: resultado → `gol`; lesión → `lesion`; mercado → `fichajes`; declaraciones → `prensa`; sanción → `sancion`; título → `victoria`; mala racha o despido → `derrota`; selección → `selecciones`.
- Las tarjetas de resultado con franjas de colores de la 13.0 se eliminan.
- **Vertical**: fecha, Avanzar, el posteo destacado y debajo las notas en lista, con la foto a la izquierda.

### 6. Alineaciones — `alineaciones`

- La misma previa, con las figuras a los costados.
- En el centro, dos paneles enfrentados. Cada uno: escudo, nombre, local o visitante y formación; después los 11 titulares con la posición en color (arquero naranja, defensa azul, medio verde, ataque rojo), el nombre y la media.
- **Horizontal**: los 5 botones redondos siguen abajo.
- **Vertical**: los dos paneles lado a lado, sin figuras. Debajo, un panel Comparación (media, ataque, mediocampo y defensa, con una barra de dos colores por fila) y cuatro datos del partido: clima, césped, árbitro y química. Abajo, la misma barra fija de la previa, con ¡A JUGAR! en el centro.

### 7. Tácticas — `tacticas`

- **Horizontal**: la cancha a la izquierda, con el selector de formación y «Con balón / Sin balón». A la derecha, el plan de juego: cabecera chica con `tacticas`, estilo de juego con flechas, mentalidad en 3 opciones, 4 deslizadores con su valor, instrucciones como etiquetas (las activas en amarillo) y los botones Restablecer y Guardar táctica.
- **Vertical**: la cancha arriba y el plan de juego debajo, deslizable.

### 8. Fichajes · Mercado — `fichajes`

- **Horizontal**: cabecera con `fichajes`, presupuesto y salarios libres. Fila de búsqueda y filtros. Lista con favorito, foto, jugador, club, posición, edad, media, potencial, valor y el botón Fichar.
- **Vertical**: búsqueda y Filtros. Cada fila con foto, nombre, «posición · edad · club», media y valor.

### 9. Negociación — `negociacion`

- **Horizontal**: a la izquierda, el jugador: foto, media en rombo, valor, salario y contrato; interés en venir, otros clubes interesados, informe del ojeador e historial. A la derecha, la oferta: tipo de operación, monto, bono, contrato y salario con − / +; probabilidad de que acepten el club y el jugador; resumen de lo que se paga y lo que queda; Cancelar y Enviar oferta.
- **Vertical**: la ficha corta arriba y la oferta completa debajo.

### 10. Oficina · Finanzas — `finanzas`

- **Horizontal**: cabecera con `finanzas` y tres datos (caja, salarios por año, confianza). Tres paneles: balance del mes con verde y rojo, salarios por línea con barras, y objetivos de la directiva con su estado. Abajo, Estadio y Academia con foto, nivel y botón Mejorar.
- **Vertical**: cabecera con los tres datos, balance, y Estadio y Academia apilados.

### 11. Temporada · Tabla — `temporada`

- **Horizontal**: tabla completa con las zonas marcadas con una barra de color a la izquierda, la fila del equipo resaltada y la forma en puntos (verde, gris, rojo). A la derecha, Próximo partido con `calendario` y Goleadores.
- **Vertical**: tabla con posición, club, PJ, DG y PTS.

### 12. Copas — `copas`

- **Horizontal**: a la izquierda, una tarjeta con foto por competición (la elegida con barra amarilla) y el panel «Tu camino»: las rondas ya jugadas con su resultado, el próximo cruce con escudos, fecha y hora, y el botón Ver previa.
- A la derecha, el cuadro completo: octavos, cuartos, semifinal y final, cada ronda en su columna y **unidas con líneas**. Cada cruce muestra escudo, nombre y goles; el que pasó va en blanco, el eliminado en gris y los penales como número chico al lado del resultado. Los cruces que faltan muestran la fecha.
- Arriba del cuadro, la línea de rondas: las jugadas en amarillo, la actual con un aro y las que faltan en gris.
- El camino del equipo del usuario va resaltado: fondo y barra amarilla en sus cruces y líneas amarillas entre ellos.
- **Vertical**: arriba, un selector de competición. Después la cabecera con la línea de rondas, el próximo cruce con Ver previa, y el cuadro desde cuartos hasta la final con sus líneas. Un botón lleva a los octavos.

### 13. Jugar — `jugar`

- **Horizontal**: Modo carrera y Torneo arriba. Debajo, el título Ligas con los filtros por región y un buscador; después la grilla de ligas en 7 columnas, con el logo sobre un fondo claro para que se lea. Al final, la franja Mis títulos.
- **Vertical**: arriba, una tarjeta grande de la carrera: foto de fondo, escudo, nombre del club, temporada, fecha y posición, una barra con el avance de la temporada y los botones Continuar y Nueva partida. Debajo, dos mosaicos cuadrados: Torneo y Mis títulos. Después Ligas: buscador, filtros por región y la grilla en 3 columnas, que ocupa el resto de la pantalla.

### 14. Nueva carrera — `nuevacarrera`

- Opciones para elegir, en este orden: buscador («Buscar equipo, liga o país…»), región, país, y la división como etiquetas (la primera con el logo de la liga). Debajo, la cantidad de equipos y el orden (por media, por nombre).
- Cada escudo muestra el nombre y la media del plantel.
- **Horizontal**: grilla de escudos en 6 columnas; el elegido con borde amarillo. A la derecha, el club elegido con sus datos y el botón Empezar carrera.
- **Vertical**: buscador a todo el ancho, región y país lado a lado, las divisiones en una fila, y la grilla en 3 columnas. Abajo, una barra fija con el club elegido y Empezar.

### 15. Torneos — `torneos`

- **Horizontal**: cabecera con `torneo` y el botón Crear torneo. Mis torneos en tarjetas: nombre, formato, instancia, escudos, avance y Continuar; una tarjeta punteada para crear otro. Abajo, los formatos rápidos.
- **Vertical**: las tarjetas apiladas.

### 16. Cuenta — `cuenta`

- **Horizontal**: a la izquierda, la foto `cuenta` con «Jugá online» y las ventajas. A la derecha, el formulario: Iniciar sesión / Crear cuenta, correo, contraseña, Recordarme, botón amarillo, y Google y Apple marcados «Próximamente».
- **Vertical**: la foto arriba y el formulario debajo.

### 17. Federación — `federacion`

- Pestañas propias del modo: Inicio, Selección, Ligas, Proyectos, Historial.
- **Horizontal**: cabecera con `federacion` y los datos Suben / Bajan. A la izquierda, las opciones en filas: interruptores, − / + y opciones segmentadas con la elegida en amarillo. A la derecha, el Resumen con el aviso de cambio de tamaño y la Pirámide, con Deshacer y Guardar cambios.
- **Vertical**: cabecera con Suben / Bajan y las opciones en lista. La barra inferior muestra las 5 secciones de Federación.
- Todas las pantallas del editor de Federación usan estas mismas filas de opciones.

### 18. Menú del partido — `menu`

- **Horizontal**: ventana centrada sobre la previa oscurecida y desenfocada. Tres opciones; la elegida con barra amarilla y fondo amarillo suave. Partido completo lleva el deslizador de duración; Mejores jugadas, sus casillas. Cancelar y Jugar.
- **Vertical**: la misma ventana como hoja que sube desde abajo.

### 19. Final del partido — `final`

- Fondo `victoria` si ganó, `derrota` si perdió y el fondo general si empató. El título cambia: VICTORIA en amarillo, EMPATE en blanco, DERROTA en rojo.
- Los goles van como etiquetas chicas debajo del resultado, una por gol.
- **Horizontal**: resultado grande con los escudos. Tres paneles: estadísticas con una barra de dos colores por fila, figura del partido con foto y nota, y lo que cambió. Ver resumen y Continuar.
- **Vertical**: con aire entre los bloques. Resultado y goles; después tres pestañas (Resumen, Estadísticas, Puntajes). En Resumen van la figura del partido, con la foto a la derecha y el texto a la izquierda, y «Lo que cambió». Las estadísticas quedan en su pestaña. Los botones, fijos abajo.

## El resto de la app

Las pantallas que no tienen objetivo propio (lista del plantel, entrenamiento, estadísticas, resultados, calendario, mundo y selecciones, ligas online por dentro, asistente de torneos, cargar partida, personalizar, ajustes, tienda de gemas y el resto del editor de Federación) se arman solo con estos componentes: cabecera de sección con su foto, paneles, sub-pestañas, tablas, listas, filas de opciones, cartas y botones. Sin estilos propios por pantalla.

| Pantalla | Cabecera |
|---|---|
| Jugar (ligas), nueva carrera, cargar partida | `modo-carrera` |
| Torneos personalizados y su asistente | `torneo` |
| Ligas online | `online` |
| Cuenta, inicio de sesión | `cuenta` |
| Modo Federación y su editor | `federacion` |
| Ligas del mundo, selecciones, internacional | `selecciones` |
| Fichajes, negociaciones | `fichajes` |
| Finanzas, directiva | `finanzas` |
| Infraestructura, estadio | `estadio-exterior` |
| Academia, entrenamiento | `academia` |
| Tácticas | `tacticas` |
| Temporada, tabla, calendario | `calendario` |
| Estadísticas, goleadores | `gol` |
| Copas | `torneo` |
| Personalizar, entretiempo | `vestuario` |
| Tienda de gemas | `gemas` |
| Final del partido | `victoria` o `derrota`; en empate, el fondo general |
| Pantalla de carga | `partido-rapido` en horizontal, `partido-rapido-v` en vertical, con el logo |


## Qué se elimina de la 13.0

- Los dibujos grandes de los mosaicos (pelota, trofeo, edificio, calendario, globo, pizarra).
- El verde como fondo de paneles y el estadio dibujado en SVG.
- Las camisetas lisas como imagen de jugador.
- Las letras de joystick de la barra inferior.
- Las pestañas deslizables arriba en vertical.
- Las píldoras verdes de las sub-pestañas.

## Método de trabajo

1. Pasá los valores de `diseno/maqueta.css` a los componentes reales de la app. La maqueta es la referencia, no se publica como pantalla.
2. Por cada una de las 19 pantallas objetivo, sacá una captura a 1280×720 y otra a 390×844 con el movimiento apagado con los mismos datos de ejemplo cuando se pueda, y armá una comparación lado a lado con `diseno/objetivo/`. Corregí hasta que coincidan en estructura, colores, tamaños y fotos.
3. Después llevá el resto de la app a los mismos componentes.
4. Sumá el movimiento según `diseno/MOVIMIENTO.md`, con las skills de `.claude/skills/`.
5. Actualizá las pruebas de diseño que hoy exigen lo contrario (fondo verde, mosaicos sin foto, barra con B / X / Y). Las pruebas de comportamiento no se tocan.
6. Entregá todo junto: comparaciones y capturas de todas las pantallas en `capturas-ci`, CI en verde y el link de la rama. No publiques en `main`.
