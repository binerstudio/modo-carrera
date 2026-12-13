# Notas · nuevacarrera (pantalla NUEVA CARRERA, #newcareer)

## Avance
- [x] Leídos BRIEF, GUIA, MOVIMIENTO, cabecera fifa.js, mapa/pruebas (anexo nueva carrera: TODO es «D», nada «V»).
- [ ] 1 mapa · [ ] 2 implementar · [ ] 3 comparar h/v · [ ] 4 tamaños · [ ] 6 funciones · [ ] 7 mov · [ ] 8 ficha · [ ] 9 claro · [ ] 10 pruebas

## 1. Mapa
- Hoy: #newcareer (index.html:216) = tarjeta 12.x (#saveName, #country onchange=fillClubs, #leagueInfo, #clubBadgePreview,
  #clubChoice onchange=showClubBadge, #manager, #difficulty, botón createCareer()) + encima #m12NC (js/mc12-diseno.js:1252-1283,
  ncBuild) que redibuja tras go('newcareer') (boot6, after('go')) y tras MC12.ncR/ncC/ncK/ncQ (debounce 250 ms).
  #m12NC: .nch (volver go('home'), h1 «Elegí tu equipo»), #m12ncq (buscador, MC12.ncQ), #m12ncR (región, MC12.ncR),
  #m12ncL (liga, MC12.ncC), .cgr > button.cc (MC12.ncK(club,liga); .on = elegido), #m12ncM / #m12ncS / #m12ncD
  (entrenador, partida, dificultad), .go1 → MC12.ncGo() (copia todo a #country/#clubChoice/#manager/#saveName/#difficulty y
  llama fillClubs + createCareer).
- Pruebas: todo D (querySelector/evaluate): #country, #clubChoice, #manager, #difficulty, fillClubs, createCareer;
  etapa-b:139-145 lee #m12NC .cgr > *, #m12ncq/R/L (dispatchEvent input/change), .nch h1, #m12NC h2; rediseno:75 #mc10Q.
- Enfoque B: raíz nueva .en-r en #newcareer; #m12NC queda vivo y oculto y es el «motor» (mi dibujo lee sus selects/botones y
  llama a MC12.nc*; clic en escudo → clic en su .cc).

