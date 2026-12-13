# Notas · área «plantel» (plantel ahora; tácticas en otra corrida)

## Avance — pantalla PLANTEL (equipo titular)
- [x] 1. MAPA (abajo)
- [x] 2. Implementar (js/fifa/plantel.js + css/en/plantel.css)
- [x] 3. Comparar h y v
- [x] 4. Tamaños reales 664 / 550 / acostado
- [x] 5. Lo que no se calcula
- [x] 6. Funciones con clic real
- [x] 7. Movimiento (cableado)
- [x] 8. Ficha del arnés
- [x] 9. Modo claro
- [x] 10. Pruebas de comportamiento
- [x] 11. Cierre

## 1. MAPA
### Cómo se dibuja hoy
- `MC12.sqView('xi'|'list')` (js/mc12-diseno.js:1029) → `go('squad')` + `squadBuild()`; con SQ='xi' llama `sq2()` (js/mc12-diseno.js:1225-1245)
  que escribe `#squad > #m12Q.m12x`: `.w > .tb1 + .cr1 + .tabs1.t3 + .g2q(.pnq.pit(.pth + .fld>.pcd×11) + .pnq.sel) + .pnq.bns + .hint`.
  Con SQ='list' el mismo `#m12Q` lleva la lista (`.g2 .pn.lst`): es «resto», no es esta pantalla.
- La 13.0 lo decoraba: `FXP.plantel()` (js/fifa/plantel.js) le ponía `fx-sq`, cancha SVG, fotos y `.fx-ext`. La llama `FX.revisar()`
  (js/fifa/fifa.js:277) después de cada `go()` y cada vez que cambia algo dentro de `main` (una vez por cuadro).
- Estado (privado de mc12-diseno.js): `SEL` (elegido; se lee de `.pnq.sel .ob[onclick]`), `BT` ('bench'|'res'; se lee de `.bt2 button.on`).

### Controles y acciones (lista completa)
| # | Control | Llama a |
|---|---|---|
| 1 | Selector de formación (7: 4-3-3, 4-2-3-1, 4-4-2, 4-1-4-1, 3-5-2, 3-4-3, 5-3-2) | `setFormation(valor)` |
| 2 | Carta de la cancha (clic) | `MC12.q2Sel(i)` |
| 3 | Carta de la cancha (doble clic) | `mcPlayerMenu(i)` |
| 4 | Detalles (ficha) | `openPlayer(SEL)` |
| 5 | Cambiar (ficha) | `mcPlayerMenu(SEL)` |
| 6 | Suplentes / Reservas | `MC12.q2Bt('bench'|'res')` |
| 7 | Alinear mejor once | `autoLineup();MC12.sqView('xi')` |
| 8 | Carta de la tira (suplente / reserva) | `MC12.q2Sel(i)` |
| 9 | Cerrar la hoja de la ficha (celular) | saca `body.fx-hoja` |
| – | `.nx` (flecha de la tira), `.tb1` (volver), `.cr1`, `.hint` | ya estaban ocultos por el CSS de la 13.0 |
| – | Sub-pestañas (Plantel, Equipo titular, Tácticas, Entrenamiento, Estadísticas) | las pinta la base en `#enSub` |

