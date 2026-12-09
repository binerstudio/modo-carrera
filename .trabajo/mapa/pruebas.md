# Mapa del grupo «pruebas»

Relevamiento de SOLO LECTURA de todo lo que corre el CI en cada push (`.github/workflows/pruebas.yml`, pasos «livianas», líneas 33-98) y de lo que el rediseño «Estadio de noche» les va a romper. Todo lo que se afirma lleva archivo:línea. Lo que no verifiqué corriendo lo digo.

Herramientas que dejé (se pueden volver a correr):
- `/tmp/claude-0/s/798034065334/scratchpad/mapa/pruebas-tools/sel.mjs` → `selectores.json` (selectores y funciones del juego que usa cada prueba).
- `/tmp/claude-0/s/798034065334/scratchpad/mapa/pruebas-tools/anexo.mjs` → genera el anexo «selectores por pantalla» que está al final de este archivo.
- `/tmp/claude-0/s/798034065334/scratchpad/mapa/pruebas-tools/sonda.js` → pasos para `cap.mjs --json` que leen el estado actual (clases, barra, ayuda). Captura: `/tmp/claude-0/s/798034065334/scratchpad/cap/pruebas-sonda-v.png`.
- Ya había (no es mío) `/tmp/claude-0/s/798034065334/scratchpad/mapa/run/kb.mjs` y sus registros `kb.log` y `carga-movil.log`: los usé para el punto de los KB.

---

## 0. Lo más importante (leer esto primero)

1. **Margen de KB: 7.** `tests/carga-movil.mjs` falla si al abrir se descargan más de 5350 KB (`pruebas.yml:50`, `carga-movil.mjs:38`). Hoy se descargan **5343 KB** (`mapa/run/carga-movil.log`). Cualquier CSS, JS o foto nueva que cargue el inicio sin sacar otra cosa rompe el CI. Detalle y presupuesto en §3.
2. **Ninguna prueba usa `reducedMotion`** y solo 8 de 28 ponen `MC_SORTEO_MS`/`MC_VIDEO_MS`. El movimiento nuevo tiene que quedar apagado solo cuando `navigator.webdriver` es `true` (verificado: es `true` con Playwright acá) salvo que la página diga lo contrario con `window.MC_MOV_OFF`. **No se puede colgar del interruptor que ya existe** (`html.md-sinanim`): `tests/etapa-d.mjs:325-328` exige que con las animaciones prendidas esa clase NO esté. Propuesta en §5.
3. **El modo claro y los temas de acento son funciones con prueba de comportamiento** (`tests/cuenta.mjs:245-246`): `html.mc-claro` con fondo del `body` de luminancia > 0,85 y `--oro2` = `#b9c2d0` en `#mcCta` con el tema «grafito». La guía solo define colores oscuros. Hay que decidir la paleta clara (§9, duda 1).
4. **`js/etapa-b/tema.js` reescribe colores y radios de TODAS las hojas** que no lleven `data-tema="fijo"` (`tema.js:179-180`), y aplana a 3 px todo `border-radius` mayor a 4 px en px de cualquier hoja cuyo selector no contenga `fx-`, `#fxHub`, `#fxPrev`, `#fxAli`, `#fxNews`, `.m2d` o `canvas` (`tema.js:142-151`), incluso en hojas «fijo». También reescribe estilos en línea con color salvo dentro de `[data-tema="fijo"], svg, .club-badge, canvas` (`tema.js:187`). La base tiene que resolver esto (§6).
5. **En vertical, la barra de abajo tiene que ser el mismo `nav.nav`** (y en el inicio, el mismo `#miH .fx-tabs`), no un elemento nuevo con el viejo oculto: `tests/etapa-a.mjs:182-185` exige `getComputedStyle(document.querySelector('.nav')).display !== 'none'` a 390×844 después del partido y `=== 'none'` durante el partido (`etapa-a.mjs:173`); `tests/rediseno.mjs:89` hace clic real en `#miH .fx-tabs button >> nth=i` a 393×852.
6. **El inicio tiene 19 selectores que Playwright toca de verdad** (visibles y con clic) en pruebas de comportamiento, a 393×852 y sin partida: `.md.<modo>`, `.bts .b1`, `.bts .b2`, `.usr`, `.cfg`, `.logo`, `.st .gm`, `.st .nt`, `.st .esc`, `.rap`, `.prx`, `.lc`, `.lh a`, `.tit`, `.cont`, `.fx-tabs button`. La maqueta vertical no muestra engranaje ni escudo arriba, y sin partida muestra solo «Nueva partida»: choca con `rediseno.mjs:46,67,94` (§9, dudas 3 y 4).
7. **Las 4 auditorías de diseño «etapa B»** (etapa-b, etapa-c, etapa-d, federacion; ~560 pantallas entre anchos y modos) prohíben: rayas finas doradas (≤4 px × ≥24 px con fondo dorado, incluido el acento), bordes dorados en algo que no sea `button, a, input, select, [role=tab]`, más de 2 elementos con dorado que no sea exactamente el acento, más de una fila `role="tablist"` por pantalla y cualquier cosa fuera del ancho. La guía pide subrayado amarillo, barra amarilla a la izquierda y rombo con borde amarillo. Se resuelve casi todo sin tocar la prueba dibujando con `box-shadow: inset` o pseudo-elementos (la maqueta ya lo hace así en las filas: `diseno/maqueta.css:88,308,430`); lo que no, se actualiza (§2.5 y §7).
8. **El CI tarda 85 de 115 minutos** (corrida 48095807153 del 8-dic, commit a4ea1d8). Quedan ~30 minutos para pruebas nuevas.

---

## 1. Qué corre el CI en cada push

`on: push` (toda rama; los commits con `[skip ci]` no disparan) y `workflow_dispatch` (`pruebas.yml:6-8`). Un solo job, `timeout-minutes: 115` (`pruebas.yml:14`), Node 20, `playwright@1.48.2` + chromium (`pruebas.yml:24-25`), servidor `python3 -m http.server 8080` en la raíz y 8081 para la versión vieja (`pruebas.yml:26-31`). Las «pesadas» (`pruebas.yml:100-131`) solo corren a mano: `online-real`, `ligas-real`, `motor`, `regresion`, `v3html`, `v3tv`, `v3pantalla`; no las detallo.

Duración = la real del último CI verde (corrida 48095807153, 13.0). Tipo: C = comportamiento (no se toca), D = diseño (se actualiza), C+D = mixta (se indica el tramo de diseño).

| # | Paso (`pruebas.yml`) | Archivo | Qué controla | Tipo | Dura | Ventana / contexto | Banderas | ¿Le pega el rediseño? |
|---|---|---|---|---|---|---|---|---|
| 1 | :34 | `motor-v3.mjs 300` | Motor v3 en Node, sin navegador | C | 487 s | — | — | No |
| 2 | :36 | `v3juego.mjs` | Partido del usuario con el v3 en vivo, cambios, guardado | C | 25 s | 390×844 (`:17`) | ninguna | Solo si se rompe `openMatch`/`mcMainAction`/`#m2dHost` |
| 3 | :38 | `v3marcador.mjs` | Marcador único, local a la izquierda, reloj contra el 2D | C | 227 s | 900×1000 (`:20`) | ninguna | Lee `#m12M .pn.ev.all .er strong` (`:49`) y usa `MC12.mTab` |
| 4 | :40 | `temporadas.mjs 3` | 3 temporadas sin tocar nada | C | 90 s | 390×844 | ninguna | No (solo funciones) |
| 5 | :42 | `ficha.mjs 400` | Ficha de cualquier jugador y del club | C | 9 s | 390×844 | ninguna | Lee `#playerProfile`, `#sheet`, `#world` (`:41-61`) |
| 6 | :44 | `rotacion.mjs` | Rotación automática | C | 64 s | 390×844 | ninguna | No |
| 7 | :46 | `mercado.mjs` | Negociación, cuotas, cláusulas | C | 20 s | 390×844 | ninguna | Lee `#e5Fin`, `#negos button.send`, `#sheet`, `#e5Aviso` (`:120-128`) |
| 8 | :48 | `divisiones.mjs 3` | Ascensos y descensos | C | 628 s | 390×844 | ninguna | No |
| 9 | :50 | `carga-movil.mjs 9000 5350` | Tiempo hasta verse y KB al abrir (iPhone 13, CPU ÷4) | rendimiento | 47 s | iPhone 13 = 390×664, dpr 3 (`:10`) | ninguna | **Sí: 7 KB de margen** (§3) |
| 10 | :52 | `eventos.mjs 30 10` | Auditoría de eventos del partido | C | 19 s | por defecto 1280×720 (`:18`) | ninguna | No |
| 11 | :54 | `etapa6.mjs` | Formatos, clásicos, torneos | C | 165 s | 390×844 | ninguna | Clics reales en el asistente de torneos (`:195-203`) |
| 12 | :56 | `integracion.mjs` | Divisiones con formatos, torneos | C | 7 s | 390×844 | ninguna | Lee `#mcTor` |
| 13 | :58 | `online-nucleo.mjs` | Núcleo online en Node | C | 1 s | — | — | No |
| 14 | :60 | `online-sin-cuenta.mjs` | Sin cuenta, sin internet, sin claves | C | 33 s | 390×844 | ninguna | `#mcOn` visible (`:40,51-53`); revisa `js/`, `data/`, `index.html`, `sw.js` buscando claves (`:74`) |
| 15 | :62 | `rediseno.mjs` | Inicio (ningún botón muerto), asistente y torneos; capturas | C + D (`:222-284`) | 67 s | 393×852; 1366×900; 390×664; 430×732; | ninguna | **Sí, mucho** (§2.4 y §8) |
| 16 | :64 | `zona-torneo.mjs` | Torneo de 32 hasta el campeón, botones, capturas | C (+capturas `:227-265`) | 181 s | 393×852 | ninguna | 71 selectores con clic real en `#mcTor` |
| 17 | :66 | `actualizacion-sw.mjs` | El service worker sirve la versión nueva | C | 10 s | 390×844, servidor propio :8093 | ninguna | Formato de `sw.js` y `<title>` (§3.2) |
| 18 | :68 | `cuenta.mjs` | Pantallas de cuenta y ajustes (Supabase simulado) | C (+capturas `:292-296`) | 92 s | 393×852 | ninguna | **Modo claro y tema** (`:245-246`); 62 selectores con clic real |
| 19 | :70 | `ligas.mjs` | Ligas online con 3 usuarios | C (+capturas `:425-431`) | 146 s | 393×852, 430, 860×900 | ninguna | Barrido de botones `#mcLig button` (`:48-67`), desbordes (`:70-71`) |
| 20 | :72 | `escritorio.mjs` | Nada gigante, diminuto ni afuera en 390, 430, 1280, 1440, 1920 | D | 180 s | esos 5 anchos (`:18`) | ninguna | **Sí** (§2.2) |
| 21 | :74 | `partido-igual.mjs` | El partido de torneo y online es el de la carrera | C | 246 s | 393×852; 1240×700 | ninguna | Menú del partido `#sheet .vp …` y `#m12M [data-c]` con clic real (`:47-67`) |
| 22 | :76 | `v3-revision.mjs 6` | Cinta del v3 en Node | C | 5 s | — | — | No |
| 23 | :78 | `etapa-a.mjs 5` | Valor de mercado, entrenamiento, sorteos, escudos, tablas, partido sin salida | C | 239 s | 390×844 (`:20`) | `MC_SORTEO_MS=0`, `MC_VIDEO_MS=0` (`:26`) | **Barra `.nav`** (`:171-185`), `#league tr[class*=" z-"]`, `#m12T .tk svg`, `#eaSorteo` |
| 24 | :80 | `etapa-b.mjs` | Diseño «profesional» + funciones (títulos, elegir equipo, ficha, menú del club, temporadas, negociación) | C + D (`:39-65`, `:96-118`, `:122-136`, `:233`) | 281 s | 390×844 y 1280×800, oscuro y claro | idem (`:30`) | **Sí** (§2.5) |
| 25 | :82 | `etapa-c.mjs` | Calendario, otras ligas, selección, cantera + auditoría | C + D (`:172-221`) | 220 s | 390×844 y 1280×800, oscuro y claro | idem + `MC_IA_NUEVAS='v2'` (`:34`) | Auditoría (§2.5) |
| 26 | :84 | `etapa-d.mjs` | Noticias, pack, prensa, celebración, gemas + auditoría | C + D (`:274-328`) | 218 s | idem | idem (`:31`) + `MC_PRENSA_OFF=1` (`:313`) | Auditoría; `md-sinanim` (`:325-328`) |
| 27 | :86 | `federacion.mjs` | Modo Federación + 40 pantallas × 5 anchos × 2 modos | C + D (`:345-431`) | 526 s | 390, 430, 1280, 1440, 1920 (`:408`) | idem (`:32`) | Auditoría; barrido `#mcFed button` (`:289-307`) |
| 28 | :88 | `ascensos.mjs` | Ascensos ≠ descensos y el editor «Nivel 1 ↔ 2» | C (+capturas) | 105 s | 390×844 y 1280×800, oscuro y claro (`:130`) | idem (`:28`) | Es la pantalla objetivo 17: textos exactos y `[data-…]` (`:134-158`) |
| 29 | :90 | `fifa.mjs` | El diseño de la 13.0 | D | 66 s | 1280×720 y 390×844 (`:66`) | idem (`:34`) | **Sí, entera** (§2.1) |
| 30 | :92 | `logo.mjs` | Marca, íconos, logo en cada pantalla, color de fondo | D | 50 s | 390×844 y 1366×900, oscuro y claro (`:119`) | idem (`:93`) | **Sí** (§2.3) |
| 31 | :94 | `tactica-resultados.mjs 500` | La táctica cambia resultados (Node) | C | 528 s | — | — | No |
| 32 | :96 | `actualizacion.mjs … 12.2.2` | Carrera de la 12.2.2 abre con esta versión | C | 12 s | por defecto | ninguna | Lee `#playerProfile .mc4-atr [data-attr]`, `#e5Fin` (`:70,79`) |
| 33 | :98 | `actualizacion.mjs … actual` | Carreras de la 12.6.0 | C | 24 s | por defecto | ninguna | idem |

