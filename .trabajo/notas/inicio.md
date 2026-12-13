# inicio (inicio + jugar) — notas de avance

Archivos: js/inicio/inicio.js (solo dibujo) · css/fifa.css (solo la sección del inicio: #miH…) · css/inicio.css · tests/noche/inicio.mjs · tests/noche/jugar.mjs
Capturas de trabajo: SCRATCH/cap/inicio-*.png · sondas: SCRATCH/herramientas/inicio-*.js

## Avance
- [x] 0. Leídos BRIEF, GUIA, MOVIMIENTO, cabecera de fifa.js, encargo, mapa/pruebas.md (anexo Inicio y §8), notas de la base (arnes, armazon) y de central.
      git status limpio al empezar: no había trabajo previo de esta área (corrida 1). La corrida 1 se cortó por contexto en medio del paso 1 (sin tocar el repo).
- [x] 1. MAPA (abajo)
- [x] 0b. (corrida 2) releídos BRIEF/GUIA/MOVIMIENTO/encargo, maqueta S.inicio/S.jugar, portado (css/fifa.css 82-354: en-g23, en-vgrid, en-hero1, en-prox, en-g22, en-sq, en-j1, en-lgs, en-lg, en-strip, en-jh, en-jcl, en-j2, en-lb2), pruebas rediseno A/D, etapa-b 1, escritorio 56-87. Peso ANTES: 5355.4 KB (peso.mjs).
- [x] 2-10 hechos en la corrida 2 (ver abajo)
- [x] 11. Cierre

## 1. MAPA

### Cómo se dibuja hoy (13.0)
- `build()` en js/inicio/inicio.js:95 (= `MC12.homeBuild`; lo llaman go('home'), MCInicio.modo/tab, MCNube.alCambiar, cerrar de cuenta y de ligas online). Escribe `#home > #miH > .w` = `.top` (logo + `.st`: gm nv nt usr cfg esc) + `.hd2 > .fx-tabs[role=tablist]` (el MISMO nodo entre dibujos, por el marcador) + cuerpo según `tab` (localStorage mc_inicio_tab) y `modo` (mc_inicio_modo).
- Cuerpo 13.0: INICIO `.grid` de 6 `.fx-tile` con dibujos SVG de FX.ART (hoy vacío); JUGAR `.grid` (carrera, torneos) + `.ligas` (`.lh` + `.lr` de 10 `.lc`) + `.tit`; ONLINE / FEDERACIÓN `.tab2`; PERSONALIZAR `.opc` (6).
- La barra de arriba y las pestañas ya las dejó la base con el estilo nuevo (css/fifa.css §5, `#miH .top`, `#miH .fx-tabs`): no se tocan.
- css/inicio.css NO es data-tema=fijo y trae el estilo 12.21 de #miH (padding de .hero, h1, .bts en grilla, #miH svg 22px…) que se cuela en cualquier render nuevo → se limpia.
- Fugas genéricas a pisar: index.html `.hero{padding;background}` `.hero:after` `.hero h1{font-size:32px;max-width:320px}` `.page h1{italic 900}`; css/mc12-diseno.css `button:active{transform}` `label{letter-spacing}` `input,select{…}`; css/fifa.css `.fx-tile{…}` (componente 13.0, va después del portado y le gana).

### Controles (todos se conservan; → función)
Barra: `.logo` → go('home') · `.gm` → MCGemas.abrir() · `.nv` (no se aprieta) · `.nt` → FX.bandeja() · `.usr` → MCInicio.cuenta() · `.cfg` → MCInicio.ajustes() · `.esc` → go('dashboard') / `.esc.vacio` → go('newcareer').
Pestañas `.fx-tabs button[data-k]` ×5 → MCInicio.tab(k).
INICIO: `.md.carrera|torneos|online|federacion` → MCInicio.modo(k) (el elegido es `.sel.hero` con `h1` y `.bts .b1` Cargar partida → MCInicio.cargar(), `.bts .b2` Nueva partida → MCInicio.nueva()); `.cont` (con carrera) → go('dashboard'); `.rap` → openMatch() / MCInicio.sinCarrera(); `.prx` → go('dashboard') / go('saves').
JUGAR: `.md.carrera`, `.md.torneos` (ídem), `.lh a` Ver todas → MCInicio.verTodas(); `.lc` ×N → MCInicio.liga(país); `.tit` → MCInicio.titulos().
ONLINE: `.md.online` + mosaico cuenta → MCInicio.cuenta(); `.tit`. FEDERACIÓN: `.md.federacion` + «Ligas del mundo» → MCInicio.verTodas().
PERSONALIZAR `.opc button` ×6: Ajustes → MCInicio.ajustes() · Pack de imágenes → MCPack.abrir() · Cuenta → MCInicio.cuenta() · Copia de seguridad → go('backup') · Editor de jugadores → go('players') · Más opciones → go('more').
Con carrera, go('saves') solo se alcanza por `.b1` del modo carrera (busqué 'saves' en js/ e index.html: index.html:207 es el inicio viejo oculto; js/mc12-diseno.js:138,487 los inicios reemplazados) → «Cargar partida» se conserva también con carrera.

### De dónde sale cada dato de la objetivo
- Modo carrera: club `career.club`; temporada `MC12.seasonTxt(c)` (js/mc12-diseno.js:31); fecha = la del chip de temporada `Math.min(round+1, tot)` con `tot = league.total || league.rounds.length` (js/mc12-diseno.js:119); posición `MC12.leagueInfo().pos` (js/mc12-diseno.js:76). Barra de avance (jugar-v) = esa fecha sobre el total.
- Próximo partido: equipos `MC12.current()` (js/mc10-liga.js:193); competición y día = el primer partido sin jugar de `MC12.calEvents()` (js/mc12-diseno.js:881, vía `FX.proximo()` js/fifa/central.js:25) si es contra el mismo rival; si no, `cur.label`. HORA: no existe (busqué «21:00|hora|kickoff|horario» en js/fifa, js/mc12-diseno.js, js/mc10-liga.js, js/etapa-d: nada; roundDate() js/mc12-diseno.js:879 solo da el día) → afuera.
- Partido rápido: racha = últimos 5 `res` de `MC12.userFixtures()` (js/mc12-diseno.js:77; ya lo usaba inicio.js:84); el número «▲ 3» no existe (habría que contarlo: cálculo nuevo) → se muestran los 5 resultados en puntos (componente «forma» de la guía). Posición: leagueInfo().pos.
- Torneo: último torneo no archivado de `MCTorneos.leer().lista` (js/competiciones/torneos.js:97) + instancia `MCFormatos.proximaFecha(estado).fase` (js/competiciones/formatos.js:220) o «Terminado» si `estado.campeon` (lo mismo que faseTxt, torneos.js:161).
- Online: no hay presencia («amigos conectados» no existe: MCNube.amigos() js/online/nube.js:228 es la lista de amistades aceptadas, asincrónica). Sí hay contadores guardados `MCDatos.online()` → {amigos, competencias} (js/cuenta/datos.js:69) y sesión `MCNube.sesion()`.
- Federación: `MCFed.lista()` si el módulo está cargado; si no, el mismo índice de localStorage `mc_fed_idx` (js/federacion/nucleo.js:16,173: {pais, season…}, la más nueva primero) → `LEAGUES[pais].nombre · season/yy` (el formato de MC12.seasonTxt).
- Mis títulos: `MCTitulos.total()`.
- Ligas: `LEAGUES` (189 países de primera + 74 divisiones `MC_DIVR.esDiv`), orden `LEAGUE_ORDER`, región `MC10.regOf()` (Europa 51, Sudamérica 12, Norteamérica 32, Asia 35, África 47, Oceanía 12), logo `MC_LOGOS_TOP[país]` (130 tienen). `fuerza` es 0 en casi todas: no sirve para ordenar. El subtítulo «Primera división» de la maqueta es un texto fijo: va el nombre real de la liga.

### Selectores que las pruebas TOCAN (click) y los que solo leen
- Clic real: `#miH .md.<k>` (rediseno A, federacion:229/261), `#miH .bts .b1` / `.b2` (rediseno A, federacion, ligas:76), `#miH .usr` `.cfg` `.logo` (rediseno, cuenta), `#miH .lc >> nth=i` (TODAS, una por una: rediseno:72 → que sean pocas), `#miH .lh a`, `#miH .tit`, `#miH .fx-tabs button >> nth=i`, `#miH .st .gm|.nt|.esc`, `#miH .rap`, `#miH .prx`, `#miH .cont`.
- Solo leen: `#miH .hero` (className con el modo), `#miH h1` (/Modo Carrera|Torneos personalizados|Carrera online|Modo Federación/), `#miH .md.sel`, `#miH .hero img` (0 sin carrera), `#miH .lc b`, `#miH .opc button` (≥5), clases de TODOS los `#miH button, #miH a` de la pestaña INICIO sin carrera (cada uno con usr|cfg|logo|b1|b2|lc|tit|md|gm|nt|esc|rap|prx|on, o sin clase), etapa-b:134 (`.hero` con h1 y exactamente 2 `.bts button`, sin carrera), escritorio:56-59 (`.w`, `.txt`, `.txt h1`, `.bts button`, `.grid>.fx-tile`: que existan), rediseno D:245-262 (`.grid>.fx-tile`: que exista al menos uno o la parte D se cae con excepción).

### Enfoque
B (render nuevo con el marcado de la maqueta) para todo el cuerpo; la barra y las pestañas quedan como las dejó la base. No hay DOM viejo que conservar: el cuerpo se dibuja entero cada vez; las clases que usan las pruebas van sobre los nodos nuevos.
- El «modo elegido» de la 13.0 se mantiene (lo exigen las pruebas): con modo = carrera (lo normal) la pantalla es la objetivo. Modo carrera muestra SIEMPRE sus botones, como la maqueta; al tocar Torneo / Online / Federación ese mosaico pasa a `.sel.hero` (h1 con el nombre largo + `.bts` Nueva partida / Cargar partida) sin moverse de lugar.
- Se dibuja UNA sola variante (horizontal o vertical, FX.vert()) y se redibuja si cambia el corte de 600 px: con las dos en el DOM habría selectores duplicados.

## Corrida 2 (resultado)
- js/inicio/inicio.js: build() nuevo (raíz #miH .w > .en-r.en-main.en-s-inicio|jugar|ini2), una sola variante h/v (FX.vert, se redibuja al cruzar 600 px), datos(), MCInicio.region(k) (filtro de ligas por región, MC10.regOf). IL recortado (solo persona/ajustes).
- css/fifa.css: sección «INICIO «Estadio de noche»» nueva; borradas las reglas #miH 13.0 (.grid, .fx-tile, .bts, .lc, .tit, .tab2, .opc, vertical y order:-1).
- css/inicio.css: sin reglas #miH (queda #home>#miH a la vista, #miPanel y #mcOn).
- Arnés inicio + jugar en h, v, 664, 550, acostado: OK. Modo claro mirado (cap/inicio-claro.jpg). rediseno A-C OK (copia temporal hasta antes de D, borrada); D se cae (esperado). cuenta OK, ligas OK, online-sin-cuenta OK.
- Peso arranque: antes 5355.4 KB, después 5496.8 KB (+93.6 fotos -m: modo-carrera, proximo-partido, torneo-v, partido-rapido-v ya estaba; +22.6 fuente 800 que usan los títulos; +14 KB inicio.js; partido.js de otro agente).

## Corrida 2b (retoques del orquestador)
- Ligas: texto centrado (verificado con rects: centro de b/small/img = centro del mosaico, desvío 0 px).
- Jugar v: chips 24 px / 12 px; kick, título, «Temporada…», barra y grilla en las mismas posiciones que la maqueta (sonda herramientas/inicio-medir.js: idénticas).
- «Cargar partida» en v: blanco con sombra oscura doble, sin caja.
- Fotos diferidas: sin temporizador; primer gesto (scroll, wheel, touchstart, pointerdown, keydown) o IntersectionObserver (10 % del mosaico por encima de la barra de abajo). La ficha inicio desliza abajo y vuelve en vertical.
- Código muerto: MODOS reducido a claves, ORDEN y LG fuera, onlineDato sin parámetro, regla CSS duplicada fuera, cabecera al día. inicio.js 34,8 KB.
- Arnés 5 tamaños OK. Peso arranque 5518.1 KB (las fotos de Online/Federación no se piden al abrir; la suba desde 5496.8 es JS de otros: inicio.js bajó 2 KB).

## Corrida 2c (modo elegido en vertical + pruebas viejas)
- Vertical: la grilla 2x2 es de cuadrados (aspect-ratio 1) y el elegido sigue cuadrado en su lugar: título arriba, botones abajo LADO A LADO («Nueva» / «Cargar», 40 px, aria-label completo). No apilados: rediseno.mjs:52 vuelve a tocar el centro del mosaico elegido y con dos botones de 40 apilados el centro cae sobre «Nueva partida» (abre el asistente y la prueba se cuelga). Margen de 4 px debajo de la grilla (final a 8 px de la barra).
- Pruebas actualizadas: rediseno D (:233-279), etapa-b 1) (:124-140, mide a 1280x800 y vuelve a 390x844), escritorio:57-58 (.en-g23>.en-tile). rediseno y etapa-b OK; escritorio falla solo en «ancho ≤ 1480» a 1920 (#miH .w sin max-width: armazón; ya fallaba antes).

## Bloques que quedaron afuera
- Próximo partido: la HORA (21:00). No existe: busqué «hora|kickoff|horario|21:00» en js/fifa, js/mc12-diseno.js, js/mc10-liga.js, js/etapa-d; roundDate() js/mc12-diseno.js:879 solo da el día.
- Partido rápido: «▲ 3» (racha numérica) no se calcula; va la forma de los últimos 5 (MC12.userFixtures, js/mc12-diseno.js:77) en puntos.
- Online: «amigos conectados» (presencia) no existe; va «N amigos · N competencias» de MCDatos.online() (js/cuenta/datos.js:69) y el punto verde solo con sesión iniciada. Sin sesión y sin datos, la línea no va.
- Jugar: subtítulo «Primera división» es texto fijo de la maqueta: va el nombre real de la liga (LEAGUES[p].nombre).

## Pedidos a la base
- css/fifa.css armazón vertical: `body.fx #miH .lr{margin…}` quedó muerto (.lr ya no existe); se puede sacar.
- Barra de abajo del inicio en vertical (rgb .94) deja asomar lo que pasa por detrás; la objetivo es opaca.

## Decisiones
- Modo carrera siempre muestra sus botones (Continuar / Nueva partida). «Cargar partida» con carrera en curso: enlace chico (.b1.en-lnk) al lado de los botones en h, arriba a la derecha del mosaico en v (es el único camino a go('saves') con carrera).
- Sin carrera: Nueva partida (amarillo) + Cargar partida.
- El «modo elegido» de la 13.0 se conserva: el mosaico elegido es .md.<modo>.sel.hero con h1 (nombre largo) y .bts; en v ocupa la fila entera de la grilla 2x2. Recuadro amarillo fino solo si el elegido no es Modo carrera.
- Fotos -m también en h. Diferidas (data-en-bg) solo Online y Federación en el inicio vertical (debajo del pliegue en 390x664): primer gesto o al asomar (IO), sin temporizador.
- Ligas: LEAGUE_ORDER sin divisiones, con clubes, las que tienen logo primero; 14 en h (7x2), 9 en v (3x3, filas de 128 px, la tercera debajo). Buscador = botón que abre el buscador de siempre (MCInicio.verTodas).
- ONLINE / FEDERACIÓN / PERSONALIZAR: mosaicos con foto (online, cuenta, federacion, selecciones) y Personalizar como cabecera vestuario + filas de opciones (.opc > button.en-opt).

## Pendientes
- Pruebas viejas a actualizar (orquestador): rediseno D (`#miH .grid>.fx-tile` ya no existe → excepción en :262; pide 1 columna, sin fotos, b1/b2 ≥44 px); etapa-b «mosaicos… dibujo» (pide 6 .fx-tile con .fx-art svg y sin img; ahora .en-tile/.en-hero1/.en-sq con foto de fondo); escritorio:87 (pide .grid>.fx-tile en 2 columnas; .txt y .txt h1 SÍ existen); logo «nombre calcado» (no tocado por mí: es la barra .top de la base).
- No se pasó review-animations; movimiento: solo marcador (pestañas y filtros) y barras.
