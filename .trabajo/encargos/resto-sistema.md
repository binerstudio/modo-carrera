FASE 3 · ÁREA SISTEMA — lo particular (el método está en encargos/resto.md; leelo primero)

Área nueva: `js/fifa/sistema.js` + `css/en/sistema.css` (perezosos, ya creados vacíos y registrados en la base: `FX.js()` trae el JS con los de la
carrera y `FX.css('sistema')` la hoja; la hoja ya se pide sola al salir del inicio).
PANTALLAS
1. Cargar partida (`go('saves')`, `<section id="saves">` en index.html; lo dibuja el código heredado) · arnés `resto-cargar-partida` · cabecera `modo-carrera`.
   Va sin pestañas (es `fx-sinbarra`, con la barra de arriba del inicio `#enTopI`): decime en el informe y le pongo `sinBarras` al inventario.
   Con los componentes: cabecera, lista de partidas (panel por partida con sus datos reales y botones Continuar / Eliminar / renombrar), «Nueva carrera»,
   copias de seguridad.
2. Ajustes de la partida (`go('more')`, `<section id="more" class="page settings-v6">`; con carrera es la sub-pestaña AJUSTES de OFICINA; sin carrera se
   llega por Personalizar → Más opciones) · arnés `resto-ajustes-carrera`. Filas de opciones de la guía (como las de la objetivo `federacion`:
   rótulo + ayuda a la izquierda, control a la derecha: conmutador, −/+, segmentado, selector), sin paneles verdosos ni selectores redondeados.
3. Copia de seguridad (`go('backup')`) y Editor de jugadores (`go('players')`).
4. Personalizar (`MCInicio.tab('personalizar')`, js/inicio/inicio.js; ya usa la lista de la guía) · arnés `resto-personalizar`: revisá que cada fila
   lleve a una pantalla ya portada y que la cabecera sea `vestuario`.
5. Pack de imágenes (`MCPack`, js/etapa-d/pack.js, capa `#mdPack` `.ebPan`) → patrón `en-capa` + `FX.cabCapa('vestuario', …)` (BRIEF §8).
6. Tienda de gemas (`MCGemas.abrir('tienda')`, js/etapa-d/gemas.js, capa `#mdGemas`: Tienda / Gratis / Usos / Historial) · arnés `resto-tienda-gemas`
   (hoy translúcida encima de la central) → `en-capa`, cabecera `gemas`.
7. Inicio sin partida (`resto-inicio-sin-partida`): solo verificar que sigue bien.
ARCHIVOS TUYOS: js/fifa/sistema.js, css/en/sistema.css; js/etapa-d/pack.js y js/etapa-d/gemas.js (solo dibujo; se cargan al abrir: no pueden engordar);
las `<section>` de saves / more / backup / players de index.html SOLO si hace falta sumar una raíz `en-r` (mejor crearla desde sistema.js); y SOLO PARA
BORRAR reglas muertas: css/etapa-d.css (pack, gemas), tramos de esas páginas en css/mc12-diseno.css. De js/inicio/inicio.js no toques nada (pedidos en tus notas).
PRUEBAS QUE PASAN POR ACÁ: tests/etapa-d.mjs (pack, gemas), tests/rediseno.mjs (parte A: barra de abajo, cargar / nueva), tests/online-sin-cuenta.mjs,
tests/etapa-b.mjs (inicio limpio; ~4 min). Las de guardado (`regresion`, `actualizacion`) no se corren acá: no cambies ids ni funciones de guardado.
