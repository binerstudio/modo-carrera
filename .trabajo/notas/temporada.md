# Notas · área temporada (tabla; después copas)

## Avance
- [x] Paso 0: leídos BRIEF, GUIA, MOVIMIENTO, cabecera fifa.js, anexo de selectores. No había trabajo previo (temporada.js vacío).
- [x] Paso 1: mapa (abajo).
- [x] Paso 2: render nuevo #enTp (enfoque B) en js/fifa/temporada.js + css/en/temporada.css (después de PORTADO:FIN).
- [x] Paso 3-4: comparaciones h/v (medidas iguales a la maqueta: paneles 753/431, filas 31/33, columnas ±2 px) y 664/550/acostado.
- [x] Paso 6/8: ficha tests/noche/temporada.mjs con bloques + revisar + clics reales (Temporadas, Otras ligas, Internacional,
      club de otra fila → #world, sub-pestañas Resultados/Tabla, Goleadores → scorers, Próximo partido → previa). 5 tamaños OK.
- [x] Otros formatos: España (ucl/uel/uecl/rel), España · Segunda (po/rel), México (Apertura), Escocia 2ª fase (corte de grupo). Sin desbordes.
- [x] Paso 9: claro (cabecera fija de columnas con rgb(var(--en-pc)), legible).
- [x] Paso 10: etapa-a 5 OK (216 s), etapa-c OK, etapa-b OK (auditoría 390/1280 oscuro y claro). Arnés temporada 5 tamaños OK; copas sigue con su falla vieja (panelesRectos #m12L .tb, es de copas).
- Nota: el orquestador ya commiteó este trabajo en los WIP (git diff de mis archivos vacío al cierre).

## Mapa (paso 1) — TABLA
Cómo se dibuja hoy: go('league') / MC12.lg(t) → leagueTab(t) (js/mc12-diseno.js:82,893) → renderLeague (js/mc10-liga.js:274,
pinta #leagueContent) → after: leagueRender (js/mc12-diseno.js:936) arma #m12L (primer hijo de #league) con lgHeader + tableHTML;
#leagueContent queda guardado en #m12LKeep (display:none). En 'cup' además cupHook (:1110). LS.res = vista «Resultados» (misma
leagueView 'table'). FX.sub lee la vista de `#m12L .tt button.on`.
Datos:
- tabla: MC12.leagueInfo() (mc12-diseno.js:76) → {L, t (MC10L.table: filas {name,pj,g,e,p,gf,gc,dg,pts,form[]}), pos, row}.
  Apertura/Clausura: MC10L.table usa la mitad en juego (mc10-liga.js:97). Grupos de 2ª fase: filas con r.grp (mc10-liga.js:105).
- zonas: mcZonasLiga(c,t) → club→ ucl/uel/uecl/lib/sud/po/rel (js/carrera/etapa-a.js:1178); textos mcZonaTexto(z,c) (:1203).
- forma: r.form (W/D/L) de MC10L.table (mc10-liga.js:98-101) → últimos 5.
- fecha N de M: career.round y L.total||L.rounds.length (como tableView, mc10-liga.js:255).
- goleadores: mcWorld().stats[season].liga.g → {jugador:[club,goles]} (js/mc10-ui.js:159).
- próximo partido: MC12.current() (local/visitante) + MC12.calEvents() primer evento sin jugar (fecha, competición, ronda).
  HORA: no existe (ver partido.md).
Controles de la vista Tabla hoy (#m12L): .hdr .bk → go('dashboard'); logo → go('home'); .sea → MCTemporadas.abrir()
(temporadas anteriores); .tt (Resumen/Tabla/Resultados/Calendario/Estadísticas/Copas = #enSub, no se duplica);
.ecOtl → MCOtras.abrir() «Otras ligas y competiciones», MCInter.abrir() «Internacional»; click en td.cl de otro club →
mcFichaClub (delegado en js/plantel/ficha.js:180, cualquier td.cl dentro de #league).
Pruebas: todo lo de #league/#m12L es D (solo lectura): `#league tr[class*=" z-"]`, `#league .rf`, `#league .hdr .clb`
(etapa-a:137-143), `#m12L .ci .sb.on` (etapa-c:47, calendario). Nada V. → enfoque B: raíz nueva hija de #league,
#m12L vivo y oculto SOLO en la vista tabla (resultados / calendario / estadísticas / copas siguen con #m12L visible).

## Bloques que quedaron afuera
- Próximo partido, la HORA («· 21:00»): no existe en el juego (búsqueda de partido.md: `21:00|20:00|\bhora\b|kickoff|horario` en js/;
  el calendario solo guarda la fecha: roundDate js/mc12-diseno.js:879). Va «Fecha N · Dom 23 de agosto».
- (nada más: tabla, zonas, forma, goleadores y próximo partido salen de MC10L.table / mcZonasLiga / mcWorld().stats / MC12.calEvents.)

## Pedidos a la base
- FXP.temporada existe (js/fifa/temporada.js) pero FX.revisar() no la llama: me pinto con un MutationObserver propio sobre #league.
  Si la base quiere, sumar `if (P.temporada) P.temporada()` en revisar() (no hace falta para que ande).
- Barra de abajo en vertical: se ven las filas de la tabla a través de nav.nav (en la objetivo es opaca). Es de css/fifa.css.
- Sub-pestaña «Resumen» de la objetivo: el mapa SUB no la tiene (decisión de la base).

## Decisiones
- Horizontal: la pantalla ocupa el alto útil y la tabla desliza DENTRO de su panel (cabecera de columnas fija; leyenda siempre
  abajo de la tabla); al entrar se desliza para dejar la fila del equipo a la vista, empezando justo en una fila. Ligas de
  20-30 clubes no entran en 13 filas: así la composición queda como la objetivo. Vertical: la tabla entera y desliza el documento.
- Colores de zona (la maqueta tiene 3): ucl/lib verde · uel/sud azul · uecl azul al 50 % · po verde (al 50 % si la liga también
  da copas) · rel rojo. Textos de la leyenda = mcZonaTexto (reales: «Copa Libertadores», «Descenso o playoff de permanencia»…).
- Enlaces chicos en la fila de la leyenda (a la derecha; en vertical, segunda línea): TEMPORADAS (MCTemporadas.abrir),
  OTRAS LIGAS (MCOtras.abrir), INTERNACIONAL (MCInter.abrir): estaban en la cabecera del #m12L y Temporadas / Otras ligas
  no tienen otro camino.
- Próximo partido es un botón → FX.avanzar() (openMatch, la previa); Goleadores → MC12.lg('scorers'). Club de otra fila →
  su ficha (td.cl, el delegado de js/plantel/ficha.js:180).
- «FECHA N DE M» = career.round (fechas jugadas), como la tabla de la 13.0 (mc10-liga.js:255). Apertura/Clausura y 2ª fase
  van en el título («Liga MX · Apertura»).
- Goleadores: los 4 primeros (como la maqueta), nombre corto «N. Apellido»; foto del pack (FX.cara) o jugador-busto.
- Movimiento: entrada por defecto (sin MCMov propio; no hay barras ni marcadores en esta pantalla).

## Pendientes
- Copas (otro agente): ver el comentario «PARA COPAS» en la cabecera de js/fifa/temporada.js. La vista 'cup' hoy no toca #enTp.
