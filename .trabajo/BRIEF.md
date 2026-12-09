# MODO CARRERA · rediseño «Estadio de noche» + movimiento — encargo común

Todos los agentes de este trabajo leen este archivo ANTES de empezar. Mandan, en este orden:
`diseno/GUIA.md` y `diseno/MOVIMIENTO.md` (leelos completos) → este archivo → tu encargo puntual.

`REPO` = `/home/user/modo-carrera` · `SCRATCH` = `/tmp/claude-0/s/798034065334/scratchpad` · `NOTAS` = `SCRATCH/notas`
Servidor local ya corriendo: `http://localhost:8080/index.html` (maqueta: `http://localhost:8080/diseno/index.html?s=<pantalla>&estatico`).
Si el servidor no responde: `cd REPO && (setsid nohup python3 -m http.server 8080 >/dev/null 2>&1 &)`.
Playwright ya está instalado (`import { chromium } from 'playwright'` funciona desde `REPO/tests` y desde `SCRATCH`). No instales nada.

## 1. Qué se pidió (palabras del dueño)

- Rediseño visual y movimiento sobre la 13.0. Todo el material está en `diseno/`, `assets/ui/` y `.claude/skills/`.
- Las imágenes están en `assets/ui/` en WebP. **No uses otras ni descargues fotos.**
- `diseno/index.html` es la maqueta navegable, con el movimiento puesto. `maqueta.css`, `pantallas2.js`, `movimiento.css` y `movimiento.js` tienen los valores exactos. `diseno/objetivo/` tiene las 19 pantallas objetivo en 1280×720 (`-h`) y 390×844 (`-v`, guardadas al doble).
- Las 19 pantallas tienen que **coincidir con su objetivo**: la captura, con el movimiento apagado, al lado de la objetivo en los dos tamaños; se corrige hasta que coincidan en estructura, colores, tamaños y fotos.
- Tiene que andar en tamaños reales: **390×664 y 375×550** (celular parado: nada se achica, la pantalla se desliza, las barras de abajo quedan fijas) y **844×390** (celular acostado: la composición horizontal escalada, sin barra de ayuda).
- **Los datos de las maquetas son de ejemplo.** Si un bloque muestra un dato que el juego no calcula, **no se muestra y no se inventa lógica**; se anota para el informe.
- Después, el resto de la app va a los mismos componentes.
- El movimiento de `MOVIMIENTO.md` se suma usando las skills de `.claude/skills` (emil-design-eng, animate, choreograph, mobile-native). Al final se pasa review-animations y su tabla va al informe.
- **Solo diseño y movimiento: la lógica no se toca.** Las pruebas corren con el movimiento apagado. Se actualizan las pruebas de diseño que exigen lo anterior; las de comportamiento no se tocan.
- Se entrega todo junto: comparaciones y capturas en `capturas-ci`, CI en verde y link. **No se publica en `main`.**

## 2. Reglas duras para todos

