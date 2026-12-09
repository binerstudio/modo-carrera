# Mapa · grupo «armazon» (lo común a todas las pantallas)

Relevamiento de solo lectura sobre `/home/user/modo-carrera` (MODO CARRERA 13.0). Todo lo que sigue lleva archivo:línea.
Donde dice **(en vivo)** lo medí en el navegador con `cap.mjs`; donde dice **(no verificado)** no lo comprobé.

Capturas y mediciones propias (todas en `/tmp/claude-0/s/798034065334/scratchpad/cap/`):

| Qué | Archivo |
|---|---|
| Central hoy, 1280×720 | `armazon-central-h.png` |
| Central hoy, 390×664 | `armazon-central-v.png` |
| Central hoy, 844×390 (acostado, sin escalar) | `armazon-central-acostado.png` |
| Inicio hoy, 1280×720 y 390×664 | `armazon-inicio-h.png`, `armazon-inicio-v.png` |
| Rectángulos del armazón (header, nav, main, ayuda) | `armazon-dom-h.json`, `armazon-dom-v.json`, `armazon-dom-acostado.json` (+ `.png`) |
| Capas flotantes abiertas y su z-index | `armazon-capas-h.json` (+ `.png`) |
| Prueba de escala: `zoom` en header+nav+main | `armazon-zoom-shell.json`, `armazon-zoom-shell.png`, `armazon-zoom-shell2.png` |
| Prueba de escala: `zoom` en `body` | `armazon-zoom-body.json`, `armazon-zoom-body.png` |
| Sub-pestañas: qué función real abre cada una | `armazon-subs.json` (+ `.png`) |
| Peso de arranque (copia de tests/carga-movil.mjs corrida fuera del repo) | `armazon-carga/salida.txt` |

Los pasos JS que usé están en `/tmp/claude-0/s/798034065334/scratchpad/mapa/pasos/armazon-*.js|mjs`.
Objetivo de la maqueta: `http://localhost:8080/diseno/index.html?s=central&estatico` (y `inicio`, `plantel`, `previa`, `nuevacarrera`) a 1280×720, 390×664 y 844×390.

---

## 0. Lo más importante, en corto

1. **El armazón se puede hacer con enfoque A** (mismos nodos, CSS nuevo): `body>header` pasa a ser la barra de chips, `nav.nav` pasa a ser las pestañas (horizontal) y la barra inferior fija de 5 con ícono (vertical), `#fxHelp` pierde las letras B/X/Y. No hace falta un `.app` nuevo: el documento sigue siendo el que desliza.
2. **El color se cambia en 3 lugares y arrastra casi todo**: las variables `--fx-*`/`--eb-*` de `css/fifa.css:14-29` (se usan 1085 veces), las líneas `js/etapa-b/tema.js:68-70` (verde → gris carbón para todo el CSS viejo) y ~65 verdes escritos a mano en `css/fifa.css` y `css/fifa-carrera.css`.
3. **El modo claro existe y lo exigen pruebas de comportamiento** (etapa-b/c/d, cuenta, federación, logo). El CSS nuevo tiene que ir con `data-tema="fijo"` y traer su propia variante `html.mc-claro`.
4. **El presupuesto de arranque está agotado**: 5343 KB de 5350 (quedan 7 KB). Lo nuevo tiene que **reemplazar** a `css/fifa.css`, no apilarse, y las fotos del inicio vertical (≈204 KB) no entran sin una decisión (ver §5 y Dudas).
5. **Celular acostado**: escalar con `zoom` sobre `body>header`, `nav.nav` y `main` (no sobre `body`, no con `transform`). Probado en vivo.
6. **Sub-pestañas**: ponerlas **fuera de `.page`** para no chocar con la regla «una sola fila de pestañas» de las pruebas de etapa B/C/D.
7. Hoy no hay base de celular: ningún `touchstart`, `overscroll-behavior` ni `100dvh` generales.

---

## 1. El armazón de hoy

### 1.1 DOM (index.html)

```
html[.mc-cargando][.mc-claro][data-tema][data-texto]
└ body                                              index.html:199
   ├ div.x-bg                                       index.html:200
   ├ header                                         index.html:201
   │   ├ .x-chip.x-club  (#xCrest, #homeProfileName, #homeProfileLevel, #xXp)
   │   ├ #homeCoins.x-chip.x-coin
   │   ├ #xRep.x-chip.x-gem
   │   ├ button.x-gear  onclick="go('more')"
   │   └ #seasonText
   ├ main                                           index.html:202-278
   │   └ section.page  × (home, newcareer, saves, dashboard, tactics, squad, player, market,
   │                      match, league, board, more, players, backup, advanced)
   │     + creadas por JS: world, news, negos, training
   ├ nav.nav  (button[data-go] home/dashboard/tactics/squad/market/more)   index.html:279
   └ #modal.modal > #sheet.sheet                    index.html:280
```

Lo que el JS le agrega al armazón al arrancar:

- `js/mc12-diseno.js:102-116` `chrome()`: `.m12-logo` y `#m12Season` (chip de temporada) dentro del header, `.m12-side-top`, enlaces extra `a.m12-nl[data-go]` (news, league, board, advanced, world) dentro de `nav.nav`, y el listener de scroll que pone `body.m12-scrolled`.
- `js/mc12-diseno.js:501-508` `navRef()`: botones `data-go="m12cal"` y `data-go="m12comp"` en `nav.nav`.
- `js/etapa-d/gemas.js:83-87`: `#mdGem.x-chip.mdGem` (gemas) justo después de `#homeCoins`; abre `abrir('tienda')`.
- `js/fifa/fifa.js:116-119` `pintarEstado()`: `#fxNot.x-chip` (campana con globo `.fx-glob`) al final del header; abre `FX.bandeja`.
- `js/fifa/fifa.js:123-127` `ayuda()`: `#fxHelp` como hijo de `body` con `button.vo/.gu/.ba` y letras `<span class="fx-key">B|X|Y</span>`.
- `js/fifa/fifa.js:106-112` `sub()`: `#fxSub` como **primer hijo de la `.page` activa** (solo para FICHAJES y OFICINA, `fifa.js:94-97`).
- `js/inicio/inicio.js:95-140` `build()`: `#miH` dentro de `#home`, con su propia barra `.top` (logo + chips `.st`: `.gm` gemas, `.nv` nivel, `.nt` bandeja, `.usr` cuenta, `.cfg` ajustes, `.esc` ir a la carrera) y sus pestañas `.hd2>.fx-tabs[role=tablist]` (inicio/jugar/online/federacion/personalizar → `MCInicio.tab(k)`).

Datos de los chips: `js/core/04-mc6-ui-js.js:8` `xTop()` escribe con `textContent` el club, `país · DT`, `$<presupuesto>M` y el escudo. Como usa `textContent`, **cualquier hijo que se le agregue a `#homeCoins` se borra** en cada `xTop()`: los íconos de ese chip tienen que ser pseudo-elementos (hoy lo son, `css/mc12-diseno.css:55` y `:924`).

Quién desliza: el documento (`html`). `go()` termina con `scrollTo(0,0)` (`js/core/01-base-v4.js:139`).

### 1.2 `go(id)` base

`js/core/01-base-v4.js:139`:

- pone/quita `body.home-mode` y `body.match-mode`;
- sin carrera, todo lo que no sea home/newcareer/more/saves/players/backup va a `newcareer`;
- cambia `.page.active` y `.nav button.active`;
- llama al render de la pantalla (renderDashboard/Tactics/Squad/Market/League/Board/Advanced/Match/Home);
- `applyLanguage()` y `scrollTo(0,0)`.

No hay historial del navegador: no existe ningún `popstate`, `pushState` ni `hashchange` en `js/` ni en `index.html` (grep). «Volver» es una pila propia de `FX` (`js/fifa/fifa.js:122`, `:128-130`).

### 1.3 Cadena de envoltorios de `window.go` (en orden de carga)