## Avance 2
- [x] 2 implementado: js/fifa/nuevacarrera.js (raíz #enNC; envuelve go para dibujar al entrar + MutationObserver sobre #m12NC),
  css/en/nuevacarrera.css (después de PORTADO:FIN). Ficha tests/noche/nuevacarrera.mjs reescrita (bloques + clics reales).
- [x] 3 h y v comparados y medidos (sonda herramientas/nc-medir.js vs nc-medir-maq.js): medidas iguales a la maqueta salvo el
  corrimiento de 44 px (h) / 40 px (v) hacia arriba porque en fx-sinbarra no hay barra superior (pedido a la base).
- [x] arnés en los 5 tamaños: OK.
- [x] 4 tamaños 664/550/acostado: miradas; la barra fija de abajo no tapa nada (fondo del panel 574 < barra 594 en 390x664).
- [x] 6 funciones con clics reales (herramientas/nc-clics.mjs, 1280x720 y 390x664): región, país, división, escudo, buscador
  (el foco queda en #enNCq), ordenar, dificultad, Empezar (panel y barra), Volver (390) → todo OK, 0 errores JS.
  Camino de las pruebas (go + #country + fillClubs + #clubChoice + createCareer) → Real Madrid / dashboard OK (nc-flujo.js).
- [x] 7 movimiento: MCMov.entrar(raíz,{escalonado}) al entrar; MCMov.marcador en .en-chips y .en-sg; barra .en-selb (data-en-fijo).
- [x] 8 ficha: bloques + revisar con clics reales; arnés OK en los 5 tamaños.
- [x] 9 claro: cap/nc-claro-h.png y -v.png, legibles.
- [x] 10 pruebas: carga-movil 9000 0 OK · ficha 400 OK · v3juego OK · integracion OK · rediseno: A/B/C bien, FALLA por
  «faseTxt is not defined» (js/competiciones/torneos.js, no es de esta área).

## DOM heredado SIEMPRE oculto con el dibujo nuevo (para podar su CSS)
- #newcareer > todo lo que no es #enNC: la tarjeta 12.x (.eyebrow, h1, p, .card con #saveName/#country/#leagueInfo/
  #clubBadgePreview/#clubChoice/#manager/#difficulty, .card del consejo) y #m12NC entero (.nch, .ncb, .stp, .cgr, .dts, .go1, .cho)
  → su CSS en css/mc12-diseno.css (#m12NC …) y el de la 12.x para #newcareer se puede podar (los nodos tienen que seguir existiendo).

## Bloques que quedaron afuera
- «Objetivo: Pelear el título» del panel del elegido: el objetivo deportivo sale de objetivos(c) (js/etapa-b/etapa-b.js:112-118,
  privado; MCClub.objetivos) y necesita una carrera ya creada (c.league, c.players). Antes de crearla no existe.
- Estrellas de dificultad del club (★★☆☆☆): el juego no tiene una dificultad por club (grep «estrellas|stars|dificultad» solo da
  la dificultad de la partida: js/core/01-base-v4.js:137 #difficulty Normal/Difícil/Experto). En su lugar, la fila «Dificultad»
  es la elección real de la partida (segmentado de la guía) — ver Decisiones.
- «Buscar equipo, liga o país…»: el buscador del juego busca solo equipos (js/mc12-diseno.js:1261, fold(k).includes(q) sobre
  clubes) → el texto dice «Buscar equipo…» para no mentir.

## Pedidos a la base
- Barra superior en nueva carrera: la objetivo (h y v) muestra la barra del inicio (logo, gemas, logros, campana, cuenta,
  ajustes); con body.fx-sinbarra no hay ninguna y todo queda 44 px (h) / 40 px (v) más arriba que la objetivo.
- Barra de ayuda (#fxHelp) en nueva carrera: la objetivo muestra solo «Volver» + versión; hoy sale con Guardar y Bandeja.
- #enVolver excluye [data-page=newcareer] (css/fifa.css:637,724) porque #m12NC tenía su «‹»; ahora ese botón queda oculto →
  lo resolví con un «Volver» chico en la cabecera solo en celular parado y acostado (.en-ncv). Si la base prefiere #enVolver,
  sacar la exclusión y borrar .en-ncv.

## Decisiones
- Enfoque B. #m12NC es el motor (estado NC, búsqueda, región, liga, elegido, ncGo): el dibujo no tiene lógica propia salvo el
  ORDEN de la grilla (Media / Nombre, solo cómo se muestra).
- País = país de las ligas de la región (MC_DIVR.paisDe); divisiones = ligas de ese país como etiquetas (nombre sin el país,
  «Zona A» → «A»); la primera con su logo (MC_DIVR.logoLiga). Se deslizan si no entran (con fundido al borde).
- Media del escudo y del panel: Math.round(mcTeamGRL(club)) (js/mc10-liga.js:27; lo mismo que usa el juego como fuerza).
  Presupuesto: mcPresupuestoInicial(club, liga, dificultad) (js/carrera/etapa-a.js:611; el mismo que asigna createCareer).
- Controles de la 13.0 que la objetivo no muestra y que se perderían: Dificultad, Entrenador y Partida van como filas del
  panel del elegido (en vertical ese panel solo muestra esas filas, debajo de la grilla); escriben en #difficulty/#manager/
  #saveName y en #m12ncD/M/S, y Empezar llama a MC12.ncGo().
- Filas de la grilla de 135 px (las de la maqueta); con más de 18 equipos la pantalla se desliza y el panel del elegido queda
  pegado (sticky). En vertical, 3 columnas de 135 px.

## Pendientes
- Barra superior y ayuda de esta pantalla (pedidos a la base).
- No corrí etapa-b (281 s; lee #m12NC, que sigue vivo con los mismos ids).