1. **No tocar lógica de juego**: nada de cambiar cálculos, datos, guardado, motores, mercado, IA ni el partido 2D. Se puede cambiar cómo se DIBUJA y llamar a funciones que ya existen. Si para mostrar un bloque hiciera falta lógica nueva → el bloque no va y se anota en `NOTAS/<tu-área>.md` bajo «Bloques que quedaron afuera» (bloque, por qué, qué buscaste y dónde: archivo:línea).
2. **No perder funciones**: todo botón o control que la pantalla tiene hoy sigue existiendo y andando (puede cambiar de lugar o de aspecto). Lo que la maqueta no muestra se ubica con los componentes de la guía.
3. **No romper las pruebas de comportamiento**. Antes de borrar, ocultar o renombrar algo del DOM heredado, buscá el selector en `tests/*.mjs` y en `SCRATCH/mapa/pruebas.md` (anexo «selectores por pantalla»). Lo que Playwright toca de verdad (`page.click`, `fill`, `waitForSelector`) tiene que seguir **visible y clickeable**; lo que se lee con `querySelector` desde `evaluate` alcanza con que exista. `#country`, `#clubChoice`, `#manager`, `#difficulty`, `fillClubs`, `createCareer`, `go`, `openMatch`, `finishMatch`, `mcSimEnd`, `MC12.*`, `window.FX`, `window.FXP`, `nav.nav [data-go]` son intocables.
4. **Imágenes**: solo `assets/ui/*.webp` (más escudos, logos, banderas y fotos del pack que ya usa el juego). `-m` en celular y en mosaicos chicos. Nada de `filter: blur()` ni `backdrop-filter` en vivo. Nada de dibujos grandes ni camisetas lisas como imagen de jugador.
5. **Git**: NO hagas commits, NO cambies de rama, NO hagas push, NO uses `git stash` / `git checkout -- <archivo>` / `git reset` / `git clean` (hay otros agentes trabajando en el mismo árbol al mismo tiempo; destruirías su trabajo). El orquestador hace los commits. `git diff`, `git log`, `git show` y `git status` sí.
6. **Archivos**: tocá solo los archivos de tu encargo. Si necesitás un cambio en un archivo de la base o de otro agente, anotalo en `NOTAS/<tu-área>.md` bajo «Pedidos a la base» y resolvelo mientras tanto dentro de tus archivos.
7. **Sin dependencias nuevas**: ni librerías ni build. JS y CSS a mano, como el resto del repo.
8. **Castellano rioplatense** en textos de interfaz, comentarios y notas, como el resto del repo. Sin letras de joystick.
9. No dejes procesos colgados ni archivos temporales dentro del repo. Capturas de trabajo → `SCRATCH/cap/` (prefijo: tu área). Las pruebas escriben en `tests/out/` (ignorado por git).
10. **Presupuesto de arranque: quedan 7 KB** (`tests/carga-movil.mjs`: 5350 KB al abrir en el celular; hoy 5343). Nada nuevo se carga al abrir si no es del inicio. El CSS y las fotos de cada área se cargan al entrar al área (ver §4).
11. **`js/etapa-b/tema.js` reescribe colores y radios** de toda hoja que no lleve `data-tema="fijo"` y aplana a 3 px los radios > 4 px salvo en selectores con prefijos exceptuados (`fx-`, `en-`, …). Todo CSS nuevo va en hojas `data-tema="fijo"` y con clases `en-`. Los estilos en línea con color (color de club) van dentro de un nodo con `data-tema="fijo"`.
12. **Modo claro (`html.mc-claro`) existe y tiene pruebas de comportamiento**: la guía no lo define; se mantiene funcionando con la variante clara de las variables (fondo claro, paneles casi blancos, texto oscuro). No hace falta que el claro coincida con ningún objetivo, pero no puede quedar roto ni ilegible.
13. **Auditorías «etapa B»** (en `tests/etapa-b.mjs`, `etapa-c.mjs`, `etapa-d.mjs`, `federacion.mjs`; ver `SCRATCH/mapa/pruebas.md` §2.5): dentro de `.page.active` o de un panel, como mucho UNA fila con `role="tablist"`; nada que se salga del ancho; ninguna «raya» (elemento de ≤4 px de alto y ≥24 px de ancho con fondo amarillo, ni borde amarillo en algo que no sea `button, a, input, select, [role=tab]`); como mucho 2 dorados que no sean exactamente `#F2C230`. Dibujá las barras y bordes amarillos de la guía con `box-shadow: inset`, `outline` o pseudo-elementos (la auditoría no los ve), o con 5 px o más de alto. Solo si la guía pide algo imposible de dibujar así se toca la regla de la prueba (anotalo).

## 3. Decisiones ya tomadas (no las reabras)