| # | Archivo:línea | Qué agrega |
|---|---|---|
| 0 | `js/core/01-base-v4.js:139` | `go` original |
| 1 | `js/core/04-mc6-ui-js.js:10` | `body.dataset.page=id`, `xTop()`, íconos |
| 2 | `js/core/04-mc6-ui-js.js:84` | en `more`: carga y pinta ajustes |
| 3 | `js/core/05-mc9-datos.js:322` | datos |
| 4 | `js/core/09-mc7-ui.js:73-76` | pausa el partido; en `saves` pinta partidas |
| 5 | `js/mc10-ui.js:153` | página `world`, buscador de `newcareer` |
| 6 | `js/mc12-diseno.js:444` (helper `after`, `:26`; `afterGo` en `:434`) | `navState`, `seasonChip`, `homeBuild`, `renderNews`, `worldDecor` |
| 7 | `js/mc12-diseno.js:514`, `:767`, `:950`, `:1116`, `:1285` | pestaña activa y render de cada pantalla 12.0 |
| 8 | `js/carrera/etapa-a.js:1300-1322` | **bloquea la navegación con partido en juego**, página `training`, sorteo, `marcar()` |
| 9 | `js/etapa-b/etapa-b.js:246` | cierra menú del club y paneles |
| 10 | `js/etapa-c/competiciones.js:184`, `internacional.js:398`, `cantera.js:123` | sus pantallas |
| 11 | `js/etapa-d/noticias.js:258`, `prensa.js:160`, `celebraciones.js:145`, `gemas.js:145` | sus pantallas y el chip de gemas |
| 12 | `js/fifa/fifa.js:223-224` → `despues()` (`:215-222`) | carga `css/fifa-carrera.css`, historial, `fx-sinbarra`, `tabs()`, `pintarEstado()`, `hub()` |
| 13 | `js/fifa/pantallas.js:128` | quita `fx-hoja`, `revisar()` |
| 14 | `js/partido2d/partido-aparte.js:63` (dinámico) | `rep('go',…)` |

Además hay observadores: `js/fifa/pantallas.js:126-127` (todo el subárbol de `main` → `revisar`), `js/core/02-modo-51-page-mode-sync.js` (sincroniza `home-mode`/`match-mode`), `js/etapa-b/tema.js:205-214` (hojas de estilo y estilos en línea nuevos).

**Regla para la base:** el armazón nuevo se engancha al final de esta cadena (donde hoy está `despues()` de `fifa.js`), no en el medio. No hay que envolver `go` otra vez: alcanza con ampliar `despues()`.

### 1.4 Clases de estado

| Clase | Dónde | Quién la pone | Qué hace hoy en CSS |
|---|---|---|---|
| `fx` | body | `js/fifa/fifa.js:19` | activa todo `css/fifa.css` |
| `m12-on`, `m12-scrolled` | body | `js/mc12-diseno.js:436`, `:116` | capa 12.0 |
| `home-mode`, `match-mode` | body | `01-base-v4.js:139`, `02-modo-51-page-mode-sync.js` | `home-mode` oculta header y nav (`css/fifa.css:126-127`); `match-mode` oculta `#fxHelp` (`css/fifa.css:143`) |
| `mc-en-partido` | body | `js/carrera/etapa-a.js:1287` | `body.mc-en-partido .nav{display:none!important}` (`css/etapa-a.css:4-7`) |
| `fx-sinbarra` | body | `js/fifa/fifa.js:218` (sin carrera y fuera del inicio) | oculta header y nav (`css/fifa.css:126-127`) |
| `fx-hoja` | body | `js/fifa/pantallas.js:72` | hoja del jugador en vertical (`css/fifa-carrera.css:197-199`) |
| `fx-previa` | body | `js/fifa/pantallas.js:88` | oculta header, nav y `#fxHelp` (`css/fifa-carrera.css:131-132`) |
| `fx-sinayuda` | body | nadie (solo CSS, `css/fifa.css:143`) | oculta `#fxHelp` |
| `m2d-full` + `html.m2d-full-html` | body/html | `js/partido2d/vista2d.js:750` | 2D a pantalla completa |
| `data-page` | body | `04-mc6-ui-js.js:10` | id de la pantalla activa |
| `mc-cargando` | html | `index.html:2` | pantalla de carga |
| `mc-claro`, `data-tema`, `data-texto` | html | `js/cuenta/cuenta.js:265` | modo claro y tamaño de letra |
| `md-sinanim` | html | `js/etapa-d/celebraciones.js:25` | apaga las celebraciones |

### 1.5 Medidas de hoy (`css/fifa.css`)

- Variables: `--fx-top:56px; --fx-tabs:46px; --fx-help:40px; --fx-r:3px; --fx-gap:7px` (`css/fifa.css:14-25`).
- `body.fx>header`: fijo arriba, z 40 (`css/fifa.css:95-110`).
- `body.fx nav.nav`: fija debajo del header, z 39; **oculta todos sus hijos** y muestra solo `[data-go=dashboard|squad|market|board|m12cal]` con `order` 1-5; el rótulo es un pseudo-elemento `:after{content:attr(data-fx)}`; la activa es `.fx-on` (`css/fifa.css:114-125`). El `data-fx` y `.fx-on` los pone `tabs()` (`js/fifa/fifa.js:99-104`).
- `body.fx main`: `padding-top = top + tabs + 10px`, `padding-bottom = help + 18px`, `max-width:1240px` (`css/fifa.css:111`).
- `#fxSub`: pastillas con `backdrop-filter:blur(8px)` (`css/fifa.css:129-132`).
- `#fxHelp`: fija abajo, z 38 (`css/fifa.css:135-143`).
- Vertical hoy: `@media (max-width:760px),(orientation:portrait) and (max-width:900px)` (`css/fifa.css:223-252`) y la misma condición en `vert()` (`js/fifa/pantallas.js:22`). **La guía y la maqueta cortan en 600 px.**
- `#miH`: `min-height:100vh` y grillas con `100vh` (`css/fifa.css:146-204`).

Fallas que vi en el armazón 13.0 (en vivo, 390 px): la pestaña TEMPORADA queda fuera de la fila deslizable (x=392, `armazon-dom-v.json`); la página `training` no prende ninguna pestaña porque falta en el mapa `DE` (`js/fifa/fifa.js:93`).

---

## 2. El armazón de la maqueta y cómo se traduce

### 2.1 Piezas de la maqueta

`diseno/index.html:37` y `:43-55`, `diseno/maqueta.css:9-54` (horizontal), `:175-186` (vertical), `:494-509` (alturas y acostado):

| Pieza | Horizontal | Vertical (≤600 px) |
|---|---|---|
| `.bg` + `.vig` | foto `fondo-horizontal-suave.webp` + viñeta radial, sin filtro (`maqueta.css:11-12`) | `fondo-vertical-suave.webp` (`:176`) |
| `.app` | columna, `padding:0 44px` (`:13`) | `padding:0 10px` (`:177`) |
| `.top` | 58 px; logo horizontal + chips (`:15-26`) | 50 px; símbolo en vez de logo; se ocultan `.chip.lvl`, `.chip.temp`, el texto del chip club y `.chip.usr` (`:178-179`) |
| `.tabs` | fila de 5, activa amarilla con brillo (`:28-31`) | oculta (`:180`) |
| `.sub` | fila de texto, activa con raya amarilla de 2 px (`:32-34`) | fila deslizable sin barra (`:186`); la activa se trae a la vista (`diseno/movimiento.js:143`) |
| `main` | columna flexible | desliza; `padding-bottom:66px` (`:182`) |
| `.help` | 40 px: Volver / Guardar / Bandeja + «MODO CARRERA 13» (`:52-53`) | oculta (`:180`) |
| `.bnav` | oculta (`:54`) | fija abajo, 62 px + zona segura, 5 columnas con ícono de 21 px y rótulo de 10 px; activa amarilla (`:183-185`; `diseno/movimiento.css:17`) |
| `.dock` | — | barra propia de previa/alineaciones (`maqueta.css:420`, `:462-466`) |

Pantallas sin barras en la maqueta: `NONAV=['previa','alineaciones','menu','final','nuevacarrera']` (`diseno/movimiento.js:21`).
Chips de la barra: inicio = gemas, nivel con barra de logros, campana, usuario, ajustes (`diseno/index.html:43-45`); carrera = caja con «+», gemas, temporada, campana, club (`:46-48`).

### 2.2 Traducción pieza por pieza

