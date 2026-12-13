FASE 3 · ÁREA TORNEOS (resto) — lo particular (el método está en encargos/resto.md; leelo primero)

PANTALLAS (la lista de torneos es la objetivo `torneos`, ya hecha)
1. Asistente de crear torneo (`MCTorneos.abrir(); MCTorneos._nuevo()`, js/competiciones/torneos.js; 4 pasos: General, Equipos, Formato, Reglas) · arnés
   `resto-torneo-asistente` (hoy falla pestanasArriba [h] y barraDeAbajo [v]). Hoy: logo centrado, trofeo dibujado grande («Qué se elimina»: los dibujos
   grandes), tarjetas 12.x. Con los componentes: cabecera `torneo` con el paso actual, pasos como sub-pestañas o fila de pasos de la guía, paneles con
   filas de opciones, cartas de tipo de torneo sin dibujos grandes (ícono de línea chico), barra de Atrás / Siguiente (`en-fbt` / `en-selb`).
2. El torneo por dentro: la «zona del torneo» (js/competiciones/torneo-zona.js + css/torneo-zona.css, 10 pantallas: resumen, tabla, calendario, llaves,
   equipos, editar equipo, estadísticas, ajustes, campeón…). Cabecera `torneo`; tablas, listas y llaves como las de `temporada` / `copas`.
3. Las hojas y menús del área (⋮ renombrar / duplicar / borrar, fichajes entre clubes, liga por archivo).
ARCHIVOS TUYOS: js/competiciones/torneos.js y js/competiciones/torneo-zona.js (solo dibujo; se cargan al abrir: no pueden engordar), css/en/torneos.css
(perezosa), css/torneos.css y css/torneo-zona.css (solo adelgazar: torneo-zona.css pesa 38 KB en el arranque; todo lo que reemplaces, borralo de ahí).
NO ROMPER: la objetivo `torneos`.
PRUEBAS QUE PASAN POR ACÁ: tests/rediseno.mjs (B asistente y C un torneo de cada formato), tests/zona-torneo.mjs (32 equipos hasta el campeón, 10
pantallas, ningún botón muerto), tests/etapa6.mjs, tests/integracion.mjs, tests/escritorio.mjs (~3 min). tests/logo.mjs busca el logo dentro de `#mcTor`:
no la toques, anotá archivo:línea.