- **Prefijo `en-`** (Estadio de Noche) para toda clase nueva y `--en-*` para variables. `body.fx`, `window.FX`, `window.FXP`, `#fxHub`, `#fxPrev`, `#fxHelp`, `#fxNot` se conservan (los usan pruebas y otros módulos).
- **Corte vertical: 600 px** (`@media (max-width:600px)`), el de la maqueta, igual en CSS y en `FX.vert()`. Celular acostado: ancho > 600 y alto < 620 → `html.en-acostado` y `--en-z` (= alto/680); la composición horizontal se escala con `zoom` sobre `body>header`, `nav.nav` y `main` (no sobre `body`, no con `transform`). No se escala con `body.mc-en-partido`, `match-mode` ni `m2d-full`.
- **El documento es el que desliza** (no hay un `.app` con desplazamiento interno). Barras fijas: `body>header` arriba; `nav.nav` arriba en horizontal y **el mismo nodo** fijo abajo con ícono en vertical; `#fxHelp` abajo solo en horizontal. En el inicio, lo mismo con `#miH .top` y `#miH .fx-tabs`.
- **Sub-pestañas**: fila `#enSub` fuera de `.page` (primer hijo de `main`), pintada por `FX.sub()`; solo se muestran destinos que existen.
- **Movimiento apagado en las pruebas**: `window.MC_MOV_OFF` (explícito manda; si nadie lo define y `navigator.webdriver` es `true`, vale 1). Si está prendido, `html` lleva la clase `mc-mov` y todo el CSS de movimiento cuelga de `html.mc-mov`. El JS pregunta `MCMov.on()`. Con el movimiento apagado se aplica el estado final en el mismo instante, sin temporizadores y sin vista clonada.
- **Sin partida** el inicio conserva «Cargar partida» además de «Nueva partida» (lo exige una prueba de comportamiento). En el celular la barra superior conserva el engranaje y el escudo (las pruebas los tocan).
- **«+» amarillo del chip de caja**: no tiene acción en el juego → no se muestra.
- **Final con empate**: fondo general (lo dice la guía).
- **Versión**: no se cambia `APP_VERSION` ni los `?v=13.0.0` (cambiarla dispara una copia de seguridad: es comportamiento). `sw.js`: se respeta el formato `const VERSION='…'`.

## 4. Arquitectura

### Archivos

| Archivo | Papel | Dueño |
|---|---|---|
| `css/fifa.css` (se reescribe; `data-tema="fijo"`; al arranque) | variables de color y medidas (`--en-*`, y `--fx-*`/`--eb-*` redefinidas a gris carbón, con su versión `html.mc-claro`), fondo, armazón (barra de chips, pestañas / barra inferior, sub-pestañas, ayuda, ventana / hoja, avisos), **componentes comunes** portados de `diseno/maqueta.css` con prefijo `en-`, re-tema de los componentes heredados, y la pantalla del inicio | base |
| `css/en/<área>.css` (`data-tema="fijo"`; se carga al entrar al área con `FX.css('<área>')`) | lo propio de cada área, portado de la maqueta + ajustes al DOM real | el agente del área |
| `css/movimiento.css` (`data-tema="fijo"`; al arranque) + `js/movimiento.js` (`window.MCMov`) | valores, base de celular, respuesta al toque, marcador, ventana / hoja, entradas, momentos fuertes | movimiento |
| `js/fifa/fifa.js` (`window.FX`) | núcleo de la capa: helpers (`FX.I`, `FX.foto`, `FX.cab`, `FX.kpi`, `FX.vert`, `FX.css`…), pestañas, sub-pestañas, ayuda, fondo, acostado | base |
| `js/fifa/<área>.js` | el render de cada área (datos reales + marcado de la maqueta con `en-`) | el agente del área |
| `js/inicio/inicio.js`, `js/etapa-d/noticias.js`, `js/competiciones/torneos.js`, `js/cuenta/cuenta.js`, `js/federacion/*.js` | ya dibujan su área: se edita SOLO la parte de dibujo | el agente del área |
| `tests/noche.mjs` + `tests/noche/<pantalla>.mjs` | prueba de diseño nueva: comparaciones con `diseno/objetivo`, tamaños reales, reglas de la guía | arnés / el agente del área (su ficha) |

Áreas: `inicio` (inicio, jugar) · `central` · `plantel` (plantel, tácticas) · `partido` (previa, alineaciones, menú, final) · `noticias` · `fichajes` (mercado, negociación) · `oficina` (finanzas) · `temporada` (tabla, copas) · `nuevacarrera` · `torneos` · `cuenta` · `federacion`.

### Cómo se arma una pantalla