| Maqueta | Nodo real | Qué hay que hacer | Cuidado |
|---|---|---|---|
| `.bg`/`.vig` | los pseudo `body.fx:before/:after` que ya pintan el fondo (`css/fifa.css:36-41`) | foto + viñeta, `position:fixed`, sin `filter` | `div.x-bg` (`index.html:200`) no conviene: lo apagan con `display:none!important` `css/fifa.css:40` y `css/etapa-b.css:89`, y `css/mc12-diseno.css:30` le cuelga una foto con `filter`. Ver §3 |
| `.top` (carrera) | `body>header` | restyle a 58/50 px | — |
| chip caja | `#homeCoins` | ícono por `:before` | el «+» amarillo de la maqueta **no tiene acción en el juego**: `#homeCoins` no tiene `onclick` (`index.html:201`) y ningún JS le pone uno (grep: solo `gemas.js:84` lo usa de ancla). Hoy el «+» es un adorno CSS (`css/mc12-diseno.css:924`). → no se muestra |
| chip gemas | `#mdGem` | restyle | abre la tienda (`gemas.js:86`) |
| chip temporada | `#m12Season` | restyle; oculto en vertical | `seasonChip()` lo oculta con `visibility` si no hay carrera (`mc12-diseno.js:118`) |
| campana | `#fxNot` + `.fx-glob` | restyle; el globo es `.dot` | radio 8 px → ver §4 (esquinas) |
| chip club | `.x-chip.x-club` | restyle; en vertical solo el escudo | **`tests/etapa-b.mjs:186-192` hace click en `header .x-club` y espera `#ebClubMenu`**: tiene que seguir visible y clickeable en 390 px |
| — | `.x-gear`, `#xRep`, `#seasonText`, `.x-xp` | ocultos | Ajustes sigue llegando por OFICINA → Ajustes y por el menú del club |
| `.tabs` | `nav.nav` (los mismos 5 `[data-go]`) | fila arriba | hoy el rótulo es `:after{content:attr(data-fx)}` |
| `.bnav` | **el mismo `nav.nav`** con otra regla en vertical | fijo abajo, grilla de 5, ícono + rótulo | el ícono tiene que ser un hijo real (`<svg>`) que agregue `tabs()` una sola vez, o una máscara CSS por `data-go`; `css/fifa.css:119` hoy oculta `>i` y `:before` |
| `.sub` | nuevo `#enSub` **fuera de `.page`** (reemplaza a `#fxSub`) | ver §2.4 | pruebas de «una fila de pestañas» |
| `.help` | `#fxHelp` (`button.vo/.gu/.ba`) | sin `.fx-key`, con ícono; oculto en vertical y acostado | `tests/fifa.mjs` (de diseño) lee los textos Volver/Guardar/Bandeja |
| `.top` (inicio) | `#miH .top` (`inicio.js:95-140`) | lo ve el grupo «inicio»; mismas reglas de chip | `#miH .st .gm/.nv/.nt/.usr/.cfg/.esc` los usan rediseno.mjs, cuenta.mjs, online-*.mjs |
| `.tabs`/`.bnav` (inicio) | `#miH .hd2>.fx-tabs` | fila arriba en horizontal; **el mismo nodo** fijo abajo en vertical | `tests/rediseno.mjs` hace `page.click('#miH .fx-tabs button >> nth=i')` a 393×852: los 5 botones tienen que estar visibles y sin nada encima |
| `.dock` | botones de `#fxPrev` (`pantallas.js`, `previa()`) | lo ve el grupo de la previa | `.bts .cb.jug` → `mcVerPartido` |
| `.mod` (ventana/hoja) | `#modal>#sheet` | ventana centrada en compu, hoja en celular | ver §7 |

**Por qué el mismo nodo y no uno nuevo:** `tests/etapa-a.mjs:171-182` (390×844) exige que `.nav` esté `display:none` durante el partido y visible después, y que `.nav button[data-go]` funcione; `tests/rediseno.mjs` hace click real en `nav.nav [data-go=k]` con y sin carrera (espera el aviso «Cargá o creá una partida»). Si la barra inferior fuera otro elemento habría que duplicar todo eso.

### 2.3 Horizontal (>600 px)

- `header` fijo arriba (58 px) → `nav.nav` fijo debajo (≈34 px + línea) → `#enSub` en flujo → `.page` → `#fxHelp` fijo abajo (40 px).
- `main` conserva el ancho máximo (hoy 1240 px, `css/fifa.css:111`; la maqueta usa todo el ancho menos 44 px por lado). El documento desliza si el contenido no entra: la guía pide que nada se achique.
- El marcador amarillo que se desliza (`.ind`, `diseno/movimiento.css` bloque 3) se inserta como primer hijo del contenedor (`diseno/movimiento.js`, `prep()`); como `nav.nav` oculta a todos sus hijos (`css/fifa.css:117`), hay que darle `display` propio.

### 2.4 Vertical (≤600 px)

- `header` fijo arriba (50 px): símbolo + caja + gemas + campana + escudo del club.
- `nav.nav` fijo abajo: `height:calc(62px + env(safe-area-inset-bottom))`, 5 columnas.
- `#fxHelp` oculto. Lo que ofrecía sigue alcanzable: Volver = la propia barra inferior y los botones de cada pantalla; Bandeja = la campana (`FX.bandeja`); Guardar = «Guardar partida ahora» en Ajustes (`js/core/04-mc6-ui-js.js:72`) más el guardado automático. `FX.guardar()` (`fifa.js:131`) queda sin botón visible en vertical: avisar (ver Dudas).
- `main`: `padding-bottom` = barra inferior + zona segura + aire. Los avisos (`.x-toast`, `.ctoast`, que `css/fifa.css:258-264` ya manda abajo) tienen que quedar por encima de la barra.
- Con partido en juego la barra inferior desaparece sola (`css/etapa-a.css:4-7`) y `#eaMatchBar` ocupa su lugar (z 60, `css/etapa-a.css:8`).

### 2.5 Sub-pestañas: a qué función real va cada una (en vivo, `armazon-subs.json`)

La maqueta define (`diseno/pantallas2.js:5`): SUBP, SUBF, SUBO, SUBT.

| Pestaña | Sub-pestaña de la maqueta | Acción real | Nota |
|---|---|---|---|
| PLANTEL | Plantel | `MC12.sqView('list')` (`mc12-diseno.js:1029`) | |
| | Equipo titular | `MC12.sqView('xi')` | |
| | Tácticas | `go('tactics')` | |
| | Entrenamiento | `go('training')` (página creada en `etapa-a.js:403-441`) | falta en `DE` (`fifa.js:93`) |
| | Estadísticas | `MC12.lg('scorers')` (`mc12-diseno.js:893`) | es la misma vista que TEMPORADA → Estadísticas; cambia de pestaña principal |
| FICHAJES | Mercado | `go('market')` / `MC12.k2Tab('buy')` (`:1208`) | |
| | Negociaciones | `go('negos')` (`MC12.nego`, `:749`) | adentro tiene su fila propia `#m12N .st` → `MC12.negoTab` (`:750`) |
| | Lista de deseos | `MC12.k2Tab('wish')` | |
| | Ventas | `MC12.k2Tab('sell')` | |
| | Historial | `MC12.k2Tab('hist')` | |
| | *(no está en la maqueta)* | `MC12.k2Tab('deals')` «Ofertas» | existe en el juego: **hay que conservarla** |
| OFICINA | Finanzas | `go('board')` | |
| | Noticias | `go('news')` | adentro: `.ecTabs.ndTabs` → `MCNoticias.tab` |
| | Infraestructura | **no encontré una página propia**: vive dentro de `board` (no verificado más a fondo) | si no hay destino, no se muestra |
| | Ajustes | `go('more')` | |
| TEMPORADA | Resumen | hoy el botón viejo manda a `go('dashboard')` | no hay vista «resumen» propia (no verificado más a fondo) |
| | Tabla / Resultados / Calendario / Estadísticas / Copas | `MC12.lg('table'|'results'|'calendar'|'scorers'|'cup')` (`:893`; `MC12.leagueTab=MC12.lg`, `:894`) | |
| | Mundo | `go('world')` (`mc10World`, `js/mc10-ui.js:93`) | |

Además: `advanced` tiene sus propias pestañas `#advancedTabs` (Academia/Scouting/Staff/Prensa/Copas/Historia → `advancedTab`, `01-base-v4.js:215`) y hoy cuelga de PLANTEL (`fifa.js:93`).

Las pruebas de comportamiento llaman a las funciones, no a las filas viejas: `MC12.lg('cup'|'table'|'calendar')` (etapa-a, etapa-b, etapa-c, etapa6), `MC12.sqView('list'|'xi')` y `MC12.nego(id)` (etapa-b). Las filas `#m12K2 .tbs`, `#m12N .st` y `.m12-tabs` solo aparecen en la lista de «filas de pestañas» de `tests/etapa-b.mjs:54`. → se puede ocultar la fila vieja y mandar desde `#enSub`, **siempre que las funciones sigan iguales**.

### 2.6 Por qué `#enSub` va fuera de `.page`

`tests/etapa-b.mjs:38-63` (`revisar`, también lo usan etapa-c y etapa-d) toma como raíz el último panel visible o `.page.active` (`:45`) y dentro de esa raíz:

- cuenta filas de pestañas visibles: todo `[role=tablist]` más `.tabs1, .ftabs, #m12N .st, .tb2, #m12K2 .tbs, .m12-tabs, .tabs4, .ctabs2` (`:53-54`) y exige como mucho una;
- «rayas»: cualquier elemento visible de ≤4 px de alto y ≥24 px de ancho con fondo amarillo/dorado, o con borde dorado ≥1 px si **no** es `button, a, input, select, [role=tab]` (`:60-62`). El amarillo de acento **no** está exceptuado acá;
- «dorados»: fondos o degradés dorados que no estén a ±8 de `#F2C230` (`:44`, `:57-59`).

Consecuencias para la base:

- `#enSub` como hijo de `main` antes de las `.page` (o de `body`) queda fuera de la raíz: no suma fila ni raya.
- Dentro de una pantalla o de un panel, la activa de una fila de pestañas se marca con `border-bottom` sobre un `button`/`a`/`[role=tab]`, nunca con un elemento suelto de 2 px.
- **Las barras amarillas finas de la maqueta (`.chip .bar` de 4 px, `maqueta.css:22`; medidores) cuentan como «raya»** si tienen ≥24 px de ancho y están dentro de `.page.active` o de un panel (por ejemplo la barra de logros del chip de nivel dentro de `#miH`). O se hacen de 5 px o más, o no son amarillas.
- El marcador `.ind` de las pestañas principales mide el alto de la pestaña, así que no es raya.

---

## 3. Fondo

### 3.1 Hoy

- `css/fifa.css:32-41`: `body.fx{background:#0A1F18!important;isolation:isolate}`; `body.fx:before` = `assets/fifa/estadio.svg` con `filter:blur(3px)`; `body.fx:after` = degradé.
- `estadio.svg` aparece además en `css/fifa.css:267` (`.m12-std:before`, con `filter:blur(2px)`), `:279` (fondo de `#mcTor, #mcLig, #mcCta, #mcOn, #mcFed`), `:289` (`#m12Club .stb/.th`), `:290`, `:291` (`#m12M .sbg`, `#m12NC .hd1:before`), en `sw.js:120`, en `tests/fifa.mjs:51` (prueba de diseño) y en `INFORME_ESTADIO.md:9`. Es el único archivo de `assets/fifa/` (3,7 KB).
- `backdrop-filter`: 11 usos en `css/fifa.css` (líneas 45, 131, 151, 187, 193, 207, 258-259, 272…), 2 en `css/fifa-carrera.css`, 4 en `css/mc12-diseno.css` (entre ellos el del modal, `:203`), 1 en `css/torneo-zona.css`. La guía los prohíbe sobre capas grandes.
- `js/etapa-b/tema.js:111-126` `mapear()` ya borra las fotos `assets/estadio/` de los fondos del CSS viejo.

### 3.2 Archivos disponibles (`assets/ui/`, 76 archivos, 6 MB en total)

| Archivo | Peso |
|---|---|
| `fondo-horizontal-suave.webp` | 12,5 KB |
| `fondo-vertical-suave.webp` | 10,5 KB |
| `fondo-horizontal-previa.webp` | 19,9 KB |
| `fondo-vertical-previa.webp` | 16,5 KB |
| `victoria-fondo.webp` | 50,9 KB |
| `derrota-fondo.webp` | 41,9 KB |
| `partido-rapido.webp` / `-m` | 105,9 / 32,0 KB |
| `partido-rapido-v.webp` / `-v-m` | 92,8 / 29,9 KB |

### 3.3 Cómo ponerlo

- Una sola capa fija, la que ya existe: `body.fx:before` con `background:var(--en-fondo) center/cover` (`z-index:-2`, y `body.fx` ya tiene `isolation:isolate`, `css/fifa.css:32-36`) y la viñeta `radial-gradient(ellipse at 50% 38%, transparent 30%, rgba(0,0,0,.72) 100%)` (`maqueta.css:12`) en `:after`. Sin `filter`. `body{background:#050807}`.
- La foto se elige con un atributo en `body`, que pone `despues()`:
  - sin atributo → `fondo-horizontal-suave` (>600 px) / `fondo-vertical-suave` (≤600 px);
  - `data-en-fondo="previa"` → `fondo-…-previa`: cuando está `fx-previa` (previa y alineaciones, `pantallas.js:88`) y con el menú del partido (`maqueta.css:136`, `:497`);
  - `data-en-fondo="victoria"|"derrota"` → final del partido (`maqueta.css:358`). **Para el empate la maqueta no define fondo** (no verificado qué usa): decidir con el grupo del final.
- En celular acostado se usa el fondo horizontal (ancho >600).
- Los paneles de pantalla completa (`#mcTor, #mcLig, #mcCta, #mcOn, #mcFed`) hoy pintan su propio estadio (`css/fifa.css:279`): tienen que usar la misma variable.
- Sacar `estadio.svg` de los 6 lugares de `css/fifa.css`, de `sw.js:120`, de `tests/fifa.mjs:51` y de `INFORME_ESTADIO.md:9`, y borrar `assets/fifa/`.
- `tests/logo.mjs:162` exige que el fondo de `body` sea exactamente `rgb(10,31,24)` (oscuro) y `rgb(232,240,235)` (claro): es una afirmación de diseño dentro de una prueba mixta; hay que actualizar esos dos valores.

---

## 4. `js/etapa-b/tema.js`

### 4.1 Qué hace

Recorre **todas** las hojas de estilo y reescribe colores en el lugar (CSSOM):

- `hojas()` (`:180`): a cada hoja le pasa `esquinasHoja` y, si no es «propia» (`data-tema="fijo"`), también `reglas()` (colores y tipografía).
- `oscuro()` (`:50-73`): dorados que no son acción principal (regex `PRI`, `:18`) → neutro o `rgb(242,194,48)` si es un estado elegido; velos y bordes azules → neutro; y **`:68-70`: todo color oscuro (l<.34) de fondo, borde o variable → verde**:
  ```js
  if (l < .34 && (rol === 'bg' || rol === 'brd' || rol === 'var')) {
    if (rol === 'brd') return fromHsl(158, .32, Math.min(.4, l * .9 + .08), a);
    return fromHsl(160, .55, Math.min(.3, .065 + l * .62), a > .9 && rol === 'bg' && !ctx.fijo ? .86 : a);
  }
  ```
- `claro()` (`:75-105`): deriva la paleta clara a partir del color ya pasado por `oscuro()`.
- `mapear()` (`:111-126`): además saca las fotos `assets/estadio/` y aplana degradés.
- `tipografia()` (`:132-138`): cursiva → normal, pesos 800/900 → 700. **Solo en hojas no fijas.**
- `esquinas()`/`esquinasHoja()` (`:139-151`): todo radio >4 px → 3 px, **en todas las hojas, también las fijas**, salvo selectores que contengan `fx-`, `#fxHub`, `#fxPrev`, `#fxAli`, `#fxNews`, `.m2d` o `canvas` (`:151`).
- `enLinea()` (`:185-194`): lo mismo para estilos en línea.
- `aplicar()` (`:198-204`): pone `meta[name=theme-color]` en `#0A1F18` / `#e8f0eb` (`:201`) y `color-scheme`.
- Observadores (`:205-214`) y `window.MCTema`.

Hojas marcadas `data-tema="fijo"`: `#mc-sin-fotos` (`index.html:198`), `css/marca.css` (`:357`), `css/etapa-b.css` (`:384`), `css/etapa-c.css` (`:387`), `css/etapa-d.css` (`:391`), `css/fifa.css` (`:397`), `css/fifa-carrera.css` (la carga `fifa.js:212`), `css/federacion.css` (la carga `inicio.js:37-41`).

### 4.2 Variables

- `css/fifa.css:14-25`: `--fx-g #0E3B2E, --fx-g2 #0A1F18, --fx-g3, --fx-pan rgba(10,31,24,.86), --fx-pan2, --fx-pan-h, --fx-w, --fx-tx2, --fx-tx3, --fx-y, --fx-yt, --fx-red, --fx-ok, --fx-mid, --fx-line, --fx-line2, --fx-r, --fx-gap, --fx-f, --fx-top, --fx-tabs, --fx-help`; en `:24` redefine las `--eb-*` para el tema estadio; claro en `:26-29`.
- `css/etapa-b.css:2-3`: `--eb-bg, --eb-s1, --eb-s2, --eb-line, --eb-tx, --eb-tx2, --eb-acc, --eb-ok, --eb-bad, --eb-r` (+ claro).
- Uso: `var(--eb-*)` 683 veces (etapa-b 274, federación 178, etapa-c 103, etapa-d 92, inicio 36); `var(--fx-*)` 402 veces (fifa.css 229, fifa-carrera.css 173).

