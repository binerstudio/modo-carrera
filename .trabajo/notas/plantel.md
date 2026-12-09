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
