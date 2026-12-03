# MODO CARRERA 12.20.0 · Etapa A del rediseño de la carrera: errores graves y equilibrio

Rama `mc-a` (y `claude/etapa-a-career-redesign-w2de3v`), hecha desde `online-ligas`, la rama más nueva. No se tocó `main`.
Casi todo el código nuevo está en `js/carrera/etapa-a.js` y `css/etapa-a.css`. En los archivos anteriores solo hay cambios
chicos y marcados con "Etapa A". El motor de partidos no se tocó.

**Carreras guardadas:** al abrirse se migran solas (`career.etapaA = 1`). Cada jugador conserva su valor actual y, desde
ahí, lo mueve la fórmula. Las gemas se reparten según la dificultad. El calendario y las copas de la temporada en curso no
cambian; el sorteo nuevo se usa desde la temporada siguiente. Como cambió la versión, se hace la copia automática
"Antes de actualizar a la versión 12.20.0".

## 1) Valor de mercado
- Fórmula: `base(GRL) × edad × potencial × posición × contrato × ancla`.
  - **base(GRL):** curva que pasa por las medianas reales de la base (GRL 60 ≈ 0,09 M, 70 ≈ 0,8 M, 80 ≈ 14 M, 90 ≈ 105 M).
  - **Edad:** pesa más hasta los 27 años y baja cada año desde los 28.
  - **Potencial:** a los jóvenes se les suma lo que pueden crecer; el peso se achica con los años.
  - **Posición:** arquero 0,75 · defensor 0,9 · mediocampista 1 · delantero 1,15.
  - **Contrato:** con 1 año vale 0,75 y con 4 o 5 años vale un poco más.
  - **Ancla:** cada jugador conserva su relación con la fórmula (entre 0,5 y 2). Así una figura sigue valiendo más que otro
    del mismo GRL, pero los cambios los marca la fórmula.
- **Cuándo se recalcula:** cuando cambia el GRL, la edad, el potencial, la posición o el contrato. Eso pasa al guardar, al
  entrenar y al cerrar la temporada. Los jugadores del resto del mundo usan la misma fórmula desde el segundo año.

## 2) Entrenamiento
- Pestaña nueva **Entrenamiento** en la barra del club. La ficha del jugador ya no tiene Entrenar ni Recuperar: tiene un
  botón que lleva a esa pestaña.
- **Entrenar:** 3 por fecha y una vez por jugador. La mejora es chica y gradual (una barra de progreso hacia el próximo
  punto) según la edad y lo que le falta para su potencial. Nunca pasa su potencial y no se puede entrenar lesionado.
- **★ Entrenamiento especial:** +1 de GRL directo, sin pasar el potencial. Cuesta un video (1 por fecha) o 10 gemas.
- **Recuperar:** 3 por fecha, +20% de energía.
- **★ Recuperación especial:** energía al 100%. Si está lesionado, la lesión baja a la mitad, pero no se cura del todo.
  Cuesta un video o 8 gemas.
- Los contadores están a la vista y se renuevan en cada fecha.
- **Gemas:** 20, 15 o 10 al empezar, según la dificultad, y +1 por cada victoria de liga.
- **Video:** el juego no tiene anuncios. Es un video de muestra de 5 segundos con un enganche (`MCAnuncios.recompensa`)
  para conectar un proveedor real.

## 3) Sorteos
- **Calendario de liga:** el orden de los rivales sale al azar en cada carrera y en cada temporada.
- **Local y visitante:** se corrigió el armado del fixture. Antes algunos clubes jugaban hasta 10 partidos seguidos de
  local o de visitante. Ahora nunca son más de 2, también en el cambio de rueda y entre Apertura y Clausura. Cada cruce se
  juega una vez de local y otra de visitante.
- **Fase liga (Champions, Europa, Conference y ACL Elite):**
  - 4 bombos según la fuerza de cada club.
  - Cada club juega con 2 rivales de cada bombo, uno de local y otro de visitante.
  - Nunca juega con un club de su país ni con más de 2 del mismo país.
  - Las 8 fechas se arman sin repetir clubes.
- **Fase de grupos (Libertadores, Sudamericana y las demás):** 4 bombos, con los cabezas de serie en el bombo 1. Dos
  clubes del mismo país no comparten grupo.
- **Cruces después de los grupos:** cada primero juega con un segundo de otro grupo y de otro país.
- **Copa nacional:** los cabezas de serie no se cruzan entre sí y el más chico es local. Si hay ronda previa, la juegan
  los más chicos.
- **Animación:** al empezar cada temporada, en el Resumen, se ven las bolillas saliendo de los bombos hacia los grupos o
  hacia tus rivales. Se puede saltar. Desde cada copa se puede volver a ver con "Ver el sorteo".

## 4) Escudos
- Los 10 clubes de las 5 grandes ligas que no tenían escudo ya lo tienen: Athletic Club, Racing de Santander, Málaga,
  Deportivo La Coruña, Bayern München, FC Schalke 04, SV Elversberg, Frosinone, Venezia y Le Mans FC.
- Se buscaron los de otras ligas en Wikipedia con `tools/escudos_wikipedia.py`. Solo se guardan si el artículo nombra al
  club.
- **Escudo genérico:** cuando no hay escudo real, se dibuja un escudo con los colores del club y sus iniciales. Ya no
  aparece el cuadrado con letras.

## 5) Tácticas
- Las camisetas del campo táctico son las del club del usuario, con su diseño (rayas, franja, banda...). El arquero
  tiene su propio color.
- **Influencia en el motor v3:** formación, estilo, mentalidad e instrucciones ya influían de verdad, así que el motor no
  se tocó. La prueba `tests/tactica-resultados.mjs` lo mide con 500 partidos por serie (ver los resultados abajo).

## 6) Tablas
- **Copas internacionales:** muestran la tabla de la fase liga, con las zonas (1º-8º directo a octavos, 9º-24º playoffs,
  eliminados), o las tablas de cada grupo. Debajo va el cuadro de eliminación, que se completa al terminar esa fase.
- **Tabla de liga:** marca las zonas de Champions, Europa y Conference (según el ranking de países), de Libertadores y
  Sudamericana, de ascenso y de descenso, con una línea entre zonas y las referencias.
- La cabecera de la liga muestra el nombre completo (antes decía "Sports").

## 7) Presupuesto inicial
- Fórmula: `120 × 1,18^(GRL − 86,5) × peso de la liga × importancia del club × dificultad`.
  - **Peso de la liga:** Inglaterra 1,25 · España 1 · Alemania 0,95 · Italia 0,9 · Francia 0,8 · Brasil y México 0,55 ·
    Argentina 0,55...
  - **Dificultad:** Normal 1 · Difícil 0,75 · Experto 0,5.
- Se usa al crear la carrera y al cambiar de club.

## 8) Partido
- Mientras se juega no se puede ir a otra pantalla: aparece un aviso. También avisa si se cierra la pestaña.
- Se puede salir cuando el partido termina o con "Simular hasta el final".
- Abajo hay una botonera fija con **Tácticas / Cambios** y **Simular hasta el final**.
  - El panel pausa el partido mientras decidís y deja cambiar formación, estilo, mentalidad, instrucciones y hacer cambios.
  - Lo que cambiás entra en la cancha al instante.
  - "Cambiar táctica" de la pestaña Tácticas también abre ese panel.
- Durante el partido se esconden la barra inferior (celular) y la lateral (compu).
- El partido de torneos y de la liga online sigue con su propia salida: el bloqueo es solo para el partido de la carrera.

## Pruebas
RESULTADOS
