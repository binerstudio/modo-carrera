# Notas · área temporada (tabla; después copas)

## Avance
- [x] Paso 0: leídos BRIEF, GUIA, MOVIMIENTO, cabecera fifa.js, anexo de selectores. No había trabajo previo (temporada.js vacío).
- [x] Paso 1: mapa (abajo).
- [x] Paso 2: render nuevo #enTp (enfoque B) en js/fifa/temporada.js + css/en/temporada.css (después de PORTADO:FIN).
- [x] Paso 3-4: comparaciones h/v (medidas iguales a la maqueta: paneles 753/431, filas 31/33, columnas ±2 px) y 664/550/acostado.
- [x] Paso 6/8: ficha tests/noche/temporada.mjs con bloques + revisar + clics reales (Temporadas, Otras ligas, Internacional,
      club de otra fila → #world, sub-pestañas Resultados/Tabla, Goleadores → scorers, Próximo partido → previa). 5 tamaños OK.
- [x] Otros formatos: España (ucl/uel/uecl/rel), España · Segunda (po/rel), México (Apertura), Escocia 2ª fase (corte de grupo). Sin desbordes.
- [x] Paso 9: claro (cabecera fija de columnas con rgb(var(--en-pc)), legible).
- [x] Paso 10: etapa-a 5 OK (216 s), etapa-c OK, etapa-b OK (auditoría 390/1280 oscuro y claro). Arnés temporada 5 tamaños OK; copas sigue con su falla vieja (panelesRectos #m12L .tb, es de copas).
- Nota: el orquestador ya commiteó este trabajo en los WIP (git diff de mis archivos vacío al cierre).

## Mapa (paso 1) — TABLA
Cómo se dibuja hoy: go('league') / MC12.lg(t) → leagueTab(t) (js/mc12-diseno.js:82,893) → renderLeague (js/mc10-liga.js:274,
pinta #leagueContent) → after: leagueRender (js/mc12-diseno.js:936) arma #m12L (primer hijo de #league) con lgHeader + tableHTML;
#leagueContent queda guardado en #m12LKeep (display:none). En 'cup' además cupHook (:1110). LS.res = vista «Resultados» (misma
leagueView 'table'). FX.sub lee la vista de `#m12L .tt button.on`.
Datos:
- tabla: MC12.leagueInfo() (mc12-diseno.js:76) → {L, t (MC10L.table: filas {name,pj,g,e,p,gf,gc,dg,pts,form[]}), pos, row}.
  Apertura/Clausura: MC10L.table usa la mitad en juego (mc10-liga.js:97). Grupos de 2ª fase: filas con r.grp (mc10-liga.js:105).
- zonas: mcZonasLiga(c,t) → club→ ucl/uel/uecl/lib/sud/po/rel (js/carrera/etapa-a.js:1178); textos mcZonaTexto(z,c) (:1203).
- forma: r.form (W/D/L) de MC10L.table (mc10-liga.js:98-101) → últimos 5.
- fecha N de M: career.round y L.total||L.rounds.length (como tableView, mc10-liga.js:255).
- goleadores: mcWorld().stats[season].liga.g → {jugador:[club,goles]} (js/mc10-ui.js:159).
- próximo partido: MC12.current() (local/visitante) + MC12.calEvents() primer evento sin jugar (fecha, competición, ronda).
  HORA: no existe (ver partido.md).
Controles de la vista Tabla hoy (#m12L): .hdr .bk → go('dashboard'); logo → go('home'); .sea → MCTemporadas.abrir()
(temporadas anteriores); .tt (Resumen/Tabla/Resultados/Calendario/Estadísticas/Copas = #enSub, no se duplica);
.ecOtl → MCOtras.abrir() «Otras ligas y competiciones», MCInter.abrir() «Internacional»; click en td.cl de otro club →
mcFichaClub (delegado en js/plantel/ficha.js:180, cualquier td.cl dentro de #league).
Pruebas: todo lo de #league/#m12L es D (solo lectura): `#league tr[class*=" z-"]`, `#league .rf`, `#league .hdr .clb`
(etapa-a:137-143), `#m12L .ci .sb.on` (etapa-c:47, calendario). Nada V. → enfoque B: raíz nueva hija de #league,
#m12L vivo y oculto SOLO en la vista tabla (resultados / calendario / estadísticas / copas siguen con #m12L visible).

## Bloques que quedaron afuera
- Próximo partido, la HORA («· 21:00»): no existe en el juego (búsqueda de partido.md: `21:00|20:00|\bhora\b|kickoff|horario` en js/;
  el calendario solo guarda la fecha: roundDate js/mc12-diseno.js:879). Va «Fecha N · Dom 23 de agosto».
- (nada más: tabla, zonas, forma, goleadores y próximo partido salen de MC10L.table / mcZonasLiga / mcWorld().stats / MC12.calEvents.)

## Pedidos a la base
- FXP.temporada existe (js/fifa/temporada.js) pero FX.revisar() no la llama: me pinto con un MutationObserver propio sobre #league.
  Si la base quiere, sumar `if (P.temporada) P.temporada()` en revisar() (no hace falta para que ande).
- Barra de abajo en vertical: se ven las filas de la tabla a través de nav.nav (en la objetivo es opaca). Es de css/fifa.css.
- Sub-pestaña «Resumen» de la objetivo: el mapa SUB no la tiene (decisión de la base).

## Decisiones
- Horizontal: la pantalla ocupa el alto útil y la tabla desliza DENTRO de su panel (cabecera de columnas fija; leyenda siempre
  abajo de la tabla); al entrar se desliza para dejar la fila del equipo a la vista, empezando justo en una fila. Ligas de
  20-30 clubes no entran en 13 filas: así la composición queda como la objetivo. Vertical: la tabla entera y desliza el documento.
- Colores de zona (la maqueta tiene 3): ucl/lib verde · uel/sud azul · uecl azul al 50 % · po verde (al 50 % si la liga también
  da copas) · rel rojo. Textos de la leyenda = mcZonaTexto (reales: «Copa Libertadores», «Descenso o playoff de permanencia»…).
- Enlaces chicos en la fila de la leyenda (a la derecha; en vertical, segunda línea): TEMPORADAS (MCTemporadas.abrir),
  OTRAS LIGAS (MCOtras.abrir), INTERNACIONAL (MCInter.abrir): estaban en la cabecera del #m12L y Temporadas / Otras ligas
  no tienen otro camino.
- Próximo partido es un botón → FX.avanzar() (openMatch, la previa); Goleadores → MC12.lg('scorers'). Club de otra fila →
  su ficha (td.cl, el delegado de js/plantel/ficha.js:180).
- «FECHA N DE M» = career.round (fechas jugadas), como la tabla de la 13.0 (mc10-liga.js:255). Apertura/Clausura y 2ª fase
  van en el título («Liga MX · Apertura»).
- Goleadores: los 4 primeros (como la maqueta), nombre corto «N. Apellido»; foto del pack (FX.cara) o jugador-busto.
- Movimiento: entrada por defecto (sin MCMov propio; no hay barras ni marcadores en esta pantalla).

## Pendientes
- Copas: hecha (ver apartado COPAS).

# COPAS (segunda corrida del área)

## Avance
- [x] Leídos BRIEF, GUIA, MOVIMIENTO, cabecera fifa.js, anexo de selectores, nota «PARA COPAS».
- [x] Mapa (abajo) · render #enCp (enfoque B) en js/fifa/temporada.js (bloque COPAS) + css/en/temporada.css (sección COPAS al final).
- [x] h y v medidos con rects contra diseno/index.html?s=copas: paneles, tarjetas, cabecera, línea de rondas, columnas del
      cuadro (209/209/186.6/130.6 en h; 130.8/112.7/66.4 en v), cruces 42 px, final 130.6x106 / 66.4x86, Ver octavos 346x34: iguales.
- [x] 664 / 550 (desliza, barras fijas) y acostado (escalado) OK. Claro OK (arreglado: el reset de botones pisaba el color
      de las tarjetas; ahora va con :where()).
- [x] Clics reales (Playwright, h y v): tarjeta / segmentado de otra copa → MC12.cupSel (cambia .cp2 h1) · línea de rondas →
      ronda en grilla (Ronda previa · 14 cruces) · «Ver el cuadro» vuelve · «Ver octavos de final» (v) → grilla · Ver previa /
      Ir al próximo partido → #match + fx-previa · Ver el sorteo (Libertadores) → #eaSorteo. Están también en la ficha.
- [x] Ficha tests/noche/copas.mjs: bloques + revisar + clics. Arnés copas 5 tamaños OK; temporada+copas h,v y 664,550,acostado OK.
- [x] Retoque de la TABLA: en vertical PTS es la última columna visible (FORMA oculta) y no tenía el padding-right 14 px de
      :last-child → borde derecho del texto 374 → 366 (maqueta 366). Horizontal sin cambios (679,5).
- [x] Comportamiento: etapa-a (5) OK 278 s (tablas Champions/Libertadores: .ea-copa .ea-grs 8 tablas / 32 filas, .ea-cuadro,
      .cp2 h1) · etapa-c OK.

## Mapa — COPAS
Hoy: MC12.lg('cup') → renderLeague → cupHook (js/mc12-diseno.js:1110) arma .cp2 (cupBuild :1082) dentro de #m12L .w, con
#m12LOld (mcCupsHTML, «Detalle completo») oculto. Controles 13.0: select .fs → MC12.cupSel · .stt → MC12.cupFocus(i) ·
JUGAR PARTIDO / IR AL PRÓXIMO PARTIDO → openMatch · VER CALENDARIO → MC12.lg('calendar') · DETALLE COMPLETO → MC12.cupDetail ·
Ver el sorteo (.ea-vsort, mcCopaTablas) → MCSorteoVer.mostrar · cabecera del #m12L (volver, temporada, Otras ligas, Internacional).
Ahora (#enCp): tarjetas (h) / segmentado (v) → MC12.cupSel · línea de rondas y «Ver octavos…» → FXP.copaFoco(i) (estado de vista:
ronda en grilla; reemplaza a cupFocus) · Ver previa → FX.avanzar() (openMatch) · Ver el sorteo: el botón del juego, mudado.
VER CALENDARIO = sub-pestaña Calendario. DETALLE COMPLETO: no va; lo mismo está en la sub-pestaña Mundo (#world, compHTML de
js/mc10-ui.js:100 con stepsHTML + bracketHTML). Cabecera del #m12L: Temporadas / Otras ligas / Internacional quedaron en la
leyenda de la Tabla.
Datos: copas del club = MC12.allComps().filter(teams incluye club) (+ la elegida si es otra); elegida = select/h1 del .cp2 oculto.
Cuadro: etapas ko con cruces (a,b,w,legs,agg,pen), orden de bracketHTML (mc12-diseno.js:355), rondas por sortear con
MC10W.koName; ventana = las 4 últimas hasta la final (v: 3 + botón a la anterior). Fechas: roundDate (mc12-diseno.js:879) sobre
stage.at[0]; las rondas por sortear con k.plan desde k.pi (1 fecha por ronda en copa nacional, 2 en continental salvo la final:
mc10-mundo.js:257,269). Tu camino = MC12.calEvents() de esa copa jugados; próximo cruce = el primero sin jugar; «Ver previa» si
MC12.current().ev.compId es esa copa, si no «Ir al próximo partido» (misma acción). Fase de grupos: las tablas del juego
(.ea-copa) se MUDAN a #enCp (no se duplican: etapa-a las cuenta). Pruebas: todo D (solo lectura); nada V.

## Contenedores heredados SIEMPRE ocultos con el dibujo nuevo (vista Copas)
- #league.en-copa > #m12L entero: .hdr, .tt, .cp2 (.cb2 con su select, .stt, .br / .fn / .gridT, .acts) y #m12LOld.
- .ea-copa .ea-cuadro (cuadro «por definir» de mcCopaTablas): oculto dentro de #enCp (la línea de rondas muestra lo mismo).
- (Tabla, de la corrida anterior: #league.en-tabla > #m12L.)

## Bloques que quedaron afuera — COPAS
- HORA de cada cruce y del próximo partido («21:30»): el juego no tiene hora; el calendario solo guarda la fecha
  (roundDate js/mc12-diseno.js:879, calEvents :306-313; `grep -nE "21:00|kickoff|\bhora\b" js/mc12-diseno.js js/mc10-mundo.js`
  sin resultados).
- Tarjeta «Selecciones · Eliminatorias · Fecha 7»: las selecciones no son una competición de la carrera (MC12.allComps no la
  tiene; las fechas FIFA van aparte: js/mc10-mundo.js:406). Van las copas reales del club (2 en Argentina).
- «DETALLE COMPLETO» (MC12.cupDetail, mc12-diseno.js:1107): no se muestra; el mismo detalle está en Mundo.

## Decisiones — COPAS
- Rondas de 8 cruces sin jugar: la fecha va en el rótulo de la columna («OCTAVOS DE FINAL · Mié 30 sep») y no en cada cruce
  (8 cruces con fecha no entran en el alto del cuadro de la maqueta, 404 px). Con 4 o menos, en cada cruce como la maqueta.
- La final: con cruce definido muestra «A 1 - 0 B»; con campeón, «Campeón» y el club.
- Sin próximo cruce: «Pasás directo a …» (stage.direct), «Quedaste afuera en …», «Campeón: …» o «Tu club no juega esta copa».
- Fase de grupos: el panel derecho se titula «… · Grupos» y muestra las tablas del juego con el aspecto de la guía (en vertical:
  #, club, PJ, DG, PTS); la línea de rondas suma las rondas que vienen (como el cuadro por jugarse de mcCopaTablas).
- Fotos de las tarjetas: copa nacional → torneo (right 30 %), continental → victoria (como la maqueta), otra → selecciones.
- --g de la maqueta → --cg dentro de .en-s-copas .en-bk2 (--en-g vuelve a heredar el verde de marca).
- Movimiento: entrada por defecto; MCMov.marcador sobre el segmentado de vertical.

## Pedidos a la base — COPAS
- Peso de arranque: el bloque COPAS suma ~12,6 KB a js/fifa/temporada.js (23,4 KB en total), que se carga al abrir. Si hace
  falta, la base puede ofrecer una carga perezosa de JS por área (como FX.css) y copas pasa a cargarse al entrar a la vista.
- Sub-pestaña «Resumen» (sigue lo de la tabla).

## Pendientes — COPAS
- Peso (ver pedido). Ajuste fino de movimiento: otra etapa.

# FASE 3 · RESTO (resultados, calendario, estadísticas, mundo, internacional, otras ligas)

## Avance
- [x] Paso 0: leídos encargos, BRIEF, GUIA, MOVIMIENTO, cabecera fifa.js. Línea de base del arnés (h,v): falla solo
      resto-selecciones [v] barraDeAbajo + subPestanas. Pesos antes: internacional.js 53259 · competiciones.js 20991 ·
      mc10-mundo.js 62071 · temporada.js 23367 (perezoso) · css/en/temporada.css 21001.
- [x] Capas Internacional (#ecInter) y Otras ligas (#ecOtras): en-capa + FX.cabCapa('selecciones') + .en-subs (internacional.js abrir(),
      competiciones.js otras() + helper pest()). Pesos: internacional 53259→53253, competiciones 20991→20808. CSS en temporada.css
      («FASE 3 · RESTO: capas»). Capturado h/v de comp/detalle/selección/ranking y otras tabla/res/est/copa: bien.
- [x] Mundo: mundo() en temporada.js (cabecera #enWc FX.cab('selecciones'), #mc10WTabs.en-subs, regla de 70 px) + CSS («MUNDO»).
      Las 8 pestañas capturadas h/v.
- [ ] Resultados / Calendario / Estadísticas (#league, vistas results/calendar/scorers).
- [x] Resultados: dentro de tabla() (#enTp + clase en-s-resultados, hResultados): panel con los partidos de la fecha (ronda leída del
      #m12L .nv b oculto) y ‹ › → MC12.lgRound; columna derecha = la de la Tabla. #m12L oculto (en-tabla).
- [x] Calendario / Estadísticas: liga2() raíz #enLv (en-r en-lv en-s-calendario|en-s-estadisticas) antes del #m12L con FX.cab
      ('calendario' | 'gol') + enlaces Temporadas/Otras ligas/Internacional. Calendario = DOM del juego a la vista restyleado
      (#league.en-cal; ojo etapa-c.css:3,8 ponen grid-template-columns !important en .ci). Estadísticas = 4 paneles (hStats) y
      #m12L oculto (#league.en-est). OJO: .en-stp ya existe en fifa.css (− / +): el panel de estadísticas es .en-stq.
- [x] #ecRival (hoja del rival) con la ventana de la guía; arreglado: css/mc12-diseno.css oculta todo <header> en data-page=league
      (la cabecera del rival no se veía, venía de antes).
- [x] Capturas 390x664 / 375x550 / 844x390 y claro h/v de las 7 vistas: bien.
- [x] Arnés: resto-resultados,calendario,estadisticas,mundo,selecciones h,v → NOCHE · OK. temporada+copas 5 tamaños → OK
      (actualicé tests/noche/temporada.mjs:66: Resultados ahora es #enTp.en-s-resultados, no «la tabla se esconde»).
- [x] Clics reales (tmp-temporada/clics.mjs) 1280x720 y 390x844: todos OK, sin errores JS.
- [x] Comportamiento: etapa-c OK (tras arreglar raya amarilla: .cs .cbx con borde amarillo → sombra interior), etapa-b OK,
      etapa-a 5 OK (169 s; una primera corrida cortó a los 17 s en etapa-a.mjs:88 sin falla de mi dibujo, la segunda pasó).
- Pesos (al abrir): internacional.js 53259→53253, competiciones.js 20991→20808, mc10-mundo.js y mc10-ui.js sin tocar.
  Perezosos: js/fifa/temporada.js 23367→30264, css/en/temporada.css 21001→59189.

## Contenedores heredados SIEMPRE ocultos — FASE 3
- Resultados: #league.en-tabla > #m12L entero (.hdr, .tt, .g2 > .pn.tb .nv/.fxs/.em, .sd .nc).
- Calendario: #m12L .hdr, #m12L .ecOtl (el resto del #m12L a la vista, restyleado).
- Estadísticas: #league.en-est > #m12L entero (.hdr, .tt, .ecOtl, #m12LOld > #leagueContent con las .card de mcScorersHTML).
- Mundo: #world > .m12-hero / .eyebrow / h1 (cabecera vieja).
- Capas: el <header class="ebHd"> viejo ya no se crea (FX.cabCapa); .ecTabs de las pestañas principales → .en-subs.

## PODA (FASE 3; selectores que quedaron muertos en hojas compartidas)
- css/etapa-c.css:18-20 `#m12L .ecOtl…` (la fila de botones Otras ligas / Internacional siempre oculta: los enlaces están en la
  cabecera / leyenda).
- css/mc12-diseno.css:1251,1260,1443 solo la parte `#m12L .hdr…` (#m12K .hdr sigue vivo: plantel).
- css/mc12-diseno.css:1394-1400 `#m12L .fxs`, `#m12L .fx…` (resultados viejos, siempre ocultos).
- css/mc12-diseno.css:1388,1390,1391,1393 solo la parte `#m12L .nv` (`.mn/.mn2` siguen vivos en el calendario).
- css/mc12-diseno.css:1364 `#m12L .me`, :1373 `#m12L .rf h3`, :1384-1387 `#m12L .rf…` (tabla vieja, oculta desde la objetivo).
- css/mc12-diseno.css:122-126 solo `.mc10-tabs` dentro de las listas (la única fila .mc10-tabs es #mc10WTabs, ahora .en-subs con
  su estilo en css/en/temporada.css).
- js/mc12-diseno.js:373 worldDecor → M.heroize('world',…) arma un .m12-hero que queda siempre oculto (se puede sacar la llamada).
- (NO muertos: .ecTabs / .ecTabs.ecSub en css/etapa-c.css:50-53,96 — los usa la vista de competición de MCInter, también desde
  Federación con MCInter.vista; .ebHd de etapa-c sigue: cabCapa la lleva.)

## Bloques que quedaron afuera — FASE 3
- Ninguno con dato inventado: todo sale de L.rounds (resultados), MC12.calEvents/MCCal (calendario), mcWorld().stats (estadísticas),
  renderWorld (mundo), MCInter / MCOtras (capas). La «hora» del próximo partido sigue sin existir (ver arriba).

## Decisiones — FASE 3
- Resultados no tiene foto de cabecera: es la misma composición que la Tabla (objetivo), con el panel de partidos; la columna
  derecha (Próximo partido con 'calendario' + Goleadores) es la de la Tabla. «Preparar Partido» del 13.0 = el mosaico Próximo
  partido (FX.avanzar → openMatch). En vertical, como la Tabla, sin columna derecha (Preparar partido sigue en Calendario y Central).
- Calendario y Estadísticas: cabecera de sección (calendario / gol) con los enlaces Temporadas · Otras ligas · Internacional a la
  derecha (sobre una franja oscura para leerse sobre la foto). El selector «Temporada 2026-27 ⌄» del 13.0 = enlace Temporadas.
- Estadísticas: 4 paneles (Goleadores, Asistidores, Vallas invictas, Tu plantel) con filas de lista: foto del pack o busto, nombre,
  club · unidad, escudo y número; el club del usuario resaltado (no en «Tu plantel», que es todo del club).
- Mundo: el DOM del juego (lo leen pruebas y la ficha del club) con los componentes por CSS: .card = panel, .statsrow = fila,
  chips = segmentado, tablas como .en-tb, media sin píldora verde. Pestañas internas = .en-subs (regla de 70 px).
- Capas: subtítulo real («Seleccionador de X» / «Selecciones nacionales»; «Ligas del mundo y copas»). Fases de una competición =
  segmentado amarillo; listas de competiciones = mosaicos en grilla (h) / apilados (v).

## Pedidos a la base — FASE 3
- body.fx>.en-capa header.ebHd h1 va a 32 px también en el celular (la cabecera de sección usa 25 px): lo pisé en mi hoja para
  #ecInter/#ecOtras; convendría en css/fifa.css para todas las capas.
- css/mc12-diseno.css oculta todo `header` con body[data-page=league|market] (!important): pisa cabeceras de hojas como #ecRival
  (lo resolví en mi hoja). Lo mismo puede pasarle a otras ventanas abiertas desde esas páginas.

## Pendientes — FASE 3
- Entradas nuevas para tests/noche/resto.mjs (en el informe): otras-ligas, otras-ligas-copa, selecciones-competicion, mundo-clubes.
