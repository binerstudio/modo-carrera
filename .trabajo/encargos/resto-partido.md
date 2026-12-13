FASE 3 · ÁREA PARTIDO (resto) — lo particular (el método está en encargos/resto.md; leelo primero)

Las objetivo `previa`, `alineaciones`, `menu` y `final` ya están hechas. Falta el resto del recorrido del partido y los «momentos»:
1. El partido en vivo (`<section id="match">`, `#m12M`, js/partido2d/*, js/core/07-mc7-match.js): marcador, reloj, relato / eventos, controles
   (pausa, velocidad, cambios, táctica, cámaras), con la tipografía, los paneles y los botones de la guía. La cancha 2D y su lógica NO se tocan
   (tests/v3juego, v3marcador, partido-igual, v3-revision miden esa pantalla): solo el marco y los paneles alrededor.
2. Entretiempo / charla (cabecera o fondo `vestuario`), cambios durante el partido, hoja de camisetas, lesiones / expulsiones si tienen ventana.
3. Sorteos de copa (foto `federacion`), celebraciones de campeón / ascenso (`victoria`), descenso / despido (`derrota`) — js/etapa-d/celebraciones.js;
   conferencia de prensa (`prensa`) — js/etapa-d/prensa.js; aviso de logro desbloqueado; cierre de temporada. Son MOMENTOS: tapan todo (no llevan
   `en-capa`), con el fondo de la app o su foto, tipografía y botones de la guía. Revisá que el aviso de logro y la conferencia no tapen el final
   del partido más de lo que ya hacían (nota pendiente de la pantalla `final`).
4. Partidos sueltos (torneo, online, federación): la barra `#mcPartBarra` y lo que se vea distinto ahí.
ARCHIVOS TUYOS: js/fifa/partido.js y css/en/partido.css (perezosos), js/etapa-d/celebraciones.js y js/etapa-d/prensa.js (solo dibujo; se cargan al
abrir: no pueden engordar), y SOLO PARA BORRAR reglas muertas: css/etapa-d.css (celebraciones, prensa), tramo `#m12M` de css/mc12-diseno.css (OJO: `#m12M`
no está siempre oculto). js/partido2d/* y js/core/* no se tocan.
NO ROMPER: las objetivo `previa`, `alineaciones`, `menu`, `final`.
PRUEBAS QUE PASAN POR ACÁ: tests/v3juego.mjs (OJO: reescribe tests/out/v3-juego-partido.png y tests/out/v3juego.json, que están en git: no importa, el
orquestador los restaura), tests/v3marcador.mjs (~4 min), tests/partido-igual.mjs, tests/etapa-d.mjs (conferencia, celebración), tests/etapa-a.mjs (arg 5; sorteos).
