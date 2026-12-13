# Notas · área «plantel» · pantalla TÁCTICAS (#tactics)

## Avance
- [x] 1. MAPA (abajo)
- [x] 2. Implementar: FXP.tacticas en js/fifa/plantel.js (raíz #enTa en #tactics; FXP.plantel llama a los dos porque FX.revisar solo llama FXP.plantel); carta() con clic configurable; css/en/plantel.css: reglas compartidas con :is(.en-s-plantel,.en-s-tacticas) + sección TÁCTICAS al final. Mentalidad: 5 botones a 12px, en el celular «Muy …» en 2 renglones.
- [x] 3. Comparar h y v: sonda de rectángulos (herramientas/tac-medir-maq.js vs tac-medir-juego.js): barra, cancha (732x482 / 370x430), césped, cartas 62x79 / 46x57, plan de juego, cabecera 78, segmentado 420x35, deslizadores 420x29 (barra 258x4), chips, botones 206x40 iguales al px. Diferencias: .en-car 69 vs 54 (la descripción real del estilo es más larga: 2 renglones), ubicación de las cartas (positions() del juego, como en el plantel). Recortes cap/tac-z-der.png, tac-z-izq.png.
- [x] 4. Tamaños reales: arnés h,v,664,550,acostado OK. En 375 «Alinear mejor once» partía en 2 renglones → 13px y padding 8 en vertical. Ventana 601–900 (768x1024): una columna como el plantel (cap/tac-768.png). 7 formaciones sin cartas pisadas ni fuera en 1280x720, 390x844, 375x550, 844x390, 768x1024 (herramientas/tac-form.js).
- [x] 5. Lo que no se calcula: Con balón / Sin balón, capitán, Restablecer → afuera (ver abajo).
- [x] 6. Funciones con clic real (herramientas/tac-funciones.mjs, 1280x720 y 390x844, todo OK, sin errores JS): sub-pestaña → tactics; formación (select) → setFormation; carta + otra carta → selectSpot intercambia (el juego abre su «ADVERTENCIA DE POSICIÓN» → CONFIRMAR CAMBIO, la hoja se ve bien encima, cap/tac-aviso-390.png); Alinear mejor once; Guardar táctica → aviso «Cambios aplicados»; estilo ›; mentalidad Muy ofensiva (80); instrucción Juego por bandas (width 80 y el deslizador muestra 80); deslizador con clic en la barra (Ritmo 25, tempo Bajo) y arrastrado (Presión 90); #m12T .tk svg.ea-cam vivo y oculto; Equipo titular y vuelta; en reposo 0 repintados.
- [x] 7. Movimiento: mentalidad = segmentado con MCMov.marcador (los botones cambian de estado en el lugar, sin repintar, así el marcador se desliza: probado con movimiento prendido, 169→252 px, herramientas/tac-mov.mjs). Deslizadores SIN MCMov.barras (son controles: al mover uno se repinta el plan y crecerían todos de nuevo). Entrada: la de defecto.
- [x] 8. Ficha del arnés tests/noche/tacticas.mjs: bloques + revisar (viejo oculto con sus camisetas, barra, cancha, 11 cartas, cabecera solo en h, estilo, 5 mentalidades, 4 deslizadores = valores del juego, instrucciones, botones al pie; clics reales en flechas, mentalidad, instrucción, deslizador (fill), carta elegir/soltar, Guardar; deja la táctica como estaba). pasos pone deslizadores 80/80/55/65 con xSlide (dos instrucciones prendidas, como la objetivo).
- [x] 9. Modo claro: cap/tac-claro-h.png, tac-claro-v.png: plan de juego en panel claro con texto oscuro, mentalidad / chips / botones legibles; cancha, cartas y cabecera quedan «de noche». Nada roto.
- [x] 10. Pruebas (registros en cap/tac-pruebas/): `etapa-a.mjs URL 5` → OK · etapa A (2 min 59 s; lee #m12T .tk svg y va a tactics en el partido) · `etapa-b.mjs URL` → solo la falla conocida y ajena («los mosaicos del inicio no tienen su dibujo»); auditoría de 07-tacticas en 390/1280 × oscuro/claro sin fallas (3 min 42 s) · `movimiento.mjs URL` → OK (42 s). Arnés plantel + tacticas en h, v, 664, 550, acostado → NOCHE · OK. La ficha detecta roturas (--antes que anula MC12.tIns / MC12.tStyle → 2 fallas).
- [x] 11. Cierre

## 1. MAPA
### Cómo se dibuja hoy
- `tacBuild()` (js/mc12-diseno.js:1037-1060) escribe `#tactics > #m12T.m12x > .w`: `.hdr` (volver, club, Temporada) + `.g2.t1`
  (`.pn.xi`: título + select de formación + `.pt.tp` cancha con 11 `.tk` (camiseta SVG `MCCamisetaSVG`, apellido, barra física, rol) + `.hint`;
  `.sd`: `.pn.es` estilo con flechas y puntos, `.pn.aj` mentalidad (select 5) + 4 deslizadores) + `.g2.t2` (`.pn.ins` 6 instrucciones,
  `.pn.pj` instrucciones por jugador) + `.ab` (Alinear mejor once, Aplicar cambios).
- Lo llaman: `after('go')` si la activa es tactics (mc12-diseno.js:1116) y `after('renderTactics')` (:1115); `MC12.tac()` (:1061).
- FX.revisar() (js/fifa/fifa.js:277) solo llama FXP.plantel → mi render de tácticas se cuelga de ahí (FXP.plantel llama a los dos).

### Controles (lista completa) → función
| # | Control | Llama a |
|---|---|---|
| 1 | Selector de formación (7 FORMS, rótulo «4-3-3 Equilibrado») | `setFormation(v)` |
| 2 | Ficha de la cancha (clic: elegir; 2.º clic en otra: intercambia) | `selectSpot(i)` (06-mc7-core.js:179) |
| 3 | Estilo ‹ › | `MC12.tStyle(-1/1)` |
| 4 | Puntos del estilo (6) | `xStyle(nombre)` |
| 5 | Mentalidad (select de 5: 20/35/50/65/80) | `xSlide('mentality',v);MC12.tac()` |
| 6 | 4 deslizadores (Presión pressing, Anchura width, Líneas depth, Ritmo rhythm) | oninput pinta; onchange `xSlide(k,v);MC12.tac()` |
| 7 | 6 instrucciones (Presión Alta, Salida Jugada, Juego por Bandas, Bloque Bajo, Línea Adelantada, Juego Rápido) | `MC12.tIns(k,v)` |
| 8 | Instrucciones por jugador ‹ › | `MC12.tPl(±1)` |
| 9 | Cambiar jugador / Ver ficha | `mcPlayerMenu(PI)` / `openPlayer(PI)` |
| 10 | Alinear mejor once | `autoLineup();MC12.tac()` |
| 11 | Aplicar cambios | `xApply()` (save + aviso) |
| 12 | .hdr: volver / Temporada | `go('dashboard')` / `MCTemporadas.abrir()` |

### De dónde sale cada bloque de la objetivo
| Bloque | Dato real |
|---|---|
| Selector de formación | `FORMS` + `career.style` (mc12-diseno.js:997,1046) → control 1 |
| Con balón / Sin balón | NO EXISTE (grep «balón»/«posesion» en js/: no hay táctica con/sin pelota; `career` solo tiene formation, style, mentality, width, depth, pressing, rhythm) → afuera |
| Cancha 11 cartas | igual que plantel: positions, slotLabel, effRating, fitness, FX.cara; «C» capitán no existe |
| Cabecera Plan de juego (foto tacticas, «4-3-3 · Equilibrado») | career.formation, career.style |
| Estilo con flechas (nombre + descripción) | `STY` (mc12-diseno.js:998) → control 3 |
| Mentalidad en 3 opciones | real: 5 niveles (MENT, :1035) → segmentado de 5 |
| 4 deslizadores con valor | career.pressing/width/depth/rhythm (Línea defensiva = depth) |
| Instrucciones (activas en amarillo) | TI (:1033) con su regla de activo → control 7 |
| Restablecer | NO EXISTE función de restablecer táctica (grep restablec/reset: solo sReset de ajustes) |
| Guardar táctica | `xApply()` (control 11) |

### Qué tocan las pruebas
- `#m12T .tk svg` (D, etapa-a:156-160: camisetas `ea-cam` del club) → #m12T queda vivo y oculto.
- `go('tactics')` (etapa-a:154,170; etapa-b:74 auditoría 07-tacticas). Nada con clic real.

### Enfoque
- B: raíz `#enTa.en-r.en-main.en-s-tacticas` hija de `#tactics`; #m12T vivo y oculto (de él se leen formaciones y el elegido `.tk.sel`).

## Bloques que quedaron afuera
| Bloque de la objetivo | Qué falta | Búsqueda |
|---|---|---|
| «Con balón / Sin balón» (segmentado de la barra) | El juego no tiene táctica distinta con y sin pelota: no hay nada que mostrar ni a qué llamar | `grep -rniE "con bal[oó]n|sin bal[oó]n|withBall|inPossession" js/` → nada. La táctica de la carrera es solo formation, style, mentality, width, depth, pressing, rhythm (js/mc12-diseno.js:1039; xSlide en js/core/04-mc6-ui-js.js:42) |
| «C» de capitán en la carta | La carrera no tiene capitán | igual que en el plantel: `grep -rni "capit[aá]n\|captain" js/` → solo js/competiciones/torneo-zona.js |
| Botón «Restablecer» | No hay función que vuelva la táctica a sus valores | `grep -rni "restablec\|reset" js/core js/mc12-diseno.js` → solo `sReset` (ajustes, js/core/04-mc6-ui-js.js:82). En su lugar va «Alinear mejor once», que es de esta pantalla (ver Decisiones) |

## Pedidos a la base
- FX.revisar() (js/fifa/fifa.js:277) solo llama a FXP.plantel: tácticas se pinta desde ahí (FXP.plantel llama a plantel() y a tacticas()). Si la base prefiere, que revisar llame también FXP.tacticas.
- `css/mc12-diseno.css:1460` oculta todo hijo de #tactics que no sea #m12T: lo pisa la regla común de fifa.css para `.page>.en-r` (anda).

## Decisiones
- Enfoque B: raíz `#enTa.en-r.en-main.en-s-tacticas` hija de `#tactics`; #m12T vivo y oculto (`#tactics.en-ta>#m12T{display:none}`): de él se leen formaciones, estilo y su descripción, mentalidades, deslizadores (con su clave en el onchange) e instrucciones con su estado → no se duplica nada de la lógica.
- Misma cancha, mismas cartas y misma ubicación (lugares()) que el equipo titular; las reglas compartidas en css/en/plantel.css van con `:is(.en-s-plantel,.en-s-tacticas)`. La carta no tiene doble clic acá: el clic es selectSpot (elegir / intercambiar, con el aviso de posición del juego).
- Mentalidad: el juego tiene 5 niveles (no 3) → segmentado de 5, a 12px; en el celular «Muy defensiva / Muy ofensiva» en 2 renglones dentro del mismo alto (35).
- Deslizador «Líneas» de la 12.x se rotula «Línea defensiva» (es `depth`, que fija career.line). Sin «%», como la maqueta.
- Instrucciones: las 6 del juego con su texto en minúscula de oración («Presión alta»), como la maqueta.
- Botones: «Guardar táctica» = xApply() (lo que era «Aplicar cambios»); en el lugar de «Restablecer» (no existe) va «Alinear mejor once» (autoLineup + MC12.tac), que estaba en esta pantalla.
- No van (la objetivo no los trae y se llega por otro camino): «Instrucciones por jugador» (Cambiar jugador = mcPlayerMenu y Ver ficha = openPlayer: están en la ficha del Equipo titular), los puntos del estilo (las flechas recorren los 6), la cabecera de la 12.x (volver: barra de ayuda / pestañas; «Temporada» = MCTemporadas.abrir: queda en la cabecera de la liga, mc12-diseno.js:897, como ya decidió el plantel), y la ayuda «Tocá dos jugadores…».
- Ficha del arnés: pasos pone valores de ejemplo con xSlide (como el plantel elige una carta) y salir los vuelve a 50.

## Pendientes
- No probado en un celular de verdad (todo Chromium de Playwright).
- Las cartas quedan donde las pone positions() del juego (los extremos más abajo que en la objetivo), como en el plantel.
