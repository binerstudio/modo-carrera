# Informe · Zona del torneo personalizado e inicio más aireado (12.16.0)

Rama `rediseno-inicio`. No se pasó nada a `main`.
Vista previa: https://rediseno-inicio.carreramod0.pages.dev

## Pantalla de un torneo (imágenes 1 a 10)

- **Encabezado común:**
  - logo del torneo (se toca para cambiarlo), "Torneo Personalizado", nombre y temporada;
  - resumen: equipos, grupos o jornadas, y formato;
  - pestañas Partidos, Tabla, Calendario, Equipos y Ajustes;
  - flecha atrás y menú ⋮ arriba.
- **1. Partidos:**
  - "Ver resultados de la fecha anterior";
  - selector de fase y jornada con flechas (se pueden mirar las jugadas y las que vienen);
  - "Próxima jornada" con su fecha y los partidos con escudos;
  - cada ▶ abre la **previa**: los dos equipos en la cancha con su formación y el menú de siempre (Partido completo
    con duración, Mejores jugadas con los tipos, Simular partido), **con el motor v3**;
  - "Simular fecha" simula los que faltan.
- **2. Tabla:**
  - "Fase de grupos" / "Ver eliminatorias";
  - grupo con flechas, menú desplegable y puntos de página;
  - columnas PJ, G, E, P, GF, GC, DG y Pts, con los que clasifican en verde. Si el formato es liga, una sola tabla.
- **3. Calendario:**
  - pestañas Fase de grupos / Eliminatorias;
  - cada jornada con fecha y estado: jugada ✓, actual ▶ o bloqueada 🔒;
  - al tocarla se ven sus partidos.
- **4. Equipos:** buscador, escudo, nombre, grupo y "Editar", de a 10 por página.
- **5. Editar equipo:**
  - Alineación titular, Plantilla y Tácticas usan las piezas del juego (la pizarra de formaciones, las formaciones y
    los estilos de juego);
  - "Capitán y roles" es nueva: capitán, penales, tiros libres y córners;
  - "Guardar cambios". Los cambios valen solo dentro de ese torneo.
- **6. Ajustes:**
  - editar nombre, cambiar imagen (se sube desde el celular, se achica y queda guardada en el torneo) y editar
    temporada;
  - gestionar equipos: agregar, quitar o reemplazar. Si el torneo ya empezó, avisa que se vuelve a armar desde la
    primera fecha;
  - reglas de simulación:
    - dificultad para tu equipo: +4 / 0 / −4 de GRL;
    - realismo: "con sorpresas" da a cada equipo un día mejor o peor;
    - balance: "más parejo" acerca a todos al promedio;
    - además: árbitros, fichajes y mostrar GRL;
  - eliminar torneo, con confirmación.
- **7. Eliminatorias:**
  - pestañas Octavos, Cuartos, Semifinales y Final;
  - resultado, alargue, penales y global;
  - "Ver cuadro". Al tocar un partido se abre su resumen.
- **8. Resumen del partido:**
  - resultado y goleadores con su minuto;
  - pestañas Resumen, Estadísticas, Alineaciones, Eventos y Comentarios;
  - datos del partido: estadio, espectadores, árbitro y fase;
  - estadísticas: posesión, tiros, al arco, córners, faltas, tarjetas, offsides y xG;
  - formaciones y jugadores destacados con su nota;
  - fotos: solo las que cargó el usuario (`window.MC_FOTOS`); si no hay, un avatar genérico. Nunca fotos de internet;
  - "Ver resumen del partido" y Partido anterior / Siguiente.
- **9. Cuadro:**
  - todas las rondas con líneas doradas que unen las llaves, la final destacada y el campeón;
  - "Ver: Cuadro completo" o una ronda;
  - en el celular se desliza de costado.
- **10. Menú ⋮:**
  - Compartir torneo: como texto, o imagen de la tabla o del cuadro;
  - Exportar resultados: archivo CSV que se abre en Excel;
  - Duplicar, Archivar (queda en "Archivados" en la lista, con Desarchivar) y Eliminar con confirmación.

## Los motores, igual que en la carrera

- **Con ▶ juega el motor v3:** la cancha con los 22 jugadores y la pelota. El visor muestra la cinta:
  - en el celular vertical la cancha se dibuja parada;
  - "Partido completo" entra en los minutos elegidos: el peligro a velocidad real y el resto más rápido;
  - "Mejores jugadas" muestra solo los tipos marcados;
  - la cinta no se guarda (pesa varios MB). Se guardan la semilla y los equipos, y "Ver resumen del partido" la vuelve
    a armar idéntica, porque el v3 da siempre lo mismo. Si no coincidiera, muestra el relato.
- **El resto de la fecha se simula con el motor v2 del juego**, con el plantel, la alineación y la táctica de cada
  equipo en el torneo:
  - de cada partido se guardan goles, tarjetas, cambios, estadísticas, formaciones y destacados;
  - en estos partidos "Ver resumen del partido" muestra el relato, porque el v2 no tiene cinta.
  - Usar el v3 para toda la fecha tardaría unos 10 segundos por fecha (0,5 a 0,9 segundos por partido), contra 0,1 en
    total con el v2.
- **Pateadores en el v3:** se agregó un ajuste mínimo para que respete al pateador de penales, tiros libres y córners
  que marcás. Sin marcas, como en la carrera, da exactamente lo mismo que antes (se comprobó con la misma semilla).
- **Torneos ya creados:** los de la versión anterior se siguen jugando con su simulador de siempre. Sus partidos
  muestran solo el resultado.
- **Peso:** un torneo de 32 equipos terminado, con el detalle de sus 63 partidos, ocupa unos 120 KB. Si el guardado
  del navegador se llena, primero se descarta el detalle de los torneos archivados o terminados.