Total del job: 15:37:21 → 17:02:08 = 84 min 47 s.

Casi todas crean la partida igual: `go('newcareer')`, `#country.value = …`, `fillClubs()`, `#clubChoice.value = …`, `createCareer()` (por ejemplo `fifa.mjs:38`). **`#country`, `#clubChoice`, `#manager`, `#difficulty`, `fillClubs` y `createCareer` son intocables** aunque la pantalla «Nueva carrera» se redibuje encima.

---

## 2. Pruebas de diseño, aserción por aserción

### 2.1 `tests/fifa.mjs` (toda de diseño)

Contexto sin `reducedMotion` (`:31`); apaga sorteo y video (`:34`). Recorre 1280×720 y 390×844 (`:66`). Capturas en `tests/out/fifa/` (`:24,59`).

| Línea | Texto de la aserción | Con el rediseño |
|---|---|---|
| 61 | `7) … algo se sale del ancho` (visibles fuera de `svg,[aria-hidden="true"]`, sin antepasado con `overflow-x` auto/scroll/hidden, `right > W+2` o `left < -2`; `:47`) | Se mantiene. Ojo con la cancha en perspectiva y las figuras: el contenedor tiene que tener `overflow: hidden` (la expresión de `:47` no reconoce `clip`). |
| 62 | `1) … un panel tiene esquinas redondeadas de Npx` (`.fx-panel,.fx-tile`, máx. 4) | Compatible (3 px). Si cambian las clases, queda sin paneles y pasa vacía: actualizar el selector. |
| 71 | `1) el fondo no es el estadio` → `/estadio\.svg/` en `body::before` (`:51-52`) | **FALLA** (la guía elimina `estadio.svg`). Pasa a `fondo-(horizontal\|vertical)-suave`. |
| 80 | `2) pestañas del inicio` = `INICIO,JUGAR,ONLINE,FEDERACIÓN,PERSONALIZAR` en `#miH .fx-tabs button` | Pasa si la barra de abajo del celular sigue siendo `#miH .fx-tabs`. |
| 81 | `1) la pestaña activa del inicio no es amarilla en mayúscula` (`#miH .fx-tabs .on`, `rgb(242, 194, 48)`) | Compatible. |
| 83 | `2) los 6 mosaicos del inicio` (`#miH .fx-tile` = 6, títulos en `h1,h2`) | Compatible si se conservan clase y títulos. |
| 84 | `2) los mosaicos no tienen su imagen a la derecha` (`.fx-art svg,.fx-art img` ≥ 5) | **FALLA** si la foto va como fondo CSS. Pasa a «tiene foto de `assets/ui/`». |
| 85 | `1) íconos de estado arriba a la derecha` (`.st .gm/.nv/.nt/.esc` existen; `.st` a la derecha) | Pasa mientras existan en el DOM (no pide que se vean). |
| 86 | `1) el logo no está arriba a la izquierda` | Compatible. |
| 88 | `2) compu: el inicio no es una grilla de 2 columnas` | Compatible (objetivo `inicio-h.jpg`: 2 columnas × 3 filas). |
| 89 | `2) celular: los mosaicos no van en 1 columna` y `el mosaico principal no es el más alto` | **FALLA** la primera (grilla 2×2 abajo). La segunda pasa con Modo carrera de 236 px. |
| 112 | `3) pestañas de la carrera` = `CENTRAL,PLANTEL,FICHAJES,OFICINA,TEMPORADA` en `nav.nav [data-fx]` visibles | Pasa si la barra inferior del celular es `nav.nav`. |
| 113 | `3) la pestaña CENTRAL no está en amarillo` (`nav.nav .fx-on`) | Compatible. |
| 114 | `3) falta la barra del último correo con LEER` (`#fxHub .mail`) | Compatible. |
| 115 | `3) el panel AVANZAR` → `backgroundColor` de `#fxHub .av` === `rgb(242, 194, 48)`, ≥5 `.dia`, `.hd` con AVANZAR | **FALLA** si solo se pone el degradado de la maqueta (`maqueta.css:63`: `linear-gradient(180deg,#F6CC45,#EDBA22)`) sin color de fondo. Poner también `background-color:#F2C230` o actualizar. |
| 116 | `3) paneles de la central` (`.ojo` y `.red` visibles, ≥2 `.not .it`, ≥3 `.tab tr`, `.tab tr.yo`) | **FALLA en celular**: el objetivo `central-v.jpg` no tiene «Para seguir de cerca» ni «Red de fichajes». |
| 117 | `1) barra de ayuda` (Volver, Guardar, Bandeja en `#fxHelp` visibles) | **FALLA en celular** (en vertical no hay barra de ayuda). En compu pasa. Falta sumar «sin letras»: hoy `#fxHelp` trae `<span class="fx-key">B</span>` (sonda). |
| 120 | `+ las pestañas no navegan` (`nav.nav [data-go="…"]`.click()) | Se mantiene. |
| 126 | `4) cancha del plantel` (`#m12Q.fx-sq`, `.fx-pitch`, ≥11 `.fld .pcd` con media, ≥11 `.fld .fx-kit,.fld img`) | Pasa si la foto es `<img>`; si es fondo, **falla**. |
| 132-134 | `4) ficha del jugador elegido` (`.pnq.sel .fx-ext`, 7 de 8 datos, `.fx-stars`; compu `x > 640`; celular `body.fx-hoja` y `y > 100`) | Revisar `.fx-stars` y los 8 rótulos contra la ficha nueva. La hoja del celular sigue. |
| 145-148 | `5) previa` (2 `.bar .t`, `.bar .x`, 2 `.fig`, 2 `.vs .cr`, `.vs .v` con V; 5 `.bts .cb` en orden; ¡A JUGAR! el más ancho) | Compatible si se conservan las clases de `#fxPrev`. |
| 153 | `5) alineaciones` (2 `.alis .col`, 11 `.r`, escudo, ≥3 colores en `.ps`) | Compatible. |
| 157 | `+ ¡A JUGAR! no abre el menú del partido` (`#fxPrev .bts .cb.jug`.click() llama `mcVerPartido` y saca `#fxPrev`) | Se mantiene (lógica). |
| 167-168 | `6) fecha grande y Avanzar`, `6) posteo de red social` (`#news .ndMast h1`, `.ndAvz`, `.ndPost .ndCu/.ndHace/.ndImg/.ndEsc/.ndPf`) | Compatible si se conservan las clases `.nd*`. |
| 173 | `3) … pestaña activa` en fichajes, oficina, temporada | Compatible. |
| 179 | `Errores de JS` | Se mantiene. |

### 2.2 `tests/escritorio.mjs` (toda de diseño)

| Línea | Aserción | Con el rediseño |
|---|---|---|
| 84 | `SVG gigantes` (>420 px, salvo `canvas,.pitch,.lpitch,.cn`; `:24`) | Las fotos no son SVG: pasa. No dibujar líneas de cancha como SVG gigante fuera de esas clases en inicio, cuenta, torneos y online. |
| 85 | `texto diminuto` (< 9,5 px × zoom, con texto directo, fuera de `svg,canvas,.lhj,[aria-hidden="true"],.club-badge-fallback,.badge-wrap`; `:25`) | La guía baja a 10 px: pasa. La maqueta tiene 9 px en `.card .cap` (`maqueta.css:112`): no usarlo en estas pantallas. |
| 86 | `se sale de la pantalla` + scroll horizontal | Se mantiene. |
| 87 | `inicio de escritorio`: `#miH .w` ≤ 1480, `#miH .grid>.fx-tile` en **2 columnas**, centrado ≤ 2 px, `#miH .hero .arte, #miH .hero img` = 0, `#miH .txt h1` ≥ 28 px, `#miH .bts button` ≥ 36 px (`:56-59`) | Compatible con el objetivo, **pero** `#miH .w`, `#miH .txt`, `#miH .txt h1` y `#miH .bts button` tienen que existir (si falta uno, el `evaluate` revienta). La foto del mosaico elegido no puede ser `<img>` ni llamarse `.arte`. |
| 88 | `la cancha del partido no entra en la pantalla` (`#m2dHost.bottom ≤ innerHeight+2` en los 5 tamaños; `:68`) | Cuidado con cualquier barra nueva en el partido. |

### 2.3 `tests/logo.mjs` (marca)

| Línea | Aserción | Con el rediseño |
|---|---|---|
| 114-115 | `símbolo … anillo y M …, C …, nombre calcado …, corona …, desborde …`: en `#miH`, `#mcTor`, `#mcLig`, `body>header` (compu, carrera) y `#mcTor .zbar` tiene que verse `svg.mc-sim` y `.mc-nom svg.mc-tit`; blanco `rgb(245, 245, 240)` en oscuro, verde `rgb(14, 59, 46)` en claro, C amarilla (`:99-101,107`) | **FALLA en celular/inicio** si se oculta el nombre como en `inicio-v.jpg` (solo el símbolo). Decidir: dejar el nombre o actualizar. En compu, `body>header` tiene que seguir existiendo con el logo. |
| 124 | `título de la pestaña` === `MODO CARRERA` | No cambiar `<title>`. |
| 131 | `pantalla de carga: logo apilado nuevo` → `html.mc-cargando::after` con `logo-apilado-sobre-oscuro.svg` en `background-image` | La foto `partido-rapido(-v)` tiene que sumarse como segundo fondo del mismo `::after`, sin sacar el logo (`index.html:2`). |
| 137 | `Acerca de: el ícono de la app es el nuevo` (`#mcCta .cap img.mc-app`) | No tocar. |
| 162-163 | `el fondo base de la app es el verde de la marca` → `body` === `rgb(10, 31, 24)` en oscuro y `rgb(232, 240, 235)` en claro | **FALLA**: la guía pide `#050807` = `rgb(5, 8, 7)`. El claro, a definir. |
| 165 | `css/marca.css solo define variables de la marca` | No poner variables del rediseño en `css/marca.css`. |

### 2.4 `tests/rediseno.mjs`, tramo D (`:222-284`)

Las partes A, B y C son de comportamiento (no se tocan; van en §8).

| Línea | Aserción | Con el rediseño |
|---|---|---|
| 250 | `el mosaico tiene fotos` (`#miH .fx-tile img` > 0 o `url(` en el fondo de `#miH .hero`; `:247`) | **FALLA por diseño** (o pasa por casualidad si la foto va en un hijo). Invertir: tiene que tener foto. |
| 251 | `los mosaicos no van en 1 columna` (`#miH .grid>.fx-tile`) | **FALLA** (2×2). |
| 252 | `el mosaico elegido no es el más alto` | Falla en los modos torneos/online/federación si el mosaico elegido es uno cuadrado. |
| 253 | `el mosaico elegido no se ve entero sin scroll` (contra `#fxHelp.top` o el alto; 390×664 y 430×732) | **FALLA** si `#fxHelp` queda con `display:none` en vertical: `r('#fxHelp')` devuelve `top: 0` y la cuenta da siempre mal (`:244-246`). Cambiar la referencia a la barra de abajo. |
| 254 | `título de N px` (`#miH h1` entre 20 y 34) | Compatible (34 en la maqueta, medido). |
| 255 | `botones bajos` (`.bts .b1` y `.b2` ≥ 44 px) | **FALLA** con los 40 px de la maqueta vertical (medido con `cap.mjs` sobre `diseno/index.html?s=inicio&estatico`). Dejar 44 en el celular o actualizar. |
| 256-257 | `JUGAR muestra N ligas` (≥7 `.lc`), `falta "Mis títulos"` (`.tit`) | Se mantiene. |
| 263 | `la barra de ayuda tapa el final del inicio` → usa `document.getElementById('fxHelp')` (`:262`) | **REVIENTA** si `#fxHelp` no existe; falla si está oculto. Cambiar por la barra de abajo. |
| 264 | `se siguen pidiendo recortes` (`assets/inicio/…webp`) | Las fotos nuevas están en `assets/ui/`: pasa. |
| 272 | `hay N elementos del inicio que se salen del ancho` (excluye `.lr, .fx-tabs` y `.hero .fondo, .hero .arte`; `:271`) | Las filas deslizables nuevas del inicio tienen que llamarse `.lr` o `.fx-tabs`, o se actualiza. |
| 280 | `faltan comparaciones con las referencias` (= 10) | Solo cuenta archivos; no compara píxeles. |

### 2.5 Auditoría «etapa B» (cuatro copias)

Misma función `revisar` en `etapa-b.mjs:40-65`, `etapa-c.mjs:173-190`, `etapa-d.mjs:275-294` y `federacion.mjs:346-364`. Diferencias: la raíz que se mira (etapa-b: `.ebPan,#mcCta,#mcTor,#mcOn,#miPanel` visible o `.page.active`, `:45`; etapa-c: `.ecHoja,.ebPan` o `.page.active`, `:180`; etapa-d: `.ebPan,.ndHoja,.mdCel` o `.page.active`, `:283`; federación: `.ebPan` o `body`, `:353`), el rango de tono del dorado (30-56° en b y c; 36-58° en d y federación) y la lista de «acción principal» que se saltea.

