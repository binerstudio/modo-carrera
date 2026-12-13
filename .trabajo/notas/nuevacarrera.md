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
