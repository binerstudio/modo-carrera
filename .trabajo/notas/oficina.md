# Oficina · Finanzas — notas del agente

## Avance
- [x] 1. Mapa (abajo)
- [x] 2. Implementado (js/fifa/oficina.js: FX.oficina envuelve renderBoard; FX.compromisos). CSS después de PORTADO:FIN.
- [x] 3. h/v medidos contra la maqueta (herramientas/fin-medir*.js): mismas medidas; difieren solo filas que no hay (balance 3 filas, objetivos 3).
- [x] 4. 664/550/acostado OK (arnés sin fallas; acostado entra justo: scrollHeight 390).
- [x] 6. Clics (herramientas/fin-clics.mjs, 1280 y 390): Mejorar estadio/academia suben nivel y bajan caja; Entreno llama upgrade (sin plata: «Presupuesto insuficiente», como la 13.0); Compromisos abre la hoja; Contratos → market/contracts; sub-pestañas Noticias/Ajustes/Finanzas.
- [x] 8. Ficha tests/noche/finanzas.mjs (bloques + revisar + clic en Compromisos): 5 tamaños OK.
- [ ] 9. Claro  - [ ] 10. Pruebas comp.

## 1. Mapa
- Página `#board` (index.html:262). Dibujo: `renderBoard()` (js/core/01-base-v4.js:204) llena #financeBudget/#financeWage/#financeBoard,
  #objectives (texto fijo «Top 5»), #facilities (3 botones `upgrade('stadium'|'academy'|'training')`, $8M/$6M/$5M), #inbox.
  Envolturas: mc12-diseno.js:393-415 (boardSetup/boardRender: héroe, .m12-fac, #m12Fin con dona de salarios por línea y botón
  «VER CONTRATOS DEL PLANTEL» → `setMarketTab('contracts');go('market')`); js/mercado/finanzas.js:130-133 (#e5Fin «Compromisos del
  mercado»: cuotas, bonos, cláusulas, recompra `MCE5.recomprar(id)` (único lugar), movimientos).