| Regla | Aserciones | Qué mide | Choque con la guía | Cómo pasar sin tocar la prueba |
|---|---|---|---|---|
| Ancho | `etapa-b:105`, `etapa-c:217`, `etapa-d:319`, `federacion:421`: `se sale del ancho` | `right > W+1` sin antepasado con `overflow-x` auto/scroll/hidden | Cancha en perspectiva, figuras, fotos | Contenedor con `overflow:hidden` |
| Pestañas | `etapa-b:106`, `etapa-c:218`, `etapa-d:320`, `federacion:422`: `N filas de pestañas` (≤ 1) | `role="tablist"` (y en etapa-b además `.tabs1,.ftabs,#m12N .st,.tb2,#m12K2 .tbs,.m12-tabs,.tabs4,.ctabs2`) dentro de la raíz | Federación: pestañas del modo + sub-pestañas; categorías de Noticias | Un solo `role="tablist"` por raíz; las pestañas principales y la barra de abajo, fuera de la raíz o como `role="navigation"` |
| Dorado | `etapa-b:107`, `etapa-c:219`, `etapa-d:321`, `federacion:423`: `dorado fuera de la acción principal` (≤ 2) | Fondo o degradado con un dorado opaco que NO sea `#F2C230` ± 8/8/10 | Degradado de AVANZAR `#F6CC45→#EDBA22` (cuenta 1); color de club amarillo en cartas | No pasar de 2 por pantalla; color de club en pseudo-elemento |
| Rayas | `etapa-b:108`, `etapa-c:220`, `etapa-d:322`, `federacion:424`: `rayas amarillas` (0) | (a) elemento de ≤4 px por ≥24 px con fondo dorado (el acento también cuenta); (b) borde ≥1 px dorado en algo que no sea `button,a,input,select,[role=tab]` | Subrayado de sub-pestañas (va en `a`: pasa, `maqueta.css:33-34`); barra a la izquierda (la maqueta usa `box-shadow: inset 3px 0 0`: pasa); **rombo `.dia` con `border:2px solid var(--y)` (`maqueta.css:123`): falla**; **relleno del deslizador de 4 px (`maqueta.css:254`): falla**; **barra de nivel de 4 px (`maqueta.css:22`): falla si mide ≥24 px** | Rombo con `box-shadow` u `outline`; rellenos de 5 px o en pseudo-elemento; o actualizar la regla |
| Texto chico | `federacion:425`: `texto diminuto` (< 10 px en hojas, `:363`) | Solo Federación | Etiquetas de 10-11 px: pasa | No bajar de 10 |
| Invertido | `etapa-b:109` | `filter: invert` en `html` o `body` | — | — |
| Paleta | `etapa-b:116-117`: `la paleta clara no está bien` (fondo > .85, tarjeta `#fxHub .fx-panel.mail` \|\| `#m12Club .pn` \|\| `.page.active .pn` > .9, texto < .35) / `la paleta oscura no está bien` (fondo < .15, texto > .7) | Luminancias | Modo claro sin definir | Definir el claro; conservar `#fxHub .fx-panel.mail` |
| Inicio | `etapa-b:134`: `el mosaico elegido no es título + texto corto + 2 botones`; `etapa-b:135`: `los mosaicos del inicio no tienen su dibujo, o hay fotos o curvas decorativas` (6 `.fx-tile`, ≥5 `.fx-art svg`, 0 `#miH img` fuera de `.lc,.badge-wrap,.club-badge,.esc,.flag`) | — | **FALLA por diseño** (`:135`). `:134` falla si sin partida queda 1 botón | Actualizar `:135`; mantener 2 botones |

Pantallas que recorre cada una: etapa-b 24 (`:68-92`), etapa-c 15 (`:191-207`), etapa-d 13 (`:295-309`), federación 40 (`:365-406`). Clubes: Real Madrid (b), River Plate (c, d).

Lo que estas auditorías NO ven: pseudo-elementos, `box-shadow`, `outline`, y todo lo que esté fuera de la raíz (barra superior, barra de abajo, `#fxHelp`).

### 2.6 Capturas con referencias (`tests/referencias`, 38 archivos)

Ninguna compara píxeles. Solo arman una imagen lado a lado y cuentan cuántas armaron: `rediseno.mjs:266-269` y `:273-280` (10, `0N-*.jpg`), `zona-torneo.mjs:259-265` (10, `zona-NN.jpg`), `cuenta.mjs:292-296` (`cuenta-NN.jpg`), `ligas.mjs:425-431` (`ligas-NN.jpg`). Las referencias son de la 12.15-12.18: no fallan, pero ya no sirven de comparación. `federacion-v1.json` es una partida vieja para la migración (comportamiento).

---

## 3. KB, service worker y versión

### 3.1 `tests/carga-movil.mjs`

- Qué cuenta: el cuerpo de cada respuesta que recibe la página (`:14`) desde `goto` hasta que se va `html.mc-cargando`, más 800 ms y una llamada a `mcDB()` (`:16-19,23`). Sin compresión (el servidor es `python3 -m http.server`).
- Límites (`pruebas.yml:50`): 9000 ms hasta verse (`:38`) y **5350 KB** (`:38`). Con carrera de una división nueva: `ms ≤ 9000·1,2 + msPrimera − tVis` (`:37`).
- Hoy: **5343 KB**, 109 archivos, 4117 ms (`mapa/run/carga-movil.log`, medido acá; no es mío).
- Lo que descargan las altas del service worker **no** cuenta: `assets/estadio/tribuna.jpg` (156 KB) está en `CORE` (`sw.js`) y no aparece en `mapa/run/kb.log`.
- Lo que hoy pesa la capa 13.0 al abrir (`kb.log`): `css/fifa.css` 30,8 · `js/fifa/fifa.js` 26,9 · `js/fifa/pantallas.js` 15,7 · `js/inicio/inicio.js` 22,2 · `css/inicio.css` 8,5 · `assets/fifa/estadio.svg` 3,7 · 7 fuentes Barlow 161 (500, 600, 700, 800, 900, 800i y 900i). `css/fifa-carrera.css` ya se carga recién al salir del inicio (`js/fifa/fifa.js:208-214`): ese mecanismo es el modelo a copiar.
- Lo que pide el inicio nuevo en el celular (iPhone 13, 390×664, dpr 3): `fondo-vertical-suave` 10,2 + `modo-carrera-m` 19,4 + `proximo-partido-m` 28,5 + `partido-rapido-v-m` 29,2 + `torneo-v-m` 45,7 + `online-v-m` 51,3 + `federacion-v-m` 29,8 = **214 KB**, más el CSS y el JS nuevos.
- De dónde sale el lugar sin subir el límite (la guía pide no pasarlo): reemplazar `css/fifa.css`, `estadio.svg` e `inicio.css` (−43); diferir `js/fifa/pantallas.js` o su reemplazo hasta entrar a la carrera (−15,7); no usar peso 900 ni cursivas en el inicio (el navegador deja de pedir esas 3 fuentes: −71); cargar con retraso las fotos que quedan debajo del pliegue (Online y Federación: −81).
- Choque a resolver: `MOVIMIENTO.md` dice «las fotos se precargan apenas abre la app» y `GUIA.md` dice «cargá las de la carrera recién al entrar a la carrera». Con 7 KB de margen solo se pueden precargar las del inicio visible.

### 3.2 `tests/actualizacion-sw.mjs`

- Copia `index.html, sw.js, manifest.webmanifest, js, css, data, assets` a una carpeta temporal (`:15`): `diseno/` no entra, bien.
- Publica una versión falsa reemplazando `/const VERSION='[^']*'/` en `sw.js` y `/<title>[^<]*<\/title>/` en `index.html` (`:23-24`): **no cambiar ese formato** (`sw.js:7` es `const VERSION='mc-13.0.0';`).
- Aserciones: `A: en el inicio no se actualizó solo` (`:39`), `B: fuera del inicio no apareció el aviso` (`#mcNueva`, `:45`), `B: ACTUALIZAR no cargó la versión nueva` (`:47`), `los datos guardados cambiaron` (`:48`).
- No revisa la lista `CORE`. Igual hay que mantenerla: sacar `css/fifa.css`, `css/fifa-carrera.css`, `js/fifa/*.js` y `assets/fifa/estadio.svg` si se eliminan, y sumar los archivos nuevos (`sw.js:8-121`; las altas toleran faltantes: `sw.js:123`).
- El servidor de la prueba solo conoce estos tipos: html, js, css, json, webmanifest, png, jpg, webp, svg, woff2 (`:16`).

### 3.3 Versión

- Ninguna prueba del CI de cada push exige un número de versión. `actualizacion.mjs:52` lee `MCStore.APP_VERSION` y lo informa. `APP_VERSION='13.0.0'` está en `js/core/05-mc9-datos.js:12`; los `?v=13.0.0` en `index.html`; `sw.js:7`.
- `logo.mjs:124` sí exige `document.title === 'MODO CARRERA'`.
- `js/etapa-b/tema.js:201` y `index.html:2` fijan `theme-color` (`#0A1F18` / `#e8f0eb` / `#08111e`): es diseño, cambia con el fondo nuevo; `etapa-b.mjs:114` lo lee pero no lo exige.

---

## 4. Capturas y la rama `capturas-ci`

- `pruebas.yml:133-135`: sube `tests/out/` entero como artefacto «resultados» (siempre).
- `pruebas.yml:136-149`, paso «Subir capturas del simulador 2D a la rama capturas-ci» (siempre): copia a `/tmp/cap` los `tests/out/*.png` y `*.json` **solo del primer nivel** (`:139`) y, con una línea por carpeta, `etapa-b`, `fifa`, `etapa-c`, `etapa-d`, `federacion`, `logo`, `ascensos` (`:140-146`). Después `git init`, un commit `capturas <rama> <sha>` y `git push -f` a `capturas-ci` (`:147-149`): la rama se pisa entera en cada corrida, de cualquier rama.
- Para subir las comparaciones nuevas hace falta: (1) una prueba que las escriba, por ejemplo en `tests/out/diseno/` (`<pantalla>-h.png`, `<pantalla>-v.png` y `comparar-<pantalla>-h|v.png` con objetivo | juego, armadas como `rediseno.mjs:276-279`, leyendo `diseno/objetivo/*.jpg`; las verticales están al doble, se muestran a 390 px); (2) su paso en el workflow; (3) una línea `cp -r tests/out/diseno /tmp/cap/ 2>/dev/null || true` después de `pruebas.yml:146`; (4) sumar `tests/out/diseno/` a `.gitignore` (como `tests/out/fifa/` en `.gitignore:49`).
- `publicar.yml` publica una vista previa por rama en cada push, sin `tests/` (`publicar.yml:26`). `diseno/` sí se publica (no está excluida).

---

## 5. Movimiento apagado en las pruebas

### 5.1 Lo que hay hoy

| Bandera | Quién la pone | Dónde se lee | Efecto |
|---|---|---|---|
| `window.MC_SORTEO_MS = 0` | `ascensos:28`, `etapa-a:26`, `etapa-b:30`, `etapa-c:34`, `etapa-d:31`, `federacion:32`, `fifa:34`, `logo:93` | `js/carrera/etapa-a.js:964`; `js/etapa-d/celebraciones.js:25` la pone sola en 0 cuando las animaciones están apagadas | Paso del sorteo en ms. Con 0 el sorteo igual se abre (`etapa-a.mjs:80-87` lo exige) |
| `window.MC_VIDEO_MS = 0` | las mismas 8 | `js/carrera/etapa-a.js:374`, `js/etapa-d/gemas.js:91` | Duración del video con premio (5000 por defecto) |
| `window.MC_PRENSA_OFF = 1` | `etapa-d:313` | `js/etapa-d/prensa.js:150` | No abre sola la conferencia |
| `window.MC_IA_NUEVAS = 'v2'` | `etapa-c:34`, `etapa-d:31` | `js/ia/mercado-ia.js`, `js/partido2d/partido-aparte.js` | No es de animación |
| `mc_settings_ui.anim = 0` (ajuste del usuario) o `prefers-reduced-motion` | el usuario / el sistema | `js/etapa-d/celebraciones.js:24-27` → `html.md-sinanim` → `css/etapa-d.css:173` (`animation:none!important; transition:none!important` en todo) | Apaga todo el CSS animado |

- Ninguna prueba pasa `reducedMotion` a `newContext` (revisé las 44; lista de contextos con `grep newContext`). Las 20 pruebas de navegador que no figuran arriba no ponen ninguna bandera.
- No hay ningún `animationend`, `transitionend`, `getAnimations()` ni `.animate()` en `js/` ni en `index.html` (grep): hoy nada depende de que una animación termine.
- `cap.mjs` sí usa `reducedMotion: 'reduce'` y `MC_MOV_OFF = 1`. Consecuencia medida con la sonda: en las capturas de `cap.mjs` `html` lleva `md-sinanim`; en el CI no.

### 5.2 Propuesta (la más segura que encontré)

1. **Una sola decisión, al arrancar, antes de pintar** (en el `<head>` o al principio del primer script nuevo):
   ```js
   window.MC_MOV_OFF = window.MC_MOV_OFF != null ? +window.MC_MOV_OFF : (navigator.webdriver ? 1 : 0);
   if (!window.MC_MOV_OFF) document.documentElement.classList.add('mc-mov');
   ```
   - El valor explícito manda (mismo patrón `!= null` de `MC_SORTEO_MS`). Si nadie dice nada y hay `navigator.webdriver`, queda apagado: así las 28 pruebas corren quietas sin editar ninguna.
   - `navigator.webdriver` es `true` en Playwright chromium (verificado acá con `cap.mjs --json`; el CI usa la misma librería).