### 4.3 Cómo pasar de verde a gris carbón

1. **Variables** (`css/fifa.css:14-29`): `--fx-g2`/fondo → `#050807`; `--fx-pan` → `rgba(14,19,17,.80)`; panel interior (`--fx-pan2`, `--eb-s2`) → `rgba(28,36,33,.78)`; `--fx-line`/`--eb-line` → `rgba(245,245,240,.10)`; acento `#F2C230` con texto `#141414` (ya es así). Con esto cambian 1085 usos sin tocar una pantalla.
2. **`tema.js:68-70`**: matiz y saturación del gris de la guía. Panel `rgba(14,19,17)` ≈ hsl(156, 15%, 6,5%); interior `rgba(28,36,33)` ≈ hsl(158, 12,5%, 12,5%); bordes → `rgba(245,245,240,.10)` fijo en vez de un verde derivado. La opacidad de paneles opacos pasa de `.86` a `.80`. Esto arrastra a todo el CSS viejo (`mc12-diseno.css`, `#mc6-ui`, `torneos.css`, `torneo-zona.css`, `cuenta.css`, `inicio.css`, `etapa-a.css`, `ligas.css`).
3. **`tema.js:201`**: `theme-color` → `#050807` (y el claro que se elija).
4. **Verdes escritos a mano** (conteo con grep): `css/fifa.css` ≈ 50 (`rgba(6,18,14,…)` ×13, `rgba(10,31,24,…)` ×10, `rgba(14,59,46,…)` ×5, `rgba(20,74,58,…)` ×2, `#0A1F18` ×4, `#0E3B2E` ×2, `#10261f` ×2, `#13503e` ×1, más los claros `rgba(230,238,233,…)`, `rgba(232,240,235,…)`, `#e8f0eb`, `#cfe0d6`); `css/fifa-carrera.css` 13; `css/marca.css` 1 (`#0E3B2E`). `etapa-b/c/d.css`, `federacion.css` e `inicio.css` no tienen ninguno de esos valores: dependen solo de las variables.
5. **Esquinas**: `esquinas()` (`tema.js:142-150`) deja igual los radios en `%` y los cuadrados con `width`=`height` declarados y radio de la mitad o más; todo otro radio >4 px (en px, em o rem) pasa a 3 px. La maqueta tiene tres que caerían: `.dot` 8 px (`maqueta.css:24`; usa `min-width`, no `width`, así que no cuenta como círculo), `.tg` 12 px (`:249`), `.mod` 10px 10px 0 0 (`:410`). Lo limpio es **agregar el prefijo nuevo a la excepción de `tema.js:151`**; la alternativa es escribir esos radios en `%`.
6. **Tipografía**: `tipografia()` no toca hojas fijas, así que los pesos 800 de la maqueta sobreviven si el CSS nuevo es fijo. En el CSS viejo (no fijo) todo 800/900 sigue bajando a 700.

### 4.4 Modo claro

Existe: `html.mc-claro` (`js/cuenta/cuenta.js:265`), con variables propias (`css/fifa.css:26-29`, `css/etapa-b.css:3`) y reglas sueltas (`css/fifa.css:141-142`). Lo exigen pruebas de comportamiento:

- `tests/etapa-b.mjs:111-117`: oscuro = luminancia de `body` <.15 y texto >.7; claro = `body` >.85, tarjeta `#fxHub .fx-panel.mail` >.9 y texto <.35;
- `tests/cuenta.mjs:232-246`: modo claro y `zoom` de `body` >1 con texto grande;
- `tests/logo.mjs:162`: color exacto del fondo en oscuro y en claro (afirmación de diseño, se actualiza);
- recorren sus pantallas en oscuro y en claro, a 390×844 y 1280×800: `tests/etapa-c.mjs:209`, `tests/etapa-d.mjs:310`, `tests/ascensos.mjs:130`; federación además en 430, 1440 y 1920 px (`tests/federacion.mjs:408`).

La guía «Estadio de noche» no define modo claro. Mínimo para no romper nada: mantener el bloque `html.mc-claro` con fondo claro liso (sin foto o con la foto muy velada), paneles casi blancos y texto oscuro, en las mismas variables. Ver Dudas.

---

## 5. Carga

### 5.1 Presupuesto

`.github/workflows/pruebas.yml:63`: `node tests/carga-movil.mjs http://localhost:8080/index.html 9000 5350` → visible en menos de 9000 ms y menos de 5350 KB al abrir. La prueba emula iPhone 13 con CPU ×4 y suma los bytes de todas las respuestas de la página (`tests/carga-movil.mjs:14`, `p.on('response')`) hasta `load` + visible + 800 ms (`:18`). El servidor local no comprime: cuentan los bytes crudos.

Medido hoy (copia de la prueba corrida fuera del repo, `armazon-carga/salida.txt`):

- **`kbAlAbrir: 5343`** → quedan **7 KB**. `msHastaVisible: 4533`. 109 archivos.
- Reparto: datos 2774 KB (`data/mundo.js` 2507), JS 1792, CSS 408 (`css/mc12-diseno.css` 201), fuentes 161, imágenes 137.

Lo que el rediseño necesita al abrir en vertical: fotos `-m` del inicio ≈204 KB, fondo vertical 10,5 KB, `movimiento.css` ≈5 KB, el CSS del armazón, y el peso 800 de la fuente si hoy no baja.

De dónde sale lugar:

| Medida | Ahorro | Estado |
|---|---|---|
| Reemplazar `css/fifa.css` en vez de sumar | 30,8 KB | seguro |
| Borrar `assets/fifa/estadio.svg` | 3,7 KB | seguro |
| `html.mc-cargando body>*{display:none!important}` en `#mc-arranque` | **≈116 KB** (5343 → 5227): dejan de bajar las fuentes 800/900/800i/900i y 7 `assets/ligas/top-*.webp` que pide el DOM viejo oculto antes de que actúe el tema | probado en vivo en un solo camino (inicio, 0 errores JS); **no validado contra toda la suite** |
| Diferir `css/torneo-zona.css` (38,3), `css/cuenta.css` (26,1), `css/torneos.css` (20,1), `css/etapa-d.css` (17,0), `css/etapa-a.css` (15,2), `css/etapa-c.css` (11,3) | hasta 128 KB | cada uno necesita ver quién lo usa al arrancar; no verificado |
| Cargar las fotos de mosaicos después de la ventana de medición | — | choca con «las fotos se precargan apenas abre la app» (`diseno/MOVIMIENTO.md:116`) |

Aun con las dos primeras filas, las fotos del inicio vertical no entran. Hace falta decidir (Dudas).

El logo de la pantalla de carga (`assets/marca/logo-apilado-sobre-oscuro.svg`, 29,9 KB) no se puede sacar: `tests/logo.mjs:131` lo exige en `html::after`.

### 5.2 Orden en `index.html`

`css/fuentes.css` (`:70`) → estilo en línea `#mc6-ui` → `css/mc12-diseno.css` (`:197`, y otra vez en `:355`) → `#mc-sin-fotos` fijo (`:198`) → scripts (`:281-370`) → `css/marca.css` fijo (`:357`) → cargador diferido de ligas (`:371-375`, con `css/ligas.css?v=13.0.0` y `js/online/ligas.js?v=13.0.0` escritos a mano) → `css/inicio.css` (`:376`), `css/torneos.css` (`:377`), `css/torneo-zona.css` (`:378`), `css/cuenta.css` (`:379`), `js/inicio/inicio.js` (`:380`) → `css/etapa-a.css` (`:382`) + js → `css/etapa-b.css` fijo (`:384`) + js → **`js/etapa-b/tema.js` (`:386`)** → `css/etapa-c.css` fijo (`:387`) + js → `css/etapa-d.css` fijo (`:391`) + js → **`css/fifa.css` fijo (`:397`)** → `js/fifa/fifa.js` (`:398`) → `js/fifa/pantallas.js` (`:399`).

El CSS nuevo va **en el lugar de `css/fifa.css`** (último, después de todo lo viejo y de `tema.js`), con `data-tema="fijo"`.

### 5.3 CSS diferido

`js/fifa/fifa.js:209-214` `cssCarrera()`: al salir del inicio agrega `<link id="mc-fifa-carrera" data-tema="fijo" href="css/fifa-carrera.css?…">` y **toma la versión del `<link>` cuyo `href` contiene `css/fifa.css`** (`:211`). Si se renombra `css/fifa.css`, hay que cambiar ese selector. `js/inicio/inicio.js:37-41` hace lo mismo para federación (deriva `?v` del `src` de `inicio.js`).