- **Enfoque A** (re-estilar el DOM heredado con CSS y, si hace falta, decorarlo) cuando las pruebas tocan ese DOM de verdad o cuando el DOM ya tiene la estructura.
- **Enfoque B** (render nuevo con el marcado de la maqueta —clases `en-`— y datos reales, que llama a las funciones que ya existen; el DOM heredado queda vivo y oculto) cuando la estructura cambia mucho. La raíz de cada render nuevo lleva `class="en-r"` y `data-tema="fijo"`.
- Los valores salen de `diseno/maqueta.css`. Ya está portado con prefijo en `SCRATCH/ref/maqueta-portada.css` (`.x` → `.en-x`, `--y` → `--en-y`, `main` → `.en-main`, `'BSC'` → `'Barlow Semi Condensed'`); la base lo reparte entre `css/fifa.css` (común) y `css/en/<área>.css`.
- Dentro de una raíz `en-r` usá `<button type="button">` para lo que se aprieta (no `<a>` sin `href`), y cuidá que el CSS heredado por etiqueta (`button{}`, `h2{}`, `table td{}`…) no se cuele: mirá el resultado.

## 5. Herramientas

- **Captura suelta**: `node SCRATCH/herramientas/cap.mjs <salida.png> <ancho> <alto> "<pasos JS>" [--url=…] [--full] [--json] [--dpr=2] [--clip=x,y,ancho,alto] [--mov]`. Los pasos corren dentro de la página (cuerpo de función async) con `await crear(pais='Argentina', club='River Plate')`, `await jugar(n)`, `limpiar()`, `await esperar(ms)`. Leé el encabezado del archivo. Sirve también para la maqueta: `--url="http://localhost:8080/diseno/index.html?s=central&estatico"`.
- **Mirar imágenes**: con la herramienta Read. Una imagen ancha se achica al mostrarse: para comparar detalles mirá la objetivo y tu captura POR SEPARADO y usá `--clip` (o recortes con PIL) para ver zonas a tamaño real.
- **Mapas ya hechos**: `SCRATCH/mapa/armazon.md` (armazón, tema, carga, capas, acostado) y `SCRATCH/mapa/pruebas.md` (cada prueba del CI, aserciones de diseño a actualizar, selectores intocables por pantalla en el anexo).
- **Maqueta portada con prefijo**: `SCRATCH/ref/maqueta-portada.css` y `SCRATCH/ref/movimiento-portado.css` (generados con `SCRATCH/herramientas/portar.mjs`).
- **Notas**: `NOTAS/<tu-área>.md`. Llevá ahí un registro corto de avance mientras trabajás (qué hiciste, qué falta): si tu corrida se corta, quien siga empieza desde esas notas. Apartados fijos al final: «Bloques que quedaron afuera», «Pedidos a la base», «Decisiones», «Pendientes».

## 4b. Contrato del módulo de movimiento (`window.MCMov`, en `js/movimiento.js`)

Todos programan contra esto; si `window.MCMov` no existe todavía, se llama con guarda (`window.MCMov && MCMov.x(...)`).
Con el movimiento apagado (pruebas, interruptor de animaciones del usuario) cada función deja el estado final en el mismo instante y no crea temporizadores.

| Función | Qué hace |
|---|---|
| `MCMov.on()` | `true` si el movimiento está prendido |
| `MCMov.reducido()` | `true` con `prefers-reduced-motion`: quedan los fundidos, se van los desplazamientos |
| `MCMov.marcador(cont)` | crea o mueve el marcador `.en-ind` (primer hijo de `cont`) hasta el hijo activo (`.on`, `.fx-on`, `.active` o `[aria-selected=true]`); si ya estaba, se desliza 240 ms |
| `MCMov.cambio(cont, pintar, {dir})` | cambio de contenido en el lugar con fundido cruzado: clona lo viejo (sin `id` ni clases `page`/`active`), llama a `pintar()`, y lo nuevo entra desde `dir` (−1 izquierda, 1 derecha, 0 solo fundido) |
| `MCMov.entrar(raiz, {escalonado})` | entrada de sección: los bloques hijos suben 12 px con fundido, 300 ms, escalonados 0/45/80/105/125/140 ms (sin escalonado al volver) |
| `MCMov.anim(el, keyframes, opciones)` / `MCMov.sube(el, espera, dura)` | envoltorios de la Web Animations API (no hacen nada apagado; en reducido solo fundido) |
| `MCMov.hoja(el, {cerrar})` | vuelve arrastrable una hoja del celular (1:1, cierra por distancia o por gesto rápido, freno hacia arriba) |
| `MCMov.barras(raiz)` | barras y medidores (`[data-en-barra]` o los `u`/`i` de las barras de la maqueta) crecen desde la izquierda la primera vez que se ven |
| `MCMov.contar(el, desde, hasta, formato)` | número que rueda en 400 ms |
| `MCMov.paso(el, sube)` | número de un − / + que entra desde abajo o desde arriba, 140 ms |
| `MCMov.rebote(el)` | rebote corto (favorito) |
| `MCMov.momento(nombre, raiz, datos)` | momentos fuertes: `'previa'`, `'final'`, `'gol'`, `'fichaje'`, `'sorteo'`, `'campeon'`, `'logro'` |