2. **Clase que prende, no clase que apaga.** Todo el CSS de movimiento nuevo va detrás de `html.mc-mov …`. Sin la clase no existe ninguna regla de movimiento nueva: no hay peleas de prioridad, no hay elementos que queden en `opacity:0` por un `animation: none`, y las animaciones heredadas siguen exactamente como hoy (con ellas ya pasan las pruebas).
3. **El módulo de ayuda pregunta lo mismo** (`MCMov.on()`): si está apagado, aplica el estado final en el mismo instante, no crea temporizadores (escalonados, aro cada 6 s, número que rueda) y **no hace fundido cruzado**: sin vista vieja clonada.
4. **También se apaga con `html.md-sinanim`** (ajuste del usuario): `MCMov.on()` tiene que mirar esa clase, porque el CSS global ya mata las transiciones pero no la Web Animations API.
5. **No reutilizar `md-sinanim` para las pruebas**: `etapa-d.mjs:328` (`8: el interruptor de animaciones no las apaga`) exige que con `draft.anim = 1` la clase no esté.
6. **Una prueba de movimiento nueva, con `MC_MOV_OFF = 0`**, es la única que ejerce el movimiento: recorre pestañas, hoja del jugador, previa y final y controla que haya una sola `.page.active`, ningún `id` duplicado, 0 errores de JS, y que después de 600 ms `document.getAnimations()` esté vacío y nada visible quede con `opacity` < 1.
7. `cap.mjs --mov` hoy deja `MC_MOV_OFF` sin definir: con esta regla quedaría apagado igual. Tiene que poner `window.MC_MOV_OFF = 0`.

Plan B, sin detección en el código de la app: un módulo que se carga con `NODE_OPTIONS=--import ./tests/_quieto.mjs` y envuelve `chromium.launch` → `browser.newContext` para sumar `reducedMotion: 'reduce'` y un `addInitScript` con `MC_MOV_OFF = 1`. No toca ninguna prueba, pero es más frágil (hay que cubrir también `launchPersistentContext` y `browser.newPage`, y el `NODE_OPTIONS` no puede alcanzar al paso que instala Playwright) y además prende `md-sinanim` en todas las pruebas, cosa que hoy no pasa. No lo recomiendo.

### 5.3 Riesgos del movimiento para las pruebas de comportamiento (aunque quede apagado)

- **Una sola `.page.active`, siempre.** `etapa-a.mjs:171` hace `go(id)` y en el mismo instante lee `[...document.querySelectorAll('.page.active')].map(p => p.id).join(',')` y espera exactamente `match`. La vista vieja del fundido cruzado no puede conservar `class="page active"` ni sus `id`.
- **Avisos**: las pruebas limpian `.ctoast, .mcLogroToast, .x-toast, #ndAviso, #ecAviso, .ndAviso, .mdFlash, .toast, #fdAviso` antes de capturar (`fifa:41`, `etapa-b:102`, `etapa-c:215`, `etapa-d:37,317`, `logo:110`, `federacion:417`). Los avisos nuevos tienen que seguir usando esas clases.
- **`MOVIMIENTO.md` regla 9** («con reducir movimiento quedan los fundidos») no se puede cumplir hoy: con `prefers-reduced-motion`, `celebraciones.js:24` pone `md-sinanim` y `css/etapa-d.css:173` mata también los fundidos (§9, duda 6).

---

## 6. Opinión sobre la arquitectura tentativa (vista desde las pruebas)

Sirve, con estas condiciones:

1. **La 13.0 ya es «enfoque B» en la central**: dentro de `#dashboard` los hijos heredados están con `display:none` y se dibuja `#fxHub` (sonda: `m12Club:none, eyebrow:none, between:none, metric-grid:none, m12-cols:none, fxHub:grid`). Las pruebas ya lo contemplan (`etapa-b.mjs:113`). El DOM heredado oculto alcanza para todo lo que las pruebas leen con `querySelector` o tocan con `.click()` desde JS (por ejemplo `#clubNews .ndFila` en `etapa-d.mjs:112`).
2. **Enfoque B no alcanza donde la prueba toca con Playwright** (`page.click`, `fill`, `selectOption`, `waitForSelector` piden que el elemento se vea y reciba el clic) **ni donde mira `offsetParent`** (`etapa-b.mjs:177` en `.ebFi .fp`; `ligas.mjs:52,56` en `#mcLig button`). Ahí va enfoque A (re-estilar el mismo DOM) o un render nuevo que lleve los mismos `id` y clases. Son: inicio (`#miH`), torneos y zona (`#mcTor`), cuenta y ajustes (`#mcCta`), ligas online (`#mcLig`, `#mcOn`), Federación (`#mcFed`), menú del partido (`#sheet .vp`), cámaras del partido (`#m12M [data-c]`), `#mcPartBarra button`, `header .x-club` + `#ebClubMenu`, `#playerProfile .mdFoto button`, prensa (`#mdPrensa`), pack (`#mdPack`), `#xsPanel`. Lista completa con línea en el anexo (columna V).
3. **Prefijo de clases**: si no es `fx-`, hay que sumarlo a la expresión de `js/etapa-b/tema.js:151`, o los interruptores, píldoras y barras con `border-radius` en px mayor a 4 quedan en 3 px. Los radios en `%` y los círculos con ancho = alto no se tocan (`tema.js:144-148`).
4. **`data-tema="fijo"`** en el `<link>` del CSS nuevo, en cada `<style>` que se inyecte y en la raíz de cada render nuevo que lleve colores en línea (color de club).
5. **Botones nuevos**: en `#miH` solo sin clase o con una de `usr, cfg, logo, b1, b2, lc, tit, md, gm, nt, esc, rap, prx, on` (`rediseno.mjs:99-101`: `A: botones del inicio sin probar`). En `#mcFed`, `#mcLig`, `#mcCta` y `#mcTor` todo botón nuevo tiene que hacer algo visible al tocarlo: los barridos de «ningún botón muerto» los tocan uno por uno (`federacion.mjs:289-307`, `ligas.mjs:48-67`, `cuenta.mjs:262-278`, `zona-torneo.mjs:155-224`). Un «Deshacer» de adorno en Federación sería un botón muerto.

---

## 7. Lista final: aserciones de diseño a actualizar

Fallan seguro con la guía tal como está:

| # | Prueba:línea | Texto | Cambio |
|---|---|---|---|
| 1 | `fifa.mjs:71` (y `:51-52`) | `el fondo no es el estadio` | Fondo = `fondo-horizontal-suave` (> 600 px) / `fondo-vertical-suave`; sin `estadio.svg` |
| 2 | `fifa.mjs:84` | `los mosaicos no tienen su imagen a la derecha` | Cada mosaico con foto de `assets/ui/` y ningún `.fx-art svg` |
| 3 | `fifa.mjs:89` | `celular: los mosaicos no van en 1 columna` | Modo carrera y Próximo partido a todo el ancho + 2×2 |
| 4 | `fifa.mjs:116` | `paneles de la central` | En celular no pedir `.ojo` ni `.red` |
| 5 | `fifa.mjs:117` | `barra de ayuda` | Solo compu; sumar «sin `.fx-key`»; en celular pedir la barra de 5 secciones |
| 6 | `logo.mjs:162-163` | `el fondo base de la app es el verde de la marca` | `rgb(5, 8, 7)` en oscuro; claro a definir |
| 7 | `rediseno.mjs:250` | `el mosaico tiene fotos` | Invertir |
| 8 | `rediseno.mjs:251` | `los mosaicos no van en 1 columna` | 2 columnas en la grilla de abajo |
| 9 | `rediseno.mjs:253` y `:262-263` | `no se ve entero sin scroll` / `la barra de ayuda tapa el final` | Medir contra la barra de abajo, no contra `#fxHelp` |
| 10 | `etapa-b.mjs:135` (y comentario `:2`, `:125-127`) | `no tienen su dibujo, o hay fotos o curvas decorativas` | 6 mosaicos con foto, 0 dibujos |

Fallan según cómo se construya (decidir y, si hace falta, actualizar):

| # | Prueba:línea | Texto | Depende de |
|---|---|---|---|
| 11 | `fifa.mjs:115` | `el panel AVANZAR` | Poner `background-color:#F2C230` debajo del degradado |
| 12 | `fifa.mjs:126` | `cancha del plantel` | Foto como `<img>` dentro de `.fld` |
| 13 | `fifa.mjs:132` | `ficha del jugador elegido` | Que la ficha nueva conserve `.fx-ext`, `.fx-stars` y 7 de los 8 rótulos |
| 14 | `fifa.mjs:62` | `esquinas redondeadas` | Si cambian las clases de panel, apuntar a las nuevas |
| 15 | `rediseno.mjs:252` | `el mosaico elegido no es el más alto` | Qué pasa con el mosaico elegido en vertical |
| 16 | `rediseno.mjs:255` | `botones bajos` | 44 px (prueba) contra 40 px (maqueta) |
| 17 | `rediseno.mjs:272` | `se salen del ancho del celular` | Nombre de las filas deslizables nuevas |
| 18 | `logo.mjs:114-115` | `nombre calcado NO` | Si el nombre se oculta en el celular |
| 19 | `etapa-b.mjs:134` | `título + texto corto + 2 botones` | Si sin partida queda un solo botón |
| 20 | `etapa-b.mjs:116` | `la paleta clara no está bien` | Paleta clara |
| 21 | `etapa-b:108`, `etapa-c:220`, `etapa-d:322`, `federacion:424` | `rayas amarillas` | Rombo, deslizador y barras de 4 px (§2.5) |
| 22 | `etapa-b:107`, `etapa-c:219`, `etapa-d:321`, `federacion:423` | `dorado fuera de la acción principal` | Degradados amarillos y color de club |
| 23 | `etapa-b:106`, `etapa-c:218`, `etapa-d:320`, `federacion:422` | `filas de pestañas` | Un solo `role="tablist"` por raíz |
| 24 | `escritorio.mjs:87` | `inicio de escritorio` | Conservar `#miH .w`, `.txt`, `.txt h1`, `.bts button` |

Además, cambiar los comentarios de cabecera que describen la 13.0 (`fifa.mjs:1-20`, `etapa-b.mjs:1-2`, `escritorio.mjs:7-8,58`, `rediseno.mjs:233-235`), el nombre del paso `pruebas.yml:89` y el comentario de `logo.mjs:161`.

Pruebas nuevas que faltan: comparaciones con `diseno/objetivo` (§4), movimiento (§5.2 punto 6), tamaños reales de la guía (390×664 y 375×550; celular acostado), sin `backdrop-filter` ni `filter: blur` en vivo, fotos por tipo de nota.

---

## 8. Lista final: selectores y funciones de comportamiento intocables (resumen por pantalla)

El detalle completo, con cada línea, está en el anexo. V = Playwright lo toca (visible y con clic); D = alcanza con que exista en el DOM.

**Global**
- D: `.page.active` (una sola), `document.body.dataset.page` (`fifa:119`, `federacion:293`), `go()`, `openMatch()`, `mcSimEnd()`, `finishMatch()`, `mcMainAction()`, `mcJugarPartido()`, `mcVerPartido()`, `closeModal()`, `openPlayer()`, `sLoad/sRender/sSave`, `MC12.*`, `MCInicio.*`, `MCTorneos.*`, `MCCuenta.*`, `MCLigas.*`, `MCFedUI.*`, `MCNoticias.*`.
- D: clases de aviso (§5.3). `html.mc-claro`, `html[data-tema]`, `html[data-texto]` + `body{zoom}` (`css/cuenta.css:182`; `cuenta.mjs:247`), `html.md-sinanim`.
- V: `#mcNueva button` (`actualizacion-sw:43,46`).

**Nueva carrera / cargar**
- D: `#country`, `#clubChoice`, `#manager`, `#difficulty`, `fillClubs()`, `createCareer()` (todas las pruebas); `#m12NC .cgr > *`, `#m12ncq`, `#m12ncR`, `#m12ncL`, `#m12NC .nch h1`, `#m12NC h2` (`etapa-b:139-145`); `#mc10Q` (`rediseno:75`); `#page-saves button, .page.active button` (`federacion:288`).

**Inicio (`#miH`)** — a 393×852, sin partida salvo `.cont`
- V: `.md.carrera|torneos|online|federacion` (`rediseno:41,52`), `.bts .b1`, `.bts .b2` (`rediseno:46`, `ligas:76`, `federacion:229,261`), `.usr` (`rediseno:58`, `cuenta:93,112`, `online-sin-cuenta:37`), `.cfg` (`rediseno:67`, `cuenta:94`), `.logo` (`:68`), `.lc >> nth=i` (`:72`), `.lh a` (`:75`), `.tit` (`:78`), `.fx-tabs button >> nth=0..4` (`:89`), `.st .gm` (`:92`), `.st .nt` (`:93`), `.st .esc` (`:94`), `.rap` (`:95`), `.prx` (`:96`), `.cont` (`:106-107`).
- D: `.hero` con la clase del modo, `#miH h1` con «Modo Carrera / Torneos personalizados / Carrera online / Modo Federación», `.md.sel`, **`#miH .hero img` = 0** (`rediseno:42-44`); `.opc button` ≥ 5 (`:90`); lista de clases de `#miH button, #miH a` (`:99-101`).
- Resultados esperados de `.b1`/`.b2` por modo: `rediseno:49-50`.

**Barra de la carrera y cabecera**
- D: `nav.nav [data-go="dashboard|m12cal|squad|market|m12comp"]` (`rediseno:85,104`: sin carrera avisa «Cargá o creá una partida»); `.nav` con `display:none` en el partido y distinto de `none` después, a 390 px (`etapa-a:173,182-185`); `.nav button[data-go]` no navega durante el partido (`etapa-a:171`).
- V: `header .x-club` (`etapa-b:186,192`) → `#ebClubMenu button:has-text("Confianza de la directiva")` y `"Finanzas"` (`:189,192`), a 390×844.

**Central**
- D: `#clubNews .ndFila, #clubNews .ndLead, #clubNews [data-nd]` ≥ 1 (`etapa-d:112`); `#fxHub .fx-panel.mail` o `#m12Club .pn` (`etapa-b:113`); `MCClub.menu/directiva/finanzas/cerrar`.

