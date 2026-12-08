# MODO CARRERA · Movimiento

Esta guía dice qué se mueve en la app, cómo y cuánto. Va junto con `GUIA.md`: el rediseño y el movimiento se construyen en el mismo trabajo.

- **Las reglas** salen de las skills de Emil Kowalski, que están en `.claude/skills/` (licencia MIT). Usalas mientras trabajás: `emil-design-eng` y `animate` para construir, `choreograph` para las entradas en grupo, `mobile-native` para el celular, `animation-performance` si algo pierde cuadros y `review-animations` para revisar al final.
- **La referencia que funciona** es la maqueta: `diseno/movimiento.css` y `diseno/movimiento.js`. Abrí `diseno/index.html` y navegá: las pestañas, los botones y los mosaicos llevan de una pantalla a otra con el movimiento ya puesto. Copiá los valores de ahí.

## La idea

El movimiento tiene que servir para algo: responder al toque, mostrar de dónde sale una cosa o festejar un momento. Si es solo adorno y se ve todo el tiempo, no va.

**Cuanto más seguido se ve algo, menos se anima.**

| Qué tan seguido se ve | Qué hacemos | Ejemplos en el juego |
|---|---|---|
| Todo el tiempo | Casi nada: un fundido corto | Cambiar de pestaña, abrir una lista, pasar de fila |
| Varias veces por sesión | Movimiento corto y claro | Avanzar un día, abrir la ficha de un jugador, una ventana |
| De vez en cuando | Movimiento normal | Entrar a un modo, abrir el menú del partido |
| Pocas veces y con emoción | Acá va lo más rico | Previa, gol, final del partido, fichaje cerrado, sorteo, campeón |

## Valores

```css
--ease-out: cubic-bezier(.23, 1, .32, 1);      /* entradas, salidas y respuesta al toque */
--ease-in-out: cubic-bezier(.77, 0, .175, 1);  /* cosas que se mueven dentro de la pantalla */
--ease-drawer: cubic-bezier(.32, .72, 0, 1);   /* hojas que suben desde abajo */
--t-press: 160ms;  --t-fast: 180ms;  --t-base: 240ms;  --t-sheet: 480ms;
```

## Reglas fijas

1. Solo se animan `transform` (y `scale` / `translate`), `opacity` y `clip-path`. Nunca ancho, alto, márgenes ni posición. Nunca `transition: all`.
2. Lo que entra o sale usa `--ease-out`. Lo que se mueve dentro de la pantalla usa `--ease-in-out`. Nunca `ease-in`.
3. La interfaz se mueve en menos de 300 ms. Las ventanas y las hojas pueden llegar a 500 ms.
4. Nada aparece desde `scale(0)`: se entra desde `scale(.95–.97)` con `opacity: 0`.
5. La salida es más corta que la entrada.
6. Lo que se puede interrumpir usa transiciones, no `@keyframes`, para que cambie de rumbo sin saltar.
7. Una sola entrada por contenedor. El escalonado va de 30 a 80 ms entre piezas, con saltos que se achican, y dura menos de 300 ms en total. Nunca se escalona el contenido de una pestaña ni las filas de una lista.
8. El `:hover` va solo dentro de `@media (hover: hover) and (pointer: fine)`.
9. Con `prefers-reduced-motion: reduce` quedan los fundidos y se van los desplazamientos.
10. El movimiento nunca frena al usuario: todo se puede tocar apenas se ve.
11. Simular un partido o avanzar rápido no espera ninguna animación.

## Qué se mueve y cómo

### Siempre

| Qué | Cómo |
|---|---|
| Todo lo que se aprieta (botones, pestañas, mosaicos, cartas, filas con acción) | `scale: .97` en `:active` (los mosaicos y cartas, `.98`), 160 ms, `--ease-out` |
| Mosaicos con foto, con mouse | La foto pasa a `scale: 1.03` y se aclara un poco, 240 ms |

### Navegación

| Qué | Cómo |
|---|---|
| Pestañas principales, barra inferior y sub-pestañas | El marcador amarillo se desliza hasta la pestaña nueva: 240 ms, `--ease-in-out`. El contenido nuevo entra desde el lado de la pestaña elegida (18 px, 240 ms) mientras el viejo sale hacia el otro lado (170 ms) |
| Previa ↔ Alineaciones | Igual |
| Cualquier cambio de pantalla | Es un fundido cruzado: la vista vieja queda encima y se desvanece mientras entra la nueva. Nunca se ve la pantalla vacía |
| Entrar a otra sección (del inicio a la carrera, a un torneo, a Federación) | Los bloques de la pantalla suben 12 px con fundido, 300 ms, escalonados en 0, 45, 80, 105, 125 y 140 ms |
| Volver | Mismo movimiento, sin escalonado |

### Controles