La respuesta al toque (`:active`), el `:hover` de mosaicos, el interruptor, el aro de ¡A JUGAR! y la base de celular son CSS puro en `css/movimiento.css` sobre las clases `en-` y los nodos del armazón: las pantallas no tienen que hacer nada para tenerlos.

## 6. La base está lista: lo que tenés que saber (manda sobre lo anterior si difiere)

**Armazón (ya hecho, no lo rehagas).** Barra de chips (`body>header`), pestañas `nav.nav` (arriba en horizontal, el mismo nodo fijo abajo en vertical; la activa lleva `.fx-on`, rótulo en `data-fx`), sub-pestañas `#enSub`, ayuda `#fxHelp` (solo horizontal), acostado, ventana / hoja (`#modal > #sheet.en-hoja`). Todo vive en `css/fifa.css` (sección 5) y `js/fifa/fifa.js`: **leé la cabecera de `js/fifa/fifa.js`** (40 líneas) y `NOTAS/armazon.md`. No toques esos dos archivos: si te falta algo, «Pedidos a la base» en tus notas y resolvelo en lo tuyo.

- **Raíz de un render nuevo**: `<div class="en-r en-main en-s-<pantalla>" data-tema="fijo">`. Lo que la maqueta colgaba de `body.s-<pantalla>` cuelga de `.en-s-<pantalla>`. Una raíz `en-r` hija directa de una `.page` se ve sola aunque el CSS 12.x oculte a los hijos «ajenos»; para ocultarla usá el atributo `hidden` (no `style.display`). El DOM heredado que reemplazás queda vivo y oculto (las pruebas lo leen).
- **Medidas**: `main` ya trae el espacio de las barras (`--en-arriba` / `--en-abajo`) y el margen lateral `--en-px` (44 px; 10 en vertical; 84 en acostado), sin `max-width`. Alto útil = `calc(var(--en-alto) - var(--en-arriba) - var(--en-abajo))`. **No uses `100vh` dentro de `main`** (en acostado `main` lleva `zoom`): usá `--en-alto`. `.en-main` ya trae ese `min-height`.
- **Cortes**: vertical `@media (max-width:600px)` = `FX.vert()`. Acostado: `html.en-acostado` = `FX.acostado()` (la composición horizontal con `zoom: var(--en-z)`; la previa y el partido no se escalan solos: `html.en-acostado body.fx-previa main{zoom:var(--en-z)}` si hace falta).
- **Helpers** (`window.FX`): `FX.I(nombre)` ícono de línea · `FX.foto(nombre,{v,pos,m})` y `FX.fotoUrl` · `FX.cab(foto,titulo,sub,der,pos)` cabecera de sección · `FX.kpi(rotulo,valor,clase)` · `FX.figura(nombre,club,n,tipo)` imagen de jugador (`'busto'|'silueta'|'brazos'`) · `FX.esc` · `FX.badge(club,px)` · `FX.vert()` · `FX.acostado()` · `FX.css(área)` · `FX.fondo('previa'|'victoria'|'derrota'|nada)` · `FX.tabs()` / `FX.sub()`. `FX.ART` quedó vacío: no usarlo. `FX.camiseta` solo para mostrar camisetas, nunca como jugador.
- **Sub-pestañas**: el mapa `SUB` está en `js/fifa/fifa.js` (PLANTEL, FICHAJES, OFICINA, TEMPORADA). Las filas viejas (`#m12Q .tt/.tabs1`, `#m12T .tt`, `#mcEnt .tt`, `#m12L .tt`, `#m12K2 .tabs1`) están ocultas por CSS pero **no se borran**: de su botón `.on` se lee qué vista está abierta. Si tu área cambia de vista por un camino nuevo, llamá `FX.tabs()` después.
- **Pantallas sin barras**: `body.fx-sinbarra` (lo que se abre sin carrera salvo el inicio; siempre `newcareer` y `saves`); en vertical / acostado aparece `#enVolver`.
- **Capas de pantalla completa** (`#mcTor`, `#mcCta`, `#mcLig`, `#mcOn`, `.ebPan` / `#mcFed`): hoy tapan las barras del armazón. El área decide según su objetivo: dejar libres las barras (top / bottom con `--en-arriba` / `--en-abajo`; fuera de `main` en acostado hay que multiplicar por `--en-z`) o declarar `sinBarras` en su ficha.
- **CSS del área** (`css/en/<área>.css`): el tramo `PORTADO:INICIO … PORTADO:FIN` es la maqueta portada tal cual (no lo edites: los ajustes al DOM real van DESPUÉS de `PORTADO:FIN`). Los bloques «Venía de css/fifa-carrera.css» son el estilo 13.0 del DOM viejo: borralos cuando tu render nuevo los reemplace. El CSS del **inicio** está en `css/fifa.css` (sección del inicio): el agente del inicio edita solo esa sección.
- **Color**: siempre por variable `--en-*`. Como TEXTO de color: `--en-yx`, `--en-okx`, `--en-redx`, `--en-infox`, `--en-nar` (en modo claro se oscurecen). Los bloques con foto quedan «de noche» también en modo claro: a un bloque nuevo con foto sumale la clase `en-noche`. Amarillo fino sin que salte la auditoría: sombra interior (`.en-dia`), `outline` (`.en-card.en-on`) o pseudo-elemento (`.en-sl i u`).
- **Colores en línea desde JS** (color de club): `tema.js` los reescribe salvo dentro de `[data-tema="fijo"]`. Tu raíz `en-r` ya lo lleva.
- **Movimiento** (`window.MCMov`, contrato en §4b; ya existe): el cambio de pantalla, la respuesta al toque, el marcador de `nav.nav` / `#miH .fx-tabs` / `#enSub`, la ventana / hoja y los avisos ya andan solos. Lo que le toca a tu pantalla: (a) entrada propia → llamá `MCMov.entrar(raiz,{escalonado:true})` o `MCMov.momento(...)` dentro de tu render (sincrónico) o poné `data-en-mov="propio"` en la `.page`; si no, recibe la entrada por defecto; (b) barras fijas internas → clases `.en-dock`, `.en-fbt`, `.en-selb`, `.en-bnav` o `[data-en-fijo]`; (c) segmentados / días / filtros con marcador → `MCMov.marcador(cont)` después de pintar (ojo con `:first-child` / `nth-child` sobre ese contenedor: el marcador `.en-ind` entra como primer hijo); (d) barras y medidores → `MCMov.barras(raiz)`; números → `MCMov.contar` / `MCMov.paso`; (e) momentos fuertes: usá las clases de la maqueta que el módulo espera (`.en-fig`, `.en-mid .en-cr`, `.en-rb`, `.en-fin h1`, `.en-sco`, `.en-gls`, `.en-ftab`, `.en-f3`, `.en-stt i u`, `.en-mvp .en-dia`, `.en-fbt`, `[data-en-tilde]`, `[data-en-bolilla]`, `[data-en-trofeo]`). Todo con guarda `window.MCMov && …`. Detalle en `NOTAS/movimiento.md`. Con el movimiento apagado (así corren las pruebas y tus capturas) no pasa nada de esto.
- **Arnés**: `node tests/noche.mjs http://localhost:8080/index.html --solo=<pantalla>[,…] --tam=h,v,664,550,acostado --sin-resto` (10–30 s). Deja `tests/out/noche/<pantalla>-<tam>.jpg`, `comparar-<pantalla>-h.jpg` y `-v.jpg` (objetivo a la izquierda, juego a la derecha) y `tests/out/noche.json` (fallas, avisos, medidas). Tu ficha es `tests/noche/<pantalla>.mjs`: `{ nombre, necesita, pasos, salir, bloques, revisar }` + opcionales `sinBarras`, `fondo`, `sinReglas: { regla: 'motivo' }`; completá `bloques` (los bloques que la objetivo muestra y que tu pantalla tiene que tener, con su selector) y `revisar` (comprobaciones propias). Leé `NOTAS/arnes.md` y la cabecera de `tests/noche/_ayudas.mjs`. No edites `tests/noche.mjs` ni `_ayudas.mjs` (pedidos al arnés en tus notas).
- **Peso de arranque**: está al límite. No sumes NADA a lo que se carga al abrir el juego (salvo el inicio, que es el arranque: fotos `-m`, lo de abajo del pliegue con carga diferida). El ajuste fino y la prueba `tests/carga-movil.mjs` los resuelve el orquestador al final: no la corras ni toques su límite.
- **Pruebas de diseño viejas que hoy fallan** y que actualiza el orquestador al final (no las toques ni te preocupes): `tests/rediseno.mjs` parte D, `tests/etapa-b.mjs` «los mosaicos del inicio no tienen su dibujo», `tests/logo.mjs` (`:162` y «nombre calcado» en celular). Cualquier OTRA falla de una prueba de comportamiento que aparezca por tu trabajo es tuya.
- **Notas de la base**: `NOTAS/base-color.md`, `NOTAS/armazon.md`, `NOTAS/arnes.md`, `NOTAS/movimiento.md`.