### De dónde sale cada bloque de la objetivo
| Bloque | Dato real |
|---|---|
| Barra: formación + estilo | `career.formation`, `career.style`, `FORMS` (mc12-diseno.js:1222,1237) |
| Barra: Alinear mejor once | acción 7 |
| Barra: GRL del equipo | `avgRating()` (mc12-diseno.js:1228) |
| Cancha: 11 cartas | `positions(formation)`, `slotGroups`, `effRating(p,G[i])`, `slotLabel(i)` (mc12-diseno.js:1227-1230) |
| Carta: media, posición, apellido, barra de estado físico, foto | `p.rating`/effRating, slotLabel, `MC12.sur(p.name)`, `p.fitness`, `FX.cara` (pack) o busto |
| Carta: «C» de capitán | NO EXISTE en la carrera (grep captain/capit: solo js/competiciones/torneo-zona.js) → afuera |
| Carta: lesionado / suspendido | `p.injury`, `p.suspended` (mc12-diseno.js:1224) — la maqueta no lo muestra; se conserva chico |
| Suplentes | `zoneOf(i)==='bench'` (mc12-diseno.js:1233); Reservas: el resto |
| Ficha: posiciones, apellido, bandera + país, escudo + club | `slotLabel`/`p.pos`, `p.name`, `MC12.flag(p.nat)`, `p.nat`, `FX.badge(c.club)` |
| Ficha: rombo con la media | `effRating` / `p.rating` (mc12-diseno.js:1231) |
| Ficha: forma / moral / estado físico | 13.0 (plantel.js): forma = últimos 5 del equipo (`MC12.userFixtures()`), `p.morale`, `p.fitness` |
| Ficha: atributos con barra y diferencia | `p.pace/shooting/passing/defending/stamina/strength` (ATT, mc12-diseno.js:1220); diferencia = contra el promedio del plantel (13.0) |
| Ficha: Regate | NO EXISTE (el jugador de la carrera no tiene `dribbling`; van los 6 que hay) |
| Ficha: edad, pie hábil, media, potencial, contrato, valor | `p.age`, `p.foot`, `p.rating`, `p.potential`, `p.contract`, `mcMoney(p.value)` |
| Ficha: últimos 5 partidos (nota por partido y rival) | NO EXISTE: js/core/07-mc7-match.js:291-297 solo guarda apps/goals/assists/fitness/morale/yc → afuera |
| Ficha: Cambiar / Detalles | acciones 5 y 4 |

### Qué tocan las pruebas
- Playwright (clic real) en `#squad`: nada.
- Leen: `.page.active img[src^="blob:"]` ≥ 3 con el pack (tests/etapa-d.mjs:176,188; 390x844) → las fotos del pack van como `<img>`.
  `MC12.sqView` (etapa-b:72-73, capturas), `go('squad')` (etapa-a:170,182; movimiento:157-161,218; rediseno:85,104).
- Solo diseño (fifa.mjs, ya borrada): `#m12Q .fld .pcd`, `.fx-pitch`, `.pnq.sel`, `.fx-ext`, `.fx-x`.

### Enfoque
- **B** en toda la pantalla: raíz nueva `#enPl.en-r.en-main.en-s-plantel` hija directa de `#squad`; `#m12Q` queda vivo y oculto
  mientras la vista es «xi» (de él se leen SEL y BT). En la vista «list» la raíz nueva lleva `hidden` y se ve `#m12Q`.

## Bitácora
- Paso 2 hecho: js/fifa/plantel.js reescrito (render #enPl, enfoque B), css/en/plantel.css (bloque HEREDADO 13.0 borrado; ajustes después
  de PORTADO:FIN), tests/noche/plantel.mjs (bloques + revisar con toque real de la hoja). Arnés h,v: OK.
- Hallazgo: css/mc12-diseno.css:24 `button:active{transform:scale(.975)}` le pisaba el translate(-50%,-50%) a la carta (saltaba media
  carta al apretar y el clic se perdía; Playwright decía «.en-cards intercepts pointer events»). Arreglado en mi hoja.
- Pasos 3 y 4 hechos: arnés plantel en h, v, 664, 550 y acostado: OK (0 fallas). Comparado por zonas (cap/plantel-z1.png, z2, zv1, zv2).
  Ajustes: interletra heredada (label .4px, h2 .02em, body .1px) afuera; regla 601–900 px no rige en acostado.
- Paso 5 hecho: capitán, Regate y «últimos 5 partidos» del jugador no se dibujan (ver «Bloques que quedaron afuera»).
- Paso 6 hecho (clic real de Playwright, herramientas/plantel-funciones.mjs, 1280x720 y 390x844): formación (select) → setFormation OK ·
  carta de la cancha → la elige (en el celular sube la hoja) OK · ✕ y velo cierran la hoja OK · doble clic → mcPlayerMenu OK (compu) ·
  Cambiar → ventana de opciones ENCIMA de la hoja OK (hubo que bajar la hoja a z-index 60 y el velo a 59: #modal tiene 60 y va después
  en el DOM) · Reservas ↔ Suplentes OK · carta de la tira OK · Alinear mejor once (llama autoLineup y queda en «xi») OK ·
  Detalles → página del jugador OK · lista ↔ equipo titular OK · sin errores de JS · en reposo 0 repintados (no hay bucle con el
  MutationObserver de FX.revisar). Las 7 formaciones sin cartas pisadas en 1280x720 y 390x844 (herramientas/plantel-formaciones.mjs).