| Qué | Cómo |
|---|---|
| Interruptor | La perilla se desliza 180 ms; el color cambia a la vez |
| Opciones segmentadas y categorías | El fondo amarillo se desliza hasta la opción elegida, 240 ms |
| − / + | El número nuevo entra desde abajo si sube y desde arriba si baja, 140 ms |
| Favorito | La estrella se llena y hace un pequeño rebote, 300 ms |
| AVANZAR | El día marcado se desliza al siguiente, 240 ms |
| Barras y medidores | Crecen desde la izquierda la primera vez que se ven, 400–600 ms, `--ease-out` |
| Caja y gemas | Cuando cambian, el número rueda hasta el valor nuevo en 400 ms |

### Ventanas y hojas

| Qué | Cómo |
|---|---|
| Ventana (menú del partido, confirmaciones) en compu | El fondo se oscurece en 200 ms. La ventana entra desde `scale(.96)` con fundido, 240 ms; sale en 160 ms |
| La misma ventana en celular | Es una hoja: sube desde abajo en 480 ms con `--ease-drawer`. Se arrastra con el dedo 1:1 y se cierra por distancia o por un gesto rápido hacia abajo. Hacia arriba, frena |
| Ficha del jugador en celular | La misma hoja |
| Avisos | Entran desde abajo con fundido, 400 ms; se cierran deslizándolos |
| Menús desplegables | Salen desde el botón que los abre (`transform-origin` en el botón), desde `scale(.97)`, 160 ms |

### Momentos fuertes

| Momento | Cómo |
|---|---|
| Previa | Las figuras entran desde los costados (28 px, 450 ms). Los escudos crecen desde `scale(.92)`. Los botones suben escalonados. ¡A JUGAR! tiene un aro que se abre cada 6 segundos, empezando a los 2,5 |
| Final del partido | El título se descubre de izquierda a derecha (520 ms). Los escudos entran desde los costados, el resultado aparece con un rebote corto, los goles suben de a uno, las barras de estadísticas crecen y la nota de la figura aparece al final. En una derrota no hay rebote: todo entra con un fundido más lento |
| Gol durante el partido | El número del marcador hace un rebote corto y el marcador toma por un instante el color del equipo que marcó |
| Fichaje cerrado | El tilde se dibuja y la tarjeta del jugador sube |
| Sorteo | Las bolillas se van revelando con pasos de 100–150 ms |
| Campeón, ascenso | Papelitos durante 2–3 segundos y el trofeo entra con un rebote. Una sola vez |
| Logro y subida de nivel | Un aviso con un brillo que lo cruza |

Solo en estos momentos se permite el rebote (`cubic-bezier(.34, 1.56, .64, 1)`) y un escalonado más largo.

### Lo que no se anima

- El contenido de una pestaña no se escalona: entra todo junto.
- Las filas de tablas y listas al cargar o al ordenar.
- Nada que se dispare con el teclado.
- El texto mientras se escribe.
- El partido en 2D: su animación ya la maneja el motor y no se toca en este trabajo.

## Base de celular

- `-webkit-tap-highlight-color: transparent` y `overscroll-behavior: none` en `html`.
- `touch-action: manipulation` en todo lo que se toca; `user-select: none` solo en los controles.
- `100dvh` para la pantalla completa, no `100vh`.
- `viewport-fit=cover` y `env(safe-area-inset-bottom)` en las barras de abajo.
- Los campos de texto, con letra de 16 px o más para que el celular no haga zoom.
- La respuesta al toque va en `:active`, no en `click`. **En iPhone, `:active` solo se dispara si el documento tiene un listener de `touchstart`** (alcanza con uno vacío y pasivo). Sin eso, nada responde al dedo.
- Nada de `backdrop-filter` ni `filter: blur()` en vivo sobre capas grandes: el desenfoque va en la imagen.
- Las fotos se precargan apenas abre la app, así no aparecen de golpe en medio de una entrada.
- Probalo en un celular de verdad, no solo en el emulador.

## Cómo llevarlo a la app

1. Un solo archivo de valores y reglas generales (`css/movimiento.css`) y un módulo chico de ayuda. Sin librerías: transiciones CSS y la Web Animations API alcanzan.
2. Los movimientos de «Momentos fuertes» se aplican solo donde el juego ya tiene ese momento (previa, final del partido, celebraciones, sorteos, avisos). No se agregan pantallas nuevas.
3. Las pruebas corren con el movimiento apagado: una bandera como las que ya existen (`MC_SORTEO_MS`, `MC_VIDEO_MS`) o `reducedMotion: 'reduce'` en Playwright. Así las capturas salen quietas y las pruebas de comportamiento no cambian. En la maqueta eso mismo se logra con `?estatico`.
4. Al terminar, pasá la skill `review-animations` sobre lo que hiciste y poné su tabla en el informe.
