# Notas · SISTEMA (fase 3: cargar partida, ajustes de la partida, copia de seguridad, editor de jugadores, personalizar, pack, gemas)

## Avance
- [x] Leídos resto.md, resto-sistema.md, BRIEF, GUIA, MOVIMIENTO, cabecera fifa.js.
- [ ] 1 mapa (en curso) · [ ] 2 implementar · [ ] 5 tamaños · [ ] 4 clics · [ ] 7 claro · [ ] 9 pruebas

Tamaños iniciales: js/fifa/sistema.js 334 · css/en/sistema.css 254 · js/etapa-d/pack.js 27743 · js/etapa-d/gemas.js 16972

## 1. Mapa
- saves: index.html:217 `#saves` (.eyebrow, h1, #savesCount, botón mcNewCareer(), #savesList). Lo pinta renderSaves()
  (js/core/09-mc7-ui.js:56, envuelve go: id==='saves'). Cada partida: clubBadge, nombre, ACTIVA, club·liga, ✎ mcRename(id),
  temporada, fechas round/tot, $budget M, «Última partida: ago», CONTINUAR mcContinue(id), ELIMINAR mcAskDelete(id).
  savesNote() (js/core/05-mc9-datos.js:326) agrega #mcSavesNote antes de #savesList: «Última copia exportada» + ABRIR go("backup").
- backup: `#backup` > #mcBackupBody, renderBackup() (05-mc9-datos.js:220): filas estado (carreras, jugadores, espacio, versión,
  #mcPersist con PROTEGER mcAskPersist, última exportación), mcExportBackup(false), [canShare] mcExportBackup(true), mcPickImport(),
  CREAR AHORA mcSnapshotNow(), #mcSnapList (RESTAURAR mcRestoreSnapshot / DESCARGAR mcDownloadSnapshot), aviso IMPORTANTE.
  #mcImportFile (input file) intocable.
- players: `#players` > #mcPlayersBody, renderPlayersAdmin(keep) (05-mc9-datos.js:253): cuentas, AGREGAR mcEditPlayer(''),
  #mcPlBar (#mcPlQ buscador mcPlSet q; select club; select pos; select show), #mcPlList (.x-pc filas; Editar / Eliminar / Restaurar;
  VER MÁS mcPlMore()).
- more: index.html:263 `#more.settings-v6`: selects ocultos, #xsCats (categorías, sc=k;sRender()), #xsPanel (sRender, js/core/04-mc6-ui-js.js:78),
  acciones sReset / sSave / sCancel, resetGame().
- more: tests/etapa-d.mjs:150-151 hace `go('more'); sc='Imágenes'; sRender()` y CLIC REAL en `#xsPanel button:has-text("ABRIR")` → #xsPanel tiene que verse.
  :325 sLoad/sRender/draft.anim/sSave. etapa-b.mjs:89 recorre go('more') (auditoría). actualizacion-sw:41 go('more').
- pack: `MCPack.abrir()` (js/etapa-d/pack.js abrir) capa #mdPack.ebPan.mdPan; pruebas: CLIC REAL `#mdPack .mdAcc .pri` (Importar, filechooser) y
  `#mdPack .mdAcc button:nth-child(2)` (Exportar lista, descarga); `#mdPackEstado` texto /Listo/. Controles: _elegirZip, _exportar, _borrar, _sync(0|1), cerrar.
- gemas: `MCGemas.abrir(tab)` capa #mdGemas.ebPan.mdPan; pruebas leen `#mdGemas`/`.mdPan` textContent (rediseno:92, etapa-d:265). Controles:
  pestañas abrir('tienda'|'gratis'|'usos'|'historial'), Ver video MCGemas._video() [data-pri], Ir a Entrenamiento, cerrar; Próximamente (disabled).
- saves: federacion.mjs:288 solo `.page.active button` existe (D).

## Avance 2
- [x] gemas.js: capa en-capa + FX.cabCapa('gemas', …, kpi SALDO #mdSaldoN) + .en-subs + filas en-opt. sisCss(el) (oculta hasta que llega
  css/en/sistema.css) exportado como MCGemas._css y usado también por pack.js. 16972 → 16800.
- [x] pack.js: capa en-capa + FX.cabCapa('vestuario', 'Pack de imágenes', …, kpis CLUBES/JUGADORES), 2 columnas (estado+acciones+sync+formato |
  clubes | jugadores). Se conservan .mdAcc (.pri y 2º botón), #mdPackEstado, data-pri. 27743 → 27722 (comentario de cabecera acortado).
