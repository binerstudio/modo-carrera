# Etapa C · contenido y mundo vivo (12.22.0)

Rama `mc-c`, creada desde `mc-b`. No se pasó nada a `main`. Las carreras guardadas siguen abriendo igual: los datos
nuevos (competiciones de selecciones, reserva, juveniles, cedidos, selección que dirigís) se crean solos la primera vez
que hacen falta, y al abrir la 12.22.0 se hace la copia automática "Antes de actualizar a la versión 12.22.0".
Mismo criterio de diseño de la Etapa B: una sola fila de pestañas por pantalla, paneles planos, dorado solo en la acción
principal, celular y compu, oscuro y claro.

## 1) Calendario
- Cada fecha pendiente tiene una casilla: al marcar una, quedan marcadas todas las anteriores. La barra de abajo dice
  cuántas fechas son y simula todas de una vez (con las mismas reglas que jugar fecha por fecha: lesiones, sanciones,
  copas, mercado de invierno y fechas internacionales).
- Tocar un rival abre su ficha: posición en la tabla, forma (últimos 5), goleadores y GRL del once, con el botón
  "Simular hasta esta fecha" (simula las anteriores y deja ese partido para jugarlo).

## 2) Otras ligas y competiciones
Liga › "Otras ligas y competiciones": cualquier liga y copa del juego (279 en total) con tabla, resultados por fecha y
estadísticas (goleadores y asistencias). Las ligas que no jugás se calculan con los mismos resultados que usa el juego
para su tabla final (la prueba verifica que el primero coincide). Las copas muestran grupos y cuadro.

## 3) Internacional (selecciones)
Liga › "Internacional", con tres pestañas: Competiciones, Mi selección y Ranking.
- **Mundial** (48 selecciones, 12 grupos de 4, pasan 1º, 2º y los 8 mejores 3º, 32avos, 104 partidos), **Eurocopa**
  (24, 6 grupos, octavos con los 4 mejores 3º), **Copa América** (16, 4 grupos, cuartos), **Copa Africana** (24),
  **Copa Asiática** (24), **Copa Oro** (16) y **Copa de Naciones de la OFC**, en sus años y meses reales y con sedes
  reales cuando se conocen.
- **UEFA Nations League**: ligas A a D, cuartos ida y vuelta, Final Four, ascensos y descensos.
- **Eliminatorias**: al Mundial por confederación (CONMEBOL todos contra todos, UEFA por grupos con repechaje, CAF,
  AFC, CONCACAF y OFC) y a la Eurocopa, con repechaje intercontinental.
- Las fechas FIFA (septiembre, octubre, noviembre, marzo y junio; enero para las copas de invierno) avanzan solas con
  la temporada. Ranking de selecciones con Elo.
- Simplificaciones: las eliminatorias usan formatos reales pero resumidos (la 4ª ronda de la AFC se saltea y el
  repechaje intercontinental de 6 equipos se resuelve a partido único); los torneos usan las selecciones que tiene el juego.

## 4) Selección nacional
- A mitad de temporada llegan ofertas para dirigir una selección según tu reputación (nivel del club, títulos y
  confianza de la directiva): con reputación alta, selecciones del top 12 del ranking; con menos, más abajo.
- Si aceptás: convocatoria (26, por defecto los mejores por puesto; se cambia jugador por jugador), once y formación, y
  los partidos se juegan con el motor v3 (o se simulan). El resultado queda en la competición y en tu historial.
- En cada fecha internacional los convocados de todas las selecciones (las que dirige la IA y la tuya) se van de sus
  clubes: no juegan los partidos de club de esas fechas, ni en tu plantel ni en los de la IA, y vuelven después con
  aviso. Se puede renunciar.

## 5) Reserva y juveniles
Plantel › "Reserva y juveniles", con pestañas Primera, Reserva, Juveniles y Cedidos.
- Juveniles nuevos al empezar cada temporada; cuántos y de qué nivel depende de la cantera del club (nivel del plantel
  y de la liga). Nombres reales de la nacionalidad del club (sin nombres ficticios del tipo "Prospecto").
- Bajar de primera a la reserva, subir de la reserva o de juveniles a primera, y ceder a otro club por una temporada
  (aparece en el plantel de ese club y vuelve al terminar, un poco mejor). A los 19 los juveniles pasan a la reserva.

## 6) Mercado vivo
- Cada club de la IA detecta sus puestos débiles (le faltan jugadores, el titular está por debajo del nivel del club o
  la línea entera está por debajo de su once, como pasa a menudo con el arquero) y compra para cubrirlos según su
  presupuesto, con negociación, cláusulas y cuotas. Los clubes con planteles largos venden los suplentes que les sobran.
- Unos 1100 movimientos por verano (650 a 750 traspasos, 170 libres, 90 préstamos, vueltas de préstamo y retiros) y unos 165
  por invierno, en las ligas de todo el mundo.
- Noticias de cada ventana: resumen (cuántos traspasos y cuántos clubes reforzaron su puesto más débil) y los traspasos
  más importantes, primero los de tu liga.
- Para no agrandar la partida, se guardan los traspasos importantes de las últimas ventanas y se recortan estadísticas
  y mensajes viejos: la partida queda en ~1 MB después de 3 temporadas.

## Pruebas
`tests/etapa-c.mjs` (nueva, en el CI). RESULTADOS: ver al final.
- A) Con intervención (Arsenal): marcar 3 fechas y simularlas; ficha del rival y "Simular hasta esta fecha"; otra liga
  (la tabla coincide con la del juego) y una copa; ofertas de selección a mitad de temporada, convocatoria (sacar uno y
  poner otro, y que la selección use ese cambio), convocados del club y de la IA ausentes en su partido siguiente,
  partido de la selección con el v3 y resultado guardado en la competición; reserva y juveniles (bajar, subir, ceder,
  que el cedido aparezca en su club y vuelva al terminar la temporada).
- B) Sin intervención, 3 temporadas (River Plate): cantidad de traspasos por ventana (verano 500 a 1500 con al menos 250
  traspasos; invierno 50 a 200), al menos 1 de cada 4 puestos débiles mejora en cada verano, la brecha entre la línea
  más débil y el once baja en cada una de las 6 ventanas (antes y después de los traspasos, todos los clubes),
  juveniles nuevos cada temporada, noticias del mercado, torneos de selecciones jugados y archivados, Eurocopa y Copa
  América con su cantidad de equipos, eliminatorias del Mundial en curso, y Mundial (48/12/104) y Copa América
  (16/4/32) completos. Partida ≤ 1100 KB.
- C) 15 pantallas nuevas en celular (390) y compu (1280), oscuro y claro: nada afuera, una fila de pestañas, dorado
  solo en la acción principal, sin rayas amarillas y 0 errores de JS. Capturas en `tests/out/etapa-c/` (el CI las sube
  a `capturas-ci`).

Sobre la brecha: el envejecimiento de los jugadores del juego no depende del puesto, así que los arqueros (más
veteranos) bajan con los años y la brecha del mundo entre una temporada y otra puede subir aunque el mercado la achique
en cada ventana. Por eso la prueba mide el efecto del mercado antes y después de cada ventana, y muestra la brecha
entre temporadas como dato. No se cambió el envejecimiento para no mover los GRL de las carreras en curso.