- Casos que la objetivo no trae, mirados en captura (cap/plantel-pack-h.png, -v.png): fotos del pack en cartas y en la ficha, lesionado
  (cuadradito rojo con + en la carta, etiqueta «Lesión» + detalle en la ficha), suspendido (tarjeta roja chica, «Suspendido · 2 partidos»): bien.
- Vista «Plantel» (lista, es «resto»): al borrar el bloque HEREDADO se había perdido la grilla de `#m12Q .w` (8 px entre cabecera, lista y
  botones). Repuesta en mi hoja (`body.fx #m12Q>.w{display:grid…;gap:var(--fx-gap,8px)}`). Comprobado inyectando el CSS 13.0 y comparando
  caja, color, fondo, borde, fuente y radio de los 644 elementos de la lista: 0 distintos en 1280x720 y en 390x844
  (herramientas/plantel-lista3.mjs).
- Paso 9 hecho (modo claro, cap/plantel-claro-h.png, -v.png, -hoja-v.png): barra, tira y ficha en panel claro con texto oscuro; cancha,
  cartas y cabecera de la ficha quedan «de noche» (lo trae la base para .en-pitch / .en-card / .en-hero). Legible, nada roto.
- Paso 8 hecho: arnés plantel en h, v, 664, 550 y acostado → «NOCHE · OK» (0 fallas), después de los últimos cambios.
  El resto `resto-plantel-lista` [h] falla `panelesRectos` (#m12Q div.kv 6.7px): ya fallaba con el CSS de la 13.0 (lo probé con
  --antes inyectando el bloque viejo): es del resto, no de esta pantalla → va a «Pedidos».
- Paso 7 hecho (movimiento prendido, herramientas/plantel-mov.mjs y plantel-tactil.mjs): la hoja sube animada (480 ms), las barras de
  atributos crecen (MCMov.barras), la ✕ y el velo la bajan animada, Cambiar abre la ventana encima. Arrastre con MCMov.hoja, con mouse
  y con el dedo (toques por CDP) en 390x844 y 375x550: corto y lento vuelve; largo o rápido cierra.
  Dos arreglos en mi hoja: (1) al cerrar arrastrando, la hoja desaparecía de golpe (MCMov deja `transition:transform` en línea y
  `visibility` cambiaba en el acto) → la transición de bajada lleva !important; (2) con mouse, el arrastre seleccionaba texto y el
  segundo arrastre lo cancelaba el navegador (pointercancel por «arrastrar la selección») → la hoja lleva user-select:none.
- Nombres largos (la objetivo no los trae; probado con nombres reales puestos en memoria, cap/plantel-nombres-h.png, -v.png y
  cap/plantel-largo2-cmp.png): en la carta, los apellidos de 10 letras o más llevan `en-nl` (un punto menos, sin interletra ni margen):
  entran hasta 12 letras (Bellingham, Lewandowski, Mac Allister); los más largos siguen con «…». En la ficha, el apellido no pasa por
  debajo del rombo: parte en dos renglones y la cabecera crece (con uno normal mide lo de la maqueta: 168 / 128).
- Cambio de verdad con clics (herramientas/plantel-cambio.mjs, 1280x720 y 390x844): carta → Cambiar → MANDAR AL BANCO → ELEGIR →
  la cancha, la tira y el GRL muestran el plantel como quedó; se queda en el equipo titular; después se puede elegir otra carta.
