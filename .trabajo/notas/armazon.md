# Armazón — bitácora (2.ª corrida; la 1.ª no dejó nada en mis archivos)

## Estado
- [x] 1 barra de arriba (carrera e inicio) — escrita y mirada en 1280x720 y 390x844 contra la maqueta
- [x] 2 pestañas (nav.nav y #miH .fx-tabs: mismo nodo arriba/abajo, svg.en-i una vez, MCMov.marcador con guarda)
- [x] 3 sub-pestañas #enSub (20 destinos probados con clics reales: herramientas/arm-subs.js)
- [x] 4 barra de ayuda, márgenes, avisos, --en-arriba/--en-abajo
- [x] 5 ayudantes FX documentados en la cabecera de fifa.js; ART y camiseta-como-jugador afuera
- [x] 6 reparto: central.js, plantel.js, partido.js; pantallas.js borrado (index.html y sw.js al día)
- [x] 7 acostado: mirado en 844x390 central, inicio, ventana y menú del club (cap/armazon-cmp-acostado*.png)
- [x] 8 ventana/hoja: mirada en 1280x720, 390x844 y 844x390 (cap/armazon-cmp-modal.png)
- [x] 9 comprobación (estado final): noche central/plantel/finanzas/temporada 0 fallas en los 5 tamaños; inicio solo fallas de mosaicos (agente del inicio); etapa-a OK (185 s, 0 errores JS); movimiento.mjs OK (24 pasos); carga-movil OK 5348/5350; etapa-b 1 falla y rediseno 10 fallas de diseño 13.0; logo.mjs 3 fallas (2 por el nombre oculto en el inicio vertical, 1 del color de fondo de la base).

## Decisiones
- `saves` y `newcareer` siempre sin barras (fx-sinbarra) -> botón propio `#enVolver` en vertical/acostado.
- Barras transparentes en reposo; `html.en-desliza` (scrollY>2) les pone fondo `--en-velo`.
- `#fxHelp` con fondo degradado (el contenido pasa por debajo).
- `MCMov.marcador` solo para nav.nav y #miH .fx-tabs (no #enSub).
- Asa de la hoja: `<i class="en-grab">` real, primer hijo de #sheet, la mete un observador. `animation:none` sin !important (lo pisa movimiento).
- Acostado NO escala con mc-en-partido / match-mode / m2d-full; la previa (match-mode) tampoco. El modal y #ebClubMenu quedan a tamaño real (mapa §6).
- `#ebClubMenu` con color de ventana opaco (el `--eb-s1` de la base es .8 y dejaba ver lo de atrás).
- `#miH{max-width:none}` (css/inicio.css le ponía 100vw y en acostado quedaba a media pantalla).
- Tarjetas del plantel: busto (foto del paquete o assets/ui/jugador-busto-m.webp), ya no la camiseta ni el dorsal.
- Mosaicos del inicio sin dibujo (FX.ART = {}), los rehace el agente del inicio.
- vert() = (max-width:600px) en todos lados; cambié la media query vieja 760/900 también en css/en/{central,noticias,partido,plantel}.css (5 líneas) y un comentario en js/fifa/{fichajes,oficina,temporada,nuevacarrera}.js.

- data-fx de nav.nav en MAYÚSCULAS (CENTRAL…): lo leen tests/noche/finanzas.mjs y temporada.mjs.
- Bloques viejos que sangraban 13-16 px (.m12-hero, .m12-pcard, .x-title, .m12-std, #dashboard>.between, #miH .lr): en vertical sangran --en-px (10). #fxPrev sangra --en-px en todos los tamaños.
- #fxHelp con fondo casi opaco (kb .97→.8): el documento desliza por debajo.
- Peso: saqué .fx-card (muerto, 1,4 KB) y acorté comentarios. Arranque 5348 KB de 5350 (movimiento sumó ~37 KB, el armazón ~10 KB de CSS).

- #enSub lleva data-tema="fijo": js/etapa-b/tema.js le borraba el color al subrayado en línea del marcador (.en-ind) y la sub-pestaña activa quedaba sin raya con el movimiento prendido.
- Menú del club y ventana: a tamaño real en acostado (no se escalan).

## Fallas que quedan y no son del armazón
- rediseno D (10): «mosaico elegido no se ve entero sin scroll» x8 y «la barra de ayuda tapa el final del inicio» x2 (390 y 430): miden contra #fxHelp, que en vertical ya no existe a la vista. Aserciones de diseño 13.0.
- etapa-b 1): «los mosaicos del inicio no tienen su dibujo» (.fx-art; la guía pide fotos). Diseño 13.0.
- logo.mjs: «nombre calcado NO» en celular/inicio (oscuro y claro): la maqueta en vertical deja solo el símbolo; y :162 color de fondo (base).
- noche: capas de pantalla completa (cuenta, torneos, federación, ligas online, ajustes, academia, tienda, asistente, cargar partida) tapan las barras -> pestanasArriba/barraDeAbajo/acostadoPestanas; selecciones tapa #enSub -> subPestanas.

## Pedidos a la base / arnés
- noche `subPestanas`: no contar #enSub cuando lo tapa una capa de pantalla completa (resto-selecciones).
- tests/noche/resto.mjs ficha «cargar-partida»: marcarla sinBarras (saves va sin barras).
- `.btn` no primario dentro de `.actions` del modal sale amarillo igual que el primario (regla de la base, no la toqué).

## Pendientes
- Arrastre de la hoja (cerrar tirando del asa): no lo hice; el asa .en-grab está, el gesto es del movimiento.
- Capas de pantalla completa (cuenta, torneos, federación, ligas online, ajustes, academia, tienda, asistente): tapan las barras; cada área decide (dejar libres --en-arriba/--en-abajo o ficha sinBarras).
- En acostado no probé cada página de la carrera, solo central, inicio, ventana y menú del club.
- Presupuesto de arranque: quedan 2 KB.
- logo.mjs pide el nombre calcado en el inicio del celular; la maqueta lo saca en vertical (decide el orquestador).
