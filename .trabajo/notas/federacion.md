# Notas · federacion (pantalla objetivo: federacion = editor «Ascensos y descensos», vista `fr`)

## Avance
- [x] 1. Mapa (abajo).
- [ ] 2. Implementar  - [ ] 3. Comparar h/v  - [ ] 4. 664/550/acostado  - [ ] 6. Clics  - [ ] 8. Ficha  - [ ] 9. Claro  - [ ] 10. Pruebas comp.

## 1. Mapa
- Capa: `#mcFed.ebPan.fdPan[.conNav].v-<vista>` creada por `pintar()` (js/federacion/federacion.js:210). Contenido `<div class="ebIn fdIn">` +
  `nav.fdNav` (5 secciones NAV federacion.js:96, solo con partida y fuera de pres/asis/nuevoClub/nuevaDiv/nuevaCopa).
- Se abre: inicio → `MCFedCargar()` (js/inicio/inicio.js:21, carga css/federacion.css + 4 js, perezoso) → `MCFedUI.abrir()`.
  La vista objetivo: `MCFedUI.fr(lv)` / `_V.lv=1; ir('fr')` → `vFr()` (js/federacion/editor.js:101).
- Controles de vFr (todos → `MCFedUI.edSet('fr:<lv>', campo, valor)`, borrador `V.ed`): interruptor Liga cerrada (cerrada),
  − / + Ascensos directos (suben), − / + Descensos (bajan), segmentado Cómo se decide (por: tabla/promedios), − / + Temporadas
  del promedio (promN, solo con promedios), segmentado Reducido (red 0/2/4/6/8), interruptor Final entre ganadores de zona (finZ,
  solo si abajo hay > 1 zona), − / + Promoción (promo 0..3). Guardar `[data-pri]` → `MCFedUI.proponer('fr:<lv>')`. Volver (ebHd .bk) → ir('ligas').
  Barra fdNav: ir('main'|'sel'|'ligas'|'obj'|'hist').
- Datos de cada bloque de la objetivo:
  · Cabecera «Ascensos y descensos» = T.fr (editor.js:13); subtítulo «Entre X y Y · rige desde s1»: zonas(lv)/zonas(lv+1) y tempL(X, season+1) (editor.js:101,104).
  · SUBEN / BAJAN: L().cuentaFr(X, lv, f) → suben+promo / bajan+promo (lo mismo que resumenFr, editor.js:46).
  · Resumen Suben «2 directos + 1 reducido = 3» / Bajan: partes de resumenFr (editor.js:46-49).
  · Aviso de tamaño: proyeccion(X,{lv:f}) antes/después (editor.js:103,116).
  · Pirámide: niveles(X), zonas(X,lv) (nombre, eq.length), cuentaFr por frontera. «2 zonas de 14» = zonas y equipos: existe.
  · Deshacer: no existe como acción; se arma descartando el borrador (delete V.ed[k] + pintar), sin lógica de juego.
