# movimiento — notas de avance

## Estado al retomar (corrida 2)
- css/movimiento.css y js/movimiento.js eran solo la cabecera (347 y 250 bytes). tests/movimiento.mjs no existía.
  El trabajo de la corrida anterior NO quedó en el árbol: se empezó de cero.
- index.html ya carga css/movimiento.css (data-tema="fijo") y js/movimiento.js (id="mc-mov") en las líneas 398-399.

## Avance (todo hecho y comprobado; corrida 2 + continuación)
- [x] 1. BANDERA: MC_MOV_OFF (explícita manda; webdriver → 1), html.mc-mov, MCMov.on() (apagado también con el interruptor
      del usuario; «reducir movimiento» del sistema no apaga: deja solo fundidos).
- [x] 2. css/movimiento.css (10,3 KB): valores, base de celular, toque, hover, marcador, interruptor, aro, vista vieja,
      ventana / hoja, avisos, reducido.
- [x] 3. js/movimiento.js (28,8 KB): MCMov completo (contrato §4b + precargar), go envuelto, hoja, avisos, momentos, papelitos.
- [x] 4. tests/movimiento.mjs: 24 pasos, 39 s, pasa. Paso agregado en .github/workflows/pruebas.yml (después de noche.mjs).
- [x] 5. Comprobación: tests/movimiento.mjs ✓ · tests/etapa-a.mjs … 5 con el movimiento apagado ✓ (171 s, fallas []) ·
      ráfagas en cámara lenta miradas: pestaña 1280x720, 390x844 y 844x390; ventana 1280x720; hoja 390x844 (abre y cierra);
      inicio→central; previa en celular; aviso. Campos a 16 px en 390x664 y 375x550: ninguna pantalla se desborda.
- Corrección de la continuación: en celular acostado la vista vieja se achicaba al 57 % (currentCSSZoom de un nodo
  oculto da 1; ahora se lee con la capa ya a la vista). Queda cubierto por el punto 5 de la prueba.

## Bloques que quedaron afuera
- Ninguno del encargo. `MCMov.precargar` existe pero nadie lo llama todavía (lo llaman las pantallas).

## Pedidos a la base
- PESO AL ABRIR: `tests/carga-movil.mjs … 9000 5350` está en el límite (medí 5351 KB ✗ y, después de recortar comentarios,
  5350,0 KB con herramientas/peso.mjs). El movimiento suma 39,1 KB (la maqueta de referencia ya pesaba 22). Decide el
  orquestador: subir el límite, o autorizar un cuarto archivo perezoso (los «momentos fuertes» + papelitos son 5,2 KB y
  solo hacen falta en la carrera), o recortar el bloque «HEREDADO 13.0» de css/fifa.css cuando el armazón termine.
- Barra de abajo real (`nav.nav` en vertical): margen seguro del iPhone = alto + padding juntos (yo solo lo puse en las
  clases de la maqueta .en-bnav / .en-dock / .en-selb / .en-fbt).
- Barras fijas dentro de una pantalla: usar .en-dock / .en-fbt / .en-selb / .en-bnav o [data-en-fijo] (así solo se funden).
- Pantalla con entrada propia: llamar MCMov.entrar / MCMov.momento dentro del render (sincrónico, durante go) o poner
  data-en-mov="propio" en la .page; si no, se suma la entrada por defecto.
- Pestañas segmentadas / días: llamar MCMov.marcador(cont) después de pintar (solo nav.nav, #miH .fx-tabs y #enSub van solos).

## Decisiones
- Cambio de pantalla SIN clon: el mismo nodo .page viejo queda encima (.en-sale, fixed, inert, 170 ms) → nunca hay ids
  repetidos ni dos .page.active.
- Marcador: <i class="en-ind"> primer hijo del contenedor; copia el aspecto de la pestaña activa (fondo, borde de abajo o
  sombra interior) y la pestaña activa queda transparente mientras el marcador existe. Si el aspecto activo se dibuja
  solo con un pseudo-elemento, no hay marcador (queda como siempre).
- Ventana / hoja / avisos: entrada y salida por CSS (@starting-style + allow-discrete; sin soporte, solo la entrada).
  closeModal() no se toca.
- Campos ≤600 px: font-size:max(16px,1em)!important (el iPhone no hace zoom). Los select de tácticas y plantel quedan
  más anchos (112→150 px, 136→170 px), siempre dentro de la pantalla.
- Hover de mosaicos: scale + filter:brightness (única excepción a «solo transform/opacity», viene de la maqueta).

## Pendientes
- iPhone real: nada de esto se probó en un teléfono (gesto de la hoja, margen seguro, :active).
- Los «momentos» (previa, final, gol, fichaje, sorteo, campeón, logro) esperan las clases de la maqueta; solo la previa
  se vio en captura. Los demás se prueban cuando existan las pantallas.
- Pasada final con la skill review-animations sobre toda la app, cuando terminen las pantallas.
