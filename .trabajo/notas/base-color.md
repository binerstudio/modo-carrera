# base-color · notas de avance

Encargo: color, fondo y componentes comunes (css/fifa.css, css/en/*.css, tema.js, index.html, manifest, sw.js, FX.css / FX.fondo).

## Avance
(2.ª corrida: la 1.ª se cortó; su trabajo quedó en el commit WIP de4c274. Relevé qué había y sigo desde ahí.)
- [x] Leído BRIEF, GUIA, MOVIMIENTO, mapa/armazon.md, mapa/pruebas.md (0, 2.5, 3, 6).
- [x] 2. tema.js: :68-70 gris carbón (hsl 156, 15 %; bordes oscuros → rgba(245,245,240,.10); panel opaco → .80), :151 suma `\.en-` a la excepción de esquinas, :201 theme-color #050807 (claro queda #e8f0eb).
- [x] 1. variables: css/fifa.css bloque 1 (--en-*, alias --fx-*/--eb-*, html.mc-claro). (hecho en la 1.ª corrida; falta verificar con etapa-b)
- [x] 3. fondo: body.fx::before/::after + data-en-fondo + FX.fondo (hecho; falta mirar capturas)
- [x] 4. limpieza: assets/fifa borrado, sin estadio.svg, sin backdrop-filter/blur en fifa.css, mc12-diseno.css, torneo-zona.css, index.html (queda `filter:blur(1px)` en css/cuenta.css:10, que no es mío: pedido)
- [x] 5. portado: css/fifa.css + css/en/*.css + ref/armazon-maqueta.css. Verificado en la 2.ª corrida: `node herramientas/verificar-reparto.mjs --cascada --minimo` → 871 átomos, 0 faltantes/repetidos, orden igual; 5882 elementos × 19 pantallas × 2 tamaños, 0 diferencias de estilo calculado.
- [x] 6. carga diferida: FX.css, cssCarrera, cssReposo, despues('newcareer'); css/fifa-carrera.css borrado
- [x] 7. arranque: index.html (theme-color, #mc-arranque), manifest, sw.js CORE
- [x] 8. cableado: css/movimiento.css, js/movimiento.js, js/fifa/<área>.js y enlaces en index.html
- [ ] 9. peso (medir y anotar)
- [ ] 10. comprobación (capturas oscuro/claro, etapa-b, logo, actualizacion-sw)
- [x] 10 (parcial). Pruebas: `tests/etapa-b.mjs` ✓ (exit 0, 96 pantallas), `tests/actualizacion-sw.mjs` ✓, `tests/logo.mjs` 1 falla = aserción de diseño `:162` (color exacto del fondo: ahora rgb(5,8,7) / rgb(232,240,235)). Capturas base-*.png en SCRATCH/cap (inicio, central, plantel, noticias, mercado, modal, cuenta, claro): gris carbón, sin verdes de fondo ni blur (herramientas/verdes.js da 0 y 0), 0 errores JS.
- [x] 9. PESO (2.ª corrida). `node herramientas/peso.mjs` (misma ventana que tests/carga-movil.mjs, con reparto por archivo):
  - Al retomar: **5408 KB** (5343 de la 13.0 + css/fifa.css 30,8→55,1 [+24,3] + foto de carga partido-rapido-v-m 29,2 + fondo-vertical-suave 10,2 + fifa.js +2,3 + movimiento.css/js y 7 js/fifa/<área>.js vacíos ≈2,3 − estadio.svg 3,7).
  - Ahorros aplicados en `#mc-arranque` (index.html), solo mientras está `html.mc-cargando` (body ya está `visibility:hidden`):
    1. `html.mc-cargando body :not(#_#_#_)` (+ ::before/::after/::placeholder) `{font-style:normal!important;font-weight:500!important}` → el DOM de la 12.x, que se dibuja en cursiva 800/900 antes de que actúe tema.js, deja de pedir barlow 800, 900, 800i y 900i (−94 KB). El `:not(#_#_#_)` es solo para ganarle en especificidad a los `!important` viejos.
    2. `html.mc-cargando #home>:not(#miH){display:none!important}` → es el estado final (css/mc12-diseno.css:776 los oculta cuando llega body.m12-on); así los 7 `assets/ligas/top-*.webp` perezosos del inicio viejo no se piden (−21,8 KB; antes dependía del momento: a veces bajaban y a veces no).
  - Ahora: **5293 KB** (límite 5350; margen 57) · `tests/carga-movil.mjs … 9000 5350` ✓ (4258 ms). Reparto: datos 2774,4 · js 1878,2 · css 432,0 · otros (index.html) 71,7 · img 69,3 (logo de carga 29,9 + partido-rapido-v-m 29,2 + fondo-vertical-suave 10,2) · fuentes 67,0 (500, 600, 700).
  - La precarga en reposo de css/en/*.css (FX cssReposo: 5 s después de verse + requestIdleCallback) no entra en la medición (comprobado: ningún css/en/ en la lista).
  - De dónde puede salir cada KB más (para el ajuste fino):
    - css/fifa.css 55,1 KB: 28,7 KB son el bloque «4. HEREDADO 13.0» (armazón viejo 7 KB, #miH viejo 6,2 KB, vertical viejo 8,3 KB, componentes fx- 5,4 KB…) → se va cuando el armazón y el inicio lo reemplacen; la cabecera de comentarios pesa 2,4 KB.
    - css/inicio.css 8,5 KB (lo reemplaza el inicio nuevo).
    - barlow 800 (22,6 KB) va a volver cuando el inicio use títulos 800 (hoy nada visible del inicio lo pide).
    - Fotos del inicio vertical ≈204 KB: NO entran (57 de margen). Hace falta cargar tarde las de abajo del pliegue o subir el límite: decisión del orquestador.
    - CSS que se puede diferir (no es mío, no lo toqué; hay que ver quién lo necesita al abrir): torneo-zona.css 38,3 · cuenta.css 26,1 · torneos.css 20,1 · etapa-d.css 17,0 · etapa-a.css 15,2 · etapa-c.css 11,3.
    - js/fifa/pantallas.js 15,7 KB (solo sirve en la carrera) y los js/fifa/<área>.js cuando crezcan: se pueden cargar al salir del inicio (hoy están enlazados en index.html, como pide el encargo).
    - logo de carga 29,9 KB: lo exige tests/logo.mjs:131, no se puede sacar.
- [x] Extra (2.ª corrida): `body.fx .page>.en-r` se ve aunque el CSS de la 12.x oculte a los hijos «ajenos» de cada página (css/fifa.css, debajo de `.en-main`). Comprobado en dashboard, squad, tactics, market, league, match, newcareer, board y news: `.en-r.en-main` → flex, `.en-r` → block, con atributo `hidden` → none.
- [x] 10. Comprobación final: ver «Verificado» abajo.

## Convenciones para los que siguen (están también en la cabecera de css/fifa.css)
- Raíz de cada render nuevo: `<div class="en-r en-main en-s-<pantalla>" data-tema="fijo">`. Lo que la maqueta colgaba de `body.s-<pantalla>` cuelga de `.en-s-<pantalla>` (hoy: `.en-s-jugar` en css/fifa.css, `.en-s-tacticas` en css/en/plantel.css, `.en-s-nuevacarrera` en css/en/nuevacarrera.css).
- `.en-main` = columna flexible con `min-height: calc(var(--en-alto) - var(--en-arriba) - var(--en-abajo))`. `--en-alto` = 100dvh (100vh sin soporte); `--en-arriba` = barra + pestañas + 10 px + zona segura; `--en-abajo` = ayuda + 18 px + zona segura. **El armazón tiene que redefinirlas** cuando cambie las barras (vertical, inicio, pantallas sin barras, acostado).
- Una raíz `en-r` hija directa de `.page` se muestra sola; para ocultarla, atributo `hidden` (no `style.display`).
- Colores siempre por variable (`--en-*`); como TEXTO de color usar `--en-yx / --en-okx / --en-redx / --en-infox / --en-nar` (en claro se oscurecen). Velos y líneas: `rgb(var(--en-v) / .14)`. Bloques con foto quedan «de noche» en modo claro: sumar la clase `en-noche` a un bloque nuevo con foto.
- Amarillo fino: `box-shadow: inset`, `outline` o pseudo-elemento (ya hecho en `.en-dia`, `.en-card.en-on`, `.en-sl i u`).
- CSS por área: `FX.css('<área>')` (una sola vez, `data-tema="fijo"`, misma `?v` que css/fifa.css, siempre en el mismo orden: después de css/fifa.css y antes de css/movimiento.css). Al salir del inicio entran carrera + central, plantel, partido, noticias, fichajes, oficina, temporada. `nuevacarrera` entra en `despues('newcareer')`. **`torneos`, `cuenta` y `federacion` las tiene que pedir cada pantalla al abrirse** (`window.FX && FX.css('torneos')`); igual llegan solas ~5 s después de verse el juego (precarga en reposo).
- Fondo: `FX.fondo('previa' | 'victoria' | 'derrota')`; `FX.fondo()` vuelve al general. `despues(id)` lo saca solo al ir a cualquier página que no sea `match`.
- Dentro de cada css/en/<área>.css: el tramo `PORTADO:INICIO … PORTADO:FIN` sale de herramientas/repartir.mjs (no editarlo a mano si se quiere seguir pudiendo verificar); los ajustes al DOM real van DESPUÉS de `PORTADO:FIN`. Lo que dice «Venía de css/fifa-carrera.css» es el estilo 13.0 del DOM viejo (central, plantel, previa, noticias), ya en gris carbón: cada área lo borra cuando tenga su render.
- Verificador: `node SCRATCH/herramientas/verificar-reparto.mjs [--cascada [--minimo]]`. Peso: `node SCRATCH/herramientas/peso.mjs`. Verdes y desenfoques de una pantalla: pasos `SCRATCH/herramientas/verdes.js` con cap.mjs.

## Bloques que quedaron afuera
(no aplica: esta etapa no dibuja pantallas)

## Pedidos a la base / a otros
- `css/cuenta.css:10` (`#mcCta .cbg .luz`) conserva `filter:blur(1px)`: no es archivo de esta etapa. Es un reflejo chico y decorativo; lo saca quien rehaga Cuenta.
- `tests/logo.mjs:162` exige el color viejo del fondo (`rgb(10,31,24)` / claro `rgb(232,240,235)`): ahora el oscuro es `rgb(5,8,7)` (el claro no cambió). Es aserción de diseño → la actualiza el arnés.
- `INFORME_ESTADIO.md:9` todavía nombra `assets/fifa/estadio.svg` (documento, no es mío).
- css/en/temporada.css: el portado convirtió la variable local `--g` (separación del cuadro de copas) en `--en-g`, que choca de nombre con el verde de marca `--en-g`. Dentro de `.en-bk2` no usar `var(--en-g)` como color (o renombrarla a `--en-gx` al rehacer Copas).
- La ventana `#modal>#sheet` sigue con el aspecto 13.0 (esquinas 14 px, degradé gris carbón): la rehace el armazón (ventana / hoja). El velo ya es liso.

## Decisiones
- Modo claro: fondo `#e8f0eb` liso sin foto ni viñeta, paneles `rgb(252 253 251 / .94)`, texto `#0F1412`; theme-color claro `#e8f0eb`. Las pantallas con `data-en-fondo` (previa, final) y los bloques con foto quedan de noche también en claro.
- tema.js: bordes oscuros → `rgba(245,245,240,.10)` (o .07 si el borde original era translúcido); fondos oscuros → hsl(156, 15 %, …).
- Pantalla de carga: `partido-rapido-m` (>600 px) / `partido-rapido-v-m` (≤600 px) + velo radial + logo apilado.
- `sw.js`: `VERSION` quedó igual (`mc-13.0.0`), como manda el BRIEF §3; solo cambió la lista CORE (135 entradas, todas existen).
- Ahorro de arranque dentro de `#mc-arranque` (ver punto 9): solo actúa mientras está la pantalla de carga.

## Pendientes
- El peso va a subir cuando el inicio use sus fotos y el peso 800: margen actual 57 KB (ver punto 9 «de dónde puede salir cada KB»).
- No corrí la suite entera (solo etapa-b, logo, actualizacion-sw, carga-movil).
- No probé en un celular de verdad ni en Safari el `:not(#_#_#_)` del arranque (si un navegador viejo no lo entiende, descarta la regla y solo se pierde el ahorro).

## Verificado (2.ª corrida, con el árbol final)
- `node tests/etapa-b.mjs …` ✓ exit 0 (96 pantallas: 390/1280 × oscuro/claro) · `node tests/actualizacion-sw.mjs` ✓ · `node tests/cuenta.mjs …` ✓ · `node tests/carga-movil.mjs … 9000 5350` ✓ (5293 KB, 4258 ms).
- `node tests/logo.mjs …`: 49 OK, 1 FALLA = `:162` color exacto del fondo (aserción de diseño de la 13.0; ahora rgb(5,8,7)).
- `verificar-reparto.mjs --cascada --minimo`: 871 átomos, 0 faltantes / repetidos; 5882 elementos, 0 diferencias.
- Capturas miradas (SCRATCH/cap/base-*.png): inicio, central, plantel, noticias, mercado, ventana, panel de cuenta, a 1280×720 y 390×844, oscuro; inicio y central en claro; pantalla de carga en los dos tamaños. 0 errores de JS. `verdes.js`: 0 fondos verdes y 0 desenfoques en inicio, central, plantel, mercado, noticias, tabla, ventana y cuenta.
- En vivo: FX.fondo (4 fotos por orientación, sin filter), FX.css (una sola vez, fijo, ?v=13.0.0, orden estable), carga al salir del inicio (carrera + 7), nuevacarrera en `go('newcareer')`, precarga en reposo (las 12 hojas ~9 s después), sw.js CORE sin faltantes, index.html sin referencias rotas.