- [x] sistema.js: saves (B con mcSlots), more (envuelve sRender: #xsPanel pasa a la raíz y se rehace con filas en-opt), backup (B leyendo
  #mcBackupBody), players (A: #mcPlayersBody pasa a la raíz; FX.figura en .ph). CSS en css/en/sistema.css.
- [x] Capturas h, v, 390x664, 375x550, 844x390 y claro (h y v) de las 6: miradas (SCRATCH/tmp-sistema/cap/). Arnés resto: solo cargar-partida falla
  (pestanasArriba/barraDeAbajo/barraDeAyuda: es sin barras → pedir sinBarras).
- [x] Clics reales (tmp-sistema/clics.mjs, 1280x720 y 390x664): todo OK, 0 errores JS. tmp-sistema/ini-clic.mjs: capas desde el inicio y filas de Personalizar OK.
- [x] Capa desde el inicio: la base ocultaba las barras del inicio (main oculto) → en mi hoja se vuelven visibles para #mdGemas/#mdPack (pedido a la base).
- [ ] Pruebas de comportamiento: online-sin-cuenta, rediseno, etapa-d, etapa-b.
- [x] Pruebas de comportamiento: online-sin-cuenta OK · rediseno OK (1ª corrida cayó en #mcTor .tmenu .s, torneos a medio editar por otro
  agente; a los 2 min: REDISEÑO · OK) · etapa-d ETAPA D · OK · etapa-b: solo fallas en 10-ficha-atributos (I.a dorados/rayas: plantel, no mío);
  22-configuracion sin fallas.
- [x] Fila de categorías de ajustes: regla de los 70 px al cambiar.

## DOM heredado SIEMPRE oculto (para podar su CSS)
- #saves > .eyebrow, h1, #savesCount, .btn.x-go, #mcSavesNote, #savesList (save-card).  #backup > .eyebrow, h1, #mcBackupBody (lo lee el dibujo).
- #players > .eyebrow, h1; dentro de #mcPlayersBody: el primer p.tiny y el .btn AGREGAR. #more > .x-title, .x-sgrid (#xsCats), .x-actions, .btn.danger.
- #xsPanel: lo que pinta el sRender viejo (.x-sec/.x-row/.x-tg/.x-stp) se reemplaza en el mismo instante → nunca se ve.

## PODA
- css/etapa-d.css:9-18,23-25,101 (.mdPan .mdSaldo*, .mdGi*, .mdLst, .mdIt*, .mdAncho, .mdTag*): ya nadie los dibuja (grep en js/ y tests/: 0).
  :19 quitar `.mdIt button,.mdAncho` del selector (quedan .mdVbox/.mdHoja). :20-22 (.mdPan .pri/.sec/disabled) SIGUEN (prensa).
- css/etapa-b.css:272-282 (.x-cats, .x-sec h3, .x-sgrid en vertical): #xsCats/.x-sgrid siempre ocultos; .x-sec nunca se ve.
- css/mc12-diseno.css:565-573 (.x-sgrid, .x-cats*, .x-sec, .x-row*), :639 y :673-674 (.x-sgrid/.x-cats en medias), :421 `.x-row` del
  selector, :426 (.x-row>span i), :430 (.x-tg.on i: verificar js/mc12-diseno.js), :599-600 (#savesList .card), :756-757 (#mcBackupBody,#savesList
  en la lista de columnas). OJO: .x-actions (:106-111, :427-429, :641, :645) SIGUE: lo usa tácticas (js/mc12-diseno.js:427).

## Bloques que quedaron afuera
- Ninguno. Ayudas («p» de las filas de opciones) en Ajustes: el juego no tiene texto de ayuda por opción (SS en js/core/04-mc6-ui-js.js:68-73
  solo trae ícono, rótulo y clave) → las filas llevan solo el rótulo.

## Pedidos a la base
- css/fifa.css:634 `body.fx:has(>.en-capa) :is(main,#enVolver){visibility:hidden}` oculta también las barras del inicio (#miH .top/.fx-tabs
  viven dentro de main): una capa abierta desde el inicio quedaba sin barras. Lo resolví en css/en/sistema.css solo para #mdGemas/#mdPack;
  sería mejor general (`body.fx:has(>.en-capa) #miH :is(.top,.fx-tabs){visibility:visible}`).
- css/en/plantel.css:10 (tramo portado) `.en-subs{padding:8px 12px 10px}` choca con la .en-subs de las capas (FX.cabCapa): la corro con
  `.en-sys .en-subs{padding:0;margin:0}`; afecta a toda capa que use .en-subs.
- tests/noche/resto.mjs: `sinBarras: true` a resto-cargar-partida (+ entradas nuevas, en el informe).

## Decisiones
- Cabeceras: cargar partida `modo-carrera`; ajustes, copia de seguridad, editor de jugadores y pack `vestuario` (se llega desde Personalizar;
  la guía no nombra Ajustes/copia/editor); gemas `gemas`.
- Ajustes: segmentado si la opción tiene ≤ 3 valores cortos (dificultad, lesiones, idioma); − / + (‹ ›, sStep) si no; conmutador para 'g';
  «Abrir» para las acciones. Restablecer / Cancelar / Guardar y Borrar partida guardada al pie (mismas funciones).
- Copia de seguridad: los colores de aviso (naranja/verde) de la 13.0 los aplanaba tema.js; se repite su misma regla (>7 días / Sí-No).
- Editor de jugadores: enfoque A (el DOM de renderPlayersAdmin a la vista, re-estilado): la lista es larga y se repinta sola (filtros, ver más).
- Pack y gemas: tienen que verse aunque se abran desde el inicio (sin la hoja del área) → MCGemas._css pide css/en/sistema.css y oculta la capa hasta que carga.

## Pendientes
- Movimiento en las capas: las sub-pestañas de gemas se repintan enteras (no se desliza el marcador); MCMov.marcador no se llama ahí (peso de gemas.js).