Como `tema.js` observa las hojas nuevas (`:205-214`), una hoja diferida sin `data-tema="fijo"` se reescribe al llegar.

### 5.4 Versión

- `?v=13.0.0`: 95 veces en `index.html`, escrito a mano en cada `<link>`/`<script>`.
- `APP_VERSION='13.0.0'` en `js/core/05-mc9-datos.js:12`. **Cambiarla dispara la copia «Antes de actualizar…»** (`:110`): es comportamiento, no tocar sin pedirlo.
- `VERSION='mc-13.0.0'` en `sw.js:7`; al activarse borra las cachés `mc-*` distintas (`sw.js:125-127`). `tests/actualizacion-sw.mjs:23` la busca con la regex `const VERSION='[^']*'`: respetar ese formato.
- Ninguna prueba afirma el texto de la versión (grep).

### 5.5 `sw.js`

`CORE` (`sw.js:8-121`) incluye `css/fifa.css`, `css/fifa-carrera.css`, `js/fifa/fifa.js`, `js/fifa/pantallas.js`, `assets/fifa/estadio.svg` (`:120`), `assets/estadio/tribuna.jpg` y los logos. La instalación tolera faltantes (`c.add(u).catch(()=>null)`, `:123`). Imágenes: primero la caché, se guardan al pedirlas (`:132-135`). Código: primero la red (`:137-139`).

Hay que actualizar la lista: sacar `estadio.svg`, poner los CSS/JS nuevos y los 4 fondos suaves/previa (≈60 KB) para que la app instalada abra sin conexión con fondo. Las descargas del service worker no deberían contar en `carga-movil.mjs` porque escucha `page.on('response')` (no verificado en vivo).

---

## 6. Celular acostado (ancho >600 y alto <620)

### 6.1 Qué hace la maqueta

`diseno/movimiento.js:40-46` `encajar()`: `z = innerHeight/680`; a `.app` le pone `width = innerWidth/z`, `height:680px`, `transform:scale(z)`, origen 0 0; clase `html.acostado`; `maqueta.css:509`: sin barra de ayuda y `padding:0 84px`.

En la maqueta funciona porque **todo** vive dentro de `.app`. En el juego no: los modales, paneles, avisos y barras son hijos de `body` con `position:fixed`.

### 6.2 Qué probé (en vivo, 844×390, z = 390/680 = 0,5735)

| Variante | Resultado |
|---|---|
| Hoy, sin escalar (`armazon-central-acostado.png`) | composición horizontal a tamaño real: header 56 + pestañas 46 + ayuda 40 = 142 px de 390 ocupados por barras |
| **`zoom:z` en `body>header`, `nav.nav` y `main`** (`armazon-zoom-shell.json`) | header 844×32, pestañas 844×26, la Central entra (alto del documento 454 px), el modal y el menú del club quedan a tamaño real y bien ubicados |
| `zoom:z` en `body` (`armazon-zoom-body.json`) | el modal se achica a 310×87 y un elemento fijo de `100vw×100vh` mide 484×224: **rompería el 2D a pantalla completa** (`.m2d-wrap{width:100dvw;height:100dvh}`, `js/partido2d/vista2d.js:768`) y `tests/v3pantalla.mjs:46-51`, que a 844×390 exige que el visor ocupe exactamente toda la pantalla |
| `transform:scale` en `body` | no lo medí: un `transform` en el ancestro convierte todo `position:fixed` descendiente en relativo a ese ancestro; rompe todas las capas de §7 |

En la prueba de `zoom` por piezas, `main` quedó con su `max-width:1240px` (711 px reales, centrado): mi `max-width:none!important` no tomó efecto y no investigué por qué. Para ocupar todo el ancho como la maqueta hay que resolver esa regla (`css/fifa.css:111` lleva `!important`).

### 6.3 Propuesta

- Un helper (el `encajar()` de la maqueta adaptado) que en `resize` pone `html.en-acostado` y `--en-z: innerHeight/680` cuando `innerWidth>600 && innerHeight<620`.
- CSS: `html.en-acostado body>header, html.en-acostado nav.nav, html.en-acostado main{zoom:var(--en-z)}`, `#fxHelp{display:none}`.
- **No escalar** con `body.mc-en-partido`, `body.match-mode` ni `body.m2d-full` (el partido tiene su propia composición y prueba).
- Las capas de pantalla completa (`#mcTor`, `#mcCta`, `#mcLig`, `#mcOn`, `.ebPan`, `#mcFed`) quedan a tamaño real y deslizan; se suman al escalado una por una cuando su grupo lo pruebe. Las que se dimensionan con `inset:0` deberían aceptar `zoom` como el header (el header fijo con `left:0;right:0` conservó los 844 px); las que usan `100vw/100vh` no. No verificado panel por panel.

### 6.4 Qué puede romperse

- **Unidades `vh`/`vw` dentro de lo escalado**: no se corrigen con `zoom`. Hoy: `#miH{min-height:100vh}` y filas de mosaicos calculadas con `100vh` (`css/fifa.css:146`, `:163`). Dentro de `main` escalado, `100vh` da 390 px × z. La hoja `#sheet` también usa `vh`/`dvh` (`index.html:20`, `:325`), pero queda fuera de lo escalado.
- **El tamaño de letra de la cuenta** ya usa `zoom` en `body` (`css/cuenta.css:182`; lo afirma `tests/cuenta.mjs:232-246`): se multiplica con el del armazón.
- **Menús que se ubican con `getBoundingClientRect()`**: `#ebClubMenu` (`js/etapa-b/etapa-b.js:121-135`) quedó bien en la prueba porque el menú es hijo de `body` (sin escala) y el rectángulo del ancla ya viene en píxeles reales. Cualquier menú que se inserte **dentro** de `main` y use coordenadas reales quedaría corrido.
- **La hoja del jugador** `#m12Q.fx-sq .pnq.sel` es `position:fixed` dentro de `main` (`css/fifa-carrera.css:197`): con `zoom` en `main` se escala con él. No verificado.
- **Corte vertical**: el viejo es 760/900 px (`css/fifa.css:223`, `pantallas.js:22`), el de la guía 600. A 844×390 hoy ya rige la composición horizontal. Entre 601 y 760 px de ancho (y hasta 900 en retrato) hoy sale la vertical y con la guía saldría la horizontal: unificar en 600 en `vert()` y en el CSS a la vez. Ninguna prueba abre el juego en ese rango (los `820×870` de `rediseno.mjs:275`, `cuenta.mjs:292`, `zona-torneo.mjs:260` y `860×900` de `ligas.mjs:425` son páginas de comparación armadas con `setContent`).

---

## 7. Capas flotantes

### 7.1 Ventana base

`js/core/01-base-v4.js:212`:

```js
function openModal(html){$('sheet').innerHTML=html;$('modal').classList.add('open')}
function closeModal(){$('modal').classList.remove('open')}
```

Nadie las envuelve (grep). `#modal` es `position:fixed`, z 60, con `backdrop-filter:blur(7px)` (`css/mc12-diseno.css:203`) y entrada `m12pop .22s` (`:204`). Con el 2D a pantalla completa sube a z 2100 (`js/partido2d/vista2d.js:772`).

Avisos: `xToast` (`js/core/04-mc6-ui-js.js:7`) crea `div.x-toast` en `body` y lo saca a los 1900 ms; z 99; entrada `m12toast .25s` (`css/mc12-diseno.css:207`). `css/fifa.css:258-264` los manda abajo.

### 7.2 Tabla de capas (z-index medido en vivo salvo indicación)