- Ficha del arnés ampliada: en horizontal / acostado hace un clic de verdad en otra carta (queda una elegida y la ficha es la de ese
  jugador) y en todos los tamaños pasa a la lista y vuelve (se ve #m12Q / se ve #enPl). Probé que detectan la rotura con --antes
  (`MC12.q2Sel=function(){}` → 2 fallas; `MC12.sqView=function(){}` → 1 falla). Arnés final h, v, 664, 550, acostado: «NOCHE · OK».
- Paso 10 hecho. Pruebas de comportamiento que pasan por el plantel, con los argumentos del CI (registros en cap/plantel-pruebas/):
  | prueba | resultado | dura |
  |---|---|---|
  | `tests/etapa-d.mjs URL` | ETAPA D · OK (pack: 9 fotos `blob:` en el plantel; pide ≥ 3) | 3 min 35 s |
  | `tests/etapa-b.mjs URL` | 1 falla, la conocida y ajena («los mosaicos del inicio no tienen su dibujo»); la auditoría de 05-plantel y 06-titular en 390 / 1280 × oscuro / claro, sin fallas | 4 min 20 s |
  | `tests/etapa-c.mjs URL` | ETAPA C · OK (auditoría de 15-plantel en los 4 modos) | 3 min 20 s |
  | `tests/etapa-a.mjs URL 5` | OK · etapa A | 3 min 6 s |
  | `tests/ficha.mjs URL 400` | FICHA DEL JUGADOR Y DEL CLUB · OK | 8 s |
  | `tests/rediseno.mjs URL` | A, B y C bien (incluye el clic en la pestaña Plantel); falla solo la parte D del inicio (390 / 430 px), conocida y ajena | 1 min 3 s |
  | `tests/movimiento.mjs URL` | 1 falla ajena: «celular · nueva carrera: … animaciones finitas: color@en-day» (`.en-day` es de central, que otro agente está tocando ahora); el paso «celular · plantel» pasa | 42 s |
  No corrí (no pasan por el plantel o duran más de 6 minutos): motor-v3, divisiones, federacion, tactica-resultados, v3marcador y el resto.

## Bloques que quedaron afuera
| Bloque de la objetivo | Qué dato falta | Búsqueda |
|---|---|---|
| «C» de capitán en una carta de la cancha | La carrera no tiene capitán | `grep -rni "capit[aá]n\|captain" js/` → solo js/competiciones/torneo-zona.js (torneos, no la carrera). Campos del jugador en vivo (después de 4 partidos): age apps assists contract defending fitness foot goals id injWeeks injury morale name nat number pace passing personality pos potential rating shooting stamina strength transferListed vAnc vFir value wage weakFoot yc |
| Atributo «Regate» de la ficha | El jugador de la carrera no tiene regate | `ATT` en js/mc12-diseno.js:1220 son 6: pace, shooting, passing, defending, stamina, strength; `grep -n "dribbl\|regate" js/mc12-diseno.js js/core/*.js` → nada. Van los 6 que hay (Defensa y Resistencia en su lugar) |
| «Últimos 5 partidos» de la ficha (nota por partido y rival) | La nota de cada jugador se calcula al terminar el partido pero no se guarda | js/core/07-mc7-match.js:283 `rateAll(m,res)` queda en `m.ratings` y se muestra en `#ratingsList` (:309); en el jugador solo se guardan apps / goals / assists / fitness / morale / yc (:289-297); `career.history` (:281) guarda solo el resultado del equipo |

## Pedidos a la base
- css/mc12-diseno.css:24 `button:active{transform:scale(.975)}` pisa el `transform` de cualquier botón posicionado con translate dentro de un
  `.en-r` (la carta saltaba media carta y el clic se perdía). Lo neutralicé en mi hoja (`.en-s-plantel button:active`); convendría
  hacerlo una vez en la base para todo `.en-r`.
- Interletra heredada que se cuela en `.en-r`: `label{letter-spacing:.4px}` (css/mc12-diseno.css:79), `body.fx .page h2{letter-spacing:.02em}`
  (css/fifa.css:451) y el .1px de `body`. En mi raíz la puse en `normal`.
- `.en-main` trae `min-height` = alto útil sin descontar la fila de sub-pestañas `#enSub` (37 px): en compu la pantalla quedaba 37 px
  más alta que la ventana. Lo resté en mi hoja (`.en-s-plantel{min-height:calc(… - 37px)}`).
- `FX.cara` / `FX.figura` no usan las fotos que el juego ya trae en assets/jugadores/*.webp (`window.MC_FOTOS`, las que mostraba el
  `av()` de la 12.x en la lista): en la cancha y en la ficha solo sale foto si hay pack; si no, el busto. Si se quiere, es un cambio de la base.
- `MCMov.hoja` deja `transition:transform 300ms` en línea al soltar: si la hoja se esconde con `visibility`, desaparece de golpe al
  cerrarla arrastrando. Lo resolví en mi hoja con !important en la transición de bajada.
- Arnés, «resto»: `resto-plantel-lista` [h] falla `panelesRectos` (#m12Q div.kv 6.7px). Ya fallaba con el CSS de la 13.0 (probado con
  --antes inyectando el bloque viejo). La lista no es de esta corrida.
- Movimiento: `tests/movimiento.mjs` falla en «celular · nueva carrera» por `color@en-day` (central). No es del plantel.

## Decisiones
- Enfoque B en toda la pantalla (raíz `#enPl`); `#m12Q` vivo y oculto: de él se leen el elegido, suplentes / reservas y las formaciones.
- Las cartas van donde las pone `positions()` del juego (llevado a la perspectiva de la maqueta; si dos se pisan, sube la línea entera):
  por eso los extremos quedan más abajo que en la objetivo. Así las 7 formaciones salen sin cartas pisadas.
- Reservas: enlace «RESERVAS (n) ›» a la derecha del título de la tira (la objetivo no lo trae, pero la función existía); el título dice qué se ve.
- Ficha: 4.ª fila de datos «Pie malo» (estrellas) y «Perfil» (ya estaban en la 13.0); «Media» con ± desde que llegó (`vFir`);
  atributos siempre en verde con ± contra el promedio del plantel; «Forma» = últimos 5 resultados del equipo (como la 13.0).
- Barra de estado físico de la carta en 3 niveles: verde, lima `#b9cf45` (< 80) y rojo (< 60). Lima y no naranja por la auditoría de dorados.
- Lesionado / suspendido: marca roja en la carta y renglón con etiqueta en la ficha (la objetivo no lo muestra; el dato existe y ya se veía).
- Bandera: el emoji de `MC12.flag` (el juego no tiene imágenes de banderas).
- En el celular el doble clic en una carta no aplica (el primer toque sube la hoja; «Cambiar» hace lo mismo). La hoja queda abierta
  después de un cambio, con el jugador que entró.
- El promedio de «forma física» del equipo que la 13.0 ponía en la barra no va (la objetivo no lo trae; queda la barra de cada carta).
- La ✕ de la hoja va arriba a la izquierda (a la derecha está el rombo).
- La vista «Plantel» (lista) no se rediseñó (es «resto»): quedó idéntica a la 13.0.

## Pendientes
- TÁCTICAS: no es de esta corrida (tests/noche/tacticas.mjs sin tocar).
- No lo probé en un celular de verdad: todo es Chromium de Playwright (toques por CDP incluidos).
- Ventana de 601 a 900 px (tableta parada, ventana chica): hay una regla propia (ficha más ancha, atributos en una columna) y dos
  capturas sacadas (cap/plantel-768.png, cap/plantel-880.png) que NO miré en detalle.
- Modo claro: legible y sin nada roto, pero la franja del tirador de la hoja queda clara sobre la cabecera oscura (no lo ajusté).
- Apellidos de 13 letras o más siguen cortados con «…» en la carta.

# FASE 3 · RESTO (plantel lista, estadísticas, ficha, entrenamiento, academia)
## Avance
- [x] Leído: resto.md, resto-plantel.md, BRIEF, GUIA, MOVIMIENTO, cabecera fifa.js.
- [x] Línea de base arnés (h,v): plantel-lista [h] panelesRectos (#m12Q div.kv 6.7px); academia [v] barraDeAbajo, [h] pestanasArriba; ficha y entrenamiento sin fallas.
- Estadísticas del plantel: SUB.squad 'stats' → `MC12.lg('scorers')` (fifa.js:193) = la vista de goleadores de #league, que es del agente de TEMPORADA (`resto-estadisticas`, encargos/resto-temporada.md:6). No la toco.
- Paso LISTA (borrador hecho): plantel.js `lista()` pinta `#enPlL.en-r.en-main.en-s-lista` (hijo de #squad) cuando `MC12.sqMode()==='list'`; `#squad.en-ls` oculta `#m12Q` (vivo). CSS en plantel.css, sección «RESTO DEL ÁREA» al final. Falta: arnés, tamaños, claro, clics.
  Controles de la lista 12.x (mc12-diseno.js:1001-1027): fila → openPlayer(i) [se conserva]; suplente/reserva → mcPlayerMenu(i) [se conserva, panel lateral, solo h];
  .hdr: ‹ go('dashboard') [= Volver de la barra de ayuda], «Temporada 2026-27» MCTemporadas.abrir() [= enlace «Temporadas» de la pantalla Temporada];
  .bt: Equipo titular / Plantel completo [= sub-pestañas], Formaciones / Instrucciones go('tactics') [= sub-pestaña Tácticas], Alinear mejor once [= equipo titular],
  Reserva y juveniles MCCantera.abrir() [se conserva como enlace en la cabecera de Suplentes; también está en el menú del escudo del club].
- Paso FICHA (borrador hecho): enfoque A. plantel.js `fichaPag()` (lo llama area() desde FX.revisar) marca `#playerProfile .ebFi` con `en-s-ficha` + data-tema, mete la foto (FX.cara del pack o FX.foto('jugador-busto')) en `.fh` y le pone `en-dia` a `.fg`. CSS en plantel.css. Pestañas `.ftabs` = sub-pestañas; envoltura de MC12.fiTab → la elegida queda a la vista (70 px). Radar `.m12-radar` oculto (mismo dato que las barras). `.fh>.m12-av` oculto (vivo).
  Controles: 5 pestañas (MC12.fiTab), «Cambiar foto» / «Quitar foto» (.mdFoto, pack.js), Acciones: Marcar fijo (mcToggleFijo), Poner transferible (listPlayerSale), Renovar contrato (renewPlayer), Entrenamiento (MCEntreno.abrir), Volver al plantel (go('squad')).
- Paso ENTRENAMIENTO (borrador hecho): enfoque A. plantel.js `entreno()`: `#mcEnt.en-s-entreno` + data-tema; `.ea-top` += `en-p en-sh en-noche` + FX.foto('academia'); `.ea-list` += en-p; avatar 12.x de cada `.ea-pl` → `<span class="en-th">FX.figura</span>`. `.hdr` oculto.
  Controles (etapa-a.js:430-470): Entrenar / Recuperar (MCEntreno._tab), por fila Entrenar (_ent) / Recuperar (_rec) / ★ Especial (_esp → ventana con VER VIDEO / USAR GEMAS / CANCELAR).
- Paso ACADEMIA (borrador hecho, piloto en-capa): cantera.js 17623 → 17612 B (sin el svg `L`/`IC.atras`; FX perezoso `X=()=>window.FX`, cantera.js carga ANTES que fifa.js). `ebPan en-capa`, `.ebIn.en-s-academia[data-tema=fijo]` > FX.cabCapa('academia','Reserva y juveniles','Cantera nivel N','MCCantera.cerrar()', 3×FX.kpi) + `.en-subs[role=tablist]` + paneles `.en-p` con `.en-lh/.en-lr`.
  Problemas del patrón: (1) en vertical con datos en `.en-rt` la cabecera crece y `.bk` (centrado al 50 %) cae sobre los datos → en mi hoja `.bk{top:12px}` y `.en-rt{margin-left:-42px}`; (2) `.en-subs{padding:8px 12px 10px}` del tramo PORTADO de plantel.css se cuela en toda fila `.en-subs` de capa → `.en-subs:not(.en-p){padding:0}` en mi hoja; (3) cantera.js se carga antes que fifa.js: FX hay que pedirlo al dibujar.
- Arnés resto (plantel-lista, ficha-jugador, entrenamiento, academia) h,v: NOCHE · OK (academia ya no falla barras: patrón en-capa).
- Tamaños 664 / 550 / acostado y claro h,v: capturas en tmp-plantel/t/ (script tmp-plantel/tam.mjs), miradas. Ajustes: ficha .fh += en-noche (en claro la cabecera con foto queda de noche); «Volver al plantel» medía 180 px de alto (flex-basis en columna) → corregido.
- Ficha de jugador de otro club (#sheet .mc4-modal, mcFichaJugador): re-estilada en plantel.css (posición texto amarillo, media en recuadro, barras finas, sin radar). Ficha del club (mcFichaClubHTML) se ve dentro de Mundo → Clubes, que ya re-estiló TEMPORADA: no la toqué.
- Paso CLICS hecho (tmp-plantel/clics.mjs, 1280x720 y 390x844, todo OK, 0 errores de JS): lista (sub-pestaña, fila → ficha, suplente → mcPlayerMenu, «Reserva y juveniles» → capa, volver a Equipo titular) · ficha (5 pestañas visibles de a una, foto + rombo, Cambiar foto clickeable, transferible, fijo, renovar, entrenamiento, volver) · entrenamiento (sub-pestaña, Entrenar 3/3→2/3, Especial → ventana VER VIDEO, Recuperar pestaña y fila 3/3→2/3) · academia (4 pestañas, juvenil → reserva, ceder → clubes, cancelar, ceder de verdad, primera ↔ reserva, barras del armazón a la vista, volver por barra de ayuda / flecha del celular, pestaña PLANTEL cierra y navega).
- Pruebas de comportamiento (registros en tmp-plantel/pruebas/): ficha.mjs 400 → OK (14 s) · rotacion.mjs → OK (1 min 28 s) · etapa-c.mjs → 2 fallas AJENAS (01-calendario-marcado: rayas amarillas SPAN.cbx, 1280 oscuro y claro; calendario = TEMPORADA); las capturas 12-15 (juveniles, reserva, ceder, plantel) sin fallas (3 min 54 s) · etapa-b.mjs → (ver abajo).
- Arnés objetivo plantel + tácticas (h, v, 664, 550, acostado): NOCHE · OK. Actualicé tests/noche/plantel.mjs (es la ficha de mi área): la vista lista ahora tiene que mostrar #enPlL (no #m12Q). Pedido del orquestador: sumé comprobación geométrica de la tira de suplentes (rótulo arriba de las cartas; primera carta pegada al borde izquierdo interior ≤ padding + 2).
- Saqué de mi hoja dos reglas muertas del #m12Q (grilla de la lista 12.x y barra lima `.ft em.md`).

## FASE 3 · Contenedores del DOM heredado SIEMPRE ocultos
- `#m12Q` (lista y equipo titular): oculto en las dos vistas (`#squad.en-ls` / `#squad.en-xi`). Vivo: de él se leen elegido, suplentes/reservas, formaciones.
- `#playerProfile .ebFi .fh>.m12-av` (avatar 12.x), `.m12-radar` (ficha propia y ventana de otro club), `.fg small`.
- `#mcEnt .hdr`; en cada `.ea-pl` el avatar 12.x se reemplaza por `.en-th` (no queda).

## FASE 3 · PODA (hojas compartidas; lo hace el orquestador)
- css/mc12-diseno.css: todas las reglas que solo apuntan a `#m12Q …` (149 líneas con #m12Q; las compartidas `#m12Q,#m12T` también están muertas porque #m12T queda oculto por tácticas): la lista y el equipo titular 12.x nunca se ven. OJO: `body.m12-on #squad>*:not(#m12Q)` (:1460) oculta lo ajeno de #squad: revisar que no oculte #enPl/#enPlL (hoy se ven porque la base deja ver las raíces en-r).
- css/fifa.css:648 `#m12Q .tt`, `#m12Q .tabs1`, `#mcEnt .tt`: #m12Q ya está oculto entero; `#mcEnt .tt` sigue sirviendo solo si .tt existe (no: el entrenamiento usa .hdr + M.TOP → .tt dentro de hdr(); se oculta con .hdr en mi hoja) → muerta.
- css/etapa-b.css:247-266 (`.ea-top … .ea-pl.foco`, re-tema 12.x del entrenamiento con !important): pisado entero por plantel.css.
- css/etapa-a.css:37-71 (pantalla de entrenamiento `.ea-top`…`.ea-b:disabled` + @media 520): pisado por plantel.css (mi hoja ya trae display/alto de lo que hace falta). NO podar 1-33 (ventana de cambios del partido) ni 73+ (video).
- css/etapa-b.css:57-70 y 72-91 (`.ebFi` ficha 12.21): pisado por `.en-s-ficha`. CONSERVAR :71 `.ebFi .fp{display:none}.ebFi .fp.on{display:block}` (las pestañas dependen de eso).
- css/etapa-c.css:92-95 (`.ecJ2`, `.ecJ2.cab`, `.ecJ2 .pt/.acs`, @media): solo los usaba cantera.js → muertos. `.ecKpi/.ecTabs/.ecJug/.ecBox/.ecNota/.ecLst/.ecIt/.ecBtn` siguen en uso (internacional.js, competiciones.js, federacion.js): no podar todavía.
- js/plantel/ficha.js css() (estilo `#mc4css`): `.mc4-st`, `.mc4-est`, `.mc4-nota`, `.mc4-fijo` en colores 12.x quedan pisados en la ficha propia y en la ventana; siguen sirviendo en la ficha del club (Mundo). Sin podar.
- etapa-b.mjs 1.ª corrida: fallaba la auditoría en 10-ficha-atributos (barras `.m12-bar i.a` naranja = «dorado» + «raya»). Arreglado: nivel medio en lima #b9cf45 (como la barra de las cartas). Reintento en curso.

## FASE 3 · Bloques que quedaron afuera
- Ninguno nuevo: las 4 pantallas muestran solo datos que ya mostraba la 12.x/13.0. (Lista: la columna POT no se agregó porque la lista vieja no la tenía; el dato existe.)

## FASE 3 · Pedidos a la base
- Patrón en-capa (academia, piloto): en vertical, si la cabecera FX.cabCapa lleva datos en `.en-rt`, crece y la flecha `.bk` (top:calc(50% - 16px)) cae sobre los datos → fijarla arriba (top:12–14px) y dejar que `.en-rt` use todo el ancho (hoy padding-left 56px). Lo resolví en mi hoja con `.en-s-academia`.
- cantera.js (y otras capas de etapa-c) se cargan ANTES que js/fifa/fifa.js: FX hay que pedirlo al dibujar (`window.FX`), no al cargar.
- css/en/plantel.css tramo PORTADO trae `.en-subs{padding:8px 12px 10px}` sin prefijo (la tira de suplentes de la maqueta): pisa toda fila `.en-subs` de capa. Lo neutralicé con `.en-subs:not(.en-p){padding:0}` (después de PORTADO:FIN); conviene renombrar la tira en la maqueta portada.
- `.en-kpi small` no lleva mayúsculas en la base (en fichajes vienen escritas así): lo puse en mi hoja para la academia; quizás va en la base.
- FX.cara/figura no usan las fotos de assets/jugadores (las del av() 12.x): la lista y el entrenamiento pasan a mostrar el busto si no hay pack (antes mostraban la foto real del archivo). Si se quiere conservar, es un cambio de FX.figura.

## FASE 3 · Decisiones
- Lista: tabla de la guía (foto, jugador + zona/lesión, POS en amarillo, edad, físico % en verde/naranja/rojo como texto, GRL en .en-ovb, valor). Panel lateral solo en horizontal: club + GRL del equipo + valor / edad promedio / salarios; Suplentes y Reservas (fila → mcPlayerMenu). En vertical el panel del club va arriba (3 datos en fila) y Suplentes no va (los mismos jugadores están en la lista con su zona; cambiarlos se hace desde Equipo titular).
- Lista: de la barra .bt 12.x solo queda «Reserva y juveniles» (enlace en la cabecera de Suplentes); Formaciones / Instrucciones / Alinear / Equipo titular / Plantel completo ya están en las sub-pestañas y en Equipo titular. La cabecera .hdr 12.x (‹, «Temporada 2026-27») no va: Volver de la barra de ayuda y el enlace Temporadas de la pantalla Temporada.
- Ficha: enfoque A (las pruebas exigen .ebFi .fp visibles y .mdFoto button clickeable). Sin radar (mismo dato que las barras). Barras: verde / lima / rojo.
- Entrenamiento: enfoque A (etapa-a.js no es mío); cabecera = .ea-top re-estilada + FX.foto('academia'); Entrenar/Recuperar = sub-pestañas.
- Academia: «Ceder» abre la lista de clubes dentro del mismo panel; la pestaña activa sigue marcada (como la 12.x).

## FASE 3 · Pendientes
- Ficha del club (mcFichaClubHTML, js/plantel/ficha.js) se ve en Mundo → Clubes (área TEMPORADA, ya re-estilada allá): no la toqué.
- css/en/plantel.css creció ~28 KB (perezosa, no cuenta en el arranque).

## FASE 3 · Cierre
- en-subs: reglas PORTADO (css/en/plantel.css 10-14, 22-24) acotadas a `.en-p.en-subs`; parche `.en-subs:not(.en-p){padding:0}` borrado.
- tests/noche/plantel.mjs: chequeo geométrico de la tira de suplentes (h y v) agregado.
- Arnés --solo=plantel,alineaciones,tacticas --tam=h,v --sin-resto → NOCHE · OK; comparar-plantel-h/v.jpg revisado: SUPLENTES arriba, cartas a la izquierda, tamaño correcto.
- Arnés resto (lista, ficha, entrenamiento, academia) h,v → NOCHE · OK.
- etapa-b run2: auditorías OK; 1 error JS transitorio ajeno («Unexpected token '}'» 1280/oscuro).
- Tamaños finales: plantel.js 27204, plantel.css 45096, cantera.js 17612, ficha.js 20806.