**Plantel y ficha**
- D: `.page.active img[src^="blob:"]` ≥ 3 en `#squad` con el pack (`etapa-d:176`); `#playerProfile` con `.mc4-atr [data-attr]` (30), `.mc4-est`, `.mc4-ps`, `.mc4-fijob` (`ficha:41-42`, `actualizacion:70`); `#playerProfile img[src^="blob:"]` (`etapa-d:177`); `#player button` sin «Entrenar/Recuperar» (`etapa-a:195`); `.ebFi .ftabs button` = Resumen, Atributos, Estadísticas, Contrato, Acciones y `.ebFi .fp[data-t]` con `offsetParent` (`etapa-b:176-178`); `#sheet [data-attr]`, `#sheet .mc4-est` (`ficha:49-53`); `MC12.sqView`, `MC12.openPlayer12`, `MC12.fiTab`.
- V: `#playerProfile .mdFoto button` (`etapa-d:196,198`).

**Previa, menú, partido y final**
- V: `#sheet .vp #vpJugar`, `#sheet .vp-op[data-m="completo"]`, `#vpRango`, `#vpJugar` (`partido-igual:47-52`); `#m12M [data-c="tv|cen|seg|tac"]` (`:63,67`); `#mcPartBarra button` (`partido-igual:99,122`, `etapa-d:228`, `federacion:245`).
- D: `#match.active`, `#m12M`, `#m2dHost` (entra en pantalla en 5 tamaños: `escritorio:68,88`), `canvas.m2d`, `#m12M [data-fs]`, `#m12M .cp`, `#m12M .pn.ev.all .er strong` (`v3marcador:49`), `#eaMatchBar .ea-mt`, `#eaPanel .ea-sb` (`etapa-a:173,179`), `.mdRes` con `img[src^="blob:"]` o `.mdGen` (`etapa-d:186,191`), sin `.zvisor` (`partido-igual:42`); `MCPartidoPanel.*`, `MC2D.estado`, `MCPartido.*`.

**Noticias**
- D: `#news img[src^="blob:"]` ≥ 1 con el pack (`etapa-d:181,190`); `MCNoticias.tab/ver/cerrarVer/todas/vista/grafico/agregar/destacadas`.

**Fichajes, negociación, oficina**
- D: `#negos button.send`, `#sheet` con «OFERTA AL CLUB» y botón «ENVIAR OFERTA», `#e5Aviso`, `#e5Fin` con sus 4 títulos (`mercado:120-128`, `actualizacion:79`); `#m12N` con una sola `.st`, ≥4 `.st button`, `.of2 .fr > span` (Monto, Tipo, Contrato, Salario), `#m12nRes` con «Pagás» y «Te queda», `.send` (`etapa-b:215-220`); `#ebDir` (Objetivos, %, Historial), `#ebFin` (Ingresos, Gastos, fichajes, sueldos; ≥2 `.bars > *` o `svg rect`) (`etapa-b:190-195`).

**Temporada, tabla, calendario, copas**
- D: `#league tr[class*=" z-"]` con zonas `ucl, uel, uecl, rel` / `lib, sud`, `#league .rf`, `#league .hdr .clb` (`etapa-a:137-147`); `.cp2 h1`, `.ea-copa .ea-grs table`, `.ea-copa .ea-ct table tr td.cl`, `.ea-copa td.ps`, `.ea-copa .ea-cuadro` (`:134,140`); `#m12L .ci .sb.on`, `.ecSel .pri`, `#ecRival`, `#ecOtras`, `.ecT tbody tr`, `.ecFx`, `.ecRk li` (`etapa-c:47-67`); `#ebTsel`, `#ebTemp .ebT tbody tr`, `.camp b`, `.otra b`, `.gl`, una sola `.tabs1` (`etapa-b:199-212`); `.mc-clasico,.d.m.mc-cl` (`etapa6:165`).

**Tácticas y entrenamiento**
- D: `#m12T .tk svg` con `svg.ea-cam` y los colores del club (`etapa-a:156-166`); `#eaCntEnt`, `#eaCntRec`, `.ea-tabs` (`:205-210`).

**Torneos (`#mcTor`)**: 126 selectores, casi todos V (`rediseno:113-219`, `zona-torneo`, `etapa6:195-203`, `logo:151-155`, `partido-igual:85-92`). Enfoque A sin excepción.

**Cuenta y ajustes (`#mcCta`)**: 62 selectores V (`cuenta.mjs`), más `--oro2` por tema y el modo claro (`cuenta:245-246`).

**Ligas online (`#mcLig`, `#mcOn`)**: 46 selectores (`ligas.mjs`, `online-sin-cuenta:40-54`); el barrido usa `offsetParent`.

**Federación (`#mcFed`)**: V `#fdQ`, `#fdPaises .fdRow`, `.fdPie .pri`, `.fdAgenda .pri`, `.fdAcc .pri`, `#mcFed.v-main` (`federacion:229-263`); D `.fdCampo .et b` («Ascensos directos» antes que «Descensos»), `button[aria-label="Más"|"Menos"]`, `[data-resumen]` (texto exacto `Suben: 0 directos + 1 reducido + 1 final = 2 | Bajan: 2`), `[data-tamanos]`, `[data-pri]`, `[data-limite]`, `.fdCard *`, `.fdFr small`, `.fdResFr` (`ascensos:121-158`), `.fdTop .bk`, `.ebHd .bk`, `.fdSeg` (`federacion:301-305`).

**Sorteo, prensa, celebración, gemas, pack**
- D: `#eaSorteo.on`, `.es-h b`, `.es-skip`, `.slot.in`, `.es-next` (`etapa-a:80-84`); `#mdCel`, `#mdGemas`, `.mdPan`, `#mdPackEstado`.
- V: `#mdPrensa .mdPrQ … button`, `#mdPrensa .mdPrAcc .pri` (`etapa-d:70-71`), `#xsPanel button:has-text("ABRIR")`, `#mdPack .mdAcc .pri` (`:151-167`).

---

## 9. Dudas para quien decide

1. **Modo claro.** La guía no lo nombra. Lo exigen `cuenta.mjs:246` (comportamiento), `etapa-b.mjs:116`, `logo.mjs:114,162` y todas las auditorías lo recorren. Hace falta una paleta clara para los componentes nuevos (la 13.0 la tiene en `css/fifa.css:26-39`).
2. **Temas de acento** (dorado, grafito, blanco: `css/cuenta.css:178-179`). `cuenta.mjs:245` exige `--oro2 = #b9c2d0` en `#mcCta`. La guía dice «acento único». Mínimo: no pisar `--oro2` en `#mcCta`.
3. **Inicio sin partida**: la guía dice «solo Nueva partida»; `rediseno.mjs:46` necesita «Cargar partida» (`.b1`) visible en los 4 modos, y `etapa-b.mjs:134` cuenta 2 botones. Y el mosaico elegido cambia al tocar otro modo (`rediseno.mjs:41-44`): la maqueta no muestra ese estado.
4. **Barra superior del celular**: la maqueta muestra gemas, campana y persona; las pruebas tocan además el engranaje `.cfg` y el escudo `.st .esc` a 393×852.
5. **KB**: 7 de margen (§3.1). ¿Se prioriza no tocar el límite (lo que dice la guía) aunque implique no precargar todas las fotos?
6. **Reducir movimiento**: regla 9 de `MOVIMIENTO.md` contra `md-sinanim`, que hoy apaga todo, fundidos incluidos.
7. **Nombre del logo en el celular**: `inicio-v.jpg` muestra solo el símbolo; `logo.mjs:114` pide el nombre.
8. **Rayas y dorados**: ¿se dibujan para pasar la auditoría actual (pseudo-elementos, `box-shadow`) o se cambia la regla en las 4 pruebas?

---

## 10. Apartados A-H, adaptados a un grupo que no es pantalla

- **A. Cómo correrlas acá sin escribir en el repo.** Las pruebas escriben en `tests/out/` relativo a la carpeta desde donde se llaman. En `/tmp/claude-0/s/798034065334/scratchpad/mapa/run/` hay una copia de `tests/` (no la hice yo; vi que desde ahí ya se corrió `carga-movil`). No corrí ninguna prueba completa: las duraciones son las del CI. Sí corrí `cap.mjs` con la sonda (390×844) y sobre la maqueta del inicio.
- **B. Cómo se dibuja / quién repinta.** No aplica; lo que importa a las pruebas: `window.go` está envuelto por la 13.0 (`js/fifa/fifa.js:223`), `tema.js` observa todo el documento (`tema.js:205-214`), `celebraciones.js` envuelve `sSave` (`:27`).
- **C. Datos.** No aplica.
- **D. Acciones que la maqueta no muestra y las pruebas necesitan**: Cargar partida, engranaje, escudo de arriba, Guardar y Volver en vertical (hoy en `#fxHelp`: `FX.volver()`, `FX.guardar()`, `FX.bandeja()`), menú del club `header .x-club`.
- **E.** §8 y anexo.
- **F. Enfoque.** §6.
- **G. Estados que las pruebas recorren y la maqueta no**: sin partida (inicio, barra que avisa), modo claro, texto grande (`body{zoom:1.1}`), 5 anchos hasta 1920, 390×664 y 430×732, pack de imágenes cargado (fotos `blob:`), carrera de versiones viejas, Federación sin carrera.
- **H. Animaciones que ya hay.** `css/etapa-d.css:173` (apagado global); `js/carrera/etapa-a.js:964` (sorteo); `js/etapa-d/gemas.js:91` (video). El resto del inventario por pantalla les toca a los otros grupos.

---

## Anexo: selectores por pantalla, con prueba y línea (generado)

Generado con `anexo.mjs` sobre las 28 pruebas de navegador del CI. Los tramos de diseño son los de la tabla del §1; todo lo demás cuenta como comportamiento. Los selectores con `${…}` son plantillas del código de la prueba.

### Inicio (#miH, MCInicio)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#miH .bts .${b}` | V | rediseno:46 |
| `#miH .bts .b1` | V | ligas:76, federacion:261 |
| `#miH .bts .b2` | V | federacion:229 |
| `#miH .cfg` | V | rediseno:67, cuenta:94 |
| `#miH .cont` | V | rediseno:106, rediseno:107 |
| `#miH .fx-tabs button >> nth=${i}` | V | rediseno:89 |
| `#miH .lc >> nth=${i}` | V | rediseno:72 |
| `#miH .lh a` | V | rediseno:75 |
| `#miH .logo` | V | rediseno:68 · diseño: fifa:76 |
| `#miH .md.${k}` | V | rediseno:41, rediseno:52 |
| `#miH .md.carrera` | V | rediseno:106 |
| `#miH .md.federacion` | V | federacion:229, federacion:261 · diseño: federacion:427 |
| `#miH .prx` | V | rediseno:96 |
| `#miH .rap` | V | rediseno:95 |
| `#miH .st .esc` | V | rediseno:94 |
| `#miH .st .gm` | V | rediseno:92 |
| `#miH .st .nt` | V | rediseno:93 |
| `#miH .tit` | V | rediseno:78 · diseño: rediseno:248, etapa-b:133 |
| `#miH .usr` | V | online-sin-cuenta:37, rediseno:58, cuenta:93, cuenta:112 |
| `#miH .hero` | D | rediseno:42 · diseño: rediseno:247, etapa-b:128 |
| `#miH .hero img` | D | rediseno:42 |
| `#miH .lc` | D | rediseno:71 · diseño: rediseno:248 |
| `#miH .md.sel` | D | rediseno:42 |
| `#miH .opc button` | D | rediseno:90 |
| `#miH button, #miH a` | D | rediseno:99 |
| `#miH h1` | D | rediseno:42 · diseño: federacion:427 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `#miH .grid>.fx-tile` | rediseno:245, rediseno:246, rediseno:262, escritorio:59 |
| `#miH .fx-tile img` | rediseno:247 |
| `#miH *` | rediseno:271 |
| `.lr, .fx-tabs` | rediseno:271 |
| `.hero .fondo, .hero .arte` | rediseno:271 |
| `#miH .w` | escritorio:56 |
| `#miH .md` | escritorio:56 |
| `#miH .hero .arte, #miH .hero img` | escritorio:56 |
| `#miH .txt` | escritorio:57 |
| `#miH .txt h1` | escritorio:57 |
| `#miH .bts button` | escritorio:57 |
| `#miH .fx-tile` | etapa-b:130, fifa:74 |
| `#miH .fx-tile .fx-art svg` | etapa-b:130 |
| `#miH img` | etapa-b:131 |
| `.lc,.badge-wrap,.club-badge,.esc,.flag` | etapa-b:131 |
| `#miH path[stroke*="#f"], #miH .curva, #miH .onda` | etapa-b:132 |
| `#miH .intl` | etapa-b:133 |
| `#miH` | federacion:427 |
| `#miH .fx-tabs button` | fifa:73 |
| `#miH .st` | fifa:75 |
| `.m12-logo svg,.m12-lg2 svg,.lg1 svg,.clogo svg,.ccor svg,#mcTor .lg svg,.zlg svg,.llg svg,#m12H .lg svg,#miH .logo svg` | logo:103 |

### Barra de la carrera, cabecera y ayuda (nav.nav, header, #fxHelp)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#ebClubMenu button:has-text("Confianza de la directiva")` | V | etapa-b:189 |
| `#ebClubMenu button:has-text("Finanzas")` | V | etapa-b:192 |
| `header .x-club` | V | etapa-b:186, etapa-b:192 |
| `.nav` | D | etapa-a:173, etapa-a:182 |
| `.nav button[data-go]` | D | etapa-a:171 |
| `#ebClubMenu` | D | etapa-b:187 |
| `#ebClubMenu button, #ebClubMenu a` | D | etapa-b:187 |
| `nav.nav [data-go="${k}"]` | D | rediseno:85, rediseno:104 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `#fxHelp` | rediseno:262 |
| `nav.nav [data-fx]` | fifa:107 |
| `#fxHelp button,#fxHelp a` | fifa:108 |
| `nav.nav [data-go="${id}"]` | fifa:119 |