| Capa | z | Origen |
|---|---|---|
| `#fxHelp` | 38 | `css/fifa.css:135` |
| `nav.nav` | 39 | `css/fifa.css:114` |
| `body>header` | 40 | `css/fifa.css:95` |
| `#modal`, `#eaMatchBar`, hoja `#m12Q.fx-sq .pnq.sel` | 60 | `mc12-diseno.css:203`, `etapa-a.css:8`, `fifa-carrera.css:197` |
| `#eaPanel` | 70 | etapa-a |
| `#eaSorteo` | 80 | etapa-a |
| `.ea-video` | 90 | etapa-a |
| `.x-toast` | 99 | mc12 |
| `.m2d-wrap` (2D completo) | 2000 | `vista2d.js:768` |
| `#modal` con `m2d-full` | 2100 | `vista2d.js:772` |
| `#mcTor` | 9000 | `css/torneos.css:3` |
| `#mcCta`, `#mcLig` | 9100 | `css/cuenta.css:5`, `css/ligas.css:5` (`#mcLig` no se abrió en mi sondeo: valor leído del CSS) |
| `.ebPan` (`#ebTit`, `#ebTemp`, **`#mcFed`**: `federacion.js:212` lo crea con clase `ebPan fdPan`) | 2147481000 | `css/etapa-b.css:9` |
| `#ebClubMenu`, `.ecHoja`, `.fdAviso` | 2147481500 | etapa-b/c, federación |
| `#miPanel`, `.ecAviso` | 2147482000 | inicio, etapa-c |
| `.ndHoja` | 2147482500 | etapa-d |
| `#mcOn`, `#mcPartBarra`, `.ctoast` | 2147483000 (`.ctoast` 2147483300 con `body.fx`) | `online.js:299`, `partido-aparte.js:98` |
| `.mdCel` / `.mdFlash` / `.mdVideo` | 2147483100 / 3150 / 3200 | etapa-d |
| `.ndAviso`, `.mcLogroToast` | 2147483300 / 3500 | etapa-d |
| `#mcNubeConf` | 2147483600 | cuenta |
| pantalla de carga `html::after` | 2147483647 | `index.html:2` |

Lectura: no hay una escala ordenada; cada etapa se puso por encima de la anterior. **No reordenar**: el armazón nuevo usa los mismos valores de hoy (38/39/40) y las capas nuevas (hoja del celular, menús) reutilizan los nodos existentes. Todos los paneles de pantalla completa tapan `#fxHelp` y la barra inferior: en vertical cada panel necesita su propio «volver» (ya lo tienen; `FX.volver()` cierra `.ebPan, #mcCta, #mcTor, #mcOn, #miPanel`, `fifa.js:129`).

### 7.3 Ventana en compu / hoja en celular

La guía pide: en compu, ventana centrada que entra desde `scale(.96)` en 240 ms; en celular, hoja que sube en 480 ms con `--ease-drawer`, arrastrable. Se hace sobre `#modal>#sheet` solo con CSS + un helper de arrastre que al soltar llama a `closeModal()`. No se cambia `openModal` (lo usa todo el juego). El `backdrop-filter` del modal (`mc12-diseno.css:203`) se reemplaza por un velo liso.

### 7.4 Movimiento que ya existe en el armazón (para no pisarlo ni duplicarlo)

`css/mc12-diseno.css:204` `m12pop .22s` (modal), `:207` `m12toast .25s`; `css/fifa.css:53` transición de mosaicos, `:264` fundido de avisos; `css/fifa-carrera.css:197` hoja `transition:transform .25s ease`; `css/etapa-d.css:91` aviso `.ndAviso`, `:170` `mdFade .2s`, `:183` `mdLogro .35s`. `html.md-sinanim` apaga las celebraciones (`celebraciones.js:25`). La herramienta de captura corre con movimiento reducido y `MC_MOV_OFF=1`: el CSS nuevo tiene que respetar ambas cosas.

---

## 8. Meta, color del navegador, pantalla de carga, manifest

| Cosa | Hoy | La guía pide | Qué hacer |
|---|---|---|---|
| `meta viewport` | `width=device-width,initial-scale=1,viewport-fit=cover` (`index.html:2`) | `viewport-fit=cover` + zonas seguras | ya está; falta usar `env(safe-area-inset-bottom)` en la barra inferior nueva (el header y `#fxHelp` ya lo usan, `css/fifa.css:95`, `:135`) |
| `meta theme-color` | `#08111e` en el HTML (`index.html:2`); `tema.js:201` lo cambia a `#0A1F18`/`#e8f0eb` | base `#050807` | cambiar en los dos lugares |
| `apple-mobile-web-app-status-bar-style` | `black-translucent` (`index.html:2`) | — | dejar |
| Pantalla de carga | `<style id="mc-arranque">`: `html.mc-cargando{background:#08111e}`, `body{visibility:hidden}`, `html::after` con `logo-apilado-sobre-oscuro.svg` sobre un radial azul `#13284a→#08111e`; se quita sola a los 10 s como resguardo (`index.html:2`) | foto `partido-rapido` (horizontal) / `partido-rapido-v` (vertical) con el logo | cambiar el fondo del `::after` conservando el logo (**`tests/logo.mjs:131` exige `logo-apilado-sobre-oscuro.svg` en `html::after`** y `tests/regresion.mjs:146-158` exige que `mc-cargando` siga puesta mientras carga `mc12-diseno.js`). Peso: `partido-rapido-v-m.webp` 29,9 KB / `partido-rapido-m.webp` 32,0 KB entran al presupuesto de arranque |
| `manifest.webmanifest` | `background_color` y `theme_color` `#08111e`, `display:standalone`, `orientation:any` | base `#050807` | cambiar los dos colores; `orientation:any` está bien (hay composición acostada) |
| Base de celular | `-webkit-tap-highlight-color` solo en `css/torneos.css:4`, `css/ligas.css:7`, `css/inicio.css:11`; `touch-action:manipulation` solo en `index.html:16`; `100dvh` solo en `index.html:325`; `overscroll-behavior` en ningún CSS; **ningún listener de `touchstart`** en `js/` ni en `index.html` | todo eso (`diseno/MOVIMIENTO.md:107-117`) | va entero en `css/movimiento.css` + una línea en el helper |

`overscroll-behavior:none` en `html`: el documento es el que desliza, así que esto apaga el «tirar para recargar» del navegador. Es lo que pide la guía; avisar por si no se quiere en la versión web.

---

## 9. Pruebas: cuáles mandan y cuáles se actualizan

**De comportamiento (no se tocan) con selectores del armazón:**

| Prueba | Qué necesita vivo |
|---|---|
| `tests/etapa-a.mjs:171-182` | `.nav`, `.nav button[data-go]`; `.nav` con `display:none` durante el partido y visible después (390×844) |
| `tests/etapa-b.mjs:186-192` | click en `header .x-club` → `#ebClubMenu` |
| `tests/etapa-b.mjs:38-63` (y etapa-c, etapa-d) | sin desborde horizontal, ≤1 fila de pestañas, ≤2 dorados, sin rayas, dentro de `.page.active` o del panel |
| `tests/etapa-b.mjs:111-117` | modo claro/oscuro; `#fxHub .fx-panel.mail` |
| `tests/rediseno.mjs` (partes A-C) | `page.click('#miH .fx-tabs button >> nth=i')`; `nav.nav [data-go=k]` (dashboard, m12cal, squad, market, m12comp) con aviso sin carrera; `#miH .st .gm/.nt/.esc`, `.usr`, `.cfg`, `.logo`, `.hero`, `.md.*`, `.bts .b1/.b2`, `.grid>.fx-tile`, `.rap`, `.prx`, `.tit`, `.cont`, `.lc`, `.lh a`, `.opc button` |
| `tests/cuenta.mjs`, `cuenta-real.mjs`, `online-real.mjs`, `online-sin-cuenta.mjs` | `#miH .usr`, `#miH .cfg`; `zoom` de `body` con texto grande |
| `tests/escritorio.mjs` | `#miH`, `#miH .w`, `.txt h1`, `.md`, `.bts button`, `.grid>.fx-tile`, `.hero .arte`/`.hero img` |
| `tests/federacion.mjs`, `ligas.mjs` | `#miH .md.federacion`, `#miH .bts .b1/.b2`, `#miH h1` |
| `tests/logo.mjs:131`, `:146` | logo apilado en la pantalla de carga; logo en `body>header` a ≥1024 px |
| `tests/regresion.mjs:146-158` | `mc-cargando` durante la carga |
| `tests/v3pantalla.mjs` | 2D a pantalla completa exacto, vertical girado y 844×390 |
| `tests/actualizacion-sw.mjs:23` | formato de `VERSION` en `sw.js` |
| `tests/carga-movil.mjs` + `pruebas.yml:63` | 9000 ms / 5350 KB |

**De diseño (se actualizan con el rediseño):** `tests/fifa.mjs` entero (entre otras cosas exige `estadio.svg` en `body::before`, `:51`; los textos de `#fxHelp`; `nav.nav [data-fx]` y `.fx-on` amarillo; 6 `#miH .fx-tile` con `.fx-art svg/img`); la parte D de `tests/rediseno.mjs` (capturas, rectángulo de `#fxHelp`, comparación con `tests/referencias/NN-*.jpg`, `:273-280`); `tests/logo.mjs:162` (color exacto del fondo).

