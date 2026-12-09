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

(Las secciones 5 «Herramientas» y 6 «Terminado» las completa el orquestador cuando la base está lista.)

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
