# Etapa B · diseño profesional y minimalista (12.21.0)

Rama `mc-b`, creada desde `mc-a`. No se pasó nada a `main`. Las carreras guardadas siguen abriendo igual: los datos nuevos
(seguimiento de finanzas y de la directiva, detalle de temporadas pasadas) se agregan solos y, si faltan, cada pantalla
usa lo que la carrera ya tenía.

## Criterios aplicados a toda la app

- **Menos dorado y brillo.** Un motor de tema (`js/etapa-b/tema.js`) revisa los colores de las hojas de estilo y los
  cambia en su lugar según su función (texto, fondo, borde, sombra). El dorado queda solo en la acción principal de cada
  pantalla (Nueva partida, Comenzar carrera, Enviar oferta, Guardar, etc.); el resto pasa a gris neutro. Se quitan los
  brillos, las sombras doradas y los degradés de tarjeta (quedan planas).
- **Sin líneas decorativas amarillas.** Las rayas finas doradas desaparecen y los bordes dorados pasan a bordes suaves.
- **Íconos de línea fina** del mismo estilo (trazo 1,7); los íconos rellenos pasan a contorno; sin emojis en pestañas
  ni títulos.
- **Tipografía sobria:** sin cursivas ni pesos 800/900, sin mayúsculas forzadas, espaciado de letras acotado.
- **Una sola fila de pestañas por pantalla.** El Mercado tenía una segunda fila (Todos / Por posición / Por equipo /
  Por nacionalidad): ahora son dos selectores (posición y nacionalidad) y "Equipo" pasó a Filtros. Negociaciones y
  Temporadas tienen una sola fila.
- **Tarjetas planas, bordes suaves, mucho espacio y textos cortos** (Entrenamiento, Configuración, Resumen, Tácticas).
- **Compu:** la escala proporcional tiene tope (antes los textos crecían hasta 22–30 px en pantallas anchas); la barra
  lateral usa la misma letra en todos los ítems; sin fotos de estadio de fondo.

## 1) Inicio
Portada limpia: título, texto corto ("Elegí un club y llevalo a lo más alto.") y dos botones. Se sacaron los logos e
íconos grandes y todas las curvas amarillas. Debajo: los 4 modos, las ligas y "Mis títulos".

## 2) Mis títulos
La tarjeta reemplaza a Competiciones internacionales y abre una vitrina con todos los títulos:
- **Modo carrera** (de todas las carreras guardadas): ligas (también Apertura/Clausura), copas e internacionales.
- **Torneos personalizados** ganados con tu equipo.
- **Online:** las ligas ganadas se guardan al abrir tus ligas online; si solo está el total del servidor, se muestra.
Cada fila: copa, club, temporadas y cantidad (×N).

## 3) Elegir equipo
Encabezado sobrio ("Elegí tu equipo", cantidad de ligas y equipos), buscador y dos filtros: región y país/liga.

## 4) Ficha del jugador
Por pestañas: **Resumen** (GRL, potencial, posición, edad, valor, contrato), **Atributos**, **Estadísticas**,
**Contrato** y **Acciones** (poner/quitar transferible, renovar, marcar fijo, entrenamiento).

## 5) Menú del club
Al tocar el club arriba se abre un menú con:
- **Confianza de la directiva:** nivel actual, objetivos de la temporada (posición esperada según el plantel, sueldos
  dentro del presupuesto, caja positiva) e historial por temporada con gráfico.
- **Finanzas:** presupuesto de fichajes y de sueldos, masa salarial, ingresos y gastos de la temporada y gráfico por
  temporada.
- Ir a Mi Carrera.

## 6) Temporadas pasadas
El selector de temporada abre "Temporadas": la temporada en curso y las anteriores, con una fila de pestañas
Liga / Copa / Internacional. Muestra la tabla final, el campeón, los goleadores y asistidores, y de cada copa el
campeón, la final y las tablas. Las temporadas jugadas antes de la 12.21 muestran lo que ya estaba guardado (tabla,
campeones y goleador).

## 7) Negociaciones
Una sola fila de pestañas (Fichajes, Renovaciones, Ventas, Cedidos, Seguimiento), menos texto y un formulario simple:
tipo (compra o préstamo), monto, contrato y salario, con resumen (pagás, contrato, te queda y probabilidad).

## 8) Modo claro
Paleta clara propia, no colores invertidos: fondo gris muy claro, tarjetas blancas, texto oscuro y los mismos acentos.
Se probó en todas las pantallas y el partido 2D se ve bien en los dos modos.

## Pruebas
`tests/etapa-b.mjs` (nueva, en el CI):
- Funciones 1 a 7 con una temporada jugada de verdad. La vitrina cuenta lo mismo que la carrera guardó, la temporada
  pasada aparece con su tabla, campeón y goleadores, y los filtros y pestañas hacen lo que dicen.
- Una carrera "de antes" (sin los datos nuevos) abre todas las pantallas nuevas.
- 24 pantallas en celular (390) y compu (1280), en oscuro y en claro. En cada una: nada se sale del ancho, una sola fila
  de pestañas, dorado solo en la acción principal, sin rayas amarillas, sin filtro de inversión y 0 errores de JS.
- Capturas en `tests/out/etapa-b/`, que el CI sube a la rama `capturas-ci`.

`tests/rediseno.mjs` se actualizó porque el pedido cambió el diseño del inicio. Las medidas de la referencia 12.16
pasaron a los criterios de la Etapa B (sin fotos ni logos grandes, título sobrio, botones de alto táctil y los 4 modos
visibles). El resto de las pruebas no se tocó.