### Central (#dashboard, #fxHub, #clubNews, #m12Club)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#clubNews .ndFila, #clubNews .ndLead, #clubNews [data-nd]` | D | etapa-d:112 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `#fxHub .fx-panel.mail` | etapa-b:113 |
| `#m12Club .pn` | etapa-b:113 |
| `#m12Club h1` | etapa-b:114 |
| `#fxHub` | fifa:103 |
| `.av` | fifa:104 |
| `.mail` | fifa:105 |
| `.av .dia` | fifa:105 |
| `.av .hd` | fifa:105 |
| `.ojo` | fifa:106 |
| `.red` | fifa:106 |
| `.not .it` | fifa:106 |
| `.tab tr` | fifa:106 |
| `.tab tr.yo` | fifa:106 |

### Plantel y ficha (#squad, #m12Q, #playerProfile, #player, .ebFi, #sheet)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#playerProfile .mdFoto button` | V | etapa-d:178, etapa-d:196, etapa-d:198, etapa-d:201 |
| `#sheet .vp #vpJugar` | V | zona-torneo:95, ligas:195, ligas:207, partido-igual:47 |
| `#sheet .vp-op[data-m="${modo}"]` | V | zona-torneo:96 |
| `#sheet .vp-op[data-m="completo"]` | V | partido-igual:51 |
| `#sheet .vp-op[data-m="simular"]` | V | ligas:197, ligas:208 |
| `.ebFi .fp` | D | etapa-b:177 |
| `.ebFi .fp[data-t="${t}"]` | D | etapa-b:177 |
| `.ebFi .fp[data-t="atr"] [data-attr], .ebFi .fp[data-t="atr"] .mc4-atr` | D | etapa-b:178 |
| `.ebFi .ftabs button` | D | etapa-b:176 |
| `.mc4-atr [data-attr]` | D | ficha:42, actualizacion:70 |
| `.mc4-est` | D | ficha:42, actualizacion:70 |
| `.mc4-fijob` | D | ficha:42 |
| `.mc4-ps` | D | ficha:42 |
| `#player button` | D | etapa-a:195 |
| `#playerProfile` | D | ficha:41, actualizacion:70 |
| `#playerProfile img[src^="blob:"]` | D | etapa-d:177, etapa-d:201 |
| `#sheet` | D | mercado:126 |
| `#sheet .mc4-est` | D | ficha:50 |
| `#sheet .vp-op > b` | D | partido-igual:48 |
| `#sheet [data-attr]` | D | ficha:49, ficha:53 |
| `#world .mc4-club` | D | ficha:61 |
| `#world .mc4-pl` | D | ficha:61 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `#m12Q` | fifa:124 |
| `.fld .pcd` | fifa:124 |
| `.fx-pitch` | fifa:125 |
| `.fld .fx-kit,.fld img` | fifa:125 |
| `.str .pcd,.str>*` | fifa:125 |
| `#m12Q .fld .pcd` | fifa:128 |
| `#m12Q .pnq.sel` | fifa:129 |
| `.fx-ext` | fifa:130 |
| `.fx-stars` | fifa:130 |
| `#m12Q .fx-x` | fifa:136 |

### Previa, alineaciones, menú del partido y partido (#fxPrev, #match, #m12M, #m2dHost, #vp*, #mcPartBarra, #ea*)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#m12M [data-c="${k}"]` | V | partido-igual:63 |
| `#m12M [data-c="tv"]` | V | partido-igual:67 |
| `#mcPartBarra button` | V | zona-torneo:103, ligas:199, ligas:209, partido-igual:99, partido-igual:122 … (+2) |
| `#vpJugar` | V | zona-torneo:97, ligas:197, ligas:208, partido-igual:52 |
| `.mdRes` | D | etapa-d:186 |
| `.mdRes img[src^="blob:"], .mdRes .mdGen` | D | etapa-d:186 |
| `.zvisor` | D | zona-torneo:137 |
| `.zvisor, #mcTor.visorsolo` | D | ligas:196, partido-igual:42 |
| `#eaMatchBar` | D | etapa-a:182 |
| `#eaMatchBar .ea-mt` | D | etapa-a:173 |
| `#eaPanel .ea-sb` | D | etapa-a:179 |
| `#m12M` | D | partido-igual:37, partido-igual:65 |
| `#m12M .cp` | D | partido-igual:94 |
| `#m12M .pn.ev.all .er strong` | D | v3marcador:49 |
| `#m12M [data-c]` | D | partido-igual:40 |
| `#m12M [data-c="${k}"].on` | D | partido-igual:64 |
| `#m12M [data-fs]` | D | partido-igual:40 |
| `#m12M button` | D | partido-igual:68 |
| `#m2dHost` | D | v3juego:85, partido-igual:37, partido-igual:93, partido-igual:116 · diseño: escritorio:68 |
| `#m2dHost canvas.m2d` | D | zona-torneo:98, ligas:196 |
| `#match.active` | D | etapa-a:177 |
| `#mcPartBarra` | D | partido-igual:101 |
| `#v3Cancha, canvas` | D | federacion:242 |
| `#vpRango` | D | zona-torneo:96, partido-igual:51 |
| `canvas.m2d` | D | partido-igual:37 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `canvas,.pitch,.lpitch,.cn` | escritorio:24 |
| `svg,canvas,.lhj,[aria-hidden="true"],.club-badge-fallback,.badge-wrap` | escritorio:25 |
| `canvas,svg,.badge-wrap,.club-badge,.m12-av,.flag,img` | etapa-b:58 |
| `canvas,svg,.badge-wrap,.club-badge,.m12-av,.flag,img,.ecFlag` | etapa-c:186, etapa-d:289, federacion:359 |
| `#fxPrev` | fifa:141, fifa:156 |
| `.bts .cb` | fifa:142 |
| `.bar .t` | fifa:143 |
| `.bar .x` | fifa:143 |
| `.fig` | fifa:143 |
| `.vs .cr` | fifa:143 |
| `.vs .v` | fifa:143 |
| `#fxPrev .alis .col` | fifa:151 |
| `#fxPrev .bts .cb.jug` | fifa:156 |

### Noticias (#news, .nd*)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `.ctoast,.mcLogroToast,.x-toast,#ecAviso,.ndAviso,.mdFlash` | D | etapa-d:37 |
| `#ndAviso` | D | etapa-d:227, federacion:244, federacion:256 |
| `#news img[src^="blob:"]` | D | etapa-d:181 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `.ebPan,.ndHoja,.mdCel` | etapa-d:283 |
| `.ctoast,.mcLogroToast,.x-toast,#ecAviso,.ndAviso` | etapa-d:317 |
| `.ctoast,.mcLogroToast,.x-toast,#ndAviso` | fifa:41 |
| `#news` | fifa:164 |
| `.ndPost` | fifa:164 |
| `.ndMast h1` | fifa:164 |
| `.ndAvz` | fifa:165 |
| `.ndCu` | fifa:165 |
| `.ndHace` | fifa:165 |
| `.ndImg` | fifa:165 |
| `.ndEsc .badge-wrap,.ndEsc img,.ndImg .badge-wrap` | fifa:165 |
| `.ndPf>span` | fifa:165 |
| `.ndPf svg` | fifa:165 |

### Fichajes y negociación (#market, #negos, #m12N, #e5*)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `.of2 .fr > span` | D | etapa-b:216 |
| `.send` | D | etapa-b:216 |
| `#e5Aviso` | D | mercado:128 |
| `#e5Fin` | D | mercado:121, mercado:138, actualizacion:79 |
| `#m12N` | D | etapa-b:216 |
| `#m12nRes` | D | etapa-b:216 |
| `#negos button.send` | D | mercado:125 |

### Oficina / finanzas / directiva (#board, #ebFin, #ebDir, #e5Fin)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `.bars > *, svg rect` | D | etapa-b:193 |
| `#ebDir` | D | etapa-b:190, etapa-b:227 |
| `#ebFin` | D | etapa-b:193, etapa-b:227 |

### Temporada, tabla, calendario y copas (#league, #m12L, .ea-copa, .ec*)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `.camp b` | D | etapa-b:201 |
| `.camp b, .otra b` | D | etapa-b:202, etapa-b:203 |
| `.cp2 h1` | D | etapa-a:134, etapa-a:140 |
| `.ea-copa .ea-ct table` | D | etapa-a:140 |
| `.ea-copa .ea-ct table tr td.cl` | D | etapa-a:140 |
| `.ea-copa .ea-cuadro` | D | etapa-a:134, etapa-a:140 |
| `.ea-copa .ea-grs table` | D | etapa-a:134 |
| `.ea-copa .ea-grs table tr td.cl` | D | etapa-a:134 |
| `.ea-copa td.ps` | D | etapa-a:140 |
| `.ebT tbody tr` | D | etapa-b:201 |
| `.ecFx` | D | etapa-c:65 |
| `.ecFx b` | D | etapa-c:65 |
| `.ecRk li` | D | etapa-c:66 |
| `.ecSel` | D | etapa-c:47 |
| `.ecSel .pri` | D | etapa-c:48 |
| `.ecT tbody tr` | D | etapa-c:63 |
| `.ecT tbody tr td.cl > span:last-child` | D | etapa-c:64 |
| `.ecT tbody tr, .ecFx` | D | etapa-c:67 |
| `.gl` | D | etapa-b:201 |
| `.mc-clasico,.d.m.mc-cl` | D | etapa6:165 |
| `.tabs1` | D | etapa-b:204 |
| `#ebTemp` | D | etapa-b:200 |
| `#ebTemp .ebT tbody tr` | D | etapa-b:227 |
| `#ebTsel` | D | etapa-b:199 |
| `#ecOtras` | D | etapa-c:62 |
| `#ecRival` | D | etapa-c:54 |
| `#league` | D | etapa-a:134, etapa-a:140 |
| `#league .hdr .clb` | D | etapa-a:143 |
| `#league .rf` | D | etapa-a:143 |
| `#league tr[class*=" z-"]` | D | etapa-a:137, etapa-a:143 |
| `#m12L .ci .sb.on` | D | etapa-c:47 |
| `section.cp h2, .otra small` | D | etapa-b:203 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `.ecHoja,.ebPan` | etapa-c:180 |
| `.ctoast,.mcLogroToast,.x-toast,#ecAviso` | etapa-c:215 |

### Tácticas y entrenamiento (#tactics, #m12T, #training, #ea*)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `.ea-tabs` | D | etapa-a:210 |
| `#eaCntEnt` | D | etapa-a:205, etapa-a:209 |
| `#eaCntRec` | D | etapa-a:205, etapa-a:209 |
| `#m12T .tk svg` | D | etapa-a:156 |

### Nueva carrera y cargar partida (#newcareer, #m12NC, #country, #clubChoice, #saves)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#clubChoice` | D | v3juego:29, v3marcador:30, temporadas:23, ficha:22, rotacion:24 … (+19) · diseño: escritorio:67, fifa:38, logo:117 |
| `#country` | D | v3juego:28, v3marcador:29, temporadas:22, ficha:22, rotacion:24 … (+19) · diseño: escritorio:67, fifa:38, logo:117 |
| `#difficulty` | D | cuenta:228, etapa-a:33 |
| `#m12NC .cgr` | D | etapa-b:141 |
| `#m12NC .cgr > *` | D | etapa-b:139 |
| `#m12NC .nch h1` | D | etapa-b:140 |
| `#m12NC h2` | D | etapa-b:144 |
| `#m12ncL` | D | etapa-b:139, etapa-b:145 |
| `#m12ncq` | D | etapa-b:139 |
| `#m12ncR` | D | etapa-b:139 |
| `#manager` | D | v3juego:29, v3marcador:30, temporadas:23, divisiones:43, integracion:26 … (+5) · diseño: escritorio:67 |
| `#mc10Q` | D | rediseno:75 |
| `#page-saves button, .page.active button` | D | federacion:288 |

### Mis títulos, mundo, selección, cantera (#ebTit, #world, .ebPan, .ecHoja)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#ebTit .ebHd button` | V | rediseno:81 |
| `.fila` | D | etapa-b:160 |
| `#ebTit` | D | rediseno:79, rediseno:81, etapa-b:159, etapa-b:169, etapa-b:227 |
| `#ebTit .mdCelSec` | D | etapa-d:133 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `.ebPan,#mcCta,#mcTor,#mcOn,#miPanel` | etapa-b:45 |
| `.ebPan` | federacion:353 |