- Pruebas: ascensos.mjs:118-158 lee `.fdCampo .et b`, `button[aria-label=Más|Menos]` dentro de .fdCampo (click desde JS),
  `[data-resumen]` (texto exacto), `[data-tamanos]` (innerText con «Nivel 1 pasa de 30 a 32 equipos»), `[data-pri]` (disabled y click),
  `[data-limite]`, `.fdCard *` (nada fuera del ancho), `#mcFed .fdResFr` (scrollIntoViewIfNeeded → tiene que VERSE), `.fdFr small` (pirámide).
  federacion.mjs:289-307 barrido: todo botón no deshabilitado tiene que cambiar algo (salvo aria-current=page, aria-selected, aria-pressed dentro de .fdSeg).
  federacion.mjs:345-431 auditoría (≤1 tablist, nada fuera, ≤2 dorados no #F2C230, sin rayas amarillas —borde amarillo en no-botón—, texto ≥10 px).
- Enfoque: B dentro de la capa (vFr devuelve marcado en- con las clases que leen las pruebas). Marco de la capa (fdNav arriba en h / abajo en v,
  capa debajo de la barra superior) para todas las vistas con barra.

## Avance 2
- [x] 2/3/4 Implementado y comparado: vFr nuevo (editor.js), marco de la capa (federacion.js nav/pintar/estilo + intercepción de #fxHelp), css/en/federacion.css,
  css/federacion.css (borradas .fdNav viejas, .fdTam, .fdResumen, padding de conNav; .fdCampo acotado a .fdForm). Arnés OK en h, v, 664, 550, acostado.
- [x] 8 Ficha: bloques + revisar con clics reales (+ Descensos, interruptor, segmentado, Deshacer, sub-pestaña Pirámide, sección Selección).
- [x] 9 Claro: h y v legibles (aviso amarillo con --en-yx en claro). Capturas en SCRATCH/cap/fed-claro-*.png.
- [x] Sin parpadeo: pintar() oculta la capa (visibility) hasta que cargan css/en/federacion.css y css/federacion.css (probado: hidden → '' al cargar).
- [x] Resto del editor (principal, pirámide, formato, selección) h/v: arnés OK, legible con el marco nuevo.
- [x] 10 ascensos.mjs: 60 OK. federacion.mjs: ver abajo.

## DOM / CSS heredado que queda oculto o sin uso
- Con una vista con barra abierta (#mcFed.conNav): `main` y `nav.nav` de la página de abajo quedan con visibility:hidden (se ve solo la
  barra superior: #miH .top o body>header). El velo `body.fx .ebPan::before` no se usa en esas vistas.
- Vista fr: ya no lleva ebHd (Volver = #fxHelp «Volver» en horizontal, sub-pestaña Pirámide / barra de abajo en vertical) ni .fdBody/.fdCard.
  En vertical, del Resumen y la Pirámide solo se ven los avisos y Deshacer / Guardar (hd, filas Suben/Bajan y lista de niveles ocultas).
- Borrado de css/federacion.css: .fdNav (3 reglas + 2 de compu), #mcFed.conNav .fdIn{padding-bottom}, .fdTam, .fdResumen. Sin uso ya: ninguna otra.

## Bloques que quedaron afuera
- Ninguno entero. Datos con otra forma: «Promoción» es un − / + de 0 a 3 series (X.fr[lv].promo, js/federacion/editor.js oStep 'promo'),
  no un interruptor; la descripción de cada fila es el texto real del editor, no el de la maqueta.
- Sub-pestañas de la maqueta (Pirámide · Niveles 1 y 2 · Formato · Calendario · Clubes): el juego no tiene «Formato» ni «Clubes» como
  pestañas de Ligas; van las reales de vLigas (editor.js tabs('ligas', pir/copas/cupos/cal/plant)) con «Niveles 1 y 2» marcada.

## Pedidos a la base
- FX.volver() (js/fifa/fifa.js:208) no cierra #mcFed (solo cuenta/títulos): con la capa abierta «Volver» no hacía nada. Lo resolví en
  js/federacion/federacion.js con un oyente de clic en captura sobre #fxHelp (Volver → atrás en la federación, Guardar → MCFed.guardar,
  Bandeja → Inicio de la federación, donde están las Novedades). Si la base suma MCFedUI a FX.volver, ese oyente se puede borrar.

## Decisiones
- El marco (capa debajo de la barra superior, .fdNav arriba en h / abajo en v, #fxHelp libre en h, zoom en acostado) rige para TODAS las vistas
  de la federación con barra; el contenido de las demás vistas sigue igual (otra etapa).
- Vertical: la guía pide cabecera + opciones; Guardar y Deshacer (y los avisos de tamaño/límite, que explican por qué no se puede guardar)
  quedan al pie, porque sin ellos se pierde la acción de guardar.
- Deshacer: descarta el borrador (delete V.ed[k]); deshabilitado si no hay nada que deshacer (si no, el barrido de federacion.mjs lo ve muerto).
- «Guardar cambios» (antes «Guardar para 2027/28»): el «rige desde» está en el subtítulo de la cabecera y en el title del botón.
- Con avisos de más de una línea, la pirámide muestra solo los dos niveles de la frontera (si no, en 1280x720 no entra el tercero).
- Se sacó el texto largo del aviso de tamaños («Con la regla nueva…») y «Es un cambio grande…» quedó como title de Guardar.
- [x] federacion.mjs completo: «MODO FEDERACIÓN · OK · 404s» (barrido de botones y auditoría en 5 anchos × 2 modos). ascensos.mjs: 60 OK.

## Pendientes
- Movimiento: solo el cableado (MCMov.entrar al cambiar de vista, marcador en .fdNav y .en-sg). Como cada cambio repinta la capa, el
  marcador no se desliza y los − / + no usan MCMov.paso: eso queda para la etapa de movimiento (pintar en el lugar).
- El resto del editor usa el marco nuevo pero su contenido sigue con el estilo etapa B (otra etapa). Los ayudantes oTx/oFila/oStep/oSw/oSg
  de editor.js sirven para pasar sus filas a en-opt.

# FASE 3 · resto del modo (13-dic noche)
## Antes (wc -c)
editor.js 65977 · federacion.js 49399 · ligas.js 66013 (motor, sin dibujo: no se toca) · nucleo.js 44194 (no se toca) · css/federacion.css 22451 · css/en/federacion.css 9665
## Plan
- Piezas comunes de federacion.js a componentes: hd → FX.cabCapa (foto federacion / selecciones / derrota), tabs → .en-subs, seg → .en-sg.fdSeg, barra → .en-mt (data-en-barra).
- Marco de capa (fdMarco) también para presentación / asistente / formularios (barra de arriba a la vista; Volver de #fxHelp).
- Re-estilo del DOM fd* con los valores de los componentes en css/en/federacion.css; css/federacion.css queda casi vacía.
- Principal y presentación re-armadas (cabecera con foto + en-kpi, agenda, mosaicos con foto + lista).
- Capturas: SCRATCH/tmp-federacion/capfed.mjs <dir> <tams> [filtro] [--claro]  (antes/ = estado previo)
## Hecho (fase 3)
- hd → FX.cabCapa con foto (federacion; selecciones en sel; derrota en main con despido), tabs → .en-subs (arriba de la cabecera), seg → .en-sg,
  barra → .en-mt, filas → en-opt (oFila), paneles → en-p (pan). Editor: step → .en-stp + MCMov.paso; sw → en-tg; lab → en-opt.
- Principal: cabecera con 4 en-kpi botón (Ranking/Reputación→rank, Desarrollo→juv, Presupuesto→presu), agenda, 4 mosaicos con foto
  (selecciones / calendario / academia / estadio-exterior), lista (Competiciones, Relación con clubes, Proyectos, Ranking), Novedades.
- Presentación y asistente re-armados (sin íconos sueltos; fdHero/fdQue fuera). vResumen muerto borrado (lo pisa editor.js).
- pintar(): marco fdMarco para todas las vistas, reuso de filas idénticas (.fdNav,.en-subs,.en-sg) para que el marcador se deslice;
  entrar escalonado al cambiar de vista; barras. Verificado con MCMov encendido: paso en −/+, .en-ind en sub-pestañas, entrada en main.
- css/federacion.css vaciada (212 b); todo en css/en/federacion.css (perezosa).
- Íconos sin uso borrados (cancha, ajustes, salir, escudo, estadio, calendario) y los íconos ocultos de .fdStat.
- Arreglos: fdForm.col nowrap (las filas se estiraban al ancho máximo), en-rt 2×2 en celular, bandera + nombre en fila.
## Poda (base)
- css/etapa-b.css: reglas .ebHd / .ebPan h2 / .vacio de la federación quedan pisadas; css/etapa-c.css .ecTabs.ecSub; inicio.js podría
  dejar de pedir css/federacion.css (y sw.js su entrada).
