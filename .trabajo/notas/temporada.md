# Notas · área temporada (tabla; después copas)

## Avance
- [x] Paso 0: leídos BRIEF, GUIA, MOVIMIENTO, cabecera fifa.js, anexo de selectores. No había trabajo previo (temporada.js vacío).
- [x] Paso 1: mapa (abajo).
- [ ] Paso 2: render nuevo #enTp (enfoque B).
- [ ] Paso 3-4: comparaciones h/v y tamaños reales.
- [ ] Paso 6: clics reales.  [ ] 8: ficha arnés.  [ ] 9: claro.  [ ] 10: pruebas de comportamiento.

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