## Inicio

- **Más grande y aireado en el celular:**
  - portada más alta;
  - títulos, textos y botones más grandes;
  - modos de 124 a 150 px de alto;
  - más espacio entre secciones;
  - carrusel con tarjetas de 150 a 180 px;
  - las medidas crecen con el ancho: se probó en 360, 393 y 430 px, y en computadora.

## Pruebas

| Prueba | Resultado |
|---|---|
| Zona del torneo (`tests/zona-torneo.mjs`, nueva) | **OK** |
| Rediseño 12.15 (inicio y asistente) | OK (adaptada a la pantalla nueva del torneo) |
| Etapa 6 (formatos y torneos) | OK (adaptada) |
| CI completo, carreras guardadas y actualización desde la 12.2.2 | ver el informe final del CI |

Detalle de la prueba nueva:
- **Torneo:** 32 equipos creados con el asistente (8 grupos de 4, pasan 2) y jugados hasta el campeón en 7 fechas.
  - Con ▶ se jugaron 7 partidos: Partido completo, Mejores jugadas y Simular.
  - Los 63 partidos tienen estadísticas y destacados.
  - "Ver resumen del partido" vuelve a armar la cinta del v3.
- **Editar equipo:**
  - el club pasa a 4-4-2, Contraataque y mentalidad 80, con un suplente de titular y un pateador de penales;
  - se respeta en el partido simulado con el v2 y en el jugado con el v3: formación, titulares, estilo y pateador;
  - los demás clubes no cambian.
- **Botones:** 282 tocados uno por uno en todas las pantallas, con el torneo restaurado antes de cada toque. Ninguno
  muerto. También se prueban los selectores de grupo, puntos de página y "Ver: por ronda".
- **Capturas:**
  - `zona-cel-*` (celular), `zona-cel360-*` (celular chico) y `zona-pc-*` (computadora);
  - `comparar-zona-01..10` (referencia | juego), que el CI sube a la rama `capturas-ci`;
  - nada se sale del ancho en un celular de 360 px.

## 12.16.1 · Inicio a la escala de la referencia

- **Base de las medidas:** en el celular se toman las de un ancho de 390 px y se escalan en proporción (en 430 px,
  todo un 10 % más grande).
  - portada de 430 px, a todo el ancho;
  - logo de 150 px, persona y engranaje de 44;
  - título de 42 px, subtítulo de 17 y botones de 56;
  - modos de 110 px con ícono de 40 y texto de 15; el elegido es la columna más ancha;
  - "Ligas disponibles" con título de 22 y tarjetas de 140 × 165 con logo de 60;
  - internacionales de 130 px;
  - barra de abajo de 72 px con íconos de 26 y textos de 13;
  - 18 px entre secciones.
- **"PERSONALIZADOS":** para que entre en su tarjeta a 15 px, esa palabra se angosta un poco en vez de achicar la letra.
- **Control en la prueba:** `tests/rediseno.mjs` mide todo eso en 390 y 430 px (tolerancia de 3 px). También controla
  que la barra no tape el contenido.
- **Comparación:** `comparar-inicio-390-430.png` (referencia | 390 | 430) queda en `capturas-ci`.

## 12.16.2 · Inicio sin fotos, a la escala de la referencia, y actualización automática

- **Sin recortes de las capturas:** se borraron las 8 imágenes (`assets/inicio/*.webp`). En su lugar:
  - en el inicio, un fondo de estadio con CSS (degradé azul, dos reflectores y una curva dorada) y un ícono grande en
    SVG dorado por modo, con brillo detrás;
  - en Torneos (lista y asistente), la copa dorada en SVG con brillo; las tarjetas de torneo tienen luces de estadio
    con CSS;
  - Competiciones internacionales lleva un ícono de estrellas en SVG.
- **Escala (guía para 390 px):**
  - portada de 300 px y logo de 110;
  - título de 34 px, texto de 14 (13 en Online y Federación, que tienen el texto largo) y botones de 44 justo debajo;
  - modos de 80 a 87 px con ícono de 30 y texto de 12;
  - ligas de 76 × 105 con logo de 40 (se ven 4,7);
  - internacionales de 90 px;
  - barra de abajo de 60 px con íconos de 22 y texto de 11.
- **Nada se pisa:** el texto y los botones están en el flujo de la página, así que "PRÓXIMAMENTE" ya no se pisa con
  los botones.
- **Actualización (`js/core/15-mc-ajustes.js` y `sw.js`):**
  - el navegador busca `sw.js` sin caché al abrir y al volver al juego;
  - la página siempre se pide sin caché;
  - la versión nueva se activa sola; en el inicio la página se recarga sola, y en otra pantalla aparece "Hay una
    versión nueva" con ACTUALIZAR, para no cortar un partido.
- **Repetición:** esta rama ya tiene el arreglo del salto de 34 m (commit 445487f): "Marcador, localía y reloj" pasa
  en verde.
- **Pruebas nuevas o ampliadas:**
  - `tests/actualizacion-sw.mjs`: publica dos versiones sobre un servidor que deja guardar en caché. En el inicio se
    recarga sola; en otra pantalla avisa y ACTUALIZAR la carga; los datos guardados quedan iguales;
  - `tests/rediseno.mjs` mide la guía en los 4 modos a 390 y 430 px, en 664 px de alto visible. Controla que sin scroll
    se vean 4,3 ligas o más y el comienzo de internacionales, que no haya hueco entre el texto y los botones, que nada
    se pise, que no haya fotos y que no se pida ningún recorte;
  - capturas `comparar-inicio-<modo>-390-430.png` (referencia | 390 | 430).