Usos de `FX`/`FXP` fuera de `js/fifa/`: `js/inicio/inicio.js` (`FX.bandeja`) y `js/etapa-d/noticias.js` (`FX.avanzar`, `FX.proximo`). Los globales `window.FX` y `window.FXP` tienen que seguir existiendo.

---

## 10. PROPUESTA de armazón

### 10.1 Estructura de DOM

```
html [.mc-cargando] [.mc-claro] [.en-acostado]  style="--en-z:<n>"
└ body.fx  [data-page=<id>] [data-en-fondo=previa|victoria|derrota]
   │        + las de siempre: home-mode, match-mode, mc-en-partido, fx-sinbarra, fx-previa, fx-hoja, m2d-full
   ├ ::before / ::after           foto de fondo + viñeta (los mismos pseudo-elementos de hoy; div.x-bg sigue apagado)
   ├ header                       barra de chips (58 px / 50 px)
   │   ├ .m12-logo                logo horizontal; en vertical, símbolo
   │   ├ #homeCoins               caja (ícono por :before; sin «+»)
   │   ├ #mdGem                   gemas
   │   ├ #m12Season               temporada (oculto en vertical)
   │   ├ #fxNot > .fx-glob        campana
   │   └ .x-chip.x-club           escudo + club + país·DT (en vertical, solo el escudo)
   ├ main
   │   ├ #enSub [role=tablist]    NUEVO · sub-pestañas, antes de las .page (lo pinta FX.sub)
   │   └ section.page(.active)    sin cambios de estructura
   ├ nav.nav                      MISMO NODO · pestañas arriba (>600) / barra inferior fija de 5 (≤600)
   │   ├ i.en-ind                 NUEVO · marcador que se desliza
   │   └ [data-go=dashboard|squad|market|board|m12cal] > svg.en-i (NUEVO) ; rótulo por data-fx
   ├ #fxHelp                      Volver / Guardar / Bandeja con ícono; oculto ≤600, acostado, previa y partido
   ├ #modal > #sheet              ventana (>600) / hoja (≤600)
   └ paneles y avisos             como hoy
```

El inicio conserva `#miH` con su `.top` y su `.fx-tabs` (grupo «inicio»); la regla es la misma: `.fx-tabs` arriba en horizontal y **el mismo nodo** fijo abajo en vertical.

### 10.2 Clases y atributos de `body`/`html`

| Nombre | Quién | Para qué |
|---|---|---|
| `body.fx` | se conserva | activa la capa de diseño (no renombrar: toda la capa cuelga de ahí) |
| `body[data-page]` | ya existe (`04-mc6-ui-js.js:10`) | reglas por pantalla sin clases nuevas |
| `body[data-en-fondo]` | `despues()` | elige la foto de fondo |
| `html.en-acostado` + `--en-z` | helper `encajar()` | celular acostado |
| `home-mode`, `fx-sinbarra`, `fx-previa`, `mc-en-partido`, `match-mode`, `fx-hoja`, `m2d-full` | se conservan tal cual | ya ocultan las barras donde la maqueta tampoco las tiene (inicio, nueva carrera sin partida, previa, partido) |

No hace falta una clase para «vertical»: es una media query de 600 px, la misma en CSS y en `FXP.vert()`.

### 10.3 Qué archivo hace qué

| Archivo | Papel |
|---|---|
| `css/movimiento.css` (nuevo, `data-tema="fijo"`, al arranque) | valores `--ease-*`/`--t-*`, base de celular (tap-highlight, overscroll, touch-action, dvh), `:active`, marcador, ventana/hoja, `prefers-reduced-motion` y bandera de pruebas |
| CSS del armazón (nuevo, `data-tema="fijo"`, **en el lugar de `css/fifa.css`**, `index.html:397`) | variables de color y medidas (redefine `--fx-*` y `--eb-*` a gris carbón, y su versión `html.mc-claro`), fondo, header, pestañas/barra inferior, sub-pestañas, ayuda, ventana/hoja, avisos, y los componentes comunes portados de `diseno/maqueta.css` con prefijo (`en-` está libre: 0 apariciones en `css/` y `js/`) |
| CSS de la carrera (nuevo, diferido, en el lugar de `css/fifa-carrera.css`) | pantallas de la carrera; lo sigue cargando `FX.cssCarrera()` |
| `js/fifa/fifa.js` (se edita; conserva `window.FX`) | `tabs()` (ícono + marcador), `sub()` → `#enSub` con el mapa de §2.5, `ayuda()` sin letras, `despues()` + fondo, `encajar()`, listener vacío de `touchstart`, mapa `DE` con `training`; se van las ilustraciones `ART` |
| `js/fifa/pantallas.js` (se edita; conserva `window.FXP`) | `vert()` a 600 px; previa, hoja del jugador |
| `js/etapa-b/tema.js` | `:68-70` gris carbón, `:151` prefijo nuevo en la excepción de esquinas, `:201` color del navegador |
| `index.html` | `theme-color`, `#mc-arranque` (foto + logo, y `body>*{display:none}` si se valida), el `<link>` nuevo, `movimiento.css` |
| `manifest.webmanifest` | colores |
| `sw.js` | `VERSION` y lista `CORE` |
| Pruebas de diseño | `tests/fifa.mjs`, `tests/rediseno.mjs` parte D, `tests/logo.mjs:162`; límite de `pruebas.yml:63` si se decide |

### 10.4 Orden sugerido para la base

1. Variables + `tema.js:68-70` + fondo nuevo + sacar `backdrop-filter` → todo el juego ya se ve «de noche» sin tocar ninguna pantalla. Correr la suite entera acá.
2. Header, `nav.nav` (arriba/abajo), `#fxHelp`, `#enSub`.
3. `css/movimiento.css` + helper (touchstart, marcador, hoja).
4. Celular acostado.
5. Pantalla de carga, manifest, `sw.js`.
6. Recién entonces, las pantallas (cada grupo).

---

## 11. Opinión sobre la arquitectura tentativa

- **De acuerdo con una capa nueva de CSS con prefijo**, con dos condiciones: que **reemplace** a `css/fifa.css`/`css/fifa-carrera.css` en sus mismos lugares (por el presupuesto de arranque y porque dos capas de `!important` encimadas son inmanejables) y que sea `data-tema="fijo"` con su bloque `html.mc-claro`.
- **`diseno/maqueta.css` pesa 57,6 KB**: entero al arranque no entra. Partirlo igual que hoy: armazón + inicio al abrir, carrera diferido.
- **Antes de portar componentes, cambiar las variables**: es el paso más barato y de menor riesgo, y deja a las pantallas que todavía no se convirtieron con el color correcto mientras tanto.
- **Para el armazón, enfoque A sin dudas.** Para las pantallas, B (render nuevo sobre el DOM viejo oculto) tiene un costo que conviene tener presente: las pruebas hacen click real (`page.click`) sobre nodos viejos; un nodo con `display:none` no se puede clickear y la regla de «una fila de pestañas»/«rayas» mira lo visible. Con B, o el render nuevo reutiliza los mismos ids/clases que piden las pruebas, o delega en las mismas funciones (`MC12.*`, `go`) y deja el nodo viejo fuera de la vista pero no como destino de pruebas. Cada grupo tiene que listar sus selectores antes de elegir.
- **`tema.js` no se puede ignorar**: actúa sobre todo CSS no fijo y sobre los radios de todo CSS. Una capa nueva que no lo tenga en cuenta sale con las esquinas aplastadas y, si no es fija, con los colores reescritos.
- **Helpers comunes**: que vivan en `FX` (ya es la capa de presentación y ya está al final de la cadena de `go`). Un módulo aparte suma otro archivo al arranque y otro envoltorio.

---

## 12. Lo que no verifiqué

- La medida `body>*{display:none}` durante la carga (−116 KB): probada en un solo camino, no contra la suite.
- Quién necesita al arranque cada CSS candidato a diferirse (§5.1).
- Que las descargas del service worker no cuenten en `carga-movil.mjs`.
- `#mcLig` abierto en vivo (su z-index sale de `css/ligas.css:5`).
- Aplicar `zoom` a cada panel de pantalla completa y a la hoja `#m12Q.fx-sq .pnq.sel` en acostado.
- Por qué `main` conservó `max-width:1240px` en la prueba de `zoom`.
- Si existe una vista propia para OFICINA → Infraestructura y TEMPORADA → Resumen.
- Qué fondo lleva el final con empate.
- Qué afirma exactamente cada bucle de modo claro de etapa-c/etapa-d/federación/ascensos más allá de recorrer las pantallas (cité la línea del bucle, no cada `ok`).
