# MODO CARRERA 13.0 · «Estadio» — rediseño total (solo diseño)

Base: FIFA 15, con detalles de FIFA 14/16, FC 25/26/27 y PES 2012/2013. La lógica del juego no se tocó: mismos botones, mismas funciones y mismos datos. Lo que cambió es cómo se dibuja cada pantalla.

## Sistema de diseño

| Pieza | Dónde | Cómo |
|---|---|---|
| Fondo | `assets/fifa/estadio.svg` | Estadio vacío dibujado a mano en SVG: tribunas, carteles sin texto, césped con franjas en perspectiva y luces. Sin fotos, sin personas, sin texto y sin imágenes generadas. Va fijo detrás de todo, desenfocado y oscurecido. |
| Paneles | `.fx-panel` | Verde muy oscuro `rgba(10,31,24,.86)` con desenfoque, esquinas de 3 px y 7 px de separación. |
| Pestañas | `.fx-tabs`, `nav.nav`, `#fxSub` | En MAYÚSCULA; la activa en amarillo `#F2C230` con texto oscuro. En vertical, fila deslizable. |
| Mosaicos | `.fx-tile` | Título arriba a la izquierda, una línea gris, dibujo a la derecha fundido con degradado y puntitos de carrusel. |
| Tabla | `.fx-tbl` | La fila de tu equipo (`tr.yo`) resaltada. |
| Carta | `.fx-card` | La carta de jugador del plantel. |
| Barra de estado | `body>header` | Logo arriba a la izquierda. Arriba a la derecha: gemas, nivel, notificaciones con globito rojo y escudo. |
| Barra de ayuda | `#fxHelp` | Volver / Guardar / Bandeja de entrada, como en FIFA 15. |
| Colores | variables `--fx-*` | Verde `#0E3B2E`, blanco `#F5F5F0`, amarillo `#F2C230` como único acento y rojo solo para alertas. Las variables `--eb-*` de las pantallas anteriores apuntan a estas. |
| Pantallas viejas | `js/etapa-b/tema.js` | El motor de tema reescribe sus colores al verde, cambia el dorado del estado elegido por el amarillo de acento, cambia los bordes azules por líneas neutras y endereza las esquinas redondeadas. |

Las imágenes de los mosaicos son dibujos propios en SVG: trofeo, pizarra, globo, edificio, calendario, camisetas de cada club y escudos del juego. Si el usuario cargó un pack, se usan sus fotos; si no, la camiseta. No se descargó ninguna foto.

## Pantallas

1. **INICIO** (FIFA 15 «Jugar» + FIFA 14).
   - Pestañas INICIO / JUGAR / ONLINE / FEDERACIÓN / PERSONALIZAR.
   - Grilla 2×3: Partido rápido (con la racha), Modo carrera, Torneo, Online, Federación y Próximo partido (escudo VS escudo).
2. **CENTRAL** (FIFA 15 «Central»).
   - Pestañas CENTRAL / PLANTEL / FICHAJES / OFICINA / TEMPORADA.
   - Barra del último correo con LEER.
   - AVANZAR amarillo con el mes y 5 días, cada uno con el ícono de su evento.
   - Para seguir de cerca, Red mundial de fichajes con mapa, Noticias, Tablas con tu fila resaltada y accesos rápidos.
3. **PLANTEL** (FC 26 + FIFA 15 «Squad»).
   - Cancha en perspectiva con cartas: media arriba a la derecha y barra de estado abajo.
   - Suplentes debajo.
   - Ficha del elegido: posiciones, media/potencial, forma, moral, estado físico, atributos con +/−, edad, pie hábil, pie malo en estrellas, perfil, contrato y valor.
   - En vertical, la ficha sube como hoja desde abajo.
4. **PREVIA** (PES 2012).
   - Barra LOCAL ╳ VISITANTE y la figura de cada equipo.
   - Escudo V escudo, con la competición y el clima.
   - 5 botones redondos: CAMISETA, ESTADIO, ¡A JUGAR! (más grande y en amarillo), PLAN DE JUEGO y AJUSTES.
   - ¡A JUGAR! abre el mismo menú del partido de siempre (`mcVerPartido`).
5. **ALINEACIONES** (PES 2013): dos columnas enfrentadas con los 11 titulares, la posición en color (arquero, defensa, medio, delantero) y la competición y el escudo arriba de cada una.
6. **NOTICIAS** (concepto FC 27).
   - Fecha grande («JUEVES 20 DE AGOSTO»), Avanzar y el último correo.
   - Cada nota se ve como un posteo de red social: cuenta verificada, hace cuánto, texto, imagen, escudos de los clubes, comentarios, compartidos y me gusta.
   - Al lado, el resto de las notas por pestaña.
7. **Resto de la app**, con los mismos componentes y sin estilos nuevos por pantalla: fichajes, negociaciones, oficina (finanzas, noticias, ajustes), temporada, tácticas, mundo, torneos, ligas online, cuenta, ajustes, federación, cargar partida, nueva carrera, modales y avisos.

**Vertical (390×844):**
- Pestañas en una fila deslizable.
- Mosaicos en 1 columna, con el principal más alto.
- Central en 1 columna.
- Ficha del jugador como hoja desde abajo.
- Avisos abajo, sobre la barra de ayuda.

## Peso al abrir en el celular

Las pantallas de la carrera (`css/fifa-carrera.css`) se cargan al salir del inicio. Las bandas de estadio en foto de las pantallas viejas pasaron al estadio SVG. Con eso el inicio descarga menos de 5350 KB, el límite de `tests/carga-movil.mjs`, que no cambió.

## Pruebas

- **Nueva:** `tests/fifa.mjs`. Recorre 24 pantallas en compu (1280×720) y en celular (390×844) y controla:
  - pestañas y pestaña activa en amarillo;
  - los 6 mosaicos y su dibujo;
  - íconos de estado, logo y barra de ayuda;
  - los paneles de la central;
  - las cartas del plantel y la ficha (como hoja en el celular);
  - la previa (5 botones, ¡A JUGAR! el más grande) y las alineaciones (11 + 11 con colores);
  - el posteo de noticias;
  - que nada se salga del ancho, esquinas ≤ 4 px y 0 errores de JS.
  - También controla que la lógica sea la misma: las pestañas navegan y ¡A JUGAR! abre el menú del partido.
  - Capturas en `tests/out/fifa/`, que el CI sube a la rama `capturas-ci`.
- **Pruebas de diseño anteriores**, actualizadas a lo que se pidió ahora:
  - Etapa B/C/D y Federación: el amarillo `#F2C230` es el acento permitido (pestaña activa, AVANZAR, estado elegido). Sigue prohibido cualquier otro dorado fuera de la acción principal, igual que las rayas amarillas decorativas.
  - Etapa B: los mosaicos del inicio llevan su dibujo; siguen prohibidas las fotos y las curvas decorativas. «Mis títulos» está en la pestaña JUGAR.
  - Escritorio: grilla de 2 columnas centrada en lugar de «4 modos en fila».
  - Logo: el logo de la carrera está en la barra de estado y el fondo base es el verde de la marca.
- Las pruebas de comportamiento no se cambiaron.

## Comparaciones con las referencias

Las comparaciones lado a lado (referencia | versión nueva, en 1280×720 y 390×844) se generaron fuera del repositorio. Las capturas de referencia son de juegos comerciales y el repositorio es público, así que no se suben.
