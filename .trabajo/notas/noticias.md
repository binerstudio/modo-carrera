# Notas · área noticias (pantalla: noticias)

## Avance
- [x] 1. Mapa (abajo)
- [x] 2. Implementado: render() nuevo en js/etapa-d/noticias.js (raíz #news > .en-r.en-main.en-s-noticias), foto() y tablas FT/TG
      (foto y color de etiqueta por tipo de nota). Borrados posteo() y el bloque HEREDADO de css/en/noticias.css; IC.atras (sin uso).
      Peso del JS: 33974 → 33978 bytes. CSS del área: 9554 → ~6.6 KB.
- [x] 3. Comparado h/v con rects (herramientas/nt-medir.js + nt-cmp.sh): fecha, Avanzar, categorías, grilla, notas, posteo,
      cabecera, foto, contadores coinciden al píxel salvo datos (largo del texto) y la hora del posteo (corrida por «siguiente»).
- [x] 4. 664 / 550 / acostado: OK (arnés y miradas a 550 y acostado).
- [x] 6. Clics reales (herramientas/nt-clics.mjs, 1280x720 y 390x664): 5 categorías, nota → pasa al posteo, siguiente, posteo →
      hoja .ndHoja, «Ver más» de la hoja → league, Avanzar → previa (match, fase pre), Enter en el posteo → hoja. Sin errores JS.
- [x] 8. Ficha tests/noche/noticias.mjs reescrita (bloques + revisar con fecha, Avanzar amarillo, categorías solo en h, notas con
      foto y etiqueta, 2x2 en h / lista en v, orden vertical, posteo). Arnés OK en h, v, 664, 550, acostado.
- [x] 9. Claro: cap/nt-claro-h.png y nt-claro-v.png legibles (posteo y notas quedan «de noche»; símbolo del avatar forzado blanco).
- [x] 10. etapa-d.mjs OK (pack: noticias 1 imagen blob, grafico con blob; auditoría) y etapa-c.mjs OK.
- Movimiento: MCMov.marcador(.en-cats) después de pintar; la entrada es la por defecto (no se escalona al cambiar de categoría).

## 1. Mapa
- Dibujo hoy: `js/etapa-d/noticias.js` render() pinta `#news` (section.page creada en js/mc12-diseno.js:225) con `.ndPortal.ndFc`.
  Lo llaman: el gancho de go('news') (noticias.js:258) y MC12.renderNews = render (mc12-diseno.js:434 afterGo).
  Pestañas de categoría → MCNoticias.tab(t). Sub-pestañas Finanzas/Noticias/Ajustes las pinta el armazón (#enSub, fifa.js:136).
- Controles 13.0:
  - Avanzar (.ndAvz) → FX.avanzar() (o openMatch)
  - Correo (.ndMail) → go('board')
  - Categorías Portada/Mi club/Mercado/Competiciones/Mundo → MCNoticias.tab(k)
  - 4 tarjetas (.ndCard) y lista (.ndFila, notas 5..40) → MCNoticias.elegir(id) (pasa la nota al posteo)
  - Posteo (.ndPost) → MCNoticias.ver(id) (hoja .ndHoja con «Ver más» → v.go)
  - Siguiente (.ndSig) → MCNoticias.elegir(siguiente); puntos .fx-dots (solo indicador)
- Datos por bloque de la objetivo:
  - Fecha grande: hoy() (noticias.js:180, 3 días antes del próximo partido, como central). Sub: temporada · fecha c.round · club.
  - Categorías: TABS (noticias.js:174).
  - Notas 2×2: todas() + filtro por cat; foto por tipo (t de la nota); etiqueta = v.kick; titular v.tit; renglón = v.txt · hace(v).
  - Posteo: cuenta fija «Diario de la Carrera» (13.0), «@DiarioCarrera · kick», hace(v) (noticias.js:181), texto tit + txt,
    foto por tipo (o la del pack del club si la hay: MCPack.imagenClub, lo exige etapa-d.mjs:181), marcador con escudos si es
    resultado (g.k==='marcador'), si no los escudos de clubesDe(v); contadores num(...) de la 13.0 (noticias.js:190).
- Pruebas: etapa-d.mjs:181 `#news img[src^="blob:"]` ≥1 con pack (D); etapa-d.mjs:182 MCNoticias.grafico con blob; etapa-d:112
  `#clubNews .ndFila` (inicio(), no es mi pantalla pero usa grafico → grafico se queda). Nada en Playwright hace clic en #news.
  tests/noche/noticias.mjs (mía) leía .ndPost/.ndMast/.ndAvz: se pasa a los selectores nuevos.
- Enfoque B: render nuevo dentro de #news (raíz en-r). El portal viejo .ndFc deja de existir (no lo lee ninguna prueba de
  comportamiento): no queda DOM heredado oculto; se borra su CSS (bloque HEREDADO de noticias.css) y posteo().

## Bloques que quedaron afuera
- Ninguno entero. La objetivo muestra «sanción» como tipo de nota: el juego no genera noticias de sanción (tipos de vista() en
  js/etapa-d/noticias.js:44-80: R G S T M X U I K C N A O F V P; ninguno de suspensiones), así que esa foto no aparece nunca.
- Contadores (comentarios / compartidos / me gusta) y «hace N h»: no los calcula el juego; son los mismos números derivados del
  id que ya mostraba la 13.0 (noticias.js num(...) y hace(), :181). Se conservan tal cual (no es lógica nueva).
- Contenedores heredados SIEMPRE ocultos: ninguno; el portal viejo (.ndPortal.ndFc, .ndIzq/.ndDer/.ndLead/.ndGrid/.ndCard/
  .ndLista/.ndSig/.ndMail/.ndVacio dentro de #news) ya no se dibuja. Sigue vivo: .ndFila/.ndG en #clubNews (inicio()) y .ndHoja (ver()).

## Pedidos a la base
- css/etapa-d.css (se carga al arranque): ya no se usan .ndPortal, .ndMast, .ndLead, .ndGrid, .ndCard, .ndVacio (líneas 35-50, 55).
  Se pueden podar (quedan en uso .ndFila, .ndG*, .ndHoja/.ndCaja, .ndAviso, .ndK, .ndTx). No es mi archivo: no lo toqué.
- La hoja de la noticia (.ndHoja, ver()) conserva su estilo 13.0 (css/etapa-d.css); no tiene objetivo propio.

## Decisiones
- Si el pack tiene fotos del club de la nota, va esa foto (img.en-ph.en-pk) en lugar de la de la guía, como hace FX.figura con
  los jugadores; además lo exige etapa-d.mjs:181 (#news img[src^="blob:"]).
- «Siguiente» (13.0 .ndSig) queda como chevron chico en la cabecera del posteo: sin él no se llega en horizontal a las notas 5+
  (la grilla muestra 4). Los puntos .fx-dots se fueron (solo indicaban).
- El renglón del último correo (.ndMail → go('board')) no va: la objetivo no lo tiene y se llega por Bandeja / Finanzas.
- Vertical: sin categorías (como la maqueta); con Portada se ven todas las notas en la lista.
- Titular de cada nota en una línea con puntos suspensivos (la objetivo es de una línea; el texto completo está en el posteo y la hoja).
- Etiquetas: lesión / despido / descenso / mala racha en rojo; mercado, títulos en amarillo; prensa y selecciones en azul; el resto gris.
  Fotos: resultado/goleada/racha/récord → gol, mercado → fichajes, lesión → lesion, título/ascenso → victoria, despido/descenso/
  mala racha → derrota, selecciones/convocatoria → selecciones, ascensos y descensos de otra liga → calendario, conferencia → prensa.

## Pendientes
- Infraestructura no aparece en #enSub (lo pinta el armazón con el mapa SUB de fifa.js:136): es de la base.
- Con un estado de categoría elegido en horizontal y pasando a vertical, la lista queda filtrada sin categorías a la vista (borde).
