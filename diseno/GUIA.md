# MODO CARRERA · Guía de diseño «Estadio de noche»

Esta guía reemplaza el aspecto de la 13.0. La estructura de la 13.0 se mantiene (pestañas, mosaicos, central, plantel, previa, noticias); lo que cambia es el acabado: fotos en lugar de dibujos, paneles gris carbón en lugar de verde plano, fondo de estadio real y datos reales en cada mosaico.

**Solo cambia el diseño. La lógica, los datos y los botones siguen igual.**

## Qué hay en esta rama

| Carpeta | Qué es |
|---|---|
| `assets/ui/` | Las imágenes de la interfaz, en WebP. `nombre.webp` (1672 px de ancho) y `nombre-m.webp` (836 px). Las que terminan en `-v` son verticales. |
| `diseno/objetivo/` | Las 10 pantallas objetivo: inicio, central, plantel, previa y noticias, en horizontal (1280×720) y vertical (390×844, guardadas al doble). |
| `diseno/maqueta.html` + `maqueta.css` | La maqueta con la que se hicieron las pantallas objetivo. Se abre con `?s=inicio`, `central`, `plantel`, `previa` o `noticias`. **Los valores exactos (colores, tamaños, degradados, máscaras) están en `maqueta.css`: copialos de ahí.** |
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

- Foto fija detrás de toda la app: `fondo-horizontal.webp` cuando el ancho supera 600 px, `fondo-vertical.webp` en celular parado.
- Con `filter: blur(5px) brightness(.5) saturate(.85)` y una viñeta radial oscura encima.
- En la previa del partido el estadio se ve más: `blur(2px) brightness(.55)`.
- Se elimina `assets/fifa/estadio.svg`.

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
- **Vertical**: sin pestañas arriba. Barra fija abajo con las 5 secciones, cada una con ícono y nombre; la activa en amarillo. Las sub-pestañas quedan arriba, en una fila.

## Imágenes

Usá `-m` en celular y en mosaicos chicos. Cargá las de la carrera recién al entrar a la carrera, con carga diferida, para no pasar el límite de `tests/carga-movil.mjs`.

| Archivo | Dónde va |
|---|---|
| `fondo-horizontal`, `fondo-vertical` | Fondo fijo de toda la app |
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
| `titulos` | **Pendiente**, todavía no está en la rama. Mis títulos, logros e historial. Mientras tanto usá `torneo` |

**Jugadores:** si el usuario cargó el pack, la foto del pack reemplaza a `jugador-busto`, `jugador-silueta-v` y `jugador-brazos-v`. No descargues fotos de jugadores.

## Pantallas objetivo

Cada una tiene su imagen en `diseno/objetivo/`. Los nombres, clubes y números de las maquetas son de ejemplo: en el juego van los datos reales de la partida.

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
- **Vertical**: escudos arriba, las dos figuras lado a lado, ¡A JUGAR! grande en su propia fila y los otros 4 debajo. Sin barra de navegación.
- Alineaciones mantiene sus dos columnas, con este mismo fondo y estas figuras.

### 5. Noticias — `noticias-h.jpg`, `noticias-v.jpg`

- **Horizontal**: a la izquierda, la fecha grande, Avanzar, las categorías y una grilla de 2×2 de notas. Cada nota lleva la foto de su tipo, una etiqueta de color y el titular. A la derecha, el posteo destacado: cuenta, hace cuánto, texto, foto con el resultado y los escudos, y los contadores.
- Foto según el tipo de nota: resultado → `gol`; lesión → `lesion`; mercado → `fichajes`; declaraciones → `prensa`; sanción → `sancion`; título → `victoria`; mala racha o despido → `derrota`; selección → `selecciones`.
- Las tarjetas de resultado con franjas de colores de la 13.0 se eliminan.
- **Vertical**: fecha, Avanzar, el posteo destacado y debajo las notas en lista, con la foto a la izquierda.

## El resto de la app

Todas las demás pantallas se arman solo con estos componentes: cabecera de sección con su foto, paneles, sub-pestañas, tablas, cartas y botones. Sin estilos propios por pantalla.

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

Torneos, Online y Cuenta quedaron con el estilo anterior en la 13.0 (título centrado y dibujos): pasalos a cabecera de sección y paneles.

## Qué se elimina de la 13.0

- Los dibujos grandes de los mosaicos (pelota, trofeo, edificio, calendario, globo, pizarra).
- El verde como fondo de paneles y el estadio dibujado en SVG.
- Las camisetas lisas como imagen de jugador.
- Las letras de joystick de la barra inferior.
- Las pestañas deslizables arriba en vertical.
- Las píldoras verdes de las sub-pestañas.

## Método de trabajo

1. Pasá los valores de `diseno/maqueta.css` a los componentes reales de la app. La maqueta es la referencia, no se publica como pantalla.
2. Por cada pantalla objetivo, sacá una captura a 1280×720 y otra a 390×844 con los mismos datos de ejemplo cuando se pueda, y armá una comparación lado a lado con `diseno/objetivo/`. Corregí hasta que coincidan en estructura, colores, tamaños y fotos.
3. Después llevá el resto de la app a los mismos componentes.
4. Actualizá las pruebas de diseño que hoy exigen lo contrario (fondo verde, mosaicos sin foto, barra con B / X / Y). Las pruebas de comportamiento no se tocan.
5. Entregá todo junto: comparaciones y capturas de todas las pantallas en `capturas-ci`, CI en verde y el link de la rama. No publiques en `main`.
