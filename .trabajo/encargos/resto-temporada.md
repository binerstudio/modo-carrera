FASE 3 · ÁREA TEMPORADA (resto) — lo particular (el método está en encargos/resto.md; leelo primero)

PANTALLAS
1. Resultados (`go('league'); MC12.lg('results')`) · arnés `resto-resultados`.
2. Calendario (`MC12.lg('calendar')`) · arnés `resto-calendario` · cabecera `calendario`.
3. Estadísticas / goleadores (`MC12.lg('scorers')`) · arnés `resto-estadisticas` · cabecera `gol`.
4. Mundo (`go('world')`, js/mc10-mundo.js: Torneos, Selecciones, Rankings, Ligas, Historial, Entrenadores, Clubes, Traspasos) · arnés `resto-mundo`
   · cabecera `selecciones`. Sus pestañas internas = sub-pestañas de la guía (`en-subs`), no píldoras amarillas anchas.
5. Internacional / selecciones (`MCInter.abrir('comp')`, js/etapa-c/internacional.js, capa `.ebPan`) · arnés `resto-selecciones` (hoy se ve translúcida
   encima de la tabla y falla barraDeAbajo y subPestanas en v) → patrón `en-capa` + `FX.cabCapa('selecciones', …)` (BRIEF §8).
6. Otras ligas y competiciones (`MCOtras`, js/etapa-c/competiciones.js, capa `.ebPan`; + la ficha del rival `#ecRival` si es de ahí) → `en-capa`, cabecera `selecciones`.
(Temporadas pasadas, `MCTemporadas` de js/etapa-b/etapa-b.js, es del agente de OFICINA: no la toques.)
Los enlaces «Otras ligas y competiciones» / «Internacional» / «Temporadas» que la 13.0 repite como botones dentro de cada vista: dejalos donde los
puso la pantalla objetivo `temporada` (fila de la leyenda / cabecera), no como botones sueltos en cada vista.
ARCHIVOS TUYOS: js/fifa/temporada.js y css/en/temporada.css (perezosos), js/etapa-c/internacional.js, js/etapa-c/competiciones.js y js/mc10-mundo.js
(solo dibujo; se cargan al abrir: no pueden engordar). Las hojas compartidas (css/etapa-c.css, css/mc12-diseno.css) NO se editan: lo muerto va a
tus notas bajo «PODA».
NO ROMPER: las objetivo `temporada` y `copas`.
PRUEBAS QUE PASAN POR ACÁ: tests/etapa-c.mjs, tests/etapa-a.mjs (arg 5; calendarios y tablas; ~3 min), tests/divisiones.mjs (arg 3; ascensos y descensos, si tocás tablas de divisiones).