### Torneos y zona del torneo (#mcTor)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#mcTor .atr` | V | rediseno:164 |
| `#mcTor .bt2 button:has-text("Al azar")` | V | rediseno:138, rediseno:171, zona-torneo:38, partido-igual:87 · diseño: logo:153 |
| `#mcTor .bt2 button:has-text("Vaciar")` | V | rediseno:137 |
| `#mcTor .cardx select` | V | rediseno:124 |
| `#mcTor .crit .cr >> nth=3 >> select` | V | rediseno:149 |
| `#mcTor .eqs .eq >> nth=0` | V | rediseno:134, rediseno:135 |
| `#mcTor .nav2 .sig` | V | etapa6:198, etapa6:201, etapa6:202, rediseno:125, rediseno:126 … (+7) · diseño: rediseno:224, rediseno:225, rediseno:226, logo:153, logo:154 |
| `#mcTor .op .inf` | V | rediseno:143 |
| `#mcTor .op:has-text("Grupos") .stp button >> nth=1` | V | zona-torneo:40 |
| `#mcTor .op2:has-text("Calendario")` | V | rediseno:152 |
| `#mcTor .op2:has-text("Sede")` | V | rediseno:153, rediseno:173 |
| `#mcTor .op2.fe select` | V | rediseno:157 |
| `#mcTor .pasos` | V | rediseno:113, rediseno:169, zona-torneo:35, partido-igual:85 · diseño: logo:151 |
| `#mcTor .pz:has-text("General")` | V | rediseno:160 |
| `#mcTor .pz:has-text("Reglas")` | V | rediseno:161 |
| `#mcTor .seg button:has-text("${s}")` | V | rediseno:142, rediseno:172 |
| `#mcTor .selx select` | V | rediseno:132, rediseno:133 |
| `#mcTor .sig.fin` | V | etapa6:203, rediseno:162, rediseno:175, zona-torneo:42, partido-igual:88 · diseño: rediseno:227, logo:155 |
| `#mcTor .tabs4 button:has-text("${tab}")` | V | rediseno:129 |
| `#mcTor .tabs4 button:has-text("Buscar")` | V | etapa6:199 |
| `#mcTor .tabs4 button:has-text("Ligas")` | V | rediseno:131 |
| `#mcTor .tcard` | V | rediseno:195 |
| `#mcTor .tcard[data-id="${C.grupos.id}"] .acc button:has-text("Equipos")` | V | rediseno:209 |
| `#mcTor .tg .selx select` | V | rediseno:158, zona-torneo:41 · diseño: logo:154 |
| `#mcTor .tmenu .s` | V | rediseno:143 |
| `#mcTor .tmenu button:has-text("Borrar")` | V | rediseno:206 |
| `#mcTor .tmenu button:has-text("Cancha neutral")` | V | rediseno:153, rediseno:173 |
| `#mcTor .tmenu button:has-text("Duplicar")` | V | rediseno:205 |
| `#mcTor .tmenu button:has-text("Guardar")` | V | rediseno:203 |
| `#mcTor .tmenu button:has-text("Renombrar")` | V | rediseno:203 |
| `#mcTor .tmenu button:has-text("Sorteado")` | V | rediseno:152 |
| `#mcTor .tp >> nth=0` | V | partido-igual:86 |
| `#mcTor .tp:has-text("${formato}")` | V | rediseno:172 |
| `#mcTor .tp:has-text("${t}")` | V | rediseno:118, rediseno:141 |
| `#mcTor .tp:has-text("Grupos")` | V | zona-torneo:39 |
| `#mcTor .tp:has-text("Playoffs")` | V | etapa6:202 |
| `#mcTor .tp:has-text("Torneo Mixto")` | V | zona-torneo:36 · diseño: logo:152 |
| `#mcTor .zant` | V | zona-torneo:130 |
| `#mcTor .zatr` | V | rediseno:163, rediseno:200, rediseno:201, zona-torneo:113, zona-torneo:122 … (+2) · diseño: rediseno:227 |
| `#mcTor .zatr, #mcTor .atr` | V | rediseno:216 |
| `#mcTor .zbus input` | V | rediseno:211, zona-torneo:55, zona-torneo:212 |
| `#mcTor .zdots` | V | zona-torneo:217, zona-torneo:218, zona-torneo:244 |
| `#mcTor .zdots2 i >> nth=2` | V | zona-torneo:222 |
| `#mcTor .zeq button >> nth=0` | V | zona-torneo:205 |
| `#mcTor .zeq button:has-text("Editar") >> nth=0` | V | rediseno:211, zona-torneo:55 |
| `#mcTor .zest button:has-text("Contraataque")` | V | zona-torneo:59 |
| `#mcTor .zforms button:has-text("4-4-2") >> nth=0` | V | zona-torneo:59 |
| `#mcTor .zgsel select` | V | zona-torneo:221 |
| `#mcTor .zjg >> nth=0` | V | zona-torneo:64 |
| `#mcTor .zjg >> nth=0 >> select` | V | rediseno:212 |
| `#mcTor .zko >> nth=0` | V | zona-torneo:215, zona-torneo:241, zona-torneo:250 |
| `#mcTor .zmn button:has-text("Compartir")` | V | zona-torneo:218 |
| `#mcTor .zop:has-text("${h}")` | V | zona-torneo:213 |
| `#mcTor .zop:has-text("${sub}")` | V | zona-torneo:205 |
| `#mcTor .zop:has-text("Alineación")` | V | zona-torneo:62 |
| `#mcTor .zop:has-text("Capitán")` | V | zona-torneo:72 |
| `#mcTor .zop:has-text("Gestionar equipos")` | V | zona-torneo:212 |
| `#mcTor .zop:has-text("Plantilla")` | V | rediseno:211, zona-torneo:71 |
| `#mcTor .zop:has-text("Tácticas")` | V | zona-torneo:58 |
| `#mcTor .zpj >> nth=1` | V | zona-torneo:68 |
| `#mcTor .zpj >> nth=10` | V | zona-torneo:64 |
| `#mcTor .zpj >> nth=2` | V | zona-torneo:68 |
| `#mcTor .zpl >> nth=0` | V | zona-torneo:201 |
| `#mcTor .zres-v` | V | zona-torneo:136 |
| `#mcTor .zrol >> nth=0 >> select` | V | zona-torneo:74 |
| `#mcTor .zrol >> nth=1 >> select` | V | zona-torneo:74 |
| `#mcTor .zrt button >> nth=0` | V | zona-torneo:215, zona-torneo:240 |
| `#mcTor .zrtabs button:has-text("${t}")` | V | zona-torneo:132 |
| `#mcTor .zsc2` | V | zona-torneo:103, zona-torneo:131, zona-torneo:215, zona-torneo:241, partido-igual:101 |
| `#mcTor .zseg2 button >> nth=1` | V | zona-torneo:214, zona-torneo:215, zona-torneo:216, zona-torneo:223, zona-torneo:240 … (+2) |
| `#mcTor .zsim:has-text("Guardar cambios")` | V | zona-torneo:75 |
| `#mcTor .zsim:has-text("JUGAR")` | V | zona-torneo:95, partido-igual:90, partido-igual:92 |
| `#mcTor .zsim:has-text("Simular fecha")` | V | etapa6:203, rediseno:176, zona-torneo:81, zona-torneo:126, zona-torneo:145 |
| `#mcTor .zsubh button` | V | zona-torneo:61, zona-torneo:70, zona-torneo:71, zona-torneo:75 |
| `#mcTor .ztabs button:has-text("Equipos")` | V | zona-torneo:53 |
| `#mcTor .ztabs button:has-text("Partidos")` | V | zona-torneo:81 |
| `#mcTor .ztabs button:has-text("Tabla")` | V | zona-torneo:249 |
| `#mcTor .zvc` | V | zona-torneo:216, zona-torneo:223, zona-torneo:242, zona-torneo:251 |
| `#mcTor .zver select` | V | zona-torneo:223 |
| `#mcTor .zvp` | V | zona-torneo:108, zona-torneo:117, zona-torneo:201 |
| `#mcTor #tNom` | V | etapa6:196, rediseno:117, rediseno:169, zona-torneo:36, partido-igual:86 · diseño: logo:152 |
| `#mcTor >> text=Simular hasta el final` | V | etapa6:203 |
| `#mcTor button:has-text("Seleccionar todos")` | V | etapa6:200, rediseno:136 · diseño: rediseno:224 |
| `#mcTor button.crear` | V | etapa6:195 |
| `#mcTor button[aria-label="Árbitros realistas"]` | V | rediseno:174 |
| `#mcTor button[aria-label="Más equipos"]` | V | rediseno:121, rediseno:123, rediseno:170, zona-torneo:37 |
| `#mcTor button[aria-label="Menos equipos"]` | V | etapa6:197, rediseno:121, rediseno:123, rediseno:170, zona-torneo:37 |
| `#mcTor button[aria-label="Temporada anterior"]` | V | rediseno:120 |
| `#mcTor button[aria-label="Temporada siguiente"]` | V | rediseno:119 |
| `#mcTor input.bus` | V | etapa6:199, rediseno:129 |
| `#tRen` | V | rediseno:203 |
| `.ctoast,#mcCta,#mcTor,input[type=file]` | D | ligas:51, ligas:62 |
| `.zbrx,.ztab,.zrtabs,.zrt` | D | zona-torneo:256 |
| `.zpl` | D | zona-torneo:108, zona-torneo:117, partido-igual:90 |
| `.ztoast` | D | zona-torneo:176, zona-torneo:197 |
| `.ztoast,.x-toast,.zcarga` | D | zona-torneo:162 |
| `#mcTor` | D | integracion:73, integracion:75, rediseno:47, rediseno:112, rediseno:115 … (+7) · diseño: rediseno:224, rediseno:225, rediseno:226, fifa:92 |
| `#mcTor .cnt em` | D | rediseno:127 |
| `#mcTor .cr select` | D | rediseno:144, rediseno:147, rediseno:149 |
| `#mcTor .crit .cr >> nth=0 >> .ag` | D | rediseno:145 |
| `#mcTor .crit .cr >> nth=1` | D | rediseno:145 |
| `#mcTor .eqs .eq` | D | rediseno:130 |
| `#mcTor .op:has-text("Grupos") .stp b` | D | zona-torneo:40 |
| `#mcTor .op2.fe b` | D | rediseno:156, rediseno:157 |
| `#mcTor .op2.fe select option` | D | rediseno:156 |
| `#mcTor .selx select option` | D | rediseno:133 |
| `#mcTor .stp b` | D | rediseno:116, rediseno:170, zona-torneo:37 |
| `#mcTor .sw` | D | rediseno:154, rediseno:155 |
| `#mcTor .tp.sel` | D | rediseno:116, rediseno:141 |
| `#mcTor .zbr1` | D | zona-torneo:223 |
| `#mcTor .zbrx` | D | zona-torneo:243 |
| `#mcTor .zcamp` | D | zona-torneo:150 |
| `#mcTor .zcamp b` | D | etapa6:205 |
| `#mcTor .zfx` | D | rediseno:179 |
| `#mcTor .zfx .zpl` | D | zona-torneo:144 |
| `#mcTor .zfx:has(.zpl)` | D | zona-torneo:106, partido-igual:89 |
| `#mcTor .zfx:has(.zpl):has-text("${club}")` | D | zona-torneo:116 |
| `#mcTor .zgsel b` | D | zona-torneo:221, zona-torneo:222 |
| `#mcTor .zrol >> nth=1 >> select option` | D | zona-torneo:73 |
| `#mcTor .zrtabs button.on` | D | zona-torneo:132 |
| `#mcTor .zsc` | D | zona-torneo:131 |
| `#mcTor .zsl input` | D | zona-torneo:60 |
| `#mcTor .zsl input >> nth=0` | D | zona-torneo:60 |
| `#mcTor .zvo` | D | partido-igual:91 |
| `#mcTor .zw > *, #mcTor .zbar` | D | zona-torneo:256 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `#tNom` | rediseno:223 |

### Cuenta y ajustes (#mcCta)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#mcCta .cat` | V | rediseno:63, cuenta:94, cuenta:161 |
| `#mcCta .cav .lap` | V | cuenta:152 |
| `#mcCta .cbtn` | V | ligas:78 |
| `#mcCta .cbtn:has-text("Crear Cuenta")` | V | cuenta:114, cuenta:119 |
| `#mcCta .cbtn:has-text("Guardar contraseña")` | V | cuenta:282 |
| `#mcCta .cbtn:has-text("Iniciar Sesión")` | V | cuenta:123, cuenta:128, cuenta:145 |
| `#mcCta .cbtn:has-text("Subir Partida")` | V | cuenta:169 |
| `#mcCta .cbtn2:has-text("Borrar mi cuenta")` | V | cuenta:284 |
| `#mcCta .cbtn2:has-text("Cerrar Sesión")` | V | cuenta:135 |
| `#mcCta .cbtn2:has-text("Descargar Partida")` | V | cuenta:178 |
| `#mcCta .ccat >> nth=0` | V | cuenta:220 |
| `#mcCta .cdat button >> nth=0` | V | cuenta:159 |
| `#mcCta .cdat button >> nth=1` | V | cuenta:157 |
| `#mcCta .cfila:has-text("${fila}")` | V | cuenta:226 |
| `#mcCta .cfila:has-text("Efectos") .csw` | V | cuenta:236 |
| `#mcCta .cfila:has-text("Música") .csw` | V | cuenta:235 |
| `#mcCta .cfila:has-text("Perfil")` | V | cuenta:151 |
| `#mcCta .chj button:has-text("${texto}")` | V | cuenta:226 |
| `#mcCta .chj button:has-text("Borrar de la nube")` | V | cuenta:188 |
| `#mcCta .chj button:has-text("Descargar")` | V | cuenta:185 |
| `#mcCta .chj button:has-text("Mi River")` | V | cuenta:178 |
| `#mcCta .chj button:has-text("Renombrar")` | V | cuenta:173 |
| `#mcCta .chj button:has-text("River Plate")` | V | cuenta:169 |
| `#mcCta .chj button.ok` | V | cuenta:136, cuenta:157, cuenta:159, cuenta:173 |
| `#mcCta .chj button.rojo` | V | cuenta:188, cuenta:284 |
| `#mcCta .cin .ojo` | V | cuenta:127 |
| `#mcCta .cmsg` | V | cuenta:114, cuenta:115, cuenta:120, cuenta:124 |
| `#mcCta .cpais select` | V | cuenta:156 |
| `#mcCta .cpais2 select` | V | cuenta:238 |
| `#mcCta .cpart .pm` | V | cuenta:173, cuenta:185, cuenta:188 |
| `#mcCta .cprov >> nth=0` | V | cuenta:142 |
| `#mcCta .crec > button` | V | rediseno:62, cuenta:139 |
| `#mcCta .csync .csw` | V | cuenta:167 |
| `#mcCta .ctab4 button:has-text("${t}")` | V | cuenta:219 |
| `#mcCta .ctab4 button:has-text("General")` | V | cuenta:209 |
| `#mcCta .ctab4 button:has-text("Logros")` | V | cuenta:209 |
| `#mcCta .ctab4 button:has-text("Modo Carrera")` | V | cuenta:204 |
| `#mcCta .ctab4 button:has-text("Online")` | V | cuenta:209 |
| `#mcCta .ctabs2 button:has-text("Crear Cuenta")` | V | rediseno:61, cuenta:112, cuenta:118 |
| `#mcCta .ctabs2 button:has-text("Iniciar Sesión")` | V | rediseno:62, cuenta:121 |
| `#mcCta .ctem button >> nth=0` | V | cuenta:233 |
| `#mcCta .ctem button >> nth=1` | V | cuenta:231 |
| `#mcCta #cBor` | V | cuenta:284 |
| `#mcCta #cEm` | V | rediseno:60, cuenta:113, cuenta:119, cuenta:123, cuenta:139 … (+1) |
| `#mcCta #cNEm` | V | cuenta:159 |
| `#mcCta #cNUs` | V | cuenta:157 |
| `#mcCta #cPw` | V | rediseno:60, cuenta:113, cuenta:119, cuenta:123, cuenta:127 … (+2) |
| `#mcCta #cPw1` | V | cuenta:282 |
| `#mcCta #cPw2` | V | cuenta:282 |
| `#mcCta #cRen` | V | cuenta:173 |
| `#mcCta #cUsr` | V | rediseno:61, cuenta:113, cuenta:119 |
| `#mcCta` | D | rediseno:48, rediseno:59, rediseno:62, rediseno:63, rediseno:67 … (+8) · diseño: fifa:95 |
| `#mcCta .cav img` | D | cuenta:153, cuenta:154 |
| `#mcCta .clist .cl` | D | cuenta:220 |
| `#mcCta .cnom b` | D | cuenta:129 |
| `#mcCta .cpart` | D | cuenta:171 |
| `#mcCta .cprog p` | D | cuenta:221 |
| `#mcCta .cprov em` | D | cuenta:142 |
| `#mcCta .ctabs2 button` | D | rediseno:60 |
| `#mcCta h1` | D | rediseno:59 |
| `#mcCta svg.cgraf` | D | cuenta:206 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `#mcCta .cap img.mc-app` | logo:137 |

