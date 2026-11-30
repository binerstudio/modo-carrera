# Informe · Integración datos-mundo + etapa 6 (12.13.0)

Rama `integracion`, creada desde `datos-mundo` con `etapa-6` mergeada. No se pasó nada a `main`.
Vista previa: https://integracion.carreramod0.pages.dev

## Qué se hizo

1. **Merge sin perder nada.** Los conflictos (`sw.js`, `index.html`, `js/core/05-mc9-datos.js`, `LEEME.txt`, `.gitignore`)
   se resolvieron sumando las dos ramas: todas las ligas, clubes, escudos y logos de las etapas de datos, y los formatos,
   clásicos, torneos personalizados y ligas por archivo de la etapa 6. Versión nueva **12.13.0** (al abrir se hace la copia
   automática "Antes de actualizar a la versión 12.13.0").
2. **Las ligas nuevas usan los formatos de la etapa 6.**
   - Las 137 divisiones de ascenso aparecen en el catálogo de formatos como liga, con su ascenso y su descenso.
   - Las 91 reglas de ascenso y descenso de los datos se convierten al formato de la etapa 6: directos, cupos por grupo,
     fase de ascenso (liguilla), "mejor tercero" y playoffs.
   - El cierre de temporada y los playoffs que juega tu club se resuelven con el motor común
     (`MCFormatos.aplicarRegla`). `js/divisiones/divisiones.js` solo aporta los datos propios: tablas, filiales que no
     pueden subir, llaves jugadas por vos y vacantes por grupo.
   - Resultado: se juega exactamente igual que antes. La prueba compara la versión nueva con la anterior y no hay
     ninguna diferencia.
   - Única división sin ascensos: la Liga de Expansión MX. Es a propósito, porque la federación los suspendió (dato real).
3. **Torneos personalizados con cualquier club.**
   - Al abrir los torneos se bajan las ligas de ascenso del mundo, así que se pueden elegir clubes de todas las
     divisiones (Japón, Perú, Túnez, Polonia, etc.).
   - El buscador muestra primero las ligas y después los clubes.
4. **Falla de la IA corregida** ("Gimnasia y Esgrima (Mendoza): Lautaro Petruchi").
   - Causa: Petruchi es arquero. Cuando todos los arqueros de un club de la IA estaban lesionados, el código metía al
     lesionado en el arco aunque hubiera jugadores sanos.
   - Ahora ataja un jugador de campo sano: es un arquero de emergencia, solo para ese partido, con rendimiento menor, y el
     jugador guardado no se modifica.
   - Un lesionado entra recién si el club no tiene 11 sanos.
5. **Otra falla que ya venía de `datos-mundo`: la prueba de mercado.**
   - Causa: las ligas del mundo se bajan unos segundos después de abrir. Si la temporada se cierra antes, el cierre
     espera a que lleguen, y la prueba miraba las cuotas antes de que terminara.
   - Arreglo en el juego: el cierre ahora devuelve una promesa cuando tiene que esperar.
   - Arreglo en la prueba: espera esa promesa. Sigue revisando lo mismo de antes.

## Pruebas (todas en verde)

| Prueba | Resultado |
|---|---|
| Integración (nueva, `tests/integracion.mjs`) | OK: ascensos nuevo = anterior en 77 países × 6 temporadas (468 casos, 0 diferencias); 137 divisiones y 91 reglas en el catálogo; torneos de los 4 formatos con clubes de ascenso, sin tocar la carrera; arquero de emergencia |
| Formatos y torneos de la etapa 6 (`etapa6.mjs`) | OK: 263 ligas y 376 casos de copas iguales a antes; temporada completa de cada formato; torneo de cada formato (API y pantalla) |
| Temporadas sin intervención (3) | OK · 0 lesionados de la IA en el once |
| Divisiones (3 temporadas, Europa y América, más escenarios) | OK |
| Motor v3 (300) · partido v3 en el juego · marcador | OK |
| Actualización desde 12.2.2 y desde 12.6.0 | OK (0 campos distintos) |
| Ficha · rotación · mercado · eventos · carga en el celular | OK |

**Auditoría de eventos en el CI** ("10 con el v3 y 29 con el v2, se pedían 10 y 30"):
- No faltaba ningún partido. La liga argentina tiene 30 equipos (par) y River juega todas sus fechas.
- La temporada termina en el partido 39 a 41, según el sorteo. En ese momento las ligas del mundo todavía no se habían
  bajado: la precarga arranca a los 4 segundos y la prueba no la deja correr.
- Entonces el cierre de temporada queda esperando esas ligas y el partido siguiente todavía no existe, así que la prueba
  cortaba antes de llegar a 40. La misma falla aparecía, a veces sí y a veces no, en `datos-mundo`.
- Ahora la prueba espera a que termine el cierre, igual que la de mercado. El control de eventos no se tocó: siguen
  siendo 10 partidos con el v3 y 30 con el v2, cada uno con la auditoría completa.

**CI:** se sumaron las pruebas de la etapa 6 y de integración. El CI de `6ce4bb3` corrió entero en verde, incluidos
mercado del usuario, auditoría de eventos y actualización desde la 12.2.2 y desde la 12.6.0.
