FASE 3 · ÁREA FEDERACIÓN (resto) — lo particular (el método está en encargos/resto.md; leelo primero)

La objetivo `federacion` (Ligas → Niveles 1 y 2) ya está hecha con los ayudantes del editor (js/federacion/editor.js: oTx / oFila / oStep / oSw / oSg).
Falta llevar TODO lo demás del modo a los mismos componentes:
1. Presentación del modo y asistente de nueva federación (elegir país, objetivos iniciales).
2. Inicio de la federación (`MCFedUI.ir('main')`) · arnés `resto-federacion-principal`: cabecera `federacion`, datos como `en-kpi`, «Avanzar a …» /
   «Simular temporada», accesos como mosaicos o lista de la guía (sin tarjetas 12.x con ícono suelto).
3. Ligas: Pirámide (`resto-federacion-piramide`), Copas, Cupos, Calendario, Plantillas, «Cambios pendientes».
4. División (`resto-federacion-division-formato`): Tabla, Fixture, Clubes, Formato, Reglas, Economía, Identidad, Historia. Sin la fila «‹ título» en
   horizontal (Volver está en la barra de ayuda; en el celular va la flecha). Segmentados y −/+ con los ayudantes del editor.
5. Selección (`resto-federacion-seleccion`): Convocatoria, Alineación, Partidos, Juveniles, Torneos. Cabecera `selecciones`.
6. Proyectos, Historial, ranking, finanzas de la federación, votaciones, despido (`derrota`), Mundial, y todas sus hojas.
ARCHIVOS TUYOS: js/federacion/federacion.js, editor.js, ligas.js (solo dibujo; nucleo.js no se toca; se cargan al abrir: no pueden engordar),
css/en/federacion.css (perezosa), css/federacion.css (solo adelgazar).
NO ROMPER: la objetivo `federacion`.
PRUEBAS QUE PASAN POR ACÁ: tests/federacion.mjs (40 pantallas × 5 anchos × oscuro y claro; ningún botón muerto; larga: correla una vez al final, en segundo
plano, y mientras tanto usá el arnés), tests/ascensos.mjs.
