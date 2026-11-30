# Informe · Rediseño del inicio y de Torneos personalizados (12.15.0)

Rama `rediseno-inicio`, creada desde `etapa-7` (la más nueva: tiene todas las ligas, la etapa 6, la etapa 7 y el
arreglo de la repetición). No se pasó nada a `main`.
Vista previa: https://rediseno-inicio.carreramod0.pages.dev

## Pantalla de inicio (imágenes 1 a 4)

- **Arriba:**
  - logo "MODO CARRERA – MANAGER DE FÚTBOL" con corona y arco dorado;
  - ícono de persona a la izquierda;
  - engranaje (Configuración) a la derecha.
- **Ícono de persona → panel de CUENTA:**
  - iniciar sesión, crear cuenta y recuperar contraseña;
  - **Nube**: subir y bajar carreras, con el **último guardado** de cada una;
  - **Amigos**;
  - **cerrar sesión**.

  Se sacó el botón de la nube; el panel tiene el estilo dorado nuevo. Las ligas y torneos online siguen en su modo.
- **Portada que cambia con el modo**, con la imagen y el texto de cada referencia. CARGAR PARTIDA y NUEVA PARTIDA
  hacen lo de ese modo:

  | Modo | CARGAR PARTIDA | NUEVA PARTIDA |
  |---|---|---|
  | Modo Carrera | partidas guardadas | carrera nueva (con carrera abierta aparece «Continuar con …») |
  | Torneos personalizados | Mis torneos | asistente para crear |
  | Modo Carrera Online | mis ligas y torneos online | asistente en modo online |
  | Modo Federación | aviso **"Próximamente"** (todavía no existe; la tarjeta dice PRONTO y nada se rompe) | ídem |
- **Fila de 4 modos:** el elegido se pinta dorado y queda recordado en este dispositivo.
- **Ligas disponibles:**
  - carrusel con logo, país y nombre de cada liga; tocar una abre sus equipos;
  - "Ver todas" abre la lista completa con buscador.
- **Competiciones internacionales:**
  - abre la lista de las 14 copas (Champions, Europa, Conference, Libertadores, Sudamericana, AFC, CAF, CONCACAF y OFC),
    con su formato;
  - con una carrera abierta muestra también los clubes que las juegan esa temporada.
- **Barra de abajo:** Inicio, Mi Carrera, Calendario, Plantel, Fichajes y Competiciones. Sin carrera cargada avisan
  «Cargá o creá una partida»; con carrera van a su pantalla.
- **Celular y computadora:**
  - en computadora la portada es más grande y los modos y las ligas se acomodan al ancho;
  - en celular nada se sale de la pantalla (la prueba lo controla).

## Torneos personalizados (imágenes 5 a 10)

- **Pantalla principal:**
  - portada con la copa, botón CREAR TORNEO y sección MIS TORNEOS;
  - vacía, con el mensaje de la imagen 5; o con tarjetas como la imagen 10: nombre, temporada, cantidad de equipos,
    fase y jornada;
  - cada tarjeta tiene Continuar, Tabla, Calendario, Equipos, Ajustes y el menú ⋮ (renombrar, duplicar, borrar).
- **Asistente de 4 pasos con barra de progreso.** Se puede volver tocando un paso; no deja avanzar si falta algo.
  1. **General:** nombre, tipo, temporada, país o región (opcional: filtra los equipos del paso 2) y cantidad de
     equipos. El tipo propone un formato:
     - Liga → liga;
     - Copa → eliminatoria;
     - Supercopa → eliminatoria de 4;
     - Torneo mixto → grupos + eliminatorias.
  2. **Equipos:**
     - pestañas Ligas, Países, Buscar y Mis equipos (los clubes de tus carreras guardadas);
     - lista con escudo, nombre, GRL y casillas;
     - contador, "Seleccionar todos", "Vaciar" y "Al azar".
     - **No deja avanzar si la cantidad no coincide.**
  3. **Formato:**
     - Liga, Grupos + eliminatorias, Eliminatoria directa o Liga + playoffs;
     - vueltas, y puntos por partido **3-1-0, 2-1-0 o 3-2-1**;
     - grupos y clasificados, equipos en playoff, cruces y final, alargue o penales;
     - jornadas automáticas;
     - criterios de desempate **ordenables arrastrando** (con el dedo o el mouse): diferencia de gol, goles a favor,
       enfrentamiento directo, menos derrotas, partidos ganados, sorteo.
  4. **Reglas:**
     - calendario (orden de la lista o sorteado) y sede (local y visitante, o cancha neutral);
     - premios de campeón, subcampeón y tercero (con su texto);
     - permitir fichajes, usar plantillas actuales, mostrar GRL y árbitros realistas;
     - fecha de inicio y fecha de fin estimada (una fecha por semana);
     - "Tu equipo", que se resalta.
