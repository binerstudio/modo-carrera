FASE 3 · ÁREA PLANTEL (resto) — lo particular (el método está en encargos/resto.md; leelo primero)

PANTALLAS
1. Plantel completo — sub-pestaña PLANTEL (`go('squad'); MC12.sqView('list')`, DOM heredado `#m12Q` en js/mc12-diseno.js). Arnés: `resto-plantel-lista`
   (hoy falla panelesRectos: `#m12Q div.kv` 6,7 px). Con los componentes: cabecera o fila de datos del plantel, TABLA de la guía (posición en
   amarillo como texto, media con el mismo chip que usa el plantel objetivo; nada de píldoras verdes / azules / rojas de posición ni de GRL),
   panel lateral (GRL del equipo, valor, edad, salarios; suplentes / reservas) en horizontal; en vertical una lista que desliza.
2. Estadísticas del plantel — sub-pestaña ESTADÍSTICAS de PLANTEL (mirá a qué vista manda `SUB.squad` 'stats' en js/fifa/fifa.js y qué dibuja).
3. Ficha del jugador (`MC12.openPlayer12(i)`, js/plantel/ficha.js; pestañas Resumen / Atributos / Estadísticas / Contrato / Acciones; «Cambiar foto»).
   Arnés: `resto-ficha-jugador`. Vale para jugadores propios y de otros clubes (se abre desde plantel, mercado, estadísticas, noticias…) y
   para la ficha de un club rival si vive en el mismo archivo. Foto: `FX.figura` / `FX.cara` (foto del pack o `jugador-busto`). Pestañas =
   sub-pestañas de la guía (texto gris, activa blanca con subrayado amarillo; sin píldora amarilla ancha).
4. Entrenamiento (`go('training')`, `#mcEnt`, js/carrera/etapa-a.js). Arnés: `resto-entrenamiento`. Cabecera `academia`.
5. Academia / Reserva y juveniles (`MCCantera.abrir()`, js/etapa-c/cantera.js, capa `.ebPan`). Arnés: `resto-academia`. Es la primera capa
   a pasar al patrón `en-capa` + `FX.cabCapa('academia', …)` (BRIEF §8): tomala como piloto y anotá cualquier problema del patrón.
ARCHIVOS TUYOS: js/fifa/plantel.js y css/en/plantel.css (perezosos: ahí va el dibujo nuevo), js/plantel/ficha.js y js/etapa-c/cantera.js
(solo las funciones de dibujo; se cargan al abrir: no pueden engordar), y SOLO PARA BORRAR reglas muertas: css/etapa-c.css, css/etapa-a.css,
los tramos `#m12Q` / ficha de css/mc12-diseno.css. No toques js/mc12-diseno.js salvo que sea imprescindible para un dibujo (y entonces solo dibujo).
NO ROMPER: las objetivo `plantel` y `tacticas` (corré el arnés de las dos al final).
PRUEBAS QUE PASAN POR ACÁ: tests/ficha.mjs (arg 400), tests/rotacion.mjs, tests/etapa-c.mjs (cantera), tests/etapa-b.mjs (ficha por pestañas; dura ~4 min).