### Ligas online (#mcLig, #mcOn)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#mcLig .lbtn.grande` | V | ligas:229 |
| `#mcLig .lbus input` | V | ligas:96, ligas:97 |
| `#mcLig .lclubs button:has-text("Arsenal")` | V | ligas:141 |
| `#mcLig .lclubs button:has-text("Chelsea")` | V | ligas:174 |
| `#mcLig .lfil input` | V | ligas:265 |
| `#mcLig .lfila:has-text("Copa Pública")` | V | ligas:165 |
| `#mcLig .lfld:first-child select` | V | ligas:398 |
| `#mcLig .lfld:nth-child(2) select` | V | ligas:153, ligas:398 |
| `#mcLig .lfld.tu select` | V | ligas:95 |
| `#mcLig .lhj button:has-text("Subir imagen")` | V | ligas:149 |
| `#mcLig .lmio .lbtn` | V | ligas:189, ligas:227, ligas:228 |
| `#mcLig .lrow select[aria-label="Hora UTC"]` | V | ligas:110, ligas:111 |
| `#mcLig select[aria-label="País"]` | V | ligas:322 |
| `#mcLig select[aria-label="Precio máximo"]` | V | ligas:323 |
| `#mcOn` | V | online-sin-cuenta:40, online-sin-cuenta:51, online-sin-cuenta:52, rediseno:48, rediseno:219 |
| `#mcOn .btn:has-text("Entrar")` | V | online-sin-cuenta:53 |
| `#mcOn #onEm` | V | online-sin-cuenta:53 |
| `#mcOn #onPw` | V | online-sin-cuenta:53 |
| `.ctoast,#mcNubeConf,.page.active,#mcOn` | D | cuenta:265 |
| `.lbtn` | D | ligas:295 |
| `.llst,.ltabs,.ljt,.ltab,.lclubs,.lhj,svg` | D | ligas:70 |
| `.lw *` | D | ligas:70 |
| `#mcLig` | D | ligas:39, ligas:44, ligas:46, ligas:51, ligas:69 … (+7) · diseño: fifa:93 |
| `#mcLig .lact` | D | ligas:288 |
| `#mcLig .lcab .lg img` | D | ligas:159 |
| `#mcLig .lcarga` | D | ligas:230 |
| `#mcLig .lclubs button .n` | D | ligas:140 |
| `#mcLig .lclubs button:disabled` | D | ligas:173 |
| `#mcLig .lcodbox b` | D | ligas:127 |
| `#mcLig .lcol:first-child .lit span` | D | ligas:96 |
| `#mcLig .lcol:first-child .llst` | D | ligas:99 |
| `#mcLig .lfila` | D | ligas:411 |
| `#mcLig .lhj` | D | ligas:249, ligas:376 |
| `#mcLig .lhj .lof` | D | ligas:304 |
| `#mcLig .lhj .lof b` | D | ligas:305 |
| `#mcLig .ljg` | D | ligas:312, ligas:324, ligas:325, ligas:364, ligas:365 |
| `#mcLig .llogo svg` | D | ligas:90 |
| `#mcLig .lof` | D | ligas:271, ligas:292, ligas:295 |
| `#mcLig .lrow small.eq` | D | ligas:107, ligas:110 |
| `#mcLig .lst` | D | ligas:360 |
| `#mcLig .ltxt em` | D | ligas:89 |
| `#mcLig button` | D | ligas:52, ligas:56 |
| `#mcLig select[aria-label="Liga"]` | D | ligas:314 |
| `#mcLig.lv-previa .lbtn.grande` | D | ligas:211, ligas:228 |
| `#mcOn .err` | D | online-sin-cuenta:54 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `.fx-art,.logo,.mc-sim,.mc-nom` | etapa-b:132 |

### Federación (#mcFed, .fd*)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#fdPaises .fdRow` | V | federacion:230 |
| `#fdQ` | V | federacion:230 |
| `#mcFed` | V | rediseno:48, federacion:229, federacion:242, federacion:247, federacion:261 … (+6) · diseño: federacion:417, federacion:418 |
| `#mcFed .fdAcc .pri` | V | federacion:236, federacion:263 |
| `#mcFed .fdAgenda .pri` | V | federacion:236, federacion:240 |
| `#mcFed .fdPie .pri` | V | federacion:230, federacion:231, federacion:232 |
| `#mcFed.v-main` | V | federacion:232, federacion:263 |
| `.fdCampo` | D | ascensos:134 |
| `.fdCard *` | D | ascensos:137 |
| `.fdSeg` | D | federacion:301 |
| `[data-limite]` | D | ascensos:121 |
| `[data-pri]` | D | ascensos:121, ascensos:135 |
| `[data-resumen]` | D | ascensos:136 |
| `[data-tamanos]` | D | ascensos:135 |
| `#fdAviso` | D | federacion:293, federacion:296, ascensos:139 · diseño: federacion:417 |
| `#mcFed .ebHd .bk` | D | federacion:305 |
| `#mcFed .fdCampo` | D | ascensos:138, ascensos:145, ascensos:146 |
| `#mcFed .fdFr small` | D | ascensos:151 |
| `#mcFed .fdResFr` | D | ascensos:123, ascensos:140 |
| `#mcFed .fdTop .bk` | D | federacion:305 |
| `#mcFed [data-pri]` | D | ascensos:147 |
| `#mcFed button` | D | federacion:298, federacion:299 |

### Sorteo, prensa, celebraciones, gemas, pack (#eaSorteo, #mdPrensa, #mdCel, #mdGemas, #mdPack)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#mdPack` | V | etapa-d:152 |
| `#mdPack .mdAcc .pri` | V | etapa-d:153 |
| `#mdPack .mdAcc button:nth-child(2)` | V | etapa-d:167 |
| `#mdPrensa .mdPrAcc .pri` | V | etapa-d:71 |
| `#mdPrensa .mdPrQ:nth-of-type(${i + 1}) .mdPrOp button:nth-child(${j + 1})` | V | etapa-d:70 |
| `#xsPanel button:has-text("ABRIR"), #xsPanel button:has-text("Abrir")` | V | etapa-d:151 |
| `.es-h b` | D | etapa-a:81 |
| `.es-next` | D | etapa-a:84 |
| `.es-skip` | D | etapa-a:82 |
| `.mdFlash` | D | etapa-d:227, federacion:244 |
| `.mdPan` | D | etapa-d:265 |
| `.slot.in` | D | etapa-a:83 |
| `#eaSorteo` | D | etapa-a:80 |
| `#mcSorteo,.sorteoVer` | D | federacion:256 |
| `#mdCel` | D | etapa-d:128, etapa-d:129, etapa-d:224, etapa-d:227, federacion:242 … (+2) |
| `#mdGemas` | D | rediseno:92, etapa-d:265 |
| `#mdPackEstado` | D | etapa-d:154, etapa-d:156 |
| `#mdPrensa` | D | etapa-d:62, etapa-d:224, etapa-d:227, federacion:242, federacion:244 … (+1) |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `.mdPan,.mdFlash` | etapa-d:305 |

### Avisos y globales (.x-toast, .ctoast, .page.active, logo)

**Comportamiento (no se tocan)** — «V» = la prueba lo toca con Playwright (tiene que estar VISIBLE y recibir el clic); «D» = solo lo lee o le hace click() desde JS (alcanza con que exista en el DOM).

| Selector | V/D | Dónde (prueba:línea) |
|---|---|---|
| `#mcNueva button` | V | actualizacion-sw:43, actualizacion-sw:46 |
| `.ctoast` | D | cuenta:143, ligas:232 |
| `.ctoast,.mcLogroToast,.x-toast` | D | ligas:44 · diseño: escritorio:39, etapa-b:102 |
| `.page.active` | D | ficha:42, rediseno:32, rediseno:47, rediseno:73, rediseno:75 … (+6) · diseño: etapa-b:45, etapa-c:180, etapa-d:283, etapa-d:325 |
| `.page.active img[src^="blob:"]` | D | etapa-d:176 |
| `.x-toast` | D | rediseno:33, rediseno:48 |
| `#mcNueva` | D | actualizacion-sw:44 |
| `#miPanel,.x-toast` | D | rediseno:34 |

**Solo en pruebas de diseño (se pueden cambiar junto con la prueba)**

| Selector | Dónde |
|---|---|
| `.page.active .pn` | etapa-b:113 |
| `meta[name=theme-color]` | etapa-b:114 |
| `svg.mc-sim` | logo:99 |
| `.mc-nom svg.mc-tit` | logo:100 |
| `.mc-nom` | logo:103 |
| `.ctoast,.mcLogroToast,.x-toast,.toast` | logo:110 |
| `link[rel~="icon"],link[rel="apple-touch-icon"]` | logo:122 |

### Otros selectores sin grupo

| Selector | V/D | Dónde |
|---|---|---|
| `${card} .acc button:has-text("${b}")` | V | rediseno:199 |
| `${card} .pie` | V | rediseno:201 |
| `${card} .mn` | V | rediseno:203, rediseno:205, rediseno:206 |
| `.e b` | D | zona-torneo:107, zona-torneo:117, partido-igual:89 |
| `.mcLogroToast` | V | cuenta:102, cuenta:103 |
| `#mcNubeConf` | D | cuenta:186, cuenta:273 |
| `#mcNubeConf button[data-a="luego"]` | V | cuenta:187 |
| `#home.active` | D | cuenta:273 |
| `.on,.act` | D | ligas:57 |
| `#lNom` | V | ligas:88, ligas:146, ligas:397 |
| `#lDesc` | V | ligas:88 |
| `.n` | D | ligas:173 |
| `#lMonto` | V | ligas:267, ligas:268, ligas:291, ligas:329 |
| `#lContra` | V | ligas:293 |
| `#lVenta` | V | ligas:303 |
| `#gNom` | V | ligas:374 |
| `#lBor` | V | ligas:392 |
| `path,rect` | D | etapa-a:157 |
| `img.club-badge-gen` | D | etapa-a:258 |
| `.club-badge-fallback` | D | etapa-a:258 |
| `button,a,input,select,[role=tab]` | D | etapa-b:62, etapa-c:189, etapa-d:292, federacion:362 |
| `.bts button` | D | etapa-b:129 |
| `svg polyline, svg path` | D | etapa-b:190 |
| `.st` | D | etapa-b:216 |
| `.st button` | D | etapa-b:216 |
| `.pri` | D | etapa-c:55 |
| `.et b` | D | ascensos:134, ascensos:138, ascensos:145, ascensos:146 |
| `button[aria-label="Más"]` | D | ascensos:138 |
| `button[aria-label="Menos"]` | D | ascensos:145, ascensos:146 |
| `svg,[aria-hidden="true"]` | D | fifa:47, logo:104 |
| `.fx-panel,.fx-tile` | D | fifa:48 |
| `h1,h2` | D | fifa:74 |
| `.fx-art svg,.fx-art img` | D | fifa:74 |
| `.gm` | D | fifa:76 |
| `.nv` | D | fifa:76 |
| `.nt` | D | fifa:76 |
| `.esc` | D | fifa:76 |
| `i,span,div` | D | fifa:142 |
| `.r` | D | fifa:151 |
| `.ch .badge-wrap,.ch img,.ch svg` | D | fifa:151 |
| `.ch` | D | fifa:151 |
| `.ps` | D | fifa:151 |