## 7. Lo aprendido en central y plantel (ya terminadas; son la referencia de calidad)

- **Mirá cómo quedaron**: `js/fifa/central.js` + `css/en/central.css` + `tests/noche/central.mjs`, y `js/fifa/plantel.js` + `css/en/plantel.css` + `tests/noche/plantel.mjs`. Mismo patrón para tu pantalla: raíz `en-r` con el marcado de la maqueta, datos reales, botones reales, DOM heredado vivo y oculto, y una ficha del arnés que comprueba los bloques y repite los clics. Sus notas (`NOTAS/central.md`, `NOTAS/plantel.md`) muestran el nivel de detalle esperado en «Bloques que quedaron afuera».
- **La composición que describe GUIA.md para cada tamaño manda y es cerrada**: no agregues bloques que la guía no nombra para ese tamaño (en central vertical se sacó una franja de más). Un control de la 13.0 que la objetivo no muestra se conserva solo si sin él se pierde una acción a la que no se llega por otro camino, y entonces va chico y dentro de un bloque que ya existe (un enlace en una cabecera, una fila más en una lista), nunca como bloque nuevo. Anotalo en «Decisiones».
- **Datos reales, forma de la maqueta**: si el dato existe con otra forma (posición POR / DEF / MED / DEL en vez de «Extremo izquierdo»; `mcMoney()` en vez de «$6,5M»), va el dato real con la forma más cercana. Si no existe (capitán, regate, nota por partido, negociaciones abiertas), el bloque o el renglón no va y se anota con la búsqueda.
- **Jugadores**: `FX.figura` / `FX.cara` → foto del pack que cargó el usuario; si no, la foto de la guía. No uses otras fotos.
- **Fugas del CSS viejo dentro de una raíz `en-r`** (ya las pisó plantel en su hoja; hacé lo mismo si te tocan): `button:active{transform:scale(.975)}` (css/mc12-diseno.css:24: rompe un botón posicionado con `translate`), `label{letter-spacing:.4px}` (css/mc12-diseno.css:79), `body.fx .page h2{letter-spacing:.02em}` (css/fifa.css) y el `.1px` de `body`; además reglas por etiqueta (`button{}`, `table td{}`, `select{}`, `input{}`). Mirá el estilo calculado cuando una medida no coincida con la maqueta.
- **Alto**: `.en-main` ya descuenta la fila de sub-pestañas cuando `#enSub` está a la vista (`--en-subh`). No la restes de nuevo.
- **Medir en vez de mirar**: la forma más barata y exacta de comparar es una sonda de rectángulos (`getBoundingClientRect` de cada bloque) en la maqueta (`…/diseno/index.html?s=<pantalla>&estatico`) y en el juego, con `cap.mjs … --json`; hay ejemplos en `SCRATCH/herramientas/central-medir*.js`. Las imágenes, para la mirada de conjunto y los detalles.
- **Economía**: el uso está limitado y tu corrida se puede cortar. Notas al día después de cada paso. No corras el arnés completo ni pruebas de más de 5 minutos; de las de comportamiento corré solo las 2 a 4 que de verdad pasan por tu pantalla.
- El orquestador mira tus comparaciones h y v cuando terminás y te devuelve lo que vea: lo que entregues como «listo» tiene que estar listo.