- **Todo está conectado al motor de formatos de la etapa 6** y el torneo se juega de verdad:
  - **Puntos y sede neutral:** se agregaron al motor de formatos. Las ligas y copas del juego no cambian: si no se
    elige nada, todo funciona como antes.
  - **Desempate "menos derrotas":** también es nuevo en el motor.
  - **Planteles:** cada torneo guarda el plantel de cada club (los 18 mejores) y la fuerza sale de su mejor once.
    - "Usar plantillas actuales": tu club juega con el plantel de tu carrera; si no, con el de la base del juego.
    - "Permitir fichajes": en la pestaña Equipos se pasan jugadores entre clubes y cambia la fuerza de los dos.
  - **"Árbitros realistas":** a veces hay una roja y ese equipo juega el partido debilitado (🟥 en los resultados).
  - **"Mostrar GRL":** muestra u oculta el GRL en las listas y tablas.
- **El modo online usa el mismo asistente:**
  - en el paso 4 se elige liga o torneo online, plazo de cada fecha y presupuesto;
  - la función del servidor de Supabase se volvió a publicar con este motor, así el servidor calcula igual que el
    juego (misma huella).
- **Torneos viejos:** se siguen abriendo y jugando como antes.

## Imágenes

- **Fondos:** se recortaron de tus imágenes y se guardaron en WebP con fundido transparente, en `assets/inicio/`:
  - las 4 portadas (DT, copa con pizarra, globo con notebook, pizarra con libros);
  - la copa de Torneos, la del asistente, la de la tarjeta y la pelota de competiciones.

  Pesan entre 8 y 37 KB cada una. Los textos y botones que traían las capturas se taparon: los textos los dibuja el
  juego.
- **Tipografía:** la Barlow Semi Condensed, que es la de las referencias, quedó guardada en el juego
  (`assets/fuentes`, licencia libre). Se ve igual sin internet y ya no se pide a Google.
- **Logos y escudos:** son los que ya tenía el juego.

## Pruebas

| Prueba | Resultado |
|---|---|
| Rediseño (`tests/rediseno.mjs`, nueva) | **OK** — ver el detalle abajo. |
| Formatos y torneos de la etapa 6 | OK (el torneo por pantalla ahora se crea con el asistente) |
| Integración, núcleo online, sin cuenta y sin internet | OK |
| Online de punta a punta contra Supabase (a mano) | ver abajo |
| CI liviano completo (temporadas, v3, marcador, divisiones, mercado, eventos, carga en el celular, ficha, rotación, actualización desde 12.2.2 y 12.6.0) | ver abajo |

Detalle de la prueba del rediseño:
- **Inicio:** los 21 botones probados, ninguno muerto:
  - los 4 modos con su portada, CARGAR y NUEVA;
  - Cuenta sin sesión: entrar, crear cuenta, olvido, y Nube y Amigos que piden cuenta;
  - engranaje, logo, las 10 ligas, Ver todas y las 14 copas;
  - barra de abajo: 5 de 5 avisan sin carrera, y navegan con carrera.
- **Asistente:** todos los controles de los 4 pasos hacen lo suyo. También controla que no deje avanzar sin la
  cantidad de equipos y que se pueda reordenar arrastrando.
- **Un torneo de cada formato, con una fecha jugada:**
  - liga 3-2-1 en cancha neutral;
  - grupos 2-1-0;
  - eliminatoria;
  - liga + playoffs.

  Controla que la tabla cuente los puntos elegidos, que aparezcan rojas solo con árbitros realistas, que los botones
  de la tarjeta y el menú ⋮ funcionen, y que un fichaje cambie la fuerza de los dos clubes.
- **Capturas:** las 10 comparaciones "referencia | juego" (`tests/out/comparar-*.png`), sin desbordes en el celular.

Las capturas de cada pantalla, en celular y en computadora, y las comparaciones con tus referencias las sube el CI a la
rama `capturas-ci`: archivos `rediseno-*.png` y `comparar-*.png`.