- Controles hoy: upgrade stadium/academy/training; Ver contratos; Recompra (si hay); bandeja (#inbox, solo lectura; la bandeja
  también está en #fxHelp y la campana). Sub-pestañas (base): Finanzas / Noticias / Ajustes.
- Pruebas: #ebDir, #ebFin (paneles del menú del club, MCClub.directiva/finanzas; NO están en #board) → D; `.bars > *` dentro de #ebFin.
  #e5Fin con sus títulos (mercado.mjs:120-128, actualizacion:79) → D (existe aunque oculto).
- Datos por bloque (enfoque B, raíz `#enOf.en-r.en-main.en-s-finanzas` en #board; DOM viejo vivo y oculto):
  - Cabecera: CAJA = career.budget (mcMoney); SALARIOS/AÑO = Σ wage; CONFIANZA = career.board. Subtítulo: `MCClub.objetivos(c)[0]`
    (js/etapa-b/etapa-b.js:113-121, exportado :178).
  - Balance: no hay balance mensual ni por rubro. Hay ingresos/gastos de la TEMPORADA: `career.ebFin.t[season].ing/gas`
    (js/etapa-b/etapa-b.js:81-87). → «Balance de la temporada»: Ingresos, Gastos, Resultado.
  - Salarios por línea: Σ wage por pos POR/DEF/MED/DEL (lo mismo que mc12-diseno.js:404).
  - Objetivos: `MCClub.objetivos(c)` → [texto, detalle, estado] (En camino / Ajustado / En riesgo / Sin empezar). No hay «Cumplido».
  - Estadio / Academia: career.stadium / career.academy; botón = el `upgrade()` de siempre, rótulo leído del botón viejo.
- [x] 9. Claro (cap/oficina-claro-h.png, -v.png): legible; cabecera y mosaicos con foto quedan de noche.
- [x] 10. mercado.mjs OK · etapa-b.mjs OK (281 s). actualizacion.mjs NO corrida (necesita el servidor 8081 con la versión vieja); #e5Fin sigue en el DOM.

## Bloques que quedaron afuera
- Balance «del mes» por rubro (Entradas, Sponsors, Premios, Ventas, Salarios, Fichajes): el juego no lleva balance por mes ni por
  rubro; solo anota ingresos/gastos de la TEMPORADA en career.ebFin (js/etapa-b/etapa-b.js:81-87). Va «Balance de la temporada»:
  Ingresos, Gastos, Resultado. Búsqueda: `grep -rn "budget" js/core` (las sumas a budget no guardan rubro).
- Objetivo «Cumplido» (✓ verde) y objetivos tipo «Promover 2 juveniles» / «Llegar a cuartos de la Copa»: MCClub.objetivos
  (js/etapa-b/etapa-b.js:113-121) solo da 2-3 objetivos con estado En camino / Ajustado / En riesgo / Sin empezar.
- Sub-pestaña «Infraestructura»: no es una página del juego (SUB de js/fifa/fifa.js:136); las mejoras están en esta pantalla.
- «+» de la caja: decidido en BRIEF §3.

## Pedidos a la base
- Ninguno obligatorio. (Moneda: el chip de caja de arriba muestra «$19M» y las pantallas usan mcMoney «€19 M»; unificar es de la base.)

## Decisiones
- Enfoque B: raíz #enOf en #board; renderBoard envuelto al terminar la carga (queda por fuera de mc12 y de finanzas.js).
- Entrenamiento (upgrade('training'), solo se mejora acá): botón «Entreno · $5M» dentro del mosaico Academia, a la izquierda de
  «Mejorar» (así los dos «Mejorar» quedan alineados). Nivel de entrenamiento en el texto del mosaico (h).
- «Compromisos ›» en la cabecera del balance: abre en la hoja MCE5.panelHTML() (cuotas, bonos, cláusulas, recompras: la recompra
  solo existía ahí). «Contratos ›» en Salarios por línea (era «Ver contratos del plantel»). Bandeja: barra de ayuda y campana.
- Precio de cada mejora leído del botón de la 13.0 (#facilities), sin repetir números. Montos con mcMoney (como central y fichajes).
- Confianza: verde ≥70, roja <45. Objetivo «En riesgo»: aro rojo; En camino / Ajustado: aro amarillo; Sin empezar: gris.
- Movimiento: entrada por defecto + MCMov.barras(#enOf).

## Pendientes
- actualizacion.mjs sin correr. No probado en un celular de verdad.
- Con un nombre de objetivo muy largo en 375 px no lo forcé (el panel de objetivos no va en vertical).

# FASE 3 · RESTO
## Avance
- [x] Leído encargo, BRIEF, GUIA, MOVIMIENTO. Ninguna de mis pantallas está en tests/noche/resto.mjs (pasar entradas en el informe).
- [ ] 1. Mapa
- [x] 1. Mapa (resumen): etapa-b.js abrir() #ebTit (MCTitulos; celebraciones.js le agrega section.sec.mdCelSec en .ebIn), panel()/directiva()/finanzas()
  #ebDir/#ebFin .ebClubP (MCClub, desde #ebClubMenu: menuClub), temporadas() #ebTemp (MCTemporadas.ver/tab, #ebTsel). noticias.js ver() #ndVer.ndHoja.
  Bandeja = FX.bandeja() → go('news') (es la objetivo noticias: nada que hacer). Compromisos = FX.compromisos() (openModal, ya hoja de la base).
  Pruebas: etapa-b.mjs 160-235 (#ebTit .fila con año y club; #ebDir texto Objetivos/%/Historial; #ebFin Ingresos/Gastos/fichajes/sueldos + `.bars>*`≥2;
  #ebTemp #ebTsel, .ebT tbody tr, .camp b, .gl, section.cp h2, .otra small/b, .tabs1 ==1); etapa-d.mjs:133 #ebTit .mdCelSec; rediseno.mjs:81 click '#ebTit .ebHd button'.
- [x] 2. Implementado (1ª pasada): capa() en etapa-b.js (ebPan en-capa + FX.cabCapa + MCMov.entrar), títulos/directiva/finanzas/temporadas con en-p/en-br/en-ob/en-tb/en-subs.
  CSS en css/en/oficina.css (sección FASE 3). Hoja de la nota: pic()/tg() compartidos con el posteo; CSS en css/en/noticias.css (FASE 3).
  Pesos: etapa-b.js 28262 → ~28198; noticias.js 33978 → 33955. Copias de los originales en tmp-oficina/*.orig.
- [x] 3. Compromisos (hoja de FX.compromisos): reestilado solo por CSS en .en-comp (m12-ph/m12-kv/statsrow/btn.small; «ETAPA 5» e íconos 13.0 ocultos).
- [x] 4. Tamaños mirados: 1280x720, 390x844, 390x664, 375x550, 844x390 (tmp-oficina/d1..d5) + claro h/v (d4). Acostado: la hoja de la nota con foto 140 px.
- [x] 5. Clics reales: tmp-oficina/clics.mjs → 44/44 OK (1280x720 y 390x664), sin errores JS.
- [x] noche --solo=finanzas,noticias --tam=h,v --sin-resto → NOCHE · OK.
- [ ] 6. Pruebas de comportamiento: etapa-b, etapa-d, rediseno.
- [x] 6. etapa-b.mjs (5m46): solo fallas ajenas (10-ficha-atributos I.a dorado/rayas; 15-calendario SPAN.cbx) + 18-directiva «rayas (I.,I.)» = aro de .en-ob con
  borde amarillo → arreglado con box-shadow inset (sonda: «sin rayas»). Puntos 2, 5, 6 y carrera vieja OK. etapa-d.mjs OK (fallas []). rediseno.mjs OK.
- Pesos: etapa-b.js 28262 → 28200 · noticias.js 33978 → 33955 · css/en/oficina.css 3329 → 14826 · css/en/noticias.css 6574 → 10601 (perezosas).

## FASE 3 · Contenedores heredados siempre ocultos / muertos
- Ninguno queda oculto: los marcados viejos ya no se dibujan (se reemplazó el HTML en el mismo lugar, con las clases que leen las pruebas).

## FASE 3 · PODA (no tocado; lo hace el orquestador)
- css/etapa-b.css:20-22 `#ebTit .res*` (ya no hay .res). :104-111 `.ebClubP .conf/.cn/.br/.lista/.obj/.est(.ok/.bad/.mid)`; :116-119 `.ebClubP .kpi/.dos/.pos/.neg`;
  :126 `.ebBtn` (ningún js lo usa ya); :156-157 `#ebTemp .curso p`, `#ebTemp .bt2`. Pisadas por css/en/oficina.css (se pueden borrar): :23-28 `#ebTit .fila/.cp/.tx/.n`,
  :112-114 `.ebClubP .hist/.hh/.nota`, `.eb-ln`, :120-125 `.ebClubP .bars/.bc/.bb/.ley`, :130-134 `#ebTemp .selT*`, :138-155 `#ebTemp .camp/.mio/.tw/.lst/.gl/details.tb`,
  :142-150 `.ebT*` (solo #ebTemp la usa), :312-313 `#ebTemp .otra`, :94-102 `#ebClubMenu` (pisado en parte).
- css/etapa-d.css:82 `.ndCaja .ndG` y :86-87 `.ndCaja .sec` muertos (la hoja ya no usa grafico ni .sec); :80-81,83-85,88-89 `.ndHoja/.ndCaja/.ndTx/.ndX` pisados por css/en/noticias.css.
- css/fifa.css nada.

## FASE 3 · Bloques que quedaron afuera
- Ninguno nuevo. (Balance por mes / objetivos «Cumplido»: ya anotados arriba.)

## FASE 3 · Pedidos a la base
- Mis títulos abierto desde el INICIO sin carrera: la capa .en-capa esconde main y la barra del inicio (#miH .top / .fx-tabs) vive dentro de main →
  la capa queda sin barra de arriba ni de abajo (se cierra con la flecha / «Volver»). Si se quiere la barra del inicio arriba, es de css/fifa.css (regla
  `body.fx:has(>.en-capa) :is(main,#enVolver){visibility:hidden}`).
- etapa-b.mjs: 10-ficha-atributos (I.a) y 15-calendario (SPAN.cbx) fallan por rayas/dorado: no son de oficina.

## FASE 3 · Decisiones
- Cabeceras: directiva y finanzas del club → `finanzas`; Mis títulos y Temporadas → `titulos` (encargo). KPIs reales en la cabecera.
- Finanzas del club: el botón «Ver detalle e infraestructura» pasa a enlace «Oficina ›» en el panel Presupuestos. Se suma la fila «Resultado» (ingresos − gastos), como en la objetivo.
- Temporadas: el selector de temporada va en la cabecera (a la derecha; en celular debajo del título). Pestañas = .tabs1.en-subs (una sola fila con role=tablist).
- Menú del club: sigue siendo menú desplegable (no capa); sale desde la ficha con scale(.97) 160 ms por CSS (@starting-style).
- Hoja de la nota: misma foto/etiqueta/marcador que el posteo (pic()/tg() compartidos en noticias.js); entrada por @starting-style + MCMov.hoja para arrastrarla.
- Compromisos: solo CSS sobre el marcado de js/mercado/finanzas.js (no es mío; mercado.mjs lo lee en #e5Fin).

## FASE 3 · Pendientes
- Temporadas con temporada pasada y cuadro de copa mirados en 1280 y 390 (d2); no en 375/acostado.
- No probado en celular de verdad.
